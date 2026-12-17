// Same UI for the Windows workbench, local family library, W edition and offline sample.
;(() => {
  'use strict'
  if (window.familyMath7 || !window.MathTrail7) return
  const {nodes,chapters,match,correct,status,plan,day}=MathTrail7
  const allNodes=[...nodes.values()]
  const key='d9f9c3d0c6f9dd038bcc597efe37fa2aaf667f2ce738bce762f742b2be066772'
  const offline=document.documentElement.hasAttribute('data-trail-sample')
  const esc=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const styles=`
  :host{all:initial;color:#152742;display:block;font:15px/1.55 "Microsoft YaHei",system-ui,sans-serif;--ink:#152742;--accent:#225de4;--rule:#dce5e6;--dim:#506479;--gold:#ae5217}
  *{box-sizing:border-box}dialog{padding:0;border:0;background:#fff;color:inherit;font:inherit;width:min(1176px,96vw);max-width:100vw;height:min(875px,94dvh);max-height:100dvh;border-radius:16px;box-shadow:0 18px 80px #10294233;overflow:hidden;overscroll-behavior:contain}
  dialog::backdrop{background:rgba(13,31,44,.45)}dialog[open]{display:flex;flex-direction:column}dialog.sample{width:100vw;height:100dvh;border-radius:0}
  button,input,select{font:inherit;color:inherit;background:white;border:1px solid #cad7da;border-radius:7px;padding:8px 13px;min-height:40px;max-width:100%}
  button{cursor:pointer;font-weight:600;line-height:1.4}button:hover{background:#f3f6fc;border-color:var(--accent)}
  :focus-visible{outline:3px solid #c67928;outline-offset:2px}button:disabled{opacity:.65;cursor:default}
  .primary,.primary:hover{background:var(--accent);color:white;border-color:var(--accent)}
  .plain{border:0;background:none;color:var(--accent);padding:6px 4px}.tags,.actions,header,.summary,.item,.title,.breadcrumb,.tools{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .tools{margin:16px 0 12px}.tools select,.tools input{min-width:0;flex:1}.tools select{max-width:220px}
  header{border-bottom:1px solid var(--rule);padding:13px 25px;gap:20px;flex:none}header strong{font-size:19px;letter-spacing:.02em}
  header small{margin-left:auto;max-width:265px}header b{display:inline-flex;align-items:center;gap:9px}
  header svg{width:29px;height:29px;color:var(--accent)}.close{font-size:23px;color:var(--ink);line-height:1;width:40px;padding:0;border:0}
  nav{display:flex;gap:18px}nav button{background:transparent;border:0;border-radius:0;padding:8px 2px;color:var(--dim);border-bottom:3px solid transparent}
  nav button.on{border-color:var(--accent);color:var(--accent)}
  main:focus{outline:none}main{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:22px 28px 32px;scrollbar-gutter:stable}
  .desk{display:grid;grid-template-columns:255px minmax(0,1fr);gap:28px;min-height:100%}
  aside{min-width:0;border-right:1px solid var(--rule);padding-right:18px}
  .list{margin:12px 0 0;max-height:calc(min(94dvh,875px) - 247px);overflow:auto;padding-right:6px}
  .list button{display:flex;align-items:center;gap:7px;text-align:left;width:100%;font-weight:400;border:0;padding:8px;font-size:14px}
  .list .sel{color:var(--accent);background:#eaf1ff;font-weight:700}.list label,.sec{display:block;color:var(--dim);font-size:12px;font-weight:600;margin:14px 0 4px}
  .list label:first-child{margin-top:0}aside input,aside select{width:100%;margin-bottom:7px}aside>strong{display:block;margin:0 0 10px}
  h1,h2,h3,p{margin:0;overflow-wrap:anywhere}h1{font-size:26px;letter-spacing:.005em;line-height:1.36}h2{font-size:19px}h3{font-size:16px}
  small,.muted{color:var(--dim);font-size:13px;line-height:1.6;overflow-wrap:anywhere}
  .summary{justify-content:space-between;padding:0 0 15px;border-bottom:1px solid var(--rule)}
  .summary>div{min-width:0}.actions{gap:8px}.push{margin-left:auto}.source{border-left:3px solid #ce8c43;padding:4px 0 4px 12px;margin:15px 0}
  .source p{font-size:16px;font-weight:600;margin:4px 0;white-space:pre-wrap;max-height:100px;overflow:auto}
  .section{padding:18px 0 0}.section>h2{margin-bottom:8px}.section p{margin:6px 0 10px}.desk>div{min-width:0}
  .graph{position:relative;margin:17px 0}.graph strong{font-size:13px;font-weight:500;color:var(--dim);display:block;margin-bottom:9px}
  .level{display:flex;gap:10px;justify-content:center}.level:has(button:only-child){max-width:250px;margin:auto}.node{display:flex;flex:1 1 0;flex-direction:column;align-items:center;justify-content:center;padding:10px 5px;gap:3px;min-height:65px;text-align:center;min-width:0;font-size:16px}
  .middle{margin:auto;max-width:340px;width:76%;min-height:75px;background:#123c46;color:white;border:0;border-radius:9px}
  .middle b{font-size:21px;line-height:1.34}.middle small{color:#e4f3ef}.branches{display:block;width:100%;height:29px}
  .branches path{stroke:#7c9a9d;stroke-width:1.6;fill:none;vector-effect:non-scaling-stroke}
  .legend{color:var(--dim);font-size:12px;margin:9px 0;text-align:center}.dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px;vertical-align:1px;background:#abbac5;flex-shrink:0}
  .list .dot{margin-right:1px}.help{color:var(--gold)}.help .dot,.dot.help{background:#d67522}
  .ok{color:#08775e}.ok .dot,.dot.ok{background:#17866c}
  .guide{background:#f4f7f8;padding:16px 20px;margin-top:16px;border-left:3px solid var(--accent)}.guide p{margin:4px 0}
  .note{font-size:14px;color:var(--dim);margin-top:11px}.item{border-bottom:1px solid var(--rule);padding:14px 0;gap:13px}.item>div{min-width:0;flex:1;overflow-wrap:anywhere}
  .item p{margin-top:3px}.item b{overflow-wrap:anywhere}.item button{flex-shrink:0}.item time{font-size:13px;color:var(--dim)}
  .path{font-size:16px;line-height:1.75;color:#234354;display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin-top:6px}
  .path button{font-size:14px;padding:5px 9px;min-height:32px}.path span{color:#789090}
  .paper{max-width:790px;margin:12px auto}.paper h1{font-size:30px;margin:32px 0 24px;line-height:1.55}.paper .question{margin:15px 0}
  .options{display:grid;gap:10px;max-width:540px;margin:12px 0 20px}.options button{font-size:19px;font-weight:500;min-height:52px;text-align:left;padding:11px 18px}
  .options button.selected{box-shadow:inset 0 0 0 2px var(--accent);background:#eef4ff}
  form input{width:220px;text-align:center;font-size:23px;min-height:52px}.keyboard{display:flex;gap:8px}
  .paper .actions{margin:18px 0 8px}.paper .primary{min-width:125px}.paper .guide{font-size:17px}.paper .guide.help{border-color:#d67522;background:#fffbf2;color:#6e3513}
  .track{height:4px;background:#e6edee;margin:14px 0}.track i{display:block;height:100%;background:var(--accent)}
  .warning{color:#a34216;font-size:14px}.empty{padding:24px 0;color:var(--dim)}.smallonly{display:none}
  .intro{padding:14px 0 2px}.intro>p{margin:6px 0}.stats{font-size:15px;font-weight:500;line-height:1.8}
  .badge{display:inline-block;background:#edf3ff;color:var(--accent);border-radius:4px;font-weight:600;padding:1px 6px;font-size:13px}
  @media(max-width:920px){.desk{grid-template-columns:190px minmax(0,1fr);gap:14px}header{padding:12px 16px;gap:12px}header strong{font-size:17px}nav{gap:10px}nav button{font-size:14px}header small{max-width:150px}
    main{padding:18px 16px 27px}.node{font-size:14px}.middle b{font-size:19px}.list{max-height:calc(94dvh - 278px)}}
  @media(max-width:760px){dialog{border-radius:0;width:100vw;height:100dvh}header{gap:0 8px;padding:5px 12px 0}header svg{width:22px;height:22px}header strong{font-size:16px}
    header small{font-size:11px;max-width:43%;max-height:36px;overflow:auto}header nav{order:3;flex-basis:100%;justify-content:space-around;gap:4px}
    nav button{font-size:14px;min-height:39px}main{padding:12px 14px 24px;scrollbar-gutter:auto}.desk{display:block}
    aside{display:none;padding:0;border:0}aside.open{display:block}aside.open+div{display:none}.smallonly{display:inline-flex;align-items:center}
    .list{max-height:none}.list button{font-size:16px;min-height:45px}.level{gap:5px}.node{font-size:14px;padding:8px 3px;min-height:63px;text-wrap:balance}.node small{font-size:11px}.middle{min-height:66px}.middle b{font-size:19px}
    .graph{margin:13px 0}.branches{height:21px}.guide{margin-top:11px;padding:12px}.summary{padding:0 0 10px;gap:7px}
    h1{font-size:21px}.paper{margin:0}.paper h1{font-size:24px;margin:21px 0 18px}.title{gap:6px}.actions{gap:6px}
    .item{gap:8px}.item time{flex-basis:100%}.item button{font-size:14px;padding:6px 9px}.keyboard input{min-width:0;width:50%}
    .actions button{padding:8px 10px;font-size:14px}.tools input{flex-basis:100%}button{min-height:42px}input,select{font-size:16px}}
  `
  const button=(act,label,cls='',extra='')=>`<button type="button" data-op="${esc(act)}" class="${cls}" ${extra}>${esc(label)}</button>`
  const dateText=t=>new Date(t).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})
  const bookName=n=>n.ch ? `七${n.ch<=4?'上':'下'} · 第${n.ch}章 ${chapters[n.ch]} · ${n.sec}` : '小学基础回看'
  const statusClass=s=>s==='未测'?'':s==='独立答对'||s==='隔天也会'?'ok':'help'
  const icon='<svg viewBox="0 0 30 30" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 7L15 15L24 7M15 15V25"/><g fill="white"><circle cx="6" cy="7" r="4"/><circle cx="24" cy="7" r="4"/><circle cx="15" cy="24" r="4"/></g><circle cx="15" cy="15" r="4" fill="currentColor"/></svg>'
  const sessionData=new Map(),usedHints=new Map()
  const makeSample=()=>[
    {name:'模拟周练',num:1,text:'解方程 2x + 4 = 12。',id:'linear'},
    {name:'模拟周练',num:2,text:'计算 −3 − (−7)。',id:'sub'},
    {name:'模拟周练',num:3,text:'一个角的余角是 38°，这个角是多少度？',id:'complement'}
  ]
  const sourceRow=({o,x,k,a,status:state})=>{
    const text=String(x.text||x.d?.[1]||'').slice(0,450)
    return {name:o.name,num:x.n,book:o.id,text,id:match(text,k),state,reason:a.reasonDesc||a.reason||'',level:a.support29||a.openHint29||0}
  }
  function mistakes(){
    if(offline)return makeSample()
    return errorRows().filter(r=>r.subject==='数学' && !r.a.removed && r.status!=='已订正').map(sourceRow)
  }
  let active=false
  // A map attempt is never an original-paper result. Reconcile by event ID.
  const valid=e=>e&&nodes.has(e.id)&&['solo','miss','help'].includes(e.result)&&Number.isFinite(e.at)&&nodes.get(e.id).forms[e.form]
  const journal=new Map()
  const dateKey=t=>{
    const d=new Date(t)
    return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
  }
  function summary(start=dateKey(Date.now()),end=start){
    if(offline||!guard29.saved()||!learner47)return {total:0,line:''}
    const items=journal.get(learner47)||remember[key]||{}
    let total=0,solo=0,help=0
    for(const e of Object.values(items)){
      if(!valid(e)||dateKey(e.at)<start||dateKey(e.at)>end)continue
      total++
      if(e.result==='solo')solo++
      if(e.result==='help')help++
    }
    return {total,solo,help,line:`数学知识点小测 ${total} 次 · 独立答对 ${solo} 次 · 提示后答对 ${help} 次 · 需再练 ${total-solo-help} 次`}
  }
  function panel(start=dateKey(Date.now()),end=start){
    const {total,line}=summary(start,end)
    return `<div class="mapSummary65" data-start="${esc(start)}" data-end="${esc(end)}" ${total?'':'hidden'}><span>${start===end?'今日':'本期'} · ${esc(line)}</span><button type="button" onclick="familyMath7.log(this.parentElement)">查看小测记录</button></div>`
  }
  function open(row,period){
    if(active)return
    if(!offline){
      if(guard29.blocked)return guard29.crisis()
      if(!learner47)return tip('请等学生档案加载完再打开。')
      if(!guard29.saved()&&!guard29.visitor)return guard29.consent(()=>open(row,period))
    }
    active=true
    mount(row,period).catch(e=>{active=false;if(!offline)tip(e.message);else console.error(e)})
  }
  async function mount(initial,period){
    const kid=offline?'sample':learner47
    const persist=!offline&&guard29.saved()
    if(!usedHints.has(kid))usedHints.set(kid,new Map())
    const hints=usedHints.get(kid)
    const temp=sessionData.get(kid)||{}
    if(!persist)sessionData.set(kid,temp)
    const name=offline?'体验模式':(familyState47?.children?.find(x=>x.id===kid)?.name||'当前学生')
    const host=document.createElement('div')
    host.id='mathTrail7'
    document.body.append(host)
    const root=host.attachShadow({mode:'open'})
    root.innerHTML=`<style>${styles}</style><dialog aria-label="七年级数学知识地图" class="${offline?'sample':''}"><header></header><main tabindex="-1" aria-live="polite"></main></dialog>`
    const $=s=>root.querySelector(s)
    const dlg=$('dialog'), main=$('main')
    const tabs=[['map','知识地图'],['wrong','从错题查'],['plan','先补哪儿'],['log','成长记录']]
    let source=initial||null, goal=initial?.id||'', page='map', focus=goal||'sub', browse=false, query='', chapter='', filter='', wrongFilter='', quiz=null
    let rows=[],bag={},records=[],busy=false,progressError='',extra=false
    const byTopic=new Map()
    // Keep a failed event on this tab only. The same event ID makes a lost response safe to retry.
    const unsent='family:math7:'+kid+':unsent:'
    function rememberEvent(token,event){
      try{
        if(event)sessionStorage.setItem(unsent+token,JSON.stringify(event))
        else sessionStorage.removeItem(unsent+token)
        return true
      }catch{return false}
    }
    async function recover(){
      if(!persist||!alive())return
      let pending
      try{pending=Object.keys(sessionStorage).filter(k=>k.startsWith(unsent))}catch{return}
      for(const k of pending){
        if(!alive())return
        const token=k.slice(unsent.length)
        if(!/^t:[0-9a-f-]{32,36}$/.test(token))continue
        if(bag[token]){rememberEvent(token,null);continue}
        try{
          const event=JSON.parse(sessionStorage.getItem(k))
          if(!nodes.get(event?.id)?.forms[event.form]||!Number.isFinite(event.at)||!['solo','help','miss'].includes(event.result))continue
          if(await api('progress',{[key]:{[token]:event}})!==true)throw Error()
          bag[token]=event
          rememberEvent(token,null)
        }catch{tip('数学地图有未同步记录，连接恢复后再打开即可补存。');return}
      }
    }
    const hist=id=>byTopic.get(id)||[]
    const state=id=>status(hist(id))
    const weak=id=>statusClass(state(id))==='help'
    const due=id=>state(id)==='独立答对' && day(hist(id).at(-1).at)!==day(Date.now())
    const alive=()=>offline|| (learner47===kid&&guard29.saved()===persist&&!guard29.blocked)
    function index(){
      if(persist)journal.set(kid,bag)
      records=Object.values(bag).filter(valid).sort((a,b)=>a.at-b.at)
      byTopic.clear()
      for(const e of records){
        if(!byTopic.has(e.id))byTopic.set(e.id,[])
        hist(e.id).push(e)
      }
    }
    function header(){
      $('header').innerHTML=`<b>${icon}<strong>七年级数学</strong></b><nav>${tabs.map(([t,l])=>button(t,l,page===t?'on':'')).join('')}</nav><small>${esc(name)} · ${offline?'刷新后重置':persist?'本机留档':'仅本次'}</small>${offline?'':button('close','×','close','aria-label="关闭知识地图"')}`
    }
    function bootError(message){
      progressError=message
      header()
      main.innerHTML=`<p class="warning">${esc(message)}</p><p class="note">请回到当前孩子的页面刷新，核对档案后再试。</p>${button('close','返回')}`
    }
    function go(t='map'){
      if(progressError)return bootError(progressError)
      page=t
      header()
      main.innerHTML=({map:mapView,wrong:wrongView,plan:planView,log:logView,quiz:quizView})[page]()
      main.scrollTop=0
      if(page==='map'){
        $('#chapter').value=chapter
        fillList()
        if(!browse&&$('#points .sel'))$('#points').scrollTop=$('#points .sel').offsetTop-$('#points').offsetTop-$('#points').clientHeight/2
      }
      if(page==='wrong')fillWrong()
      if(page==='log')$('#filter').value=filter
      main.focus({preventScroll:true})
    }

    const tag=id=>`<small class="${statusClass(state(id))}"><i class="dot"></i>${state(id)}</small>`
    const pick=(id,cls='node')=>`<button class="${cls}" data-op="pick:${id}" type="button">${esc(nodes.get(id).title)}${tag(id)}</button>`
    const linkrow=ids=>`<div class="path">${ids.map(id=>button('pick:'+id,nodes.get(id).title)).join('<span>→</span>')}</div>`
    function branches(n,up){
      if(!n)return ''
      return `<svg aria-hidden="true" viewBox="0 0 100 30" class="branches" preserveAspectRatio="none"><g transform="${up?'translate(0 30) scale(1 -1)':''}">${Array.from({length:n},(_,i)=>`<path d="M 50 0 C50 17 ${(i+.5)*100/n} 12 ${(i+.5)*100/n} 30"/>`).join('')}</g></svg>`
    }
    function graph(n){
      const next=allNodes.filter(t=>t.pre.includes(n.id))
      const following=next.slice(0,3)
      return `<div class="graph">
        <strong>${n.pre.length?'先查这些基础 · 点知识点可以继续往前找':'起点 · 可以直接做一道小题'}</strong>
        <div class="level">${n.pre.map(id=>pick(id)).join('')}</div>
        ${branches(n.pre.length,true)}
        <div class="node middle"><b>${n.title}</b>${tag(n.id)}</div>
        ${branches(following.length,false)}
        <div class="level">${following.map(p=>pick(p.id)).join('')}</div>
        ${following.length?`<div class="legend">往下学会用到${next.length>3?button('extra',extra?'收起':'另有 '+(next.length-3)+' 项','plain'):''}</div>`:''}
        ${extra?linkrow(next.slice(3).map(p=>p.id)):''}
        </div>`
    }
    function fillList(){
      let chapterNow=-1
      const hits=allNodes.filter(n=>(chapter===''||n.ch===Number(chapter))&&(!query||(n.title+n.sec+chapters[n.ch]).includes(query)))
      $('#points').innerHTML=hits.map(n=>{
        const label=chapterNow!==n.ch?`<label>${n.ch?(n.ch<5?'七上':'七下')+' · 第'+n.ch+'章 ':''}${chapters[n.ch]}</label>`:''
        chapterNow=n.ch
        return label+`<button type="button" class="${focus===n.id?'sel':''}" data-op="select:${n.id}"><i class="dot ${statusClass(state(n.id))}"></i>${n.title}</button>`
      }).join('')||'<div class="empty">没找到，换个词或切换到全部章节。</div>'
    }
    function sourceView(){
      if(!source)return ''
      return `<div class="source"><div class="title"><small>${esc(source.name)} · 第 ${esc(source.num)} 题${source.level?' · 用过 S'+esc(source.level)+' 提示':''}</small>${button('unlink','退出这道题','plain push')}</div>
        <p>${esc(source.text||'请对照原卷选择考点。')}</p>
        ${source.reason?`<small>上次记录　${esc(source.reason)}</small><br>`:''}
        <small>${goal?'从「'+nodes.get(goal).title+'」查起，测完再判断哪里卡住了。':'请在目录里选一个考点。换考点不会新增作答。'}</small>
        <div class="actions">${button('change','本次换个考点','plain')}${source.book&&persist&&goal&&!student24.active()?(preferred(source)===goal?button('forget','已记住 · 恢复推荐','plain'):goal!==source.id?button('remember','在此设备记住本题考点','plain'):''):''}${goal&&goal!==focus?button('pick:'+goal,'回到考点','plain'):''}${source.book?button('original','回原题独立测','plain push'):''}</div></div>`
    }
    function mapView(){
      const n=nodes.get(focus), pathway=plan(focus,hist),attempts=hist(focus)
      const s=state(focus)
      const marked=source&&!goal
      const select=`<aside class="${browse?'open':''}">
        <div class="summary"><b>华东师大版 · 2024</b>${button('backmap','返回','smallonly plain')}</div>
        <div style="margin-top:12px"><select id="chapter" aria-label="选择章节"><option value="">上下册全部 · ${nodes.size} 项</option>${chapters.map((t,i)=>`<option value="${i}">${i?(i<5?'七上':'七下')+' '+i+' ':''}${t}</option>`).join('')}</select>
        <input id="search" type="search" placeholder="找知识点，如去括号" aria-label="找知识点" value="${esc(query)}"></div>
        <div class="list" id="points"></div></aside>`
      return `<div class="desk">${select}<div>
        <div class="summary"><div><small>${marked?'华东师大版 · 上下册':bookName(n)}</small><h1>${marked?'这道题考什么？':n.title}</h1></div>
        <div class="actions">${button('browse','选章节','smallonly')}
        ${!marked?(pathway.length>1?button('check','测这一项'):'')+button('start',pathway.length>1?'从基础查起':attempts.length?'换题再测':'测这一项','primary'):''}</div></div>
        ${sourceView()}
        ${marked?'<p class="empty">从目录中选择最接近的一项。不确定时可以先回到原题。</p>':`
        ${graph(n)}
        <div class="guide">
          <div class="title"><b>${weak(focus)?'先补这一处':s==='独立答对'?'换个时间再做一道':s==='隔天也会'?'下次可以试试相关题':'准备怎么查'}</b><small class="push">${attempts.length?'最近一次 '+dateText(attempts.at(-1).at):'还没做过小题'}</small></div>
          ${s==='独立答对'?'<p>这次没有用提示。换一天再独立做对另一道，才会标为“隔天也会”。</p>':''}
          ${s==='隔天也会'?'<p>已经在不同日期独立做对过不同的小题。还可以回到试卷，看整道题能不能做下来。</p>':''}
          ${pathway.length>1?`<div class="note">建议顺序，已经独立答对的基础会跳过</div>${linkrow(pathway)}`:!attempts.length?'<p>自己试一题。卡住了可以要提示，系统会分开记。</p>':''}
          ${attempts.length?button('history','看这一项的记录','plain'):''}
        </div>
        <div class="note">小题只记录这次表现，原卷的错题状态按原题复测结果更新。</div>`}
      </div></div>`
    }
    function wrongView(){
      return `<div class="summary"><div><h1>从一道错题查起</h1><p class="note">${offline?'以下是三道模拟题。':'只列当前学生待复练的数学题。'}匹配的知识点可以改。</p></div>${button('map','浏览知识地图')}</div>
      <div class="tools"><input id="findWrong" type="search" aria-label="筛选错题" placeholder="搜卷名、题干、知识点" value="${esc(wrongFilter)}"></div>
      <div id="wrongList"></div>`
    }
    function fillWrong(){
      const hits=rows.map((row,i)=>({...row,i})).filter(x=>(x.name+x.text+(nodes.get(x.id)?.title||'')).includes(wrongFilter))
      $('#wrongList').innerHTML=hits.slice(0,80).map(x=>`<div class="item"><div><small>${esc(x.name)} · 第 ${esc(x.num)} 题</small>
        <p>${esc(x.text||'图片题，请看原卷')}</p><small>${x.id?'可能相关 · '+nodes.get(x.id).title:'请手选知识点'}</small></div>
        ${button('wrongrow:'+x.i,'查这题')}</div>`).join('')+
        (hits.length>80?'<p class="note">先显示 80 题，可以用卷名缩小范围。</p>':'')+
        (hits.length?'':`<div class="empty">${wrongFilter?'没搜到，请换个关键词。':'这份档案里还没有待复练的数学错题。直接选一个知识点也能测。'}</div>${button('map','去选知识点','primary')}`)
    }
    function planView(){
      const needs=allNodes.filter(n=>weak(n.id)).sort((a,b)=>hist(b.id).at(-1).at-hist(a.id).at(-1).at)
      const reviews=allNodes.filter(n=>due(n.id))
      const pending=allNodes.filter(n=>!due(n.id)&&state(n.id)==='独立答对')
      const next=needs[0]||reviews[0]||nodes.get(rows.find(r=>r.id)?.id)
      const path=next?plan(next.id,hist):[]
      function group(title,list,op){
        if(!list.length)return ''
        return `<section class="section"><h2>${title} · ${list.length}</h2>${list.map(n=>`<div class="item"><div><b>${n.title}</b>　${tag(n.id)}<br><small>${bookName(n)} · ${dateText(hist(n.id).at(-1).at)}</small></div>
          ${button('pick:'+n.id,'看关系','plain')}${button(op+':'+n.id,op==='path'?'查基础':'再测')}</div>`).join('')}</section>`
      }
      return `<h1>先补哪儿</h1><div class="guide">${next?`<b>${needs.length?'先看最近卡住的地方':reviews.length?'今天可以换一道再测':'从待复练的错题查起'}</b>
        ${linkrow(path)}<div class="actions" style="margin-top:12px">${button('path:'+next.id,'开始这组小题','primary')}</div>`:
        `<p>${pending.length?'今天独立答对的点，明天可以再试。':'还没有发现需要回看的地方。'}</p>${button('map','选一个知识点测测','primary')}`}</div>
        ${group('需要再练或用过提示',needs,'path')}
        ${group('到日子了，换一道再做',reviews,'again')}
        ${group('今天已独立答对',pending,'again')}
        ${rows.length?`<div class="section">${button('wrong','待复练的数学错题 · '+rows.length+' 道','plain')}</div>`:''}`
    }
    function logView(){
      const counts=['需要再练','提示后答对','独立答对','隔天也会'].map(x=>allNodes.filter(n=>state(n.id)===x).length)
      const recent=records.filter(e=>(!filter||e.id===filter)&&(!period||dateKey(e.at)>=period.start&&dateKey(e.at)<=period.end)).reverse()
      return `<h1>成长记录</h1>
        ${period?`<p>${esc(period.start)} 至 ${esc(period.end)} · ${esc(summary(period.start,period.end).line)} ${button('allDates','全部日期','plain')}</p>`:''}
        <div class="intro"><p class="stats">累计已测 ${byTopic.size} 项　需要再练 ${counts[0]}　提示后答对 ${counts[1]}　独立答对 ${counts[2]}　隔天也会 ${counts[3]}</p>
        <small>按每个知识点最近一次表现统计。连续独立做对，且跨日期、题目不同，才标为“隔天也会”。</small></div>
        <div class="tools"><select id="filter" aria-label="按知识点查看记录"><option value="">全部知识点</option>${allNodes.filter(n=>hist(n.id).length||n.id===filter).map(n=>`<option value="${n.id}">${n.title}</option>`).join('')}</select><small>${recent.length} 次作答</small></div>
        ${recent.slice(0,limit).map(e=>{const n=nodes.get(e.id),lab=e.result==='solo'?'独立答对':e.result==='help'?'提示后答对':'需要再练'
          return `<div class="item"><time>${dateText(e.at)}</time><div><b>${n.title}</b>　<span class="${statusClass(lab)}">${lab}</span><p>${esc(n.forms[e.form].text)}</p>
          <small>作答　${esc(e.input)}${e.hint?' · 看过提示':''}${e.from&&nodes.has(e.from)&&e.from!==e.id?' · 来自 '+nodes.get(e.from).title:''}</small></div>${button('again:'+e.id,'再测')}</div>`
        }).join('')||'<p class="empty">完成第一道小题后，这里就能看见记录。</p>'}
        ${recent.length>limit?button('more','再看 40 条'):''}`
    }

    let limit=40
    function begin(id,route=false){
      focus=id
      const ids=route?plan(id,hist):[id]
      next(id,ids,0)
    }
    function next(target,ids,index){
      const id=ids[index],n=nodes.get(id),past=hist(id)
      const form=MathTrail7.nextForm(id,past.at(-1)?.form,hints.get(id),id===goal?source?.text:'')
      const q=n.forms[form],choices=q.choices?.slice()
      if(choices)for(let i=choices.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1))
        ;[choices[j],choices[i]]=[choices[i],choices[j]]
      }
      quiz={id,target,ids,index,form,q,choices,hint:false,input:'',event:null,error:'',retry:false}
      go('quiz')
    }
    function recoveryNote(x){
      if(!x.buffered)return '未能暂存，刷新或关闭页面会丢失这次作答。请先记下答案。'
      return (x.conflict?'刷新后切回原孩子，再打开数学知识地图补存。':'已在本标签页暂存。联网后自动重试，也可手动重试。')+'补存前关闭标签页可能丢失本次作答。'
    }
    function quizView(){
      const {id,target,ids,index,q,choices,input,hint,event,error,retry}=quiz
      const n=nodes.get(id)
      let feedback=''
      if(event&&!retry){
        const fail=event.result==='miss',assisted=event.result==='help'
        const recap=fail?'还差一步':assisted?'在提示下做对了':state(id)==='隔天也会'?'隔天换题，也独立做对了':'这次独立做对了'
        const remain=plan(id,hist).slice(0,-1).filter(p=>!ids.slice(0,index).includes(p))
        const complete=index===ids.length-1
        feedback=`<div class="guide ${fail||assisted?'help':''}">
          <h2>${recap}</h2><p>你的答案　${esc(input)}</p>
          ${fail&&!offline&&window.openCoach60?button('tutor60','一步步找错因','plain'):'<p>'+esc(q.why)+'</p>'}
          <small>${persist?'已记入本机的成长记录':'本次记录只在当前页面保留'} · ${hint?'用过提示':'未用提示'}</small>
        </div>
        ${(fail||assisted)?`<div class="section"><b>${fail&&remain.length?'先练基础，再回到「'+n.title+'」':'再试一次「'+n.title+'」'}</b>
          <p>${fail&&remain.length?(/移项/.test(n.title)?'移项变号的依据是等式两边做相同的加减。':'这一步要用到「'+nodes.get(remain[0]).title+'」。')+'练完基础，按「下一项」回到这类题。':'合上讲解，换一道独立试试。'}</p></div>`:
          complete?`<p class="note">${source?.book&&target===goal?'现在可以回原题独立做。这里的小题不会替原卷打勾。':'可以换一天再来，看看离开提示还能不能做对。'}</p>`:''}
        <div class="actions">
        ${fail&&remain.length?button('repair','先练「'+nodes.get(remain[0]).title+'」','primary'):''}
        ${fail||assisted||complete?button('retry','换一道独立做',fail&&remain.length?'':complete&&source?.book?'':'primary'):''}
        ${!complete?button('continue','下一项 · '+nodes.get(ids[index+1]).title,fail||assisted?'':'primary'):''}
        ${complete&&source?.book&&target===goal?button('original','回原题独立测',fail||assisted?'':'primary'):''}
        ${complete?button('plan','看复习安排'):''}</div>`
      }else{
        feedback=`<form id="question" autocomplete="off">
          ${choices?`<div class="options">${choices.map((v,i)=>button('choice:'+i,v,input===v?'selected':'','aria-pressed="'+(input===v)+'"')).join('')}</div>`:
            `<div class="keyboard"><input id="number" aria-label="你的答案" type="text" maxlength="24" inputmode="decimal" value="${esc(input)}" placeholder="填一个数">${button('sign','±','','aria-label="切换正负"')}${button('frac','/','','aria-label="输入分数线"')}</div>
            <p class="note">只填数，分数可写成 1/2。</p>`}
          ${hint?`<div class="guide"><b>给一点提示</b><p>${esc(n.tip)}</p><small>这次答对会记为“提示后答对”。</small></div>`:''}
          <div class="actions">${quiz.conflict?button('refresh','刷新档案','primary'):`<button type="submit" class="primary">${retry?'重试保存':'核对答案'}</button>`}
            ${!hint&&!retry?button('hint','给点提示'):''}</div>
          <p role="alert" class="warning">${esc(error)}</p>
          ${retry?'<p>'+recoveryNote(quiz)+'</p>':''}
        </form>`
      }
      return `<section class="paper">
        <div class="summary"><div><small>${bookName(n)}</small><h2>${n.title}</h2></div>${button('map','返回地图','plain')}</div>
        <div class="track"><i style="display:block;width:${100*(index+1)/ids.length}%"></i></div>
        <div class="muted">第 ${index+1} 项 / 共 ${ids.length} 项${target!==id?'　正在查「'+nodes.get(target).title+'」的基础':''}</div>
        <h1>${esc(q.text)}</h1>${feedback}</section>`
    }
    function lock(value){
      busy=value
      for(const el of root.querySelectorAll('button,input,select'))el.disabled=value
    }
    async function submit(){
      if(busy||!quiz||page!=='quiz'||quiz.conflict||(quiz.event&&!quiz.retry))return
      if(!alive())return bootError('档案或留档选项已经变化，没有写入记录。')
      const x=quiz
      if(!x.retry){
        if($('#number'))x.input=$('#number').value.trim()
        const isAnswer=/^[+−–-]?(?:\d{1,10}(?:\.\d{1,9})?|\.\d{1,9})(?:\s*\/\s*\d{1,9})?$/
        const normal=x.input.normalize('NFKC')
        if(x.choices?!x.choices.includes(x.input):!isAnswer.test(normal)||/\/\s*0+$/.test(normal)){
          $('form .warning').textContent=x.choices?'先选一个答案。':'请填有效的数，分母不能为 0。'
          return
        }
        x.event={id:x.id,form:x.form,at:Date.now(),input:x.input,hint:x.hint,from:x.target,
          result:!correct(x.input,x.q.answer)?'miss':x.hint?'help':'solo'}
        x.token='t:'+Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16).padStart(8,'0')).join('')
      }
      lock(true)
      try{
        if(persist){
          // One immutable event per field. Retrying a request reuses the same id.
          x.buffered=rememberEvent(x.token,x.event)
          const saved=await api('progress',{[key]:{[x.token]:x.event}})
          if(saved!==true)throw Error('未收到保存确认。')
        }
        if(persist)rememberEvent(x.token,null)
        bag[x.token]=x.event
        hints.delete(x.id)
        x.retry=false
        index()
      }catch(error){
        x.retry=true
        x.conflict=error.status===409
        x.error=x.conflict?(String(error.message).includes('切换孩子')?'另一窗口已切换孩子。这次作答没有写入新档案。':'当前档案已变化，本次未保存。'):
          error.status?'本机暂时无法保存，请检查服务后重试。':'暂时连不上本机服务，恢复连接后再试。'
        if(x.conflict&&document.getElementById('changed47')){
          document.querySelector('#changed47 p').textContent='这次作答没有写入新档案。'+recoveryNote(x)
        }
      }finally{lock(false)}
      go('quiz')
      if(x.retry)for(const el of root.querySelectorAll('.options button,.keyboard button,.keyboard input'))el.disabled=true
    }
    function choose(id){
      if(!nodes.has(id))return
      focus=id
      browse=false
      chapter=query=''
      extra=false
      go()
    }
    const preference=r=>'family:math7:'+encodeURIComponent(kid)+':topic:'+encodeURIComponent(r.book)+':'+r.num
    function preferred(r){
      if(r?.book&&persist)try{
        const id=localStorage.getItem(preference(r))
        if(nodes.has(id))return id
      }catch{}
      return ''
    }
    function link(row){
      source=row
      goal=preferred(row)||row.id
      browse=!goal
      query=chapter=''
      extra=false
      focus=goal||'sub'
      go()
    }
    function original(){
      if(!source?.book||!alive())return
      const o=all.find(obj=>obj.id===source.book)
      const num=source.num
      if(!o)return bootError('找不到第 '+num+' 题所在的试卷，请在「我的试卷」检查原卷。')
      const runOriginal=()=>{
        if(!alive()||!dlg.open)return
        const x=o.items.find(item=>item.n===num)
        if(!x||(!x.ai&&!o.built&&!String(x.text||'').trim())){
          main.innerHTML=`<h1>第 ${esc(num)} 题需要核对</h1><p>${esc(o.name)} · ${x?'还没有可用的题干，先对照原卷补全题目。':'试卷已发生变化，请核对题号。'}</p>${button('verify','去原卷核对第 '+num+' 题','primary')} ${button('map','留在地图')}`
          main.querySelector('[data-op="verify"]').onclick=ev=>{
            ev.stopPropagation()
            if(!alive())return
            dlg.close();book=o;filterForOriginal65(o,num)
          }
          return
        }
        dlg.close()
        original65(o,num)
      }
      if(o.lazy47&&typeof load47==='function')load47([o],runOriginal)
      else runOriginal()
    }
    function handle(op){
      if(busy)return
      const [cmd,arg]=op.split(':')
      if(cmd==='close')return dlg.close()
      if(cmd==='refresh'&&quiz?.conflict)return location.reload()
      if(!alive())return bootError('档案已切换，请刷新页面。')
      if(progressError)return
      if(quiz?.retry&&page==='quiz'&&!['close'].includes(cmd))return
      if(tabs.some(([t])=>t===cmd)){
        filter=''
        browse=false
        if(cmd==='map'&&page==='quiz'){focus=quiz.target;chapter=query=''}
        if(cmd==='wrong')rows=mistakes()
        go(cmd)
        return
      }
      switch(cmd){
        case 'browse':browse=true;go();break
        case 'backmap':browse=false;go();break
        case 'allDates':period=null;go('log');break
        case 'forget':
          try{localStorage.removeItem(preference(source));link(source)}catch{tip('浏览器暂时无法清除设置。')}
          break
        case 'remember':
          if(!persist||!goal||!source?.book||student24.active())break
          try{localStorage.setItem(preference(source),goal);link(source)}catch{tip('浏览器未允许保存，这次调整仅在当前页面有效。')}
          break
        case 'change':goal='';browse=true;query=chapter='';go();break
        case 'unlink':goal='';source=null;browse=false;go();break
        case 'select':if(source&&!goal)goal=arg;choose(arg);break
        case 'pick':choose(arg);break
        case 'wrongrow':link(rows[Number(arg)]);break
        case 'extra':extra=!extra;go();break
        case 'history':filter=focus;go('log');break
        case 'more':limit+=40;go('log');break
        case 'start':begin(focus,true);break
        case 'check':begin(focus,false);break
        case 'path':case 'again':begin(arg,cmd==='path');break
        case 'choice':
          quiz.input=quiz.choices[Number(arg)]
          for(const b of root.querySelectorAll('.options button')){
            b.classList.toggle('selected',b.dataset.op===op)
            b.setAttribute('aria-pressed',String(b.dataset.op===op))
          }
          $('form .warning').textContent=''
          break
        case 'sign':case 'frac':{
          const input=$('#number')
          if(cmd==='frac')input.value+='/'
          else input.value=input.value.startsWith('-')?input.value.slice(1):'-'+input.value
          input.focus()
          break
        }
        case 'tutor60': window.openCoach60(quiz.id,quiz.form,quiz.input);break
        case 'hint':
          if($('#number'))quiz.input=$('#number').value
          quiz.hint=true
          hints.set(quiz.id,quiz.form)
          go('quiz')
          break
        case 'retry':next(quiz.target,quiz.ids,quiz.index);break
        case 'repair':{
          const ids=plan(quiz.id,hist).slice(0,-1).filter(id=>!quiz.ids.slice(0,quiz.index).includes(id))
          const before=quiz.ids.slice(0,quiz.index)
          next(quiz.target,[...before,...ids,...quiz.ids.slice(quiz.index).filter(id=>!ids.includes(id))],before.length)
          break
        }
        case 'continue':next(quiz.target,quiz.ids,quiz.index+1);break
        case 'original':original();break
      }
    }
    root.addEventListener('click',ev=>{
      const b=ev.target.closest('button[data-op]')
      if(b){ev.preventDefault();handle(b.dataset.op)}
    })
    root.addEventListener('input',ev=>{
      if(ev.target.id==='search'){query=ev.target.value.trim();fillList()}
      if(ev.target.id==='findWrong'){wrongFilter=ev.target.value.trim();fillWrong()}
    })
    root.addEventListener('change',ev=>{
      if(ev.target.id==='chapter'){chapter=ev.target.value;query='';$('#search').value='';fillList()}
      if(ev.target.id==='filter'){filter=ev.target.value;go('log')}
    })
    root.addEventListener('submit',e=>{e.preventDefault();submit()})
    dlg.addEventListener('cancel',e=>{if(offline||busy)e.preventDefault()})
    dlg.addEventListener('close',()=>{
      host.remove();active=false
      if(persist&&alive())for(const el of document.querySelectorAll('.mapSummary65'))el.outerHTML=panel(el.dataset.start,el.dataset.end)
    })
    const resume=()=>{if(dlg.open&&page==='quiz'&&quiz?.retry&&alive()&&!busy)submit()}
    window.addEventListener('online',resume)
    dlg.addEventListener('close',()=>window.removeEventListener('online',resume),{once:true})
    dlg.showModal()
    main.textContent='正在读取本机记录…'
    try{
      if(persist){
        const snapshot=await api('state?section=progress')
        if(!alive()||!snapshot.progress)throw Error('档案已变化，不能读取。')
        bag=snapshot.progress[key]||{}
        await recover()
        if(!alive())return bootError('档案已切换，请刷新页面。')
      }else bag=temp
      index()
      rows=mistakes()
      if(period)go('log')
      else if(initial)link(initial)
      else if(offline)link(rows[0])
      else{
        const latest=records.at(-1)
        const first=rows.find(r=>r.id)
        if(latest)choose(latest.from||latest.id)
        else if(first)link(first)
        else choose('sub')
      }
    }catch(e){bootError(e.message||'暂时不能读取本机记录。')}
  }
  window.familyMath7={open,panel,summary,log:el=>open(null,{start:el.dataset.start,end:el.dataset.end})}
  if(offline){open();return}
  function attach(target,label,action,code){
    if(!target||target.querySelector('[data-math7="'+code+'"]'))return
    const b=document.createElement('button')
    b.dataset.math7=code
    b.textContent=label
    b.type='button'
    b.onclick=e=>{e.stopPropagation();action()}
    target.append(b)
  }
  let once=false
  function wire(){
    if(typeof learner47==='undefined'||!learner47)return
    const dash=document.querySelector('#dash25>.title25>.row')||document.querySelector('#dash25 .appNav34')
    attach(document.querySelector('#filter29')?.parentElement,'七年级数学地图',()=>open(),'atlas')
    if(typeof profileGrade45!=='function'||profileGrade45()==='七年级')attach(document.querySelector('#loginput')?.parentElement,'数学知识地图',()=>open(),'ledger')
    const body=document.querySelector('#logbody')
    if(body&&typeof logSelection!=='undefined'){
      body.querySelectorAll(':scope > article').forEach((el,j)=>{
        const row=logSelection[j]
        if(row?.subject==='数学')attach(el.querySelector('.actions'),'查薄弱点',()=>open(sourceRow(logSelection[j])),'row')
      })
    }
    const head=document.querySelector('#fHead')
    if(head&&typeof evening!=='undefined'){
      const a=evening.pack?.[evening.current?.()]
      const o=a?.source&&all.find(obj=>obj.id===a.source)
      const x=o?.items?.find(q=>q.n===a?.n)
      if(o&&x&&subjectOf(o)==='数学')attach(head,'查薄弱点',()=>open(sourceRow({o,x,k:a.title,a:remember[o.id]?.[x.n]||{}})),'question')
    }
    if(!once&&dash&&new URLSearchParams(location.search).get('math7')==='1'){
      once=true
      open()
    }
  }
  const target=document.getElementById('root')
  if(target){
    let queued=false
    new MutationObserver(()=>{
      if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;wire()})}
    }).observe(target,{childList:true,subtree:true})
    requestAnimationFrame(wire)
  }
})()
