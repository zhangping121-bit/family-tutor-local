"""Read titles from the local family edition. Never run JS or export an index."""
from collections import defaultdict
from functools import lru_cache
from http.client import HTTPConnection, HTTPException
import json
from pathlib import Path
import re
import unicodedata
from urllib.parse import urlsplit

# Only literal assignments and known route declarations are recognized.
_ASSET = re.compile(r"""<script\b[^>]*?\bsrc=["']/assets40/([A-Za-z0-9_-]{1,96}\.js)["']""", re.I)
_SUBS = {"m": "数学", "g": "地理", "b": "生物", "h": "历史", "p": "道法"}
_BOOK = re.compile(r"\{id:'([\w-]+)',name:'([^']+)',edition:'[^']+',label:'([^']+)',chapters:\[([^\]]+)\]")
_ANIM = re.compile(r"^\s*(?:add|lesson40)\('([\w-]+)','([\w-]+)',\d+,(?:\d+,)?'([^']+)','([^']*)'", re.M)


def _normalize(s):
    return re.sub(r'[\s\u200b\u200c\ufeff]', '', unicodedata.normalize('NFKC', s)).casefold()


def _data(js, declaration, default=()):
    pos = js.find(declaration)
    if pos >= 0:
        try:
            value = json.JSONDecoder().raw_decode(js, pos + len(declaration))[0]
            if isinstance(value, type(default)) or (isinstance(value, list) and default == ()):
                return value
        except (ValueError, RecursionError):
            pass
    return default


def _titles(js, name):
    """Take the first string in each one-line row; ignore the remaining JS."""
    start = js.find('const '+name+'=')
    if start == -1:
        return
    for line in js[start:start+72000].splitlines()[1:]:
        match = re.match(r"^\s*(?:u\d+:)?\['([^']+)'", line)
        if not match:
            break
        yield match[1]


def _files(folder):
    folder = folder.resolve()
    shell = folder / "shell.html"
    if not shell.is_file() or shell.resolve().parent != folder or shell.stat().st_size > 6_000_000:
        return ()
    paths = []
    for name in dict.fromkeys(_ASSET.findall(shell.read_text("utf-8-sig"))):
        p = folder / name
        if p.is_file() and p.resolve().parent == folder:
            stat = p.stat()
            if stat.st_size <= 48_000_000:
                paths.append((p, stat.st_mtime_ns, stat.st_size))
    return tuple(paths)


@lru_cache(maxsize=2)
def _catalog(files):
    """In-memory snapshot keyed by the currently referenced files and their mtimes."""
    rows, clips, points = [], {}, set()
    subjects = []
    extra = []
    def add(name, school, route, kind, tags=""):
        if isinstance(name, str) and name and isinstance(school, str) and school:
            rows.append((name, school, route, kind, _normalize(str(tags))))
    def card(name, school, route, tags=""):
        if not name or not school:
            return
        if school != "数学" and (school, name) not in points:
            points.add((school, name))
            add(name, school, route, "知识点", tags)
        add(name, school, route, "知识卡", tags)

    for file, _, _ in files:
        js = file.read_text("utf8")
        if 'const subjects=[' in js:
            subjects = re.findall(r"'([^']+)'", js.split('const subjects=[', 1)[1].split(']', 1)[0])
        if 'const math11=' in js:
            for t in _data(js[js.find('const math11='):], 'const topics='):
                if isinstance(t, dict):
                    name = t.get('name')
                    add(name, '数学', 'kp', '知识点', t.get('chapter', ''))
                    card(name, '数学', 'kp', t.get('chapter', ''))
        clips.update(_data(js, 'const clips=', {}))
        for t in _data(js, 'const pack=', {}).values():
            if isinstance(t, dict) and t.get('sub') in _SUBS:
                extra.append((t.get('title'), _SUBS[t['sub']], t.get('ref', '')))
        if 'if(!offline)mathCards40(pack)' in js:
            extra.extend((name, '数学', '随堂题') for name in _titles(js, 'math40'))
        for t in _data(js, 'const poems='):
            if isinstance(t, dict):
                card(t.get('name'), '语文', 'poems', t.get('writer', ''))
        for name in _titles(js, 'grammar11'):
            card(name, '英语', 'grammar')
        for name in _titles(js, 'climates11'):
            card(name, '地理', 'climate')
        groups = _data(js, 'const [wordBank13,topics13,reading13,books13,verses13,addGrammar13]=')
        if len(groups) == 6:
            for i, col, school, route, prefix in [(1,1,'英语','scenes','场景 · '), (2,0,'语文','texts','图读 · '),
                                                  (3,0,'语文','novels','图读 · '), (5,0,'英语','grammar','')]:
                for row in groups[i]:
                    if isinstance(row, list) and len(row) > col and isinstance(row[col], str):
                        card(prefix + row[col], school, route)
        for t in _data(js, 'const knowledge11='):
            if isinstance(t, dict):
                add(t.get('name'), t.get('subject'), 'guide', '补充讲练', t.get('loc', ''))
        if 'const library34=' in js:
            books = {}
            for book, school, label, chapters in _BOOK.findall(js):
                books[book] = school
                for i, title in enumerate(re.findall(r"'([^']+)'", chapters), 1):
                    add(label+' · '+title, school, 'library34/'+book+'/'+str(i), '教材')
            for ident, book, title, tags in _ANIM.findall(js):
                if book in books:
                    add(title, books[book], 'topics34/'+ident, '课件', tags+' 考点动画')
    for name, subject, ref in extra:
        route = 'subject'+str(subjects.index(subject)) if subject in subjects else 'subjects'
        card(name, subject, route, ref)
    return rows, clips


