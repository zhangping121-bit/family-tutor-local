// One dictation target per editable control. Never wrap a field or alter form order.
;(() => {
  if (window.familyVoice56) return
  const icon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/></svg>'
  const style = `
  .micInput23:not(.fdMic56),.hide-mic23 .fdMic56,button.fdMic56.fdMic56.fdMic56[hidden] {display:none!important}
  .fdField56 {padding-right:var(--voice-pad,36px)!important;box-sizing:border-box}
  button.fdMic56.fdMic56.fdMic56 {display:grid;place-items:center;position:fixed;z-index:2147483400;box-sizing:border-box;
    width:var(--mic-size,30px)!important;height:var(--mic-size,30px)!important;min-width:0!important;min-height:0!important;
    max-width:none!important;padding:0!important;margin:0!important;line-height:1!important;border:none!important;
    border-radius:8px!important;background:transparent!important;box-shadow:none!important;cursor:pointer;
    color:#46637d!important;transform:none!important;transition:background .12s;touch-action:manipulation}
  button.fdMic56.fdMic56.fdMic56:is(:hover,:focus-visible,.engaged56){background:#eaf1ff!important;color:#1955d1!important}
  button.fdMic56.fdMic56.fdMic56:focus-visible{outline:2px solid #215bea}
  button.fdMic56 svg{display:block;pointer-events:none;width:18px;height:18px}
  #speech23.v56{box-sizing:border-box;border:1px solid #dbe3ed;border-radius:18px;padding:22px;width:min(480px,94vw);max-height:92dvh;overflow:auto;color:#11233c;background:white;box-shadow:0 16px 56px #12234230}
  #speech23.v56::backdrop{background:#10233c66}
  #speech23.v56 header,#speech23.v56 footer{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  #speech23.v56 header{justify-content:space-between;background:none;color:#11233c;position:static;width:auto;height:auto;padding:0}
  #speech23.v56 h2{font-size:20px;margin:0;font-weight:720}
  #speech23.v56 p{margin:12px 0;color:#365574;font-size:15px;line-height:1.6}
  #speech23.v56 textarea{width:100%;min-height:102px;max-height:30dvh;font-size:16px;padding:12px;box-sizing:border-box;line-height:1.6;resize:vertical}
  #speech23.v56 footer{margin-top:12px}
  #speech23.v56 small{display:block;line-height:1.65;color:#546782;margin-top:12px;font-size:13px}
  #speech23.v56 button{min-height:36px}
  #speech23.v56 #put23{margin-left:auto}
  #speech23.v56 #stopSpeech23{background:#bc372d;color:white;border:0}
  #speech23.v56 #stopSpeech23[hidden],#speech23.v56 #redo23[hidden]{display:none!important}
  #speech23.v56 button:disabled{opacity:.5;cursor:default}
  @media(max-width:480px){#speech23.v56{padding:16px}#speech23.v56 button{min-height:40px}}
  `
  const selector = 'input,textarea'
  const enabled = () => !document.documentElement.classList.contains('hide-mic23')
  function valid(f) {
    if (!f?.isConnected || !f.matches(selector) || f.readOnly || f.matches(':disabled') ||
        !['textarea','search','text','number','tel','url','email'].includes(f.type)) return false
    if (f.closest('#speech23,#imaAuth22,#agents23,[inert],[data-no-voice],[hidden]')) return false
    if (f.closest('#login24') && !f.matches('input[name=student][type=text],input[name=student]:not([type])')) return false
    const hint=[f.name,f.id,f.autocomplete,f.placeholder,f.getAttribute('aria-label'),f.labels?.[0]?.firstChild?.nodeValue].join(' ')
    return !/(?:pin(?:\d+)?\b|pwd|password|passcode|passkey|secret|token|authorization|one-time-code|api[ _-]?key|client[ _-]?id|credential|hash50|sha-?256|backupcode|密码|口令|授权码|密钥|秘钥|令牌|家长码|孩子码|学生码|登录码|验证码|访问码|激活码|配对码|安全码)/i.test(hint)
  }
  let last, active, composition=false
  // Convert only unambiguous spoken numbers. Leave incomplete phrases for correction.
  function spokenNumber(value, score) {
    let s = value.normalize('NFKC').trim().replace(/[。！？，、!,?]+$/, '').replace(/\s+/g,'')
    if (score) s = s.replace(/分$/, '')
    s = s.replace(/^负/, '-').replace('点', '.').replace(/[零〇一二两三四五六七八九]/g, c =>
      String('零一二三四五六七八九'.indexOf(c === '〇' ? '零' : c === '两' ? '二' : c)))
    if (/^-?\d+(?:\.\d+)?$/.test(s)) return s
    const m = s.match(/^(-)?(?:([1-9])百)?(0?[1-9]?十)?(\d{1,2})?(\.\d+)?$/)
    if (!m || !(m[2] || m[3])) return value
    const [,sign,hundreds,tens,units,fraction] = m
    if (tens && !/^[1-9]十$/.test(tens) && (hundreds || tens !== '十')) return value
    if (units && !(hundreds && !tens ? /^0[1-9]$/ : /^[1-9]$/).test(units)) return value
    const n = (Number(hundreds || 0)*100) + (tens ? Number(tens.slice(0,-1) || 1)*10 : 0) + Number(units || 0)
    return (sign || '') + n + (fraction || '')
  }

  function finish() { active?.close() }
  function start(field,record=true) {
    if (!enabled() || active) return
    if (!valid(field) || !field.getClientRects().length) field=null
    const original=field?.value??''
    const a=field?.selectionStart??original.length, b=field?.selectionEnd??a
    const d=document.createElement('dialog')
    d.id='speech23'
    d.className='box23 v56'
    d.setAttribute('aria-labelledby','speechTitle56')
    d.innerHTML=`<header><h2 id="speechTitle56">语音输入</h2><button type="button" class="x23">关闭</button></header>
      <p role="status" aria-live="polite"></p><textarea rows="4" aria-label="口述文字，确认前可修改" placeholder="先核对文字，再插入"></textarea>
      <footer><button type="button" id="stopSpeech23" hidden>停止并识别</button><button type="button" id="redo23">开始录音</button>
      <button type="button" id="put23" class="green">`+(field?'插入文字':'复制文字')+`</button></footer>
      <small>确认后才会插入，不会自动提交。也可用输入法的语音键口述，Windows 可按 Win + H。</small>`
    const $=sel=>d.querySelector(sel)
    const msg=$('p'),out=$('textarea'),stop=$('#stopSpeech23'),redo=$('#redo23'),put=$('#put23')
    const numeric=field?.type==='number'
    const score=numeric && ['score','max'].includes(field.name)
    const compact=field?.type==='search' || field?.type==='url' || field?.type==='email'
    const fieldDoc=field?.ownerDocument
    const hostFrame=fieldDoc?.defaultView?.frameElement
    const sourceDialog=field?.closest('dialog')
    const canRecord=!!(window.AudioContext && navigator.mediaDevices?.getUserMedia && window.MediaRecorder?.isTypeSupported('audio/webm') && !document.documentElement.dataset.container)
    let recorder,stream,timer,abort,cycle=0,closed=false
    active=d
    document.body.append(d)
    function cleanup(){
      clearInterval(timer)
      if(recorder?.state==='recording')recorder.stop()
      stream?.getTracks().forEach(t=>t.stop())
      stream=null
    }
    function end() {
      if(closed)return
      closed=true;cycle++;abort?.abort();cleanup()
      active=null
      sourceDialog?.removeEventListener('close',end)
      if(d.open)d.close()
      d.remove()
    }
    sourceDialog?.addEventListener('close',end,{once:true})
    d.addEventListener('close',end,{once:true})
    d.addEventListener('cancel',end,{once:true})
    $('.x23').onclick=end
    d.addEventListener('keydown',e=>e.stopPropagation())
    out.oncompositionstart=()=>composition=true
    out.oncompositionend=()=>composition=false
    function editing(text,focus=true) {
      msg.textContent=text
      stop.hidden=true;redo.hidden=!canRecord;redo.disabled=false
      put.disabled=false;out.readOnly=false
      if(focus)out.focus()
    }
    async function listen() {
      if(!d.open || !canRecord)return
      const id=++cycle
      const alive=()=>!closed && d.open && id===cycle
      const chunks=[]
      msg.textContent='正在打开麦克风…'
      redo.disabled=true;put.disabled=true;out.readOnly=true
      try{
        const s=await navigator.mediaDevices.getUserMedia({audio:true})
        if(!alive()){s.getTracks().forEach(t=>t.stop());return}
        stream=s
        recorder=new MediaRecorder(s,{mimeType:'audio/webm'})
        recorder.ondataavailable=e=>{if(alive()&&e.data.size)chunks.push(e.data)}
        recorder.onerror=()=>{if(alive()){cycle++;cleanup();editing('录音中断了，可以重试或用输入法口述。')}}
        recorder.onstop=async()=>{
          if(!alive())return
          cleanup();stop.hidden=true;redo.hidden=false;redo.textContent='再录一段'
          msg.textContent='正在本机识别…'
          abort=new AbortController()
          const timeout=setTimeout(()=>abort.abort(),80000)
          try{
            // Windows dictation expects 16 kHz mono, signed 16-bit PCM.
            const context=new AudioContext({sampleRate:16000})
            let samples
            try {
              const buffer=await context.decodeAudioData(await new Blob(chunks,{type:'audio/webm'}).arrayBuffer())
              samples=buffer.getChannelData(0)
            } finally {await context.close()}
            if(!alive())return
            const count=Math.min(samples.length,16000*60)
            if(count<801)return editing('录音时间太短了，请再试一次。')
            const bytes=new Uint8Array(count*2),pcm=new DataView(bytes.buffer)
            for(let i=0;i<count;i++)pcm.setInt16(i*2,Math.round(Math.min(1,Math.max(-1,samples[i]))*32767),true)
            const pieces=[]
            for(let i=0;i<bytes.length;i+=8192)pieces.push(String.fromCharCode(...bytes.subarray(i,i+8192)))
            const resp=await fetch('/api/speech',{method:'POST',headers:{'X-Tutor':'local','Content-Type':'application/json'},
              body:JSON.stringify({pcm:btoa(pieces.join(''))}),signal:abort.signal})
            const data=await resp.json()
            if(!alive())return
            if(!resp.ok||!data.text)return editing(data.error||'没有听清，可重试或用输入法口述。')
            let text=data.text.trim()
            if(compact||numeric)text=text.replace(/[。！？，、]+$/,'')
            if(numeric)text=spokenNumber(text,score)
            out.value+=text
            editing('请核对文字，尤其是数字和符号。可以修改后再插入。')
            out.setSelectionRange(out.value.length,out.value.length)
          }catch{if(alive())editing('本机识别暂时不可用，请尝试输入法语音或直接填写。')}
          finally{clearTimeout(timeout);chunks.length=0}
        }
        recorder.start()
        stop.hidden=false;redo.hidden=true;stop.focus()
        let seconds=0
        msg.textContent='正在听，请说话。每段最多 60 秒。'
        timer=setInterval(()=>{
          if(!alive())return cleanup()
          msg.textContent='正在听　'+(++seconds)+' / 60 秒'
          if(seconds>=60)cleanup()
        },1000)
      }catch{
        cleanup()
        if(alive())editing('未能打开麦克风。请检查设备和浏览器权限，或用输入法口述。')
      }
    }
    if(numeric)out.addEventListener('change',()=>{out.value=spokenNumber(out.value,score)})
    stop.onclick=cleanup
    redo.onclick=listen
    put.onclick=async()=>{
      if(composition || !d.open || put.disabled)return
      let text=numeric ? spokenNumber(out.value,score) : out.value
      if(!text.trim()){editing('先说一段话或输入文字。');return}
      if(!field){
        try{await navigator.clipboard.writeText(text);end()}catch{out.select();msg.textContent='已选中，请手动复制。'}
        return
      }
      if(!valid(field)||!field.getClientRects().length||field.value!==original||
          (hostFrame&&(!hostFrame.isConnected||hostFrame.contentDocument!==fieldDoc))||
          (sourceDialog&&!sourceDialog.open)){
        out.select();msg.textContent='原输入框已关闭或内容有变化，请复制文字后再核对。';return
      }
      if(field.type!=='textarea')text=text.replace(/\r?\n/g,' ')
      const value=numeric?text.trim():original.slice(0,a)+text+original.slice(b)
      if(field.maxLength>=0 && value.length>field.maxLength){
        msg.textContent='超过字数限制，请再精简 '+(value.length-field.maxLength)+' 个字。';out.focus();return
      }
      if(numeric){
        const probe=field.cloneNode()
        probe.value=value
        if(!probe.value||!probe.validity.valid){editing('请核对数字、范围和小数位，再插入。');return}
      }
      end()
      field.focus({preventScroll:true})
      if(numeric||field.type==='email')field.value=value
      else field.setRangeText(text,a,b,'end')
      const E=fieldDoc.defaultView.Event
      field.dispatchEvent(new E('input',{bubbles:true}))
      // A confirmed insertion is an edit, including for fields that only save on change.
      if(field.isConnected && field.value!==original)field.dispatchEvent(new E('change',{bubbles:true}))
    }
    d.showModal()
    composition=false
    if(record&&canRecord)listen()
    else editing(canRecord?'用常用输入法口述，或点「开始录音」在本机识别。':'请用设备输入法的语音键口述，核对后再插入。')
  }
  const installed=new WeakSet()
  function bind(doc) {
    if(!doc?.body||installed.has(doc))return
    installed.add(doc)
    const win=doc.defaultView
    const css=doc.createElement('style')
    css.textContent=style;doc.head.append(css)
    const pairs=new Map()
    let nextFrame=0,dirty=true
    function schedule(rebuild=false) {
      dirty=dirty||rebuild
      if(!nextFrame)nextFrame=win.requestAnimationFrame(draw)
    }
    const ro=new win.ResizeObserver(()=>schedule())
    ro.observe(doc.body)
    const onFrame=frame=>{
      if(frame.id!=='wbFrame')return
      try{bind(frame.contentDocument)}catch{}
    }
    function scan() {
      for(const [field,button] of pairs){
        if(valid(field)&&enabled())continue
        button.remove();ro.unobserve(field)
        field.classList.remove('fdField56')
        field.style.removeProperty('--voice-pad')
        pairs.delete(field)
      }
      if(!enabled())return
      doc.querySelectorAll('iframe#wbFrame').forEach(onFrame)
      for(const f of doc.querySelectorAll(selector)){
        if(!valid(f)||pairs.has(f))continue
        const btn=doc.createElement('button')
        btn.type='button';btn.className='fdMic56';btn.hidden=true
        btn.innerHTML=icon
        const name=f.getAttribute('aria-label')||f.placeholder||f.labels?.[0]?.firstChild?.nodeValue?.trim()||''
        btn.title='语音输入'+(name?' · '+name.slice(0,36):'')+'（F2 可用输入法）'
        btn.setAttribute('aria-label','语音输入'+(name?'，'+name.slice(0,36):''))
        btn.onpointerdown=e=>e.preventDefault()
        btn.onclick=e=>{e.preventDefault();e.stopPropagation();last=f;start(f)}
        pairs.set(f,btn)
        ro.observe(f)
      }
    }
    function draw(){
      nextFrame=0
      if(dirty){dirty=false;scan()}
      const modal=doc.querySelectorAll('dialog:modal')
      const front=modal[modal.length-1]
      for(const [f,btn] of pairs){
        const rect=f.getBoundingClientRect()
        const dialog=f.closest('dialog')
        if(!rect.width || !rect.height || rect.bottom<0 || rect.top>win.innerHeight || rect.right<0 ||
           rect.left>win.innerWidth || (front && !front.contains(f)) || win.getComputedStyle(f).visibility!=='visible'){
          btn.hidden=true;continue
        }
        const host=dialog||doc.body
        if(btn.parentNode!==host){
          const last=dialog?.lastElementChild
          host.insertBefore(btn,last?.matches('[role=status],[role=alert]')?last:null)
        }
        const size=Math.max(20,Math.min(rect.height-4,rect.width<92?24:32))
        const pad=(size+5)+'px'
        if(!f.classList.contains('fdField56'))f.classList.add('fdField56')
        if(f.style.getPropertyValue('--voice-pad')!==pad)f.style.setProperty('--voice-pad',pad)
        const x=rect.right-size-3-(f.type==='textarea' && f.offsetWidth-f.clientWidth>5?Math.min(18,f.offsetWidth-f.clientWidth-2):0)
        const y=rect.top+(f.type==='textarea' && rect.height>48?4:(rect.height-size)/2)
        const hit=doc.elementFromPoint(x+size/2,y+size/2)
        if(hit!==f && hit!==btn && !btn.contains(hit)){btn.hidden=true;continue}
        btn.hidden=false
        btn.style.setProperty('--mic-size',size+'px')
        btn.style.left=x+'px';btn.style.top=y+'px'
        btn.classList.toggle('engaged56',f===doc.activeElement)
      }
    }
    const watch=new win.MutationObserver(records=>{
      if(records.some(r=>r.type==='attributes'?!r.target.matches?.('.fdMic56'):Array.from(r.addedNodes).concat(Array.from(r.removedNodes)).some(n=>!n.matches?.('.fdMic56'))))schedule(true)
    })
    watch.observe(doc.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','open','disabled','readonly','type','inert']})
    new win.MutationObserver(()=>schedule(true)).observe(doc.documentElement,{attributes:true,attributeFilter:['class']})
    doc.addEventListener('load',e=>{if(e.target.id==='wbFrame')onFrame(e.target)},true)
    doc.addEventListener('focusin',e=>{if(e.target.matches?.(selector)&&!e.target.closest('#speech23'))last=valid(e.target)?e.target:null;schedule()},true)
    doc.addEventListener('keydown',e=>{
      if(e.key==='F2' && !e.isComposing && valid(e.target)&&enabled()){
        e.preventDefault();e.stopImmediatePropagation();start(e.target,false)
      }
    },true)
    for(const type of ['scroll','focusout','transitionend','animationend','input'])doc.addEventListener(type,()=>schedule(),true)
    win.addEventListener('resize',()=>schedule())
    win.visualViewport?.addEventListener('resize',()=>schedule())
    win.visualViewport?.addEventListener('scroll',()=>schedule())
    schedule(true)
  }
  window.familyVoice56={bind,finish,start:()=>start(last,false),leave:()=>{last=null;finish()}}
  window.addEventListener('pagehide',finish)
  window.addEventListener('hashchange',finish)
  bind(document)
})()

// FamilyDesk public links. Nothing from a learner profile is included.
;(() => {
  if (window.fdLinks56) return
  const project='https://github.com/zhangping121-bit/family-tutor-local'
  const logo='<svg viewBox="0 0 36 36" width="34" height="34" aria-hidden="true"><path d="M3 10q9 0 13 5v17Q10 27 3 27Z" fill="#2154cf"/><path d="M33 10q-9 0-13 5v17q5-5 13-5Z" fill="#6095ff"/><circle cx="18" cy="6" r="4" fill="#ffad32"/></svg>'
  const style=document.createElement('style')
  style.textContent=`
  #info45 nav{display:flex;flex-wrap:wrap;gap:4px 12px}
  #info45 nav button{white-space:nowrap}
  #root .legal45 button[data-doc45=invite],#info45 nav [data-doc45=invite]{color:#2059b4}
  .fdLinkDialog56 {padding:0;background:#fff;color:#102440;border:1px solid #dce4ef;border-radius:19px;
    box-shadow:0 15px 60px #091a3730;box-sizing:border-box;max-width:96vw;max-height:94dvh;width:475px;overflow:auto}
  .fdLinkDialog56::backdrop{background:#10233b80}
  .fdLinkDialog56>header{background:white;color:#102440;position:static;width:auto;height:auto;display:flex;align-items:center;gap:9px;padding:14px 19px;border-bottom:1px solid #e2e8f0}
  .fdLinkDialog56 h2{font-size:18px;color:#132849;line-height:1.3;margin:0;font-weight:700}
  .fdLinkDialog56>header button:last-child{margin-left:auto}
  .fdLinkDialog56 .inviteBody56{padding:19px 22px 23px;text-align:center}
  .fdLinkDialog56 p{margin:5px 0;font-size:14px;line-height:1.7;color:#4c607c}
  .fdLinkDialog56 h3{font-size:22px;margin:0 0 4px;line-height:1.5;font-weight:750}
  .fdLinkDialog56 .qr56{display:block;width:186px;height:186px;margin:6px auto 0;image-rendering:pixelated}
  .fdLinkDialog56 a{color:#1e5fc9;overflow-wrap:anywhere}
  .fdLinkDialog56 .qrLink56{display:block;font-size:13px;color:#22509b;margin:0 0 12px}
  .fdLinkDialog56 .copy56{background:#f3f6fb;border-radius:12px;color:#253a55;padding:12px;text-align:left;font-size:14px;white-space:pre-wrap;overflow-wrap:anywhere;user-select:text}
  .fdLinkDialog56 .actions56{display:flex;gap:8px;flex-wrap:wrap;margin:16px 0 8px;justify-content:center}
  .fdLinkDialog56 button,.fdLinkDialog56 .actions56 a{padding:7px 13px;line-height:1.4;font-size:14px;font-weight:600;text-decoration:none;border-radius:9px;border:1px solid #d6dfec;background:#fff;color:#233e61}
  .fdLinkDialog56 button.primary56{background:#215bea;color:white;border-color:#215bea}
  .fdLinkDialog56 [role=status]{font-size:13px;color:#336449;margin:6px 0 0}
  #official56{width:98vw;max-width:1580px;height:95dvh;max-height:100dvh;overflow:hidden}
  #official56[open]{display:flex;flex-direction:column}
  #official56 iframe{display:block;flex:1;min-height:0;width:100%;border:0}
  #official56 header{padding:9px 15px}
  #official56 [data-share]{margin-left:auto}
  #official56 header button:last-child{margin-left:0}
  #official56 [role=status]{margin:30px;text-align:center}
  #official56 *[hidden]{display:none!important}
  @media(max-width:620px){#official56{width:100vw;height:100dvh;max-width:100vw;border-radius:0}
    #official56 header{padding:9px;gap:7px}#official56 button{font-size:13px;padding:7px 9px}
    .fdLinkDialog56 .inviteBody56{padding:16px 12px}.fdLinkDialog56 .actions56{gap:6px}.fdLinkDialog56 .actions56>*{padding:7px 9px!important}
    .fdLinkDialog56 .qr56{width:164px;height:164px}.fdLinkDialog56 h3{font-size:19px}}
  #invite56.fdLinkDialog56,#official56.fdLinkDialog56{padding:0!important;border-radius:18px!important;box-sizing:border-box;max-height:94dvh!important}
  #invite56.fdLinkDialog56{width:min(500px,96vw)!important;max-width:96vw!important}
  #invite56 .inviteBody56{padding:18px 23px;text-align:center}
  #invite56 img.qr56{display:block!important;width:185px!important;height:185px!important;min-width:0!important;max-width:100%!important;max-height:none!important;margin:0 auto!important;object-fit:contain!important;image-rendering:pixelated;border:0!important;padding:0!important;transform:none!important}
  #invite56 a.qrLink56{display:inline-block;max-width:100%;line-height:1.4;text-decoration:none;color:#2452a8!important;font-weight:600;font-size:14px;background:none!important;border:none!important;min-height:0!important;padding:0!important;margin:0 auto 10px}
  #invite56 .actions56{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
  #invite56 .actions56>*{flex:1 0 auto;box-sizing:border-box;justify-content:center;display:flex;align-items:center;white-space:nowrap;font-size:14px!important;padding:7px 10px!important}
  #invite56 .actions56 .primary56{background:#215bea!important;color:white!important;border-color:#215bea!important}
  #invite56 .copy56{font-size:14px!important;line-height:1.7}
  #invite56 [role=status]{color:#4c607c;font-size:13px}
  #invite56 h3{font-size:clamp(16px,4.9vw,21px)!important;color:#112947}
  #official56.fdLinkDialog56{width:98vw!important;max-width:1580px!important;height:94dvh!important}
  #official56 iframe{height:100%;min-width:0}
  @media(max-width:540px){
    #invite56 .inviteBody56{padding:15px 12px}
    #invite56 .actions56>*{flex:1 0 42%;padding:8px!important}
    #invite56 img.qr56{width:164px!important;height:164px!important}
    #official56 header svg{display:none}
    #official56 header button{white-space:nowrap}
  }
  `
  document.head.append(style)
  function dialog(id,title) {
    const d=document.createElement('dialog')
    d.className='fdLinkDialog56';d.id=id;d.setAttribute('aria-label',title)
    d.innerHTML='<header>'+logo+'<h2>'+title+'</h2><button type="button">关闭</button></header>'
    d.querySelector('button').onclick=()=>d.close()
    d.onclose=()=>d.remove()
    document.body.append(d)
    return d
  }
  async function saveCard(img) {
    await img.decode()
    const canvas=document.createElement('canvas')
    canvas.width=1080;canvas.height=1350
    const c=canvas.getContext('2d')
    const navy='#10294a', blue='#215bea', gold='#ffae31'
    function path(d,fill) { c.fillStyle=fill;c.fill(new Path2D(d)) }
    function circle(x,y,r,color) {c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    function label(str,x,y,size,weight,color) {
      c.fillStyle=color;c.font=weight+' '+size+'px "Microsoft YaHei","PingFang SC",sans-serif'
      c.fillText(str,x,y)
    }
    c.fillStyle='#fff';c.fillRect(0,0,1080,1350)
    const sky=c.createLinearGradient(0,0,820,850)
    sky.addColorStop(0,'#edf7ff');sky.addColorStop(.55,'#f8faff');sky.addColorStop(1,'#fff4d8')
    c.fillStyle=sky;c.fillRect(0,0,1080,846)
    path('M76 80 Q97 80 109 94 V140 Q93 128 76 128Z',blue)
    path('M116 94 Q131 80 150 80 V128 Q133 128 116 140Z','#6798ff')
    circle(113,69,11,gold)
    label('家有同桌',174,110,50,800,navy)
    label('FamilyDesk',177,147,29,600,blue)
    label('AI 家庭教育辅导系统',652,110,36,600,navy)
    label('把备课交给 AI，',74,321,94,800,navy)
    label('把时间留给孩子。',74,453,94,800,blue)
    circle(821,626,181,'#ffda771f')
    circle(821,626,139,'#ffd67246')
    circle(821,626,101,'#ffb738')
    path('M0 549 Q308 500 538 710 Q767 529 1080 564 V847 H0Z','#c7dcff')
    path('M0 591 Q319 575 538 742 Q770 594 1080 613 V847 H0Z','#84b2ff')
    path('M0 652 Q290 622 538 768 Q819 644 1080 666 V847 H0Z','#467dfa')
    path('M0 702 Q290 679 538 792 Q800 704 1080 724 V847 H0Z',blue)
    path('M0 785 Q265 747 538 820 Q815 750 1080 787 V855 H0Z',navy)
    c.fillStyle='#fff';c.fillRect(0,850,1080,500)
    label('让家长辅导有方法，',74,983,54,800,navy)
    label('让孩子学习有方向。',74,1063,54,800,navy)
    label('试卷导入   ·   分步讲题   ·   错题复练',76,1170,34,500,'#365477')
    label('免费开源    /    家庭本地使用',76,1238,31,500,blue)
    c.imageSmoothingEnabled=false
    const side=img.naturalWidth/15*8
    c.drawImage(img,848-side/2,1068-side/2,side,side)
    c.textAlign='center'
    label('扫码查看介绍与安装说明',848,1293,28,600,navy)
    const a=document.createElement('a')
    a.download='家有同桌-推荐卡.png';a.href=canvas.toDataURL('image/png');a.click()
  }
  function invite() {
    if(document.getElementById('invite56'))return
    const d=dialog('invite56','推荐给朋友')
    const title='家有同桌 FamilyDesk'
    const copy='推荐你试试「家有同桌」，一套免费开源的家庭辅导系统。导入孩子的试卷，跟着提示一步步讲题，隔几天再练错题。想用 AI 备课，也可以自己接入模型。'
    const full=copy+'\n项目介绍与下载地址\n'+project
    d.insertAdjacentHTML('beforeend',`<div class="inviteBody56">
      <h3>把备课交给 AI，把时间留给孩子。</h3>
      <p>朋友扫码查看项目介绍和安装说明</p>
      <img class="qr56" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAmcAAAJnAQMAAADofGZSAAAABlBMVEUQKUr///+ed2hqAAADK0lEQVR42u3dvXHDMAyGYSQqXGoEj+LR7NE0ikdI6UInJiJBEqRUgi6cl50j+Wly9x0I/liC49gEDQ0NDQ0NDQ0NDQ0NDQ0NDe3DtR8x4/L3h6fcwmN/usaPISzp2RReMtePaVxV+xbPgYaG9t+0mkjXnFJrSSQdr5g5i9z3BJMSUPfQf5dEQkNDc0ukWPZ8xUTaS6ZSI0ksirSmsomkBRWJhIaGNjiR9pB5iNZI89kkjkRCQ0N7X40ke+Z8xRpJ8tM0ZhIJDQ1tdCKZPtJPbRxN+uclBVSNL/pIaGhowxLJjJpIZhJ3+GgGiYSGhuaZSN3IZY8pimJbqZZMp3sJ+C+goaF5zdqWWiPl1X+RGEFp6a0ZzcskEhoa2ogaKRZFeXHNLPc/8/t2h6Q+pY+EhoY2LJGaHZKbvna1+5G6lbiZGgkNDc151qYftzJNk7S+P5k5nXmqczpqJDQ0tDE1ki7o2z3b3X6ksoU7bZjUvKKPhIaG5l0jlXnZpH0kyTuO8keR0mUy59pewuo/Ghqaf40UUtnTnP1PASV5mla7TJIP3tJHQkND80+kZ86cJqBq73pJ70/6cvxuPXhLIqGhoXnXSCF0J21LIj3btpLYPhKdbTQ0NN9EKhFUq6Bbbis153AD+5HQ0NDeMWuTlDlr+7TO2o7n2tiPhIaGNi6R7qFpKz3k7Ght7XvrIJHQ0NDGJNIhZMxtJCL9biXRlThmbWhoaJ6JZLZEngSUHK8fMddu00dCQ0PzTqRyje1qMqc/5nYyp2PWhoaGNiKRyqWRL312t1dKBnuQ7fQpiYSGhuZcI23lSXcbyc1WUDrqZgASCQ0NzS+RDndISrvWJu2hkutxOyWJhIaG5lcjmXGx4bSakkmLokOXiRoJDQ3Nf9bW/RZJGXNdemtqpPyUREJDQ/NOpBhB/UTMnFx7nBRU3I+Ehob2lkQyS2/l7H+etUn9XQB2SKKhoQ1PpMOu7K5xtL/c/1gSiYSGhuaWSKaP1N3Y1vysdtNW4n4kNDS0EYlkxsX+EECOoFu7o7u0ldiPhIaG5p1ILmNDQ0NDQ0NDQ0NDQ0NDQ0NDQ/tU7RcuHcpGw9c8TgAAAABJRU5ErkJggg==" alt="家有同桌 GitHub 项目公开二维码">
      <a class="qrLink56" href="`+project+`" target="_blank" rel="noopener noreferrer">打开 GitHub 项目页 ↗</a>
      <p class="copy56"></p>
      <div class="actions56"><button type="button" class="primary56" data-copy>复制推荐语</button><button type="button" data-url>复制链接</button><button type="button" data-save>保存推荐卡</button></div>
      <p role="status">只分享公开项目链接，不包含学习记录或家庭配对码。</p></div>`)
    const node=d.querySelector('.copy56'),msg=d.querySelector('[role=status]')
    node.textContent=copy
    d.querySelector('[data-save]').onclick=async()=>{
      try{await saveCard(d.querySelector('img'));msg.textContent='推荐卡已生成，请在浏览器下载中查看。'}
      catch{msg.textContent='图片生成失败，可以复制推荐语或链接。'}
    }
    async function clip(text) {
      try{
        await navigator.clipboard.writeText(text)
        node.textContent=copy
        msg.textContent=text===full?'推荐语和下载链接已复制，可以发给朋友了。':'已复制项目链接。'
      }catch{
        node.textContent=text
        const s=window.getSelection(),range=document.createRange();range.selectNodeContents(node)
        s.removeAllRanges();s.addRange(range);msg.textContent='已选中文字，请长按复制或按 Ctrl+C。'
      }
    }
    d.querySelector('[data-copy]').onclick=()=>clip(full)
    d.querySelector('[data-url]').onclick=()=>clip(project)
    if(navigator.share){
      const send=document.createElement('button');send.type='button';send.textContent='系统分享'
      send.onclick=async()=>{try{await navigator.share({title,text:copy,url:project})}catch(e){if(e.name!=='AbortError')msg.textContent='请改用复制推荐语。'}}
      d.querySelector('.actions56').append(send)
    }
    d.showModal()
  }
  async function site() {
    if(document.getElementById('official56'))return
    const d=dialog('official56','官方网站')
    const share=document.createElement('button')
    share.type='button';share.dataset.share='';share.textContent='推荐给朋友';share.onclick=invite
    d.querySelector('header button').before(share)
    const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='正在打开家有同桌官网…'
    d.append(msg);d.showModal()
    const frame=document.createElement('iframe')
    frame.title='家有同桌官方网站'
    frame.sandbox='allow-scripts allow-popups allow-popups-to-escape-sandbox'
    frame.referrerPolicy='no-referrer'
    const receiver=e=>{
      if(e.source===frame.contentWindow&&e.data==='back-to-familydesk56')d.close()
    }
    window.addEventListener('message',receiver)
    d.addEventListener('close',()=>window.removeEventListener('message',receiver),{once:true})
    try{
      const resp=await fetch('/official')
      if(!resp.ok)throw Error()
      const page=await resp.text()
      if(!d.open)return
      frame.srcdoc=page
      d.append(frame)
      msg.hidden=true
    }catch{
      msg.textContent='官网文件暂时无法打开。'
      const link=document.createElement('a')
      link.target='_blank';link.rel='noopener noreferrer';link.href=project;link.textContent=' 查看公开项目介绍 ↗'
      msg.append(link)
    }
  }
  window.fdLinks56={site,invite}
})()

// Project and help pages only reference public information.
;(()=>{
 const pages={
  about:['关于我们','家有同桌 · FamilyDesk','让家长辅导有方法，让孩子学习有方向。','把备课交给 AI，把时间留给孩子。先让孩子说思路，再根据卡住的地方给提示。过几天换一道题独立试试，用学习记录看懂孩子的变化。','创始人　张禹煊','毕竟，孩子是我们一辈子的事业。'],
  privacy:['隐私政策','家庭资料由你管理','请监护人陪同使用，用昵称就可以建档。孩子的档案、练习、错题和成绩保存在运行本系统的电脑或家庭服务器。共用的试卷和学习资源可由不同档案使用。浏览器还会保存偏好和待同步的记录。','麦克风和相机由你主动开启。本机版可通过 Windows 中文听写处理录音。使用系统输入法时，请查看所用输入法的隐私设置。','配对手机时，选定练习和照片会通过家庭局域网传输。使用外接模型、知识库或第三方服务前，请先核对发送的内容和服务商设置。','推荐卡和推荐语仅使用公开介绍和 GitHub 链接。打开外部网页后，由相应网站处理访问请求。','在家庭档案中更正资料，在记录页面管理学习记录。清理设备前先确认已备份，另行保管或删除导出的文件。'],
  terms:['使用条款','陪孩子一起学习','本项目供家庭学习与辅导使用。请监护人协助孩子设置账号、选择资源和使用联网功能。','请只导入自己有权使用的资料，分享前检查截图和文档中是否含有个人信息。','切题、文字识别和 AI 讲解可能有误，请对照原卷、教材或老师的要求核对。学习统计仅供家庭参考。','源代码授权以项目随附的 LICENSE 文件为准。外部服务的账号、费用和使用条件由相应服务商提供。']
 }
 function open(key){
  if(key==='site'||key==='invite')return window.fdLinks56[key]()
  const [title,heading,...paras]=pages[key]
  let d=document.getElementById('info57')
  if(!d){
   d=document.createElement('dialog');d.id='info57';d.className='fdLinkDialog56'
   document.body.append(d);d.onclose=()=>d.remove()
   d.onclick=e=>{
    const action=e.target.closest('button')?.dataset.project
    if(action)open(action)
    if(e.target.hasAttribute('data-exit'))d.close()
   }
  }
  d.setAttribute('aria-label',title)
  d.innerHTML=`<header><h2>${title}</h2><button type="button" data-exit>关闭</button></header><section style="padding:20px"><h3>${heading}</h3>${paras.map(p=>'<p style="margin:12px 0">'+p+'</p>').join('')}<a target="_blank" rel="noopener noreferrer" href="https://github.com/zhangping121-bit/family-tutor-local">GitHub 项目与反馈 ↗</a></section>${footer(key)}`
  if(!d.open)d.showModal()
  d.scrollTop=0
 }
 const entries=[['about','关于我们'],['site','官方网站'],['privacy','隐私政策'],['terms','使用条款'],['invite','推荐给朋友']]
 function footer(active=''){
  return '<footer class="project57">'+entries.map(([key,title])=>`<button type="button" data-project="${key}" ${key===active?'aria-current="page"':''}>${title}</button>`).join('')+'</footer>'
 }
 document.addEventListener('click',e=>{
  const b=e.target.closest('#dash25 .project57 button, #pop25 [data-project]')
  if(!b)return
  b.closest('dialog')?.close()
  open(b.dataset.project)
 })
 const style=document.createElement('style')
 style.textContent=`#info57{width:min(94vw,620px);margin:auto;padding:0}
 .project57{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:3px 13px;padding:18px 6px}
 :is(#root,#info57) .project57 button{color:#486079;font-weight:500;font-size:14px;padding:6px 3px;min-height:34px;background:transparent;border:0;box-shadow:none;width:auto}
 :is(#root,#info57) .project57 button:is(:hover,:focus-visible,[aria-current],[data-project=invite]){color:#215bea}
 #memForm23 textarea{width:100%;margin:12px 0;min-height:90px}#memForm23 [hidden]{display:none!important}
  #recall57{width:min(94vw,610px);margin:auto}
  #recall57 section{padding:20px 24px;overflow-wrap:anywhere}
  #recall57 h3{font-size:20px;margin:14px 0 10px;white-space:pre-line;outline:none}
  #recall57 small{color:#556781}
  #recall57 .source57{display:flex;gap:12px;justify-content:space-between;white-space:nowrap}
  #recall57 .source57 span:last-child{overflow:hidden;text-overflow:ellipsis}
  #recall57 progress{display:block;margin-top:8px;accent-color:#245fe4;width:100%;height:5px}
  #recall57 section>p{font-size:16px}
  #recall57 details{padding:12px 15px;margin:18px 0;background:#f1f6ff;border-radius:10px;color:#163d97}
  #recall57 details[open] summary{margin-bottom:12px}
  #recall57 summary{font-weight:600;cursor:pointer}
  #recall57 .row{display:flex;flex-wrap:wrap;margin:12px 0;gap:8px}
  #recall57 [data-original]{margin-right:auto}
  @media(max-width:480px){#recall57 section{padding:14px}#recall57 .row button{padding:7px;font-size:14px}}
  #pop25{max-height:calc(100dvh - 65px);overflow:auto}`
 document.head.append(style)
 window.familyPages57={open,footer,suggest(m){
  return entries.filter(([k,t])=>(t+({invite:'发给朋友 分享 发送 推荐卡 二维码 介绍给好友',site:'官网 主页 下载 安装',about:'项目简介 家有同桌 familydesk'}[k]||'')).includes(m)).map(([k,t])=>['links',t,k==='invite'?'复制推荐语或保存带二维码的推荐卡':'家有同桌 · FamilyDesk',()=>open(k)])
 }}
})()
