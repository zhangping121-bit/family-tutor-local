"""Single-family, local syllabus and assessment state for the WorkBuddy edition."""
import hashlib
import json
import re
import secrets
from contextlib import closing
from datetime import date, timedelta

from fastapi import HTTPException, Request
from fastapi.responses import FileResponse
from starlette.concurrency import run_in_threadpool

import wb_scope
from coach_schema import obj, valid
from curriculum_schema import TOOLS

NAMES = {name: obj(**args) for name, _, args in TOOLS}
WRITES = {"create_course", "prepare_unit", "open_unit", "submit_unit"}


def reject_if(condition, message):
    if condition:
        raise HTTPException(422, message)


def uid(value):
    return hashlib.sha256(json.dumps(value, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def parse(outline):
    items, chapter = [], "课程内容"
    for line in outline.splitlines():
        line = line.strip()
        if not line:
            continue
        if line.startswith("#") or re.fullmatch(r"第[零一二三四五六七八九十百〇两0-9]+(?:章|单元).*", line) and "|" not in line and "｜" not in line:
            chapter = line.lstrip("#").strip()
            reject_if(not chapter or len(chapter) > 100, "章节名请控制在 1 到 100 字")
            continue
        pair = re.split("[|｜]", line, maxsplit=1)
        if len(pair) == 2:
            chapter = pair[0].strip()
        title = re.sub(r"^[-*•]\s+", "", pair[-1]).strip()
        reject_if(not 0 < len(chapter) <= 100 or not 0 < len(title) <= 160,
                  "请填写章节与课题，章节不超过 100 字，课题不超过 160 字")
        items.append((chapter, title))
    reject_if(not 1 <= len(items) <= 200, "每门课需 1 到 200 个课题，章节标题下请另写课题")
    return items


def current(c, unit):
    row = c.execute("SELECT u.*,c.subject,c.grade,c.title AS course_name FROM wb_units u "
                    "JOIN wb_courses c ON c.id=u.course WHERE u.id=?", (unit,)).fetchone()
    reject_if(not row, "未找到课次，请刷新课程目录")
    return dict(row)


def public(u):
    status = ("未备课" if not u["items"] else "已掌握" if u["streak"] >= 2
              else "复习中" if u["attempts"] else "学习中" if u["ticket"] else "待开课")
    return dict(unit=u["id"], chapter=u["chapter"], title=u["title"], position=u["pos"],
                status=status, streak=u["streak"], attempts=u["attempts"], due=u["due"])


def progress(c, course):
    row = c.execute("SELECT * FROM wb_courses WHERE id=?", (course,)).fetchone()
    reject_if(not row, "未找到课程，请重新选择")
    lessons = [public(x) for x in c.execute("SELECT * FROM wb_units WHERE course=? ORDER BY pos", (course,))]
    now = date.today().isoformat()
    due = sorted((x for x in lessons if x["due"] and x["due"] <= now), key=lambda x: x["due"])
    ready = [x for x in lessons if not x["due"] and x["status"] != "未备课"]
    setup = [x for x in lessons if x["status"] == "未备课"]
    future = sorted((x for x in lessons if x["due"] and x["due"] > now), key=lambda x: x["due"])
    return dict(course=course, subject=row["subject"], grade=row["grade"], title=row["title"],
                total=len(lessons), mastered=sum(x["streak"] >= 2 for x in lessons),
                due=len(due), next=(due + ready + setup + future)[0], units=lessons)


def schedule(c, u, due, passed):
    if not c.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='wb_steps'").fetchone():
        return
    marker = "unit:" + u["id"]
    # A unit contributes at most one outstanding suggestion to the shared planner.
    c.execute("INSERT OR REPLACE INTO wb_steps(id,title,day,task,minutes,target,state) VALUES(?,?,?,?,?,?,?)",
              (marker, u["subject"] + " · " + u["course_name"], due,
               ("间隔复测" if passed else "复练") + " · " + u["title"], 10, "", "待完成"))


def dispatch(core, c, name, a):
    reject_if(name not in NAMES or not valid(NAMES[name], a), "课程参数有误，请核对题目、选项与答案")
    if name == "create_course":
        units = parse(a["outline"])
        fields = [a[k].strip() for k in ("subject", "grade", "title")]
        course = uid([fields, units])
        added = c.execute("INSERT OR IGNORE INTO wb_courses(id,subject,grade,title) VALUES(?,?,?,?)",
                          (course, *fields)).rowcount
        if added:
            c.executemany("INSERT INTO wb_units(id,course,pos,chapter,title) VALUES (?,?,?,?,?)",
                          [(uid([course, i]), course, i, ch, title)
                           for i, (ch, title) in enumerate(units, 1)])
        return dict(course=course, total=len(units), cached=not added)
    if name == "list_courses":
        return [dict(r) for r in c.execute(
            """SELECT c.id AS course,c.subject,c.grade,c.title,COUNT(*) AS total,
                      SUM(u.streak>=2) AS mastered,SUM(u.due<>'' AND u.due<=?) AS due
               FROM wb_courses c JOIN wb_units u ON c.id=u.course
               WHERE ?='全部' OR c.subject=? GROUP BY c.id ORDER BY c.rowid DESC""",
            (date.today().isoformat(), a["subject"], a["subject"]))]
    if name == "course_progress":
        return progress(c, a["course"])
    if name == "submit_unit":
        row = c.execute("SELECT id FROM wb_units WHERE ticket=?", (a["ticket"],)).fetchone()
        reject_if(not row, "本题已提交或已更新，请重新开课")
        u = current(c, row[0])
        items = json.loads(u["items"])
        item = items[u["attempts"] % len(items)]
        right = a["answer"] == item["key"]
        streak = min(2, u["streak"] + 1) if right else 0
        passed = streak >= 2
        delay = 3 if passed else 0 if right else 1
        due = (date.today() + timedelta(days=delay)).isoformat()
        n = c.execute("""UPDATE wb_units SET ticket=NULL, attempts=attempts+1, streak=?,due=?
                         WHERE id=? AND ticket=?""", (streak, due, u["id"], a["ticket"])).rowcount
        reject_if(n != 1, "本题已提交，请重新开课")
        c.execute("INSERT INTO wb_unit_events(unit,item_no,answer,correct,day) VALUES(?,?,?,?,?)",
                  (u["id"], u["attempts"] % len(items), a["answer"], int(right), date.today().isoformat()))
        schedule(c, u, due, passed)
        return dict(correct=right, key=item["key"], explain=item["explain"], streak=streak,
                    passed=passed, due=due, unit=u["id"])
    u = current(c, a["unit"])
    if name == "prepare_unit":
        reject_if(u["attempts"] > 0, "已有真实作答记录，请保留原检测，另建新课程")
        items = a["items"]
        reject_if(len({re.sub(r"\s+", "", x["question"]) for x in items}) != len(items) or len(items) < 2,
                  "请准备至少两道题干不同的检测题")
        for x in items:
            reject_if(len({v.strip() for v in x["options"]}) != 4, "每题需四个不同的选项")
        c.execute("UPDATE wb_units SET notes=?,items=?,ticket=NULL WHERE id=?",
                  (a["notes"], json.dumps(items, ensure_ascii=False), u["id"]))
        return dict(unit=u["id"], ready=True, questions=len(items))
    reject_if(not u["items"], "请先为本课准备讲义与两道检测题")
    items = json.loads(u["items"])
    index = u["attempts"] % len(items)
    ticket = u["ticket"] or secrets.token_hex(24)
    if not u["ticket"]:
        c.execute("UPDATE wb_units SET ticket=? WHERE id=?", (ticket, u["id"]))
    return dict(unit=u["id"], title=u["title"], notes=u["notes"], ticket=ticket,
                question=items[index]["question"], options=items[index]["options"],
                position=index+1, total=len(items), streak=u["streak"], due=u["due"])


def install(core):
    with closing(core.con()) as c:
        c.executescript("""
        CREATE TABLE IF NOT EXISTS wb_courses(
            id TEXT PRIMARY KEY, subject TEXT, grade TEXT, title TEXT);
        CREATE TABLE IF NOT EXISTS wb_units(
            id TEXT PRIMARY KEY, course TEXT, pos INTEGER, chapter TEXT, title TEXT,
            notes TEXT DEFAULT '', items TEXT DEFAULT '', attempts INTEGER DEFAULT 0,
            streak INTEGER DEFAULT 0, due TEXT DEFAULT '', ticket TEXT UNIQUE);
        CREATE INDEX IF NOT EXISTS wb_units_course ON wb_units(course,pos);
        CREATE TABLE IF NOT EXISTS wb_unit_events(
            seq INTEGER PRIMARY KEY, unit TEXT, item_no INTEGER, answer TEXT, correct INTEGER, day TEXT);
        """)
    @core.app.get("/curriculum")
    def page():
        return FileResponse(core.ROOT / "curriculum.html", media_type="text/html")

    @core.app.post("/api/curriculum")
    async def api(req: Request):
        if not req.client or req.client.host != "127.0.0.1" or req.headers.get("x-tutor") != "local" or req.headers.get("origin") != core.ORIGIN:
            raise HTTPException(403)
        reject_if(req.headers.get("content-type","").split(";")[0] != "application/json"
                  or not 0 < int(req.headers.get("content-length", "0")) <= 200000, "请检查提交内容")
        try:
            d = await req.json()
        except ValueError:
            raise HTTPException(400, "无法解析课程内容")
        reject_if(not isinstance(d, dict) or not isinstance(d.get("name"), str), "操作名无效")
        def execute():
            with closing(core.con()) as c, c:
                records=wb_scope.begin(c,req.headers.get("x-learner","main"),"BEGIN IMMEDIATE" if d["name"] in WRITES else "BEGIN")
                return dispatch(core, records, d["name"], d.get("args", {}))
        return await run_in_threadpool(execute)
