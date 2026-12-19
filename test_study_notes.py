"""Exercise the shared notebook using only throwaway family profiles and synthetic files."""
from pathlib import Path
from io import BytesIO
from zipfile import ZipFile, ZIP_DEFLATED
from playwright.sync_api import expect
from test_recovery import app_session
import sys

SHEET_TITLE = '地理 · 气候判读复习讲义'

def open_sheet(p):
    # Both windows must act on the same sheet, even if a linked daily note sorts first.
    p.select_option('#type66',value='sheet')
    expect(p.locator('#rows66 [data-read]')).to_have_count(1)
    p.locator('#rows66').get_by_role('button',name=SHEET_TITLE,exact=True).click()
    expect(p.get_by_role('dialog',name=SHEET_TITLE,exact=True)).to_be_visible()

def package(rows):
    buf=BytesIO()
    with ZipFile(buf,'w',ZIP_DEFLATED) as z:
        for name,data in rows.items():
            z.writestr(name,data)
    return buf.getvalue()

def files():
    doc='<w:document xmlns:w="urn:word"><w:p><w:r><w:t>课堂重点是冬季温和多雨。</w:t></w:r></w:p></w:document>'
    slide='<p:sld xmlns:p="urn:pres" xmlns:a="urn:drawing"><a:p><a:r><a:t>{}</a:t></a:r></a:p></p:sld>'
    slides={
      'ppt/presentation.xml':'<p:presentation xmlns:p="urn:p" xmlns:r="urn:r"><p:sldIdLst><p:sldId r:id="r3"/><p:sldId r:id="r2"/><p:sldId r:id="r1"/></p:sldIdLst></p:presentation>',
      'ppt/_rels/presentation.xml.rels':'<Relationships>'+''.join('<Relationship Id="r%d" Target="slides/slide%d.xml"/>'%(n,n) for n in range(1,4))+'</Relationships>',
      'ppt/slides/slide1.xml':slide.format('冬季降水多的原因是受西风影响。'),
      'ppt/slides/slide2.xml':slide.format(''),
      'ppt/slides/slide3.xml':slide.format('地中海气候的特点是夏季炎热干燥，冬季温和多雨。'),
    }
    return [dict(name=n,mimeType='application/octet-stream',buffer=v) for n,v in [
      ('课上笔记.docx',package({'word/document.xml':doc})),
      ('气候判读.pptx',package(slides)),
      ('学习摘抄.txt','亚洲地形以高原和山地为主。'.encode()),
      ('提纲.md','## 概念\n年降水量是各月降水量的总和。'.encode()),
      ('损坏.pptx',b'invalid'),
    ]]

def enter(p, mode='save'):
    p.wait_for_selector('#notes66',timeout=12000)
    p.wait_for_timeout(400)
    if p.locator('#consent29[open]').count():
        p.locator('#consent29 [data-'+mode+']').click()
    p.wait_for_timeout(260)
    expect(p.locator('#notes66')).to_be_visible()

def shape(p,tag,shot):
    for width in [320,390,820,1440]:
        p.set_viewport_size({'width':width,'height':870})
        p.wait_for_timeout(160)
        size=p.evaluate('''()=> [document.documentElement,document.querySelector('#notes66'),...document.querySelectorAll('dialog.notes66[open]')].map(el=>[el.clientWidth,el.scrollWidth])''')
        assert all(w+2>=s for w,s in size),(width,tag,size)
        if shot:shot(p,tag+'-'+str(width))
    p.evaluate("document.documentElement.style.fontSize='200%'")
    p.set_viewport_size({'width':390,'height':780})
    p.wait_for_timeout(180)
    assert p.evaluate('()=>document.documentElement.scrollWidth<=innerWidth+2'), tag
    p.evaluate("document.documentElement.style.fontSize=''")
    p.set_viewport_size({'width':1220,'height':870})

