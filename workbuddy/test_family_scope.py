"""Regression for two learners in the W client. Run with the WorkBuddy interpreter."""
import json
import os
import socket
import subprocess
import sys
import tempfile
import time
from datetime import date
from http.client import HTTPConnection
from pathlib import Path


def run():
    with tempfile.TemporaryDirectory() as home:
        with socket.socket() as s:
            s.bind(('127.0.0.1', 0))
            port = s.getsockname()[1]
        env = dict(os.environ, USERPROFILE=home, HOME=home, LOCALAPPDATA=home,
                   TUTOR_CONTAINER='0', TUTOR_EXTRAS='1', TUTOR_DATA=home,
                   TUTOR_PORT=str(port), TUTOR_NO_BROWSER='1')
        server = subprocess.Popen([sys.executable, '-B', '-m', 'uvicorn', 'tutor_server:app',
                                   '--host', '127.0.0.1', '--port', str(port), '--log-level', 'warning'],
                                  cwd=Path(__file__).resolve().parent/'src', env=env)
        try:
            active = 'main'

            def request(path, body=None, *, child=None, status=200):
                c = HTTPConnection('127.0.0.1', port, timeout=10)
                try:
                    headers = {'Origin': f'http://127.0.0.1:{port}', 'Content-Type': 'application/json',
                               'X-Learner': child or active, 'X-Tutor': 'local'}
                    c.request('POST' if body else 'GET', '/api/'+path, json.dumps(body) if body else None, headers)
                    r = c.getresponse()
                    raw = r.read()
                    assert r.status == status, (path, r.status, raw[:220])
                    return json.loads(raw)
                finally:
                    c.close()

            def command(name, args=None, **kwargs):
                route = 'curriculum' if name in ('list_courses', 'create_course') else 'coach'
                return request(route, dict(name=name, args=args or {}), **kwargs)

            for _ in range(100):
                assert server.poll() is None
                try:
                    request('health')
                    break
                except OSError:
                    time.sleep(.1)
            child = request('family47', dict(action='new', consent=True, record=dict(name='小同学', grade='高二')))['active']
            active = child
            card = dict(subject='数学', front='数列', back='一列数')
            command('add_card', card, child='main', status=409)
            command('list_courses', dict(subject='全部'), child='main', status=409)
            command('add_card', card)
            command('create_course', dict(subject='数学', grade='高二', title='同步自学', outline='数列|等差数列'))
            day = date.today().isoformat()
            command('save_plan', dict(title='回顾', tasks=[dict(day=day, minutes=15, task='数列', target='')]))
            mistake = dict(subject='数学', grade='高二', question='计算 2 + 3 等于多少？', student='6', answer='5', reason='算错了')
            paper = command('save_mistake', mistake)['paper']
            assert command('save_mistake', mistake)['cached']
            for learner, count in ((child, 1), ('main', 0), (child, 1)):
                active = request('family47', dict(action='switch', id=learner))['active']
                assert len(command('list_courses', dict(subject='全部'))) == count
                assert len(command('due_cards', dict(subject='全部'))) == count
                assert len(command('get_plan', dict(start=day, days=1))) == count
                assert command('study_summary')['wrong'] == count
                subjects = command('family_report', dict(days=7))['subjects']
                assert sum(group['mistakes'] for group in subjects.values()) == count
                stored = request('state?section=progress')['progress'].get(paper, {})
                assert bool(stored.get('1', {}).get('wrong')) == bool(count)
            print('PASS W: stale windows, child-scoped plans/cards/courses/mistakes/reports and shared progress')
        finally:
            server.terminate()
            server.wait(timeout=10)


if __name__ == '__main__':
    run()
