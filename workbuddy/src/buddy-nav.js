(()=>{
'use strict'
const mode=document.currentScript.dataset.mode
const el=(tag,host,title,cls)=>{
  const e=document.createElement(tag)
  if(title)e.textContent=title
  if(cls)e.className=cls
  if(host)host.append(e)
  return e
}
// Compatibility for a still-connected 1.2.0 service. New services keep the native footer intact.
const foot=document.querySelector('#rail13 .foot13')
if(foot&&mode!=='本机版'&&foot.textContent.includes(mode)){
  foot.replaceChildren(el('span'),document.createTextNode('七年级　·　本机版'))
}
const modal=el('dialog',document.body)
modal.id='wbPortal'
modal.setAttribute('aria-labelledby','wbTitle')
const head=el('div',modal,'','wbFlex')
el('h2',head,'WorkBuddy').id='wbTitle'
const close=el('button',head,'×','wbClose')
close.type='button';close.setAttribute('aria-label','关闭');close.onclick=()=>modal.close()
const info=el('p',modal,'读取中…','wbMeta')
const box=el('div',modal,'','wbClients')
el('p',modal,'只授权可信电脑。保持本页打开，授权最长 8 小时。可以关闭此窗口，继续在工作台学习。','wbHint')
const enter=el('button',modal,'打开 WorkBuddy 工具','wbOn')
enter.type='button'
enter.onclick=()=>{modal.close();openPath13('wb')}
const extra=el('details',modal)
el('summary',extra,'高级设置 · MCP 客户端')
const config=el('textarea',extra);config.readOnly=true;config.rows=6;config.setAttribute('aria-label','MCP 客户端配置')
const tab=crypto.randomUUID()
const headers={'X-Tutor':'local','Content-Type':'application/json'}
async function post(url,data,keepalive=false){
  const res=await fetch(url,{method:'POST',headers:{...headers,'X-Learner':typeof learner47==='string'&&learner47||'main'},body:JSON.stringify(data),keepalive})
  if(!res.ok)throw Error('家教服务暂时不可用')
  return res.json()
}
// Support a running copy of the eight-subject edition that predates mixed papers.
// Retain the original objects and their indexes and never create an extra DB record.
async function includeMixed(){
  if(mode==='本机版'||typeof all==='undefined'||typeof remember==='undefined')return false
  const missing=Object.keys(remember).filter(k=>remember[k]?.subject==='综合'&&
    (remember[k].grade||'七年级')==='七年级'&&!all.some(o=>o.id===k))
  if(!missing.length)return false
  const data=await api('state')
  let changed=false
  for(const o of data.books){
    if(!missing.includes(o.id)||all.some(x=>x.id===o.id))continue
    o.name=remember[o.id]?.name||o.name
    o.items.forEach(x=>decorate(x,o))
    const newer=new Set(data.books.slice(0,data.books.indexOf(o)).map(x=>x.id))
    const index=all.findIndex(x=>!x.built&&!newer.has(x.id))
    all.splice(index<0?all.length:index,0,o);changed=true
  }
  if(changed)tidy()
  return changed
}
async function refreshBookList(){
  await sync()
  await includeMixed()
}
function mixedMenu(){
  if(typeof all==='undefined'||!Array.isArray(all)||typeof subjectOf!=='function')return
  const count=all.filter(o=>subjectOf(o)==='综合').length
  if(!count)return
  const picker=document.querySelector('#root #searchDesk14')?.parentElement.querySelector('select')
  if(picker&&!Array.from(picker.options).some(o=>o.value==='综合'))picker.add(new Option('综合','综合'))
}
const send=(action,data={},keepalive=false)=>post('/extras/agent',{tab,action,...data},keepalive)
extra.ontoggle=async()=>{if(extra.open)try{config.value=(await send('config')).config}catch{config.placeholder='请重开工作台'}}
let connected=false,polling=false,previous='',dirty=false,student=false
function update(items){
  connected=items.some(i=>i.here)
  const connect=document.getElementById('wbConnect')
  if(connect)connect.textContent=connected?'连接管理':'连接助手'
  const hash=JSON.stringify(items)
  if(previous===hash)return
  previous=hash;box.replaceChildren()
  for(const i of [...items].sort((a,b)=>+b.local-+a.local)){
    const line=el('div',box,'','wbFlex')
    const title=el('div',line)
    el('b',title,i.name)
    el('small',title,i.here?'本页已连接':i.active?'其他页面已连接':i.local?'供 WorkBuddy 专家调用':'MCP · '+i.id.slice(-6))
    const b=el('button',line,i.active?'断开连接':i.local?'授权本页':'授权客户端',i.active?'wbOff':'wbOn')
    b.type='button'
    b.onclick=async()=>{
      if(!i.active&&!confirm((i.local?'本机技能授权对当前 Windows 账户下可调用家教工具的程序生效。':'仅授权自己发起的可信 MCP 客户端。')+'允许读取题目、答案、学情、计划和资料标题，写入批改、复测、讲解、试卷、计划与记忆卡，并控制展示？内容可能发送给云端模型。'))return
      b.disabled=true
      try{update((await send(i.active?'drop':'accept',{id:i.id})).items);await poll()}
      catch{b.disabled=false;info.textContent='连接失败，请刷新后重试'}
    }
  }
}
function protectedPage(){
  const frame=document.getElementById('wbFrame')
  if(frame&&(frame.dataset.editing||frame.contentDocument?.activeElement?.matches('input,textarea,select,[contenteditable=true]')))return true
  return document.activeElement?.matches('input,textarea,select,[contenteditable=true]')||document.querySelector('dialog[open]:not(#wbPortal)')||
    typeof loading!=='undefined'&&loading||typeof view!=='undefined'&&['shelf','edit','essay11'].includes(view)
}
async function show(cmd){
  if(protectedPage()||student)return {error:'正在学习或输入内容，请稍后重试'}
  if(modal.open)modal.close()
  await refreshBookList()
  if(protectedPage()||student24.active())return {error:'正在学习或输入内容，请稍后重试'}
  const a=cmd.args
  if(cmd.name==='show_page'){
    const id=a.page==='all'?'today':a.page
    if(!paths13.has(id))return {error:'当前版本没有这个栏目'}
    openPath13(id);return {ok:true}
  }
  if(cmd.name!=='show_question')return {error:'不支持的操作'}
  const o=all.find(x=>x.id===a.paper)
  if(o?.lazy47&&typeof fillBook47==='function')await fillBook47(o)
  const q=o?.items.find(x=>x.n===a.number)
  if(!q)return {error:'找不到题目'}
  if(typeof agent23.handle==='function'&&(o.built||q.ai)){
    const r=agent23.handle(cmd)
    return r?.error?r:{ok:true}
  }
  if(a.panel==='explain'&&!q.ai)return {error:'尚未备课，请先保存讲解'}
  if(!q.ai&&!o.built)return {error:'这道题还没备好课，可用 read_question 先读题或在试卷中查看原页'}
  if(!Object.getOwnPropertyDescriptor(agent23,'preview')?.writable)return {error:'请从应用中心打开原题。'}
  agent23.preview=true
  try{
    openPath13('tonight');book=o;activeSubject=subjectOf(o);context14='tonight'
    if(!evening.enter(o,q.n,a.panel))return {error:'未找到讲解'}
    return {ok:true}
  }finally{agent23.preview=false}
}
async function describe(){
  try{
    const v=await post('/api/coach',{name:'study_summary',args:{}})
    info.textContent=mode+'　'+v.papers+' 份试卷　'+v.questions+' 道题　'+v.wrong+' 道待复习'
  }catch{info.textContent='暂时无法读取学习记录'}
}
async function poll(){
  if(polling||student||(!modal.open&&!connected))return
  polling=true
  try{
    const result=await send('poll')
    update(result.items)
    if(result.dirty)dirty=true
    const cmd=result.command
    if(cmd){
      let answer
      try{answer=await show(cmd)}catch{answer={error:'工作台暂时无法展示这道题'}}
      await send('reply',{id:cmd.id,request:cmd.request,result:answer})
    }else if(dirty&&!protectedPage()&&['#subjects','#dashboard','#today','#errors',''].includes(location.hash)){
      dirty=false;await refreshBookList();openPath13(location.hash.slice(1)||'dashboard',false)
      if(modal.open)describe()
    }
  }catch{previous='';box.textContent='服务暂时离线，请重新打开桌面的 家有同桌。'}
  finally{polling=false}
}
function open(){
  if(student24.active())return
  if(!modal.open)modal.showModal()
  describe();poll()
}
// The workbench owns the rail, header, search, back stack and lesson navigation.
const views={
  home:'今天',photo:'拍题批改',worksheet:'整卷批改与组卷',papers:'练习卷',
  review:'错题复习',curriculum:'学科自学',cards:'记忆卡',plan:'学习计划',
  library:'资料检索',report:'家长报告'
}
const route=k=>'wb-'+k
const group=paths13.get('apps').g
const registration=['wb','WorkBuddy','wbPanel',()=>renderPanel('home'),'拍题批改 练习卷 学习计划 家长报告 微信']
areas13[group][3].push(registration)
paths13.set('wb',{g:group,entry:registration})
pages13.set('wbPanel','wb')
for(const [key,title] of Object.entries(views)){
  paths13.set(route(key),{g:group,entry:[route(key),title,'wbPanel',()=>renderPanel(key)]})
}
let monitor
function highlight(key){
  const tabs=document.getElementById('wbTabs')
  if(!tabs||!Object.hasOwn(views,key))return
  const prev=tabs.querySelector('button[aria-current="page"]')
  const active=tabs.querySelector('[data-wb="'+key+'"]')
  prev?.removeAttribute('aria-current')
  active.setAttribute('aria-current','page')
  tabs.scrollLeft=Math.max(0,active.offsetLeft-tabs.clientWidth/2+active.offsetWidth/2)
  document.title='家有同桌 · '+views[key]
}
function renderPanel(key){
  if(student24.active())return openPath13('apps')
  const panel=document.createElement('section')
  panel.className='new11'
  panel.id='lesson11'
  const head=el('div',panel,'','tools11')
  el('h1',head,'WorkBuddy')
  const currentGrade=typeof profileGrade45==='function'?profileGrade45():'七年级'
  const child=typeof familyState47==='object'&&familyState47?.children.find(c=>c.id===familyState47.active)
  const who=el('span',head,[child?.name,currentGrade].filter(Boolean).join(' · '),'wbMeta')
  who.id='wbLearner'
  const connect=el('button',head,connected?'连接管理':'连接助手')
  connect.type='button';connect.id='wbConnect';connect.onclick=open
  const tabs=el('div',panel)
  tabs.id='wbTabs'
  tabs.setAttribute('role','navigation')
  tabs.setAttribute('aria-label','WorkBuddy 工具')
  for(const [id,title] of Object.entries(views)){
    const b=el('button',tabs,title);b.type='button';b.dataset.wb=id
    b.onclick=()=>{if(!b.hasAttribute('aria-current'))openPath13(route(id))}
  }
  const frame=el('iframe',panel)
  frame.id='wbFrame'
  frame.dataset.grade=currentGrade
  frame.dataset.learner=typeof learner47==='string'&&learner47||'main'
  frame.title='WorkBuddy · '+views[key]
  frame.src=key==='worksheet'?'/worksheet':key==='curriculum'?'/curriculum':'/assistant#'+key
  frame.onload=()=>{
    monitor?.disconnect()
    const doc=frame.contentDocument
    if(!doc?.body)return
    doc.addEventListener('input',()=>{frame.dataset.editing='yes'})
    const measure=()=>{
      if(!frame.isConnected){monitor?.disconnect();return}
      const h=Math.ceil(doc.body.getBoundingClientRect().height)+4
      if(h>0&&frame.style.height!==h+'px')frame.style.height=h+'px'
    }
    monitor=new ResizeObserver(measure)
    monitor.observe(doc.body)
    measure()
  }
  screen('wbPanel','')
  document.getElementById('root').append(panel)
  highlight(key)
  scrollTo(0,0)
}
// Child documents keep their controls and print styles, but navigation stays in this tab.
window.addEventListener('message',event=>{
  const frame=document.getElementById('wbFrame')
  if(!frame||event.origin!==location.origin||event.source!==frame.contentWindow)return
  const d=event.data
  if(d?.wbSaved){delete frame.dataset.editing;dirty=true;refreshBookList().catch(()=>{});return}
  if(!Object.hasOwn(views,d?.wbTab))return
  if(d.wbTab==='worksheet'||d.wbTab==='curriculum')return
  highlight(d.wbTab)
  const key=route(d.wbTab)
  if(location.hash!=='#'+key&&!(location.hash==='#wb'&&key==='wb-home')){
    history.replaceState(history.state,'','#'+key)
  }
})
function contextualActions(){
  const log=document.querySelector('#root .updateLog')
  if(log&&typeof learner47!=='undefined'&&!log.querySelector('[data-wb-sync]')){
    const section=document.createElement('section')
    section.dataset.wbSync='46'
    section.innerHTML='<h2><time datetime="2026-12-17">2026年12月17日</time><small>WorkBuddy · 家庭档案</small></h2><ul><li><div><h3>两个入口，接着上次学</h3><p>家庭版和 W 版共用教材、成绩与手机收件箱。打开专家工具时自动带入孩子和年级，错题、记忆卡、自学进度与计划分别保存。切换孩子后，请为当前孩子重新连接专家。</p></div></li></ul>'
    const stamp=section.querySelector('time').dateTime
    const older=Array.from(log.children).find(row=>(row.querySelector('time')?.dateTime||'')<stamp)
    section.querySelector('small').textContent='WorkBuddy 1.3.9 · 家庭档案'
    log.insertBefore(section,older||null)
  }
  const s=typeof student24!=='undefined'&&student24.active()
  const t=document.querySelector('#sub11 [data-page="wb"]')
  if(t&&t.hidden!==s)t.hidden=s
  if(!document.getElementById('wbFrame')){monitor?.disconnect();monitor=null}
  // On small screens the last subtab can be outside the scrollable strip.
  const appsHead=document.querySelector('#root #lesson11 .tools11')
  if(!document.querySelector('#sub11 #jump64')&&typeof view!=='undefined'&&view==='appCenter'&&!s&&appsHead&&!document.getElementById('wbQuick')){
    const btn=el('button',appsHead,'WorkBuddy');btn.id='wbQuick';btn.type='button';btn.dataset.wbEntry='1'
    btn.onclick=()=>openPath13('wb')
  }
  const agent=document.getElementById('agents23')||document.getElementById('connectModel')
  if(agent&&!s&&!document.getElementById('wbPairHere')){
    const host=document.querySelector('#root .tools11')||document.querySelector('#root h1')
    if(host){
      const button=el('button',host,'连接 WorkBuddy')
      button.type='button';button.id='wbPairHere';button.onclick=open
    }
  }
  if(s&&document.getElementById('wbFrame'))openPath13('apps')
}


function leave(){if(connected){send('leave',{},true).catch(()=>{});update([])}}
window.addEventListener('pagehide',leave)
// Re-read changes made from the other edition when returning to a list, never interrupt editing.
let refreshing=false
window.addEventListener('focus',async()=>{
  if(refreshing||protectedPage()||student||!['#subjects','#today','#errors','#dashboard',''].includes(location.hash)||typeof sync!=='function')return
  refreshing=true
  try{
    await refreshBookList()
    if(!protectedPage()&&['#subjects','#today','#errors','#dashboard',''].includes(location.hash))openPath13(location.hash.slice(1)||'dashboard',false)
    if(modal.open)describe()
  }catch{}finally{refreshing=false}
})
// Use the same temporary inbox as family imports. Keep photos until the
// parent chooses to discard them, so an OCR failure cannot lose the source.
if(typeof hub47!=='undefined'&&typeof hub47.phone==='function')window.openPhoneWB=()=>hub47.phone()
function phoneInboxWB(){
  const inbox=document.querySelector('dialog[open] #inbox53')
  if(!inbox)return
  const frame=document.getElementById('wbFrame')
  const target=frame?.contentDocument?.getElementById('wbPhoto')
  if(!target||frame.dataset.learner!==learner47)return
  for(const img of inbox.querySelectorAll('img')){
    const row=img.nextElementSibling
    if(!row||row.querySelector('[data-to-wb]'))continue
    const button=el('button',row,'送到拍题批改','green')
    button.dataset.toWb='1'
    row.prepend(button)
    button.onclick=async()=>{
      button.disabled=true
      try{
        const photo=await (await fetch(img.src)).blob()
        if(!target.isConnected||!frame.isConnected||frame.dataset.learner!==learner47)throw Error('请重新打开拍题批改。')
        if(await target.receive(new File([photo],'手机拍题.jpg',{type:photo.type})))inbox.closest('dialog').close()
      }catch(e){tip(e.message)}finally{button.disabled=false}
    }
  }
}
function tick(){
  student=typeof student24!=='undefined'&&student24.active()
  if(student){modal.close();leave()}
  contextualActions()
  phoneInboxWB()
  poll()
}
tick();setInterval(tick,1200)
async function readyMixed(){
  if(!document.getElementById('nav')?.children.length){
    if(Date.now()-loaded<20000)setTimeout(readyMixed,100)
    return
  }
  try{
    if(await includeMixed()&&!protectedPage()&&['#today','#errors','#dashboard','#subjects','#papers34',''].includes(location.hash))
      openPath13(location.hash.slice(1)||'dashboard',false)
    mixedMenu()
  }catch{}
}
const loaded=Date.now()
const surface=document.getElementById('root')
if(surface)new MutationObserver(()=>{mixedMenu();contextualActions()}).observe(surface,{childList:true})
readyMixed()
window.addEventListener('resize',tick)
if(new URLSearchParams(location.search).has('connect')){
  history.replaceState(history.state,'',location.pathname+location.hash)
  window.addEventListener('load',()=>setTimeout(open,500),{once:true})
}
})()
