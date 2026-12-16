"""WorkBuddy backups stay in their own directory, including shared-library mode."""
import base64
import hashlib
import hmac
import json
import logging
from pathlib import Path
import re
import secrets
import sqlite3
import threading
import time
from contextlib import closing

from fastapi import HTTPException

# Application schema keys, not account names, data or credentials.
_STUDENT24 = '8a60951141f16685515acbbcbdfcd51e6271074a6950e7ac74d2679a55ed0abf'
_PRIMARY = ('books', 'history', 'saved', 'tasks', 'resources', 'docs', 'files')
_ALLOWED = re.compile(r'\d{8}-\d{6}-\d+(?:-(?:auto|rollback))?\.sqlite3')


def _safe_dir(core):
    base = Path(core.DATA).resolve(strict=True)
    folder = base / '备份'
    db = Path(core.DB)
    shared=getattr(getattr(core,'native_ui',None),'SHARED',False)
    if shared:
        expected=Path(core.native_ui.PROFILE['shared']).resolve(strict=True)
        if db.resolve(strict=True)!=expected:raise ValueError('原版课程库位置已改变')
    elif hasattr(getattr(core, 'native_ui', None), 'standard_pair'):
        shared = core.native_ui.standard_pair(core.DATA, db)
    if db.is_symlink() or (not shared and db.resolve(strict=True).parent != base):
        raise ValueError('资料库位置不符合独立副本要求')
    if folder.is_symlink() or folder.resolve() != folder:
        raise ValueError('备份目录不能使用重定向路径')
    return folder


def _copies(core):
    folder = _safe_dir(core)
    files = []
    for p in folder.glob('*.sqlite3'):
        if not _ALLOWED.fullmatch(p.name) or p.is_symlink() or p.resolve().parent != folder:
            continue
        try:
            if p.is_file() and p.stat().st_size and p.stat().st_nlink == 1:
                files.append(p)
        except FileNotFoundError:
            continue
    return sorted(files, key=lambda p: p.stat().st_mtime_ns, reverse=True)


def latest(core):
    """Milliseconds since epoch, as expected by the desktop health panel."""
    try:
        return max((round(p.stat().st_mtime * 1000) for p in _copies(core)), default=None)
    except (OSError, ValueError):
        return None


def _check(c, schema):
    if c.execute(f'PRAGMA {schema}.quick_check').fetchall() != [('ok',)]:
        raise ValueError('数据库校验失败')
    if c.execute(f'PRAGMA {schema}.foreign_key_check').fetchone():
        raise ValueError('关联记录校验失败')


def _snapshot(core, kind):
    folder = _safe_dir(core)
    folder.mkdir(exist_ok=True)
    name = time.strftime('%Y%m%d-%H%M%S-') + str(time.time_ns()) + '-' + kind + '.sqlite3'
    final = folder / name
    tmp = final.with_suffix('.partial')
    with closing(core.con()) as src:
        size = src.execute('PRAGMA page_count').fetchone()[0] * src.execute('PRAGMA page_size').fetchone()[0]
        core.require_space(2 * size + 10485760)
        tmp.touch(exist_ok=False)
        try:
            with closing(sqlite3.connect(tmp)) as out:
                src.backup(out)
                out.execute('PRAGMA trusted_schema=OFF')
                _check(out, 'main')
            tmp.replace(final)
        finally:
            tmp.unlink(missing_ok=True)
    return name


def _daily(core):
    prefix = time.strftime('%Y%m%d-')
    auto = [p for p in _copies(core) if p.name.endswith('-auto.sqlite3')]
    if not any(p.name.startswith(prefix) for p in auto):
        _snapshot(core, 'auto')
    # Retain one automatic snapshot for each of the last seven backed-up days.
    # Manual and before-restore snapshots are never pruned.
    days = set()
    for p in sorted((x for x in _copies(core) if x.name.endswith('-auto.sqlite3')),
                    key=lambda p: (p.name[:8], p.stat().st_mtime_ns), reverse=True):
        day = p.name[:8]
        if day in days or len(days) >= 7:
            p.unlink(missing_ok=True)
        else:
            days.add(day)


def _names(c, schema):
    rows = c.execute(f"SELECT type,name,sql FROM {schema}.sqlite_master WHERE type!='index'")
    out = set()
    for kind, name, sql in rows:
        if (kind != 'table' or not re.fullmatch(r'[A-Za-z_][A-Za-z0-9_]*', name)
                or not sql or not re.match(r'CREATE\s+TABLE\b', sql, re.I)):
            raise ValueError('异常数据库结构')
        out.add(name)
    return out


def _tables(c):
    main, prior = _names(c, 'main'), _names(c, 'prior')
    if not set(_PRIMARY).issubset(main) or main != prior:
        raise ValueError('数据库版本不一致')
    tables = list(_PRIMARY) + sorted(main.difference(_PRIMARY))
    for t in tables:
        def columns(schema):
            return c.execute(f'PRAGMA {schema}.table_xinfo("{t}")').fetchall()
        if columns('main') != columns('prior'):
            raise ValueError('字段不兼容')
    # Include the autoincrement high-water marks, restored after all other rows.
    if 'sqlite_sequence' in tables:
        tables.remove('sqlite_sequence')
        tables.append('sqlite_sequence')
    return tables


