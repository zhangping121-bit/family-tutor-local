const hub47=(()=>{
 const $id=id=>document.getElementById(id),level=()=>profileGrade45(),record=()=>pupil27.read(),backend47=path=>'/api/'+path
 const pick=(v,arr)=>arr.map(t=>'<option '+(t===v?'selected':'')+'>'+H(t)+'</option>').join('')
 const pin=()=>get11('student24').profile?'<label>家长码<input type="password" required name="pin" autocomplete="off"></label>':''
 function dialog(title,html){
  const d=document.createElement('dialog');d.className='gradeDlg45 hub47';d.setAttribute('aria-label',title)
  d.innerHTML='<div class="top47"><h2>'+H(title)+'</h2><button type="button" data-close>关闭</button></div>'+html+'<p role="alert"></p>'
  document.body.append(d);d.querySelector('[data-close]').onclick=()=>d.close()
  d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();return d
 }
 function secure(title,label,fn,body=''){
  const d=dialog(title,'<form class="form47">'+body+pin()+'<button class="green">'+H(label)+'</button></form>')
  d.querySelector('form').onsubmit=async e=>{
   e.preventDefault();const f=e.target,button=f.querySelector('button');button.disabled=true;d.querySelector(':scope > [role=alert]').textContent='正在处理，请稍候…'
   try{await fn(f.elements.pin?.value||'',f);d.close()}catch(err){d.querySelector(':scope > [role=alert]').textContent=err.message;button.disabled=false}
  }
  return d
 }
 async function change(data){
  await writes
  if(pending28.pending40())throw Error('还有记录等待同步，请先保存。')
  await api('family47',data)
  location.replace(location.pathname+'#dashboard');location.reload()
 }
 function setup(action='setup'){
  if(student24.active()||guard29.visitor)return
  const isNew=action==='new',r=isNew?{}:record()
  const remembered=get11('prefs').packs50||{}
  const grade=r.grade||level(), subject=r.subject47||(!isNew&&remembered[grade]?.subject)||'数学'
  const versions=['通用','人教版','华东师大版（2024）','北师大版','外研版','统编版','苏教版','沪教版','湘教版','浙教版']
  const opts=Array.from(new Set([...schoolSubjects45(),subject]))
  const container=document.documentElement.dataset.container
  const form=`<p style="margin-top:0;color:#4c607b">按学校实际使用的教材填写，之后可随时调整。每个孩子单独记录进度。</p>
   <label>孩子的昵称<input name="name" required maxlength="30" placeholder="昵称即可" value="${H(r.name||'')}"></label>
   <div class="pair57"><label>年级<select name="grade">${gradeOptions45(grade)}</select></label>
   <label>学期<select name="term">${pick(!isNew&&remembered[grade]?.term||'上学期',['上学期','下学期'])}</select></label></div>
   <div class="pair57"><label>优先学习<select name="subject47">${pick(subject,opts)}</select></label>
   <label>教材版本<input required list="editions57" name="edition" maxlength="40" value="${H(r.edition||'通用')}" placeholder="可直接填写出版社"><datalist id="editions57">${pick('',versions)}</datalist></label></div>
   <label>学习目标（选填）<textarea rows="2" maxlength="300" name="goal" placeholder="例如，每周独立讲清两道错题">${H(r.goal||'')}</textarea></label>
   <label><input required type="checkbox" name="consent"> 我是监护人，同意在${container?'家庭服务器':'本机'}保存档案及导入、讲题等记录。今日学习和小测作答首次练习时另选。</label>`
  const d=secure(isNew?'添加孩子':r.name?'学习设置':'欢迎来到家有同桌','保存档案',async(pin,f)=>{
   const {name,grade,term,subject47,edition,goal,consent}=f.elements
   const data={name:name.value,grade:grade.value,subject47:subject47.value,edition:edition.value.trim(),goal:goal.value}
   if(!data.edition)throw Error('请填写教材版本，或选择通用。')
   if(data.grade!==r.grade||data.subject47!==r.subject47||data.edition!==r.edition)data.course47=''
   await change({action,record:data,term:term.value,pin,consent:consent.checked})
  },form)
  const f=d.querySelector('form').elements
  const drafts=new Map()
  let selected=grade+'|'+subject
  function scope(ev){
   drafts.set(selected,f.edition.value)
   const g=f.grade.value,last=isNew?{}:remembered[g]||{}
   if(ev.target===f.grade){
     f.term.value=last.term||'上学期'
     if(opts.includes(last.subject))f.subject47.value=last.subject
   }
   const s=f.subject47.value
   selected=g+'|'+s
   f.edition.value=drafts.get(selected)||last.versions?.[s]||'通用'
  }
  f.grade.onchange=scope;f.subject47.onchange=scope
 }

 async function settings(){
  if(student24.active()||guard29.visitor)return
  const f=await api('family47')
  const d=dialog('家庭档案','<p>共用资料，每个孩子单独记录成绩、错题和学习进度。</p>'+f.children.map(c=>'<div class="top47"><b>'+H(c.name||'原有档案')+' · '+H(c.grade)+'</b>'+(c.id===learner47?'<button data-setup>当前 · 学习设置</button>':'<button data-kid="'+H(c.id)+'">切换</button>')+'</div>').join('')+'<button id="addChild47" class="green">＋ 添加孩子</button>')
  d.querySelector('#addChild47').onclick=()=>setup('new')
  d.querySelector('[data-setup]').onclick=()=>setup()
  d.querySelectorAll('[data-kid]').forEach(b=>b.onclick=()=>secure('确认切换孩子','切换档案',pin=>change({action:'switch',id:b.dataset.kid,pin})))
 }
 document.head.insertAdjacentHTML('beforeend','<style>.hub47 .pair57{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.hub47 .pair57 label{min-width:0}.hub47 .pair57 :is(input,select){min-width:0;width:100%;box-sizing:border-box}.hub47 .form47 textarea{width:100%;box-sizing:border-box}.hub47 .form47 label{white-space:normal}@media(max-width:450px){.hub47 .pair57{grid-template-columns:1fr}}.hub47{margin:auto;padding:22px;width:min(580px,94vw);max-height:90dvh;border:1px solid #e0e8f4;border-radius:18px;background:white;color:#152742}.hub47::backdrop{background:#15274266}.hub47 .top47{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}.hub47 label{display:block;margin-bottom:12px}.hub47 :is(input,button,select){max-width:100%;padding:9px;border:1px solid #dbe3ef;border-radius:8px}.hub47 button{cursor:pointer}.hub47 :is(select,input:not([type=checkbox])){display:block;width:100%}.hub47 [role=alert]{color:#962c0e;overflow-wrap:anywhere}</style>')
  function manage53(fn){
  if(guard29.visitor||student24.active())throw Error('请在家长模式下操作。')
  if(!pin())return fn('')
  secure('请家长确认','确认',fn)
 }
 async function phone(id=''){
  if(student24.active()||guard29.visitor)return tip('请家长在家庭档案中打开手机联动。')
  if(!record().name)return setup()
  const name=record().name+' · '+level()
  let state,rows,slot
  try{
   state=await api('phone53/state')
   if(!state.active)rows=(await api('packs')).filter(m=>m.type==='json'&&m.grade===level())
  }catch(e){return tip(e.message)}
  if(!state.active){
   if(!state.ips.length)return dialog('手机联动','<p>没有找到家庭网络地址。请让电脑和手机连接同一个家庭路由器，再重新打开。</p>')
   const opts=rows.map((m,i)=>'<option value="'+i+'" '+(id===m.id?'selected':'')+'>'+H(m.subject+' · '+m.title+' · '+m.edition)+'</option>').join('')
   return secure('手机联动 · '+name,'生成一次性二维码',async(pin,f)=>{
    const a=f.elements,m=a.pack.value===''?null:rows[+a.pack.value]
    await api('phone53/start',{pin,id:m?.id,sha256:m?.sha256,ip:a.ip.value,trusted:a.trust.checked})
    await phone()
   },'<label>联动内容<select name="pack"><option value="">仅拍照传回</option>'+opts+'</select></label><small>'+(rows.length?'选择练习包可同时拍照传回，进度只记入当前孩子。':'要在手机做题，请先在学习资源中心安装本年级 JSON 练习包。')+'</small><label>电脑的局域网地址<select name="ip">'+pick(state.ips[0],state.ips)+'</select></label><p>手机和电脑请连接同一 Wi-Fi。局域网使用 HTTP 明文传输，仅限可信家庭网络。不要转发二维码。</p><label class="agree47"><input required name="trust" type="checkbox"> 确认使用可信家庭网络，允许此设备连接</label>')
  }
  const d=dialog('手机联动 · '+name,'<div id="pair53" style="text-align:center"></div><p id="clock53" role="status"></p><div id="inbox53" class="cols47"></div><div class="row"><button id="end53">结束连接</button><small>关闭窗口可继续学习。连接结束会清除待收照片。</small></div>')
  const urls=new Map()
  const err=e=>d.querySelector(':scope > [role=alert]').textContent=e.message
  async function render(x){
   if(!d.open)return
   if(!x.active){d.close();tip('手机连接已结束。');return}
   if(slot!==x.paired){
    slot=x.paired
    d.querySelector('#pair53').innerHTML=x.paired?'<b>已连接 · '+H(x.title)+'</b><p>照片传到这里后，核对再加入试题或试卷。</p>':'<img alt="手机联动二维码" style="width:236px;max-width:100%;image-rendering:pixelated" src="'+H(x.qr)+'"><p>手机用系统相机或浏览器扫码 · 5 分钟内有效</p><small>请保持电脑开机。如打不开，检查同一 Wi-Fi 和专用网络防火墙权限。</small>'
   }
   d.querySelector('#clock53').textContent=(x.id?'学完 '+x.done.length+' 题 · 待复习 '+(x.review||[]).length+' 题 · ':'')+'剩余 '+Math.floor(x.left/60)+' 分 '+x.left%60+' 秒'
   if(x.id)for(const i of x.done)get11('prefs')['pack50:'+x.id+':'+x.version+':'+i]=true
   for(const [pid,item] of urls)if(!x.photos.includes(pid)){item.node.remove();URL.revokeObjectURL(item.url);urls.delete(pid)}
   for(const pid of x.photos){
    if(urls.has(pid))continue
    const res=await fetch(backend47('phone53/photo'),{method:'POST',headers:{'X-Tutor':'local','X-Learner':learner47,'Content-Type':'application/json'},body:JSON.stringify({id:pid})})
    if(!res.ok||!d.open)continue
    const img=await res.blob(),url=URL.createObjectURL(img),node=document.createElement('div')
    urls.set(pid,{node,url})
    node.innerHTML='<img style="display:block;width:100%;max-height:300px;object-fit:contain" alt="待确认照片" src="'+url+'"><div class="row"><button class="green" data-to="question">加入试题</button><button data-to="paper">加入试卷</button><button data-to="">丢弃</button></div>'
    node.querySelectorAll('button').forEach(b=>b.onclick=async()=>{
     const dest=b.dataset.to
     if(!dest&&!confirm('丢弃这张待收照片？'))return
     if(dest&&loading)return err(Error('请等上一份资料处理完成。'))
     if(dest==='question'&&$id('stem14')?.value.trim())return err(Error('请先保存或清空已输入的题干。'))
     try{
      await api('phone53/photo',{id:pid,remove:true})
      if(dest){
       $id('packs50')?.close()
       if(!($id('input0')&&mode14===dest))shelf(dest)
       selection(0,[new File([img],'手机拍题-'+pid.slice(0,8)+'.jpg',{type:'image/jpeg'})])
       $id('loader').textContent='已添加手机照片。请核对学科、年级和顺序，再确认导入。'
      }
      node.remove();URL.revokeObjectURL(url);urls.delete(pid)
      if(dest&&!urls.size)d.close()
     }catch(e){err(e)}
    })
    d.querySelector('#inbox53').append(node)
   }
  }
  d.querySelector('#end53').onclick=async()=>{
   if(urls.size&&!confirm('结束会清除待收照片，确认结束？'))return
   try{await api('phone53/stop',{});d.close()}catch(e){err(e)}
  }
  let timer
  async function poll(){
   try{await render(await api('phone53/state'))}catch(e){err(e);if(e.status===409)return}
   if(d.open)timer=setTimeout(poll,1800)
  }
  d.addEventListener('close',()=>{clearTimeout(timer);for(const v of urls.values())URL.revokeObjectURL(v.url)},{once:true})
  await poll()
 }

 const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
 const offset=(s,n)=>{let d=new Date(s+'T12:00:00');d.setDate(d.getDate()+n);return day(d)}
 const nav=(id,text,primary=false)=>`<button type="button" class="${primary?'green':''}" onclick="openPath13('${id}')">${H(text)}</button>`
 const panel=(title,body)=>`<section class="paper11 panel47"><h2>${H(title)}</h2>${body}</section>`
 const heading=(title,caption,tools='')=>`<div class="top47"><div><h1>${H(title)}</h1><p>${H(caption)}</p></div><div class="row">${tools}</div></div>`
 const page=(view,html)=>ui11(view,'<div class="home47">'+html+'</div>')
 function download(blob,name){
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const rate=x=>Math.round(1000*x.score/x.max)/10
 function exams(selectedKey=''){
  const list=report23.rows47(level()),groups=new Map()
  const raw=report23.schoolRows97(level(),list)
  const groupKey=x=>JSON.stringify([x.date,x.exam47||'',x.type47||'其他'])
  const school=new Map()
  for(const x of raw){
   const id=groupKey(x)
   if(!school.has(id))school.set(id,[])
   school.get(id).push(x)
  }
  for(const x of list){
   const id=groupKey(x)
   if(!groups.has(id))groups.set(id,[])
   groups.get(id).push(x)
  }
  // An unverified exam still belongs in the picker, but never in a rate calculation.
  for(const [id,rows] of school)if(!groups.has(id))groups.set(id,rows)
  page('examPage47',heading('考试中心',level()+' · 按考试日期、类型和场次归集各科成绩',nav('scores','成绩管理')+nav('sprint47','考前冲刺')+'<button class="green" id="newExam47">录入考试</button>')+
    '<div class="row"><select id="type47" aria-label="考试类型">'+opts(kinds,'','全部考试')+'</select><select id="exam47" aria-label="考试场次"></select></div><section id="result47"></section>')
  const type=$id('type47'),sel=$id('exam47'),out=$id('result47')
  let data
  function render(){
   const a=data[+sel.value]
   out.parentNode.querySelector('#examSchool98')?.remove()
   if(!a){out.innerHTML=panel('暂无考试记录','<p>请切换考试类型，或录入一场考试，自动生成复盘。</p>');return}
   const schoolRows=school.get(groupKey(a[0]))
   if(schoolRows){
    const marks=report23.schoolDetail97(schoolRows,level())
    marks.id='examSchool98'
    out.before(marks)
    if(a===schoolRows){
     out.innerHTML='<p>以上为学校原始成绩。单科满分默认 100 分，补齐学科后可查看复盘。</p>'
     return
    }
   }
   const x=a[0],sum=k=>Math.round(a.reduce((n,r)=>n+r[k],0)*100)/100
   const bars=a.map(r=>{
    const prev=list.find(p=>p.subject===r.subject&&p.date<r.date&&(p.type47||'其他')===(r.type47||'其他'))
    const diff=prev?Math.round((rate(r)-rate(prev))*10)/10:0
    return `<div class="mark47"><strong>${H(r.subject)}</strong><div><progress max="100" value="${rate(r)}"></progress><small>${prev?'较 '+H(prev.date)+' 同类考试'+(diff>0?'提高 '+diff:diff<0?'降低 '+(-diff):'持平')+(diff?' 个百分点':''):'暂无更早的同类考试'}</small></div><b>${r.score} / ${r.max}<small>${r.defaultMax98?'默认满分 · ':''}${rate(r)}%</small></b></div>`
   }).join('')
   const gaps=[...a].sort((u,v)=>rate(u)-rate(v)),best=gaps.at(-1),weak=gaps[0]
   const target=r=>r.target45&&r.score*r.target45.max>=r.max*r.target45.score
   out.innerHTML=panel(x.exam47||x.type47||'历史成绩',`<p>${H(x.date)} · ${H(x.type47||'其他')} · 已录 ${a.length} 科，合计 ${sum('score')} / ${sum('max')} · 得分率 ${rate({score:sum('score'),max:sum('max')})}%</p>${bars}`)+panel('考后复盘',`
    <p>${a.some(target)?H(a.filter(target).map(x=>x.subject).join('、'))+'达到当时设定的目标。':H(best.subject)+'得分率为 '+rate(best)+'%，挑一道做得顺的题，说说方法。'}</p>
    <p>${rate(weak)<100?'下次先看'+H(weak.subject)+'，找一道失分题，遮住答案把关键一步再做一遍。':'这次已录入的科目都拿到了满分。换一道新题，看看方法能不能用上。'}</p>
    <div class="row">${nav('errors','去错题本')}${nav('sprint47','安排下一次复习')}</div>`)
   const shown=new Set()
   for(const r of a){
    if(!r.paper45||shown.has(r.paper45))continue
    const paper=all.find(o=>o.id===r.paper45)
    if(!paper)continue
    shown.add(r.paper45)
    const row=document.createElement('div')
    row.className='row linkedExam73'
    const label=document.createElement('strong')
    label.textContent=r.subject+' · '+(paper.name||'关联试卷')
    const view=document.createElement('button'),plan=document.createElement('button')
    view.type=plan.type='button'
    view.textContent='看试卷'
    plan.textContent='按知识点安排'
    row.append(label,view,plan)
    out.lastElementChild.append(row)
    const open=callback=>()=>{
      const ready=()=>{if(row.isConnected&&all.includes(paper))callback()}
      if(paper.lazy47&&typeof load47==='function')load47([paper],ready)
      else ready()
    }
    view.onclick=open(()=>choose(all.indexOf(paper)))
    plan.onclick=open(()=>window.familyPractice73.planner({type:'paper',id:paper.id}))
   }
  }
  function draw(){
   data=[...groups.values()].sort(([a],[b])=>b.date.localeCompare(a.date)).filter(a=>!type.value||type.value===(a[0].type47||'其他'))
   sel.innerHTML=data.map(([r],i)=>'<option value="'+i+'">'+H(r.date)+' · '+H([r.type47,r.exam47].filter(Boolean).join(' · ')||'历史成绩')+'</option>').join('')
    if (selectedKey) {
      const index=data.findIndex(rows=>rows.some(r=>r.key===selectedKey))
      if(index>=0)sel.value=String(index)
      selectedKey=''
    }
   sel.hidden=!data.length;render()
  }
  sel.onchange=render;type.onchange=draw
  $id('newExam47').onclick=()=>report23.new47(type.value||'周测')
  draw()
 }
 function sprint(){
  const tasks=get11('todo23')
  const plans=Object.entries(tasks).filter(([,t])=>t?.sprint47?.startsWith(level()+'|')&&!t.archived).sort((a,b)=>a[1].date.localeCompare(b[1].date))
  page('sprintPage47',heading('考前冲刺','从考试日往前排，考前一天留给回顾。',nav('exams47','考试中心')+nav('calendar','打开日历'))+
  '<div class="cols47">'+panel('制定计划',`<form id="sprint47" class="form47">
   <label>考试名称<input name="title" maxlength="32" required placeholder="例如，期末数学"></label>
   <label>考试日期<input type="date" name="date" min="${offset(day(),1)}" max="${offset(day(),365)}" value="${offset(day(),7)}" required></label>
   <label>范围 · 每行一个知识点<textarea rows="4" name="scope" maxlength="500" required placeholder="有理数运算&#10;一元一次方程"></textarea></label>
   <label>每天可用时间<select name="minutes"><option value="10">10 分钟</option><option value="20">20 分钟</option><option value="30">30 分钟</option></select></label>
   <button class="green">预览每日复习安排</button></form><p role="alert" id="planMsg47"></p>`)+
   panel('每日安排','<div id="preview47">先填写考试日期和范围，预览后再加入日历。</div>')+'</div>'+
   panel('已排入日历',plans.map(([k,t])=>`<div class="line47"><div><b>${H(t.title)}</b><small>${H(t.date)} · ${Number(t.minutes30)} 分钟</small></div><button data-check="${H(k)}">${t.status===2?'已完成 · 撤销':'完成'}</button></div>`).join('')||'<p>还没有冲刺计划。</p>'))
  document.querySelectorAll('.home47 [data-check]').forEach(b=>b.onclick=()=>{
   const t=tasks[b.dataset.check];put11('todo23',b.dataset.check,{...t,status:t.status===2?0:2});sprint()
  })
  const f=$id('sprint47'),msg=$id('planMsg47'),out=$id('preview47')
  f.oninput=()=>{out.textContent='计划有变化，请重新预览。';msg.textContent=''}
  f.onsubmit=e=>{
   e.preventDefault()
   const form=Object.fromEntries(new FormData(f)),title=form.title.trim()
   const items=[...new Set(form.scope.split(/[，,、；;\n]/).map(x=>x.trim()).filter(Boolean))]
   if(!items.length||!title){msg.textContent='请写下考试名称和至少一个知识点。';return}
   const days=Math.round((Date.parse(form.date)-Date.parse(day()))/86400000)
    if(!Number.isInteger(days)||days<1||days>365){msg.textContent='请选择明天起一年内的考试日期。';return}
   const id=level()+'|'+form.date+'|'+title
   const rows=[]
   for(let i=0;i<days;i++){
    const date=offset(day(),i)
    const part=items.length>=days?items.slice(Math.floor(i*items.length/days),Math.floor((i+1)*items.length/days)): [items[i%items.length]]
    const goal=days===1?'回顾要点':i===days-1?'回顾易错点':i<items.length?'回忆概念并试做一题':i%2?'独立复测':'换一道题练习'
    rows.push({date,title:title+' · '+goal+' · '+part.join('、'),time:'',status:0,sprint47:id,minutes30:+form.minutes})
   }
   out.innerHTML='<p>'+days+' 天 · 每天 '+form.minutes+' 分钟</p>'+rows.map(r=>'<div class="line47"><b>'+r.date.slice(5)+'</b><span>'+H(r.title)+'</span></div>').join('')+'<button id="savePlan47" class="green">加入日历和待办</button>'
   $id('savePlan47').onclick=async e=>{
    if(Object.values(tasks).some(t=>t&&!t.archived&&t.sprint47===id)){msg.textContent='同名考试已有计划，可在日历中调整。';return}
    e.target.disabled=true
    for(const t of rows)tasks[Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('')]=t
    await save();if(!f.isConnected)return;sprint();$id('planMsg47').textContent=pending28.pending40()?'等待同步，请勿切换。':'已排入日历和待办。'
   }
  }
 }
 let weekToken=0
 async function weekly(anchor=day()){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(anchor)||anchor>day())anchor=day()
  const start=offset(anchor,-((new Date(anchor+'T12:00:00').getDay()+6)%7)),end=offset(start,6)
  const within=x=>x.date>=start&&x.date<=end
  const token=++weekToken
  let source=events
  if(events.length>=5000){
   page('weeklyPage47',heading('家庭周报',start+' 至 '+end)+panel('正在读取本周记录','<p id="fetchWeek47">正在核对每天的答题情况…</p>'))
   const node=$id('fetchWeek47')
   try{
    const from=+new Date(start+'T00:00:00'),to=+new Date(offset(start,7)+'T00:00:00')
    source=[]
    let before=0
    do{
     const batch=await api('history47?limit=100&before='+before+'&start='+from+'&end='+to)
     if(token!==weekToken||!node.isConnected)return
     source.push(...batch.rows);before=batch.next
    }while(before)
   }catch{
    if(!node.isConnected)return
    node.innerHTML='<button>读取中断，点此重试</button>';node.firstChild.onclick=()=>weekly(anchor);return
   }
  }
  const list=log23.rows(source).filter(within),scores=report23.rows47(level()).filter(within)
  const done=Object.values(get11('todo23')).filter(t=>t&&!t.archived&&(!t.sprint47||t.sprint47.startsWith(level()+'|'))&&within(t)&&t.status===2).length
  const series=Array.from({length:7},(_,i)=>list.filter(x=>x.date===offset(start,i)).length)
  const max=Math.max(1,...series),ok=list.filter(x=>x.kind==='ok').length
  const subjects=new Map()
  list.forEach(x=>subjects.set(x.subject,(subjects.get(x.subject)||0)+1))
  const focus=[...subjects].sort((a,b)=>b[1]-a[1])[0],again=list.find(x=>['retry','hint','mistake'].includes(x.kind))
  const note=again?'下次先试试'+again.subject+'的'+again.ref+'，遮住提示，说出第一步。':focus?'选一道'+focus[0]+'题，讲给家人听听。':'从一道感兴趣的题开始，试着说出自己的想法。'
  const map65=window.familyMath7?.summary(start,end)||{total:0}
  const caption=ok?'有 '+ok+' 条独立答对记录，值得记下来。':list.length?'这周愿意开口尝试，就是好的开始。':done?'完成了 '+done+' 项安排，给自己的坚持一个肯定。':map65.total?'这周完成了 '+map65.total+' 次数学知识点小测。':'这周还没有答题记录。'
  page('weeklyPage47',heading('家庭周报',start+' 至 '+end,'<input id="weekDate47" aria-label="选择周报日期" type="date" value="'+anchor+'" max="'+day()+'"><button id="prior47">上周</button><button id="later47" '+(end>=day()?'disabled':'')+'>下周</button><button class="green" id="poster47">保存成长海报</button>')+
   '<div class="cols47">'+panel('每天的原题记录',`<div class="week47">${series.map((n,i)=>'<div><b>'+n+'</b><i style="height:'+Math.round(122*n/max)+'px"></i>周'+'一二三四五六日'[i]+'</div>').join('')}</div><p>共 ${list.length} 条 · 独立答对 ${ok} 条 · 完成 ${done} 项安排</p><small>同题每天按最后一次记录统计。独立、提示和浏览分开看。</small>`)+
    panel('这一周的进步','<p>'+H(caption)+'</p><p>'+H(note)+'</p>'+[...subjects].map(([s,n])=>'<div class="line47"><b>'+H(s)+'</b><span>'+n+' 条</span></div>').join('')+nav('records','查看记录'))+'</div>'+
   (window.familyMath7?.panel(start,end)||'')+panel('本周考试',scores.map(r=>'<div class="line47"><span>'+H(r.date)+' · '+H(r.subject)+' · '+H(r.exam47||r.type47||'考试')+'</span><b>'+r.score+' / '+r.max+'</b></div>').join('')||'<p>本周暂无考试成绩。</p>')+nav('exams47','考试中心'))
  $id('weekDate47').onchange=e=>{if(e.target.value&&e.target.validity.valid)weekly(e.target.value)}
  $id('prior47').onclick=()=>weekly(offset(start,-7));$id('later47').onclick=()=>weekly(offset(start,7))
  $id('poster47').onclick=()=>{
   const c=document.createElement('canvas');c.width=1080;c.height=1350
   const g=c.getContext('2d'),gradient=g.createLinearGradient(0,0,720,1350);gradient.addColorStop(0,'#091f52');gradient.addColorStop(1,'#1d56d6');g.fillStyle=gradient;g.fillRect(0,0,1080,1350)
   const text=(s,x,y,size,color='#ffffff',weight=600)=>{g.fillStyle=color;g.font=weight+' '+size+'px "Microsoft YaHei",sans-serif';g.fillText(s,x,y,930)}
   for(let i=0;i<7;i++){g.beginPath();g.arc(915,140,85+i*29,0,2*Math.PI);g.strokeStyle='#ffffff24';g.lineWidth=2;g.stroke()}
   text('家有同桌   /   FamilyDesk',75,112,35,'#cfe6ff');text('这一周，我走过的路',75,290,77);text(start+'   —   '+end,78,370,35,'#cfe6ff')
   text('原题独立答对  '+ok+'  条',75,550,65,'#ffd586');if(map65.total)text(map65.line,75,625,28,'#cfe6ff')
   series.forEach((n,i)=>{const x=96+131*i,h=250*n/max;g.fillStyle=n?'#84eadb':'#527ed0';g.fillRect(x,947-h,62,h+3);text(String(n),x+3,920-h,34);text('周'+'一二三四五六日'[i],x,1004,30,'#d6efff')})
   text(caption,75,1140,42);text('原题记录 '+list.length+' 条     完成安排 '+done+' 项',75,1230,34,'#cfe6ff',400)
   c.toBlob(blob=>download(blob,'家庭周报-'+start+'.png'))
  }
 }
 return {settings,setup,manage53,phone,exams,sprint,weekly,courseId:()=>''}
})()

