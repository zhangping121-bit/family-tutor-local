"""Exercise packaged engines with an isolated Windows home and no real shortcuts."""
import os, sqlite3, sys, tempfile, json
from pathlib import Path
from contextlib import closing
from unittest.mock import patch

base = Path(sys.argv[1]).resolve()
sys.path[:0] = [str(base), str(base/'deps')]
import manager as m

archive = base/'package.zip'
version = (base/'payload/version').read_text().strip()
records = {
    'saved': ('school', '{"score":45,"max":50}'),
    'history': (1,'paper',1,'practice',1.0),
    'tasks': ('wrong','paper',1,'{}','wait',1.0),
    'books': ('paper','quiz','original','solution',1.0),
    'files': ('original', b'test attachment')
}

def verify_library(home):
    db = home/'家庭辅导.sqlite3'
    with closing(sqlite3.connect(db.as_uri()+'?mode=ro',uri=True)) as conn:
        assert conn.execute('pragma integrity_check').fetchall() == [('ok',)]
        for table,row in records.items():
            assert conn.execute('select * from '+table).fetchall() == [row], table
    assert (home/'paper.png').read_bytes() == b'test-linked-file'

with tempfile.TemporaryDirectory(dir=base) as name:
    home = Path(name)
    m.HOME = home
    m.LOCAL = home/'local'
    m.ROOT = m.LOCAL/'FamilyTutorDesktop'
    m.STATE = m.ROOT/'Profile'
    m.DB = home/'.family-tutor-local'
    m.WB = home/'.family-tutor-wb'
    m.DB.mkdir()
    m.WB.mkdir()
    m.STATE.mkdir(parents=True)
    m.HERE = m.ROOT/'versions/old'
    m.HERE.mkdir(parents=True)
    (m.ROOT/'current').write_text('old')
    (m.HERE/'version').write_text('3.0.1')
    (m.STATE/'mode').write_text('manual')
    (m.WB/'settings.json').write_text('{"color":"blue"}')
    (m.DB/'paper.png').write_bytes(b'test-linked-file')
    with closing(sqlite3.connect(m.DB/'家庭辅导.sqlite3')) as conn, conn:
        conn.executescript("""
            create table saved(id text primary key,val text);
            create table history(seq integer primary key,book text,num int,kind text,ts real);
            create table tasks(id text primary key,book text,num int,info text,state text,updated real);
            create table books(id text primary key,name text,paper text,answers text,created real);
            create table files(id text primary key,raw blob);
        """)
        for table,row in records.items():
            conn.execute('insert into '+table+' values ('+','.join('?'*len(row))+')',row)
    def inspect():
        verify_library(m.DB)
        assert json.loads((m.WB/'settings.json').read_text()) == {'color':'blue'}
        assert (m.STATE/'mode').read_text() == 'manual'
    health = m.health
    def offline(port):
        if port in (18943,17933):return {}
        return health(port)
    def broken(target):
        assert m.current() == target
        raise RuntimeError('injected post-switch failure')
    os.environ.pop('TUTOR_DATA',None)
    with patch.object(m,'health',offline),patch.object(m,'windows_open',return_value=False), \
         patch.object(m,'shortcuts') as entries,patch.object(m,'message',return_value=False):
        with patch.object(m,'check_desktop',broken):
            try:m.apply_package(archive,version,True)
            except RuntimeError as exc:assert str(exc)=='injected post-switch failure', exc
            else:raise AssertionError('failed activation accepted')
        assert m.current() == m.HERE and not (m.ROOT/'wb').exists()
        entries.assert_not_called()
        inspect()
        print('post-switch rollback, scores, history, errors, papers, files and settings OK', flush=True)
        slot=m.apply_package(archive,version)
        entries.assert_called_once_with(slot,False)
        assert m.current()==slot and (m.ROOT/'previous').read_text()=='old'
        backup = m.ROOT/'backup'/slot.name
        verify_library(backup/'0')
        assert (backup/'settings/mode').read_text() == 'manual'
        assert (backup/'1/settings.json').read_bytes()==(m.WB/'settings.json').read_bytes()
        inspect()
        m.HERE=slot
        m.enable()
        entries.assert_called_with(slot,True)
        assert (m.ROOT/'wb').exists()
        new=m.apply_package(archive,version)
        entries.assert_called_with(new,True)
        assert (m.ROOT/'previous').read_text()==slot.name and new==m.current()
        (m.ROOT/'wb').unlink()
        selected=m.apply_package(archive,version,True)
        entries.assert_called_with(selected,True)
        assert (m.ROOT/'wb').exists()
        inspect()
        (m.WB/'家庭辅导.sqlite3').write_bytes(b'keep')
        try:m.apply_package(archive,version)
        except RuntimeError as exc:assert '独立资料库' in str(exc)
        else:raise AssertionError('ambiguous profiles accepted')
        assert (m.WB/'家庭辅导.sqlite3').read_bytes()==b'keep' and m.current()==selected
        inspect()
        print('local, W later, upgrade, W at setup and independent library protection OK')
