"""Run against a temporary family with or without --wb."""
import sys

from playwright.sync_api import expect

from test_recovery import app_session


def check(url, context):
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(6000)
    page.goto(url + "#dashboard")
    nav = page.locator("#nav")
    expect(nav.locator("button")).to_have_count(7)
    if page.locator("dialog[open]").count():
        page.keyboard.press("Escape")
    expect(page.locator("#dash25>.title25>.row button")).to_have_count(3)
    expect(page.locator("#home60,#launch60,[data-math7=home]")).to_have_count(0)
    assert page.evaluate("""() => {
        const all = areas13.flatMap(area => area[3].map(item => item[0]))
        return new Set(all).size === all.length
    }""")

    def group(title):
        nav.locator('[aria-label="' + title + '"]').click()
        expect(nav.locator("[aria-current=page]")).to_have_attribute("aria-label", title)

    for width in (320, 375, 640):
        page.set_viewport_size({"width": width, "height": 800})
        for title, key in [
            ("全局看板", "board"),
            ("试卷与试题", "questions"),
            ("错题复习", "plan"),
            ("学科资料", "library34"),
            ("成绩与成长", "analysis29"),
            ("应用中心", "skills"),
        ]:
            group(title)
            page.select_option("#jump64", key)
            expect(page.locator("#jump64")).to_have_value(key)
            expect(page.locator("#sub11 [aria-current=page]")).to_have_attribute("data-page", key)
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+1"), (width, key)

    group("应用中心")
    if "--wb" in sys.argv:
        expect(page.locator("#jump64 option[value=wb]")).to_have_count(1)
    for tool in ("coach60", "math7"):
        expect(page.locator('#root [data-tool="' + tool + '"]').first).to_be_visible()
    group("成绩与成长")
    page.locator("details.more64:has(#import45) summary").click()
    expect(page.locator("#import45")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#import45")).to_be_hidden()
    group("全局看板")
    page.locator("#dash25 .project57 [data-project=privacy]").click()
    info = page.locator("#info57")
    page.locator("#panel64-privacy").evaluate("e => e.scrollTop = 80")
    top = page.locator("#panel64-privacy").evaluate("e => e.scrollTop")
    tabs = info.locator("[role=tablist]").bounding_box()
    for key in ("site", "help", "terms", "invite", "about", "privacy"):
        info.locator('[data-project="' + key + '"]').click()
        expect(page.locator("dialog[open]")).to_have_count(1)
        expect(info.locator("[aria-selected=true]")).to_have_attribute("data-project", key)
        assert info.locator("[role=tablist]").bounding_box() == tabs
    assert page.locator("#panel64-privacy").evaluate("e => e.scrollTop") == top
    page.keyboard.press("ArrowRight")
    expect(info.locator("[aria-selected=true]")).to_have_attribute("data-project", "terms")
    page.keyboard.press("Escape")
    expect(info).to_be_hidden()
    assert page.url.endswith("#dashboard")
    assert not errors, errors
    print("PASS grouped navigation, mobile picker, tools and help window")


if __name__ == "__main__":
    with app_session() as args:
        check(*args)
