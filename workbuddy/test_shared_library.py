"""Integration test against two source installations under a temporary user home."""
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory


def run():
    from check_shared import check
    buddy = Path(__file__).resolve().parent
    check(buddy.parent)
    with TemporaryDirectory() as directory:
        home = Path(directory)
        expert = home / '.family-tutor-wb'
        standard = home / '.family-tutor-local'
        env = dict(os.environ, HOME=directory, USERPROFILE=directory, TUTOR_CONTAINER='0',
                   TUTOR_NO_BROWSER='1', LOCALAPPDATA=directory)

        def check(is_wb, code):
            options = dict(env, TUTOR_DATA=str(expert if is_wb else standard),
                           TUTOR_EXTRAS=str(int(is_wb)), TUTOR_PORT='18944' if is_wb else '17944')
            preamble = """
import os, json, sqlite3
from contextlib import closing
from pathlib import Path
assert Path.home() == Path(os.environ['HOME'])
import tutor_server as app
key = 'd' * 64
def read():
    with closing(app.con()) as db:
        return json.loads(db.execute('select val from saved where id=?', (key,)).fetchone()[0])
"""
            subprocess.run([sys.executable, '-B', '-c', preamble + code], check=True,
                           cwd=buddy / 'src' if is_wb else buddy.parent, env=options)

        check(False, "app.progress({key:{'first': 1}})")
        check(True, """
import wb_backup
assert read() == {'first':1}
app.progress({key:{'second': 2}})
wb_backup._daily(app)
assert wb_backup.latest(app) and wb_backup._safe_dir(app) == app.DATA / '备份'
original = app.DB
app.DB = Path.home() / 'other.sqlite3'
app.DB.touch()
try:
    wb_backup._safe_dir(app)
except ValueError:
    pass
else:
    raise AssertionError('Unexpected database accepted')
app.DB = original
custom = Path.home() / 'custom'
assert app.native_ui.configure(custom)[1].parent == custom
""")
        check(False, "assert read() == {'first':1, 'second':2}")
        (expert / '家庭辅导.sqlite3').touch()
        check(True, """
assert app.DB.parent == app.DATA
with closing(app.con()) as db:
    assert not db.execute('select 1 from saved where id=?', (key,)).fetchone()
""")
        print('PASS shared read/write, automatic snapshot, path guard, custom and legacy libraries')


if __name__ == '__main__':
    run()