def _videos(port, clips):
    # No proxy, redirects, or arbitrary hosts. "local" + "same" matches unique12.
    http = HTTPConnection("127.0.0.1", port, timeout=3)
    try:
        http.request("GET", "/api/videos")
        response = http.getresponse()
        if response.status != 200:
            return
        result = json.loads(response.read(12_000_000))
    except (OSError, ValueError, HTTPException, RecursionError):
        return
    finally:
        http.close()
    if not isinstance(result, dict):
        return
    extra, same, local = (result.get(k) for k in ('extra','same','local'))
    if not isinstance(extra, dict) or not isinstance(same, dict) or not isinstance(local, list):
        return
    seen = set()
    for k in local:
        if not isinstance(k, str) or not re.fullmatch('[A-Za-z0-9_-]{1,100}', k):
            continue
        t = extra.get(k, clips.get(k))
        if not isinstance(t, dict):
            continue
        school = t.get("subject")
        title = t.get("title") or t.get("file")
        if not isinstance(school, str) or not isinstance(title, str):
            continue
        sig = (school, str(same.get(k) or k))
        if sig not in seen:
            seen.add(sig)
            yield (title, school, "/api/video/"+k, '视频', _normalize(t.get('folder') or ''))


def search(root: Path, subject: str, keyword: str, origin: str) -> list[dict]:
    """Only public school-resource titles and local URLs; no lesson text or family records."""
    try:
        endpoint = urlsplit(origin)
        port = endpoint.port
        if endpoint.scheme != "http" or endpoint.hostname not in ("127.0.0.1","localhost") or not port:
            return []
        if endpoint.username or endpoint.password or endpoint.path not in ("", "/") or endpoint.query or endpoint.fragment:
            return []
    except ValueError:
        return []
    folder = Path(root)
    if (folder / "app/assets40/shell.html").is_file():
        folder = folder / 'app'
    if (folder / "assets40").is_dir():
        folder = folder / "assets40"
    try:
        static, clips = _catalog(_files(folder))
    except (OSError, ValueError, TypeError, RecursionError):
        static, clips = [], {}
    videos = list(_videos(port, clips))
    q, subject = _normalize(keyword), subject.strip()
    q = '' if q in ('全部','*') else q
    hit = defaultdict(list)
    base = origin.rstrip('/')
    for title, school, route, kind, tags in static + videos:
        if subject not in ('', '全部', '*', school):
            continue
        plain = _normalize(title)
        score = (0 if not q or q == plain or q == _normalize(kind) else 1 if q in plain
                 else 2 if q in tags or q in _normalize(kind+school) else None)
        if score is None:
            continue
        url = base + (route if route.startswith('/') else '/#'+route)
        hit[score, kind].append(dict(name=title, subject=school, url=url, kind=kind))
    # The bridge normally displays only the first 20 entries. Mix resource types.
    out = []
    for score in range(3):
        groups = [v for (s,_),v in hit.items() if s == score]
        for i in range(max(map(len, groups), default=0)):
            out.extend(group[i] for group in groups if i < len(group))
    return out
