"""Student-scoped WorkBuddy tools. Documents belong to the household."""
import json
import re
from fastapi import HTTPException

# The first learner keeps the original tables and identifiers. Each additional
# learner gets their own plan, flashcards and course state in the same backup.
_identifiers = re.compile(r'\bwb_(?:cards|steps|day|courses|units_course|units|unit_events)\b')

def check(db, expected):
    # The standalone curriculum tool has no family registry.
    has_saved = db.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='saved'").fetchone()
    row = has_saved and db.execute("select val from saved where id='family47'").fetchone()
    current = json.loads(row[0])['active'] if row else 'main'
    if current != (expected or 'main') or not re.fullmatch(r'main|[0-9a-f]{32}', current):
        raise HTTPException(409,'当前孩子已切换，请刷新页面并重新连接 WorkBuddy。')
    return current

class Records:
    def __init__(self, db, learner):
        self.db = db
        self.prefix = '' if learner == 'main' else '@'+learner+':'
        self.suffix = '' if learner == 'main' else '_'+learner
    def sql(self, sql):
        # Only application literals are translated. Values are bound separately.
        return _identifiers.sub(lambda m:m[0]+self.suffix,sql) if self.suffix else sql
    def execute(self, sql, args=()):
        return self.db.execute(self.sql(sql),args)
    def executemany(self, sql, args):
        return self.db.executemany(self.sql(sql),args)

def begin(db, expected, statement):
    if expected and expected != 'main':
        view = Records(db, check(db,expected))
        if not view.execute("SELECT 1 FROM sqlite_master WHERE type='table' AND name='wb_cards'").fetchone():
            db.execute("BEGIN IMMEDIATE")
            check(db,expected)
            for ddl in SCHEMA.split(';'):
                if ddl.strip(): view.execute(ddl)
            db.commit()
    db.execute(statement)
    return Records(db,check(db,expected))

def events(c):
    p=getattr(c,'prefix','')
    return ('book GLOB ?',p+'*') if p else ('book NOT GLOB ?','@*')

SCHEMA="""
        create table if not exists wb_cards(id text primary key,subject text,front text,back text,due text,level integer,revision integer);
        create table if not exists wb_steps(id text primary key,title text,day text,task text,minutes integer,target text,state text);
        create index if not exists wb_day on wb_steps(day);

        CREATE TABLE IF NOT EXISTS wb_courses(
            id TEXT PRIMARY KEY, subject TEXT, grade TEXT, title TEXT);
        CREATE TABLE IF NOT EXISTS wb_units(
            id TEXT PRIMARY KEY, course TEXT, pos INTEGER, chapter TEXT, title TEXT,
            notes TEXT DEFAULT '', items TEXT DEFAULT '', attempts INTEGER DEFAULT 0,
            streak INTEGER DEFAULT 0, due TEXT DEFAULT '', ticket TEXT UNIQUE);
        CREATE INDEX IF NOT EXISTS wb_units_course ON wb_units(course,pos);
        CREATE TABLE IF NOT EXISTS wb_unit_events(
            seq INTEGER PRIMARY KEY, unit TEXT, item_no INTEGER, answer TEXT, correct INTEGER, day TEXT);
        """
