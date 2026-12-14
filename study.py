"""Local study milestones. Earned points never disappear when a wish is redeemed."""
import json
import time
from contextlib import closing
from datetime import date
from typing import Literal

from fastapi import HTTPException
from pydantic import BaseModel, Field, StrictInt


class Answer(BaseModel):
    book: str = Field(pattern=r"^[a-f0-9]{64}$")
    n: StrictInt = Field(ge=1, le=2147483647)
    result: Literal["mastered", "mistake", "retry", "independent"]


class Wish(BaseModel):
    title: str = Field(max_length=50)
    cost: StrictInt = Field(ge=1, le=9999)


def install(app, connect):
    with closing(connect()) as db:
        db.executescript("""
            CREATE TABLE IF NOT EXISTS checkins(day TEXT PRIMARY KEY);
            CREATE TABLE IF NOT EXISTS successes(
                day TEXT, book TEXT, num INTEGER, reviewed INTEGER NOT NULL,
                PRIMARY KEY(day, book, num)
            );
            CREATE TABLE IF NOT EXISTS wishes(
                id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL,
                cost INTEGER NOT NULL CHECK(cost > 0), redeemed TEXT
            );
        """)

    def totals(db):
        days = db.execute("SELECT count(*) FROM checkins").fetchone()[0]
        count, reviews = db.execute(
            "SELECT count(*), coalesce(sum(reviewed),0) FROM successes"
        ).fetchone()
        spent = db.execute(
            "SELECT coalesce(sum(cost),0) FROM wishes WHERE redeemed IS NOT NULL"
        ).fetchone()[0]
        earned = days + 2 * count
        return dict(days=days, correct=count, reviews=reviews,
                    earned=earned, available=earned - spent)

    def check_in(db, day):
        return db.execute("INSERT OR IGNORE INTO checkins VALUES (?)", (day,)).rowcount

    @app.post("/api/study/checkin")
    def checkin():
        with closing(connect()) as db, db:
            return {"added": check_in(db, date.today().isoformat())}

    @app.post("/api/study/answer")
    def answer(item: Answer):
        with closing(connect()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            book, n = item.book, item.n
            if not db.execute("SELECT 1 FROM tasks WHERE book=? AND num=?", (book, n)).fetchone():
                raise HTTPException(404, "题目不存在，请刷新试卷。")
            old = db.execute("SELECT val FROM saved WHERE id=?", (book,)).fetchone()
            progress = json.loads(old[0]) if old else {}
            record = progress.setdefault(str(n), {})
            day = date.today().isoformat()
            added = check_in(db, day)
            if item.result == "independent":
                if not record.get("wrong"):
                    raise HTTPException(409, "这道题已经移出错题本，请刷新后再练。")
                added += 2 * db.execute(
                    "INSERT OR IGNORE INTO successes VALUES (?,?,?,?)",
                    (day, book, n, int(bool(record.get("retry"))))
                ).rowcount
            if item.result == "retry":
                record["retry"] = True
            record.update(wrong=item.result in ("mistake", "retry"), studied=day)
            db.execute("INSERT OR REPLACE INTO saved VALUES (?,?)",
                       (book, json.dumps(progress, ensure_ascii=False)))
            kind = {"independent": "ok", "mastered": "done"}.get(item.result, item.result)
            db.execute("INSERT INTO history(book,num,kind,ts) VALUES (?,?,?,?)",
                       (book, n, kind, time.time() * 1000))
            return {"added": added}

    @app.get("/api/study")
    def summary():
        with closing(connect()) as db:
            db.execute("BEGIN")
            today = date.today().isoformat()
            checked = bool(db.execute("SELECT 1 FROM checkins WHERE day=?", (today,)).fetchone())
            wishes = [dict(r) for r in db.execute("SELECT * FROM wishes ORDER BY id DESC")]
            return dict(**totals(db), checked=checked, wishes=wishes)

    @app.post("/api/study/wishes")
    def create(item: Wish):
        title = item.title.strip()
        if not title:
            raise HTTPException(400, "请填写心愿。")
        with closing(connect()) as db, db:
            row = db.execute("INSERT INTO wishes(title,cost) VALUES (?,?)", (title, item.cost))
            return {"id": row.lastrowid}

    @app.post("/api/study/wishes/{wid}/{action}")
    def update(wid: int, action: Literal["redeem", "remove"]):
        with closing(connect()) as db, db:
            db.execute("BEGIN IMMEDIATE")
            wish = db.execute("SELECT cost FROM wishes WHERE id=? AND redeemed IS NULL", (wid,)).fetchone()
            if not wish:
                raise HTTPException(409, "心愿已兑换或已移除，请重新打开。")
            if action == "remove":
                db.execute("DELETE FROM wishes WHERE id=?", (wid,))
            else:
                if totals(db)["available"] < wish[0]:
                    raise HTTPException(409, "积分还不够。")
                db.execute("UPDATE wishes SET redeemed=? WHERE id=?", (date.today().isoformat(), wid))
            return True
