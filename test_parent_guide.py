"""Parent help, announcements and school reports. Uses an isolated library in either edition."""
from hashlib import sha256
import re

from playwright.sync_api import expect

from test_recovery import app_session


def run():
    with app_session() as (url, ctx):
        base = url.split('/coach')[0].rstrip('/')
        headers = {'Origin': base, 'X-Tutor': 'local', 'X-Learner': 'main'}

        def post(api, body):
            res = ctx.request.post(base + '/api/' + api, headers=headers, data=body)
            assert res.ok, res.status

        post('family47', dict(action='setup', record=dict(name='测试', grade='七年级', subject47='数学'),
                              term='上学期', consent=True))
        raw = sha256(b'familydesk.school.raw97').hexdigest()
        rows = [('语文', 72), ('体育', 18), ('总分', 90), ('', 66)]
        post('progress', {raw: {str(i): dict(date='2024-03-01' if subject else '2024-03-02',
              grade45='七年级', type47='其他', exam47='练习', subject=subject, score=score, max=None)
              for i, (subject, score) in enumerate(rows)}})
        p = ctx.new_page()
        p.set_default_timeout(8000)
        errors = []
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.goto(url + '#practice73')
        p.click('#consent29 [data-save]')
        p.wait_for_function('guard29.saved()')
        p.evaluate("openPath13('dashboard')")
        p.wait_for_selector('#dash25')
        p.click('.project57 [data-project=about]')
        expect(p.locator('#panel64-about h1')).to_be_visible()
        p.click('#tab64-learn')
        p.click('#panel64-learn [data-topic98="2"]')
        p.set_viewport_size({'width': 375, 'height': 800})
        expect(p.locator('#panel64-learn select')).to_be_visible()
        assert p.locator('#info57').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        p.click('#panel64-learn .jump98')
        expect(p.locator('[data-latest98]')).to_have_count(2)
        expect(p.locator('#school97 .mark97')).to_have_count(4)
        parsed = p.evaluate("report23.parse('2024-02-01,数学,75\\n2024-02-02,英语,93,120')")
        assert parsed[0]['max'] == 100 and parsed[0]['defaultMax98']
        assert parsed[1]['max'] == 120 and not parsed[1].get('defaultMax98')
        p.click('[data-latest98="体育"]')
        p.click('#school97 [data-fill97]')
        expect(p.locator('#editScore45 [name=max]')).to_have_value('100')
        p.fill('#editScore45 [name=max]', '30')
        p.click('#editScore45 button.green')
        expect(p.locator('[data-latest98="体育"]')).to_contain_text('30')
        expect(p.locator('#scoreList23 [data-fix]')).to_have_count(1)
        p.reload()
        expect(p.locator('[data-latest98="体育"]')).to_contain_text('30')
        p.evaluate("openPath13('exams47')")
        expect(p.locator('#exam47 option')).to_have_count(2)
        expect(p.locator('#examSchool98')).to_contain_text('学科待核')
        p.select_option('#exam47', index=1)
        expect(p.locator('#examSchool98 .mark97')).to_have_count(3)
        expect(p.locator('#result47')).to_contain_text('18 / 30')
        expect(p.locator('#result47')).not_to_contain_text('NaN')
        p.set_viewport_size({'width': 1280, 'height': 800})
        p.evaluate("openPath13('updates')")
        expect(p.locator('#searchUpdates73')).to_be_visible()
        expect(p.locator('.hubBell')).to_have_class(re.compile('hubUnread'))
        p.click('.hubBell')
        expect(p.locator('.hubLetter')).to_contain_text('家有同桌开发者')
        expect(p.locator('.hubDialog')).not_to_contain_text('查看完整日志')
        p.keyboard.press('Escape')
        p.reload()
        expect(p.locator('.hubBell')).not_to_have_class(re.compile('hubUnread'))
        assert not errors, errors
        print('PASS parent guide, independent announcements, unverified subjects, editable maximum and exam grouping')


if __name__ == '__main__':
    run()
