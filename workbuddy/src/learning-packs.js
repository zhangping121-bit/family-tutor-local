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
   <label><input required type="checkbox" name="consent"> 我是监护人，同意在${container?'家庭服务器':'本机'}保存档案和学习记录。</label>`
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
   d.querySelector('#clock53').textContent=(x.id?'学完 '+x.done.length+' 题 · ':'')+'剩余 '+Math.floor(x.left/60)+' 分 '+x.left%60+' 秒'
   if(x.id)for(const i of x.done)get11('packs53')['pack50:'+x.id+':'+x.version+':'+i]=true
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

 return {settings,setup,manage53,phone,courseId:()=>''}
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
  async function open(){
    if(!familyState47||!navReady13)return tip('请先连接家庭资料库。')
    if(!dlg.open)dlg.showModal()
    dlg.innerHTML='<div class="pad"><button onclick="this.closest(\'dialog\').close()">关闭</button><p id="notice50">正在读取本机资源…</p></div>'
    selectGrade(profileGrade45());all=false;await refreshFolders()
    await run(async()=>{rows=await api('packs');draw()})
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
        if(v){g=v.grade;t=v.term;s=v.subject;e=v.edition;all=false}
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
    return '<div class="bar line"><div><strong>'+esc(m.handle.name)+'</strong><small>'+[a?'已激活':'待激活',z.grade,z.term,z.subject,z.edition,z.chapter].filter(Boolean).map(esc).join(' · ')+'</small>'+credit(m)+'</div><button data-browse="'+i+'">'+(a?'浏览资料':'预览')+'</button>'+action+'</div>'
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
      await refreshFolders();rows=await api('packs')
    }
    await browse(m,[m.handle])
  }

  function mountPanel(){
    return `<section class="line"><div class="bar"><b>挂载资料夹</b>${student()?'':'<button id="mount51" class="primary">选择 U 盘或本机文件夹</button>'}</div>
    <small>只读打开，原文件不复制到资料库。请只选择有权使用的学习资料目录，不要选择整个磁盘。目录授权保存在当前浏览器。文件夹名称和学习范围会记入本机换机清单。</small>
    <small>${esc(mountError)}</small>
    ${folders.map(folderRow).join('')}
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
    if(el('mount51'))el('mount51').onclick=()=>run(async()=>{
      if(!window.showDirectoryPicker)throw Error('请在电脑端 Edge 或 Chrome 中打开本机版，或改用离线导入。')
      let handle
      try{handle=await window.showDirectoryPicker({mode:'read',id:'family-study'})}
      catch(err){if(err.name==='AbortError')return;throw err}
      for(const old of folders){
        if(old.grade===g&&old.term===t&&old.subject===s&&old.edition===e&&await old.handle.isSameEntry(handle))throw Error('当前范围已挂载这个文件夹。')
      }
      const m={id:crypto.randomUUID(),handle,grade:g,term:t,subject:s,edition:e,...provenance()}
      await folderDB('put',m)
      await refreshFolders();await keepFolderHints();linkForm(m)
    })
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
      ${stack.length>1?'<button id="up51">上一级</button>':''}<input id="find51" placeholder="搜索当前目录" aria-label="搜索当前目录"><p id="notice50" role="status"></p><div id="items51"></div></div>`
    el('return51').onclick=back
    if(el('up51'))el('up51').onclick=()=>run(()=>browse(m,stack.slice(0,-1)))
    function list(page=0){
      const matches=items.filter(x=>x.name.toLowerCase().includes(el('find51').value.toLowerCase()))
      const entries=matches.slice(page*50,page*50+50)
      el('items51').innerHTML=entries.map((x,i)=>`<div class="bar line"><div>${esc(x.name)}</div><button data-item="${i}">${x.kind==='directory'?'进入':'打开'}</button></div>`).join('')||'当前目录没有匹配的资料。支持 PDF、音视频、图片和 JSON 练习包。'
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
    el('find51').oninput=()=>list()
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

  function draw(message=''){
    const visible=rows.filter(m=>all||(m.grade===g&&(m.term===t||m.term==='全年')&&m.subject===s&&(e==='通用'||m.edition==='通用'||m.edition===e)))
    const current=profileGrade45(), next=years[years.indexOf(current)+1]
    const sample={id:'starter-'+years.indexOf(g),version:1,title:g+'数学 · 一题体验',grade:g,subject:'数学',term:'全年',edition:'通用',lessons:[{question:samples[years.indexOf(g)][0],answer:samples[years.indexOf(g)][1]}]}
    dlg.innerHTML=`<div class="pad">
    <div class="bar"><b>学习资源中心</b>${student()?'':'<button id="phoneLink53">手机联动</button><button id="family53">切换孩子</button>'}<button id="exit50">关闭</button></div>
    <p>当前学习 · <strong>${esc(pupil27.read().name||'尚未建档')} · ${current}</strong>　<small style="display:inline">已安装 ${rows.length} 份 · ${size(rows.reduce((v,m)=>v+m.size,0))}</small></p>
    <div class="bar">
    <label>年级<select id="grade50">${options(years,g)}</select></label>
    <label>学期<select id="term50">${options(['上学期','下学期'],t)}</select></label>
    <label>学科<select id="sub50">${options([...new Set([...subjects50,...rows.map(x=>x.subject)])],s)}</select></label>
    <label>教材版本<input id="ed50" list="versions50" maxlength="40" value="${esc(e)}"><datalist id="versions50">${options([...new Set(['通用','华东师大版（2024）','人教版','湘教版','华东师大版','浙教版','北师大版','苏科版','外研版','统编版',...rows.map(x=>x.edition)])])}</datalist></label>
    </div>
    <p class="bar"><button id="apply50">筛选</button>${student()?'':`<button id="save50" class="primary">设为学习范围</button>${next?'<button id="up50">升到'+next+'</button>':''}`}<button id="all50">${all?'按学习范围查看':'管理全部已安装'}</button></p>
    <small>筛选只影响预览，保存学习范围只更新当前孩子。通用可看各版，已核对的教材在教材库更换。</small>
    <p id="notice50" role="status">${esc(message)}</p>
    <div class="bar"><b>${all?'全部已安装':g+' · '+t+' · '+esc(s)}</b></div>
    ${visible.map((m,i)=>`<div class="bar line"><div><strong>${esc(m.title)}</strong><small>${[m.grade,m.term,m.subject,m.edition,'v'+m.version,size(m.size)].map(esc).join(' · ')}</small>${credit(m)}</div>
    ${m.type==='json'?'<button class="primary" data-read="'+i+'">开始学习</button>':'<a target="_blank" rel="noopener" href="'+fileURL(m)+'">打开</a>'}
    ${m.source==='原创自制'&&!student()?'<a href="'+fileURL(m)+'?download=true">导出原创</a>':''}
    ${student()?'':'<button data-update="'+i+'">更新</button><button class="danger" data-delete="'+i+'">卸载</button>'}</div>`).join('')||'<p class="line">还没有匹配的资料。可切换年级或学科，也可导入自备教材。</p>'}
    ${sourceForm()}
    ${mountPanel()}
    ${student()?'':`<div class="line"><div class="bar"><b>添加资源</b><button class="primary" id="import50">从电脑或 U 盘导入</button></div>
    <small>支持 JSON 练习包、PDF、MP4、MP3、WAV、PNG、JPG。自备文件按上方范围归类，导入会在本机保存一份副本，请先确认许可。仅需阅读时优先选择只读挂载。</small>
    <input hidden type="file" id="file50" accept=".json,.pdf,.mp4,.mp3,.wav,.png,.jpg">
    ${s==='数学'&&!rows.some(x=>x.id===sample.id)?'<p><button id="try50">安装'+g+'数学体验包</button>　仅含 1 道原创例题</p>':''}
    ${institutionPanel()}<details><summary>从下载链接安装或更新练习包</summary><p>仅使用可信来源的直链和发布者提供的 SHA-256。需要网站允许跨域下载，也可先下载再离线导入。</p>
    <label>HTTPS 地址<input id="url50" type="url"></label><label>SHA-256<input id="hash50" maxlength="64"></label><button id="fetch50">下载并校验</button></details></div>`}
    </div>`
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
    el('grade50').onchange=ev=>{selectGrade(ev.target.value);all=false;draw()}
    el('sub50').onchange=ev=>{s=ev.target.value;e=edition();all=false;draw()}
    el('term50').onchange=ev=>{t=ev.target.value;all=false;draw()}
    el('ed50').oninput=ev=>{e=ev.target.value.trim()||'通用'}
    el('ed50').onkeydown=ev=>{if(ev.key==='Enter'){all=false;draw()}}
    el('apply50').onclick=()=>{all=false;draw()}
    el('all50').onclick=()=>{all=!all;draw()}
    dlg.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>run(()=>read(visible[b.dataset.read])))
    mountEvents()
    if(student())return
    setupBank()
    el('save50').onclick=()=>run(()=>saveScope(false))
    if(el('up50'))el('up50').onclick=()=>run(async()=>{if(confirm('升至'+next+'上学期？原有资料、成绩和错题都会保留。')){selectGrade(next);t='上学期';await saveScope(true)}})
    const choose=m=>{
      const input=el('file50')
      input.value=''
      input.onchange=()=>{if(input.files[0])run(()=>add(input.files[0],m))}
      input.click()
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
  async function add(file,old,expected=''){
    const form=new FormData()
    const declared=provenance()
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
    const origin=expected?{source:'自备链接',provider:new URL(el('url50').value).hostname,terms:declared.terms}:old?{source:old.source||'个人自备',provider:old.provider||'',terms:old.terms||''}:declared
    if(origin.source==='原创自制'&&!confirm('确认这份资料由你原创且有权导出？'))return
    for(const k of ['source','provider','terms'])form.append(k,origin[k])
    form.append('file',file);form.append('expected',expected);form.append('previous',old?.sha256||'')
    status('正在校验并安装…')
    await hub47.manage53(async pin=>{form.set('pin',pin)
    const result=await api('packs/install',form)
    rows=await api('packs')
    g=result.grade;s=result.subject;e=result.edition;if(result.term!=='全年')t=result.term
    all=false;draw('已安装 · '+result.title+'。学习年级未自动改变。')})
  }
  async function read(m,pack,back){
    await marks()
    const p=pack||await api('packs/file/'+m.id)
    if(!pack&&p.version!==m.version)throw Error('练习包已更新，请重新打开资源中心。')
    dlg.innerHTML=`<div class="pad"><div class="bar"><b>${esc(m.title)}</b><button id="back50">返回资源中心</button></div>${credit({...m,publisher:p.publisher,licenseNote:p.licenseNote})}<p id="notice50" role="status"></p>${p.lessons.map((x,i)=>`<section class="line"><h3>${i+1}. ${esc(x.question)}</h3>${x.hint?'<details><summary>看提示</summary><p>'+esc(x.hint)+'</p></details>':''}<details><summary>查看解答</summary><p class="answer">${esc(x.answer)}${x.explanation?'<br>'+esc(x.explanation):''}${x.trap?'<br>典型错法 · '+esc(x.trap):''}</p></details><button data-mark="${i}">${marked(m,i)?'已学完 ✓':'标记学完'}</button></section>`).join('')}</div>`
    el('back50').onclick=back||(()=>draw())
    dlg.querySelectorAll('[data-mark]').forEach(b=>b.onclick=()=>run(async()=>{
      if(guard29.visitor)return status('临时学习不保存进度。')
      const i=b.dataset.mark,key=doneKey(m,i),value=!marked(m,i)
      await writes
      await api('progress',{[ids11.prefs]:{[key]:value}})
      get11('prefs')[key]=value
      b.textContent=value?'已学完 ✓':'标记学完'
    }))
  }
  const button=document.createElement('button')
  button.id='openPacks50';button.textContent='学习资源中心';button.onclick=open
  const nav=document.getElementById('nav')
  if(nav)nav.after(button)
  else document.body.prepend(button)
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
    if(page==='dashboard'&&!setup&&innerWidth>800)return
    if(root.querySelector('button[onclick="openPacks50()"]'))return
    const entry=document.createElement('button')
    entry.type='button';entry.dataset.scope50='1'
    entry.textContent=setup?'选择孩子的年级和教材  →':grade+' · 学习资源中心  →'
    entry.style.cssText='background:#edf3ff;color:#2247a0;margin:8px 0;padding:10px 16px;border:1px solid #a7cbb8;border-radius:9px'
    entry.onclick=setup?()=>hub47.setup():open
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