def _stamp(c, path, tables, secret):
    mac = hmac.new(secret, path.name.encode(), hashlib.sha256)
    with path.open('rb') as source:
        for chunk in iter(lambda: source.read(1024 * 1024), b''):
            mac.update(chunk)
    for table in tables:
        mac.update(table.encode() + b'\0')
        for row in c.execute(f'SELECT * FROM main."{table}" ORDER BY rowid'):
            for item in row:
                raw = item if isinstance(item, bytes) else repr(item).encode()
                mac.update(type(item).__name__.encode() + len(raw).to_bytes(8,'big'))
                mac.update(raw)
    return mac.hexdigest()


def _auth(profile, pin):
    if not profile:
        return
    salt, proof = profile.get('parentSalt'), profile.get('parentProof')
    if (isinstance(salt, str) and salt and isinstance(proof, str) and proof.isascii()
            and re.fullmatch('[0-9]{6,12}', str(pin))):
        candidate = hashlib.pbkdf2_hmac('sha256', str(pin).encode(), salt.encode(), 600000)
        if hmac.compare_digest(base64.b64encode(candidate).decode(), proof):
            return
    raise HTTPException(403, '请核对当前家长码。')


def _restore(core, payload, secret):
    path = next((p for p in _copies(core) if p.name == payload.get('name')), None)
    if path is None:
        raise HTTPException(404, '找不到所选备份，请刷新列表。')
    if any(Path(str(path)+s).exists() for s in ('-wal','-shm','-journal')):
        raise HTTPException(409, '备份文件仍在使用，请关闭后再预览。')
    with closing(sqlite3.connect(Path(core.DB).resolve().as_uri()+'?mode=rw', uri=True, timeout=8)) as c, c:
        c.execute('PRAGMA trusted_schema=OFF')
        c.execute('ATTACH DATABASE ? AS prior', (path.as_uri()+'?mode=ro&immutable=1',))
        c.execute('BEGIN IMMEDIATE')
        tables = _tables(c)
        _check(c, 'prior')
        stamp = _stamp(c, path, tables, secret)
        account = c.execute('SELECT val FROM main.saved WHERE id=?', (_STUDENT24,)).fetchone()
        profile = json.loads(account[0]).get('profile') if account else None
        if payload.get('action') == 'preview':
            def counts(schema):
                return [c.execute(f'SELECT count(*) FROM {schema}."{t}"').fetchone()[0] for t in tables]
            return dict(current=counts('main'), prior=counts('prior'), stamp=stamp,
                        parent=bool(profile), tables=tables)
        supplied = payload.get('stamp')
        if (payload.get('action') != 'restore' or payload.get('confirm') != '确认恢复'
                or not isinstance(supplied, str) or not supplied.isascii()
                or not hmac.compare_digest(stamp, supplied)):
            raise HTTPException(409, '当前数据或备份已变动，请重新预览并确认。')
        _auth(profile, payload.get('pin',''))
        if c.execute("SELECT 1 FROM main.tasks WHERE state='busy'").fetchone():
            raise HTTPException(409, '有题目正在备课，请完成后重试。')
        worker = getattr(core, 'worker_thread', None)
        if worker and worker.is_alive() and c.execute("SELECT 1 FROM main.tasks WHERE state='wait'").fetchone():
            raise HTTPException(409, '仍有备课任务正在排队，请完成后重试。')
        safety = _snapshot(core, 'rollback')
        for table in tables:
            c.execute(f'DELETE FROM main."{table}"')
            c.execute(f'INSERT INTO main."{table}" SELECT * FROM prior."{table}"')
        c.execute("UPDATE main.tasks SET state='wait' WHERE state='busy'")
        c.execute("DELETE FROM main.saved WHERE id=?", (_STUDENT24,))
        if account:
            c.execute("INSERT INTO main.saved(id,val) VALUES(?,?)", (_STUDENT24, account[0]))
        _check(c, 'main')
        return dict(rollback=safety)


def install_daily(core):
    """Call only from independent-copy startup, after normal schema registration."""
    app = core.app
    lock, stop = threading.Lock(), threading.Event()
    app.state.auto40 = 'pending'

    def auto():
        while not stop.is_set():
            try:
                with lock:
                    _daily(core)
                app.state.auto40 = 'ok'
            except Exception:
                app.state.auto40 = 'failed'
                logging.warning('自动备份暂未完成，请检查备份目录和磁盘空间。')
            stop.wait(900)

    @app.on_event('startup')
    def startup():
        threading.Thread(target=auto, daemon=True, name='family-local-backup').start()

    @app.on_event('shutdown')
    def shutdown():
        stop.set()

    return lock


def install(core):
    app = core.app
    lock, secret = install_daily(core), secrets.token_bytes(32)

    @app.get('/api/backups40')
    def choices():
        try:
            with lock:
                return {'state': app.state.auto40, 'items': [
                    {'name': p.name, 'size': p.stat().st_size} for p in _copies(core)]}
        except (OSError, ValueError):
            raise HTTPException(422, '请检查独立副本的备份目录。')

    @app.post('/api/restore40')
    def restore(payload: dict):
        # tutor_server.safe enforces local host, same origin and X-Tutor on this route.
        try:
            with lock:
                return _restore(core, payload, secret)
        except (sqlite3.Error, ValueError, OSError, TypeError, AttributeError, OverflowError):
            raise HTTPException(422, '备份版本不兼容或校验未通过，原记录已保留。请检查备份和可用空间。')
