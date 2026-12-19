"""The exam / planning / weekly report routes must work in both packages."""
from test_recovery import app_session
from playwright.sync_api import expect
import sys

def run():
    with app_session() as (url,ctx):
        base=url.split('/coach')[0].rstrip('/')
        headers={'Origin':base,'X-Tutor':'local','X-Learner':'main'}
        resp=ctx.request.post(base+'/api/family47',headers=headers,
            data=dict(action='setup',record=dict(name='测试档案',grade='九年级',subject47='数学'),term='上学期',consent=True))
        assert resp.ok
        errors=[]
        p=ctx.new_page()
        p.set_default_timeout(6000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url+'#exams47')
        try:
            p.wait_for_selector('#newExam47',timeout=12000)
            assert p.locator('#sub11 [data-page="weekly47"]').count()
            for name,score in [('上午场',90),('下午场',96)]:
                p.click('#newExam47')
                p.select_option('#examFields47 select',label='周测')
                p.fill('[name="exam47"]',name)
                p.fill('#rows45 [name="score"]',str(score))
                p.click('#scoreForm23 button.green')
                expect(p.locator('#result47')).to_contain_text(name)
                expect(p.locator('#result47')).to_contain_text('考后复盘')
            expect(p.locator('#exam47 option')).to_have_count(2)
            p.select_option('#type47',label='期中')
            expect(p.locator('#result47')).to_contain_text('暂无考试记录')
            p.select_option('#type47',label='周测')
            p.click('#sub11 [data-page="scores"]')
            expect(p.locator('#scoreList23')).to_contain_text('上午场')
            expect(p.locator('#scoreList23')).to_contain_text('下午场')
            with p.expect_download() as d:p.click('#allExport48')
            content=d.value.path().read_text('utf-8-sig')
            assert '上午场,周测' in content and '下午场,周测' in content
            rows=p.evaluate('(s)=>report23.parse(s)',content)
            assert len({r['key'] for r in rows})==2
            rows=p.evaluate('(s)=>report23.parse(s)','2024-05-01,地理,88,100')
            assert rows[0]['key']=='2024-05-01-地理-九年级'
            p.click('#sub11 [data-page="sprint47"]')
            p.fill('#sprint47 [name=title]','月考')
            p.fill('#sprint47 [name=scope]','相似三角形\n二次函数')
            p.click('#sprint47 button.green')
            expect(p.locator('#preview47 .line47')).to_have_count(7)
            p.click('#savePlan47')
            expect(p.locator('[data-check]')).to_have_count(7)
            p.locator('[data-check]').first.click()
            p.evaluate('()=>writes')
            p.reload()
            expect(p.locator('[data-check]')).to_have_count(7)
            p.click('#sub11 [data-page="weekly47"]')
            for text in ['上午场','下午场','完成 1 项安排']:
                expect(p.locator('.home47')).to_contain_text(text)
            with p.expect_download() as d:p.click('#poster47')
            out=d.value.path().read_bytes()
            assert out.startswith(b'\x89PNG') and len(out)>3000
            p.click('#prior47')
            expect(p.locator('.home47')).not_to_contain_text('上午场')
            p.click('#later47')
            expect(p.locator('.home47')).to_contain_text('上午场')
            for route in ['exams47','sprint47','weekly47']:
                p.click('#sub11 [data-page="'+route+'"]')
                for width in [320,390,820,1440]:
                    p.set_viewport_size({'width':width,'height':880})
                    p.wait_for_timeout(130)
                    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2'),(width,route)
            assert ctx.request.get(base+'/api/history47?limit=5',headers=headers).ok
            assert not errors,errors
            print('PASS exam sessions, sprint and weekly report '+('WorkBuddy' if '--wb' in sys.argv else 'local'))
        except Exception:
            print(errors,p.locator('body').inner_text()[-370:],flush=True)
            raise


def paper_exam(url, ctx):
    import pymupdf
    p = ctx.new_page()
    errors = []
    p.set_default_timeout(16000)
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('dialog', lambda d: d.accept())
    p.goto(url+'#scores')
    p.wait_for_selector('#year45')
    if p.locator('#consent29[open]').count():
        p.click('#consent29 [data-save]')
    p.select_option('#year45',value='九年级')
    p.evaluate("()=>openPath13('exams47')")
    p.click('#newExam47')
    form=p.locator('#scoreForm23')
    expect(p.locator('#editScore45')).to_contain_text('七年级')
    form.locator('[name=subject]').select_option(label='数学')
    form.locator('[name=type47]').select_option(label='期中')
    form.locator('[name=date]').fill('2026-11-16')
    form.locator('[name=score]').fill('100')
    form.locator('[name=max]').fill('100')
    form.locator('button.green').click()
    expect(form).to_have_count(0)
    direct="()=>Object.values(get11('scores23')).filter(Boolean)"
    first,=p.evaluate(direct)
    assert first['grade45']=='七年级' and not first.get('paper45')
    p.evaluate("()=>openPath13('papers')")
    p.select_option('#subjectnew',label='数学')
    p.select_option('#kindnew',label='期中')
    with pymupdf.open() as doc:
        page=doc.new_page()
        for i,line in enumerate(['七年级数学期中考试','数学　得分：100　满分：100','1、解方程 5x-7=18','2、解方程 2x+4=12']):
            page.insert_text((72,70+i*64),line,fontname='china-s',fontsize=18)
        p.set_input_files('#input0',dict(name='数学期中考试.pdf',mimeType='application/pdf',buffer=doc.tobytes()))
    p.check('#scanGrade45')
    p.click('#commit14')
    form.wait_for(timeout=40000)
    expect(form.locator('[name=type47]')).to_have_value('期中')
    expect(form.locator('[name=score]')).to_have_value('100')
    expect(form.locator('[name=max]')).to_have_value('100')
    form.locator('[name=date]').fill('2026-11-16')
    form.locator('button.green').click()
    expect(form).to_have_count(0)
    saved,=p.evaluate(direct)
    assert saved['paper45'] and saved['rev45'] != first['rev45']
    assert saved['resultRev45']==first['rev45']
    assert {k for k in saved if saved[k]!=first.get(k)}=={'paper45','rev45','resultRev45'}
    p.goto(url+'#exams47')
    p.reload()
    p.select_option('#type47',label='期中')
    p.locator('.linkedExam73').get_by_text('按知识点安排',exact=True).click()
    if p.locator('#consent29[open]').count():
        p.click('#consent29 [data-save]')
    expect(p.locator('.lessonPlan73 .selected73')).to_contain_text('数学')
    p.locator('.lessonPlan73 header button').click()
    p.locator('.linkedExam73').get_by_text('看试卷',exact=True).click()
    assert p.evaluate('()=>book.id')==saved['paper45']
    assert not errors,errors
    print('PASS grade, recognized midterm, existing score link without a second award, planner and paper')


if __name__=='__main__':
    run()
    with app_session() as session:
        paper_exam(*session)
