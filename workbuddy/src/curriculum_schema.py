"""Pure data. Safe to import from the standalone command line helper."""
from coach_schema import text, choice, obj, many, SCHOOL

UNIT = {"unit": text(64)}
ITEM = obj(question=text(600), options=many(text(200), 4),
           key=choice("A", "B", "C", "D"), explain=text(700))
TOOLS = [
    ("create_course", "导入自学大纲，每行一课，可用 # 章节名 分组或 章节|课题。相同内容重复导入复用原进度",
     dict(**SCHOOL, title=text(80), outline=text(16000))),
    ("list_courses", "查看已保存课程、到期和掌握数。subject 可填全部", dict(subject=text(16))),
    ("course_progress", "按课程编号读取课程目录、每课进度和下一次学习安排", dict(course=text(64))),
    ("prepare_unit", "按已核对的内容备课，保存讲义和2到8道不同的单选四选一随堂检测，options 按 ABCD 排列。提交过的检测不能覆盖",
     dict(**UNIT, notes=text(4000), items=many(ITEM, 8))),
    ("open_unit", "开课取讲义及本轮一道题，不提供答案。未备课时请先备课", UNIT),
    ("submit_unit", "孩子真实作答后传回本轮 ticket 与选项，只记一次。必须连续答对两道不同题才算掌握",
     dict(ticket=text(64), answer=choice("A", "B", "C", "D"))),
]
