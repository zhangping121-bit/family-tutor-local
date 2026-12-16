"""Private family archive. Restore only into a fresh directory, never over live files."""
from contextlib import closing
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import tempfile
import time
import uuid
import zipfile

HOME = Path.home()/'.family-tutor-flex'
DB = '家庭辅导.sqlite3'
PACK = '学习资源/index.sqlite3'
SAFE = re.compile(r'家庭辅导\.sqlite3|学习资源/(?:index\.sqlite3|[0-9a-f]{64}\.(?:json|pdf|mp4|mp3|wav|png|jpg))|我的资料/[0-9a-f]{32}(?:\.json)?')
CHUNK = 1024*1024


def require(ok, message):
    if not ok:
        raise ValueError(message)


def active(home=HOME):
    marker=home/'active.txt'
    name=marker.read_text('ascii').strip() if marker.is_file() else 'default'
    require(re.fullmatch(r'default|family-[a-f0-9]{32}',name),'资料库标记无效')
    folder=home/name
    if name!='default':
        require((folder/DB).is_file(),'资料库已移动，请重新选择')
    return folder


def switch(folder,home=HOME):
    require(folder.parent==home and (folder/DB).is_file(),'请先选择可用的资料库')
    require(re.fullmatch(r'default|family-[a-f0-9]{32}',folder.name),'目录无效')
    temp=home/(uuid.uuid4().hex+'.tmp')
    temp.write_text(folder.name,'ascii')
    temp.replace(home/'active.txt')


def verify_db(file,required):
    with closing(sqlite3.connect(file.resolve().as_uri()+'?mode=ro',uri=True)) as con:
        con.execute('pragma trusted_schema=off')
        require(con.execute('pragma quick_check').fetchone()==('ok',),'数据库完整性检查失败')
        types=con.execute("select name,type from sqlite_master").fetchall()
        require(not any(k in ('trigger','view') for _,k in types),'数据库包含不支持的对象')
        require(set(required)<={n for n,k in types if k=='table'},'数据库结构不兼容')
        if 'packs' in required:
            from learning_packs import validate,MIME
            for key,raw in con.execute('select id,meta from packs'):
                m=json.loads(raw)
                require(validate(m)['id']==key and m['type'] in MIME and re.fullmatch('[0-9a-f]{64}',m['sha256']),'无效的资源索引')
                f=file.parent/(m['sha256']+'.'+m['type'])
                require(f.is_file() and f.stat().st_size==m['size'],'资料文件缺失：'+m['title'])


def stream(src,dest):
    h=hashlib.sha256()
    while chunk:=src.read(CHUNK):
        h.update(chunk)
        dest.write(chunk)
    return h.hexdigest()


def snapshot(src,dst):
    with closing(sqlite3.connect(src.resolve().as_uri()+'?mode=ro',uri=True)) as source,closing(sqlite3.connect(dst)) as out:
        source.backup(out)


def export(home,out,include=True,library=None):
    require((home/DB).is_file(),'所选目录没有家庭学习数据库')
    require(not out.exists(),'请换一个新文件名，以免覆盖已有备份')
    hashes={}
    temp=out.with_name(uuid.uuid4().hex+'.part')
    try:
        with tempfile.TemporaryDirectory(dir=out.parent) as td,zipfile.ZipFile(temp,'x',allowZip64=True) as z:
            def add(file,name):
                require(SAFE.fullmatch(name) and not file.is_symlink(),'异常资料路径')
                with file.open('rb') as f,z.open(name,'w',force_zip64=True) as target:
                    hashes[name]=stream(f,target)
            db=Path(td)/DB
            snapshot(home/DB,db)
            verify_db(db,{'saved','history','books','tasks','resources','docs','files'})
            add(db,DB)
            if include:
                if (home/PACK).exists():
                    idx=Path(td)/'index.sqlite3'
                    snapshot(home/PACK,idx)
                    add(idx,PACK)
                    with closing(sqlite3.connect(idx)) as c:
                        for (raw,) in c.execute('select meta from packs'):
                            item=json.loads(raw)
                            name='学习资源/'+item['sha256']+'.'+item['type']
                            if name not in hashes:
                                add(home/name,name)
                                require(hashes[name]==item['sha256'],'资源内容与索引不符')
                for meta in ((library or home)/'我的资料').glob('*.json'):
                    if re.fullmatch('[0-9a-f]{32}',meta.stem):
                        for f in (meta,meta.with_suffix('')):
                            add(f,'我的资料/'+f.name)
            z.writestr('manifest.json',json.dumps(dict(format='family-transfer-1',files=hashes,include=include)))
        temp.rename(out)
        return len(hashes)
    finally:
        temp.unlink(missing_ok=True)


