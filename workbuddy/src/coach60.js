;(function(){
const {nodes,plan,status,correct,match}=MathTrail7
const key='d9f9c3d0c6f9dd038bcc597efe37fa2aaf667f2ce738bce762f742b2be066772'
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const options=a=>a.map(v=>`<option>${escape(v)}</option>`).join('')
const guided=['先圈出题目要你求的量，哪些是已知条件？','把条件画出来，或用自己的话复述。','说出可能用到的定义，检查符号和单位。','只写第一步，再倒过来检查。','对照条件逐项代回，哪一步不成立？']
const reasons={'还没想清':'先说最后一步确定没错的地方。','读题遗漏':'逐字读题，圈出限制条件。','概念不清':'先用自己的话说定义，再举一个反例。','符号或运算':'把每一步分行写，检查负号、括号和顺序。','方法选错':'想想题目要找的量和已知量怎样联系。'}
const steps=['定位卡点','诊断错因','讲清知识点','举一反三']
const dialog=document.createElement('dialog')
dialog.id='coach60'
document.body.append(dialog)
dialog.addEventListener('close',()=>dialog.replaceChildren())
window.openCoach60=async function(start,form=0,previous=''){
 if(guard29.blocked)return guard29.crisis()
 if(!learner47)return tip('请先选择学生')
 if(!guard29.saved()&&!guard29.visitor)return guard29.consent(()=>openCoach60(start,form,previous))
 if(dialog.open)return
 const kid=learner47,save=guard29.saved()
 dialog.innerHTML=`<style>
 #coach60{width:min(720px,96vw);max-height:92dvh;padding:clamp(14px,3vw,30px);border:0;border-radius:18px;color:#16364a;background:#fafbf7;font:16px/1.6 "Microsoft YaHei",sans-serif;overflow:auto;box-sizing:border-box}
 #coach60::backdrop{background:#102a40a8}#coach60 *{box-sizing:border-box;max-width:100%;overflow-wrap:anywhere}
 #coach60 :is(button,input,select,textarea){font:inherit;border-radius:9px;padding:7px 12px;background:white;border:1px solid #bdd1d5;color:inherit;margin:4px 3px 4px 0}
 #coach60 button{cursor:pointer;font-size:15px}#coach60 button:disabled{opacity:.55}#coach60 .main60{background:#006963;color:white;border-color:#006963}
 #coach60 textarea{width:100%;display:block}#coach60 article{padding:16px;background:#e5f1ee;border-radius:12px;margin:12px 0}
 #coach60 small{color:#456277;display:block}#coach60 h2{font-size:22px;margin:0 0 12px}#coach60 output{display:block;white-space:pre-line;color:#854118;margin:8px 0}
 #coach60 img{max-height:160px}#coach60 [hidden]{display:none!important}
 </style><button style="float:right" id="end60">关闭</button><h2>启发辅导</h2>
 <small>${save?'练习结果记入当前孩子的数学地图':'体验中，关闭后清空'} · 题图和复述仅在本次辅导中使用</small>
 <section id="menu60"></section><div id="lesson60"></div>
 <details id="ai60"><summary>本机 AI 追问 · 文字 / 拍题</summary>
 <select id="model60" aria-label="本机模型"></select><select id="mode60" aria-label="辅导方式">${options(['苏格拉底追问','错因诊断','生活类比','图形引导','分步推理','听孩子复述并指出漏洞','出一道变式题'])}</select>
 <textarea id="custom60" rows="2" maxlength="800" placeholder="可另填年级、学科和题目，留空使用当前练习"></textarea>
 <input id="file60" type="file" accept="image/*" aria-label="导入作业照片"><img hidden id="photo60" alt="本次作业"><button id="clear60">移除图片</button>
 <div id="chat60" style="white-space:pre-line"></div>
 <textarea id="say60" maxlength="400" rows="2" placeholder="说说你的想法，可用系统语音输入法"></textarea>
 <button class="main60" id="ask60">请老师追问</button><button id="reset60">清空对话</button>
 <small>本机 CPU 推理需等待。AI 可能误读或提前提示，重要步骤请核对。</small></details>
 <output role="status"></output>`
 dialog.showModal()
 const $=id=>dialog.querySelector('#'+id+'60'), notify=s=>dialog.querySelector('output').textContent=s
 const anchor=$('end'),alive=()=>dialog.open&&anchor===$('end')&&learner47===kid&&!guard29.blocked&&save===guard29.saved()
 anchor.onclick=()=>dialog.close()
 const run=async fn=>{try{if(alive())await fn()}catch(e){if(alive())notify(e.message)}}
 let events=[],models={},image='',ticket=0
 try{
  if(save)events=Object.values((await api('state?section=progress')).progress[key]||{}).filter(e=>nodes.has(e?.id)&&e.result).sort((a,b)=>a.at-b.at)
  models=await api('coach60',{list:true})
 }catch(e){if(alive())notify(e.message)}
 if(!alive())return
 const history=id=>events.filter(x=>x.id===id)
 const recent=[...new Set(events.slice().reverse().map(x=>x.id))]
 const due=recent.filter(id=>['需要再练','提示后答对'].includes(status(history(id)))||status(history(id))==='独立答对'&&Date.now()-history(id).at(-1).at>86400000)
 const errors=typeof errorRows==='function'?errorRows().filter(r=>r.subject==='数学'&&!r.a.removed&&r.status!=='已订正').map(({x,k})=>{const text=String(x.text||x.d?.[1]||'').slice(0,450);return {text,id:match(text,k)}}).filter(x=>x.text):[]
 const initial=start||due[0]||errors.find(e=>nodes.has(e.id))?.id||[...nodes.keys()].find(id=>!history(id).length)||'base'
 $('menu').innerHTML=`<label>七年级数学 <select id="topic60">${[...nodes.values()].map(n=>`<option value="${n.id}">${escape(n.title)}</option>`).join('')}</select></label>
 ${errors.length?`<select id="wrong60" aria-label="选错题"><option>从错题本选择</option>${options(errors.map(x=>x.text.slice(0,36)))}</select>`:''}
 <div id="plan60"></div>${!student24.active()&&save?'<button id="parent60">家长备课与模型对比</button>':''}`
 $('model').innerHTML=Object.entries(models).map(([n,[ok,v]])=>`<option value="${n}" ${ok?'':'disabled'}>OmniEdu ${n}B${ok?v?' · 图文':' · 文字':' · 未安装'}</option>`).join('')
 let id,q,n,h,attempt,done,assisted,stage,goal,busy=false
 const reset=()=>{ticket++;$('chat').textContent='';$('say').value='';$('ask').disabled=false}
 function load(topic,f=0,old='',target=topic){
  if(busy)return
  reset();notify('');id=topic;goal=target;form=f;n=nodes.get(id);q=n.forms[f];h=0;attempt=!!old;done=false;assisted=!!old;stage=old?1:f?3:0
  $('topic').value=id
  const route=plan(goal,history)
  $('plan').innerHTML=`<small>今日建议 · ${escape(status(history(id))||'先试一题')}　${due.length?'待复习 '+due.length+' 项':'从当前知识点开始'}</small>`+route.map(k=>`<button data-route="${k}" ${k===id?'disabled':''}>${escape(nodes.get(k).title)}</button>`).join(' → ')+due.filter(k=>!route.includes(k)).slice(0,3).map(k=>`<button data-review="${k}">复习 ${escape(nodes.get(k).title)}</button>`).join('')
  $('lesson').innerHTML=`<article><small id="step60"></small><strong>${escape(q.text)}</strong>
  <div>${(q.choices||[]).map((x,i)=>`<button data-pick="${i}">${escape(x)}</button>`).join('')}</div>
  <input id="ans60" maxlength="80" placeholder="先试着作答" autocomplete="off"><button class="main60" id="check60">检查这一步</button>
  <div id="reply60" role="status"></div></article>
  <label>卡在哪里？ <select id="cause60">${options(Object.keys(reasons))}</select></label>
  <div id="why60"></div><p id="clue60"></p>
  <button id="hint60">第 1 级提示</button><button id="show60" hidden>查看完整讲解</button>
  <textarea id="tell60" maxlength="400" rows="2" placeholder="换你当老师。先做什么？为什么？可用豆包等输入法口述。"></textarea>
  <button id="teach60">检查复述</button><button id="next60" class="main60" hidden>${id!==goal?'回到目标题':'换一道独立试试'}</button>
  <small id="review60"></small>`
  const update=()=>{$('step').textContent=steps.map((s,i)=>i===stage?'【'+s+'】':s).join(' › ');$('show').hidden=done||!attempt||h<5}
  $('ans').value=old
  $('cause').onchange=()=>{stage=1;$('why').textContent=reasons[$('cause').value]+(n.pre.length?' 可以先测「'+nodes.get(n.pre[0]).title+'」。':'');update()}
  function diagnose(value){
   const v=Number(String(value).replace('−','-')),expected=Number(q.answer)
   let clue=''
   if(v===-expected&&v!==0){
    $('cause').value='符号或运算'
    clue=({power:'你可能把底数的范围看错了。比较 −a² 和 (−a)²，哪一个把负号也平方了？',abs:'先找绝对值符号的边界。外面还有运算吗？',sign:'先说清哪一个方向约定为正。'})[id]||'检查结果应该在哪一侧，哪一步改变了符号？'
   }else if(id==='linear'&&v===[8,21,20,-12][form]){
    $('cause').value='方法选错';clue='你可能算到了移项这一步。左边是一个 x，还是几个 x？'
   }else if(history(id).slice(-2).filter(e=>e.result==='miss').length===2){
    clue='这个点已经连续两次没做对。'+(n.pre.length?'先点上方的前置知识做一次小测。':'用具体的数或图再试一次。')
   }
   $('cause').onchange()
   if(clue)$('why').textContent=clue
  }
  if(old)diagnose(old)
  $('hint').onclick=()=>{
   assisted=true;stage=2
   const hints=[guided[0],reasons[$('cause').value],`想一想「${n.title}」${n.pre.length?'和「'+nodes.get(n.pre[0]).title+'」的关系':''}。`,n.tip,guided[4]]
   $('clue').textContent=++h+' / 5　'+hints[h-1]
   $('hint').textContent=h<5?'第 '+(h+1)+' 级提示':'已用完提示，请先作答'
   $('hint').disabled=h===5;update()
  }
  const finish=()=>{done=true;stage=2;$('reply').textContent=`${q.answer} · ${q.why}`;$('next').hidden=false;$('hint').disabled=$('ans').disabled=$('check').disabled=true;update()}
  $('show').onclick=finish
  $('check').onclick=()=>run(async()=>{
   const input=$('ans').value.trim()
   if(!input||busy)return notify('请先写下尝试。')
   const ok=correct(input,q.answer)
   if(!ok)diagnose(input)
   const event={id,form,at:Date.now(),input,hint:assisted,from:goal,result:ok?assisted?'help':'solo':'miss',cause:$('cause').value,hints:h}
   busy=true;$('topic').disabled=$('check').disabled=true
   try{
    if(save&&await api('progress',{[key]:{['t:'+crypto.randomUUID().replaceAll('-','')]:event}})!==true)throw Error('未保存，请重试')
    if(!alive())return
    events.push(event);attempt=true;
    $('plan').querySelector('small').textContent='本次进展 · '+status(history(id))+(ok?'　换题后再独立检验':'　先找错因，再练一次');notify('')
    if(ok)finish()
    else{assisted=true;$('reply').textContent='这一步还需要检查。看看下面的判断合不合适。';diagnose(input)}
   }finally{busy=false;if(alive()){$('topic').disabled=false;$('check').disabled=done}}
  })
  $('teach').onclick=()=>{
   const s=$('tell').value.trim()
   $('review').textContent=s.length<8?'说说第一步和依据。':!/因为|所以|依据|根据|由于|理由/.test(s)?'再补一句为什么这样做。':'已经说到了依据。再用一道新题检验。这里只检查表达结构，可用本机 AI 追问内容。'
  }
  $('next').onclick=()=>load(goal,id===goal?(form+1)%n.forms.length:0)
  update()
 }
 $('topic').onchange=e=>load(e.target.value)
 dialog.onclick=e=>{
  if(!alive()||busy)return
  const d=e.target.dataset
  if(d.route)load(d.route,0,'',goal)
  if(d.review)load(d.review)
  if(d.pick&&!done)$('ans').value=q.choices[d.pick]
 }
 if($('wrong'))$('wrong').onchange=e=>{
  const item=errors[e.target.selectedIndex-1];if(!item)return
  if(nodes.has(item.id))load(item.id)
  $('custom').value=item.text;$('ai').open=true;reset();notify('请核对知识点匹配，上方为配套练习。')
 }
 $('clear').onclick=()=>{reset();image='';$('file').value='';$('photo').hidden=true;$('photo').removeAttribute('src')}
 $('file').onchange=()=>run(async()=>{
  const file=$('file').files[0];$('clear').click()
  if(!file||file.size>14000000)throw Error('请选择 14 MB 以内的图片')
  const seq=ticket,b=await createImageBitmap(file)
  if(!alive()||ticket!==seq){b.close();return}
  const canvas=document.createElement('canvas'),scale=Math.min(1,1100/Math.max(b.width,b.height))
  canvas.width=b.width*scale;canvas.height=b.height*scale
  canvas.getContext('2d').drawImage(b,0,0,canvas.width,canvas.height);b.close()
  image=canvas.toDataURL('image/jpeg',.8);$('photo').src=image;$('photo').hidden=false
 })
 $('reset').onclick=reset;$('custom').oninput=reset
 function report(r){return r.text+'\n'+r.seconds+' 秒 · '+Object.keys(r.checks).filter(k=>r.checks[k]).join(' / ')}
 $('ask').onclick=()=>run(async()=>{
  const seq=++ticket
  $('ask').disabled=true;notify('本机正在思考…')
  const own=$('custom').value.trim()||image,mode=$('mode').value
  const question=(own?$('custom').value:'七年级数学 '+q.text+' 尝试 '+$('ans').value+' 卡点 '+$('cause').value)+'\n'+$('chat').textContent.slice(-350)+'\n学生：'+($('say').value||(own?'':$('tell').value)).slice(-220)
  if(!own)assisted=true
  try{
   const r=await api('coach60',{question,image,model:$('model').value,mode,step:own?mode:steps[stage]})
   if(!alive()||ticket!==seq)return
   $('chat').textContent+=($('say').value?'\n我：'+$('say').value:'')+'\n老师：'+report(r)+'\n'
   $('say').value='';notify('')
  }finally{if(alive()&&ticket===seq)$('ask').disabled=false}
 })
 if($('parent'))$('parent').onclick=()=>{
  const current=id
  dialog.close()
  setTimeout(()=>hub47.manage53(async pin=>{
   await api('coach60',{parent:true,pin})
   if(kid!==learner47||student24.active())return
   const node=nodes.get(current),last=history(current).at(-1)
   dialog.innerHTML=`<style>#coach60{width:min(600px,94vw);padding:22px;max-height:90dvh;border:0;border-radius:14px;color:#16364a;line-height:1.7}#coach60 button{padding:10px;color:white;background:#006963;border-radius:8px}</style><button id="back60">回到学生练习</button><h2>备课 · ${escape(node.title)}</h2>
   <p>最近卡点　${escape(last?.cause||'尚未记录')}。先让孩子复述题意，再问依据。</p><p>${escape(node.tip)}</p>`+node.forms.map(x=>`<p>${escape(x.text)}<br>${escape(x.answer)} · ${escape(x.why)}</p>`).join('')+`<button id="compare60">对比 4B / 9B</button><p>固定测试 · 学生写 −3² = 9，如何追问？检查规则只供参考。</p><div id="scores60" style="white-space:pre-line"></div>`
   dialog.showModal()
   $('back').onclick=()=>{dialog.close();setTimeout(()=>openCoach60(current),80)}
   $('compare').onclick=async()=>{
    const out=$('scores');$('compare').disabled=true
    for(const model of ['4','9']){
     if(!out.isConnected||!dialog.open)break
     out.textContent+=model+'B　'
     try{const r=await api('coach60',{model,test:true});out.textContent+=report(r)+'\n需复核　'+(Object.keys(r.checks).filter(k=>!r.checks[k]).join(' / ')||'请人工核对教学内容')+'\n'}
     catch(e){out.textContent+=e.message+'\n'}
    }
   }
  }),90)
 }
 load(initial,start?form:((history(initial).at(-1)?.form??-1)+1)%nodes.get(initial).forms.length,previous)
}
})()/*coachlinks63:begin*/
;(function(){
 if(window.familyCoach63)return
 window.familyCoach63=true
 const one=s=>document.querySelector(s)
 async function start(text,file){
  if(!window.openCoach60||one('#coach60[open]'))return
  if(guard29.blocked)return guard29.crisis()
  if(!guard29.saved()&&!guard29.visitor)return guard29.consent(()=>start(text,file))
  const kid=learner47
  const stem=String(text||'').trim()
  const topic=stem?MathTrail7.match(stem,''):null
  await openCoach60(MathTrail7.nodes.has(topic)?topic:undefined)
  const d=one('#coach60[open]')
  if(!d||learner47!==kid||!one('#custom60'))return
  const details=one('#ai60')
  if(!details)return
  const menu=one('#menu60'),lesson=one('#lesson60')
  if(menu&&lesson){
   menu.hidden=lesson.hidden=true
   const toggle=document.createElement('button')
   toggle.type='button'
   toggle.textContent=topic?'展开相关数学练习':'另选七年级数学练习'
   toggle.onclick=()=>{lesson.hidden=menu.hidden=!menu.hidden;toggle.textContent=menu.hidden?'展开数学练习':'收起数学练习'}
   details.after(toggle)
  }
  details.open=true
  one('#custom60').value=stem.slice(0,800)
  if(file){
   const files=new DataTransfer()
   files.items.add(file)
   const input=one('#file60')
   input.files=files.files
   input.dispatchEvent(new Event('change',{bubbles:true}))
  }
  if(stem.length>800)one('#coach60 output').textContent='已带入前 800 字，请核对题干或补充题图。'
  if(!stem&&!file)one('#coach60 output').textContent='请粘贴题目或选择一张作业照片。'
  d.scrollTop=0
  one('#say60')?.focus({preventScroll:true})
 }
 function add(parent,label,handler,kind){
  if(!parent||parent.querySelector('[data-help63]'))return
  const b=document.createElement('button')
  b.type='button';b.dataset.help63=kind;b.textContent=label
  b.onclick=e=>{e.stopPropagation();handler()}
  if(kind==='lesson'){const span=document.createElement('span');span.append(b);parent.append(span)}else parent.append(b)
 }
 function attach(){
  if(!window.openCoach60)return
  add(one('#stem14')&&one('#commit14')?.parentElement,'直接启发辅导',()=>{
   const files=typeof selected==='undefined'?[]:selected[0]||[]
   if(files.length>1||files.length===1&&!/^image\//.test(files[0].type)&&!/\.(png|jpg|jpeg|bmp|webp)$/i.test(files[0].name))return tip('请选一张题图，或先导入完整试卷后逐题辅导。')
   start(one('#stem14')?.value,files[0])
  },'photo')
  add(one('#recall57 [data-original]')?.parentElement,'启发辅导',()=>start(one('#recall57 h3')?.textContent),'review')
  add(one('#fHead'),'启发辅导',()=>{
   const a=evening.pack?.[evening.current()]
   const x=a?.source&&all.find(o=>o.id===a.source)?.items?.find(q=>q.n===a.n)
   start(x?.text||x?.d?.[1]||a?.stem||a?.ask)
  },'lesson')
  one('#logbody')?.querySelectorAll(':scope > article').forEach((el,i)=>{
   add(el.querySelector('.actions'),'启发辅导',()=>{
    const x=typeof logSelection==='undefined'?null:logSelection[i]?.x
    start(x?.text||x?.d?.[1]||el.querySelector('h3')?.textContent)
   },'mistake')
  })
 }
 let pending=false
 new MutationObserver(()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;attach()})}}).observe(document.body,{subtree:true,childList:true})
 attach()
})()
/*coachlinks63:end*/