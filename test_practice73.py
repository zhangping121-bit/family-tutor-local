"""Run the family homework flow in a disposable local or WorkBuddy profile."""
from playwright.sync_api import expect
from test_recovery import app_session


def navigate(page, key):
    page.evaluate('key=>openPath13(key)', key)


def enter(page, url, key):
    page.goto(url + '#' + key)
    page.wait_for_selector('#mic23')
    if page.locator('#consent29[open]').count():
        page.click('#consent29 [data-save]')


def verify_plan_edits(first, other):
    """A title edit in a stale window must never erase an independent checkmark."""
    def edit(page, title):
        navigate(page, 'board')
        page.locator('.todo23 [data-edit]').filter(has_text='动物名词').first.click()
        draft = page.locator('dialog.box23[open]')
        draft.locator('input[name=title]').fill(title)
        return draft

    def save(draft):
        draft.get_by_role('button', name='保存', exact=True).click()

    draft = edit(other, '动物名词与短句')
    current = first.locator('dialog.review73[open]')
    current.locator('[aria-pressed]').last.click()
    expect(current.locator('p')).to_contain_text('2 / 2')
    save(draft)
    expect(draft).to_have_count(0)
    first.reload()
    # Completed plans leave today's to-do list, but remain available on the task board.
    navigate(first, 'board')
    first.locator('.todo23 [data-edit]').filter(has_text='动物名词与短句').first.click()
    first.locator('dialog.box23[open]').get_by_role('button', name='打开学习内容').click()
    expect(current.locator('h2')).to_have_text('动物名词与短句')
    expect(current.locator('p')).to_contain_text('2 / 2')

    current.locator('header button').click()
    original = edit(first, '动物名词和课文')
    stale = edit(other, '动物名词和笔记')
    save(original)
    expect(original).to_have_count(0)
    save(stale)
    expect(stale.locator('[role=status]')).to_contain_text('动物名词和课文')
    expect(stale.locator('input[name=title]')).to_have_value('动物名词和笔记')
    stale.get_by_role('button', name='取消', exact=True).click()
    first.reload()
    expect(first.locator('.todo23 [data-edit]').filter(has_text='动物名词和课文')).to_have_count(1)


def run(url, context):
    p = context.new_page()
    p.set_default_timeout(8500)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    enter(p, url, 'diary70')
    for story in ('我种下一颗种子。', '今天下了一阵雨。'):
        p.fill('#text70', story)
        p.click('#save70')
        expect(p.locator('#text70')).to_have_value('')
        expect(p.locator('#history70')).to_contain_text(story)
    p.reload()
    expect(p.locator('#text70')).to_have_value('')
    expect(p.locator('#history70')).to_contain_text('种子')

    navigate(p, 'practice73')
    p.click('#add73')
    p.select_option('#type73', 'oral')
    p.fill('#title73', '英语课文')
    reference = 'On the farm.\n\nWe have a brown cow.'
    p.set_input_files('#doc73', dict(name='farm.txt', mimeType='text/plain', buffer=reference.encode()))
    expect(p.locator('#reference73')).to_have_value(reference)
    p.click('#confirm73')
    p.click('#next73')
    p.click('#plan73')
    expect(p.locator('#practice73 .status73')).to_contain_text('已加入')
    p.fill('.recite68 textarea', 'we have a brown cow')
    p.click('.recite68 .green')
    expect(p.locator('.result68')).to_contain_text('已记入学习记录')
    expect(p.locator('.metrics68 strong')).to_have_text('文字匹配率 100%')
    expect(p.locator('.recite68 .green')).to_be_disabled()
    p.click('#back73')
    p.locator('#practice73 nav').get_by_text('练习记录', exact=True).click()
    expect(p.locator('#items73 .item73')).to_have_count(1)
    navigate(p, 'records')
    expect(p.locator('#root')).to_contain_text('英语课文')
    navigate(p, 'todo')
    p.locator('#root').get_by_text('进入学习', exact=True).first.click()
    expect(p.locator('.source73')).to_have_text('We have a brown cow.')

    navigate(p, 'studyNotes')
    p.click('#write66')
    p.fill('#title66', '农场里的动物')
    p.select_option('#subject66', label='英语')
    p.fill('#text66', 'cow 和 sheep 的用法')
    # Browser traversal must neither lose an unfinished note nor show two prompts.
    prompts = []
    def dismiss(dialog):
        prompts.append(dialog.message)
        dialog.dismiss()

    p.on('dialog', dismiss)
    p.evaluate("history.back()")
    expect(p.locator('#text66')).to_have_value('cow 和 sheep 的用法')
    p.wait_for_timeout(350)
    assert len(prompts) == 1 and p.url.endswith('#studyNotes'), prompts
    p.remove_listener('dialog', dismiss)
    p.click('#save66')
    p.get_by_role('button', name='农场里的动物', exact=True).click()
    p.get_by_role('button', name='安排复习', exact=True).click()
    create = p.locator('dialog.lessonPlan73[open]')
    # 从英语笔记安排复习，优先匹配含有相同单词的口语练习。
    expect(create.locator('.pool73 button').first).to_contain_text('口语')
    create.locator('select').select_option('material')
    create.locator('.pool73 button').first.click()
    expect(create.locator('.selected73>div')).to_have_count(2)
    start = create.locator('.passage73 input')
    start.fill('3')
    assert not start.evaluate('n=>n.validity.valid')
    start.fill('2')
    expect(create.locator('.selected73')).to_contain_text('We have a brown cow.')
    create.locator('[name=topic]').fill('动物名词复习')
    for width in (320, 390, 1440):
        p.set_viewport_size(dict(width=width, height=780))
        assert create.evaluate('(d)=>d.scrollWidth<=d.clientWidth+1')
    create.locator('button[type=submit]').click()
    plan = p.locator('dialog.review73[open]')
    expect(plan).to_contain_text('动物名词复习')
    other = context.new_page()
    other.on('pageerror', lambda e: errors.append(str(e)))
    enter(other, url, 'todo')
    other.get_by_role('button', name='打开清单', exact=True).first.click()
    old = other.locator('dialog.review73[open]')
    expect(old.locator('p')).to_contain_text('0 / 2')
    plan.locator('[aria-pressed]').first.click()
    expect(plan.locator('p')).to_contain_text('1 / 2')
    old.locator('[aria-pressed]').last.click()
    expect(old).to_contain_text('另一窗口')
    old.get_by_role('button', name='更新清单', exact=True).click()
    expect(old.locator('p')).to_contain_text('1 / 2')
    expect(old.locator('[aria-pressed]').last).to_be_enabled()
    old.locator('header button').click()
    p.reload()
    p.get_by_role('button', name='打开清单', exact=True).first.click()
    expect(plan.locator('p')).to_contain_text('1 / 2')
    plan.locator('.selected73>div').last.locator('button').first.click()
    expect(p.locator('.source73')).to_have_text('We have a brown cow.')
    p.fill('.recite68 textarea', 'Still practising')
    p.on('dialog', dismiss)
    p.locator('.return73 button').first.click()
    expect(p.locator('.recite68 textarea')).to_have_value('Still practising')
    assert len(prompts) == 2, prompts
    p.remove_listener('dialog', dismiss)
    p.fill('.recite68 textarea', '')
    p.locator('.return73 button').first.click()
    expect(plan).to_be_visible()
    expect(plan.locator('[aria-pressed]').last).to_be_focused()
    verify_plan_edits(p, other)
    other.close()
    assert not errors, errors
    print('PASS diary, import, oral comparison, records, notes, plan, conflicts and resume')


if __name__ == '__main__':
    with app_session() as session:
        run(*session)