def restore(bundle,home=HOME):
    home.mkdir(exist_ok=True,parents=True)
    with zipfile.ZipFile(bundle) as z,tempfile.TemporaryDirectory(dir=home) as td:
        names=z.namelist()
        require(len(names)==len(set(names))<=100000 and DB in names and 'manifest.json' in names,'迁移包不完整或包含重复文件')
        require(z.getinfo('manifest.json').file_size<=32*CHUNK,'迁移清单过大')
        manifest=json.loads(z.read('manifest.json'))
        require(manifest.get('format')=='family-transfer-1' and set(manifest['files'])==set(names)-{'manifest.json'},'迁移清单不匹配')
        require(sum(i.file_size for i in z.infolist())+100*CHUNK<shutil.disk_usage(home).free,'目标磁盘空间不足')
        require(all(i.file_size>=0 and i.compress_size==i.file_size for i in z.infolist()),'只支持换机助手创建的迁移包')
        dest=Path(td)/'ready'
        dest.mkdir()
        for name,digest in manifest['files'].items():
            require(SAFE.fullmatch(name) and z.getinfo(name).compress_type==zipfile.ZIP_STORED,'迁移包中存在异常路径或编码')
            p=dest/name
            p.parent.mkdir(exist_ok=True)
            with z.open(name) as src,p.open('xb') as target:
                require(stream(src,target)==digest,'文件校验失败：'+name)
            if name.startswith('学习资源/') and name!=PACK:
                require(p.stem==digest,'资源校验失败')
            if name.startswith('我的资料/') and name.endswith('.json'):
                require(json.loads(p.read_text('utf8'))['id']==p.stem and name[:-5] in names,'自备资料不完整')
        verify_db(dest/DB,{'saved','history','books','tasks','resources','docs','files'})
        if (dest/PACK).exists():
            verify_db(dest/PACK,{'packs'})
        final=home/('family-'+uuid.uuid4().hex)
        dest.rename(final)
        return final


