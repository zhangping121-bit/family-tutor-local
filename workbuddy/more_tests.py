"""Synthetic fixtures only. No browser or data access when this module is imported."""
import base64
import re


def exercise_tools(call):
    school = dict(grade='七年级', subject='数学')
    status = call('tutor_status')
    day = status['today']
    assert '运算失误' in status['causes']
    assert call('check_calculation',expression='(7-4)÷2',student='3/2')['result']=='correct'
    assert call('check_calculation',expression='1/0',student='1')['result']=='uncertain'

    first = dict(**school, question='计算 3 + 2', student='6', answer='5', reason='把加号看成乘号')
    a = call('save_mistake', **first)
    assert a['wrong'] and not a['cached']
    assert call('save_mistake', **first)['cached']
    assert call('study_summary')==dict(papers=1,questions=1,wrong=1)
    assert [p['numbers'] for p in call('list_papers')]==[[1]]
    assert call('show_page',page='errors')['ok']
    assert len(call('review_queue'))==1
    ref = dict(paper=a['paper'], number=1)
    assert '3' in call('read_question', **ref)['question']
    assert 'error' in call('record_review', **ref, result='ok', previous='first')
    for result in ('ok','ok','retell'):
        previous = a['previous']
        a = call('record_review', **ref, result=result, previous=previous)
        assert a['recorded'] and a['previous']!=previous
        assert a['wrong']==(result!='retell')
    assert not call('review_queue')

    item = dict(question='8-5',student='4',answer='3',cause='运算失误',reason='倒数时多算了起点',result='wrong')
    bad = dict(item,question='2+3',answer='4')
    assert 'error' in call('save_marked_paper',title='不能半张入库',items=[item,bad],**school)
    assert call('study_summary')['papers']==1
    other = dict(item,question='4+6',student='10',answer='10',result='correct',reason='正确',cause='待确认')
    paper = call('save_marked_paper',title='七年级数学 · 课后练习',items=[item,other],**school)['paper']
    assert call('paper_report',paper=paper)['counts']==dict(wrong=1,correct=1)
    assert call('review_page',offset=0,subject='数学')['total']==1
    rr = dict(paper=paper,number=1)
    detail = call('parent_detail',**rr)
    assert detail['note']==item['reason']
    lesson = dict(topic='整数减法',concept='减法和加法互为逆运算',example='八个球拿走五个',
                  opening='还剩下多少？',hint='想想五加几等于八',steps='从八开始倒数五个数',
                  answer='3',trap='不要把起点算进去',variant='9-6',solution='3')
    assert call('save_lesson',**rr,**lesson,previous=detail['previous'])['recorded']
    assert call('lesson_step',**rr,stage='提示')['递进提示']==lesson['hint']
    # The main workbench only presents a prepared lesson, unlike /simple.
    assert call('show_question',**rr,panel='question')['ok']
    assert call('show_page',page='dashboard')['ok']
    assert call('search_library',keyword='整数减法',subject='数学')['questions']

    quiz = call('create_quiz',title='变式练习',items=[
        dict(question='9-6',answer='3',source=paper+'#1',topic='减法'),
        dict(question='说说方法',answer='倒数',source='',topic='减法')],**school)['paper']
    assert call('submit_quiz',paper=quiz,number=1,student='3')['result']=='correct'
    u = call('submit_quiz',paper=quiz,number=2,student='数数')
    assert u['result']=='uncertain'
    assert call('mark_answer',paper=quiz,number=2,student='数数',answer='倒数',reason='表达不完整',
                result='wrong',cause='表达缺口',previous=u['previous'])['wrong']

    plan = call('save_plan',title='今晚的练习',tasks=[
        dict(day=day,task='独立复测整数减法',minutes=10,target=paper+'#1'),
        dict(day=day,task='用自己的话讲清解题步骤',minutes=5,target='')])
    assert call('set_task',id=plan['ids'][1],state='已完成')['state']=='已完成'
    assert len(call('get_plan',start=day,days=7))==2
    card = call('add_card',subject='数学',front='怎样检验减法？',back='用差加减数')
    assert call('due_cards',subject='全部')[0]['id']==card['id']
    assert call('flip_card',id=card['id'])['back']=='用差加减数'
    assert call('rate_card',id=card['id'],revision=0,rating='记得')['days']==1
    assert 'error' in call('rate_card',id=card['id'],revision=0,rating='记得')
    assert call('family_report',days=7)['subjects']['数学']['pending']==2

    assert call('preview_worksheet',lines='2+2=4\n3+2=6')['items'][1]['result']=='wrong'
    assert len(call('practice_variants',paper=paper,count=3)['items'])==3
    course=call('create_course',**school,title='同步课堂',outline='# 第一章\n减法\n除法')['course']
    assert call('list_courses',subject='全部')[0]['total']==2
    unit=call('course_progress',course=course)['units'][0]['unit']
    tests=[dict(question='5-3',options=['0','2','3','4'],key='B',explain='2+3=5'),
           dict(question='5-2',options=['1','2','3','4'],key='C',explain='3+2=5')]
    assert call('prepare_unit',unit=unit,notes='用加法来验算',items=tests)['ready']
    for ans in 'BC':
        test=call('open_unit',unit=unit)
        assert 'key' not in test
        result=call('submit_unit',ticket=test['ticket'],answer=ans)
        assert result['correct'] and result['passed']==(ans=='C')
        assert 'error' in call('submit_unit',ticket=test['ticket'],answer=ans)
    assert call('course_progress',course=course)['mastered']==1
    assert call('study_summary')==dict(papers=3,questions=5,wrong=2)


