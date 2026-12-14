(() => {
  const dialog = add(document.body,'dialog','')
  dialog.style.cssText='width:min(580px,90vw);max-height:85vh;border:1px solid #accac0;border-radius:14px;padding:22px;color:#113c35'
  const button=(el,title,fn)=>{
    const b=add(el,'button',title)
    b.type='button'
    b.onclick=async()=>{
      b.disabled=true
      try { await fn(b) } catch(e) { alert(e.message) }
      finally { b.disabled=false }
    }
    return b
  }
  async function post(path,data){
    const r=await fetch('/extras/'+path,{method:'POST',headers:{'Content-Type':'application/json','X-Tutor':'local'},body:JSON.stringify(data)})
    if(!r.ok) throw Error('请求失败，请检查辅导工具配置或缩短内容。')
    if(r.headers.get('content-type')==='video/mp4') return r.blob()
    const result=await r.json()
    if(result.error) throw Error(result.message||result.error)
    return result
  }
  button($('actions'),'辅导工具',()=>dialog.showModal())
  button(dialog,'关闭',()=>dialog.close())
  const section=title=>{
    const d=add(dialog,'details','')
    add(d,'summary',title)
    return d
  }
  const field=(el,label,type='text')=>{
    const input=add(el,'input','')
    input.placeholder=label
    input.type=type
    input.autocomplete='off'
    input.style.width='100%'
    return input
  }
  const mic=section('中文听写 · 本机识别')
  const notes=add(mic,'textarea','')
  notes.placeholder='口述或输入复习笔记，可复制或用来找题。关闭页面后清空。'
  notes.style.width='100%'
  const encode=bytes=>{
    let s=''
    for(let i=0;i<bytes.length;i+=8192) s+=String.fromCharCode(...bytes.subarray(i,i+8192))
    return btoa(s)
  }
  let stop
  const record=button(mic,'开始听写（最长 30 秒）',async b=>{
    if(stop) return stop()
    const stream=await navigator.mediaDevices.getUserMedia({audio:true})
    let ctx,timer
    try {
      ctx=new AudioContext({sampleRate:16000})
      const chunks=[],node=ctx.createScriptProcessor(4096,1,1)
      node.onaudioprocess=e=>chunks.push(Int16Array.from(e.inputBuffer.getChannelData(0),v=>Math.round(Math.max(-1,Math.min(1,v))*32767)))
      ctx.createMediaStreamSource(stream).connect(node)
      node.connect(ctx.destination)
      b.textContent='停止并识别'
      b.disabled=false
      await new Promise(resolve=>{stop=resolve;timer=setTimeout(resolve,30000)})
      stream.getTracks().forEach(t=>t.stop())
      node.disconnect()
      stop=null
      b.disabled=true
      b.textContent='正在识别…'
      const bytes=new Uint8Array(await new Blob(chunks).arrayBuffer())
      notes.value+=(await post('speech',{pcm:encode(bytes)})).text
    } finally {
      clearTimeout(timer)
      stop=null
      stream.getTracks().forEach(t=>t.stop())
      await ctx?.close()
      b.textContent='开始听写（最长 30 秒）'
    }
  })
  dialog.onclose=()=>stop?.()
  button(mic,'用笔记搜索题目',()=>{ $('query').value=notes.value.trim();draw();dialog.close() })

  const ima=section('腾讯 IMA · 联网查询')
  add(ima,'p','连接时向腾讯 IMA 验证凭据，Windows 加密保存。搜索只发送手填关键词和知识库标识，请勿输入学生信息。')
  const client=field(ima,'Client ID'), key=field(ima,'API Key','password')
  const bases=add(ima,'select',''),query=field(ima,'手动输入关键词')
  const results=add(ima,'div','')
  async function list(data,append=false){
    const r=await post('ima',data)
    if(!append) bases.replaceChildren()
    for(const item of r.items) bases.add(new Option(item.title,item.id))
    more.hidden=!r.next
    more.onclick=()=>list({action:'bases',cursor:r.next},true).catch(e=>alert(e.message))
    results.textContent=bases.length?'请选择知识库':'暂无知识库'
  }
  button(ima,'连接并保存',async()=>{try{await list({action:'connect',client:client.value,key:key.value})}finally{key.value=''}})
  button(ima,'读取已连接的知识库',()=>list({action:'bases'}))
  const more=button(ima,'更多知识库',()=>{})
  more.hidden=true
  button(ima,'联网搜索',async()=>{
    results.replaceChildren()
    const r=await post('ima',{action:'search',base:bases.value,query:query.value})
    if(!r.items.length) results.textContent='未找到相关资料'
    for(const item of r.items){
      add(results,'strong',item.title)
      add(results,'p',item.summary)
      if(item.id) button(results,'获取原文链接',async b=>{
        const src=await post('ima',{action:'source',media:item.id})
        if(!src.url) return alert(src.notice)
        const url=new URL(src.url)
        if(url.protocol!=='https:') return
        const link=add(results,'a','在 '+url.hostname+' 打开')
        link.href=url.href;link.rel='noreferrer';link.target='_blank'
        b.replaceWith(link)
      })
    }
  })
  button(ima,'清除本机凭据',async()=>{
    await post('ima',{action:'clear'})
    bases.replaceChildren();more.hidden=true
    client.value=key.value=query.value=''
    results.textContent='已清除'
  })

  const agent=section('MCP · 连接本机助手')
  const tab=crypto.randomUUID()
  const send=(action,params={})=>post('agent',{tab,action,...params})
  add(agent,'p','仅授权可信客户端。授权后可读取卷名、题号和统计，切换页面或在本机展开讲解。客户端可能将目录发给云端模型。')
  const config=add(agent,'textarea','')
  config.readOnly=true
  config.style.width='100%'
  button(agent,'显示客户端配置',async()=>{config.value=(await send('config')).config})
  const clients=add(agent,'div','')
  function execute({name,args}){
    const books=state.books
    if(name==='list_papers') return books.map(b=>({paper:b.id,title:b.name,numbers:b.items.map(q=>q.n)}))
    if(name==='study_summary') return {papers:books.length,questions:books.reduce((n,b)=>n+b.items.length,0),
      wrong:books.reduce((n,b)=>n+b.items.filter(q=>state.progress[b.id]?.[q.n]?.wrong).length,0)}
    if(name==='show_page'&&args.page==='apps'){dialog.close();shortcuts.openHub();return {ok:true}}
    const book=books.find(b=>b.id===args.paper)
    const q=book?.items.find(q=>+q.n===args.number)
    if(name==='show_question'&&!q) return {error:'找不到题目'}
    dialog.close()
    $('book').value=book?.id||''
    $('miss').checked=args.page==='errors'
    $('pending').checked=false
    $('query').value=''
    draw()
    const el=q?document.getElementById('lesson-'+book.id+'-'+q.n):$('list')
    if(args.panel==='explain') el.querySelector('details:last-of-type').open=true
    el.scrollIntoView({block:'center'})
    return {ok:true}
  }
  let last='',connected=false,busy=false
  async function poll(){
    if(busy||(!connected&&!dialog.open)) return
    busy=true
    try {
      const {items,command}=await send('poll')
      connected=items.some(x=>x.here)
      if(JSON.stringify(items)!==last){
        last=JSON.stringify(items)
        clients.textContent=items.length?'':'等待客户端连接'
        for(const x of items){
          add(clients,'p',x.name+' · '+x.id.slice(-6))
          if(!x.active) button(clients,'授权本页',async()=>{
            if(confirm('允许此客户端读取试卷目录和统计、切换题目及显示答案？')) {
              await send('accept',{id:x.id});connected=true
            }
          })
          button(clients,'断开',()=>send('drop',{id:x.id}))
        }
      }
      if(command){
        let result
        try {result=execute(command)}catch{result={error:'操作失败'}}
        await send('reply',{id:command.id,request:command.request,result})
      }
    } catch {last='';clients.textContent='连接中断'}
    finally {busy=false}
  }
  setInterval(poll,1200)

  function slide(text,i,total){
    const c=document.createElement('canvas')
    c.width=1280;c.height=720
    const g=c.getContext('2d')
    g.fillStyle='#f2faf6';g.fillRect(0,0,1280,720)
    g.fillStyle='#08654e';g.font='bold 32px sans-serif'
    g.fillText('家庭自习室   /   讲题微课',72,78)
    g.fillText((i+1)+' / '+total,1080,78)
    g.fillRect(72,112,1136*(i+1)/total,6)
    g.fillStyle='#143d35';g.font='42px sans-serif'
    let line='',y=205
    for(const ch of text){
      if(g.measureText(line+ch).width>1130){g.fillText(line,72,y);line='';y+=62}
      line+=ch
    }
    g.fillText(line,72,y)
    return {text,image:c.toDataURL('image/jpeg',.88).split(',')[1]}
  }
  window.lessonButton=(a,b,q)=>{
    a.id='lesson-'+b.id+'-'+q.n
    const d=add(a,'details','')
    add(d,'summary','制作配音微课')
    add(d,'small','每行一页，最多 20 页，每页 150 字。请核对题目和答案，图形需对照原卷。')
    const script=add(d,'textarea',[q.text,q.ai?.开场问题,q.ai?.递进提示,q.ai?.推导,q.answer||q.ai?.结论,q.ai?.易错].filter(Boolean).join('\n'))
    script.style.width='100%'
    const status=add(d,'p','')
    button(d,'生成或播放 MP4',async()=>{
      const lines=script.value.split(/\n/).map(x=>x.trim()).filter(Boolean)
      if(!lines.length||lines.length>20||lines.some(x=>x.length>150)) throw Error('请分行整理，限 1 至 20 页，每页最多 150 字。')
      const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(lines)))
      const id=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')
      let r=await post('micro',{action:'make',id,slides:lines.map((x,i)=>slide(x,i,lines.length))})
      while(r.progress<100){
        status.textContent=r.message
        await new Promise(resolve=>setTimeout(resolve,1200))
        r=await post('micro',{action:'status',id})
        if(!r.progress) throw Error('请重新生成')
      }
      const blob=await post('micro',{action:'play',id})
      status.textContent='已生成，含参考答案的微课请由家长保管。'
      const video=d.querySelector('video')||add(d,'video','')
      if(video.src) URL.revokeObjectURL(video.src)
      video.src=URL.createObjectURL(blob)
      video.controls=true;video.style.width='100%'
    })
  }
  if(state?.books) draw()
})()
