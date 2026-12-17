// Editing records are learner-scoped. Only the allowlist in publicPack goes into a lesson file.
const studio59 = (() => {
  const key = '739c1d8a62dfa526e07c58ecaaacd21d482da1c0aa7740d433e3b5a6d2710e27'
  const types = ['概念','易错点','迁移']
  const fields = {question:'题干', answer:'答案', explanation:'解析', hint:'提示', trap:'典型错法'}
  const meta = {title:'专题名称', grade:'年级', term:'学期', subject:'学科', edition:'教材版本', channel:'公开渠道（免费）'}
  const allowed = () => !student24.active() && !guard29.visitor
  const escape = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const filled = v => typeof v==='string' && !!v.trim() && !/^(待定|待确认|待核|未知|无)$/.test(v.trim())
  const stamp = () => new Date().toISOString()
  const emptyGroup = () => ({knowledge:'',cause:'',basis:'待确认',items:types.map(()=>({source:'自编',fee:'未核实'}))})
  const blank = () => ({id:'desk-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''),version:0,revision:0,title:'',grade:'七年级',term:'上学期',subject:'',edition:'通用',channel:'',groups:[emptyGroup()]})
  // Imported files never grant approval, retain an existing ID, or supply privileged fields.
  function imported(d) {
    if(!Array.isArray(d?.groups)||d.groups.length<1||d.groups.length>5)throw Error('需要含 1 至 5 组的编审稿。')
    const copy=(obj,names)=>Object.fromEntries(names.filter(k=>typeof obj?.[k]==='string').map(k=>[k,obj[k]]))
    return {...blank(),...copy(d,Object.keys(meta)),groups:d.groups.map(g=>{
      if(!Array.isArray(g?.items)||g.items.length!==3)throw Error('每组应包含三道题。')
      return {...emptyGroup(),...copy(g,['knowledge','cause','basis']),items:g.items.map(x=>({
        source:'待确认',...copy(x,[...Object.keys(fields),'author','source','origin','batch','feedback']),fee:'未核实'
      }))}
    })}
  }
  function ordered(p) {
    const list=p.groups.flatMap((g,i)=>g.items.map((x,j)=>({g,x,i,j,no:'G'+(i+1)+'-'+(j+1),
      phase:j===2?'复测':j===0&&i<2?'先测':'按错因练'})))
    return ['先测','按错因练','复测'].flatMap(name=>list.filter(r=>r.phase===name))
  }
  function block(p,g,x) {
    if(!Object.keys(meta).every(k=>filled(p[k])&&p[k].length<=100))return '补齐专题资料及公开渠道'
    if(!/^(一|二|三|四|五|六|七|八|九)年级$|^高[一二三]$/.test(p.grade)||!['上学期','下学期','全年'].includes(p.term))return '核对年级和学期'
    if(!filled(g.knowledge)||!filled(g.cause)||!['已核实','拓展练习'].includes(g.basis))return '确认错因或标为拓展练习'
    if(!Object.keys(fields).every(k=>filled(x[k])))return '补齐题目、解析、提示和错法'
    if(!filled(x.author)||!filled(x.origin)||!filled(x.reviewer))return '补齐编写、来源和审校记录'
    if(!['自编','AI 辅助自编','外购','授权'].includes(x.source))return '核对来源类型'
    if(['外购','授权'].includes(x.source)&&!filled(x.batch))return '填写授权批次'
    if(!['允许','不允许'].includes(x.fee)||!x.rights||!x.exportable)return '核对公开、收费与组卷权限'
    if(!x.review)return '待人工试做和脱敏核对'
    return ''
  }
  function reason(p) {
    const list=ordered(p)
    if(list.length<12||list.length>15)return '请完成 4 或 5 组，每组 3 题。'
    for(const {g,x,no} of list){
      const tip=block(p,g,x)
      if(tip)return no+' · '+tip
    }
    if(new Set(list.map(r=>r.x.question.trim())).size!==list.length)return '题干有重复，请核对。'
    return ''
  }
  function publicPack(p) {
    const msg=reason(p)
    if(msg)throw Error(msg)
    const {id,title,grade,term,subject,edition,channel}=p
    return {id,title,grade,term,subject,edition,version:p.version+1,licenseNote:'限「'+channel+'」免费学习使用。其他用途请联系发布者确认。',lessons:ordered(p).map(({g,x,no,phase,j})=>({
      id:no,phase,type:types[j],knowledge:g.knowledge,cause:g.cause,question:'【'+phase+' · '+no+'】'+x.question,
      hint:x.hint,answer:x.answer,explanation:x.explanation,trap:x.trap
    }))}
  }
  function csv(p) {
    const rows=[['专题编号','专题','导出版本','题号','阶段','类型','年级','学期','学科','版本','知识点','错因','依据',...Object.values(fields),'编写人','审校人','来源','来源说明','授权批次','渠道','允许收费','允许组卷导出','公开权利核实','人工试做核对','状态','审校时间','内部反馈','编审履历']]
    for(const {g,x,no,j,phase} of ordered(p)){
      rows.push([p.id,p.title,p.version,no,phase,types[j],p.grade,p.term,p.subject,p.edition,g.knowledge,g.cause,g.basis,
        ...Object.keys(fields).map(k=>x[k]),x.author,x.reviewer,x.source,x.origin,x.batch,p.channel,x.fee,x.exportable?'是':'未确认',x.rights?'是':'未确认',x.review?'是':'未确认',block(p,g,x)|| (x.published?'已发布':x.exported?'已导出，待确认发布':'可发布'),x.review,x.feedback,(x.audit||[]).join(' / ')])
    }
    return '\ufeff'+rows.map(row=>row.map(v=>'"'+String(v||'').replace(/^\s*[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"').join(',')).join('\r\n')
  }
  function download(name,content) {
    const a=document.createElement('a')
    a.download=name
    a.href=URL.createObjectURL(new Blob([content],{type:name.endsWith('csv')?'text/csv;charset=utf-8':'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  async function open() {
    if(!allowed()||document.querySelector('#studio59'))return
    const learner=learner47
    const load=async()=> (await api('state?section=progress')).progress[key]||{}
    let store
    try {store=await load()}catch(e){return tip(e.message)}
    if(!allowed()||learner!==learner47||document.querySelector('#studio59'))return
    const recent=()=>Object.values(store).sort((a,b)=>b.updated.localeCompare(a.updated))
    let pack=structuredClone(recent()[0]||blank()),i=0,j=0,dirty=false,busy=false
    const leads=errorRows().sort((a,b)=>b.count-a.count).slice(0,60)
    const dlg=document.createElement('dialog')
    dlg.id='studio59'
    document.body.append(dlg)
    const find=id=>dlg.querySelector('#'+id)
    const draftKey='tutor:studio61:'+learner
    let recovered='',buffered=false,lastWrite=0
    function forget(){
      clearTimeout(lastWrite)
      try{sessionStorage.removeItem(draftKey)}catch{}
      buffered=false;recovered=''
    }
    function cache(){
      clearTimeout(lastWrite)
      if(!dirty||learner!==learner47||!allowed())return
      try{
        sessionStorage.setItem(draftKey,JSON.stringify({pack,i,j,at:Date.now()}))
        buffered=true
      }catch{buffered=false}
      if(dlg.open)status()
    }
    // Keep this tab's incomplete edits separate from the family's saved drafts.
    try{
      const saved=JSON.parse(sessionStorage.getItem(draftKey)||'null')
      if(saved&&Date.now()-saved.at<86400000){
        const d=saved.pack
        if(!/^desk-[0-9a-f]{32}$/.test(d.id)||!Number.isSafeInteger(d.revision)||!d.groups[saved.i]?.items[saved.j])throw Error()
        const checkedCopy=imported(d)
        if((store[d.id]?.revision??0)===d.revision){
          pack=d;recovered='已找回本页未保存的修改。请核对后保存。'
        }else{
          pack=checkedCopy
          pack.title=((pack.title||'未命名专题').slice(0,90)+'（恢复副本）')
          recovered='另一个窗口已保存新版。已将本页修改恢复为独立副本，请重新核对权限。'
        }
        dirty=true;i=saved.i;j=saved.j;cache()
      }else if(saved)forget()
    }catch{forget()}
    const canLeave=()=>{
      if(busy||dirty&&!confirm('有未保存的修改，确认放弃吗？'))return false
      forget();return true
    }
    const flush=()=>{if(dirty)cache()}
    window.addEventListener('pagehide',flush)
    dlg.oncancel=e=>{if(!canLeave())e.preventDefault()}
    dlg.onclose=()=>{window.removeEventListener('pagehide',flush);clearTimeout(lastWrite);dlg.remove()}
    const note=t=>{find('s59note').textContent=t}
    const pick=(value,label)=>'<option value="'+escape(value)+'">'+escape(label)+'</option>'
    function form(area,obj,k,label,choices) {
      const value=obj[k]||''
      if(k==='grade')choices=['一','二','三','四','五','六','七','八','九'].map(n=>n+'年级').concat(['高一','高二','高三'])
      if(choices&&!choices.includes(value))choices=[value,...choices]
      const attrs=' data-area="'+area+'" data-k="'+k+'"'
      const field=choices?'<select'+attrs+'>'+choices.map(c=>'<option'+(c===value?' selected':'')+'>'+escape(c)+'</option>').join('')+'</select>':
        fields[k]||k==='feedback'?'<textarea rows="2" maxlength="4000"'+attrs+'>'+escape(value)+'</textarea>':
        '<input maxlength="'+(area==='p'?100:300)+'"'+attrs+' value="'+escape(value)+'">'
      return '<label>'+label+field+'</label>'
    }
    function tick(k,label,x){
      return '<label class="verify59"><input type="checkbox" data-area="x" data-k="'+k+'" '+(x[k]?'checked':'')+'> '+label+'</label>'
    }
    function status(){
      const list=ordered(pack),g=pack.groups[i]
      const passed=list.filter(r=>!block(pack,r.g,r.x))
      find('s59bar').max=list.length;find('s59bar').value=passed.length
      find('s59next').disabled=passed.length===list.length
      dlg.querySelectorAll('[data-idx]').forEach((el,n)=>{
        el.querySelector('span').textContent=(n+1)+'　'+(pack.groups[n].knowledge||'新错因')
        el.querySelector('small').textContent=passed.filter(r=>r.i===n).length+'/3'
      })
      find('s59pick').options[0].textContent=pack.title||'未命名专题'
      find('s59stat').textContent='逐题通过 '+passed.length+' / '+list.length+'　'+(dirty?(buffered?'本页暂存，待保存':'有修改待保存'):pack.revision?'草稿已保存':'新稿')
      find('s59out').disabled=!!reason(pack)
      find('s59why').textContent=reason(pack)||'请最后核对公开字段。只下载文件，不会自动发送。'
      const issue=block(pack,g,g.items[j])
      find('s59one').textContent=issue||'本题已通过'
      find('s59one').classList.toggle('todo61',!!issue)
      find('s59list').textContent=passed.length?'可发布题号　'+passed.map(r=>r.no).join('、'):'尚无通过全部核对的题目'
    }
    function draw(){
      const g=pack.groups[i],x=g.items[j]
      const showMeta=!pack.title||!pack.channel||!pack.subject||find('s59meta')?.open&&find('s59pick')?.value===pack.id
      dlg.innerHTML=`<style>
#studio59{box-sizing:border-box;width:min(1100px,96vw);height:min(890px,94dvh);max-width:96vw;max-height:94dvh;padding:0;border:1px solid #dce4f0;border-radius:16px;background:#fff;color:#15294b;font:14px/1.6 "Microsoft YaHei",sans-serif}
#studio59::backdrop{background:#12243c72}
#studio59 h2,#studio59 h3{margin:0}
#studio59 header,#studio59 footer,#studio59 nav{display:flex;flex-wrap:wrap;align-items:center;gap:9px}
#studio59 header,#studio59 footer{position:sticky;z-index:4;padding:14px 22px;background:white}
#studio59 header{top:0;border-bottom:1px solid #e1e7ed}
#studio59 footer{bottom:0;border-top:1px solid #e1e7ed}
#studio59 .s59body{display:grid;grid-template-columns:255px minmax(0,1fr)}
#studio59 aside{background:#f5f8fd;padding:19px;position:static;width:auto;height:auto;display:block}
#studio59 article{padding:20px 25px;min-width:0}
#studio59 label{display:block;color:#415675;font-size:13px;font-weight:500;min-width:0;margin:6px 0}
#studio59 input:not([type=checkbox]),#studio59 select,#studio59 textarea{width:100%;min-width:0;max-width:100%;box-sizing:border-box;font-family:inherit;font-size:14px;line-height:1.6;color:#112443;padding:7px;border:1px solid #cdd9ed;border-radius:7px;background:white}
#studio59 .pair59{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 14px}
#studio59 button{border:1px solid #d4dfee;padding:7px 12px;border-radius:8px;background:white;color:#234161;font-size:13px;line-height:1.35;cursor:pointer}
#studio59 button.sel59{color:white;background:#245bec;border-color:#245bec}
#studio59 button:disabled{opacity:.55;cursor:default}
#studio59 .group59{display:block;width:100%;text-align:left;margin:6px 0;overflow-wrap:anywhere}
#studio59 small{display:block;color:#566e89;font-size:13px;overflow-wrap:anywhere}
#studio59 #s59note,#studio59 #s59one{color:#08694f}
#studio59 details{padding:9px 0;border-top:1px solid #e1e7ed}
#studio59 summary{cursor:pointer;font-weight:bold}
@media(max-width:720px){#studio59 .s59body,#studio59 .pair59{display:block}#studio59 header,#studio59 footer{position:static;padding:12px}#studio59 article{padding:15px}}
#studio59 .group59{display:flex;align-items:center;justify-content:space-between;gap:6px}
#studio59 .group59 small{flex:none;color:inherit}
#studio59 .group59 span{white-space:normal}
#studio59 button.sel59{background:#225de4!important;color:white!important;border-color:#225de4!important}
#studio59 button:not(.sel59):enabled:hover{background:#eff5ff;border-color:#a4c0fb;color:#1c50bb}
#studio59 #s59one.todo61{color:#925213}
#studio59 :focus-visible{outline:2px solid #2563eb;outline-offset:2px}
#studio59 header>div{display:block;min-width:160px}
#studio59 article{background:#fff;border:0;border-radius:0;box-shadow:none;margin:0}
#studio59 progress::-webkit-progress-bar{background:#e3ebf8;border-radius:6px}
#studio59 progress::-webkit-progress-value{background:#14826c;border-radius:6px}
#studio59 progress{width:100%;accent-color:#158477;display:block;height:7px;margin-top:3px;border:none}
#studio59 header h2{font-size:20px}
#studio59 .s59body{min-height:calc(100% - 135px)}
#studio59 aside{min-width:0}
#studio59 nav{scroll-margin-top:95px}
#studio59 #s59meta{margin-top:12px}
#studio59 footer{box-shadow:0 -3px 14px #12326008}
#studio59 small:empty{display:none}
@media(max-width:720px){
 #studio59{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border:none;border-radius:0}
 #studio59 header{position:sticky;gap:6px;padding:10px 12px}
 #studio59 header h2{font-size:17px}
 #studio59 header small{font-size:12px}
 #studio59 footer{padding-bottom:calc(14px + env(safe-area-inset-bottom))}
 #studio59 #s59save{margin-left:auto}
 #studio59 aside{padding:12px 15px}
 #studio59 nav{gap:5px;scroll-margin-top:130px}
 #studio59 [data-tab]{flex:1 0 28%;padding:8px 3px}
 #studio59 .group59{min-height:38px}
 #studio59 #s59one{width:100%}
 #studio59 #s59list{max-height:70px;overflow:auto}
 #studio59 button{padding:8px 10px}
}
</style>
<header><h2>练习包编审</h2><div style="margin-right:auto"><small id="s59stat"></small><progress id="s59bar" aria-label="通过核对的题数"></progress></div>
<button id="s59import">导入编审稿</button><input type="file" accept=".json" hidden id="s59file">
<button id="s59new">新专题</button><button id="s59save" class="sel59">保存草稿</button><button id="s59close">关闭</button></header>
<small style="padding:10px 20px;color:#154e99;background:#eff5ff" role="status">${escape(recovered)}</small><div class="s59body"><aside><h3>我的专题</h3>
<select aria-label="选择专题" id="s59pick">${[pack,...recent().filter(a=>a.id!==pack.id)].map(a=>pick(a.id,a.title||'未命名专题')).join('')}</select>
<details id="s59meta" ${showMeta?'open':''}><summary>专题资料与公开渠道</summary>${Object.entries(meta).map(([k,v])=>form('p',pack,k,v,k==='term'?['上学期','下学期','全年']:null)).join('')}
</details><h3 style="margin-top:14px">错因分组</h3>
${pack.groups.map((a,n)=>`<button class="group59 ${n===i?'sel59':''}" data-idx="${n}"><span></span><small></small></button>`).join('')}
<button id="s59add" ${pack.groups.length>=5?'disabled':''}>＋ 添加一组</button>
<p><small>先测 2 题，再按错因练，最后换情境复测。每个专题编写 4 或 5 组。</small></p>
<small id="s59list"></small></aside><article>
<h3>第 ${i+1} 组　提炼学习问题</h3>
<select id="s59lead" aria-label="错题线索">${pick('','从错题本选知识点（可手填）')+leads.map((l,n)=>pick(n,l.subject+' · '+l.k+' · 错题或再讲 '+l.count+' 次 · '+(l.a.reason||'待确认'))).join('')}</select>
<small>只提取知识点。依据孩子的讲述核对错因，别写姓名、原卷或作答。</small>
<div class="pair59">${form('g',g,'knowledge','知识点')}${form('g',g,'basis','错因依据',['待确认','已核实','拓展练习'])}</div>
${form('g',g,'cause','一般性错因')}
<nav style="margin:14px 0">${types.map((t,n)=>`<button data-tab="${n}" class="${j===n?'sel59':''}">G${i+1}-${n+1}　${t}</button>`).join('')}<button id="s59next">下一道待核</button><small id="s59one" aria-live="polite"></small></nav>
${form('x',x,'question','独立编写题干')}<div class="pair59">${Object.entries(fields).slice(1).map(([k,v])=>form('x',x,k,v)).join('')}</div>
<details open><summary>编审和授权</summary><div class="pair59">
${form('x',x,'author','编写人或起草工具')}${form('x',x,'reviewer','人工审校人')}
${form('x',x,'source','来源类型',['待确认','自编','AI 辅助自编','外购','授权'])}${form('x',x,'origin','来源说明或编写记录')}
${form('x',x,'batch','授权批次（外购、授权必填）')}${form('x',x,'fee','允许收费',['未核实','允许','不允许'])}</div>
${tick('exportable','授权范围允许组卷导出',x)}${tick('rights','已核实本题可在上述渠道免费公开，满足署名等条件',x)}${tick('review','我已独立试做，题意清楚、答案和解析一致，已核对脱敏',x)}
<small>修改内容或授权后须重新核对。编审信息仅见于内部稿件和台账。</small></details>
<details><summary>反馈与编审履历</summary>${x.exported?tick('published','已在上述渠道发布 v'+x.exported,x):''}${form('x',x,'feedback','读者卡在哪里，下次怎么改（内部）')}<small>${escape((x.audit||[]).join(' / '))}</small></details>
</article></div><footer><div style="flex:1 1 240px"><small id="s59why"></small><small id="s59note" role="status"></small></div><button id="s59csv">内部台账</button><button id="s59draft">下载编审稿</button><button id="s59out">导出公开包</button></footer>`
      status()
      if(dirty)cache()
      find('s59next').onclick=()=>{
        const items=ordered(pack).sort((a,b)=>a.i-b.i||a.j-b.j)
        const pos=i*3+j+1
        const row=items.slice(pos).concat(items.slice(0,pos)).find(r=>block(pack,r.g,r.x))
        if(!row)return
        i=row.i;j=row.j;draw()
        const el=dlg.querySelector('[data-tab="'+j+'"]')
        el.focus({preventScroll:true})
        el.closest('nav').scrollIntoView({block:'start'})
      }
      find('s59close').onclick=()=>{if(canLeave())dlg.close()}
      find('s59add').onclick=()=>{i=pack.groups.push(emptyGroup())-1;j=0;dirty=true;draw()}
      find('s59new').onclick=()=>{if(canLeave())switchTo(blank(),true)}
      find('s59pick').onchange=e=>{if(canLeave())switchTo(structuredClone(store[e.target.value]),false);else e.target.value=pack.id}
      find('s59lead').onchange=e=>{
        const l=leads[e.target.value]
        if(!l)return
        if(g.knowledge&&!confirm('替换本组的知识点并重新核对本组？'))return
        g.knowledge=l.k;g.basis='待确认'
        if(!pack.subject)pack.subject=l.subject
        g.items.forEach(reset);dirty=true;draw()
      }
      dlg.querySelectorAll('[data-idx]').forEach(b=>b.onclick=()=>{i=Number(b.dataset.idx);j=0;draw()})
      dlg.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{j=Number(b.dataset.tab);draw()})
      find('s59csv').onclick=()=>download(pack.id+'-内部台账.csv',csv(pack))
      find('s59draft').onclick=()=>download(pack.id+'-内部编审稿.json',JSON.stringify(pack,null,2))
      find('s59import').onclick=()=>find('s59file').click()
      find('s59file').onchange=async e=>{
        const f=e.target.files[0]
        if(!f)return
        try {
          if(f.size>1000000)throw Error('编审稿请控制在 1 MB 内。')
          const p=imported(JSON.parse(await f.text()))
          if(canLeave())switchTo(p,true)
        }catch(err){note('请检查编审稿。'+err.message)}
      }
      find('s59save').onclick=()=>save(false)
      find('s59out').onclick=()=>save(true)
    }
    function switchTo(p,d){
      pack=p;i=j=0;dirty=d;draw();dlg.scrollTop=0
    }
    function reset(x){
      if(x.review)(x.audit??=[]).push(stamp()+' · 撤回原核对')
      x.review='';x.rights=false;x.exportable=false;x.exported=0;x.published=false
    }
    dlg.oninput=e=>{
      const {area,k}=e.target.dataset
      if(!area||!k)return
      const g=pack.groups[i],x=g.items[j],obj={p:pack,g,x}[area]
      if(!obj)return
      const v=e.target.type==='checkbox'?e.target.checked:e.target.value
      if(k==='review'){
        obj.review=v?stamp():''
        ;(x.audit??=[]).push(stamp()+' · '+(x.reviewer||'未署名')+(v?' 试做核对':' 取消核对'))
      }else{
        if(area==='p')pack.groups.forEach(a=>a.items.forEach(reset))
        if(area==='g')g.items.forEach(reset)
        if(area==='x'&&!['rights','exportable','feedback','published'].includes(k))reset(x)
        if(['rights','exportable'].includes(k)&&!v)reset(x)
        if(k==='published')(x.audit??=[]).push(stamp()+' · v'+x.exported+(v?' 已发布':' 取消发布标记'))
        obj[k]=v
      }
      dlg.querySelectorAll('input[type=checkbox][data-k]').forEach(b=>b.checked=!!x[b.dataset.k])
      dirty=true;note('');buffered=false;status()
      clearTimeout(lastWrite);lastWrite=setTimeout(cache,200)
    }
    async function save(publish){
      if(busy)return
      busy=true;dlg.inert=true
      try{
        if(!allowed()||learner!==learner47)throw Error('档案已变更，请重新打开。')
        const p=structuredClone(pack)
        const out=publish?publicPack(p):null
        if(out&&!confirm('已核对专题、知识点、错因、题目及渠道均可公开？将下载免费练习包，不会自动上传。'))return
        if((await load())[p.id]?.revision!==store[p.id]?.revision)throw Error('其他窗口已更新，请先下载编审稿，再重新打开。')
        p.updated=stamp();p.revision++
        if(out){
          p.version=out.version
          for(const {x} of ordered(p)){
            x.exported=p.version;x.published=false
            ;(x.audit??=[]).push(p.updated+' · 导出 v'+p.version+' · '+p.channel)
          }
        }
        if(!allowed()||learner!==learner47)throw Error('请重新核对当前档案。')
        await api('progress',{[key]:{[p.id]:p}})
        store[p.id]=p
        pack=structuredClone(p);dirty=false;forget();draw()
        if(out)download(p.id+'-v'+p.version+'.json',JSON.stringify(out,null,2))
        note(out?'已生成 v'+p.version+'，请在本机核对文件。':'已保存到当前档案。')
      }catch(err){note(err.message)}
      finally{busy=false;dlg.inert=false}
    }
    draw();dlg.showModal()
  }
  return {open}
})()