def exercise_photo(ctx,origin,call,snapshot):
    """Test the actual iframe and local OCR using an in-memory, fictional exercise."""
    page = ctx.new_page()
    try:
        page.goto(origin+'/assistant')
        page.wait_for_url(origin+'/coach#wb-home')
        frame=page.frame_locator('iframe#wbFrame')
        frame.get_by_text('今天从哪里开始？',exact=True).wait_for()
        snapshot(page,'home.png')
        for tab,heading in [('review','错题复习 ·'),('cards','到期记忆卡 ·'),('plan','七天安排'),
                            ('papers','练习卷与批改'),('library','查资料和知识点'),
                            ('report','家庭学习报告'),('photo','拍一题，先核对再保存')]:
            page.locator(f'#wbTabs button[data-wb="{tab}"]').click()
            frame.locator('section h2').filter(has_text=heading).first.wait_for()
            assert not frame.locator('#notice').inner_text(), tab
        png=page.evaluate("""() => {
            const sheet=document.createElement('canvas')
            sheet.width=760; sheet.height=180
            const c=sheet.getContext('2d')
            c.fillStyle='white'; c.fillRect(0,0,760,180)
            c.fillStyle='black'; c.font='bold 92px Arial'; c.fillText('3 + 2 = 6',65,120)
            return sheet.toDataURL('image/png').split(',')[1]
        }""")
        with page.expect_response(origin+'/api/coach/ocr',timeout=45000) as response:
            frame.locator('input[type=file]').set_input_files(
                {'name':'synthetic.png','mimeType':'image/png','buffer':base64.b64decode(png)})
        result=response.value
        assert result.ok, result.status
        ocr=result.json()
        assert isinstance(ocr['lines'],list)
        frame.locator('#notice').filter(has_text=re.compile(r'识别|核对|手动')).wait_for()
        raw=''.join(ocr['lines'])
        if re.sub(r'\s+','',raw)=='3+2=6':
            print('Synthetic photo: OCR exact',flush=True)
        else:
            print('Synthetic photo: corrected OCR draft before save',repr(raw[:80]),flush=True)
            frame.get_by_label('识别草稿',exact=False).fill('3+2=6')
        frame.get_by_role('button',name='从草稿提取算式',exact=True).click()
        assert frame.get_by_label('题目',exact=True).input_value()=='3+2'
        assert frame.get_by_label('孩子原答',exact=True).input_value()=='6'
        frame.get_by_role('button',name='本地验算',exact=True).click()
        frame.get_by_text('已验算，请确认后保存。',exact=True).wait_for()
        assert frame.get_by_label('参考答案',exact=True).input_value()=='5'
        snapshot(page,'photo.png')
        with page.expect_response(lambda r:r.url==origin+'/api/coach'
                and r.request.method=='POST'
                and r.request.post_data_json.get('name')=='save_marked_paper') as saved:
            frame.get_by_role('button',name='确认并保存',exact=True).click()
        frame.get_by_text('已保存，错题可在复习页查看。',exact=True).wait_for()
        record=saved.value.json()
        assert record['count']==1 and record['cached'] is False
        assert call('study_summary')==dict(papers=4,questions=6,wrong=3)
        read=call('parent_detail',paper=record['paper'],number=1)
        assert read['wrong'] and read['question']=='3+2'
        assert read['mark']['student']=='6' and read['answer']=='5'
        assert any(q['paper']==record['paper'] for q in call('review_queue'))
        page.set_viewport_size(dict(width=390,height=844))
        page.locator('#wbTabs button[data-wb="home"]').click()
        frame.get_by_text('今天从哪里开始？',exact=True).wait_for()
        assert page.evaluate('document.documentElement.scrollWidth<=393')
        assert frame.locator('body').evaluate(
            'b=>b.ownerDocument.documentElement.scrollWidth<=b.ownerDocument.documentElement.clientWidth+3')
        snapshot(page,'mobile.png')
    finally:
        page.close()
