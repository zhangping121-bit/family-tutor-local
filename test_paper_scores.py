"""Check real PDF import and score linking in an isolated family."""
import os
from pathlib import Path
import pymupdf
from playwright.sync_api import expect
from test_recovery import app_session
from scores_io import read_rows

def run(url,ctx):
    rows=read_rows(['数学 得分 96 满分 120','英语 得分 69.5','语文 得分 44 满分 100'])
    assert [r['max'] for r in rows]==['120','','100'],rows
    p=ctx.new_page()
    p.set_default_timeout(9000)
    errors=[]
    p.on('pageerror',lambda err:errors.append(str(err)))
    p.on('dialog',lambda dialog:dialog.accept())
    p.goto(url+'#scores')
    p.wait_for_selector('#add45')
    if p.locator('#consent29[open]').count():
        p.click('#consent29 [data-save]')
    def go(route):p.evaluate("route=>openPath13(route)",route)
    def snapshot(name):
        if os.getenv('PAPER_SCREEN_DIR'):
            p.screenshot(path=Path(os.environ['PAPER_SCREEN_DIR'])/(name+'.png'))
    def upload(sub,tag):
        go('papers')
        p.select_option('#subjectnew',label=sub)
        p.select_option('#kindnew',label='期中')
        with pymupdf.open() as doc:
            page=doc.new_page()
            for i,line in enumerate([tag,'七年级'+sub+'期中考试','1、已知直线 AB 与 CD 相交于点 O，∠AOC 与 ∠BOD 的和为 68°，求 ∠AOD。','2、若 OE 平分 ∠AOD，求 ∠AOE 的度数并说明理由。']):
                page.insert_text((72,70+i*64),line,fontname='china-s',fontsize=18)
            p.set_input_files('#input0',dict(name=tag+'.pdf',mimeType='application/pdf',buffer=doc.tobytes()))
        p.uncheck('#scanGrade45')
        p.click('#commit14')
        p.wait_for_function('()=> !loading && book && !book.built && view==="list"',timeout=40000)
        return p.evaluate('book.id')
    def saved():
        return p.evaluate("()=>Object.values(get11('scores23')).filter(Boolean)")
    form=p.locator('#scoreForm23')
    def submit():
        form.locator('button.green').click()
        expect(form).to_have_count(0)
    go('scores')
    p.click('#add45')
    p.select_option('#rows45 [name=subject]',label='数学')
    p.fill('#rows45 [name=score]','96')
    p.fill('#rows45 [name=max]','120')
    p.click('[data-add]')
    last=p.locator('#rows45 .row45').last
    last.locator('[name=subject]').select_option(label='英语')
    last.locator('[name=score]').fill('69.5')
    submit()
    assert len(saved())==2
    paper=upload('数学','数学期中综合练习')
    go('today')
    mark=p.locator('.paperRow14 .paperMark99').first
    mark.click()
    expect(p.locator('.existing99 option')).to_have_count(2)
    p.select_option('.existing99 select',index=1)
    expect(form.locator('[name=score]')).to_have_value('96')
    expect(form.locator('[name=max]')).to_have_value('120')
    expect(form.locator('.pair99 select')).to_have_value(paper)
    expect(form.locator('.pair99')).to_contain_text('80%')
    for width in (320,390,820,1440):
        p.set_viewport_size(dict(width=width,height=830))
        p.wait_for_timeout(180)
        snapshot('mark'+str(width))
        assert p.locator('#editScore45').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),width
    submit()
    expect(mark).to_contain_text('96 / 120')
    assert len(saved())==2
    assert not next(r for r in saved() if r['subject']=='英语').get('paper45')
    p.wait_for_timeout(300)
    snapshot('paired')
    p.reload()
    go('today')
    expect(mark).to_contain_text('80%')
    mark.click()
    form.locator('[name=max]').fill('90')
    expect(form.locator('.pair99')).to_contain_text('不能超过满分')
    form.locator('button.green').click()
    expect(form).to_be_visible()
    form.locator('[name=max]').fill('150')
    form.locator('[name=score]').fill('103.5')
    submit()
    expect(mark).to_contain_text('103.5 / 150 · 69%')
    go('scores')
    expect(p.locator('#scoreList23')).to_contain_text('103.5 / 150')
    p.click('[data-view99]')
    assert p.evaluate('book.id')==paper
    p.locator('button.paperMark99').first.click()
    form.locator('.pair99 select').select_option(value='')
    submit()
    go('today')
    expect(mark).to_contain_text('录入或关联')
    assert len(saved())==2
    assert not any(r.get('paper45') for r in saved())
    p.locator('.paperRow14 .etc14').first.click()
    p.fill('#paperMax99','120')
    p.click('#videoPane [type=submit]')
    expect(mark).to_contain_text('满分 120')
    go('scores')
    p.click('#add45')
    form.locator('[name=subject]').select_option(label='英语')
    expect(form.locator('.pair99 select option')).to_have_count(1)
    form.locator('[name=subject]').select_option(label='数学')
    form.locator('.pair99 select').select_option(value=paper)
    expect(form.locator('[name=max]')).to_have_value('120')
    form.locator('[name=exam47]').fill('补测')
    form.locator('[name=score]').fill('0')
    submit()
    go('today')
    expect(mark).to_contain_text('0 / 120 · 0%')
    assert len(saved())==3
    # A second, stale form must not create a different exam for this paper.
    base=url.split('/coach')[0].rstrip('/')
    key=p.evaluate('ids11.scores23')
    row=next(r for r in saved() if r.get('paper45'))
    other=row['date']+'-数学-其他-X'
    response=ctx.request.post(base+'/api/progress',
        headers={'Origin':base,'X-Tutor':'local','X-Learner':'main'},
        data={key:{other:dict(row,exam47='X',type47='其他')},'expected47':{other:None}})
    assert response.status==409,response.status
    assert not errors,errors
    print('PASS separate subjects, existing records, original paper, fractions, corrections, unlink and zero')

if __name__=='__main__':
    with app_session() as session:
        run(*session)