def use(p,shot=None):
    p.set_default_timeout(5250)
    enter(p)
    assert p.evaluate('guard29.saved()')
    p.evaluate("""async()=>{await put11('notes','n'+day11(),'明天回顾气候图的读法。')
      if(ids11.material)await put11('material','test_memo',{title:'旅行日记',app:'civic',text:'读图口诀要点。',note:'注意横坐标。'})
      openPath13('studyNotes')}""")
    expect(p.locator('#rows66')).to_contain_text('今日笔记')
    if p.evaluate('!!ids11.material'):
        expect(p.locator('#rows66')).to_contain_text('旅行日记 · 批注')
    p.click('#write66')
    p.fill('#title66','气候易错点')
    p.select_option('#subject66',label='地理')
    p.fill('#text66','南北半球的季节相反。注意看最热月是几月。<img src=x onerror="window.bad66=1">')
    p.click('#save66')
    p.wait_for_selector('#save66',state='detached')
    p.click('#import66')
    p.select_option('#subject66',label='地理')
    p.set_input_files('#files66',files())
    expect(p.locator('#confirm66')).to_have_text('确认导入 4 份')
    expect(p.locator('#checks66')).to_contain_text('有 1 页没有可提取文字')
    expect(p.locator('#checks66')).to_contain_text('未导入')
    p.click('#confirm66')
    p.wait_for_selector('#confirm66',state='detached')
    p.fill('#search66','西风')
    expect(p.locator('#rows66 [data-read]')).to_have_count(1)
    p.locator('#rows66 input').first.check()
    p.fill('#search66','')
    p.select_option('#type66',value='note')
    p.select_option('#sub66',value='地理')
    expect(p.locator('#rows66 [data-read]')).to_have_count(1)
    p.locator('#rows66 input').first.check()
    p.select_option('#type66',value='')
    expect(p.locator('#summary66')).to_contain_text('已选 2 份')
    shape(p,'library',shot)
    p.click('#make66')
    p.wait_for_selector('#download66')
    body=p.locator('dialog.notes66 article')
    expect(body).to_contain_text('易错提醒')
    expect(body).to_contain_text('受西风影响')
    assert p.locator('dialog.notes66 img').count()==0
    assert not p.evaluate("!!window.bad66")
    body.locator('summary').click()
    expect(body.locator('details')).to_contain_text('西风')
    shape(p,'sheet',shot)
    body.locator('[data-page-num="3"]').first.click()
    expect(p.locator('.focus66')).to_contain_text('受西风影响')
    assert '夏季炎热' in p.locator('dialog.notes66').last.locator('article').inner_text().split('第 3 页')[0]
    p.keyboard.press('Escape')
    p.wait_for_selector('.focus66',state='detached')
    p.click('#edit66')
    p.fill('#title66',SHEET_TITLE)
    p.click('#save66')
    p.wait_for_selector('#download66')
    with p.expect_download() as obj:p.select_option('#download66',value='docx')
    word=obj.value.path().read_bytes()
    with ZipFile(BytesIO(word)) as z:
        assert z.testzip() is None
        from xml.etree import ElementTree
        root=ElementTree.fromstring(z.read('word/document.xml'))
        assert '受西风影响' in ''.join(root.itertext())
        assert root.find('.//{*}pageBreakBefore') is not None
    if shot:shot(p,'word',word)
    with p.expect_download() as obj:p.select_option('#download66',value='md')
    md=obj.value.path().read_text('utf-8-sig')
    assert '气候判读.pptx' in md and '## 参考答案' in md and '第 3 页' in md
    if shot:shot(p,'markdown',obj.value.path().read_bytes())
    p.click('#print66')
    p.wait_for_timeout(270)
    if shot:shot(p,'print',b'')
    p.keyboard.press('Escape')
    p.reload()
    enter(p)
    expect(p.locator('#rows66')).to_contain_text('气候判读复习讲义')
    open_sheet(p)
    expect(p.locator('dialog.notes66 article')).to_contain_text('西风')
    p.keyboard.press('Escape')
    p.wait_for_timeout(250)
    return md