;(() => {
  if (document.getElementById('packs50')) return
  const years = [...'一二三四五六七八九'].map(x=>x+'年级').concat('高一','高二','高三')
  const subjects50 = '数学 语文 英语 生物 地理 历史 道法 科学 物理 化学 政治 信息技术 其他'.split(' ')
  const samples = [
    ['树上有 8 只鸟，飞走 3 只，还剩几只？','8 − 3 = 5，还剩 5 只。'],
    ['每盒装 6 支笔，4 盒一共几支？','6 × 4 = 24 支。'],
    ['长 8 厘米、宽 5 厘米的长方形，周长是多少？','两条长加两条宽，(8 + 5) × 2 = 26 厘米。'],
    ['怎样简便计算 25 × 17 × 4？','先算 25 × 4，再乘 17，得 1700。'],
    ['底 8 米、高 3 米的三角形，面积是多少？','底乘高再除以 2，得 12 平方米。'],
    ['一本书 120 页，已经读了 25%，还有多少页？','剩下 75%，120 × 0.75 = 90 页。'],
    ['去括号后，−2(3x + 5) 等于什么？','负二要乘括号里的每一项，得到 −6x − 10。'],
    ['一次函数 y = 2x − 3 经过点 (4, 5) 吗？','把 4 代入，2 × 4 − 3 = 5，所以经过。'],
    ['方程 x² − 5x + 6 = 0 的两个根是什么？','分解为 (x − 2)(x − 3) = 0，根是 2 和 3。'],
    ['函数 f(x) = √(2x − 6) 的定义域是什么？','根号内不能小于零，所以 x ≥ 3。'],
    ['等差数列首项为 3，公差为 4，第 10 项是多少？','从首项走 9 步，3 + 9 × 4 = 39。'],
    ['曲线 y = x² 在 x = 2 处的切线方程是什么？','导数为 2x，斜率是 4。过点 (2,4)，所以 y = 4x − 4。']
  ]
  const esc = v => String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
  const options = (a,v)=>a.map(x=>'<option '+(x===v?'selected':'')+'>'+esc(x)+'</option>').join('')
  const size=n=>n<1048576?Math.ceil(n/1024)+' KB':(n/1048576).toFixed(1)+' MB'
  const dlg=document.createElement('dialog')
  dlg.id='packs50'
  document.body.append(dlg)
  document.head.insertAdjacentHTML('beforeend',`<style>
  #packs50{width:min(860px,96vw);max-height:91dvh;margin:auto;padding:0;border:0;border-radius:16px;background:#fffdf8;color:#243c36;font:16px/1.65 "Microsoft YaHei",sans-serif}
  #packs50::backdrop{background:#132e2b88}
  #packs50 .pad{padding:20px clamp(14px,4vw,32px)}
  #packs50 .bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  #packs50 .bar>b{margin-right:auto;font-size:19px}
  #packs50 label{display:grid;gap:3px;font-size:13px;color:#52665e;flex:1 1 115px;min-width:0}
  #packs50 input,#packs50 select,#packs50 button,#packs50 a{font:inherit;max-width:100%;padding:8px 12px;border-radius:8px;border:1px solid #cddbd2;background:white;color:#174c40;text-decoration:none;min-width:0}
  #packs50 button,#packs50 a{cursor:pointer;font-size:15px}
  #packs50 .primary{background:#116451;color:white;border-color:#116451}
  #packs50 .line{border-top:1px solid #dae2db;padding:14px 0;overflow-wrap:anywhere}
  #packs50 small{display:block;color:#5b7066;font-size:14px}
  #packs50 .line>div:first-child{flex:1 1 240px}
  #packs50 h2{font-size:23px;margin:0}
  #packs50 details{margin:14px 0}
  #packs50 summary{cursor:pointer;color:#12614c;font-weight:bold}
  #packs50 [role=status]{color:#943e17;overflow-wrap:anywhere}
  #packs50 .answer{white-space:pre-wrap;overflow-wrap:anywhere;background:#eef5ec;padding:14px}
  #packs50 .danger{color:#943e17}
  #openPacks50{margin:6px 10px;padding:9px 12px;border:1px solid #91ad9f;background:#edf6ef;color:#155846;border-radius:9px;cursor:pointer}
  #packs50{background:white;color:#152742;font-size:15px;overscroll-behavior:contain}
  #packs50 :is(button,a,input,select){border-color:#d6dfef;color:#1c3960;box-sizing:border-box;min-width:0;max-width:100%}
  #packs50 button.primary{background:#225de4!important;color:white!important;border-color:#225de4!important}
  #packs50 :is(label,small){color:#546884}#packs50 summary{color:#1b53bf}
  #packs50 .line{border-color:#e3e9f3}#packs50 .answer{background:#f1f6ff}
  #packs50 .line>div{min-width:0}#packs50 .bar{gap:8px}
  #packs50 .bar:first-child{position:sticky;top:0;background:white;padding:8px 0;z-index:1}
  #packs50 .bar:first-child>b{font-size:20px}
  #openPacks50{background:#edf3ff;color:#214db8;border-color:#dae5ff;flex-shrink:0;font-weight:600}
  @media(max-width:800px){#rail13 #openPacks50{display:none}#packs50 button{font-size:14px;padding:8px}#packs50 .bar:first-child>b{width:100%}#packs50 .pad{padding-top:4px}}
  </style>`)
  const el=id=>dlg.querySelector('#'+id)
  document.head.insertAdjacentHTML('beforeend',`<style>
  /* Learning resources and practice share one set of spacing and states. */
  #packs50{width:min(980px,96vw);border:1px solid #dce4f0;box-shadow:0 18px 68px #0d234729}
  #packs50::backdrop{background:#14274666}
  #packs50 .pad{padding:16px clamp(14px,3vw,30px) 24px}
  #packs50 .pad>.bar:first-child{margin:-16px 0 14px;padding:15px 0;border-bottom:1px solid #e5ebf5;top:0;z-index:3}
  #packs50 .pad>.bar:first-child b{font-size:21px;letter-spacing:.01em;overflow-wrap:anywhere;line-height:1.45}
  #packs50 .bar button,#packs50 .bar a{min-height:36px;padding:6px 12px;font-size:14px;font-weight:600}
  #packs50 :is(button,a,input,select,summary):focus-visible{outline:3px solid #a5c0ff;outline-offset:2px}
  #packs50 .bar button:hover:not(.primary,.danger),#packs50 button:hover:not(:disabled,.primary,[aria-pressed=true]){background:#f2f6ff;border-color:#b6c8f4}
  #packs50 button:disabled{opacity:.56;cursor:default}
  #packs50 .stat61{color:#136b5a;font-weight:600;margin-top:5px}
  #packs50 .study61>.stat61{display:flex;flex-wrap:wrap;gap:18px;align-items:center;margin:18px 0}
  #packs50 progress{flex:1 1 140px;height:10px;accent-color:#0c927c}
  #packs50 .filters61,#packs50 .actions61,#packs50 .pages61,#packs50 #modes61{display:flex;gap:9px;align-items:center;flex-wrap:wrap}
  #packs50 .filters61{padding-bottom:15px}
  #packs50 .filters61 input{width:175px;flex:1 1 150px}
  #packs50 #modes61{gap:3px;background:#f1f4fa;padding:4px;border-radius:10px}
  #packs50 #modes61 button{background:transparent;border:0;color:#475e7f;font-size:14px;padding:7px 12px}
  #packs50 #modes61 [aria-pressed=true]{color:#2056d1;font-weight:700;background:#fff;box-shadow:0 1px 4px #1b396523}
  #packs50 .pages61{justify-content:center;color:#536988;font-size:14px;margin:14px auto}
  #packs50 [hidden]{display:none!important}
  #packs50 .lesson61{padding:20px 0}
  #packs50 .lesson61 h3{white-space:pre-wrap;font-size:18px;margin:6px 0;font-weight:650;line-height:1.7}
  #packs50 .lesson61 details{margin:9px 0}
  #packs50 .lesson61 summary{min-height:31px;line-height:2}
  #packs50 .answer{border-radius:10px;line-height:1.85}
  #packs50 .answer p{margin:6px 0;color:#344e73}
  #packs50 .trap61{color:#924e0a}
  #packs50 .actions61 button{font-weight:600;font-size:14px;padding:8px 15px}
  #packs50 .actions61 [data-mark]{background:#225de4;color:#fff;border-color:#225de4}
  #packs50 .actions61 [data-mark][aria-pressed=true]{background:#e6f6ef;color:#086a50;border-color:#badfce}
  #packs50 .actions61 [data-review][aria-pressed=true]{background:#fff4d8;color:#8b4d04;border-color:#efcb94}
  #packs50 .empty61{text-align:center;padding:40px 4px}
  #packs50 .study61 #notice50:not(:empty){position:sticky;top:66px;background:#f1f6ff;color:#234d9f;padding:8px 12px;border-radius:8px;z-index:2}
  #packs50 .categories84{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0 6px}
  #packs50 .categories84 button{font-size:15px;min-height:44px;padding:6px 14px;font-weight:600;line-height:1.4}
  #packs50 .categories84 button span{font-size:13px;font-weight:500;margin-left:3px;font-variant-numeric:tabular-nums}
  #packs50 .categories84 button[aria-pressed=true]{background:var(--jt-brand,#215bea);color:white;border-color:var(--jt-brand,#215bea)}
  #packs50 .tag84{color:var(--jt-brand,#215bea);font-size:14px;font-weight:600}
  #packs50 [data-kind84],#packs50 #kind51{font-size:14px;min-height:40px;max-width:100%;padding:6px}
  #packs50 #notice50:empty{margin:0}
  #packs50 .resourceTitle61{overflow-wrap:anywhere}
  #packs50 .bar.line strong{overflow-wrap:anywhere}
  @media(max-width:560px){
    #packs50 .categories84 button{font-size:14px;padding:6px 10px;flex:1 0 auto}
    #packs50 .bar.line>div:first-child{flex-basis:100%}
    #packs50 [data-kind84],#packs50 #kind51{min-height:44px}
  }
  #packs50 .bar .resourceTitle61{font-size:18px;flex:1 1 180px}
  #packs50 #find61{max-width:260px;flex:1 1 130px}
  @media(max-width:650px){
    #packs50 .pad>.bar:first-child{position:static}
    #packs50 .study61 #notice50:not(:empty){top:0}
    #packs50 .study61>.bar:first-child>b{order:2;flex-basis:100%}
    #packs50 .study61 #exit61{margin-left:auto}
    #packs50 #modes61{width:100%;gap:1px}
    #packs50 #modes61 button{font-size:13px;flex:1 1 auto;padding:8px 4px}
    #packs50 .bar button,#packs50 .filters61 button{min-height:40px}
    #packs50 .lesson61 h3{font-size:17px}
    #packs50 .pages61{gap:6px}
    #packs50 .pad .bar input:not([type=checkbox]){min-width:0;max-width:100%}
  }
</style>`)
  const student=()=>typeof student24!=='undefined' && (student24.active()||guard29.visitor)
  let rows=[],g,t,s,e,all=false,busy=false
  function edition(){
    const record=pupil27.read()
    const picked=g===profileGrade45()&&s===record.subject47?record.edition:''
    return prefs()[g]?.versions?.[s]||(g===profileGrade45()&&typeof books47!=='undefined'&&books47.chosen(s)?.edition)||(picked&&picked!=='跟随学校教材'?picked:'通用')
  }
  async function marks(){
    if(guard29.visitor)return
    const fresh=await api('packs/marks'),bag=get11('prefs')
    for(const k of Object.keys(bag))if(k.startsWith('pack50:'))delete bag[k]
    Object.assign(bag,fresh)
  }
  const prefs=()=>get11('prefs').packs50||{}
  function selectGrade(value) {
    g=value
    const selected=prefs()[g]||{}
    t=selected.term||'上学期';s=selected.subject||(g===profileGrade45()&&pupil27.read().subject47)||'数学';e=edition()
  }
  const status=msg=>{if(el('notice50'))el('notice50').textContent=msg}
  async function run(fn) {
    if(busy)return
    busy=true
    try{await fn()}catch(error){status(error.message)}finally{busy=false}
  }
  const fileURL=m=>'/api/packs/file/'+encodeURIComponent(m.id)
  const doneKey=(m,i)=>'pack50:'+m.id+':'+m.version+':'+i
  const marked=(m,i)=>!!get11('prefs')[doneKey(m,i)]
  let quick81=""
  async function open(action){
    quick81=!student()&&["mount","file"].includes(action)?action:""
    if(!familyState47||!navReady13)return tip('请先连接家庭资料库。')
    if(!dlg.open)dlg.showModal()
    dlg.innerHTML='<div class="pad"><button onclick="this.closest(\'dialog\').close()">关闭</button><p id="notice50">正在读取本机资源…</p></div>'
    catalog61={q:'',page:0};filter84='';selectGrade(profileGrade45());compact84=all=action==='shelf';await refreshFolders()
    await run(async()=>{rows=await api('packs');await Promise.all([marks(),loadLabels84()]);draw()})
  }
  window.openPacks50=open
  // Directory handles are kept by the current browser, never sent to the server.
  let folders=[],mountError='',previewUrl=''
  function releasePreview(){
    if(previewUrl)URL.revokeObjectURL(previewUrl)
    previewUrl=''
  }
  dlg.addEventListener('close',releasePreview)
  async function folderDB(action,value){
    const db=await new Promise((resolve,reject)=>{
      const r=indexedDB.open('family-local-folders',1)
      r.onupgradeneeded=()=>r.result.createObjectStore('folders',{keyPath:'id'})
      r.onsuccess=()=>resolve(r.result)
      r.onerror=()=>reject(r.error)
    })
    try{
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('folders',action==='getAll'?'readonly':'readwrite')
        const store=tx.objectStore('folders')
        const req=action==='getAll'?store.getAll():store[action](value)
        tx.oncomplete=()=>resolve(req.result)
        tx.onabort=()=>reject(tx.error)
      })
    }finally{db.close()}
  }
  async function refreshFolders(){
    try{folders=await folderDB('getAll');mountError=''}
    catch{folders=[];mountError='当前浏览器无法保存目录，请使用离线导入。'}
  }
  function provenance(){
    return {source:el('source52')?.value||'个人自备',provider:el('provider52')?.value.trim()||'',terms:el('terms52')?.value.trim()||''}
  }
  function credit(m){
    const notes=[m.source||'来源未登记',m.provider,m.terms,m.publisher?'发布者：'+m.publisher:'',m.licenseNote?'资源声明：'+m.licenseNote:'']
    return '<small style="overflow-wrap:anywhere">'+notes.filter(Boolean).map(esc).join(' · ')+'</small>'
  }
  function sourceForm(){
    if(student())return ''
    return `<details class="line"><summary>资料来源与许可登记（可选）</summary>
    <small>用于本次挂载或导入。购买使用权不代表取得转售权。请勿填写订单号、账号或密钥。</small>
    <div class="bar"><label>来源<select id="source52">${options(['个人自备','正版购买','机构授权','开放许可','原创自制'],'个人自备')}</select></label>
    <label>出版方或机构<input id="provider52" maxlength="100" placeholder="选填"></label></div>
    <label>使用范围<input id="terms52" maxlength="300" placeholder="例如：仅供本人学习，禁止转发"></label>
    <small>仅对声明为本人原创的导入资料提供导出按钮。登记信息用于提示，系统不会自动认定授权有效。</small></details>`
  }
  const linkKey=m=>'folder53:'+m.id
  const active=m=>get11('prefs')[linkKey(m)]
  const matchesScope=(m,g,t,s,e)=>m.grade===g&&m.term===t&&m.subject===s&&(e==='通用'||m.edition==='通用'||m.edition===e)
  const titles53=(grade,subject,edition)=>{
    if(grade!==profileGrade45())return []
    const chosen=typeof books47!=='undefined'&&books47.chosen(subject)
    if(chosen&&(chosen.edition===edition||edition==='通用'))return chosen.chapters
    if(grade==='七年级'&&typeof coach29!=='undefined')return coach29.library34?.books47?.find(b=>b.name===subject&&b.edition===edition)?.chapters||[]
    return []
  }
  function linkForm(m){
    dlg.scrollTop=0
    const prev=active(m),name=m.handle.name
    const gs=[...'一二三四五六七八九'].map((a,i)=>['('+a+'年级|'+(i+1)+'年级|'+a+'[上下]'+(i>=6?'|初'+('一二三'[i-6]):'')+')',a+'年级']).concat([['高一','高一'],['高二','高二'],['高三','高三']])
    const guess=gs.find(([p])=>new RegExp(p).test(name))?.[1]
    const grade=prev?.grade||guess||m.grade
    const sub=prev?.subject||subjects50.find(k=>name.includes(k))||m.subject
    const term=prev?.term||(/下学期|下册|[一二三四五六七八九]下/.test(name)?'下学期':/上学期|上册|[一二三四五六七八九]上/.test(name)?'上学期':m.term)
    const choices=[...new Set(['通用','华东师大版（2024）','人教版','北师大版','统编版','外研版','湘教版','浙教版','苏教版','苏科版',m.edition,...rows.map(x=>x.edition)])]
    const ed=prev?.edition||choices.find(x=>x!=='通用'&&name.includes(x.split('（')[0]))||prefs()[grade]?.versions?.[sub]||m.edition
    dlg.innerHTML='<div class="pad"><div class="bar"><b>确认资源归属</b><button id="return53">返回</button></div><h2>'+esc(name)+'</h2><p>使用人 · '+esc(pupil27.read().name||'当前孩子')+'　请核对目录名匹配的结果。</p><div class="bar">'+
      '<label>年级<select id="g53">'+options(years,grade)+'</select></label><label>学期<select id="t53">'+options(['上学期','下学期'],term)+'</select></label><label>学科<select id="s53">'+options([...new Set([...subjects50,m.subject,sub])],sub)+'</select></label>'+
      '<label>教材版本<input id="e53" value="'+esc(ed)+'" list="books53" maxlength="60"><datalist id="books53">'+options(choices,ed)+'</datalist></label></div>'+
      '<p><label>对应章节（不填则用于整册）<input id="ch53" list="chs53" maxlength="120" placeholder="输入章节名，或从目录中选择"><datalist id="chs53"></datalist></label></p><small id="where53"></small><p id="notice50" role="status"></p><div class="bar"><button id="activate53" class="primary">确认激活</button>'+(prev?'<button id="off53">取消激活</button>':'')+'</div></div>'
    const fields=()=>({name,grade:el('g53').value,term:el('t53').value,subject:el('s53').value,edition:el('e53').value.trim()||'通用',chapter:el('ch53').value.trim()})
    function preview(){
      const v=fields(),titles=titles53(v.grade,v.subject,v.edition)
      el('chs53').innerHTML=options(titles,'')
      if(!el('ch53').value)el('ch53').value=titles.find(x=>name.includes(x))||''
      const chapter=el('ch53').value.trim()
      el('where53').textContent='激活后显示在「学科资料」的'+v.subject+'页和对应教材下。'+(v.grade!==profileGrade45()?'切换到'+v.grade+'时显示。':'')+(chapter&&!titles.includes(chapter)?'还没有同名教材章节，先按自填章节归类。':'')
    }
    el('ch53').value=prev?.chapter||''
    for(const id of ['g53','t53','s53','e53'])el(id).onchange=()=>{el('ch53').value='';preview()}
    el('ch53').onchange=preview;preview()
    el('return53').onclick=()=>draw()
    async function save(v){
      if(!pupil27.read().name){dlg.close();return hub47.setup()}
      await hub47.manage53(async pin=>{
        await api('packs/bind',{id:m.id,link:v,pin})
        get11('prefs')[linkKey(m)]=v
        if(v){g=v.grade;t=v.term;s=v.subject;e=v.edition;all=false;filter84='';catalog61={q:'',page:0}}
        draw(v?'已为'+pupil27.read().name+'激活 · '+[g,t,s,e,v.chapter].filter(Boolean).join(' · '):'已取消当前孩子的激活，进度保留。')
        refreshLinks()
      })
    }
    el('activate53').onclick=()=>run(()=>save(fields()))
    if(el('off53'))el('off53').onclick=()=>run(()=>save(null))
  }
  function folderRow(m,i){
    const a=active(m),z=a||m
    if(student()&&!a||!all&&!matchesScope(z,g,t,s,e))return ''
    const action=student()?'':'<button data-bind="'+i+'">'+(a?'调整匹配':'匹配并激活')+'</button><button data-detach="'+i+'">解除挂载</button>'
    return '<div class="bar line"><div><strong>'+esc(m.handle.name)+'</strong><small>'+[a?'已激活':'待激活',z.grade,z.term,z.subject,z.edition,z.chapter].filter(Boolean).map(esc).join(' · ')+'</small>'+credit(m)+'</div>'+label84(m,i,true)+'<button data-browse="'+i+'">'+(a?'浏览资料':'预览')+'</button>'+action+'</div>'
  }
  let lastContext
  async function showLinks(root,subject='',edition='',chapter=''){
    if(!root)return
    lastContext=[root,subject,edition,chapter]
    root.querySelector('[data-links53]')?.remove()
    if(guard29.visitor)return
    const grade=profileGrade45(),terms=prefs()[grade]||{}
    const links=Object.entries(get11('prefs')).filter(([k,v])=>k.startsWith('folder53:')&&v&&v.grade===grade&&
      (!subject||v.subject===subject)&&(!edition||v.edition==='通用'||v.edition===edition)&&(!chapter||!v.chapter||v.chapter===chapter))
    if(!links.length)return
    const panel=document.createElement('section')
    panel.className='panel47 paper11';panel.dataset.links53='1'
    panel.innerHTML='<h2>配套资料</h2>'
    for(const [key,v] of links){
      const btn=document.createElement('button')
      btn.type='button';btn.textContent=[v.subject,v.term,v.edition,v.chapter,v.name].filter(Boolean).join(' · ')
      btn.style.cssText='margin:5px;max-width:100%;white-space:normal;text-align:left;overflow-wrap:anywhere'
      btn.onclick=async()=>{
        try{
          const m=(await folderDB('getAll')).find(f=>linkKey(f)===key)
          if(!m)throw Error('请在当前浏览器重新挂载并确认这份资料。')
          await openFolder(m)
        }catch(err){await open();status(err.message)}
      }
      panel.append(btn)
    }
    const title=root.querySelector('#picked47,.head34,.head14,.top47')
    if(title)title.after(panel);else root.prepend(panel)
  }
  function refreshLinks(){if(lastContext?.[0]?.isConnected)showLinks(...lastContext)}
  window.showLinks53=showLinks
  async function openFolder(m){
    if(m.handle.requestPermission&&await m.handle.requestPermission({mode:'read'})!=='granted')throw Error('请允许读取，或重新选择资料夹。')
    if(!dlg.open){
      dlg.showModal()
      selectGrade(profileGrade45());all=false
      filter84='';catalog61={q:'',page:0};await refreshFolders();rows=await api('packs');await loadLabels84()
    }
    await browse(m,[m.handle])
  }

  function mountPanel(matches){
    return `<section class="line"><div class="bar"><b>挂载资料夹</b>${student()?'':'<button id="mount51" class="primary">选择 U 盘或本机文件夹</button>'}</div>
    <small>只读打开，原文件不复制到资料库。请只选择有权使用的学习资料目录，不要选择整个磁盘。目录授权保存在当前浏览器。文件夹名称和学习范围会记入本机换机清单。</small>
    <small>${esc(mountError)}</small>
    ${folders.map((m,i)=>matches.has(m)?folderRow(m,i):'').join('')}
    ${folders.length&&!all?'<small>查看其他学期或学科的资料夹，请点「管理全部已安装」。</small>':''}</section>`
  }
  async function keepFolderHints(){
    const hints=folders.map(m=>({grade:m.grade,subject:m.subject,term:m.term,edition:m.edition,name:m.handle.name}))
    const previous=get11('prefs').folderHints52||[]
    const unique=[...new Map([...previous,...hints].map(h=>[JSON.stringify(h),h])).values()]
    await api('progress',{[ids11.prefs]:{folderHints52:unique}})
    get11('prefs').folderHints52=unique
  }
  function mountEvents(){
    const mount=async incoming=>{
      if(student())return
      const target=el('mount51')
      if(!incoming&&!window.showDirectoryPicker)throw Error('请在电脑端 Edge 或 Chrome 中打开本机版，或改用离线导入。')
      let handle
      try{handle=await (incoming||window.showDirectoryPicker({mode:'read',id:'family-study'}))}
      catch(err){if(err.name==='AbortError')return;throw err}
      if(student()||!dlg.open||!target?.isConnected)return
      if(!handle||handle.kind&&handle.kind!=='directory')throw Error('请点击选择文件夹，只读挂载。')
      if(incoming&&!confirm('只读挂载“'+handle.name+'”到 '+g+' · '+t+' · '+s+'？不会复制文件。'))return
      for(const old of folders){
        if(old.grade===g&&old.term===t&&old.subject===s&&old.edition===e&&await old.handle.isSameEntry(handle))throw Error('当前范围已挂载这个文件夹。')
      }
      const m={id:crypto.randomUUID(),handle,grade:g,term:t,subject:s,edition:e,...provenance()}
      await folderDB('put',m)
      await refreshFolders();await keepFolderHints();linkForm(m)
    }
    if(el('mount51')){
      el('mount51').onclick=()=>run(()=>mount())
      if(el('file50'))el('file50').mount97=promise=>{
        if(busy){promise.catch(()=>{});return status('请等当前操作结束再拖入。')}
        run(()=>mount(promise))
      }
    }
    dlg.querySelectorAll('[data-bind]').forEach(b=>b.onclick=()=>linkForm(folders[b.dataset.bind]))
    dlg.querySelectorAll('[data-detach]').forEach(b=>b.onclick=()=>run(async()=>{
      const m=folders[b.dataset.detach]
      if(!confirm('移除本浏览器中全家共用的“'+m.handle.name+'”入口？原文件保留，其他孩子需要重新挂载。'))return
      await hub47.manage53(async pin=>{await api('packs/bind',{id:m.id,link:null,pin});delete get11('prefs')[linkKey(m)];refreshLinks()
      await folderDB('delete',m.id);await refreshFolders()
      get11('prefs').folderHints52=(get11('prefs').folderHints52||[]).filter(h=>!(h.name===m.handle.name&&h.grade===m.grade&&h.term===m.term&&h.subject===m.subject&&h.edition===m.edition))
      await keepFolderHints();draw('已解除挂载，原文件保留。')})
    }))
    dlg.querySelectorAll('[data-browse]').forEach(b=>b.onclick=()=>run(async()=>{
      const m=folders[b.dataset.browse]
      if(m.handle.requestPermission&&await m.handle.requestPermission({mode:'read'})!=='granted')throw Error('请允许读取，或重新选择资料夹。')
      await browse(m,[m.handle])
    }))
  }
  const media51={mp4:'video/mp4',webm:'video/webm',mp3:'audio/mpeg',wav:'audio/wav',m4a:'audio/mp4',pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',json:'application/json'}
  const extension51=name=>name.split('.').pop().toLowerCase()
  async function browse(m,stack){
    releasePreview()
    const items=[]
    try{
      for await(const h of stack.at(-1).values()){
        if(h.kind==='directory'||Object.hasOwn(media51,extension51(h.name)))items.push(h)
      }
    }catch{throw Error('无法读取资料夹，请检查 U 盘是否连接、盘符是否变化，再重新打开或重新挂载。')}
    if(!dlg.open)return
    items.sort((a,b)=>a.kind.localeCompare(b.kind)||a.name.localeCompare(b.name,'zh',{numeric:true}))
    const back=()=>draw()
    dlg.innerHTML=`<div class="pad"><div class="bar"><b>只读浏览</b><button id="return51">资源中心</button></div><p style="overflow-wrap:anywhere">${stack.map(h=>esc(h.name)).join(' / ')}</p>
      ${stack.length>1?'<button id="up51">上一级</button>':''}<div class="bar"><input id="find51" placeholder="搜索当前目录" aria-label="搜索当前目录"><select id="kind51" aria-label="当前目录分类"><option value="">全部类型</option>${options(kinds84,'')}</select></div><p id="notice50" role="status"></p><div id="items51"></div></div>`
    el('return51').onclick=back
    if(el('up51'))el('up51').onclick=()=>run(()=>browse(m,stack.slice(0,-1)))
    function list(page=0){
      const wanted=el('kind51').value,term=normalize84(el('find51').value.trim())
      const matches=items.filter(x=>normalize84(x.name).includes(term)&&(!wanted||x.kind==='directory'||inferred84(x)===wanted))
      const entries=matches.slice(page*50,page*50+50)
      el('items51').innerHTML=entries.map((x,i)=>`<div class="bar line"><div>${esc(x.name)}<small>${x.kind==='directory'?'文件夹':inferred84(x)}</small></div><button data-item="${i}">${x.kind==='directory'?'进入':'打开'}</button></div>`).join('')||'当前目录没有匹配的资料。支持 PDF、音视频、图片和 JSON 练习包。'
      el('items51').insertAdjacentHTML('beforeend',`${page?'<button id="prev51">上一页</button>':''}${matches.length>(page+1)*50?'<button id="next51">下一页</button>':''}`)
      if(el('prev51'))el('prev51').onclick=()=>list(page-1)
      if(el('next51'))el('next51').onclick=()=>list(page+1)
      dlg.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>run(async()=>{
        const h=entries[b.dataset.item]
        if(h.kind==='directory')return browse(m,[...stack,h])
        let file
        try{file=await h.getFile()}catch{throw Error('文件已移动或设备离线，请重新连接后重试。')}
        const ext=extension51(h.name),mime=media51[ext]
        if(ext==='json'){
          if(file.size>4194304)throw Error('练习包不能超过 4 MB')
          const bytes=await file.arrayBuffer()
          const pack=JSON.parse(new TextDecoder().decode(bytes))
          if(!Array.isArray(pack?.lessons)||!pack.lessons.length||pack.lessons.length>2000||!pack.lessons.every(x=>typeof x?.question==='string'&&typeof x.answer==='string'))throw Error('这不是家有同桌练习包。')
          const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
          return read({...m,id:'disk-'+hash,version:1,title:pack.title||file.name},pack,()=>run(()=>browse(m,stack)))
        }
        const tag=mime.startsWith('audio')?'audio':mime.startsWith('video')?'video':ext==='pdf'?'iframe':'img'
        const view=document.createElement(tag)
        previewUrl=URL.createObjectURL(file.slice(0,file.size,mime))
        view.src=previewUrl;view.controls=true;view.style.cssText='display:block;width:100%;max-height:68vh;border:0;object-fit:contain'
        if(tag==='iframe')view.style.height='68vh'
        view.onerror=()=>status('无法读取，请检查设备及文件格式。')
        dlg.innerHTML=`<div class="pad"><button id="back51">返回资料夹</button><p style="overflow-wrap:anywhere">${esc(file.name)} · ${size(file.size)}</p><div id="notice50" role="status"></div><div id="viewer51"></div></div>`
        el('viewer51').append(view)
        el('back51').onclick=()=>run(async()=>{try{await browse(m,stack)}catch(err){draw(err.message)}})
      }))
    }
    el('kind51').onchange=()=>list();el('find51').oninput=()=>list()
    list()
  }

  function institutionPanel(){
    let saved={}
    try{saved=JSON.parse(localStorage.getItem('questionBank50')||'{}')||{}}catch{}
    return `<details id="bank50"><summary>接入机构题库 · MCP</summary>
    <small>默认关闭。仅对接你有权使用的检索服务。平台网页、下载地址不是 MCP 服务。</small>
    <label>机构 MCP 地址<input id="server50" placeholder="https://机构域名/mcp" value="${esc(saved.url)}"></label>
    <label>访问令牌（选填，不保存）<input id="token50" type="password" autocomplete="off"></label>
    <label>检索工具名称<input id="tool50" value="${esc(saved.tool||'search_questions')}"></label>
    <div class="bar"><button id="list50">检测可用工具</button><button id="keep50">在此浏览器记住地址和工具</button><button id="forget50">清除配置</button></div>
    <p id="tools50" role="status"></p>
    <label>知识点<input id="query50" maxlength="80" placeholder="例如 一次函数"></label>
    <small>仅发送当前筛选的年级、学科、知识点及题数（最多 10 题）。结果只在本次查看，不自动入库。</small>
    <button id="search50" class="primary">向机构检索</button><div id="results50"></div></details>
    <details><summary>公共教育资源入口</summary>
    <p><a href="https://basic.smartedu.cn/" target="_blank" rel="noreferrer">国家中小学智慧教育平台 ↗</a></p>
    <p><a href="https://data.sh.gov.cn/" target="_blank" rel="noreferrer">上海市公共数据开放平台 ↗</a></p>
    <small>仅为外部入口。请在原站确认开放条件和使用范围。未预装、未代为抓取，未确认有官方 MCP 接口。</small></details>`
  }
  function setupBank(){
    const config=()=>{
      const u=new URL(el('server50').value.trim())
      if((u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))||u.username||u.password||u.hash||u.search)throw Error('请使用 HTTPS 或本机 HTTP 地址，不要在地址中填写密钥')
      return {url:u.href,tool:el('tool50').value.trim()}
    }
    el('keep50').onclick=()=>run(async()=>{localStorage.setItem('questionBank50',JSON.stringify(config()));status('已记住地址和工具，不保存令牌')})
    el('forget50').onclick=()=>{localStorage.removeItem('questionBank50');draw('已清除本浏览器题库配置')}
    const request=async search=>{
      const {url,tool}=config(),query=el('query50').value.trim(),key=el('token50').value.trim()
      if(search&&(!query||!tool))throw Error('请填写工具名称和知识点')
      if(!confirm('确认连接 '+url+' ？'+(search?'\n检索 '+g+' · '+s+' · '+query:'\n仅检测工具列表')+(key?'\n将携带此次填写的访问令牌。':'')))return
      const box=el('results50'),info=el('tools50')
      box.replaceChildren();info.textContent='正在连接…'
      const headers={'Accept':'application/json, text/event-stream','Content-Type':'application/json'}
      if(key)headers.Authorization='Bearer '+key
      let id=0
      async function rpc(method,params,notify=false){
        const body={jsonrpc:'2.0',method,params}
        if(!notify)body.id=++id
        const r=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(20000)})
        if(!r.ok)throw Error('机构服务返回 HTTP '+r.status)
        if(notify)return
        const session=r.headers.get('Mcp-Session-Id')
        if(session)headers['Mcp-Session-Id']=session
        const reader=r.body.pipeThrough(new TextDecoderStream()).getReader()
        const eventStream=r.headers.get('content-type')?.includes('text/event-stream')
        let buf='',total=0
        try{
          while(true){
            const {value='',done}=await reader.read()
            total+=value.length
            if(total>1500000)throw Error('机构响应过大，请缩小检索范围')
            buf+=value
            if(!eventStream&&!done)continue
            const frames=eventStream?buf.split(/\r?\n\r?\n/):[buf]
            if(eventStream&&!done)buf=frames.pop()
            for(const frame of frames){
              const line=eventStream?frame.split(/\r?\n/).filter(x=>x.startsWith('data:')).map(x=>x.slice(5)).join('\n'):frame
              if(!line.trim())continue
              const msg=JSON.parse(line)
              if(msg.id!==body.id)continue
              if(msg.error||msg.result?.isError)throw Error('工具调用失败，请核对权限和参数约定')
              return msg.result
            }
            if(done)throw Error('机构未返回匹配的 MCP 响应')
          }
        }finally{await reader.cancel()}
      }
      try{
        const hello=await rpc('initialize',{protocolVersion:'2025-06-18',capabilities:{},clientInfo:{name:'family-tutor',version:'1.0'}})
        if(!['2025-03-26','2025-06-18','2025-11-25'].includes(hello.protocolVersion))throw Error('不支持此协议版本')
        headers['MCP-Protocol-Version']=hello.protocolVersion
        await rpc('notifications/initialized',{},true)
        const list=(await rpc('tools/list',{})).tools
        info.textContent='可用工具：'+list.map(x=>x.name).join('、')
        if(!search)return
        if(!list.some(x=>x.name===tool))throw Error('未找到所选检索工具')
        const result=await rpc('tools/call',{name:tool,arguments:{grade:g,subject:s,query,limit:10}})
        const data=result.structuredContent??JSON.parse(result.content.find(x=>x.type==='text').text)
        const items=Array.isArray(data)?data:data.questions
        if(!Array.isArray(items))throw Error('机构返回格式不符，需适配 questions 字段')
        box.innerHTML=items.slice(0,10).map((x,i)=>`<section class="line"><strong>${i+1}. ${esc(x.question||x.stem)}</strong>${(Array.isArray(x.options)?x.options:[]).map(v=>'<div>'+esc(v)+'</div>').join('')}<details><summary>答案与解析</summary><div class="answer">${esc(x.answer)}<br>${esc(x.explanation||x.solution)}</div></details></section>`).join('')||'未找到题目'
      }catch(err){info.textContent='连接或读取失败，请检查地址、跨域配置和服务协议。';throw err}
    }
    el('list50').onclick=()=>run(()=>request(false))
    el('search50').onclick=()=>run(()=>request(true))
  }

  // 中文示范独立于可选数据包。按目标题、前置题、变式复测的顺序练习。
  const graphKey59='marble-v1-20261102'
  const tracks59=[
    ['数学','分数比较',[
      ['IfEgu0X449','同分母比较','同样大的饼各平均分成 8 份，哪一份多？','5/8','3/8','同一整体平均分成八份，每份一样大。拿五份比拿三份多。','哪一个更小？','2/7','4/7'],
      ['HnKbuCliNS','同分子比较','比较 3/5 和 3/8，哪个大？','3/5','3/8','同一张纸分得越细，每一份越小。同样取三份，五分之三更大。','哪一个更大？','2/3','2/9'],
      ['SXbZ3bC9z7','异分母比较','3/4 和 5/8，哪个大？','3/4','5/8','把每个四分之一再分成两份，3/4 就是 6/8，比 5/8 多 1/8。','5/6 和 7/9，哪个大？','5/6','7/9','通分后是 15/18 和 14/18。']]],
    ['科学','食物链与能量',[
      ['13CtLTcWUB','动物的食性','兔子主要吃青草，按食性怎么分？','食草动物','食肉动物','按主要食物判断，主要吃植物的是食草动物。','老鹰主要捕食小动物，属于哪一类？','食肉动物','食草动物'],
      ['EygMHKs8Ed','简单食物链','蚱蜢吃草，青蛙吃蚱蜢。箭头表示能量流向，选哪一条？','草 → 蚱蜢 → 青蛙','青蛙 → 蚱蜢 → 草','能量从被吃的生物传给吃它的生物。先找到植物，接着找谁吃它。','兔子吃草，狐狸吃兔子。选出正确顺序。','草 → 兔 → 狐狸','狐狸 → 兔 → 草'],
      ['oB-L8EVdIP','食物链与能量传递','在草 → 兔 → 狐狸中，兔子直接从哪里获得食物中的能量？','草','狐狸','沿箭头向前找一环。草储存能量，兔子吃草获得其中一部分，狐狸再从兔子获得能量。','在水草 → 小鱼 → 大鱼中，谁是生产者？','水草','小鱼','水草可以通过光合作用制造有机物。']]],
    ['编程','嵌套循环',[
      ['sPV503BQnI','顺序执行','角色先前进 4 步，再后退 1 步，离起点几步？','3 步','5 步','按积木顺序执行，先到 4，再退到 3。','先向右 6 步，再向左 2 步，离起点几步？','4 步','8 步'],
      ['6XbAmdmjDb','单层循环','重复 4 次，每次移动 3 步。一共移动几步？','12 步','7 步','把循环展开就是 3 + 3 + 3 + 3。','重复 5 次，每次画 2 个圆，共画几个？','10 个','7 个'],
      ['JTuhd-cPiV','嵌套循环','外层重复 3 次，每一轮内层都打印 4 次。一共打印几次？','12 次','7 次','外层每走一轮，内层都会完整执行。三轮分别打印 4、4、4 次。','外层 4 次，内层每轮画 5 个点，共画几个？','20 个','9 个','每轮 5 个点，共 4 轮，4 × 5 = 20。']]]
  ]
  const names59=new Map(tracks59.flatMap(x=>x[2].map(q=>['mt_'+q[0],q[1]])))
  const subjects59={'Mathematics':'数学','Science':'科学','Computing':'编程','English':'英语','Geography':'地理','History':'历史','Life Skills':'生活技能','Learning to Learn':'学习方法','Français':'法语','Art & Design':'美术设计','Performing Arts':'表演艺术','Personal & Social Development':'个人与社会发展'}
  async function graph59(){
    await marks()
    const asset=rows.find(x=>x.id===graphKey59)
    const bag=get11('prefs')
    const key=i=>'pack50:diagnose59:1:'+i
    const shell=(title,body,go=menu)=>{
      dlg.innerHTML=`<div class="pad"><div class="bar"><b>${esc(title)}</b><button id="prev59">返回</button><button id="close59">关闭</button></div><p id="notice50" role="status"></p>${body}</div>`
      el('prev59').onclick=go
      el('close59').onclick=()=>dlg.close()
      dlg.scrollTop=0
    }
    function menu(){
      shell('知识图谱 · 找到卡住的那一步',`<small>从最后一项开始试。答错后向前查，补完再换一道题验证。记录只代表本次练习表现。</small>
        ${window.familyMath7?'<section class="line"><div class="bar"><b>七年级数学 · 知识地图</b><button id="math61" class="primary">从薄弱点开始</button></div><small>选一个知识点，回查基础，再换题复测。可从错题本回到原题。</small></section>':''}
        ${tracks59.map(([sub,title,path],i)=>`<section class="line"><div class="bar"><b>${sub} · ${title}</b><button class="primary" data-go59="${i}">${bag[key(i)]?'再练一次':'开始诊断'}</button></div>
        <p>${path.map(q=>'<button data-node59="mt_'+q[0]+'">'+q[1]+'</button>').join(' → ')}</p><small>${bag[key(i)]?'上次通过目标题':'目标题待验证'} · 这条示范路径只列出部分前置知识。</small></section>`).join('')}
        <section class="line"><b>Marble 原始图谱</b><p>${asset?'<button id="search59" class="primary">浏览 1,810 个知识点</button>':'完整图谱为可选包。返回资源中心，导入 Marble-1810.json 即可使用。'}</p><small>中文练习为本地编写，路径参考 Marble Skill Taxonomy v1。关联依据为概念，未按中国教材逐册审定。原库说明为英文。</small></section>`,()=>draw())
      if(el('math61'))el('math61').onclick=()=>window.familyMath7.open()
      dlg.querySelectorAll('[data-go59]').forEach(b=>b.onclick=()=>quiz(+b.dataset.go59,2,false))
      dlg.querySelectorAll('[data-node59]').forEach(b=>b.onclick=()=>{
        if(asset)return run(()=>explore(b.dataset.node59))
        const i=tracks59.findIndex(t=>t[2].some(q=>'mt_'+q[0]===b.dataset.node59))
        if(i>=0)quiz(i,tracks59[i][2].findIndex(q=>'mt_'+q[0]===b.dataset.node59),false)
      })
      if(el('search59'))el('search59').onclick=()=>run(()=>explore())
    }
    function quiz(i,j,retest){
      const [sub,title,path]=tracks59[i],q=path[j],k=retest?6:2
      const values=[q[k+1],q[k+2]]
      if(Math.random()<.5)values.reverse()
      shell(sub+' · '+q[1],`<small>${retest?'换题复测':j===2?'目标题':'回查前置知识'}　${path.map((x,n)=>n===j?'<b>'+x[1]+'</b>':x[1]).join(' → ')}</small><h2 style="margin:24px 0">${q[k]}</h2>
        <div class="bar">${values.map((v,n)=>'<button data-answer59="'+n+'">'+v+'</button>').join('')}</div><section id="feedback59" aria-live="polite"></section>`)
      dlg.querySelectorAll('[data-answer59]').forEach(b=>b.onclick=()=>run(async()=>{
        const ok=values[b.dataset.answer59]===q[k+1]
        dlg.querySelectorAll('[data-answer59]').forEach(btn=>btn.disabled=true)
        const next=ok?j+1:Math.max(0,j-1)
        const msg=ok?(j===2?'目标题答对了':'这一步答对了，回到下一步'):(next<j?'先查一查「'+path[next][1]+'」':'先把这一步练稳')
        el('feedback59').innerHTML=`<h3>${msg}</h3><p class="answer">正确答案 · ${q[k+1]}<br>${retest?["分子越小，所取的份数越少。七分之二小于七分之四。", "同样取两份，三等分中的每一份比九等分的大。", "通分后是 15/18 和 14/18。", "老鹰主要以其他动物为食。", "箭头表示食物中的能量从草传给兔，再传给狐狸。", "水草可以通过光合作用制造有机物。", "6 − 2 = 4，终点在起点右边 4 步。", "5 轮，每轮 2 个，共画 10 个。", "每轮 5 个点，共 4 轮，4 × 5 = 20。"][i*3+j]:q[5]}</p>
          <button id="next59" class="primary">${next===3?'完成并返回':next<j?'检查前置知识':'继续练习'}</button>`
        el('next59').onclick=()=>next===3?menu():quiz(i,next,next===j?!retest:next>j)
        if(j===2&&!guard29.visitor){
          await writes
          await api('progress',{[ids11.prefs]:{[key(i)]:ok}})
          bag[key(i)]=ok
        }else if(guard29.visitor)status('临时学习不保存诊断记录。')
      }))
    }
    async function explore(first){
      const pack=await api('packs/file/'+graphKey59)
      const {nodes,edges}=pack,ids=Object.keys(nodes)
      if(ids.length!==1810||asset.sha256!=='ddb5cb0cd79977934eff30657016426cbbbe3d29e2eac129c04fd0c6ff5175bf')throw Error('该图谱不是已校验版本，请使用配套数据包。')
      const name=id=>names59.get(id)||nodes[id][0]
      const children=Object.fromEntries(ids.map(id=>[id,[]]))
      for(const id of ids)for(const [p,strength,reason] of edges[id])children[p].push([id,strength,reason])
      let query='',subject='',page=0
      function link(id){return '<button data-id59="'+esc(id)+'">'+esc(name(id))+'</button>'}
      function bind(){dlg.querySelectorAll('[data-id59]').forEach(b=>b.onclick=()=>node(b.dataset.id59))}
      function node(id){
        const [en,sub,domain,desc]=nodes[id]
        const group=(label,ls)=>'<section class="line"><b>'+label+' · '+ls.length+'</b>'+ls.map(([n,_,why])=>'<p>'+link(n)+'<small>'+esc(why||'原库未提供理由')+'</small></p>').join('')+'</section>'
        const order=[],seen=new Set()
        function walk(x){if(seen.has(x))return;seen.add(x);for(const [p,k] of edges[x])if(k==='hard')walk(p);if(x!==id)order.push(x)}
        walk(id)
        shell(name(id),`<small>${esc(subjects59[sub])} · ${esc(domain)} · ${esc(id)}</small><p>${esc(en)} · ${esc(desc)}</p>
          <details><summary>按前置关系排复习顺序（${order.length}）</summary><p>这是一种可行顺序，相邻知识点不一定直接依赖。</p>${order.map(link).join(' ')}</details>
          ${group('必需基础',edges[id].filter(x=>x[1]==='hard'))}${group('辅助知识',edges[id].filter(x=>x[1]==='soft'))}
          ${group('以此为必需基础',children[id].filter(x=>x[1]==='hard'))}${group('以此为辅助知识',children[id].filter(x=>x[1]==='soft'))}`,search)
        bind()
      }
      function search(){
        shell('查找知识点',`<div class="bar"><label>学科<select id="sub59"><option value="">全部学科</option>${Object.entries(subjects59).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')}</select></label><label>名称、领域或编号<input id="q59" placeholder="例如 分数 或 fractions"></label></div><p id="list59"></p><details><summary>数据来源和许可</summary><p>${esc(pack.licenseNote)}</p>${Object.values(pack.licenses).map(l=>'<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(l)+'</pre>').join('')}</details>`)
        el('sub59').value=subject;el('q59').value=query
        function list(){
          const aliases={'分数':'fraction','小数':'decimal','百分数':'percent','周长':'perimeter','面积':'area','循环':'loop','食物链':'food chain','能量':'energy','植物':'plant','重力':'gravity','光合':'photosynthesis','水循环':'water cycle','角度':'angle','乘法':'multiplication','除法':'division','算法':'algorithm'}
          const q=query.trim().toLowerCase()
          const found=ids.filter(id=>{
            if(subject&&nodes[id][1]!==subject)return false
            const text=[id,name(id),subjects59[nodes[id][1]],...nodes[id].slice(0,3)].join(' ').toLowerCase()
            return text.includes(q)||(Object.hasOwn(aliases,q)&&text.includes(aliases[q]))
          }).sort((a,b)=>Number(names59.has(b))-Number(names59.has(a)))
          el('list59').innerHTML='<small>共 '+found.length+' 项 · 每页 20 项</small>'+found.slice(page*20,page*20+20).map(id=>'<div class="line">'+link(id)+'　'+subjects59[nodes[id][1]]+'</div>').join('')+(page?'<button id="before59">上一页</button>':'')+((page+1)*20<found.length?'<button id="after59">下一页</button>':'')
          bind()
          for(const [k,n] of [['before59',-1],['after59',1]])if(el(k))el(k).onclick=()=>{page+=n;list();dlg.scrollTop=0}
        }
        el('q59').oninput=ev=>{query=ev.target.value;page=0;list()}
        el('sub59').onchange=ev=>{subject=ev.target.value;page=0;list()}
        list()
      }
      first?node(first):search()
    }
    menu()
  }

  // Resource labels are personal to the current learner. Originals and pack manifests stay intact.
  const kinds84=['试卷','资料','字帖','音视频']
  const bucket84=ids11.packs53||ids11.prefs
  const labelKey84=m=>'shelf84:'+(m.handle?'folder:':'pack:')+m.id
  const name84=m=>m.handle?.name||m.title||m.name||''
  const normalize84=text=>String(text||'').normalize('NFKC').toLowerCase()
  const inferred84=m=>{
    const name=normalize84(name84(m))
    if(/字帖|练字|描红|临摹|书法|习字|写字本|抄写纸|田字格|米字格|硬笔|笔顺|handwriting|copybook/.test(name))return '字帖'
    if(/^(mp3|m4a|mp4|wav|ogg|webm)$/.test(m.type||extension51(name)))return '音视频'
    if(/试卷|考试|模拟卷|检测卷|测试卷|练习卷|真题|周测|月考|周考|单元测|测验|答题卡|期[中末].{0,8}卷|考卷|卷子|\b(exam|quiz|test paper)\b/.test(name))return '试卷'
    if(m.handle&&/录音|音频|视频|音视频|听力|歌曲/.test(name))return '音视频'
    return '资料'
  }
  let compact84=false,owner84,labels84={},filter84=''
  async function loadLabels84(){
    const learner=learner47
    owner84=learner;labels84={}
    if(guard29.visitor)return
    const stored=(await api('state?section=progress')).progress?.[bucket84]||{}
    if(learner!==learner47||owner84!==learner)throw Error('学习档案已切换，请重新打开资料。')
    labels84=Object.fromEntries(Object.entries(stored).filter(([k])=>k.startsWith('shelf84:')))
  }
  const category84=m=>kinds84.includes(labels84[labelKey84(m)])?labels84[labelKey84(m)]:inferred84(m)
  const inCategory84=m=>!filter84||category84(m)===filter84
  const search84=(m,term,scope=m)=>normalize84([name84(m),scope.edition,scope.grade,scope.subject,scope.chapter,m.provider,category84(m)].join(' ')).includes(term)
  function label84(m,index,folder=false){
    const code=labelKey84(m),value=labels84[code]
    if(student())return '<span class="tag84">'+category84(m)+'</span>'
    return `<select data-kind84="${folder?'folder':'pack'}" data-index84="${index}" data-key84="${esc(code)}" aria-label="${esc(name84(m))} 的分类">
      <option value="">自动 · ${inferred84(m)}</option>${options(kinds84,value)}
    </select>`
  }
  function filters84(packs,dirs){
    const counts={'':packs.length+dirs.length}
    for(const item of [...packs,...dirs]){
      const k=category84(item)
      counts[k]=(counts[k]||0)+1
    }
    return '<div class="categories84" role="group" aria-label="资料分类">'+['',...kinds84].map(k=>`<button type="button" data-filter84="${k}" aria-pressed="${k===filter84}">${k||'全部'} <span>${counts[k]||0}</span></button>`).join('')+'</div>'
  }
  function redraw84(message=''){
    const inputs=['source52','provider52','terms52','url50','hash50','find61']
    const draft=inputs.map(id=>el(id)?.value)
    const details=el('source52')?.closest('details')?.open
    draw(message)
    inputs.forEach((id,i)=>{if(el(id)&&draft[i]!==undefined)el(id).value=draft[i]})
    if(details&&el('source52'))el('source52').closest('details').open=true
  }
  function wireCategories84(visible){
    const scope=el('scope84')
    if(scope)scope.ontoggle=()=>{if(scope.isConnected)compact84=!scope.open}
    const jump=el('toMount84')
    if(jump)jump.onclick=()=>{
      const row=dlg.querySelector('[data-browse]')
      if(row){row.scrollIntoView({block:'center'});row.focus({preventScroll:true})}
    }
    for(const b of dlg.querySelectorAll('[data-filter84]'))b.onclick=()=>{
      if(busy)return
      filter84=b.dataset.filter84
      catalog61.q=el('find61').value
      catalog61.page=0
      redraw84()
      dlg.querySelector('[data-filter84][aria-pressed=true]').focus({preventScroll:true})
    }
    for(const field of dlg.querySelectorAll('[data-kind84]')){
      const item=(field.dataset.kind84==='folder'?folders:visible)[Number(field.dataset.index84)]
      const key=labelKey84(item),before=labels84[key]??null
      const reset=()=>field.value=kinds84.includes(before)?before:''
      field.onchange=()=>{
        const next=field.value||null
        if(busy||student()||owner84!==learner47||!field.isConnected||next&&!kinds84.includes(next)){reset();return}
        field.disabled=true
        const kid=owner84
        run(async()=>{
          try{
            await writes
            if(!dlg.open||!field.isConnected||student()||kid!==learner47)return
            const data={[bucket84]:{[key]:next},expected73:{key:bucket84,items:{[key]:before}}}
            if(!await api('progress',data))throw Error('未收到分类保存确认。')
            if(kid!==learner47||kid!==owner84)return
            labels84[key]=next
            ;(remember[bucket84]??={})[key]=next
            ;(prev[bucket84]??={})[key]=next
            if(!dlg.open||!field.isConnected)return
            const scroll=dlg.scrollTop
            const msg='已为当前孩子将「'+name84(item)+'」归入'+category84(item)+'。'
            redraw84(msg)
            const target=Array.from(dlg.querySelectorAll('[data-kind84]')).find(node=>node.dataset.key84===key)
            if(target){
              dlg.scrollTop=scroll
              target.focus({preventScroll:true})
            }else el('notice50').scrollIntoView({block:'center'})
          }catch(err){
            if(!dlg.open||!field.isConnected)return
            reset()
            status(err.status===409?'资料或档案已变动，请关闭后重新打开，核对分类。':'分类没有保存，请检查连接后重试。')
            el('notice50').scrollIntoView({block:'center'})
          }finally{field.disabled=false}
        })
      }
    }
  }
  let catalog61={q:'',page:0}
  function draw(message=''){
    const matches61=rows.filter(m=>all||m.id===graphKey59||(m.grade===g&&(m.term===t||m.term==='全年')&&m.subject===s&&(e==='通用'||m.edition==='通用'||m.edition===e)))
    const term61=normalize84(catalog61.q.trim())
    const results84=matches61.filter(m=>search84(m,term61))
    const mounts84=folders.filter(m=>(!student()||active(m))&&(all||matchesScope(active(m)||m,g,t,s,e))&&search84(m,term61,active(m)||m))
    const dirs84=new Set(mounts84.filter(inCategory84))
    const hit61=results84.filter(inCategory84)
    const last61=Math.max(0,Math.ceil(hit61.length/12)-1)
    catalog61.page=Math.min(catalog61.page,last61)
    const offset61=catalog61.page*12,visible=hit61.slice(offset61,offset61+12)
    const info61=packCounts61()
    const current=profileGrade45(), next=years[years.indexOf(current)+1]
    const sample={id:'starter-'+years.indexOf(g),version:1,title:g+'数学 · 一题体验',grade:g,subject:'数学',term:'全年',edition:'通用',lessons:[{question:samples[years.indexOf(g)][0],answer:samples[years.indexOf(g)][1]}]}
    dlg.innerHTML=`<div class="pad">
    <div class="bar"><b>学习资源中心</b>${student()?'':'<button id="phoneLink53">手机联动</button><button id="family53">切换孩子</button>'}<button id="graph59">知识图谱与诊断</button><button id="exit50">关闭</button></div>
    <p>当前学习 · <strong>${esc(pupil27.read().name||'尚未建档')} · ${current}</strong>　<small style="display:inline">已安装 ${rows.length} 份 · ${size(rows.reduce((v,m)=>v+m.size,0))}</small></p>
    <details id="scope84" ${compact84?'':'open'}><summary>按年级、学期或教材筛选</summary>
    <div class="bar">
    <label>年级<select id="grade50">${options(years,g)}</select></label>
    <label>学期<select id="term50">${options(['上学期','下学期'],t)}</select></label>
    <label>学科<select id="sub50">${options([...new Set([...subjects50,...rows.map(x=>x.subject)])],s)}</select></label>
    <label>教材版本<input id="ed50" list="versions50" maxlength="40" value="${esc(e)}"><datalist id="versions50">${options([...new Set(['通用','华东师大版（2024）','人教版','湘教版','华东师大版','浙教版','北师大版','苏科版','外研版','统编版',...rows.map(x=>x.edition)])])}</datalist></label>
    </div>
    <p class="bar"><button id="apply50">筛选</button>${student()?'':`<button id="save50" class="primary">设为学习范围</button>${next?'<button id="up50">升到'+next+'</button>':''}`}<button id="all50">${all?'按学习范围查看':'管理全部已安装'}</button></p>
    <small>筛选只影响预览，保存学习范围只更新当前孩子。通用可看各版，已核对的教材在教材库更换。</small></details>
    <p id="notice50" role="status">${esc(message)}</p>
    ${filters84(results84,mounts84)}
    <div class="bar"><b class="resourceTitle61">${all?'全部学科':g+' · '+t+' · '+esc(s)}　${hit61.length} 份${dirs84.size?' · '+dirs84.size+' 个资料夹':''}</b>
    <input id="find61" type="search" placeholder="搜名称、学科或版本" aria-label="搜索已安装资源" value="${esc(catalog61.q)}">
    <button id="search61">搜索</button>${term61?'<button id="reset61">清除</button>':''}</div>
    ${visible.map((m,i)=>`<div class="bar line"><div><strong>${esc(m.title)}</strong><small>${ (m.id===graphKey59?['跨年级','12 个学科',size(m.size)]:[m.grade,m.term,m.subject,m.edition,'v'+m.version,size(m.size)]).map(esc).join(' · ')}</small>${credit(m)}${info61(m)}</div>
    ${label84(m,i)}${m.type==='json'?'<button class="primary" data-read="'+i+'">开始学习</button>':'<a target="_blank" rel="noopener" href="'+fileURL(m)+'">打开</a>'}
    ${m.source==='原创自制'&&!student()?'<a href="'+fileURL(m)+'?download=true">导出原创</a>':''}
    ${student()?'':'<button data-update="'+i+'">更新</button><button class="danger" data-delete="'+i+'">卸载</button>'}</div>`).join('')||(dirs84.size?'<p><button id="toMount84">查看下方的资料夹 ↓</button></p>':'<p class="line">没有匹配的资料。试试其他分类、年级或学科。</p>')}
    ${last61?`<div class="pages61"><button id="earlier61" ${catalog61.page?'':'disabled'}>上一页</button><span>${catalog61.page+1} / ${last61+1} 页</span><button id="later61" ${catalog61.page===last61?'disabled':''}>下一页</button></div>`:''}
    ${sourceForm()}
    ${mountPanel(dirs84)}
    ${student()?'':`<div class="line"><div class="bar"><b>添加资源</b><button class="primary" id="import50">从电脑或 U 盘导入</button></div>
    <small>支持 JSON 练习包、PDF、MP4、MP3、WAV、PNG、JPG。自备文件按上方范围归类，导入会在本机保存一份副本，请先确认许可。仅需阅读时优先选择只读挂载。</small>
    <input hidden type="file" id="file50" accept=".json,.pdf,.mp4,.mp3,.wav,.png,.jpg,.jpeg">
    ${s==='数学'&&!rows.some(x=>x.id===sample.id)?'<p><button id="try50">安装'+g+'数学体验包</button>　仅含 1 道原创例题</p>':''}
    ${institutionPanel()}<details><summary>从下载链接安装或更新练习包</summary><p>仅使用可信来源的直链和发布者提供的 SHA-256。需要网站允许跨域下载，也可先下载再离线导入。</p>
    <label>HTTPS 地址<input id="url50" type="url"></label><label>SHA-256<input id="hash50" maxlength="64"></label><button id="fetch50">下载并校验</button></details></div>`}
    </div>`
    wireCategories84(visible)
    const find61=()=>{catalog61={q:el('find61').value,page:0};draw()}
    el('search61').onclick=find61
    el('find61').onkeydown=ev=>{if(ev.key==='Enter'&&!ev.isComposing)find61()}
    if(el('reset61'))el('reset61').onclick=()=>{catalog61={q:'',page:0};draw()}
    for(const [id,step] of [['earlier61',-1],['later61',1]])if(el(id))el(id).onclick=()=>{
      catalog61.page+=step;draw();dlg.scrollTop=0;el('find61').focus({preventScroll:true})
    }
    el('graph59').onclick=()=>run(graph59)
    el('exit50').onclick=()=>dlg.close()
    if(!student()){
      el('family53').onclick=()=>{dlg.close();hub47.settings()}
      el('phoneLink53').hidden=!!document.documentElement.dataset.container;el('phoneLink53').onclick=()=>hub47.phone()
    }
    if(!student()){
      const info=document.createElement('details')
      info.innerHTML='<summary>换电脑与备份</summary><p>Windows 独立版请打开「家有同桌 · 换机助手」，在旧电脑创建迁移包，在新电脑校验并恢复。挂载原件不复制，请带上 U 盘或自行转移原目录。重新挂载时按下方清单选择文件夹。</p><div id="relocate52"></div>'
      el('notice50').after(info)
      const saved=get11('prefs').folderHints52||[]
      el('relocate52').innerHTML=Array.isArray(saved)?saved.map(m=>'<small>'+[m.grade,m.term,m.subject,m.edition,m.name].map(esc).join(' · ')+'</small>').join(''):''
    }
    el('grade50').onchange=ev=>{selectGrade(ev.target.value);all=false;catalog61.page=0;draw()}
    el('sub50').onchange=ev=>{s=ev.target.value;e=edition();all=false;catalog61.page=0;draw()}
    el('term50').onchange=ev=>{t=ev.target.value;all=false;catalog61.page=0;draw()}
    el('ed50').oninput=ev=>{e=ev.target.value.trim()||'通用'}
    el('ed50').onkeydown=ev=>{if(ev.key==='Enter'){all=false;catalog61.page=0;draw()}}
    el('apply50').onclick=()=>{all=false;catalog61.page=0;draw()}
    el('all50').onclick=()=>{catalog61={q:'',page:0};all=!all;draw()}
    dlg.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>run(()=>read(visible[b.dataset.read])))
    mountEvents()
    if(student())return
    if(quick81){
      const primary=el(quick81==='mount'?'mount51':'import50')
      const section=primary.parentNode.parentNode
      if(quick81==='file'){
        const box=document.createElement('div')
        box.className='quick81'
        box.append(primary.parentNode,section.querySelector('small'),el('file50'))
        el('notice50').after(box)
      }else {section.classList.add('quick81');el('notice50').after(section)}
      if(!message){dlg.scrollTop=0;primary.focus({preventScroll:true})}
      if(message&&!message.includes('解除'))quick81=''
    }
    setupBank()
    el('save50').onclick=()=>run(()=>saveScope(false))
    if(el('up50'))el('up50').onclick=()=>run(async()=>{if(confirm('升至'+next+'上学期？原有资料、成绩和错题都会保留。')){selectGrade(next);t='上学期';await saveScope(true)}})
    const file97=el('file50')
    const drop97=document.createElement('div')
    drop97.className='drop97'
    drop97.textContent='拖入图片、PDF、音视频或练习包，也能按 Ctrl + V 粘贴图片。拖入文件夹可只读挂载。'
    file97.before(drop97)
    file97.receive97=files=>{
      if(student()||!dlg.open||!file97.isConnected)return
      if(busy)return status('正在处理上一份资料，请稍后再试。')
      if(!files.length||files.length>12)return status('一次可以添加 1 到 12 份资料。')
      const bad=files.find(f=>!/\.(?:json|pdf|mp4|mp3|wav|png|jpe?g)$/i.test(f.name))
      if(bad){
        drop97.textContent=bad.name+' 暂不能作为资源包安装。Word、PPT 和纯文本可在「笔记与资料」中导入。'
        return
      }
      const clean=files.map(f=>/\.jpeg$/i.test(f.name)?new File([f],f.name.replace(/\.jpeg$/i,'.jpg'),{type:f.type}):f)
      const mixed=clean.length>1&&clean.some(f=>/\.json$/i.test(f.name))
      if(mixed)return status('练习包有单独的版本和年级信息，请单独添加。')
      const prepare=document.createElement('div')
      prepare.textContent=clean.map(f=>f.name).join('、')+'　'
      const save=document.createElement('button'),cancel=document.createElement('button')
      save.type=cancel.type='button'
      save.className='primary'
      const label=/\.json$/i.test(clean[0].name)?'练习包':g+' · '+t+' · '+s+' · '+e
      save.textContent='确认导入 '+clean.length+' 份'
      cancel.textContent='取消'
      const tip='拖入文件或文件夹，也能按 Ctrl + V 粘贴图片。'
      cancel.onclick=()=>{drop97.textContent=tip}
      const scope=JSON.stringify([g,t,s,e])
      save.onclick=()=>{
        if(student()||!dlg.open||!file97.isConnected||busy)return
        if(scope!==JSON.stringify([g,t,s,e]))return status('学习范围已改变，请重新选择资料。')
        run(async()=>{
          if(clean.length===1)return add(clean[0],null)
          const source=provenance()
          if(source.source==='原创自制'&&!confirm('确认这些资料都由你原创且有权导出？'))return
          await hub47.manage53(async pin=>{
            if(!file97.isConnected||!save.isConnected||student())return
            save.disabled=cancel.disabled=true
            const failures=[]
            let done=0,skipped=0
            try{
              for(const f of clean){
                if(!file97.isConnected||!save.isConnected||!dlg.open||student())break
                try{
                  if(await add(f,null,'',{pin,source}))done++
                  else skipped++
                }catch(err){failures.push(f.name+' '+err.message)}
              }
              rows=await api('packs')
              if(file97.isConnected)draw('已导入 '+done+' 份'+(skipped?'，跳过 '+skipped+' 份重复文件':'')+'。'+failures.join(' / '))
            }finally{save.disabled=cancel.disabled=false}
          })
        })
      }
      drop97.replaceChildren(document.createTextNode('将保存到 '+label),prepare,save,cancel)
      drop97.scrollIntoView({block:'nearest'})
    }
    const choose=m=>{
      file97.value=''
      file97.multiple=!m
      file97.onchange=()=>{
        const files=[...file97.files]
        if(!files.length)return
        if(m||files.length===1)run(()=>add(files[0],m))
        else file97.receive97(files)
      }
      file97.click()
    }
    el('import50').onclick=()=>choose(null)
    if(el('try50'))el('try50').onclick=()=>run(()=>add(new File([JSON.stringify(sample)],'starter.json')))
    dlg.querySelectorAll('[data-update]').forEach(b=>b.onclick=()=>choose(visible[b.dataset.update]))
    dlg.querySelectorAll('[data-delete]').forEach(b=>b.onclick=()=>run(async()=>{
      const m=visible[b.dataset.delete]
      if(!confirm('全家共用这份资料。确认卸载“'+m.title+'”的本机副本？学习记录保留。请确认已保留原件。'))return
      await hub47.manage53(async pin=>{await api('packs/remove',{id:m.id,sha256:m.sha256,pin})
      rows=await api('packs');draw('已卸载，学习记录已保留。')})
    }))
    el('fetch50').onclick=()=>run(async()=>{
      const url=new URL(el('url50').value),hash=el('hash50').value.trim().toLowerCase()
      if(url.protocol!=='https:'||!/^[0-9a-f]{64}$/.test(hash))throw Error('请填写 HTTPS 地址和 64 位校验码')
      status('正在下载…')
      const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(60000)})
      if(!res.ok)throw Error('下载失败，请检查链接')
      const reader=res.body.getReader(),parts=[]
      let bytes=0
      while(true){const {value,done}=await reader.read();if(done)break
        bytes+=value.length;if(bytes>4194304){await reader.cancel();throw Error('练习包超过 4 MB')}
        parts.push(value)}
      await add(new File(parts,'pack.json'),null,hash)
    })
  }
  async function saveScope(up){
    if(!up&&g!==profileGrade45()&&!confirm('将学习年级改为'+g+'？成绩与已有资料保留。'))return
    if(!pupil27.read().name){dlg.close();return hub47.setup()}
    const data={grade:g,term:t,subject:s,edition:e,course:hub47.courseId(s,e)}
    await writes
    if(pending28.pending40())throw Error('请先保存待同步的记录。')
    await hub47.manage53(async pin=>{await api('move53/scope',{...data,pin});location.reload()})
  }
  async function add(file,old,expected='',batch97=null){
    if(/\.jpeg$/i.test(file.name))file=new File([file],file.name.replace(/\.jpeg$/i,'.jpg'),{type:file.type})
    if(!old&&!expected&&file.size<=32*1024**2&&!/\.json$/i.test(file.name)&&crypto.subtle){
      const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join('')
      const prior=rows.find(x=>x.sha256===digest&&x.grade===g&&x.subject===s&&x.term===t)
      if(prior){if(!batch97)draw('已在资料库中 · '+prior.title+'，已跳过重复文件。');return false}
    }
    const form=new FormData()
    const declared=batch97?.source||provenance()
    if(/\.json$/i.test(file.name)){
      if(file.size>4194304)throw Error('练习包超过 4 MB')
      const pack=JSON.parse(await file.text())
      if(old&&pack.id!==old.id)throw Error('更新文件与原资源包编号不同')
      old=rows.find(m=>m.id===pack.id)
    }else{
      if(file.size>512*1024**2)throw Error('文件超过 512 MB，请按章节拆分')
      const m=old?{...old,version:old.version+1}:{id:'file-'+crypto.randomUUID(),title:file.name.replace(/\.[^.]+$/,'').slice(0,100),grade:g,term:t,subject:s,edition:e,version:1}
      form.append('metadata',JSON.stringify(m))
    }
    if(old&&!confirm('更新“'+old.title+'”？确认后替换本机副本。'))return
    const origin=file.name==='Marble-1810.json'&&!expected?{source:'开放许可',provider:'Marble',terms:'ODbL 1.0 / CC BY-SA 4.0'}:expected?{source:'自备链接',provider:new URL(el('url50').value).hostname,terms:declared.terms}:old?{source:old.source||'个人自备',provider:old.provider||'',terms:old.terms||''}:declared
    if(!batch97&&origin.source==='原创自制'&&!confirm('确认这份资料由你原创且有权导出？'))return
    for(const k of ['source','provider','terms'])form.append(k,origin[k])
    form.append('file',file);form.append('expected',expected);form.append('previous',old?.sha256||'')
    if(batch97){
      form.set('pin',batch97.pin)
      rows.push(await api('packs/install',form))
      return true
    }
    status('正在校验并安装…')
    await hub47.manage53(async pin=>{form.set('pin',pin)
    const result=await api('packs/install',form)
    rows=await api('packs')
    if(result.id===graphKey59){draw('已安装知识图谱，点击上方「知识图谱与诊断」。');return}
    g=result.grade;s=result.subject;e=result.edition;if(result.term!=='全年')t=result.term
    all=false;filter84='';catalog61={q:'',page:0};draw('已安装 · '+result.title+'。学习年级未自动改变。')})
  }
  const retryKey61=(m,i)=>doneKey(m,i)+':review'
  const needs61=(m,i)=>!marked(m,i)&&!!get11('prefs')[retryKey61(m,i)]
  function packCounts61(){
    const byPack=new Map()
    for(const [key,value] of Object.entries(get11('prefs'))){
      if(!value)continue
      const hit=/^pack50:([a-zA-Z0-9_-]+):(\d+):\d+(:review)?$/.exec(key)
      if(!hit)continue
      const id=hit[1]+':'+hit[2]
      const row=byPack.get(id)||{done:0,review:0}
      row[hit[3]?'review':'done']++
      byPack.set(id,row)
    }
    return m=>{
      const stat=byPack.get(m.id+':'+m.version)
      return stat?`<small class="stat61">已学完 ${stat.done} 题${stat.review?'　·　待复习 '+stat.review+' 题':''}</small>`:''
    }
  }
  async function read(m,pack,back){
    if(m.id===graphKey59)return graph59()
    const kid=learner47,temporary=guard29.visitor
    const valid=()=>dlg.open&&learner47===kid&&guard29.visitor===temporary
    const [,p]=await Promise.all([marks(),pack||api('packs/file/'+m.id)])
    if(!valid())return
    if(!pack&&p.version!==m.version)throw Error('练习包已更新，请重新打开资源中心。')
    const allIds=p.lessons.map((_,i)=>i),step=8
    const search=p.lessons.map(x=>[x.question,x.knowledge,x.type,x.phase].filter(Boolean).join(' ').toLowerCase())
    const phases=[...new Set(p.lessons.map(x=>x.phase).filter(k=>typeof k==='string'&&k.length<=16))]
    let mode='all',page=0,query='',phase='',writing=false
    const first=allIds.find(i=>!marked(m,i))??0
    page=Math.floor(first/step)
    dlg.innerHTML=`<div class="pad study61">
      <div class="bar"><button id="back50">← 返回</button><b>${esc(m.title)}</b><button id="exit61">关闭</button></div>
      ${credit({...m,publisher:p.publisher,licenseNote:p.licenseNote})}
      <div class="stat61"><strong id="summary61"></strong><progress id="prog61" max="${allIds.length}" aria-label="本专题完成进度"></progress></div>
      <div class="filters61"><nav id="modes61" aria-label="学习状态"></nav>
        ${phases.length?'<select aria-label="练习阶段" id="phase61"><option value="">全部阶段</option>'+phases.map(k=>'<option>'+esc(k)+'</option>').join('')+'</select>':''}
        <input id="query61" type="search" aria-label="在练习包内搜索" placeholder="搜题干或知识点">
      </div>
      <div id="notice50" role="status"></div>
      <div id="lessonList61"></div>
      <div class="pages61"><button id="prev61">上一页</button><span id="page61"></span><button id="next61">下一页</button></div>
    </div>`
    function totals(){
      const completed=allIds.filter(i=>marked(m,i)).length,retry=allIds.filter(i=>needs61(m,i)).length
      el('prog61').value=completed
      el('summary61').textContent=`已学完 ${completed} / ${allIds.length}　·　待复习 ${retry}`
      el('modes61').innerHTML=[['all','全部',allIds.length],['open','未完成',allIds.length-completed],['review','待复习',retry]].map(([k,t,n])=>
        `<button data-mode61="${k}" aria-pressed="${k===mode}">${t} ${n}</button>`).join('')
    }
    function update(i){
      const a=el('q61-'+i)
      if(!a)return
      const done=marked(m,i),review=needs61(m,i)
      a.querySelector('[data-mark]').textContent=done?'已学完 ✓':'我学会了'
      a.querySelector('[data-mark]').setAttribute('aria-pressed',done)
      a.querySelector('[data-review]').textContent=review?'待复习 ✓':'再练一次'
      a.querySelector('[data-review]').setAttribute('aria-pressed',review)
    }
    function render(scroll=false){
      totals()
      const filtered=allIds.filter(i=>(mode==='all'||(mode==='open'?!marked(m,i):needs61(m,i)))&&(!phase||p.lessons[i].phase===phase)&&search[i].includes(query))
      const last=Math.max(0,Math.ceil(filtered.length/step)-1)
      page=Math.min(Math.max(page,0),last)
      const visible=filtered.slice(page*step,(page+1)*step)
      el('lessonList61').innerHTML=visible.map(i=>{
        const x=p.lessons[i]
        const label=[x.phase,x.type].filter(v=>typeof v==='string').map(esc).join(' · ')
        const stem=String(x.question).replace(/^【(先测|按错因练|复测) · (G\d+-\d+)】/,'$2　')
        return `<section class="line lesson61" id="q61-${i}">
          <small>第 ${i+1} 题${label?'　·　'+label:''}</small><h3>${esc(stem)}</h3>
          ${x.hint?'<details><summary>看提示</summary><p class="answer">'+esc(x.hint)+'</p></details>':''}
          <details><summary>查看解答</summary><div class="answer"><strong>${esc(x.answer)}</strong>${x.explanation?'<p>'+esc(x.explanation)+'</p>':''}${x.trap?'<div class="trap61">典型错法 · '+esc(x.trap)+'</div>':''}</div></details>
          <div class="actions61"><button data-mark="${i}"></button><button data-review="${i}"></button></div>
        </section>`
      }).join('')||`<div class="empty61"><b>${query||phase?'没有符合筛选条件的题目':mode==='review'?'待复习的题已经练完了':'这一轮全部完成了！'}</b><p><button id="clear61">查看全部题目</button></p></div>`
      for(const i of visible)update(i)
      el('prev61').disabled=page===0
      el('next61').disabled=page===last
      el('page61').textContent=`共 ${filtered.length} 题　${page+1} / ${last+1} 页`
      el('page61').parentElement.hidden=last===0
      if(scroll)dlg.scrollTop=0
    }
    const select=()=>{page=0;render()}
    el('back50').onclick=()=>{if(!writing){if(back)back();else draw();dlg.scrollTop=0}}
    el('exit61').onclick=()=>dlg.close()
    el('query61').oninput=ev=>{query=ev.target.value.trim().toLowerCase();select()}
    if(el('phase61'))el('phase61').onchange=ev=>{phase=ev.target.value;select()}
    el('prev61').onclick=()=>{page--;render(true)}
    el('next61').onclick=()=>{page++;render(true)}
    el('modes61').onclick=ev=>{if(ev.target.dataset.mode61){mode=ev.target.dataset.mode61;select()}}
    el('lessonList61').onclick=async ev=>{
      if(ev.target.id==='clear61'){
        mode='all';query=phase=el('query61').value=''
        if(el('phase61'))el('phase61').value=''
        return select()
      }
      const btn=ev.target.closest('[data-mark],[data-review]')
      if(!btn||writing)return
      if(!valid())return status('档案已切换，请重新打开练习包。')
      const i=Number(btn.dataset.mark??btn.dataset.review)
      const done=btn.hasAttribute('data-mark')&&!marked(m,i)
      const retry=btn.hasAttribute('data-review')&&!needs61(m,i)
      const patch={[doneKey(m,i)]:done,[retryKey61(m,i)]:retry}
      writing=true
      btn.disabled=true
      try{
        if(!temporary){
          await writes
          if(!valid())return
          if(await api('progress',{[ids11.prefs]:patch})!==true)throw Error('保存未确认，请重试。')
        }
        if(!valid()||!el('lessonList61'))return
        Object.assign(get11('prefs'),patch)
        if(mode==='all'&&btn.isConnected){totals();update(i)}else render()
        status(temporary?'本次仅在当前页面练习，退出后不保留。':retry?'已放到「待复习」，稍后再独立试一次。':done?'学完一题了，继续保持。':'已撤回标记。')
      }catch(err){status(err.message+' 进度未确认，请重新标记。')}
      finally{writing=false;btn.disabled=false}
    }
    render(true)
    if(temporary)status('临时练习，退出后不保存。')
  }

  const foot=document.querySelector('#rail13 .foot13')
  function refreshGrade(){
    if(!document.querySelector('#root') || document.getElementById('boot13'))return
    const grade=profileGrade45()
    if(foot)for(const n of foot.childNodes){
      if(n.nodeType===3){
        const text=n.textContent.replace(/(?:[一二三四五六七八九]年级|高[一二三])(?=\s*·)/,grade)
        if(text!==n.textContent)n.textContent=text
      }
    }
    const root=document.getElementById('root')
    if(!navReady13||!familyState47||root.querySelector('[data-scope50]'))return
    const page=(location.hash||'#dashboard').slice(1).split('/')[0]
    const setup=!pupil27.read().name&&!student()
    if(!['library34','subjects','dashboard',''].includes(page))return
    if(!setup)return
    if(root.querySelector('button[onclick="openPacks50()"]'))return
    const entry=document.createElement('button')
    entry.type='button';entry.dataset.scope50='1'
    entry.textContent='选择孩子的年级和教材  →'
    entry.style.cssText='background:#edf3ff;color:#2247a0;margin:8px 0;padding:10px 16px;border:1px solid #a7cbb8;border-radius:9px'
    entry.onclick=()=>hub47.setup()
    root.prepend(entry)
  }
  const main=document.getElementById('root')
  if(main){
    new MutationObserver(refreshGrade).observe(main,{childList:true})
    window.addEventListener('hashchange',refreshGrade)
    window.addEventListener('load',refreshGrade)
    window.refreshGrade53=refreshGrade
    setTimeout(refreshGrade,900)
  }
})()
