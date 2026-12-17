"""Exercise entering the same reviewed question in the wrong-answer list again."""
from pathlib import Path
from test_recovery import app_session
from playwright.sync_api import expect

with app_session() as (url, ctx):
    origin = url.split('/coach')[0].rstrip('/')
    headers = {'Origin':origin,'X-Tutor':'local','X-Learner':'main'}

    def send(path, **fields):
        res = ctx.request.post(origin+'/api/'+path, headers=headers, **fields)
        assert res.ok, (path,res.status)
        return res.json()

    send('family47', data=dict(action='setup',record={'name':'测试','grade':'七年级','subject47':'数学','edition':'华东师大版'},term='上学期',consent=True))
    book = send('import',multipart={'papers':{'name':'demo.pdf','mimeType':'application/pdf','buffer':Path('demo.pdf').read_bytes()}})['id']
    send('progress',data={book:{'1':{'wrong':True,'due':90000}}})
    for rev,action in enumerate(('independent','retell','independent')):
        send('study/answer',data=dict(book=book,n=1,revision=rev,result=action))
    p = ctx.new_page()
    p.set_default_timeout(5500)
    p.goto(url+'#dashboard')
    p.wait_for_selector('#dash25')
    p.wait_for_timeout(510)
    if p.locator('dialog[open]').count():
        p.keyboard.press('Escape')

    def show_list():
        p.evaluate("(id)=>{book=all.find(o=>o.id===id);filter=0;topic=-1;list()}",book)

    def first_action(label):
        button = p.locator('#root article').first.get_by_role('button',name=label,exact=True)
        expect(button).to_be_visible(timeout=2000)
        return button

    show_list()
    first_action('收进错题本').click()
    first_action('移出错题本')
    p.evaluate('()=>writes')
    state = ctx.request.get(origin+'/api/state',headers=headers).json()['progress'][book]['1']
    assert state['review']['status']=='pending' and not state.get('due'),state
    first_action('移出错题本').click()
    first_action('收进错题本')
    p.evaluate('()=>writes')
    state = ctx.request.get(origin+'/api/state',headers=headers).json()['progress'][book]['1']
    assert state['review']['status']=='removed' and not state['wrong'],state
    p.reload()
    p.wait_for_selector('#dash25')
    p.wait_for_timeout(350)
    show_list()
    first_action('收进错题本')
    print('PASS re-enroll, due, remove and reload')