def import_scan(p):
    """Use the real file picker and transport, and verify only the corrected text survives."""
    import pymupdf
    from tempfile import TemporaryDirectory

    with TemporaryDirectory() as folder:
        sample = Path(folder) / 'classroom.pdf'
        with pymupdf.open() as doc:
            doc.new_page().insert_text((64, 64), 'Leaves grow in the spring.')
            doc.save(sample)
        p.click('#write66')
        p.fill('#title66', '春天的树叶')
        p.fill('#text66', '先看图片。')
        with p.expect_file_chooser() as picker:
            p.click('#photo66')
        picker.value.set_files(sample)
        expect(p.locator('#read66')).to_contain_text('已追加', timeout=18000)
        expect(p.locator('#text66')).to_have_value('先看图片。\n\nLeaves grow in the spring.')
        p.click('#save66')
        p.wait_for_selector('#save66',state='detached')
        p.click('#import66')
        p.set_input_files('#files66',sample)
        preview=p.locator('#checks66 textarea')
        expect(preview).to_have_value('Leaves grow in the spring.', timeout=18000)
        preview.fill('Spring has come. 春天到了。')
        p.click('#confirm66')
        p.wait_for_selector('#confirm66',state='detached')
        p.reload()
        enter(p)
        for term in ['春天到了','Leaves grow']:
            p.fill('#search66',term)
            expect(p.locator('#rows66 [data-read]')).to_have_count(1)
        p.fill('#search66','')


def run():
    with app_session() as (url,ctx):
        base=url.split('/coach')[0].rstrip('/')
        def change(action, kid='main'):
            resp=ctx.request.post(base+'/api/family47',headers={'Origin':base,'X-Tutor':'local','X-Learner':kid},
                data=dict(action=action,record=dict(name='同学甲' if action=='setup' else '同学乙',grade='七年级',subject47='地理'),term='上学期',consent=True))
            assert resp.ok,resp.status
        change('setup')
        p=ctx.new_page()
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto(url+'#studyNotes')
        use(p)
        stale=ctx.new_page()
        stale.goto(url+'#studyNotes')
        enter(stale)
        open_sheet(stale)
        stale.click('#edit66')
        expect(stale.locator('#title66')).to_have_value(SHEET_TITLE)
        stale.fill('#title66','另一窗口的过期编辑')
        open_sheet(p)
        p.once('dialog',lambda dialog:dialog.accept())
        p.click('#remove66')
        expect(p.locator('#rows66 [data-read]')).to_have_count(0)
        stale.click('#save66')
        expect(stale.locator('dialog.notes66 [role=status]')).to_contain_text('已修改或删除')
        stale.close()
        p.select_option('#type66',value='file')
        p.locator('#rows66 [data-read]').first.click()
        p.click('#memo66')
        p.fill('#text66','原理需要用示意图展示。')
        p.route('**/api/progress',lambda r:r.abort())
        p.click('#save66')
        expect(p.locator('#text66')).to_have_value('原理需要用示意图展示。')
        expect(p.locator('dialog.notes66 [role=status]')).not_to_be_empty()
        p.unroute('**/api/progress')
        p.click('#save66')
        expect(p.locator('#summary66')).to_contain_text('已选 2 份')
        p.click('#make66')
        expect(p.locator('dialog.notes66 article')).to_contain_text('用示意图')
        p.keyboard.press('Escape')
        p.reload()
        enter(p)
        expect(p.locator('#rows66')).not_to_contain_text('另一窗口的过期编辑')
        expect(p.locator('#rows66')).not_to_contain_text(SHEET_TITLE)
        import_scan(p)
        change('new')
        p.reload()
        enter(p,'temp')
        expect(p.locator('#rows66 [data-read]')).to_have_count(0)
        p.click('#write66')
        p.fill('#title66','这次临时笔记')
        p.fill('#text66','不应带入下个会话。')
        p.click('#save66')
        expect(p.locator('#rows66')).to_contain_text('这次临时笔记')
        p.reload()
        enter(p,'temp')
        expect(p.locator('#rows66 [data-read]')).to_have_count(0)
        assert not errors,errors
        print('PASS study notes', 'WorkBuddy' if '--wb' in sys.argv else 'local')
if __name__=='__main__':run()
