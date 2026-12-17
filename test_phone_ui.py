"""Pair a simulated phone with an isolated loopback service. Needs Playwright and opencv-python."""
import base64
import json
import os
import cv2
import numpy as np
from playwright.sync_api import expect
from test_recovery import app_session


def run(url,ctx):
    origin=url.split('/coach')[0].rstrip('/')
    ctx.set_default_timeout(7500)
    api=ctx.request
    kid='main'
    def desktop(path,data=None):
        headers={'Origin':origin,'X-Tutor':'local','X-Learner':kid}
        address=origin+'/api/'+path
        r=api.get(address,headers=headers) if data is None else api.post(address,headers=headers,data=data)
        assert r.ok,(path,r.status,r.text()[:100])
        return r.json()
    def status():
        return desktop('phone53/state')
    def photo(key,remove=False):
        return api.post(origin+'/api/phone53/photo',
                        headers={'Origin':origin,'X-Tutor':'local','X-Learner':kid},
                        data={'id':key,'remove':remove})

    desktop('family47',dict(action='setup',record=dict(name='测试甲',grade='七年级'),consent=True))
    pack=dict(id='demo58',grade='七年级',subject='数学',term='下学期',edition='通用',title='手机练习',
              version=1,lessons=[dict(question=f'{i}+1',answer=str(i+1)) for i in range(12)])
    pack['lessons'][10].update(hint='从十向后数一格',explanation='十后面是十一',trap='多走一步',phase='复测',author='不能传给学生')
    r=api.post(origin+'/api/packs/install',headers={'Origin':origin,'X-Tutor':'local','X-Learner':kid},
               multipart={'file':{'name':'phone.json','mimeType':'application/json',
                                  'buffer':json.dumps(pack).encode()}})
    assert r.ok,(r.status,r.text()[:120])
    meta=r.json()
    assert '127.0.0.1' in status()['ips']
    desktop('phone53/start',dict(trusted=True,ip='127.0.0.1',id=meta['id'],sha256=meta['sha256']))
    info=status()
    raw=base64.b64decode(info['qr'].split(',')[1])
    img=cv2.imdecode(np.frombuffer(raw,np.uint8),cv2.IMREAD_GRAYSCALE)
    # Retry the same QR at different scales and with extra quiet space, like a phone camera.
    reader=cv2.QRCodeDetector()
    for frame in (img,cv2.copyMakeBorder(img,30,30,30,30,cv2.BORDER_CONSTANT,value=255),
                  cv2.resize(img,None,fx=1.5,fy=1.5,interpolation=cv2.INTER_NEAREST),
                  cv2.rotate(img,cv2.ROTATE_90_CLOCKWISE),cv2.GaussianBlur(img,(5,5),1.1)):
        link=reader.detectAndDecode(frame)[0]
        if link:break
    assert link.startswith(info['url']+'/#') and link.startswith('http://127.0.0.1:')
    phone=ctx.new_page()
    errors=[]
    phone.on('pageerror',lambda e:errors.append(str(e)[:85]))
    phone.set_viewport_size({'width':360,'height':740})
    phone.goto(link)
    expect(phone.locator('#lessons article')).to_have_count(10)
    assert status()['paired'] and not status()['qr']
    assert phone.evaluate('document.documentElement.scrollWidth<=innerWidth')
    phone.route('**/done?*',lambda route:route.abort())
    phone.click('button[data-index="0"]')
    expect(phone.locator('#status')).to_contain_text('恢复后')
    assert not status()['done']
    phone.unroute('**/done?*')
    phone.reload()
    expect(phone.locator('#count')).to_contain_text('1 / 12')
    assert status()['done']==[0]
    phone.set_viewport_size({'width':375,'height':720})
    phone.click('#next')
    expect(phone.locator('#lessons article')).to_have_count(2)
    # The phone only receives the exercise, never the editorial record.
    body=phone.evaluate("async()=>await ask('study?page=1')")
    assert 'author' not in body['lessons'][0] and body['indices']==[10,11]
    assert all(t in phone.locator('#lessons').text_content() for t in ['复测','从十向后数一格','十后面是十一','多走一步'])
    phone.click('[data-review="10"]')
    expect(phone.locator('#only61')).to_contain_text('待复习 · 1')
    assert status()['review']==[10] and status()['done']==[0]
    phone.click('#only61')
    expect(phone.locator('#lessons article')).to_have_count(1)
    expect(phone.locator('[data-index="10"]')).to_be_visible()
    phone.click('#only61')
    expect(phone.locator('#lessons article')).to_have_count(10)
    phone.click('#next')
    expect(phone.locator('#lessons article')).to_have_count(2)
    phone.click('button[data-index="11"]')
    expect(phone.locator('#count')).to_contain_text('2 / 12')
    assert status()['done']==[0,11]
    page=ctx.new_page()
    page.on('pageerror',lambda e:errors.append(str(e)[:120]))
    page.goto(url+'#dashboard')
    page.wait_for_selector('#dash25')
    page.wait_for_timeout(400)
    if page.locator('dialog[open]').count():page.keyboard.press('Escape')
    page.evaluate('openPacks50()')
    page.click('#all50')
    page.click('#packs50 [data-read]')
    expect(page.locator('#summary61')).to_contain_text('待复习 1')
    expect(page.locator('#lessonList61 section')).to_have_count(8)
    page.click('#next61')
    expect(page.locator('#lessonList61 section')).to_have_count(4)
    page.fill('#query61','10+1')
    expect(page.locator('#lessonList61 section')).to_have_count(1)
    page.fill('#query61','')
    page.click('[data-mode61=review]')
    expect(page.locator('#q61-10')).to_be_visible()
    page.set_viewport_size({'width':360,'height':740})
    assert page.locator('#packs50').evaluate('(d)=>d.scrollWidth<=d.clientWidth+1')
    page.click('[data-mark="10"]')
    expect(page.locator('#summary61')).to_contain_text('待复习 0')
    phone.click('#sync')
    expect(phone.locator('#count')).to_contain_text('3 / 12')
    assert status()['done']==[0,10,11]
    page.click('#back50')
    page.click('#graph59')
    page.click('#math61')
    if page.locator('#consent29').count():page.locator('#consent29 [data-save]').click()
    page.wait_for_selector('#mathTrail7 main h1')
    page.locator('#mathTrail7 [data-op="close"]').first.click()
    expect(page.locator('#math61')).to_be_visible()
    page.close()
    phone.click('#imageTab')
    test=np.full((700,450,3),255,dtype=np.uint8)
    cv2.putText(test,'5 + 6 = ?',(48,96),cv2.FONT_HERSHEY_SIMPLEX,1.4,(20,20,20),2)
    phone.set_input_files('#album',{'name':'sheet.png','mimeType':'image/png',
                                   'buffer':cv2.imencode('.png',test)[1].tobytes()})
    expect(phone.locator('#upload')).to_be_visible()
    assert not status()['photos']
    assert phone.evaluate('document.documentElement.scrollWidth<=innerWidth')
    phone.click('#upload')
    expect(phone.locator('#feedback')).to_contain_text('已传到电脑')
    pid,=status()['photos']
    kid=desktop('family47',dict(action='new',record=dict(name='测试乙',grade='高一'),consent=True))['active']
    assert not status()['active'] and not desktop('packs/marks')
    assert photo(pid).status==404
    kid=desktop('family47',dict(action='switch',id='main'))['active']
    assert set(desktop('packs/marks'))=={'pack50:demo58:1:0','pack50:demo58:1:10','pack50:demo58:1:11'}
    response=photo(pid)
    assert response.ok and response.headers['content-type']=='image/jpeg'
    decoded=cv2.imdecode(np.frombuffer(response.body(),np.uint8),cv2.IMREAD_GRAYSCALE)
    assert decoded.shape==(700,450) and decoded[:150].min()<100
    assert photo(pid,True).ok and not status()['photos']
    desktop('phone53/stop',{})
    assert not status()['active'] and not errors,errors
    phone.close()
    print('PASS phone pairing, offline queue, paging, photo review and learner isolation')


if __name__=='__main__':
    os.environ['FD_PHONE_TEST']='1'
    with app_session() as session:run(*session)