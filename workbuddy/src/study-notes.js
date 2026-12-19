// FamilyDesk · per-learner notes and source-linked study sheets. No remote parser.
;(() => {
  'use strict'
  if (window.studyNotes) return
  const storage = '49ba3afdee1e1257695f617e810f53da39bf9aabab51e53e7403453913ec7a38'
  const MAX_TEXT = 60000, MAX_FILES = 12, PAGE_SIZE = 10
  const html = value => String(value ?? '').replace(/[&<>"']/g, x => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[x])
  const clean = s => s.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b-\u001f]/g, '').trim()
  const short = (s, n) => s.length > n ? s.slice(0,n-1)+'…' : s
  const fail = msg => { throw new Error(msg) }
  const unique = a => [...new Set(a)]
  const type = {note:'笔记', file:'课件与资料', sheet:'学习讲义'}
  const role = () => student24.active() ? 'student' : 'parent'
  const scope = () => [learner47, role(), guard29.visitor, guard29.saved()].join('|')
  const temp = new Map()
  const permanent = () => !!learner47 && !guard29.visitor && !guard29.blocked && guard29.saved()
  function store() {
    if (permanent()) return remember[storage] ??= {}
    if (!temp.has(scope())) temp.set(scope(), {})
    return temp.get(scope())
  }
  const allSubjects = () => unique([...subjects,'物理','化学','信息技术','综合','其他'])
  const day = ts => new Date(ts).toLocaleDateString('zh-CN')
  const content = item => item.pages ? item.pages.map(p=>p.text).join('\n') : item.text
  const plain = (id, kind, title, subject, text, time=0) => ({
    id, kind, title, subject:subject||'综合', text, time, linked:true
  })
  function entries() {
    const list = Object.entries(store()).flatMap(([id, x]) => x && x.owner===role() &&
      Object.hasOwn(type,x.kind) && typeof x.title==='string' && (x.pages||x.text) ? [{...x,id}] : [])
    if (permanent() && role()==='parent') {
      for (const [k,s] of Object.entries(get11('notes'))) {
        if (!/^n\d{4,6}$/.test(k) || typeof s!=='string' || !s.trim()) continue
        const dt = new Date(Number(k.slice(1))*86400000)
        list.push(plain('daily:'+k,'note','今日笔记 · '+dt.toISOString().slice(0,10),'综合',s,new Date(dt.getUTCFullYear(),dt.getUTCMonth(),dt.getUTCDate()).valueOf()))
      }
      if (ids11.material) {
        for (const [id,x] of Object.entries(get11('material'))) {
          if (!x?.title) continue
          const sub = typeof materialSubject==='function' ? materialSubject(x.app) : x.subject
          if (typeof x.text==='string' && x.text.trim()) list.push(plain('material:'+id,'file',x.title,sub,x.text))
          if (typeof x.note==='string' && x.note.trim()) list.push(plain('memo:'+id,'note',x.title+' · 批注',sub,x.note))
        }
      }
    }
    return list.sort((a,b)=>b.time-a.time)
  }

  // Read only document text from Office ZIP members, never follow external relationships.
  async function office(file, ext) {
    const bytes = new Uint8Array(await file.arrayBuffer()), v = new DataView(bytes.buffer)
    const u16 = n=>v.getUint16(n,true), u32 = n=>v.getUint32(n,true)
    const invalid = '无法读取这个文件，请用 Office 另存为未加密的 '+ext.toUpperCase()+' 文件。'
    let end = bytes.length-22
    while (end>=Math.max(0,bytes.length-65557) && u32(end)!==0x06054b50) end--
    if (end<0 || u32(end)!==0x06054b50 || u16(end+10)>5000) fail(invalid)
    let off = u32(end+16), remaining = 16*1024*1024
    const members = new Map(), decoder = new TextDecoder('utf-8',{fatal:true})
    for (let i=0;i<u16(end+10);i++) {
      if (off+46>end || u32(off)!==0x02014b50) fail(invalid)
      const len=u16(off+28), key=decoder.decode(bytes.subarray(off+46,off+46+len))
      if (members.has(key)) fail(invalid)
      members.set(key,off)
      off+=46+len+u16(off+30)+u16(off+32)
    }
    async function xml(key) {
      const at = members.get(key)
      if (at===undefined || u16(at+8)&1) fail(invalid)
      const local=u32(at+42), size=u32(at+24), method=u16(at+10)
      const begin=local+30+u16(local+26)+u16(local+28), packed=u32(at+20)
      if (begin+packed>end || u32(local)!==0x04034b50 || ![0,8].includes(method)) fail(invalid)
      if (size>Math.min(remaining,5*1024*1024)) fail('课件文字层较大，请按章节分成几个文件再导入。')
      remaining-=size
      let stream=new Blob([bytes.subarray(begin,begin+packed)]).stream()
      if (method===8) stream=stream.pipeThrough(new DecompressionStream('deflate-raw'))
      const data=new Uint8Array(size), reader=stream.getReader()
      let n=0
      for (;;) {
        const {value,done}=await reader.read()
        if (done) break
        if (value.length+n>size) { await reader.cancel(); fail(invalid) }
        data.set(value,n); n+=value.length
      }
      if (n!==size) fail(invalid)
      const raw=decoder.decode(data)
      if (/<!DOCTYPE|<!ENTITY/i.test(raw)) fail(invalid)
      const doc=new DOMParser().parseFromString(raw,'application/xml')
      if (doc.querySelector('parsererror')) fail(invalid)
      return doc
    }
    const nodes=(root,k)=>Array.from(root.getElementsByTagNameNS('*',k))
    async function paragraphs(key) {
      const doc=await xml(key)
      return clean(nodes(doc,'p').map(p=>nodes(p,'t').map(t=>t.textContent).join('').trim()).filter(Boolean).join('\n'))
    }
    if (ext==='docx') return {text:await paragraphs('word/document.xml')}
    const presentation=await xml('ppt/presentation.xml')
    const rels=nodes(await xml('ppt/_rels/presentation.xml.rels'),'Relationship')
    const paths=new Map(rels.filter(e=>e.getAttribute('TargetMode')!=='External')
      .map(e=>[e.getAttribute('Id'),e.getAttribute('Target')]))
    const slides=nodes(presentation,'sldId')
    if (slides.length>240) fail('单次最多整理 240 页，请按章节拆分课件。')
    const pages=[]
    for (const [index,slide] of slides.entries()) {
      const rid=Array.from(slide.attributes).find(x=>x.localName==='id' && x.prefix)?.value
      const path=paths.get(rid)?.replace(/^\/ppt\//,'').replace(/^\.\//,'')
      if (!/^slides\/slide\d+\.xml$/.test(path)) fail(invalid)
      const text=await paragraphs('ppt/'+path)
      if (text) pages.push({n:index+1,text})
    }
    return {pages,total:slides.length}
  }
  async function extract(file) {
    const ext=file.name.split('.').pop().toLowerCase()
    if (file.size>40*1024*1024) fail('文件超过 40 MB，请分章导入。')
    let result
    if (['pdf','png','jpg','jpeg','webp','bmp','tif','tiff'].includes(ext)||file.type.startsWith('image/')){
      result=await window.familyPractice73.readLearningFile(file)
    } else if (['pptx','docx'].includes(ext)) result=await office(file,ext)
    else if (['txt','md'].includes(ext)) {
      if (file.size>MAX_TEXT*4) fail('文本较长，请按章节导入。')
      const buf=await file.arrayBuffer()
      let text
      try { text=new TextDecoder('utf-8',{fatal:true}).decode(buf) }
      catch { text=new TextDecoder('gb18030',{fatal:true}).decode(buf) }
      if (text.includes('\0')) fail('请另存为 UTF-8 文本。')
      result={text:clean(text)}
    } else fail('支持照片、PDF、PPTX、DOCX、TXT 和 Markdown。其他格式可复制文字到新笔记。')
    const text=content(result)
    if (!text) fail('没有读到可选中的文字。图片或扫描件请先识别文字，或手动写入笔记。')
    if (text.length>MAX_TEXT) fail('每份资料最多 6 万字，请按章节拆分。')
    return {...result,filename:file.name,title:short(file.name.replace(/\.[^.]+$/,'') || file.name,100)}
  }

  // A small, deterministic extractive outline. Each excerpt, question and answer
  // is produced from one quoted sentence and keeps the location of that sentence.
  function sentences(text) {
    return text.split(/\n+|(?<=[。！？；])|(?<=\.)\s+/u)
      .map(s=>s.replace(/^(?:#{1,6}\s+|[-*•]\s+)/,'').replace(/\s+/g,' ').trim())
      .filter(s=>s.length>=3 && !/^[\d\s·—./]+$/.test(s) && !/^<[^>]+>$/.test(s))
  }
  function promptFor(s) {
    if (/[<>]|(?:https?:|www\.)|[?？]/.test(s)) return null
    const def = s.match(/^(.{2,26}?)(是指|指的是|叫做|是|指|为|[：:=＝])(.{1,75}?)[。；.]?$/u)
    if (def && !/^(但|答|例|注意|提示|易错|例如|解法|问题|不是)/.test(def[1]) &&
        !/[不哪什么]$/.test(def[1])) return [def[1]+def[2]+'________',def[3]]
    const focus=s.match(/“([^”]{2,25})”|《([^》]{1,20})》|(\d+(?:\.\d+)?(?:[%℃°]|毫米|千米|年|月)?)/)
    if (!focus || s.length<7) return null
    const answer=focus.slice(1).find(Boolean)
    return [s.replace(answer,'________'),answer]
  }
  function compose(items) {
    const seen=new Set(), sections=[], questions=[], reminders=[], sources=[]
    for (const [i,x] of items.entries()) {
      const ref=i+1, blocks=x.pages||[{text:x.text,n:0}], points=[]
      sources.push({id:x.id,title:x.filename||x.title,time:x.time})
      const pool=blocks.map(({text,n})=>{
        const where='〔'+ref+(n?' · 第 '+n+' 页':'')+'〕'
        const lines=sentences(text)
        const choices=lines.map((s,index)=>{
          const quiz=promptFor(s)
          const weight=(quiz?5:0)+(/必须|关键|首先|因为|导致|因此|特点|公式|方法|不能|易错|注意|区别|定义|所以/.test(s)?3:0)
            +(s.length>=8 && s.length<=100?2:0)
          return {s,index,n,where,weight,quiz}
        })
        return choices.sort((a,b)=>b.weight-a.weight || a.index-b.index)
      })
      // First pass takes one point per slide, then fills any remaining space.
      const max=Math.max(4,Math.floor(24/items.length))
      for (let rank=0;rank<max && points.length<max;rank++) {
        const level=pool.map(lines=>lines[rank]).filter(Boolean).sort((a,b)=>b.weight-a.weight)
        if (!level.length) break
        for (const point of level) {
          if (points.length>=max) break
          const key=point.s.replace(/[\s。；！]/g,'')
          if (seen.has(key)) continue
          seen.add(key)
          points.push(point)
        }
      }
      if (!points.length) {
        sections.push('### '+ref+'. '+x.title+'\n'+(pool.some(a=>a.length)?'与前面资料的摘录重复。':'原文摘录 · '+short(content(x),180))+' 〔'+ref+'〕')
        continue
      }
      points.sort((a,b)=>a.n-b.n||a.index-b.index)
      const bullets=points.map(({s,where})=>'• '+short(s,185)+' '+where)
      sections.push('### '+ref+'. '+x.title+'\n'+bullets.join('\n'))
      const checks=points.filter(p=>/注意|不要|别忘|不能|易错|误区|区别|切记|避免/.test(p.s))
      for(const p of checks.slice(0,2)) reminders.push(short(p.s,170)+' '+p.where)
      const ready=points.filter(p=>p.quiz).slice(0,items.length>3?1:2)
      if (ready.length) for (const p of ready) questions.push([...p.quiz,p.where])
      else {
        const p=points[0]
        questions.push(['遮住原文，用自己的话说出「'+short(x.title,35)+'」中的一个要点。',short(p.s,185),p.where])
      }
    }
    if (!questions.length) {
      questions.push(['从所选资料中找出一个关键词，并说说它的含义。','对照资料复述，核实关键词和原文是否一致。','〔1〕'])
    }
    const count=questions.length
    const lines=['## 复习提纲',...sections]
    if (reminders.length) lines.push('## 易错提醒',reminders.map(s=>'• '+s).join('\n'))
    if (count) {
      lines.push('## 合上资料，试着回答',questions.map(([q,,r],i)=>(i+1)+'. '+q+' '+r).join('\n'))
      lines.push('## 参考答案',questions.map(([,answer,r],i)=>(i+1)+'. '+answer+' '+r).join('\n'))
    }
    const sub=unique(items.map(x=>x.subject))
    const subject=sub.length===1 ? sub[0] : '综合'
    return {kind:'sheet',title:short((items.length>1 ? subject+' · ':'')+items[0].title,83)+' · 复习讲义',
      subject, text:lines.join('\n\n'), sources}
  }

  const css = `
  .notes66{--edge66:var(--jt-border,var(--line,#dce4ed));--accent66:var(--brand,#245fe4);--wash66:var(--tint,#eaf1ff);--muted66:var(--jt-text-secondary,#516477);color:inherit;overflow-wrap:anywhere}
  #lesson11 .notes66 h1,.notes66 h2,.notes66 h3{margin:0;line-height:1.4}
  .notes66 .flex66{display:flex;align-items:center;gap:10px;flex-wrap:wrap;min-width:0}
  .notes66 .spread66{justify-content:space-between}
  .notes66 .grow66{flex:1 1 250px;min-width:0}
  .notes66 :is(button,input:not([type=checkbox]),select,textarea){min-height:44px;box-sizing:border-box;max-width:100%;font:inherit}
  .notes66 button{cursor:pointer;font-weight:600;padding:8px 14px;color:inherit;background:white;border:1px solid var(--edge66);border-radius:9px;white-space:normal}
  .notes66 button:disabled{cursor:default;opacity:.53}
  .notes66 button.primary66{background:var(--accent66);color:#fff;border-color:var(--accent66)}
  .notes66 button.link66{color:var(--accent66);border:none;background:transparent;padding:4px;text-align:left;line-height:1.55}
  .notes66 :is(button,input,textarea,select):focus-visible{outline:3px solid var(--accent66);outline-offset:2px}
  .notes66 button:not(:disabled):hover{border-color:var(--accent66);text-decoration:underline;text-underline-offset:4px}
  .notes66 small,.notes66 .muted66{font-size:.91em;color:var(--muted66);line-height:1.65}
  .notes66 .panel66{border:1px solid var(--edge66);border-radius:14px;background:white;margin-top:16px}
  .notes66 .filter66,.notes66 .bar66,.notes66 .sheetRow66{padding:14px 18px}
  .notes66 .filter66 select{flex:0 1 auto}
  .notes66 .bar66{border-top:1px solid var(--edge66);background:var(--wash66);position:sticky;top:0;z-index:1}
  .notes66 .sheetRow66{display:grid;grid-template-columns:44px minmax(0,1fr) auto;align-items:center;border-top:1px solid var(--edge66);gap:6px}
  .notes66 .sheetRow66 label{display:grid;place-items:center;width:44px;height:50px;cursor:pointer}
  .notes66 input[type=checkbox]{width:19px;height:19px;accent-color:var(--accent66)}
  .notes66 .sheetRow66 .title66{color:inherit;font-size:1.08em;background:none;line-height:1.55;border:0;text-align:left;display:block;padding:0;width:100%;overflow-wrap:anywhere}
  .notes66 .excerpt66{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;line-height:1.6}
  .notes66 .kind66{font-size:.88em;color:var(--accent66);font-weight:600;margin-right:10px}
  .notes66 [role=status]:not(:empty){margin:12px 0;line-height:1.65}
  .notes66 .empty66{margin:38px auto;padding:0 22px;max-width:570px;line-height:1.8;text-align:center}
  dialog.notes66{width:min(820px,94vw);max-height:92dvh;box-sizing:border-box;overflow:auto;padding:0;border-radius:15px;border:1px solid var(--edge66);color:var(--ink,#15283b);background:white}
  dialog.notes66::backdrop{background:rgb(18 39 64 / .38)}
  .notes66 .head66,.notes66 .foot66{padding:12px 22px;position:sticky;background:white;z-index:2}
  .notes66 .head66{top:0;border-bottom:1px solid var(--edge66)}
  .notes66 .foot66{bottom:0;border-top:1px solid var(--edge66)}
  .notes66 .body66{padding:20px 22px;line-height:1.8}
  .notes66 .body66 :is(input:not([type=checkbox]),textarea){width:100%;min-width:0;padding:10px;line-height:1.65}
  .notes66 .body66 label{display:block;font-weight:600;margin-bottom:12px}
  .notes66 .body66 label :is(input,textarea,select){display:block;font-weight:400;margin-top:6px}
  .notes66 .body66 textarea{min-height:180px;resize:vertical}
  .notes66 .body66 article{white-space:pre-wrap}
  .notes66 .body66 article h3,.notes66 .body66 summary{font-size:1.15em;color:var(--accent66);margin:1.2em 0 .5em;font-weight:bold}
  .notes66 .body66 article h4{margin:.9em 0 .2em;font-size:1.03em}
  .notes66 .body66 details{white-space:normal}
  .notes66 .body66 details>div{white-space:pre-wrap}
  .notes66 .body66 summary{cursor:pointer;min-height:44px}
  .notes66 .body66 .line66{min-height:.35em}
  .notes66 .body66 .refs66{border-top:1px solid var(--edge66);margin-top:24px;padding-top:16px}
  .notes66 .body66 .ref66{display:block;font-weight:400;max-width:100%;overflow-wrap:anywhere}
  .notes66 .excerptSource66{overflow:auto;max-height:230px;margin-bottom:16px;background:var(--wash66);padding:12px;border-radius:8px}
  .notes66 .body66 .focus66{padding:12px;background:var(--wash66);border-radius:8px;scroll-margin-top:120px}
  .notes66 .danger66{color:#a43826}
  .notes66 [hidden]{display:none!important}
  html body :is(#notes66,dialog.notes66) button{min-height:44px!important;height:auto!important}
  html body :is(#notes66,dialog.notes66) button.primary66{background:var(--accent66)!important;color:white!important;border-color:var(--accent66)!important}
  html body :is(#notes66,dialog.notes66) button:is(.link66,.title66){
    background:none!important;box-shadow:none!important;border:0!important;padding:0 3px!important;text-align:left!important;height:auto!important;white-space:normal!important;line-height:1.55!important}
  html body :is(#notes66,dialog.notes66) button.link66{color:var(--accent66)!important}
  html body #notes66 .sheetRow66:has(:checked){background:color-mix(in srgb,var(--wash66) 48%,white)}
  html body #notes66 button.title66{font-weight:650!important;font-size:1.04em!important;color:inherit!important}
  html body dialog.notes66[open]{padding:0!important;isolation:isolate}
  html body dialog.notes66 .head66 h2{flex:1 1 120px!important;overflow-wrap:anywhere;line-height:1.4}
  html body dialog.notes66 .body66 article{max-width:none!important;padding:0!important;background:transparent!important;box-shadow:none!important;border:none!important;margin:10px 0!important}
  html body dialog.notes66 .body66 .line66{font-size:1em;line-height:1.72}
  html body dialog.notes66 .body66 article button{font-size:.88em!important}
  html body dialog.notes66 button.danger66{color:#a43826!important}
  html body dialog.notes66 .body66 .line66:empty{min-height:5px}
  html body dialog.notes66 .foot66:has(.flex66:empty){display:none}
  html body dialog.notes66 .foot66:has(.flex66:not(:empty)){display:block}
  @media(max-width:620px){
    .notes66 .filter66,.notes66 .bar66,.notes66 .sheetRow66,.notes66 .head66,.notes66 .foot66,.notes66 .body66{padding:12px}
    .notes66 .filter66 .grow66{flex-basis:100%}
    .notes66 .filter66 select{flex:1;min-width:0}
    .notes66 .sheetRow66{grid-template-columns:44px minmax(0,1fr);gap:2px}
    .notes66 .sheetRow66>small{grid-column:2}
    .notes66 button{padding:8px 10px}
    .notes66 .bar66{position:static}
    .notes66 .flex66{gap:7px}
    .notes66 .head66 h2{font-size:1.12em}
    html body dialog.notes66 .foot66 button{padding:5px 9px!important;font-size:14px!important}
    html body dialog.notes66 .foot66 .flex66{gap:4px}
    html body dialog.notes66 .foot66 .flex66>.flex66:last-child{margin-left:auto}
    html body dialog.notes66 .body66{font-size:16px;padding:12px 16px}
    html body dialog.notes66 #download66{min-height:44px!important;font-size:14px!important;max-width:110px;padding:6px!important}
    html body #notes66 .bar66{padding-block:6px}
    html body #notes66 .bar66 button{font-size:14px!important;padding-inline:10px!important}
    html body #notes66 .bar66 #summary66{font-size:14px}
  }`
  function style() {
    if (document.getElementById('studyStyle66')) return
    const el=document.createElement('style')
    el.id='studyStyle66'; el.textContent=css; document.head.append(el)
  }
  const sourceLine = x => (x.sources||[]).map((s,i)=>'〔'+(i+1)+'〕'+s.title).join('\n')
  function asMarkdown(x) {
    const md='# '+x.title+'\n\n'+x.subject+' · '+(x.grade||'')+'\n\n'+x.text+
      (x.sources?.length?'\n\n## 资料来源\n\n'+sourceLine(x)+'\n':'\n')
    return md.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/!\[/g,'\\![').replace(/\]\(/g,']\\(')
  }
  // Minimal OOXML package. Store UTF-8 XML directly, without loading a network library.
  function wordFile(x) {
    const ns='http://schemas.openxmlformats.org/'
    const doc=ns+'wordprocessingml/2006/main'
    const kind='application/vnd.openxmlformats-officedocument.wordprocessingml.'
    const esc=s=>html(s.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,''))
    function para(s,level=0,newPage=false,space=115) {
      const props=(level?'<w:keepNext/>':'')+(newPage?'<w:pageBreakBefore/>':'')+
        `<w:spacing w:after="${space}" w:line="355" w:lineRule="auto"/>`+
        (level?`<w:outlineLvl w:val="${level-1}"/>`:'')
      const font='<w:rFonts w:ascii="Calibri" w:eastAsia="微软雅黑" w:hAnsi="Calibri"/>'+
        (level?'<w:b/><w:color w:val="164370"/>':'')+`<w:sz w:val="${[24,38,30,26][level]}"/>`
      return `<w:p><w:pPr>${props}</w:pPr><w:r><w:rPr>${font}</w:rPr><w:t xml:space="preserve">${esc(s)}</w:t></w:r></w:p>`
    }
    let body=para(x.title,1)+para(['家有同桌',x.subject,x.grade].filter(Boolean).join('  ·  '))
    let exercise=false
    for (const s of x.text.split('\n')) {
      if (s.startsWith('## ')) {
        exercise=s.includes('试着回答')
        body+=para(s.slice(3),2,s==='## 参考答案')
      } else if (s.startsWith('### ')) body+=para(s.slice(4),3)
      else if (s.trim()) body+=para(s,0,false,exercise?460:105)
    }
    if (x.sources?.length) body+=para('资料来源',2)+sourceLine(x).split('\n').map(s=>para(s)).join('')
    const members={
      '[Content_Types].xml':`<Types xmlns="${ns}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="${kind}document.main+xml"/></Types>`,
      '_rels/.rels':`<Relationships xmlns="${ns}package/2006/relationships"><Relationship Id="rId1" Type="${ns}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`,
      'word/document.xml':`<w:document xmlns:w="${doc}"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1191" w:right="1191" w:bottom="1191" w:left="1191" w:header="600" w:footer="600" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    }
    const encoder=new TextEncoder(), parts=[], directory=[]
    let offset=0, size=0
    for (const [name,xml] of Object.entries(members)) {
      const filename=encoder.encode(name)
      const buf=encoder.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+xml)
      let crc=0xffffffff
      for (const val of buf) {
        crc^=val
        for (let b=0;b<8;b++) crc=(crc>>>1)^((crc&1)?0xedb88320:0)
      }
      const local=new DataView(new ArrayBuffer(30))
      local.setUint32(0,0x04034b50,true); local.setUint16(4,20,true); local.setUint16(12,33,true)
      local.setUint32(14,~crc,true);local.setUint32(18,buf.length,true);local.setUint32(22,buf.length,true)
      local.setUint16(26,filename.length,true)
      const entry=new DataView(new ArrayBuffer(46))
      entry.setUint32(0,0x02014b50,true);entry.setUint16(4,20,true)
      new Uint8Array(entry.buffer,6,26).set(new Uint8Array(local.buffer,4,26))
      entry.setUint32(42,offset,true)
      parts.push(local.buffer,filename,buf); directory.push(entry.buffer,filename)
      offset+=30+filename.length+buf.length; size+=46+filename.length
    }
    const end=new DataView(new ArrayBuffer(22))
    end.setUint32(0,0x06054b50,true)
    for (const i of [8,10]) end.setUint16(i,directory.length/2,true)
    end.setUint32(12,size,true);end.setUint32(16,offset,true)
    return new Blob([...parts,...directory,end.buffer],{type:kind+'document'})
  }

  function download(x,format) {
    const a=document.createElement('a')
    a.href=URL.createObjectURL(format==='docx'?wordFile(x):new Blob([asMarkdown(x)],{type:'text/markdown;charset=utf-8'}))
    a.download=x.title.replace(/[\\/:*?"<>|]/g , '_')+'.'+format
    a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),15000)
  }
  function printSheet(x) {
    const frame=document.createElement('iframe')
    frame.title='打印学习讲义'
    frame.style.cssText='position:fixed;border:0;width:1px;height:1px;left:-10px;top:0'
    frame.onload=()=>{
      const w=frame.contentWindow
      w.addEventListener('afterprint',()=>setTimeout(()=>frame.remove(),300),{once:true})
      w.print()
      setTimeout(()=>frame.remove(),180000)
    }
    const body=x.text.split('\n').map(line=>{
      if (line.startsWith('## ')) return '<h2'+(line==='## 参考答案'?' style="break-before:page"':'')+'>'+html(line.slice(3))+'</h2>'
      if (line.startsWith('### ')) return '<h3>'+html(line.slice(4))+'</h3>'
      return '<div>'+html(line)+'</div>'
    }).join('')
    frame.srcdoc=`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${html(x.title)}</title>
      <style>@page{margin:18mm}body{font:12pt/1.8 "Microsoft YaHei",sans-serif;overflow-wrap:anywhere}
      h1,h2,h3{break-after:avoid;margin:.8em 0 .3em;line-height:1.5}h2{border-bottom:1px solid #aaa;font-size:16pt}div{white-space:pre-wrap;break-inside:avoid}</style>
      <h1>${html(x.title)}</h1>${html(x.subject)} · ${html(x.grade||'')}${body}
      <h2>资料来源</h2><div>${html(sourceLine(x))}</div></html>`
    document.body.append(frame)
  }
  let nextId=''
  function open() {
    const initial=nextId
    nextId=''
    style()
    const current=scope(), selected=new Set()
    let page=0, list=[], index=[], busy=false
    const options=(choices,value='')=>choices.map(s=>`<option ${s===value?'selected':''}>${html(s)}</option>`).join('')
    const subOptions=value=>options(unique([...allSubjects(),value].filter(Boolean)),value)
    const persistent=permanent()
    ui11('studyNotesPage',`<div class="notes66" id="notes66">
      <div class="flex66 spread66">
        <div><h1>笔记与资料</h1><div class="muted66">${html(profileGrade45())} · ${role()==='student'?'学生':'家长'}${persistent?' · 仅在本机整理':' · 仅本次使用，刷新前请导出讲义'}</div></div>
        <div class="flex66"><button id="scan66">拍照记笔记</button><button id="import66">导入课件</button><button id="write66" class="primary66">写笔记</button></div>
      </div>
      <div role="status" id="status66"></div>
      <div class="panel66">
        <div class="flex66 filter66">
          <input type="search" id="search66" class="grow66" aria-label="搜索笔记与资料" placeholder="搜索标题、正文或课件内容" maxlength="80">
          <select id="sub66" aria-label="按学科筛选"><option value="">全部学科</option>${subOptions()}</select>
          <select id="type66" aria-label="按类型筛选"><option value="">全部类型</option>${Object.entries(type).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select>
        </div>
        <div class="flex66 spread66 bar66">
          <div class="flex66"><span id="summary66" aria-live="polite"></span><button id="clear66" class="link66" hidden>清空选择</button></div>
          <button id="make66" class="primary66" disabled>生成学习讲义</button>
        </div>
        <div id="rows66"></div>
        <div id="pages66" class="flex66 spread66 filter66"></div>
      </div>
    </div>`)
    const root=document.getElementById('notes66')
    const $=id=>root.querySelector('#'+id+'66')
    const valid=()=>root.isConnected && current===scope() && !guard29.blocked
    const status=s=>{ $('status').textContent=s }
    const report=e=>status(e.message||'请重试，原资料仍保留。')
    function reindex() {
      list=entries()
      index=list.map(x=>[x.title,x.subject,x.grade||'',x.filename||'',content(x),sourceLine(x)].join(' ').toLowerCase())
    }
    function update() {
      $('make').disabled=busy||!selected.size
      $('clear').hidden=!selected.size
      $('summary').textContent=selected.size?'已选 '+selected.size+' 份':'勾选笔记或课件，整理成讲义'
    }
    function render() {
      const words=$('search').value.trim().toLowerCase().split(/\s+/)
      const rows=list.map((x,i)=>i).filter(i=>{
        const x=list[i]
        return (!$('sub').value||x.subject===$('sub').value) &&
          (!$('type').value||x.kind===$('type').value) && words.every(t=>index[i].includes(t))
      })
      const max=Math.max(1,Math.ceil(rows.length/PAGE_SIZE))
      page=Math.max(0,Math.min(page,max-1))
      $('rows').innerHTML=rows.slice(page*PAGE_SIZE,(page+1)*PAGE_SIZE).map(i=>{
        const x=list[i], sheet=x.kind==='sheet'
        const detail=[x.subject,x.grade, x.total?x.pages.length+'/'+x.total+' 页有文字':null,
          x.linked?'来自原记录':null, sheet?x.sources?.length+' 份来源':null].filter(Boolean).join(' · ')
        return `<div class="sheetRow66">
          ${sheet?'<span aria-hidden="true" style="text-align:center;color:var(--accent66)"><svg width="22" height="26" viewBox="0 0 24 28" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 2h11l5 5v19H4zM14 2v6h6M8 13h8M8 18h8"/></svg></span>':`<label><input type="checkbox" data-check="${i}" aria-label="选择 ${html(x.title)}" ${selected.has(x.id)?'checked':''}></label>`}
          <div style="min-width:0"><span class="kind66">${type[x.kind]}</span><small>${html(detail)}</small>
            <button class="title66" data-read="${i}">${html(x.title)}</button>
            <div class="excerpt66 muted66">${html(short(content(x).replace(/[#•\n]+/g,' '),125))}</div>
          </div><small>${x.time?day(x.time):''}</small>
        </div>`
      }).join('')||`<div class="empty66">${list.length?'没找到符合条件的资料。<br><button class="link66" id="reset66">清除筛选</button>':'<h2>今天学到了什么？</h2><p>写下一个容易忘的知识点，或导入老师的课件。选好资料后，就能生成带自测题的复习讲义。</p><small>照片 · PDF · PPTX · DOCX · TXT · Markdown</small>'}</div>`
      $('pages').hidden=!rows.length
      $('pages').innerHTML=`<small>共 ${rows.length} 份${max>1?' · 第 '+(page+1)+' / '+max+' 页':''}</small>`+
        (max>1?`<div class="flex66"><button id="previous66" ${page?'':'disabled'}>上一页</button><button id="next66" ${page===max-1?'disabled':''}>下一页</button></div>`:'')
      for (const [id,d] of [['previous',-1],['next',1]]) if ($(id)) $(id).onclick=()=>{
        page+=d;render();$('search').scrollIntoView({block:'center'})
      }
      if ($('reset')) $('reset').onclick=reset
      update()
    }
    function reset() {
      page=0; $('search').value=$('sub').value=$('type').value=''
      render()
    }
    async function commit(changes) {
      if (!valid()) fail('档案已切换，请刷新页面后再操作。')
      if (persistent) {
        // Personal and WorkBuddy can be on different origins. Compare the edited
        // rows inside the same transaction as the save, including deletion.
        const items=Object.fromEntries(Object.keys(changes).map(id=>[id,store()[id]??null]))
        let ok
        try {
          ok=await api('progress',{[storage]:changes,expected73:{key:storage,items}})
        } catch(e) {
          if(e.status===409&&!String(e.message).includes('切换孩子'))
            fail('这份内容在另一窗口已修改或删除。请先复制需要的文字，再刷新查看最新记录。')
          throw e
        }
        if (!ok) fail('保存未完成，请检查本机服务后重试。')
        if (!valid()) return false
        Object.assign(prev[storage]??={},structuredClone(changes))
      }
      Object.assign(store(),changes)
      reindex()
      return true
    }
    const idFor=()=>role()+'-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('')
    const stamp=(x,time=Date.now())=>({...x,owner:role(),time,grade:x.grade||profileGrade45()})
    const find=id=>list.find(x=>x.id===id)
    function modal(title, body, actions='', parent) {
      const dlg=document.createElement('dialog')
      dlg.className='notes66'
      dlg.setAttribute('aria-label',title)
      dlg.innerHTML=`<div class="flex66 spread66 head66"><h2 class="grow66">${html(title)}</h2><button data-close>${parent?'返回讲义':'关闭'}</button></div>
        <div class="body66">${body}</div>
        <div class="foot66"><div role="status" class="danger66"></div><div class="flex66 spread66">${actions}</div></div>`
      const watcher=new MutationObserver(()=>{ if (!root.isConnected) dlg.close() })
      watcher.observe(root.closest('#root'),{childList:true})
      const get=sel=>dlg.querySelector(sel)
      const message=s=>{get('[role=status]').textContent=s}
      let working=false, dirty=false
      dlg.pendingDraft73=()=>dirty||working
      dlg.oninput=e=>{ if (e.target.id!=='download66') dirty=true }
      function close(force=false) {
        if (working && !force) return
        if (force||!dirty||confirm('放弃本次还没有保存的修改？')) dlg.close()
      }
      get('[data-close]').onclick=()=>close()
      dlg.oncancel=e=>{e.preventDefault();close()}
      dlg.onclose=()=>{watcher.disconnect();dlg.remove()}
      document.body.append(dlg);dlg.showModal()
      async function run(work) {
        if (working||!valid()) return message('请回到当前档案后重试。')
        working=true;message('')
        const controls=[...dlg.querySelectorAll('button,input,select,textarea')].filter(el=>!el.disabled)
        controls.forEach(el=>el.disabled=true)
        try { await work() }
        catch (e) { message(e.message||'保存失败，原内容仍在，请重新尝试。') }
        finally { working=false;controls.forEach(el=>el.disabled=false) }
      }
      return {dlg,get,run,message,done:()=>close(true)}
    }

    function edit(x,source=null,startCamera=false) {
      const sheet=x?.kind==='sheet'
      const {dlg,get,done,run,message}=modal(sheet?'编辑讲义':x?'编辑笔记':'写笔记',`
        <div class="flex66"><label class="grow66">标题<input id="title66" maxlength="100" value="${html(x?.title??(source?short(source.title,92)+' · 批注':''))}" placeholder="如 地中海气候的特点" required></label>
        <label>学科<select id="subject66">${subOptions(x?.subject||source?.subject||$('sub').value||'综合')}</select></label></div>
        ${source?`<details><summary>对照原文 · ${html(source.title)}</summary><div class="excerptSource66">${html(source.pages?source.pages.map(p=>'第 '+p.n+' 页\n'+p.text).join('\n\n'):source.text)}</div></details>`:''}
        ${sheet?'':`<div class="flex66">
          <button type="button" id="camera66">拍照</button>
          <button type="button" id="stopCamera66" hidden>关闭相机</button>
          <button type="button" id="photo66">图片或 PDF</button>
          <input type="file" hidden id="capture66" accept="image/*" capture="environment">
          <input type="file" hidden id="image66" multiple accept="image/*,.pdf,.docx,.txt,.md">
          <small>每份 16 MB 以内，PDF 最多 12 页。可直接粘贴截图。</small>
        </div><video id="video66" autoplay muted playsinline hidden style="width:100%;max-height:32vh;object-fit:contain"></video>
        <small id="read66" aria-live="polite"></small>`}
        <label>${sheet?'讲义正文':'笔记内容'}<textarea id="text66" maxlength="60000" rows="12" placeholder="拖入图片、PDF 或 Word，也可粘贴截图、记下课堂要点。" required>${html(x?.text)}</textarea></label>
        <small>${sheet?'保留〔序号 · 页码〕，便于回到原文核对。':'建议一句话写一个要点，方便生成自测。'}</small>`,
        `<small>${persistent?'保存到当前孩子的档案':'仅本次使用'}</small><button id="save66" class="primary66">${sheet?'保存讲义':'保存笔记'}</button>`)
      if(!sheet){
        const text=get('#text66'),notice=get('#read66')
        const live=()=>valid()&&dlg.open&&dlg.isConnected
        const show=value=>{notice.textContent=value}
        let controller
        function append(file){
          if(!file||!live())return
          const batch=Array.isArray(file)?file:[file]
          if(batch.length>12)return show("一次最多 12 份，请分批添加。")
          stop()
          run(async()=>{
            controller=new AbortController()
            show('正在本机识别，已写的内容会保留…')
            try{
              for(const file of batch){
              if(!live())return
              const result=await window.familyPractice73.readLearningFile(file,controller)
              if(!live())return
              const joined=[text.value.trimEnd(),result.text.trim()].filter(Boolean).join('\n\n')
              if(joined.length>MAX_TEXT)fail('加上这一页会超过 6 万字，已保留原文。请分篇保存。')
              text.value=joined
              text.dispatchEvent(new Event('input',{bubbles:true}))
              text.scrollTop=text.scrollHeight
              show('已追加 '+result.text.length+' 字。请核对数字和分段，再保存笔记。')
              }
              if(batch.length>1)show('已按顺序追加 '+batch.length+' 份，请核对文字后保存。')
            }catch(e){show('本次读取中断，已追加的文字会保留。');throw e}
            finally{controller=null}
          })
        }
        const stop=window.familyPractice73.bindCamera(get('#video66'),get('#camera66'),get('#stopCamera66'),
          get('#capture66'),append,live,message)
        dlg.addEventListener('close',()=>{stop();controller?.abort()},{once:true})
        for(const input of [get('#capture66'),get('#image66')]){
          input.onchange=()=>{const f=[...input.files];input.value='';if(f.length)append(f)}
        }
        get('#photo66').onclick=()=>{stop();get('#image66').click()}
        text.onpaste=e=>{
          const file=e.clipboardData?.files?.[0]
          if(file){e.preventDefault();append(file)}
        }
        if(startCamera)get('#camera66').click()
      }
      get('#save66').onclick=()=>run(async()=>{
        const title=get('#title66').value.trim(),subject=get('#subject66').value
        const text=clean(get('#text66').value)
        if (!title||!text) fail('请把标题和正文都填好。')
        const id=x?.id||idFor()
        if (await commit({[id]:stamp({...x,kind:x?.kind||'note',title,subject,text,...(source?{attached:source.id}:{})})})) {
          if (source && selected.size<=MAX_FILES-2) {selected.add(source.id);selected.add(id)}
          done();reset();status(persistent?'已保存「'+title+'」。':'已暂存，本次使用结束前可生成并下载讲义。')
          if (sheet) read(find(id))
        }
      })
    }
    function upload() {
      const choices=role()==='parent' && persistent && typeof library!=='undefined' && Array.isArray(library)
        ? library.filter(x=>x.category==='own' && /^[a-f0-9]{32}$/.test(x.id) && /\.(?:txt|docx|pptx|md)$/i.test(x.name)) : []
      const {get,done,run,message}=modal('导入课件与资料',`
        <label>学科<select id="subject66">${subOptions($('sub').value||'综合')}</select></label>
        <label>拖入或选择文件<input id="files66" type="file" accept=".pptx,.docx,.txt,.md,.pdf,image/*" multiple></label>
        ${choices.length?`<label>或从已有自备资料中选择<select id="existing66"><option value="">选择已添加的文字文件</option>${choices.map((x,i)=>`<option value="${i}">${html(x.subject+' · '+x.name)}</option>`).join('')}</select></label>`:''}
        <small>照片、PDF 每份不超过 16 MB，PDF 最多 12 页。PPTX、DOCX、TXT、MD 每份不超过 40 MB。每批最多 12 份，每份最多 6 万字。只保存文字，请核对手写内容和公式。</small>
        <div id="checks66" aria-live="polite"></div>`,
        `<small>${persistent?'导入当前孩子的档案':'仅本次使用'}</small><button id="confirm66" disabled class="primary66">确认导入</button>`)
      const start=get('#confirm66'), input=get('#files66'), checks=get('#checks66')
      let parsed=[],edited=false
      const keep=()=>edited&&!confirm('更换文件会放弃已核对的文字。确定更换吗？')
      input.keep97=keep
      input.onclick=e=>{
        if(keep())e.preventDefault()
        else if(!parsed.length)input.value=''
      }
      const existing=get('#existing66')
      if (existing) existing.onchange=async()=>{
        if(keep()){existing.value='';return}
        edited=false
        start.disabled=true;parsed=[];checks.textContent='';message('');input.value=''
        if (!existing.value) return
        const f=choices[Number(existing.value)]
        input.disabled=true;existing.disabled=true
        try {
          const res=await fetch('/api/video/'+f.id,{headers:{'X-Tutor':'local'}})
          if (!res.ok) fail('未找到这份自备资料，请刷新后重试。')
          if (Number(res.headers.get('Content-Length'))>40*1024*1024) fail('文件过大，请分章导入。')
          const x=await extract(new File([await res.blob()],f.name))
          if ([...get('#subject66').options].some(o=>o.value===f.subject)) get('#subject66').value=f.subject
          parsed=[x];checks.textContent=f.name+' · '+content(x).length+' 字'
          start.textContent='确认导入 1 份';start.disabled=false
        } catch(e) { message('读取资料失败。'+e.message) }
        finally { input.disabled=false;existing.disabled=false }
      }
      input.onchange=async()=>{
        if(!input.files.length)return
        edited=false
        if (existing) {existing.value='';existing.disabled=true}
        start.disabled=true;parsed=[];checks.textContent='';message('')
        const files=[...input.files]
        start.textContent='确认导入'
        if (files.length>MAX_FILES) { if (existing) existing.disabled=false;return message('一次最多选 12 份文件。') }
        input.disabled=true
        for (const f of files) {
          if (!valid()||!checks.isConnected) return
          const line=document.createElement('p')
          checks.append(line);line.textContent=f.name+' · 正在读取…'
          try {
            const x=await extract(f)
            if(!valid()||!checks.isConnected)return
            parsed.push(x)
            const skipped=x.pages ? x.total-x.pages.length : 0
            line.textContent=f.name+' · '+content(x).length+' 字'+(x.total?' · 共 '+x.total+' 页':'')+
              (skipped?'，有 '+skipped+' 页没有可提取文字，已跳过。':'')
            if(f.type.startsWith('image/')||/\.(pdf|png|jpe?g|webp|bmp|tiff?)$/i.test(f.name)){
              const details=document.createElement('details'),title=document.createElement('summary')
              const preview=document.createElement('textarea')
              title.textContent='核对识别文字'
              details.open=files.length===1
              preview.rows=5;preview.maxLength=MAX_TEXT;preview.value=x.text
              preview.setAttribute('aria-label','核对 '+f.name+' 的识别文字')
              preview.oninput=()=>{
                x.text=clean(preview.value)
                edited=true;message('')
                line.textContent=f.name+' · '+x.text.length+' 字'
              }
              details.append(title,preview);checks.append(details)
            }
          } catch(e) {
            line.className='danger66'
            line.textContent=f.name+' · 未导入。'+(/[\u3400-\u9fff]/.test(e.message)?e.message:'读取失败，请另存为常用格式。')
          }
        }
        if (existing) existing.disabled=false
        input.disabled=false;start.disabled=!parsed.length
        if (parsed.length) start.textContent='确认导入 '+parsed.length+' 份'
      }
      start.onclick=()=>run(async()=>{
        const subject=get('#subject66').value, changes={}
        for (const x of parsed) {
          if(!content(x).trim())fail('「'+x.filename+'」的文字为空，请核对后再导入。')
          const other=[...list,...Object.values(changes)].find(y=>y.subject===subject && y.filename===x.filename && content(y)===content(x) && y.total===x.total && JSON.stringify(y.pages)===JSON.stringify(x.pages))
          if (!other) changes[idFor()]=stamp({...x,subject,kind:'file'})
        }
        const ids=Object.keys(changes)
        if (!ids.length) fail('所选资料已经在本学科中，无需重复导入。')
        if (await commit(changes)) {
          done();reset();status('已导入 '+ids.length+' 份。'+(parsed.length>ids.length?'相同资料已跳过。':'')+'勾选要一起复习的内容即可生成讲义。')
        }
      })
    }
    function read(x,parent=null,n=0) {
      if (!x||!valid()) return
      const sheet=x.kind==='sheet'
      let body=`<small>${html([x.subject,x.grade,x.filename,x.linked?'来自原记录，修改请回原位置':null].filter(Boolean).join(' · '))}</small>`
      if (sheet) {
        let answers=false
        body+='<article>'
        for (const s of x.text.split('\n')) {
          if (/^## /.test(s) && answers) {body+='</div></details>';answers=false}
          if (s==='## 参考答案') {
            body+='<details><summary>参考答案 · 做完再核对</summary><div>'; answers=true
          } else if (/^## /.test(s)) body+='<h3>'+html(s.slice(3))+'</h3>'
          else if (/^### /.test(s)) body+='<h4>'+html(s.slice(4))+'</h4>'
          else body+='<div class="line66">'+html(s).replace(/〔(\d+)(?: · 第 (\d+) 页)?〕/g,(label,i,p)=>{
            if (!x.sources?.[Number(i)-1]) return label
            return `<button type="button" class="link66" data-source="${Number(i)-1}" data-page-num="${Number(p||0)}" aria-label="回看原文 ${label}">${label}</button>`
          })+'</div>'
        }
        body+=(answers?'</div></details>':'')+'</article><div class="refs66"><strong>资料来源</strong>'
        for (const [i,s] of x.sources.entries()) {
          const src=find(s.id)
          body+=`<button class="link66 ref66" data-source="${i}" ${src?'':'disabled'}>〔${i+1}〕${html(s.title)}${src?(src.time!==s.time?'（原文已更新）':''):'（当前档案中已找不到原文）'}</button>`
        }
        body+='</div>'
      } else if (x.pages) {
        const skipped=x.total-x.pages.length
        if (skipped) body+='<p>'+skipped+' 页没有文字，请对照原件查看图表。</p>'
        body+='<article>'+x.pages.map(p=>`<div class="${p.n===n?'focus66':''}"><h3>第 ${p.n} 页</h3>${html(p.text)}</div>`).join('')+'</article>'
      } else body+='<article>'+html(x.text)+'</article>'
      if (!parent && x.kind!=='sheet') {
        const attached=list.filter(v=>v.attached===x.id || x.attached===v.id)
        if (attached.length) body+='<div class="refs66"><strong>关联资料与批注</strong>'+attached.map(v=>`<button class="link66 ref66" data-attached="${html(v.id)}">${html(v.title)}</button>`).join('')+'</div>'
      }
      const editable=!parent&&!x.linked&&x.kind!=='file'
      const {get,dlg,done,run}=modal(x.title,body, parent?'':`
        <div class="flex66">${x.linked?'':'<button class="link66 danger66" id="remove66">删除</button>'}
        ${editable?'<button id="edit66">编辑</button>':x.kind==='file'?'<button id="memo66">写批注</button>':''}</div>
        <div class="flex66">${sheet?'<select aria-label="导出讲义格式" id="download66"><option value="">导出讲义</option><option value="docx">Word 文档</option><option value="md">Markdown</option></select><button id="print66" class="primary66">打印 / 存为 PDF</button>':
        '<button id="use66" class="primary66">'+(selected.has(x.id)?'取消选择':'选入讲义')+'</button>'}</div>`,parent)
      if(!parent){
        const tools=document.createElement('div')
        tools.className='flex66 quick73'
        for(const [label,kind] of [['用来背诵','recite'],['练口语','oral'],['安排复习','plan']]){
          const btn=document.createElement('button')
          btn.type='button';btn.textContent=label
          btn.onclick=()=>{
            const text=content(x)
            if(kind!=='plan'&&(!text?.trim()||text.length>60000)){get('[role=status]').textContent='请选择一段不超过 6 万字的文字，复制到「背诵与口语」。';return}
            done()
            if(kind==='plan')window.familyPractice73.planner({type:'note',id:x.id})
            else window.familyPractice73.fromNote(x,text,kind)
          }
          tools.append(btn)
        }
        const anchor=get('#use66')||get('#download66')
        anchor?.parentElement?.before(tools)
      }
      if (n) get('.focus66')?.scrollIntoView({block:'center'})
      for (const btn of dlg.querySelectorAll('[data-source]')) {
        btn.onclick=()=>{
          const src=find(x.sources[btn.dataset.source].id)
          if (src && src.kind!=='sheet') read(src,dlg,Number(btn.dataset.pageNum))
          else get('[role=status]').textContent='原资料已移除，可在讲义里查看保留的摘录。'
        }
      }
      if (parent) return
      for (const button of dlg.querySelectorAll('[data-attached]')) button.onclick=()=>{done();read(find(button.dataset.attached))}
      if (get('#memo66')) get('#memo66').onclick=()=>{done();edit(null,x)}
      if (editable) get('#edit66').onclick=()=>{done();edit(x)}
      if (sheet) {
        get('#download66').onchange=e=>{
          if (e.target.value) download(x,e.target.value)
          e.target.value=''
        }
        get('#print66').onclick=()=>printSheet(x)
      } else get('#use66').onclick=()=>{
        if (!selected.has(x.id)&&selected.size>=MAX_FILES) {
          get('[role=status]').textContent='一次最多整理 12 份，请先取消部分选择。'; return
        }
        if (selected.has(x.id)) selected.delete(x.id)
        else selected.add(x.id)
        done();render()
      }
      if (!x.linked) get('#remove66').onclick=()=>run(async()=>{
        const retained=list.filter(y=>y.sources?.some(s=>s.id===x.id)).length
        if (!confirm('确定删除「'+x.title+'」？'+(retained?retained+' 份已有讲义会保留摘录，无法再回看此原文。':'')+
          (x.kind==='file'?'电脑上的原文件会保留。':''))) return
        if (await commit({[x.id]:null})) {
          selected.delete(x.id);done();render();status('已删除「'+x.title+'」。')
        }
      })
    }
    $('rows').onchange=e=>{
      if (!e.target.matches('[data-check]')) return
      const x=list[e.target.dataset.check]
      status('')
      if (e.target.checked && selected.size>=MAX_FILES) {
        e.target.checked=false;status('一份讲义最多选 12 份资料。')
      }
      if (e.target.checked) selected.add(x.id)
      else selected.delete(x.id)
      update()
    }
    $('rows').onclick=e=>{
      const btn=e.target.closest('[data-read]')
      if (btn) read(list[btn.dataset.read])
    }
    $('make').onclick=async()=>{
      if (!selected.size||busy||!valid()) return
      busy=true;update()
      try {
        const items=[...selected].map(find)
        if (items.some(x=>!x)) fail('资料有变化，请重新选择。')
        const sheet=compose(items)
        const same=list.find(x=>x.kind==='sheet'&&sheet.text===x.text&&JSON.stringify(x.sources)===JSON.stringify(sheet.sources))
        if (same) { status('相同内容已有讲义，已打开。');read(same);return }
        const id=idFor()
        if (await commit({[id]:stamp(sheet)})) {
          selected.clear();reset();status(persistent?'讲义已保存。可以回看原文、编辑和打印。':'讲义只在本次保留，请及时下载。')
          read(find(id))
        }
      } catch(e){ report(e) }
      finally { busy=false;update() }
    }
    $('clear').onclick=()=>{selected.clear();render()}
    $('scan').onclick=()=>edit(null,null,true)
    $('write').onclick=()=>edit()
    $('import').onclick=upload
    for (const id of ['sub','type','search']) $(id).oninput=()=>{page=0;render()}
    reindex();render()
    if (!guard29.saved() && !guard29.visitor && !guard29.blocked) {
      guard29.consent(()=>{ if (root.isConnected) { nextId=initial; open() } })
      const choice=document.getElementById('consent29')
      if (choice) choice.querySelector('h2').textContent='笔记和讲义怎么保存'
    } else if (initial && find(initial)) read(find(initial))
  }
  function suggest(term) {
    if (!term||!learner47||guard29.blocked) return []
    const q=term.toLowerCase()
    const found=['整理课件','生成学习讲义','生成讲义','导入课件','资料管理','复习讲义','写笔记'].some(s=>s.includes(q))
    const actions=found?[['studyNotes','笔记与资料','学科资料 · 从课件和笔记生成学习讲义',()=>openPath13('studyNotes')]]:[]
    if (q.length>=2 && (guard29.saved()||guard29.visitor)) {
      const matches=entries().filter(x=>x.title.toLowerCase().includes(q)).slice(0,3)
      for (const x of matches) actions.push(['studyNotes',x.title,x.subject+' · '+type[x.kind],()=>{nextId=x.id;openPath13('studyNotes')}])
    }
    return actions
  }
  window.studyNotes={open,suggest,
    forPlan:ids=>entries().filter(x=>!ids||ids.has(x.id)).map(x=>({id:x.id,title:x.title,subject:x.subject,body:ids?'':content(x)})),
    showItem(id){nextId=id;openPath13('studyNotes')},
    readable:()=>entries().filter(t=>!t.linked&&t.kind==='note'&&t.text?.trim())}
})()
