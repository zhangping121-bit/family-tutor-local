"""Strict JSON schema shared by WorkBuddy, the local server and the desktop panel."""
def text(size=90, empty=False):
    return dict(type="string",minLength=0 if empty else 1,maxLength=size)
def choice(*values):
    return dict(type="string",enum=list(values))
def num(a=1,b=9999):
    return dict(type="integer",minimum=a,maximum=b)
def obj(**p):
    return dict(type="object",properties=p,additionalProperties=False,required=list(p))
def many(item,limit=30):
    return dict(type="array",items=item,minItems=1,maxItems=limit)
def valid(s,v):
    t=s["type"]
    if t=="object":
        return type(v)==dict and s["properties"].keys()==v.keys() and all(valid(p,v[k]) for k,p in s["properties"].items())
    if t=="array":
        return type(v)==list and s["minItems"]<=len(v)<=s["maxItems"] and all(valid(s["items"],i) for i in v)
    if t=="integer":return type(v)==int and s["minimum"]<=v<=s["maximum"]
    if type(v)!=str or any((ord(c)<32 and c not in '\n\t') or 0xd800<=ord(c)<=0xdfff for c in v):return False
    return v in s["enum"] if "enum" in s else len(v.strip())>=s.get("minLength",1) and len(v)<=s["maxLength"]
REF=dict(paper=text(80),number=num())
SCHOOL=dict(subject=text(16),grade=text(16))
WORK=dict(student=text(900),answer=text(1400),reason=text(400),cause=text(12),result=choice("correct","wrong","uncertain"))
TOOLS=[
("review_queue","按到期顺序取前20道待复习题，不给答案",{}),
("review_page","分页查错题，subject 填全部或学科，offset 从0开始",dict(subject=text(16),offset=num(0,1000000))),
("read_question","读题干和复习状态，不含答案",REF),
("save_mistake","已确认的一道错题入库",dict(**SCHOOL,question=text(1200),student=text(900),answer=text(1400),reason=text(400))),
("record_review","只登记真实复测，传最新 previous，不重放",dict(**REF,result=choice("ok","retry","hint","retell","expose","reset"),previous=text())),
("check_calculation","本地核对纯四则算式和原答，无法确定返回待核，不写库",dict(expression=text(140),student=text(80))),
("save_marked_paper","整卷批改确认后保存，一题一项，cause 必须来自 tutor_status，按顺序编号，待核题不计分",dict(**SCHOOL,title=text(),items=many(obj(question=text(1200),**WORK)))),
("mark_answer","核对已有题目原答和参考答案，previous 取自 read_question；不能直接抹去历史错题",dict(**REF,**WORK,previous=text())),
("parent_detail","家长查看原答、参考解答、错因与备课资料，勿在孩子尝试前调用",REF),
("create_quiz","创建不泄露答案的练习卷或举一反三变式，source 为空表示原创，关联原题填 paper#number",dict(**SCHOOL,title=text(),items=many(obj(question=text(1200),answer=text(1400),topic=text(80),source=text(100,True))))),
("submit_quiz","仅用于未批改题。核对数字、分数或单选答案，主观题待核，不凭文本相似度判错",dict(**REF,student=text(900))),
("save_lesson","为已有题保存启发式备课，全科适用。更新前先核对 previous",dict(**REF,previous=text(),topic=text(80),concept=text(600),example=text(500),opening=text(300),hint=text(500),steps=text(1500),answer=text(800),trap=text(450),variant=text(800),solution=text(800))),
("lesson_step","逐步展示已有讲解。按开场、提示、讲解、变式分开取",dict(**REF,stage=choice("开场","提示","讲解","变式","变式答案"))),
("search_library","按关键词查本地资料标题、试题和知识点，subject 可填全部。未找到不编造链接",dict(subject=text(16),keyword=text(80))),
("save_plan","保存每日或每周计划。日期 YYYY-MM-DD，跨天分条列出。target 填 paper#number 或空字符串",dict(title=text(),tasks=many(obj(day=text(10),minutes=num(1,180),task=text(240),target=text(100,True)),60))),
("get_plan","查询日期范围内的任务，起始日期 YYYY-MM-DD",dict(start=text(10),days=num(1,31))),
("set_task","仅在用户报告后修改任务进度，不改变学习成绩",dict(id=text(),state=choice("待完成","已完成","跳过"))),
("add_card","新建知识或记忆卡，按学科保存",dict(subject=text(16),front=text(300),back=text(800))),
("due_cards","到期记忆卡片，只返回问题，subject 填全部或学科",dict(subject=text(16))),
("flip_card","回想后查看卡片背面",dict(id=text())),
("rate_card","根据实际回忆安排下次日期，传最新版本",dict(id=text(),revision=num(0,999999),rating=choice("忘记","模糊","记得"))),
("family_report","按学科汇总近1到90天的真实学习与计划记录，区分当前待复习和期间成果",dict(days=num(1,90))),
("paper_report","查看指定试卷的逐题结果、待核题和错因，不返回答案",dict(paper=text(80))),
("tutor_status","连接状态、版本、当前本机日期、可用错因分类和任务数",{}),
]