def gui():
    import tkinter as tk
    from tkinter import filedialog as fd,messagebox as mb,ttk
    import threading,queue
    HOME.mkdir(parents=True,exist_ok=True)
    w=tk.Tk()
    w.title('家有同桌 · 换电脑与恢复')
    w.geometry('660x545')
    frame=ttk.Frame(w,padding=22)
    frame.pack(fill='both',expand=True)
    def label(txt):
        ttk.Label(frame,text=txt,wraplength=596,justify='left').pack(anchor='w',pady=5)
    label('先退出学习程序，暂停编辑。迁移包含个人记录及试卷原文，未加密，请用可信设备私下传输。')
    choices={}
    def libraries():
        choices.clear()
        for d in sorted(HOME.iterdir()):
            if (d/DB).is_file() and (d.name=='default' or d.name.startswith('family-')):
                name=('初始资料库' if d.name=='default' else '迁入 '+time.strftime('%Y-%m-%d %H:%M:%S',time.localtime(d.stat().st_ctime))+' · '+d.name[-6:])
                choices[name]=(d,d)
        for title,path in [('旧通用版',Path.home()/'.family-tutor-local'),('旧 WorkBuddy 版',Path.home()/'.family-tutor-wb')]:
            if (path/DB).is_file():choices[title]=(path,path)
        profile=Path.home()/'.family-tutor-wb/native-profile.json'
        if profile.exists():
            try:
                shared=Path(json.loads(profile.read_text('utf-8-sig'))['shared'])
                if shared.is_file() and shared.name==DB:
                    choices['旧资源中心版 · 共用课程库']=(shared.parent,profile.parent/'原版共用')
            except (OSError,ValueError,KeyError,TypeError):pass
        box['values']=list(choices)
        box.set(next((n for n,(d,_) in choices.items() if d==active()),next(iter(choices),'')))
        current.set('下次启动使用：'+str(active()))
    current=tk.StringVar()
    ttk.Label(frame,textvariable=current,wraplength=590).pack(anchor='w')
    label('旧电脑  /  选择需要打包的资料库')
    box=ttk.Combobox(frame,state='readonly',width=68)
    box.pack(fill='x',pady=4)
    include=tk.BooleanVar(value=True)
    ttk.Checkbutton(frame,text='包含已导入的学习资源和我的资料（请确认允许换机备份）',variable=include).pack(anchor='w')
    label('数据库本身包含试卷和学习记录。挂载原件、模型、浏览器令牌及软件本身不随包迁移。')
    result=queue.Queue()
    status=tk.StringVar()
    buttons=[]
    def run(task):
        for btn in buttons:btn.configure(state='disabled')
        status.set('正在处理，请保持窗口和设备连接…')
        w.protocol('WM_DELETE_WINDOW',lambda:None)
        def worker():
            try:result.put((True,task()))
            except Exception as exc:result.put((False,str(exc)))
        def finish():
            if result.empty():w.after(200,finish);return
            ok,msg=result.get()
            for btn in buttons:btn.configure(state='normal')
            w.protocol('WM_DELETE_WINDOW',w.destroy)
            status.set(msg if ok else '失败，未替换原资料库。')
            libraries()
            (mb.showinfo if ok else mb.showerror)('换机迁移',msg)
        threading.Thread(target=worker).start()
        w.after(200,finish)
    def save():
        if box.get() not in choices:return mb.showwarning('提示','还没有可打包的资料库，请先使用学习程序。')
        d,lib=choices[box.get()]
        path=fd.asksaveasfilename(defaultextension='.zip',initialfile=time.strftime('家有同桌-换机-%Y%m%d-%H%M%S.zip'))
        inc=include.get()
        if path:run(lambda:f'已备份 {export(d,Path(path),inc,lib)} 个文件。请妥善保管。')
    def load():
        path=fd.askopenfilename(filetypes=[('个人换机包','*.zip')])
        if not path or not mb.askyesno('确认来源','只恢复自己制作的可信迁移包。校验后使用新库，原库保留。继续吗？'):return
        def task():
            new=restore(Path(path))
            switch(new)
            return '已校验并迁入独立资料库。请退出并重新启动独立版。挂载文件夹须在新设备上再次授权。'
        run(task)
    def select():
        if box.get() not in choices:return
        d=choices[box.get()][0]
        if d.parent!=HOME:return mb.showinfo('旧版本','请先创建旧版迁移包再恢复到独立版。')
        if mb.askyesno('切换资料库','切换至 '+box.get()+'？现有资料库保留。'):
            switch(d);libraries();status.set('请退出并重新打开独立版。')
    def button(text,cmd):
        b=ttk.Button(frame,text=text,command=cmd)
        b.pack(fill='x',pady=5,ipady=4);buttons.append(b)
    button('创建换机包',save)
    label('新电脑  /  先安装独立版，再选择迁移包。恢复会另建资料库，不覆盖或合并原库。')
    button('校验并恢复换机包',load)
    button('切换到上方选中的独立版资料库（可回退）',select)
    ttk.Label(frame,textvariable=status,wraplength=590).pack(anchor='w')
    libraries()
    w.mainloop()
