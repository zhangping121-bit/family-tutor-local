"""Rules for guided review. A view or an assisted attempt never counts as independent."""
from datetime import date, datetime, timedelta
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, ConfigDict, Field, StrictInt

# First ask about the original problem, then check understanding in a new situation.
CAUSES = {
    "待确认": ["先说说从哪一步开始没把握。", "把卡住的那一步单独写一次，说说依据。"],
    "概念混淆": ["举一个符合定义的例子，再说一个反例。", "换个例子，看看还满足哪些条件。"],
    "条件漏读": ["逐句圈出已知条件，哪个条件还没用上？", "把条件换个顺序，再试一次。"],
    "运算失误": ["只写容易算错的那一行，检查运算顺序。", "换一组数，算完再反向验算。"],
    "思路断点": ["从要找的结果往前推一步，还缺什么？", "遮住例题，写出第一步并说出依据。"],
    "表达缺口": ["把观点和支持它的证据分别写出来。", "合上答案，用自己的话再讲一遍。"],
    "记忆消退": ["把内容分成两三小组，先回想每组的关键词。", "隔天再试试能否完整说出来。"],
    "迁移失败": ["比一比两道题，哪些条件变了？", "再换一个条件，原来的方法还成立吗？"],
    "审题偏差": ["用一句话说清题目到底要你回答什么。", "换一种问法，先说清要找的结果。"],
    "步骤跳漏": ["补出相邻两步之间省去的理由。", "去掉中间一步，看看能否补全。"],
    "单位量纲": ["给每个量标上单位，需要先换算吗？", "换一种单位再算，结果相符吗？"],
    "符号记错": ["把变号前后两行并排写出来。", "换一组正负数，再检查符号。"],
    "时间压力": ["先暂停计时，只做最有把握的一步。", "换一道题，不限时独立试一遍。"],
}


class Answer(BaseModel):
    model_config = ConfigDict(extra="forbid")
    book: str = Field(pattern=r"^[a-f0-9]{64}$")
    n: StrictInt = Field(ge=1, le=2147483647)
    result: Literal["mastered", "mistake", "retry", "independent", "assisted",
                    "hint", "retell", "unclear", "remove", "note"]
    revision: StrictInt = Field(default=0, ge=0)
    reason: str | None = Field(default=None, max_length=12)
    note: str | None = Field(default=None, max_length=180)


def advance(record, item, today):
    """Change one record inside the caller's transaction. Return history events."""
    r = record.setdefault("review", {})
    action = item.result
    active = record.get("wrong") is True
    if item.revision != r.get("rev", 0):
        raise HTTPException(409, "这道题在别处更新过，请刷新后再练。")
    editing_note = action == "note" and r.get("status") in ("removed", "corrected")
    if action not in ("mistake", "mastered") and not active and not editing_note:
        raise HTTPException(409, "这道题已不在错题本，请刷新后再练。")
    if action in ("mistake", "mastered") and active:
        raise HTTPException(409, "请在复练中自评，或选择手动移出。")
    if item.reason is not None:
        if item.reason not in CAUSES:
            raise HTTPException(422, "请选择列表中的错因。")
        r["reason"] = item.reason
    if item.note is not None:
        r["note"] = item.note.strip()
    r["rev"] = item.revision + 1
    if action == "note":
        return []
    if action == "hint":
        if r.get("level", 0) >= 5:
            raise HTTPException(409, "已查看全部提示。")
        r["level"] = r.get("level", 0) + 1
        return []
    if action == "remove":
        r.update(status="removed", due=None, level=0)
        record["wrong"] = False
        return ["removed"]
    if action == "mastered":
        record.update(wrong=False, studied=today.isoformat())
        return ["done"]
    if r.get("level") and action in ("independent", "retell"):
        raise HTTPException(409, "这一轮已用提示，请选「提示后完成」或「还需复习」。")

    record.update(studied=today.isoformat(), wrong=True)
    r.update(status="pending", lastLevel=r.get("level", 0), level=0)
    tomorrow = (today + timedelta(days=1)).isoformat()
    if action in ("mistake", "assisted", "retry", "unclear"):
        r.update(streak=0, retold=False, due=today.isoformat() if action == "mistake" else tomorrow)
        if action != "mistake":
            record["retry"] = True
        return ["hint" if action == "assisted" else action]

    if action == "independent" and r.get("streak", 0) >= 2:
        raise HTTPException(409, "已经独立答对两次，请检查复述。")
    if action == "retell":
        if r.get("retold") or not r.get("streak"):
            raise HTTPException(409, "请先独立做对一次，再检查复述。")
        r["retold"] = True
        events = ["retell"]
    else:
        r["streak"] = min(2, r.get("streak", 0) + 1)
        r["due"] = tomorrow
        events = ["ok"]
    if r["streak"] >= 2 and r.get("retold"):
        record["wrong"] = False
        r.update(status="corrected", due=None)
        events.append("corrected")
    return events


def report(db, days):
    """Read all attempts in the requested local dates, independent of the UI history cap."""
    today = date.today()
    start = today - timedelta(days=days - 1)
    def millis(d):
        return int(datetime.combine(d, datetime.min.time()).timestamp() * 1000)
    rows = db.execute("""
        SELECT book, num, kind, count(*) AS count FROM history
        WHERE ts >= ? AND ts < ? AND kind IN ('ok','retry','hint','retell','unclear','corrected')
        GROUP BY book, num, kind
    """, (millis(start), millis(today + timedelta(days=1))))
    return dict(start=start.isoformat(), end=today.isoformat(), counts=[dict(r) for r in rows])
