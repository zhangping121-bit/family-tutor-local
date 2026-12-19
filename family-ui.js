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
  #speech23.v56 h2{font-size:20px;margin:0;font-weight:720;min-width:0;flex:1;overflow-wrap:anywhere}
  #speech23.v56 p{margin:12px 0;color:#365574;font-size:15px;line-height:1.6}
  #speech23.v56 textarea{width:100%;min-height:102px;max-height:30dvh;font-size:16px;padding:12px;box-sizing:border-box;line-height:1.6;resize:vertical}
  #speech23.v56 footer{margin-top:12px}
  #speech23.v56 .listen87{display:flex;align-items:center;flex-wrap:wrap;gap:6px;margin:8px 0 4px}
  #speech23.v56 .listen87 :is(select,button){box-sizing:border-box;min-width:0;width:auto;min-height:44px;max-width:100%;padding:6px 9px;font-size:15px;color:var(--jt-ink,#11233c);border:1px solid var(--jt-control,#71847F);background:var(--jt-surface,white);border-radius:8px}
  #speech23.v56 .listen87 select{flex:1 1 80px}
  #practice73 .proof93,#speech23.v56 .proof93{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0;scroll-margin-top:165px;font-size:14px;color:var(--jt-ink,#14243b)}
  #practice73 .proof93 button,#speech23.v56 .proof93 button{min-height:44px;min-width:0;max-width:100%;padding:6px 10px;font-size:15px;line-height:1.45;white-space:normal;overflow-wrap:anywhere;color:var(--jt-brand,#2448b6);background:var(--jt-surface,#fff);border:1px solid var(--jt-line,#dae2ef)}
  #practice73 .proof93[hidden],#speech23.v56 .proof93[hidden]{display:none!important}
  #speech23.v56 .listen87 button[hidden]{display:none!important}
  #speech23.v56 .listen87 [aria-pressed=true]{border-color:var(--brand,#116051);font-weight:700}
  #speech23.v56 .listen87 select:disabled{opacity:.75}
  #speech23.v56 .listen87 [hidden]{display:none!important}
  #speech23.v56 #use85{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}
  #speech23.v56 #use85 button{min-height:44px;flex:1 1 auto;padding:6px 8px;font-size:15px;font-weight:600}
  #speech23.v56 #use85[hidden]{display:none!important}
  @media(max-width:390px){#speech23.v56 #use85 button{font-size:14px;padding:5px 4px}}
  #speech23.v56 small{display:block;line-height:1.65;color:#546782;margin-top:12px;font-size:13px}
  #speech23.v56 button{min-height:36px}
  #speech23.v56 #put23{margin-left:auto}
  #speech23.v56 footer button[hidden]{display:none!important}
  #speech23.v56 footer button{min-height:44px}
  #speech23.v56 #stopSpeech23{background:#bc372d;color:white;border:0}
  #speech23.v56 #stopSpeech23[hidden],#speech23.v56 #redo23[hidden]{display:none!important}
  #speech23.v56 .wake67{border-top:1px solid var(--line,#dce5ef);margin-top:16px;padding-top:10px;text-align:left}
  #speech23.v56 .wake67 label{display:flex;align-items:center;gap:9px;cursor:pointer;min-height:38px;color:var(--ink,#192f47);font-size:15px;font-weight:650;flex-wrap:wrap}
  #speech23.v56 .wake67 b{font-weight:500;font-size:14px;margin-left:auto}
  #speech23.v56 #wake67{appearance:none;cursor:pointer;width:38px;min-width:38px;height:23px;min-height:23px;margin:0;padding:3px;background:#74859a;border-radius:14px;border:0}
  #speech23.v56 #wake67::before{content:"";display:block;width:17px;height:17px;border-radius:50%;background:white}
  #speech23.v56 #wake67:checked{background:var(--brand,#056f60)}
  #speech23.v56 #wake67:checked::before{transform:translateX(15px)}
  #speech23.v56 #wake67:focus-visible{outline:2px solid #215bea;outline-offset:3px}
  #speech23.v56 #wake67:disabled{opacity:.58;cursor:default}
  #speech23.v56 .wake67 small{margin-top:4px}
  #speech23.v56 .wake67 details{margin-top:6px;font-size:13px;line-height:1.8;color:#344b65}
  #speech23.v56 .wake67 summary{cursor:pointer;font-weight:600;padding-block:4px}
  #speech23.v56 .wake67 details div{margin-top:6px}
  #app13 #mic23[data-wake67]{position:relative}
  #app13 #mic23[data-wake67]::after{content:"";position:absolute;right:1px;top:2px;width:8px;height:8px;background:#c98818;border-radius:50%;box-shadow:0 0 0 2px white}
  #app13 #mic23[data-wake67=on]::after{background:#00876f}
  #reply67:not([hidden]){position:fixed;bottom:max(28px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);padding:12px 20px;border-radius:15px;color:white;background:#113347;box-shadow:0 6px 24px #09273b2b;z-index:2147483550;font-size:15px;font-weight:550;line-height:1.6;width:max-content;max-width:88vw;box-sizing:border-box;pointer-events:none}
  details.recite68{display:block;box-sizing:border-box;width:100%;text-align:left;margin:12px 0;background:var(--surface,#fff);border:1px solid var(--rule,#d7e2ef);border-radius:12px;font-size:16px;line-height:1.6;overflow-wrap:anywhere;color:var(--ink,#182e46)}
  details.recite68>summary{font-size:16px;padding:11px 14px;cursor:pointer;font-weight:650;color:var(--brand,#125f71)}
  details.recite68>div{padding:0 14px 14px}
  details.recite68 small{display:block;font-size:14px;line-height:1.65;color:var(--muted,#58697b)}
  details.recite68 textarea{display:block;box-sizing:border-box;width:100%;max-width:100%;margin:10px 0;padding:10px;font-size:16px;line-height:1.55;min-height:84px;resize:vertical}
  details.recite68 :is(.actions68,.metrics68){display:flex;align-items:center;flex-wrap:wrap;gap:8px 14px}
  details.recite68 .actions68 button{min-height:38px}
  .hide-mic23 .recite68 .speak68{display:none!important}
  details.recite68 .result68:not(:empty){margin-top:14px}
  details.recite68 .metrics68{padding:10px 12px;background:var(--tint,#edf6f4);border-radius:9px;font-size:15px}
  details.recite68 .metrics68 strong{font-size:20px;color:var(--ink,#163c49)}
  details.recite68 .line68{border-top:1px solid var(--rule,#d7e2ef);padding:10px 0}
  details.recite68 .line68 div{color:#9c400d;margin-top:3px}
  details.recite68 .result68 details{font-size:14px;cursor:pointer}
  #diary70{--edge70:var(--rule,#d9e4ec);--fg70:var(--ink,#183347);--hint70:var(--muted,#536a7e);max-width:1120px;margin:auto;color:var(--fg70);font-size:16px;line-height:1.65;overflow-wrap:anywhere}
  #diary70 :is(h1,h2,p){margin:0}
  #diary70 h1{font-size:clamp(24px,3vw,30px);font-weight:720}
  #diary70 h2{font-size:18px;line-height:1.5}
  #diary70 :is(.heading70,.actions70,.date70){display:flex;align-items:center;gap:8px 12px;flex-wrap:wrap;justify-content:space-between}
  #diary70 .heading70{margin-bottom:18px}
  #diary70 :is(.heading70 p,.date70 span,small,#status70){color:var(--hint70);font-size:14px}
  #diary70 .columns70{display:grid;grid-template-columns:minmax(0,2.2fr) minmax(220px,1fr);gap:18px;align-items:start}
  #diary70 :is(article,aside){position:static;min-width:0;width:auto;max-width:none;margin:0;background:var(--surface,#fff);border:1px solid var(--edge70);border-radius:14px;padding:clamp(14px,2vw,24px)}
  #diary70 .prompt70{display:flex;align-items:center;justify-content:space-between;gap:16px;background:var(--tint,#edf7f4);border-radius:12px;padding:16px 18px;margin:16px 0;min-height:105px}
  #diary70 #timer70{font-size:30px;line-height:1.36;font-weight:700;color:var(--fg70);font-variant-numeric:tabular-nums;flex:none}
  #diary70 .actions70{justify-content:start}
  #diary70 .actions70 small{margin-right:auto}
  #diary70 button{min-height:38px}
  #diary70 #status70{margin:10px 0 18px}
  #diary70 label{font-weight:650;display:block}
  #diary70 textarea{box-sizing:border-box;width:100%;display:block;resize:vertical;font-size:17px;line-height:1.8;margin:8px 0 14px;padding:12px 14px}
  #diary70 #privacy70{display:block;margin-top:14px}
  #diary70 [hidden],.hide-mic23 #diary70 #record70{display:none!important}
  #diary70 audio{width:100%;height:42px;margin:0 0 10px}
  #diary70 #history70{margin-top:10px}
  #diary70 #history70 button{display:block;width:100%;border:0;border-radius:0;background:transparent;text-align:left;padding:12px 9px;min-width:0;border-top:1px solid var(--edge70);font-weight:400;line-height:1.6;color:var(--fg70)}
  #diary70 #history70 button:is([aria-current],:hover){background:var(--tint,#edf7f4)}
  #diary70 #history70 span{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;color:var(--hint70)}
  #diary70 #pages70{margin-top:12px}
  @media(max-width:760px){#diary70 .columns70{grid-template-columns:minmax(0,1fr)}#diary70 .prompt70{gap:10px;padding:12px;flex-wrap:wrap}#diary70 #timer70{font-size:23px}#diary70 textarea{min-height:125px;height:23dvh}#diary70 button{min-height:42px}}
  #diary70 .video70{margin-block:14px;padding-block:14px;border-block:1px solid var(--edge70)}
  #diary70 .video70 :is(select,input){box-sizing:border-box;max-width:100%;font-size:16px;padding:8px 10px;min-height:38px}
  #diary70 #draft70{margin-top:14px}
  #diary70 #title70{width:100%;margin:6px 0 12px}
  #diary70 #guide70{font-size:14px;color:var(--hint70);margin-top:10px}
  #diary70 #shots70{height:clamp(245px,40vh,480px);font-size:16px;line-height:1.7}
  #choose71{max-width:min(420px,90vw);border:1px solid var(--rule,#dae1ef);border-radius:16px;background:var(--surface,#fff);color:var(--ink,#173d40)}
  #choose71 button{display:block;width:100%;margin:8px 0;white-space:normal;overflow-wrap:anywhere}
  #remote72{max-width:1080px;margin:auto;font-size:16px;color:var(--ink,#183347);line-height:1.72;overflow-wrap:anywhere}
  #remote72 .heading72,#remote72 .buttons72,#remote72 .state72{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  #remote72 .heading72{justify-content:space-between;margin-bottom:20px}
  #remote72 :is(h1,h2,p){margin:0}
  #remote72 h1{font-size:clamp(24px,3vw,30px)}
  #remote72 h2{font-size:19px;line-height:1.45;margin-bottom:10px}
  #remote72 .intro72 h2{font-size:clamp(21px,3vw,26px)}
  #remote72 .panel72{display:grid;grid-template-columns:1.25fr 1fr;gap:18px}
  #remote72 :is(.intro72,.try72,.guide72){border:1px solid var(--rule,#d9e4ec);border-radius:14px;padding:clamp(16px,2.6vw,28px);background:var(--surface,#fff);min-width:0}
  #remote72 .intro72{background:var(--tint,#eff8f6)}
  #remote72 .state72{font-size:14px;color:var(--muted,#526879);margin-bottom:12px}
  #mode72{font-weight:bold;display:inline-flex;align-items:center;gap:8px}
  #mode72:before{content:"";width:9px;height:9px;border-radius:50%;background:#86939c}
  #remote72[data-on=true] #mode72:before{background:#0a9676;box-shadow:0 0 0 4px #16a47e20}
  #remote72 .buttons72{margin:18px 0 8px}
  #remote72 button{min-height:38px}
  #remote72 kbd{background:var(--surface,#fff);border:1px solid var(--rule,#d9e4ec);border-bottom-width:3px;border-radius:7px;font:bold 15px/30px monospace;padding:0 10px}
  #remote72 textarea{width:100%;box-sizing:border-box;font-size:16px;line-height:1.6;min-height:150px;padding:12px;border-radius:10px;resize:vertical}
  #remote72 :is(.try72 p,.guide72 p,#info72){font-size:14px;color:var(--muted,#526879)}
  #remote72 .guide72{margin-top:18px}
  #remote72 ol{margin:10px 0 14px;padding-left:1.5em}
  #remote72 li+li{margin-top:6px}
  @media(max-width:760px){#remote72 .panel72{grid-template-columns:1fr;gap:12px}#remote72 .guide72{margin-top:12px}#remote72 textarea{min-height:110px}}
  #app13 #mic23[data-remote72]{position:relative}
  #app13 #mic23[data-remote72]::before{content:attr(data-remote72);position:absolute;font-size:10px;line-height:14px;min-width:15px;padding:0 2px;border-radius:4px;right:-5px;bottom:-2px;background:var(--brand,#126856);color:#fff;max-width:22px;overflow:hidden}
  #speech23.v56 .off72{margin-top:10px;font-size:14px}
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
    return !/(?:pin(?:\d+)?\b|pwd|password|passcode|passkey|secret|token|authorization|one-time-code|api[ _-]?key|client[ _-]?id|credential|hash50|sha-?256|backup[ _-]?code|恢复码|备份码|恢复密钥|密码|口令|授权码|密钥|秘钥|令牌|家长码|孩子码|学生码|登录码|验证码|访问码|激活码|配对码|安全码)/i.test(hint)
  }
  let last, active, composition=false,pausePractice94=null
  // Wake is a per-page opt-in. Only the local keyword worker receives microphone frames.
  const wake67 = (() => {
    const allowed = new Set('dashboard study todo links today errors atlas29 mem29 plan records studyNotes subjects library34 topics34 apps diary70 video70 practice73 songs english poems words bank own'.split(' '))
    const parents = new Set('questions papers analysis29 scores exams47 sprint47 weekly47 wishes settings hardware status updates remote72'.split(' '))
    const supported = !!(window.isSecureContext && navigator.mediaDevices?.getUserMedia &&
      window.Worker && window.WebAssembly && window.AudioWorkletNode && window.DecompressionStream && window.AudioContext)
    const hint = '已开启。说「你好，同桌」，听到「在呢」后说「打开错题本」「打开背诵练习」或「播放一首英文歌」。'
    let epoch=0,on=false, manual=false, owner='', session, worker, context, answer, message='', notice, fade, clock, initTimer
    const media=new Set()
    const mic=()=>document.getElementById('mic23')
    function identity(){
      try{
        if(!enabled() || guard29.blocked || document.querySelector('#login24,#parentCheck28'))return ''
        return JSON.stringify([learner47,student24.active(),!!guard29.visitor])
      }catch{return ''}
    }
    function restricted(){return student24.active() || guard29.visitor}
    const validKey=key=>allowed.has(key)||(!restricted()&&parents.has(key))
    const sensitive=()=>document.activeElement?.matches('input[type=password],[autocomplete=one-time-code]') ||
      !!document.querySelector('dialog[open]:not(#speech23)')
    function notify(text,ms=3200){
      if(!notice){
        notice=document.createElement('div')
        notice.id='reply67'
        notice.setAttribute('role','status')
        notice.setAttribute('aria-live','polite')
        document.body.append(notice)
      }
      clearTimeout(fade)
      notice.hidden=!text
      notice.textContent=text
      if(ms)fade=setTimeout(()=>{notice.hidden=true},ms)
    }
    function update(text){
      message=text
      const button=mic()
      if(button){
        const status=on?(session?.source?'语音唤醒已开启':'语音唤醒准备中或已暂停'):''
        if(status)button.dataset.wake67=session?.source?'on':'paused'
        else delete button.dataset.wake67
        button.title=status?'语音输入 · '+status+'，点击可关闭':'语音输入 F2'
        button.setAttribute('aria-label',status?'语音输入，'+status:'语音输入')
      }
      const box=active?.querySelector('#wake67')
      if(box){
        box.checked=on
        box.disabled=!supported || (manual && !on)
        active.querySelector('#status67').textContent=!supported?'请使用本机的新版 Edge 或 Chrome，并允许麦克风权限。':text||'本页开启，切到后台暂停，刷新后关闭。音频只在本机处理。'
      }
    }
    function mount(dialog){
      // The simple search page and login form share dictation but have no module navigation.
      if(!mic() || !identity() || typeof paths13==='undefined')return
      const wrap=document.createElement('section')
      wrap.className='wake67'
      wrap.innerHTML=`<label><input type="checkbox" id="wake67" role="switch" aria-describedby="status67"><span>语音唤醒</span><b>你好，同桌</b></label>
        <small id="status67" role="status"></small>
        <details><summary>可以说哪些口令？</summary><small>听到「在呢」后，说「打开」加栏目名，例如「打开自备资料」或「打开单词陪练」。也可直接说「同桌，帮我播放一首英文歌」或「同桌，帮我朗诵一下观沧海」。口令可用本机听写识别，不会提交或修改内容。</small><div></div></details>`
      dialog.append(wrap)
      const labels=[...allowed,...parents].filter(k=>validKey(k)&&paths13.has(k)).map(k=>k==='wishes'?'成长记录':paths13.get(k).entry[1])
      labels.push('陪练与复习','单词陪练')
      if(!restricted())labels.push('群作业')
      wrap.querySelector('details div').textContent=[...new Set(labels)].join('、')
      wrap.querySelector('input').onchange=e=>e.target.checked?enable():disable()
      update(message)
    }
    function release(){
      const s=session
      session=null
      if(s){
        cancelCommand(s)
        s.delay?.disconnect()
        s.quiet?.disconnect()
        clearTimeout(s.timeout)
        if(s.node){s.node.port.onmessage=null;s.node.disconnect()}
        s.source?.disconnect()
        s.stream?.getTracks().forEach(t=>t.stop())
        s.playing?.stop()
        worker?.postMessage({mode:'wake'})
      }
      if(notice)notify('',0)
    }
    function disable(reason=''){
      on=false
      clearInterval(clock)
      clearTimeout(initTimer)
      release()
      worker?.terminate()
      worker=answer=null
      context?.close().catch(()=>{})
      context=null
      owner=''
      media.clear()
      update(reason)
      if(reason && !active)notify(reason,4600)
    }
    function busy(){
      for(const el of media)if(!el.isConnected||el.ended||el.paused)media.delete(el)
      return document.getElementById('read27')?.textContent.includes('暂停') || [...media].some(el=>!el.muted&&el.volume>0) ||
        (typeof narrator48!=='undefined'&&narrator48.speaking) || !!window.speechSynthesis?.speaking
    }
    function mayListen(){
      return on && !manual && !document.hidden && !sensitive() && owner===identity()
    }
    function mode(s,next){
      cancelCommand(s)
      if(next!=='nav')s.tail=[]
      clearTimeout(s.timeout)
      s.phase=next
      s.id=++epoch
      worker.postMessage({mode:next==='nav'?'nav':'wake'})
    }
    // An explicit request can name a text, so it may need more than the small keyword vocabulary.
    function cancelCommand(s){
      const c=s.command
      s.command=null
      if(!c)return
      clearTimeout(c.end)
      clearTimeout(c.abortTimer)
      c.ctrl.abort()
      if(c.rec?.state==='recording')c.rec.stop()
      c.dest?.stream.getTracks().forEach(t=>t.stop())
      if(c.dest)c.tap.disconnect(c.dest)
      c.parts.length=0
    }
    function startCommand(s,direct){
      mode(s,'nav')
      const c=s.command={direct,ctrl:new AbortController(),parts:[],age:0,lastVoice:0,voiced:0}
      notify(direct?'在听，请说完口令':'在呢，请说要打开的栏目、播放英文歌或朗诵的篇名',0)
      if(['127.0.0.1','localhost','[::1]'].includes(location.hostname) && window.MediaRecorder?.isTypeSupported('audio/webm')){
        try{
          c.dest=context.createMediaStreamDestination()
          c.tap=direct?s.delay:s.source
          c.tap.connect(c.dest)
          const rec=c.rec=new MediaRecorder(c.dest.stream,{mimeType:'audio/webm',audioBitsPerSecond:48000})
          rec.ondataavailable=e=>{if(s.command===c&&e.data.size)c.parts.push(e.data)}
          rec.onstop=async()=>{
            if(s.command!==c||s.phase!=='resolve'||session!==s)return
            try{
              c.abortTimer=setTimeout(()=>c.ctrl.abort(),55000)
              const phrase=await diary70.transcribe(new Blob(c.parts,{type:'audio/webm'}),c.ctrl.signal)
              if(session!==s||s.command!==c)return
              mode(s,'wake')
              if(!mayListen()||busy())return
              const action=remoteAction(phrase)
              if(action){action();return}
              if(/取消|不要|算了|不用|别打开|不想|不需要/.test(phrase))return notify('已取消。')
              if(/学习/.test(phrase))return notify('没听清要去哪里。请再唤醒，然后说「打开首页」或「打开学习待办」。',6400)
              notify('听到「'+String(phrase).slice(0,32)+'」，暂时不支持。再唤醒后试说「打开学习待办」。',6400)
            }catch{
              if(session===s&&s.command===c){
                mode(s,'wake')
                notify('口令没听清。请再唤醒一次，说「打开今日学习」或「打开背诵练习」。')
              }
            }
          }
          rec.start()
        }catch{c.rec=null}
      }
      s.timeout=setTimeout(()=>finishCommand(s),direct?8500:9000)
    }
    function finishCommand(s){
      const c=s.command
      if(session!==s||!c||s.phase!=='nav')return
      clearTimeout(s.timeout)
      if(c.rec?.state!=='recording'||(!c.direct&&c.voiced<3)){
        mode(s,'wake')
        notify('没听清。再说「你好，同桌」试试。')
        return
      }
      s.phase='resolve'
      s.id=++epoch
      notify('正在本机听写口令…',0)
      c.rec.stop()
    }
    function sampleCommand(s,pcm){
      const c=s.command
      if(!c||s.phase!=='nav')return
      c.age++
      let sum=0
      for(let i=0;i<pcm.length;i+=4)sum+=pcm[i]*pcm[i]
      if(4*sum/pcm.length>.000019){
        c.lastVoice=c.age;c.voiced++
        if(c.voiced===3&&!c.direct)notify('正在听，继续说…',0)
      }
      if((c.direct||c.voiced>=3)&&c.age-c.lastVoice>=10&&!c.end){
        c.end=setTimeout(()=>finishCommand(s),c.direct?1720:280)
      }else if(c.lastVoice===c.age&&c.end){
        clearTimeout(c.end);c.end=null
      }
    }
    // Opus decoding and resampling can overshoot full scale. The keyword
    // detector accepts finite PCM in [-1,1] only. Leave the source clip intact.
    function detectorPCM72(samples){
      for(let i=0;i<samples.length;i++){
        const value=samples[i]
        if(!Number.isFinite(value))samples[i]=0
        else if(value>1)samples[i]=1
        else if(value< -1)samples[i]=-1
      }
      return samples
    }
    const createDetector=()=>new Worker('/wake-engine.js',{type:'module'})
    // In command mode match a short, closed vocabulary before using general dictation.
    async function shortcut(blob,signal){
      if(!supported||signal.aborted)return null
      const ctx=new AudioContext({sampleRate:16000})
      let audio
      try{audio=await ctx.decodeAudioData(await blob.arrayBuffer())}
      catch{return null}
      finally{await ctx.close()}
      if(audio.duration>8||signal.aborted)return null
      const input=audio.getChannelData(0)
      return new Promise(resolve=>{
        let node,deadline
        const finish=hit=>{
          clearTimeout(deadline)
          signal.removeEventListener('abort',cancel)
          node?.terminate()
          if(hit==='cancel73')resolve(()=>notify('已取消。'))
          else if(hit==='song')resolve(()=>playSong(true))
          else if(hit==='oral73')resolve(()=>{
            if(!busyForm())window.familyPractice73.preferOral()
            navigate(null,'practice73')
          })
          else if(hit==='words'&&!paths13.has('words'))resolve(()=>navigate(null,'bank'))
          else if(validKey(hit)&&paths13.has(hit))resolve(()=>navigate(null,hit))
          else resolve(null)
        }
        const cancel=()=>finish('')
        try{
          node=createDetector()
          signal.addEventListener('abort',cancel,{once:true})
          deadline=setTimeout(cancel,5500)
          node.onerror=node.onmessageerror=cancel
          node.onmessage=({data})=>{
            if(data==='error')return cancel()
            if(data.reply){
              const rate=audio.sampleRate,chunk=Math.round(rate/10)
              const pcm=new Float32Array(input.length+chunk*9)
              pcm.set(input)
              detectorPCM72(pcm)
              node.postMessage({mode:'nav'})
              for(let i=0;i<pcm.length;i+=chunk){
                const samples=pcm.slice(i,i+chunk)
                node.postMessage({samples,rate,id:i+chunk>=pcm.length?'end':'scan'},[samples.buffer])
              }
            }else if(data.hit||data.id==='end')finish(data.hit)
          }
        }catch{cancel()}
      })
    }
    function remoteAction(raw){
      const request73=titleKey(raw)
      if(/不要|取消|不用|不必|算了|不想|不需要|别(?:再|给|帮|打开|播放|进入|去|放|听|读|朗诵|说)|停止|删掉|删除|退出|关掉/.test(request73))return null
      // A clipped negative can be transcribed as 我要. Ask for the bare command.
      if(/^(?:你好)?(?:同桌)?(?:请)?我要(?:打开|进入|转到|切换到|查看|去|播放)/.test(request73)){
        return ()=>notify('没听准你是否要打开。请再唤醒后直接说「打开」加栏目名称。',5800)
      }
      const text=request73.replace(/^把我(?=打开)/,'帮我')
        .replace(/^[先新](?=给我打开)/,'')
        .replace(/^打开进入学习$/,'打开今日学习')
        .replace(/口数日记$/,'口述日记')
        .replace(/视频闻按$/,'视频文案')
        .replace(/^(?:我要|我想)?(?:练口语|练习口语|口语跟读)$/,'口语练习')
        .replace(/^(请|帮我)?(查看|打开|进入)家庭(?:筑报|住宝)$/,'$2家庭周报')
        .replace(/^(?:你好)?(?:[同红]桌)?(?:请|麻烦)?(?:你)?(?:帮我|给我|我想|我要)?/,'')
      if(!/^(?:背诵练习|背诵与口语)$/.test(text)&&/^(?:播放|放一首|听一首|我想听|来一首).{0,7}(?:英文|英语)(?:歌|歌曲|音乐|短歌)|^(?:朗[读诵颂宋送]|背诵|念|读).+/.test(text))
        return ()=>mediaRequest(raw,true)
      const target=text.match(/^(?:(?:打开|进入|转到|切换到|去|看看|查看)(?:一下|我的)?)(.+?)(?:吧|好吗|页面)?$/)?.[1]||(!/^(?:打开|进入)/.test(text)?text:'')
      if(!target)return null
      // Only navigate to a screen. Never start the mic, upload materials or assign work from a command.
      const entry85=new Map([
        ['群作业','inbox'],['导入群作业','inbox'],['说作业','inbox'],
        ['今日闯关','levels'],['学习闯关','levels'],['陪练与复习','desk'],['陪练复习','desk'],['单词陪练','words'],['单词听写','words'],
        ['英语听写','words'],['英语单词听写','words']
      ]).get(target)
      if(entry85){
        if(entry85==='inbox'&&restricted())return null
        return ()=>navigate(null,'practice73',entry85)
      }
      const names={'自备资料':'own','自备资源':'own','错题本':'errors','错题复习':'errors','日记':'diary70','笔记':'studyNotes','笔记语资料':'studyNotes','学习概览':'dashboard','口述日记':'diary70','学习记录':'records','首页':'dashboard','学习概况':'dashboard','全局看板':'dashboard','学习':'study','成绩':'scores','成绩单':'scores','错题':'errors','做题本':'errors','错题簿':'errors','学习代办':'todo','代办':'todo','待办':'todo','试卷':'today','教材':'library34','学科资料':'subjects','周报':'weekly47','学习报告':'analysis29','成长记录':'wishes','设置':'settings','系统设置':'settings','背诵':'practice73','背诵练习':'practice73','背单词':paths13.has('words')?'words':'bank','单词':paths13.has('words')?'words':'bank','英语口语':'practice73','口语练习':'practice73','口语':'practice73','视频文案':'video70','听歌':'songs','一天':'diary70','英语背诵':'english','古诗背诵':'poems'}
      const key=Object.hasOwn(names,target)?names[target]:[...allowed,...parents].find(k=>paths13.has(k)&&titleKey(paths13.get(k).entry[1])===target)
      if(!key||!validKey(key)||!paths13.has(key))return null
      return ()=>{if(['口语','口语练习','英语口语'].includes(target))window.familyPractice73.preferOral()
        navigate(null,key)}
    }
    function busyForm(ownDialog=false){
      return window.familyDraft73?.dirty?.()||!ownDialog&&active||!ownDialog&&document.activeElement?.matches('input:not([type=button]),textarea,select,[contenteditable=true]')||
        [...document.querySelectorAll('#root textarea,#root input:not([type=hidden])')].some(f=>
          f.getClientRects().length && (['checkbox','radio'].includes(f.type)?f.checked!==f.defaultChecked:f.value!==f.defaultValue))
    }
    function playSong(remote=false){
      if(!(remote?identity()&&!document.hidden:mayListen())||busyForm())return notify('请先完成当前输入或关闭弹窗。')
      if(typeof song11==='function'&&typeof songs11!=='undefined'&&songs11.length){
        const n=(Number(get11('song').last??-1)+1)%songs11.length
        Promise.resolve(song11(n,true)).catch(()=>notify('播放没有成功，请在歌曲页点播放。'))
        notify('已打开「听歌学英语」，可在播放器暂停。')
        return
      }
      if(typeof records==='function'&&typeof library!=='undefined'){
        const entry=records('songs').find(([,x])=>library.some(a=>a.id===x.media&&a.type.startsWith('audio/')))
        if(entry){
          studyText('songs',entry[0])
          const audio=document.querySelector('#root article audio')
          if(audio){notify('已打开英文歌');audio.play().catch(()=>notify('请点播放器开始播放。'));return}
        }
      }
      if(paths13.has('songs'))openPath13('songs')
      notify('还没有可播放的英文歌。可以先导入自己的歌曲。')
    }
    const titleKey=v=>String(v||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}\p{S}]/gu,'')
    function readings(){
      const list=[]
      if(typeof poetry!=='undefined'&&poetry.poems)poetry.poems.forEach((p,i)=>list.push({
        name:p.name,kind:p.writer||'古诗文',play:()=>{poetry.open(i);return poetry.speak()}
      }))
      if(typeof records==='function'){
        for(const key of ['poems','classical','english','civic'])
          for(const [id,item] of records(key)){
            if(item.text?.trim()&&item.title)list.push({name:item.title,kind:'自备课文',play:()=>{
              studyText(key,id)
              document.getElementById('readText')?.click()
            }})
          }
      }
      for(const item of window.studyNotes?.readable?.()||[])list.push({
        name:item.title,kind:'学习笔记',
        play:()=>{
          if(typeof narrator48!=='undefined'&&typeof Line48!=='undefined'){
            const line=new Line48(item.text)
            line.lang=item.subject==='英语'?'en-US':'zh-CN'
            narrator48.speak(line)
          }else if(typeof sayText==='function')sayText(item.text,item.subject==='英语'?'en-US':'zh-CN')
        }
      })
      return list
    }
    function mediaRequest(raw,remote=false){
      if(!(remote?identity()&&!document.hidden:mayListen())||busyForm())return notify('请先完成当前输入或关闭弹窗。')
      const request=titleKey(raw)
      if(/不要|取消|别放|停止|删掉|删除|不想/.test(request))return notify('已取消。')
      if(/(?:播放|放一首|听一首|我想听|来一首).{0,7}(?:英文|英语)(?:歌|歌曲|音乐|短歌)/.test(request))return playSong(remote)
      const name=request.match(/(?:朗[读诵颂宋送]|背诵|念|读)(?:一?下|一遍|一下子|校)?(?:这篇|那篇|一篇|一首)?(.+)/u)?.[1]?.replace(/(?:这篇文章|这首诗|这篇课文|这首古诗|文章|课文|吧|好吗)$/,'')
      if(!name)return notify('请说「同桌，帮我朗诵一下」加篇名，或说「播放一首英文歌」。',5000)
      const key=name.replace(/^(?:关|官|观)(?:苍|仓|沧)海$/,'观沧海').replace(/^(?:天净沙|天津沙)?秋思$/,'天净沙秋思')
      const items=readings()
      const exact=items.filter(i=>titleKey(i.name)===key)
      const matches=exact.length?exact:items.filter(i=>key.length>=2&&titleKey(i.name).includes(key))
      if(!matches.length)return notify('没找到《'+key.slice(0,24)+'》，请按本机收录的篇名重说。',4700)
      const play=item=>{
        notify('准备朗读《'+item.name+'》')
        Promise.resolve(item.play()).catch(()=>notify('未能朗读，请打开原文再试。'))
      }
      if(matches.length===1)return play(matches[0])
      const pick=document.createElement('dialog')
      pick.id='choose71'
      const title=document.createElement('h2')
      title.textContent='想听哪一篇？'
      pick.append(title)
      const before=identity()
      for(const item of matches.slice(0,12)){
        const button=document.createElement('button')
        button.textContent=item.name+' · '+item.kind
        button.onclick=()=>{pick.close();if((on||remote)&&before===identity()&&!document.hidden)play(item)}
        pick.append(button)
      }
      const close=document.createElement('button')
      close.textContent='取消'
      close.onclick=()=>pick.close()
      pick.append(close)
      pick.onclose=()=>pick.remove()
      document.body.append(pick)
      pick.showModal()
    }
    function navigate(s,key,detail=''){
      if(s)mode(s,'wake')
      if(!(s?mayListen():identity()&&!document.hidden) || !validKey(key) || !paths13.has(key))return notify('当前模式不能打开这个栏目。')
      if(detail==='inbox'&&restricted())return notify('请在家长模式下导入群作业。')
      if(busyForm()||sensitive()){
        return notify('请先完成当前输入或关闭弹窗，再唤醒我。')
      }
      const title=({inbox:'群作业',desk:'陪练与复习',words:'单词陪练'})[detail]||paths13.get(key).entry[1]
      try{
        Promise.resolve(detail?window.familyPractice73.exercise81(detail):openPath13(key)).catch(()=>notify('暂时无法打开，请从导航栏进入。'))
        notify('听到「'+title+'」，正在打开…',2900)
      }catch{notify('暂时无法打开，请从导航栏进入。')}
    }
    function reply(s){
      mode(s,'reply')
      notify('在呢',0)
      update('在呢。窗口中有未处理的文字时，请先核对并关闭，再说口令。')
      try{
        const play=context.createBufferSource()
        s.playing=play
        play.buffer=answer
        play.connect(context.destination)
        play.onended=()=>{
          play.disconnect()
          if(session!==s)return
          s.playing=null
          update(hint)
          if(active?.open && active.querySelector('#wake67')?.checked && !manual && !active.querySelector('textarea')?.value.trim()){
            active.querySelector('.x23')?.click()
          }
          if(session!==s)return
          if(active || !mayListen()){
            mode(s,'wake')
            notify('',0)
            return
          }
          startCommand(s,false)
        }
        play.start()
      }catch{disable('应答播放失败，请检查声音设备后重试。')}
    }
    async function capture(){
      const s=session={phase:'wake',id:0,pending:0}
      update('正在打开麦克风…')
      try{
        const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true},video:false})
        if(session!==s||!mayListen()){
          stream.getTracks().forEach(t=>t.stop())
          if(session===s)release()
          return
        }
        s.stream=stream
        stream.getAudioTracks()[0].onended=()=>{if(session===s)disable('麦克风已断开，请检查后重新开启。')}
        s.source=context.createMediaStreamSource(stream)
        // Keep the start of a single-phrase request until the prefix has been detected.
        s.delay=context.createDelay(2)
        s.delay.delayTime.value=1.65
        s.source.connect(s.delay)
        s.quiet=context.createGain()
        s.quiet.gain.value=0
        s.delay.connect(s.quiet).connect(context.destination)
        s.node=new AudioWorkletNode(context,'family-wake',{numberOfOutputs:0,channelCount:1,channelCountMode:'explicit'})
        s.node.onprocessorerror=()=>{if(session===s)disable('麦克风处理已中断，请重新开启。')}
        s.node.port.onmessage=({data})=>{
          if(session!==s||!on||s.phase==='reply'||s.phase==='resolve')return
          if(!mayListen()){sync();return}
          if(s.pending>=20&&!busy()){
            // A slow keyword worker must not discard the in-progress dictation.
            sampleCommand(s,data)
            return
          }
          if(busy()){
            if(!s.muted){s.muted=true;mode(s,'wake');notify('',0)}
            return
          }
          s.muted=false
          if(s.phase==='wake'){
            s.tail.push(detectorPCM72(data.slice()))
            if(s.tail.length>14)s.tail.shift()
          }
          sampleCommand(s,data)
          s.pending++
          worker.postMessage({samples:detectorPCM72(data),rate:context.sampleRate,id:s.id},[data.buffer])
        }
        mode(s,'wake')
        s.source.connect(s.node)
        update(hint)
      }catch(e){
        if(session===s)disable(e.name==='NotAllowedError'?'没有麦克风权限，请在浏览器中允许后重新开启。':'麦克风不可用，请检查设备或权限后重新开启。')
      }
    }
    function sync(){
      if(!on)return
      if(owner!==identity()){disable();return}
      if(!mayListen()){
        if(session)release()
        const status=manual?'听写期间暂停唤醒。':'唤醒已暂停，回到学习页面后继续。'
        if(message!==status)update(status)
      }else if(answer && !session){
        if(context.state==='suspended')context.resume().catch(()=>{})
        capture()
      }
    }
    async function enable(){
      if(!supported || on || manual)return
      owner=identity()
      if(!owner){update('请先进入学习页面，再开启语音唤醒。');return}
      on=true
      document.querySelectorAll('video,audio').forEach(el=>media.add(el))
      update('正在加载本机唤醒模型…')
      clock=setInterval(sync,500)
      initTimer=setTimeout(()=>disable('唤醒模型加载超时，请重新开启。'),30000)
      let url,ctx
      const fail=()=>{if(on&&context===ctx)disable('本地语音模块启动失败，请刷新后重试。')}
      try{
        ctx=context=new AudioContext({latencyHint:'interactive'})
        const resume=ctx.resume()
        url=URL.createObjectURL(new Blob([`
          class Frame extends AudioWorkletProcessor {
            constructor(){super();this.n=0;this.frame=new Float32Array(Math.round(sampleRate/10))}
            process(inputs){
              const pcm=inputs[0][0]
              if(pcm)for(const v of pcm){
                this.frame[this.n++]=Math.max(-1,Math.min(1,v))
                if(this.n===this.frame.length){
                  this.port.postMessage(this.frame,[this.frame.buffer])
                  this.frame=new Float32Array(Math.round(sampleRate/10))
                  this.n=0
                }
              }
              return true
            }
          }
          registerProcessor('family-wake',Frame)
        `],{type:'text/javascript'}))
        await Promise.all([resume,ctx.audioWorklet.addModule(url)])
        if(!on || ctx!==context)return
        const engine=worker=createDetector()
        engine.onerror=engine.onmessageerror=fail
        engine.onmessage=({data})=>{
          if(engine!==worker)return
          if(data==='error')return fail()
          if(data.reply){
            clearTimeout(initTimer)
            const samples=new Int16Array(data.reply)
            answer=ctx.createBuffer(1,samples.length,16000)
            answer.copyToChannel(Float32Array.from(samples,v=>v/32768),0)
            sync()
            return
          }
          const s=session
          if(!s)return
          s.pending=Math.max(0,s.pending-1)
          if(!data.hit||s.id!==data.id||!mayListen()||busy())return
          if(s.phase==='wake'&&data.hit==='wake')reply(s)
          else if(s.phase==='wake'&&data.hit==='direct'&&!active){
            startCommand(s,true)
            s.pending+=s.tail.length
            for(const pcm of s.tail)engine.postMessage({samples:pcm,rate:ctx.sampleRate,id:s.id},[pcm.buffer])
            s.tail=[]
          }else if(s.phase==='nav'&&data.hit==='cancel73'){
            mode(s,'wake')
            notify('已取消。')
          }else if(s.phase==='nav'&&data.hit==='song'){
            mode(s,'wake')
            playSong()
          }else if(s.phase==='nav'&&data.hit==='oral73'){
            if(!busyForm())window.familyPractice73.preferOral()
            navigate(s,'practice73')
          }else if(s.phase==='nav'&&data.hit==='words'&&!paths13.has('words'))navigate(s,'bank')
          else if(s.phase==='nav'&&validKey(data.hit)&&paths13.has(data.hit))navigate(s,data.hit)
        }
      }catch{fail()}finally{if(url)URL.revokeObjectURL(url)}
    }
    document.addEventListener('play',e=>{if(on && e.target instanceof HTMLMediaElement)media.add(e.target)},true)
    document.addEventListener('pause',e=>media.delete(e.target),true)
    document.addEventListener('visibilitychange',sync)
    document.addEventListener('focusin',sync)
    window.addEventListener('pagehide',()=>disable())
    new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
    return {mount,identity,remoteAction,notify,shortcut,busyForm,dictating(value){manual=value;sync();update(message)}}
  })()
  // Convert only unambiguous spoken numbers. Leave incomplete phrases for correction.
  // One comparison for typed and locally transcribed answers. No grades, no persistence.
  const recite68 = (() => {
    function tokens(text){
      const normalized=text.normalize('NFKC').replace(/([a-z])['’](?=[a-z])/gi,'$1')
      return normalized.match(/[A-Za-z]+|\p{N}+|\p{L}\p{M}*/gu)||[]
    }
    function compare(reference,heard){
      const units=tokens(reference), spoken=tokens(heard)
      const n=units.length,m=spoken.length
      if(!n)return {error:'请先选好要背的原文。'}
      if(!m)return {error:'还没听到背诵内容。请先录音或输入背出的内容。'}
      if(n>1500||m>1800)return {error:'这一段有点长，请分段核对，每次不超过 1500 个字或单词。'}
      const a=units.map(s=>s.toLowerCase()),b=spoken.map(s=>s.toLowerCase())
      // Minimum insertions, omissions and substitutions. A replacement counts only once.
      const d=Array.from({length:n+1},()=>new Uint16Array(m+1))
      for(let i=0;i<=n;i++)d[i][m]=n-i
      for(let j=0;j<=m;j++)d[n][j]=m-j
      for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--){
        d[i][j]=a[i]===b[j]?d[i+1][j+1]:1+Math.min(d[i+1][j+1],d[i+1][j],d[i][j+1])
      }
      const stats={right:0,wrong:0,missing:0,extra:0}, steps=[]
      let i=0,j=0
      while(i<n||j<m){
        let kind
        if(i<n&&j<m&&a[i]===b[j])kind='right'
        else if(i<n&&j<m&&d[i][j]===d[i+1][j+1]+1)kind='wrong'
        else if(i<n&&d[i][j]===d[i+1][j]+1)kind='missing'
        else kind='extra'
        stats[kind]++
        steps.push({kind,index:Math.min(i,n-1),expected:kind==='extra'?'':units[i++],actual:kind==='missing'?'':spoken[j++]})
      }
      const rate=Math.max(0,Math.round((n-d[0][0])*1000/n)/10)
      const unit=units.every(s=>/^[A-Za-z]+$/.test(s))?'词':units.some(s=>/^[A-Za-z]+$/.test(s))?'字词':'字'
      const lines=[]
      let end=0,offset=0
      for(const line of reference.split(/(?<=[。！？!?；;]|[.](?=\s|$))|\n+/u)){
        const count=tokens(line).length
        if(!count)continue
        end+=count
        const row={text:line.trim(),diffs:[]}
        while(offset<steps.length && steps[offset].index<end){
          const {kind,expected,actual}=steps[offset++]
          if(kind==='right')continue
          const previous=row.diffs.at(-1)
          if(previous?.kind===kind && previous.last===offset-1){
            previous.expected+=unit==='词'?' '+expected:expected
            previous.actual+=unit==='词'?' '+actual:actual
            previous.last=offset
          }else row.diffs.push({kind,expected,actual,last:offset})
        }
        lines.push(row)
      }
      return {...stats,rate,total:n,unit,lines}
    }
    function report(out,reference,heard){
      out.replaceChildren()
      const result=compare(reference,heard)
      if(result.error){out.textContent=result.error;return result}
      const add=(parent,tag,text)=>{
        const el=document.createElement(tag)
        el.textContent=text
        parent.append(el)
        return el
      }
      const {rate,right,total,unit,missing,extra,wrong,lines}=result
      const score=add(out,'div','')
      score.className='metrics68'
      add(score,'strong','背诵正确率 '+rate+'%')
      add(score,'span','背对 '+right+' / '+total+' '+unit)
      add(score,'span','漏背 '+missing+'　错背 '+wrong+'　多背 '+extra)
      const focus=lines.filter(row=>row.diffs.length)
      add(out,'p',rate===100?'这次和原文一致！休息一下，稍后再试着独立背一遍。':
        '先练这 '+focus.length+' 句，再把它们连起来背。听写有偏差时，可以修改文字重新核对。')
      for(const row of focus){
        const block=add(out,'div','')
        block.className='line68'
        add(block,'b','原句　'+row.text)
        for(const diff of row.diffs){
          const {kind,actual,expected}=diff
          add(block,'div',kind==='extra'?'多背了「'+actual+'」':kind==='missing'?'漏背了「'+expected+'」':
            '背成了「'+actual+'」，原文是「'+expected+'」')
        }
      }
      const rule=add(out,'details','')
      add(rule,'summary','正确率怎么算？')
      add(rule,'small','按原文顺序逐字或逐词比对。原文总数减去漏背、错背和多背的数量，再除以原文总数，最低为 0%。忽略标点和英文大小写。只核对文字，不评价发音，也不计入考试成绩。')
      return result
    }
    function mount(parent,reference,{scope='本段',before,review,practice}={}){
      const box=document.createElement('details')
      box.className='recite68'
      box.innerHTML=`<summary></summary><div>
        <small>先自己背一遍。每段录音最多 60 秒，核对听写后再评分。只记练习结果，不保存录音和作答原文。</small>
        <textarea rows="3" maxlength="8000" aria-label="背诵内容" placeholder="可以直接默写，或用下方的录音背诵"></textarea>
        <div class="actions68"><button class="speak68" type="button">录音背诵</button>
        <button class="green" type="button">核对正确率</button></div>
        <div class="result68" role="status" aria-live="polite"></div>
      </div>`
      box.querySelector('summary').textContent='背诵正确率 · '+scope
      const field=box.querySelector('textarea'),out=box.querySelector('.result68')
      const [speak,check]=box.querySelectorAll('button')
      const ref=()=>typeof reference==='function'?reference():reference
      field.dataset.recite68=practice?.kind==='oral'?'oral':'1'
      field.lang=/[A-Za-z]/.test(ref())&&!/\p{Script=Han}/u.test(ref())?'en':'zh-CN'
      function grade(){
        if(check.disabled)return
        const result=report(out,ref(),field.value)
        check.disabled=!result.error
        if(!result.error&&practice?.kind==='oral'){
          const summary=out.querySelector('.metrics68')
          summary.querySelector('strong').textContent='文字匹配率 '+result.rate+'%'
          const spans=summary.querySelectorAll('span')
          spans[0].textContent='读对 '+result.right+' / '+result.total+' '+result.unit
          spans[1].textContent='漏读 '+result.missing+'　读错 '+result.wrong+'　多读 '+result.extra
          if(result.rate===100)summary.nextElementSibling.textContent='转写和原文一致！再听一遍示范，留意语气和停顿。'
        }
        if(!result.error){
          review?.()
          const note=document.createElement('small');note.textContent='正在记录…';out.append(note)
          const save=practice?.submit81?()=>practice.submit81(result):practice73.session(practice||{origin:typeof current13==='string'?current13:''})
          const attempt=()=>save(result.rate,ref(),scope).then(()=>{
            note.textContent=guard29.saved()&&!guard29.visitor?'已记入学习记录。':'仅本次练习，不写入档案。'
          }).catch(()=>{
            note.textContent='还没有保存。'
            const retry=document.createElement('button');retry.textContent='重试';note.append(retry);retry.type='button'
            retry.onclick=()=>{retry.disabled=true;attempt()}
          })
          attempt()
        }
      }
      field.addEventListener('input',()=>{check.disabled=false;out.replaceChildren();speak.textContent=field.value?'重新录音':practice?.kind==='oral'?'开始口语跟读':'录音背诵'})
      field.addEventListener('confirmed68',grade)
      box.addEventListener('click',e=>e.stopPropagation())
      speak.onclick=()=>{
        if(!tokens(ref()).length){out.textContent='请先选择课文或填写原文。';return}
        before?.()
        field.focus({preventScroll:true})
        field.select()
        start(field,true)
      }
      check.onclick=grade
      if(!practice){
        const actions=document.createElement('div')
        actions.className='quick73'
        actions.addEventListener('click',e=>e.stopPropagation())
        const launch=(label,run)=>{
          const b=document.createElement('button')
          b.type='button';b.textContent=label;b.onclick=run;actions.append(b);return b
        }
        const record=launch('开始录音背诵',()=>{box.open=true;speak.click()})
        record.className='green speak68'
        const go=where=>{
          if(field.value&&!out.querySelector('.metrics68')&&!confirm('有未核对的文字，确定离开本段吗？'))return
          before?.()
          const modal=box.closest('dialog')
          if(modal?.open)modal.close()
          practice73.launch('recite',where)
        }
        launch('添加背诵材料',()=>go('add'))
        launch('背诵记录',()=>go('history'))
        // Keep controls visible even when the text scoring details are collapsed.
        const holder=document.createElement('div');holder.className='entry73'
        holder.append(actions,box)
        parent.append(holder)
        return box
      }
      if(practice.kind==='oral'){
        field.setAttribute('aria-label','口语跟读内容')
        box.querySelector('small').textContent='每段录音最多 60 秒。核对转写后再比较文字，不评价发音，也不保存录音。'
        check.textContent='核对文字'
        speak.textContent='开始口语跟读';field.placeholder='先读一遍，核对转写后查看和原文的差异。'
        box.querySelector('summary').textContent='口语跟读 · 文字核对'
      }
      parent.append(box)
      return box
    }
    return {compare,report,mount}
  })()
  window.familyRecite68=recite68
  // One material library and one attempt ledger for all recitation and conversation screens.
  // Corrections belong only to a parent's homework draft. Never edit the transcription or a student answer implicitly.
  function homeworkHints93(input,allowed,changed){
    const hints=document.createElement('div')
    hints.className='proof93'
    hints.setAttribute('role','group')
    hints.setAttribute('aria-label','作业用词核对')
    hints.hidden=true
    input.after(hints)
    let draft='',history=[],ime=false,applying=false
    function suggestions(text){
      const masked=text.replace(/《[^》\n]*(?:》|$)?/g,title=>' '.repeat(title.length))
      const found=[]
      for(const m of masked.matchAll(/(?:[摩魔]耳朵|[第]?[0-9０-９零〇一二两三四五六七八九十百千]{1,9}[业叶])(?=[,，。、！？!?:：;；\s）)或和并到至第再后课读先然做记背一二三四五六七八九十半两\d]|$)/g)){
        const before=masked.slice(Math.max(0,m.index-38),m.index)
        const from=m[0]
        if(from.endsWith('耳朵')){
          if(!/(?:英语|英文|听力)[^。！？；\n]{0,14}$/.test(before))continue
        }else if(!/(?:同步|题册|练习|课本|书本|教材|课后|作业本|卷子|试卷|资料|完成|预习|读到|翻到|做到)[^。！？；\n]{0,26}$/.test(before))continue
        found.push({from,at:m.index,to:from.endsWith('耳朵')?'磨耳朵':from.slice(0,-1)+'页'})
        if(found.length===3)break
      }
      return found
    }
    function refresh(){
      const text=input.value
      if(text!==draft){history=[];draft=text}
      const blocked=ime||input.disabled||input.readOnly||!allowed()||text.length>30000
      if(blocked){hints.hidden=true;return}
      const matches=suggestions(text)
      hints.hidden=!matches.length&&!history.length
      hints.replaceChildren()
      if(hints.hidden)return
      const label=document.createElement('span')
      label.textContent=matches.length?'核对用词':'已修改'
      hints.append(label)
      function option(title,point,undo){
        const b=document.createElement('button')
        b.type='button'
        b.textContent=title
        b.onclick=()=>{
          if(ime||input.readOnly||input.disabled||!input.isConnected||!allowed()||text!==input.value)return
          const {at,from,to}=point
          if(undo)history.pop()
          else{history.push(point);if(history.length>12)history.shift()}
          input.setRangeText(undo?from:to,at,at+from.length,'end')
          draft=input.value
          applying=true
          try{input.dispatchEvent(new Event('input',{bubbles:true}))}finally{applying=false}
          input.focus()
          changed?.(undo)
        }
        hints.append(b)
      }
      for(const x of matches)option(x.from+' → '+x.to,x,false)
      if(history.length)option('撤销改字',history[history.length-1],true)
    }
    input.addEventListener('compositionstart',()=>{ime=true;hints.hidden=true})
    input.addEventListener('compositionend',()=>{ime=false;refresh()})
    input.addEventListener('input',()=>{if(!applying)history=[];refresh()})
    return {refresh,hints}
  }
  const speechFields88=new WeakMap()
  const practice73=(()=>{
    const style81=document.createElement('style');style81.textContent=`
    #root #practice73 .study81 .defer91[hidden]{display:none!important}
    #root #practice73 .study81 .defer91{display:flex;align-items:center;gap:8px;min-height:44px}
    #root #practice73 .study81 .terms90[hidden],#root #practice73 .study81 .terms90 button[hidden]{display:none!important}
    #root #practice73 .study81 .terms90{align-items:center;justify-content:space-between;gap:4px 10px}
    #root #practice73 .study81 .terms90 button{min-height:44px}
    #root #practice73 .study81 #clips81 .target90{display:grid;grid-template-columns:max-content minmax(0,1fr);gap:8px;align-items:center;margin-block:8px}
    #root #practice73 #clips81 .target90 select{min-width:0;width:100%;text-overflow:ellipsis}
    #root #practice73 #clips81 .feedback90:not(:empty){display:block;padding-block:6px;font-weight:600;color:var(--jt-ink)}
    #root #practice73 #clips81 .feedback90:empty{display:none}
    #root #practice73 #clips81 details{scroll-margin-top:165px}
    @media(max-width:600px){#root #practice73 .study81 #clips81 .target90{grid-template-columns:1fr;gap:2px}}
    `+".hide-mic23 [data-dictate82]{display:none!important}#root #practice73 #count81{scroll-margin-top:165px}#root #practice73 #sayJob81{color:var(--jt-brand);font-weight:700;min-height:44px!important}#root #practice73 #sayJob81[hidden]{display:none!important}#root #practice73 .tools11:has(#sayJob81) h1{flex:1 1 110px;min-width:0}#root #practice73 .tools11:has(#sayJob81){flex-wrap:wrap;gap:8px}#root #practice73 .study81 .row81:focus-within{scroll-margin-top:164px}@media(max-height:550px){#root #practice73 #raw81{height:90px}#root #practice73 .study81>p:first-child{margin-top:0}}" + "#root #practice73 :is(button,select),#root .own81 button,#packs50 :is(button,select,input:not([type=checkbox])){min-height:var(--jt-hit,44px)!important}\n#root #practice73 button.green,#root .own81 button.green{min-height:48px!important}\n#root #practice73 .study81{max-width:880px;margin:auto;overflow-wrap:anywhere;line-height:1.65}\n#root #practice73 .study81 [hidden],#root #practice73 .study81 input[hidden]{display:none!important}\n#root #practice73 .study81 :is(input:not([type=checkbox]),textarea,select){box-sizing:border-box;min-width:0;max-width:100%;min-height:44px!important;padding:9px 12px;border:1px solid var(--jt-control);border-radius:8px;background:var(--jt-surface);color:var(--jt-ink);font:inherit}\n#root #practice73 .study81 :is(textarea,input[type=text],input[aria-label=\"老师提醒\"]){width:100%;margin:6px 0;resize:vertical;display:block}\n#root #practice73 .study81 :is(small,summary){font-size:var(--jt-meta,14px);display:block;color:var(--muted,var(--jt-muted))}\n#root #practice73 .study81 :is(summary,label){cursor:pointer;display:flex;align-items:center;gap:8px;min-height:44px}\n#root #practice73 .study81 .passages81 label{align-items:baseline;padding:10px 0;border-bottom:1px solid var(--rule,var(--jt-line))}\n#root #practice73 .study81 input[type=checkbox]{width:20px;height:20px;min-height:20px;flex:none;margin:0;accent-color:var(--brand,var(--jt-brand))}\n#root #practice73 .study81 .bar73{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:10px 0}\n#root #practice73 .study81 summary{font-weight:600;color:var(--brand,var(--jt-brand))}\n#root #practice73 .study81 summary:before{content:'＋'}\n#root #practice73 .study81 details[open]>summary:before{content:'−'}\n#root #practice73 .study81 h2{margin:22px 0 10px;font-size:var(--jt-section,20px)}\n#root #practice73 .study81 :is(.pair81,.row81){border-top:1px solid var(--rule,var(--jt-line));padding:14px 0}\n#root #practice73 .study81 .pair81{display:flex;gap:12px;justify-content:space-between;align-items:center}\n#root #practice73 .study81 .pair81>div{min-width:0}\n#root #practice73 .study81 .pair81>button{flex:none}\n#root #practice73 .study81 .prep81{border-left:3px solid var(--brand,var(--jt-brand));padding:6px 14px;background:var(--wash62,var(--jt-brand-soft));margin:10px 0}\n#root #practice73 .study81 .prep81:before{content:'备课　';font-weight:700}\n#root #practice73 .study81 .line81{white-space:pre-wrap;font-size:var(--jt-reading,18px);line-height:1.95;margin:18px 0}\n#root #practice73 .study81 .nav81{justify-content:space-between}\n#root #practice73 .study81 .big81{font-size:clamp(24px,4vw,36px);text-align:center;font-weight:600}\n#root #practice73 .study81 .modes81 [aria-pressed=true]{background:var(--wash62,var(--jt-brand-soft));color:var(--dark62,var(--jt-brand));border-color:currentColor;box-shadow:inset 0 -3px currentColor}\n#root #practice73 .study81 :is(audio,input,textarea){max-width:100%}\n#root #practice73 .study81 .tell81{font-weight:600;min-height:1.5em}\n#root #practice73 .study81 .tell81:not(:empty){position:static;background:var(--jt-surface);color:var(--jt-ink);padding:8px;border:1px solid var(--rule,var(--jt-line));border-radius:8px}\n#root .own81 .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}\n#root .own81 p{overflow-wrap:anywhere;margin:8px 0}\n#root .own81 h2{margin:0 0 10px}\n#root .own81 details{margin:16px 0 4px}\n#root .own81 summary{cursor:pointer;min-height:44px;display:list-item;line-height:44px}\n#packs50 .quick81{padding:12px;border:1px solid var(--jt-line);border-radius:10px;margin-bottom:12px;background:var(--wash62,var(--jt-brand-soft))}\n@media(max-width:550px){#root #practice73 .study81 .modes81 button{flex:1 0 40%}#root #practice73 .study81 .bar73{gap:6px}#root #practice73 .study81 .bar73>label{flex-wrap:wrap}#root #practice73 .study81 .bar73>*{max-width:100%}#root #practice73 .study81 .pair81{flex-wrap:wrap}#root #practice73 .study81 .nav81 button{padding-inline:9px}}\n";style81.textContent+=`
#root #practice73 .track86 progress{accent-color:var(--brand,var(--jt-brand));min-width:90px;max-width:100%;height:16px;flex:1}
#root #practice73 #steps86{list-style:none;margin:16px 0;padding:0}
#root #practice73 #steps86 li{padding-inline:12px;min-height:60px;overflow-wrap:anywhere}
#root #practice73 #steps86 [aria-current]{background:var(--wash62,var(--jt-brand-soft));border-inline-start:4px solid var(--brand,var(--jt-brand));padding-inline-start:8px}
#root #practice73 :is(#guide86,.track86) button{min-height:48px;max-width:100%;white-space:normal}
#root #practice73 #guide86{border-top:1px solid var(--rule,var(--jt-line));padding-block:12px}
#root #practice73 #steps86 li>b{color:var(--dark62,var(--jt-brand));white-space:nowrap}
`;document.head.append(style81)
    const storage='e98b6a2f42328ed90be1cd08eeb02402f3892df23330e09b1b49d17d3b8e35dc',scratch=new Map()
    const role=()=>student24.active()?'student':'parent'
    const persisting=()=>!!learner47&&guard29.saved()&&!guard29.visitor&&!guard29.blocked
    const identity=()=>JSON.stringify([learner47,role(),!!guard29.visitor,persisting()])
    const localDate=t=>{const d=new Date(t);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
    function store(){
      if(persisting())return remember[storage]??={}
      const who=identity()
      if(!scratch.has(who))scratch.set(who,{})
      return scratch.get(who)
    }
    const uuid=()=>crypto.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)
    const values=type=>Object.values(store()).filter(x=>x?.type===type&&x.role===role()&&!x.deleted).sort((x,y)=>y.time-x.time)
    const valid=owner=>owner===identity()&&!guard29.blocked
    const clean=s=>String(s||'').replace(/\s+/g,' ').trim()
    const button=(label,fn,cls='')=>{const b=document.createElement('button');b.textContent=label;b.type='button';b.className=cls;b.onclick=fn;return b}
    const stamp=time=>new Date(time).toLocaleString('zh-CN',{hour12:false,month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'})
    const labels={oral:'口语练习',recite:'背诵练习'}
    async function write(owner,changes,extra={}){
      if(!valid(owner))throw Error('档案已切换，请重新打开练习。')
      if(persisting()){
        const changeset={[storage]:changes,...extra}
        if(extra[ids11.todo23]){
          changeset.expected73={key:ids11.todo23,items:Object.fromEntries(Object.keys(extra[ids11.todo23]).map(id=>[id,prev[ids11.todo23]?.[id]??null]))}
        }
        const result=await api('progress',changeset)
        if(!result||!valid(owner))throw Error('没有收到保存确认，请检查当前档案。')
        for(const [id,rows] of Object.entries({[storage]:changes,...extra})){
          Object.assign(prev[id]??={},structuredClone(rows))
          Object.assign(remember[id]??={},rows)
        }
      }else Object.assign(store(),changes)
    }
    // One file router for the desktop and WorkBuddy views. Let ordinary text,
    // internal reordering and the existing homework/worksheet handlers run normally.
    ;(()=>{
      const style=document.createElement('style')
      style.textContent=`
        .receiving97{outline:3px solid var(--primary,#215de5)!important;outline-offset:-3px;background-color:#eff6ff!important}
        .hint97,.notice97{display:block;font-size:14px;line-height:1.55;overflow-wrap:anywhere;margin:6px 0;color:#415b7c}
        .notice97{color:#924512}
        .drop97{padding:10px 14px;margin:10px 0;border:1px dashed #93b3e2;border-radius:9px;background:#f5f9ff;color:#20488a;line-height:1.55;overflow-wrap:anywhere}
        #report98{margin:12px 0 20px}
        #report98 .subjects98{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(46%,max(150px,22%)),1fr));gap:10px;margin-top:12px}
        @media(max-width:540px){#report98 .subjects98 button{padding-inline:8px!important}#report98 .subjects98 button>small{font-size:11px}}
        #report98 .subjects98 button{display:grid;grid-template-columns:1fr auto;align-items:baseline;gap:6px;text-align:left;line-height:1.5;background:#fff;color:var(--title,#162442);border:1px solid var(--rule,#d6e1f1);padding:10px 12px;min-height:72px;height:auto;white-space:normal}
        #report98 .subjects98 button[aria-pressed=true],#report98 .subjects98 button:hover{border-color:var(--brand,#225ced);background:#eef4ff}
        #report98 .subjects98 b{font-size:20px;color:#174db5;font-variant-numeric:tabular-nums}
        #report98 .subjects98 small{font-size:12px;font-weight:400;color:#526482}
        #report98 .subjects98 button>small{grid-column:1/-1}
        #report98 .hint97{font-size:14px;line-height:1.6;color:#526482}
        #grades45 .graphs45[hidden],#grades45 #insight45[hidden]{display:none}
        #examSchool98{margin:12px 0}
        #school97{margin:12px 0;border:1px solid #d6e1f1;border-radius:10px;padding:12px 16px}
        #school97 summary{cursor:pointer;color:#184696;font-weight:650;line-height:1.6}
        .marks98 .exam97{margin-top:10px;border-top:1px solid #dce5f1;padding-top:10px}
        .marks98 .mark97{display:grid;grid-template-columns:minmax(6em,1fr) 2fr auto;align-items:center;gap:10px;padding:5px 0}
        .marks98 small{color:#4c627e}
        @media(max-width:560px){.marks98 .mark97{grid-template-columns:1fr auto;gap:2px 8px}.marks98 .mark97 small{grid-column:1}.marks98 .mark97>:last-child{grid-column:2;grid-row:1/3}}
      `
      document.head.append(style)
      let highlight,timer
      function clear(){highlight?.classList.remove('receiving97');highlight=null;clearTimeout(timer)}
      function message(node,text){
        const area=node.closest('dialog,#practice73,#grades45,form')||node.parentElement
        let out=area.querySelector('.notice97')
        if(!out){out=document.createElement('div');out.className='notice97';out.setAttribute('role','status')}
        const here=node.matches('[hidden],input[type=file]')?node.parentElement:node
        if(here===area||here.matches('dialog'))area.prepend(out)
        else here.before(out)
        out.textContent=text
        if(out.getBoundingClientRect().top<0)out.scrollIntoView({block:'nearest'})
        return out
      }
      const image=f=>/^image\//i.test(f.type)||/\.(?:jpe?g|png|webp|bmp|gif|tiff?)$/i.test(f.name)
      const matches=(f,accept)=>!accept||accept.split(',').some(t=>{
        t=t.toLowerCase().trim()
        return t==='image/*'?image(f):t.startsWith('.')?f.name.toLowerCase().endsWith(t):t.endsWith('/*')?f.type.startsWith(t.slice(0,-1)):f.type===t
      })
      function give(input,files,node){
        if(!input||input.disabled)return message(node,'正在处理上一份文件，请稍后再试。')
        if(!input.multiple&&files.length!==1)return message(node,'这里一次读取一份，请分次拖入。')
        if(files.some(f=>!matches(f,input.accept)))return message(node,'这里支持 '+input.accept+'。请检查文件类型。')
        const list=new DataTransfer()
        files.forEach(f=>list.items.add(f))
        input.files=list.files
        input.dispatchEvent(new Event('change',{bubbles:true}))
      }
      async function append(node,files){
        if(node.disabled||node.readOnly||node.dataset.busy97)return message(node,'正在读取，请稍后再试。')
        if(files.length>12||files.some(f=>!matches(f,'image/*,.txt,.md,.docx,.pdf')))return message(node,'每次最多拖入 12 份图片、PDF、Word (.docx) 或纯文本。')
        const ctrl=new AbortController(),dialog=node.closest('dialog'),who=learner47
        const cancel=()=>ctrl.abort()
        const live=()=>node.isConnected&&learner47===who&&(!dialog||dialog.open)
        dialog?.addEventListener('close',cancel,{once:true})
        node.dataset.busy97='1'
        const failed=[]
        let count=0
        try{
          for(const file of files){
            if(!live())return
            message(node,'正在读取 '+file.name+'…')
            try{
              const item=await readLearningFile(file,ctrl)
              if(!live())return
              const combined=[node.value.trimEnd(),item.text.trim()].filter(Boolean).join('\n\n')
              if(combined.length>(node.maxLength>0?node.maxLength:60000))throw Error('文字太长，请分段添加。')
              node.value=combined;node.dispatchEvent(new Event('input',{bubbles:true}));count++
            }catch(e){failed.push(file.name+' '+e.message)}
          }
          if(live())message(node,'已追加 '+count+' 份，请核对文字。'+failed.join(' / '))
        }finally{dialog?.removeEventListener('close',cancel);delete node.dataset.busy97}
      }
      function course97(files,from){
        if(!files.length||files.length>12||files.some(f=>!matches(f,'image/*,.md,.docx,.txt,.pptx,.pdf')))return message(from,'图片、PDF 和文档每次可选 1 到 12 份，请与音视频分批拖入。')
        if(!guard29.saved()||guard29.visitor)return message(from,'请先在「笔记与资料」确认保存方式，再导入课件。')
        const dialog=from.closest('dialog')
        if(dialog?.id==='packs50')dialog.close()
        if(!document.getElementById('import66'))openPath13('studyNotes')
        const start=document.getElementById('import66')
        if(!start)return
        start.click()
        const input=document.querySelector('dialog[open].notes66 #files66')
        if(input)give(input,files,input)
      }
      function target(el){
        if(!el?.closest||el.closest('input[type=password],[inert]'))return
        const landing=el.closest('.own81')
        if(landing&&!student24.active()&&!guard29.visitor)return {node:document.querySelector('.own81 .drop97')||landing,landing:true}
        const pdf=el.closest('details')?.querySelector('#pdf54')
        if(pdf)return {input:pdf,node:pdf}
        const box=el.closest('dialog,#practice73,#grades45,.import14,#textForm,#notes66,#essayForm')
        if(!box){
          const pick=el.closest('label')?.querySelector('input[type=file]:not([hidden])')
          if(pick&&pick.accept!=='application/json'&&pick.accept!=='.zip')return {node:pick,input:pick}
          return
        }
        if(box.id==='notes66')return {node:box,course:true}
        if(box.id==='essayForm'&&box.querySelector('[type=file]'))return {node:box.querySelector('#essayBody'),input:box.querySelector('[type=file]')}
        const field=el.closest('#terms81,#stem14,#ans14,#rows81 textarea[aria-label="材料原文"],#textForm textarea[name=body]')
        if(field)return {node:field,text:true}
        const find=s=>box.querySelector(s)
        const inherited=find('#upload81,#paper81')
        if(inherited)return {node:find('#raw81,#body81')||box,native:true}
        if(el.closest('#zone0,#zone1'))return {node:el.closest('.drop'),native:true}
        if(box.matches('#grades45,#editScore45,#importScore23,#reader45'))return {node:box,score:true}
        const input=find('#file50,#files66,#image66,#photo73,#file60,#adding')
        if(input)return {node:find('#reference73,#text66,#custom60,.drop97,#files66')||box,input}
        const terms=find('#terms81')
        if(terms)return {node:terms,text:true}
      }
      const isFiles=dt=>dt&&([...dt.types].includes('Files')||dt.files?.length)
      const hint=e=>{
        if(!isFiles(e.dataTransfer))return
        const t=target(e.target)
        e.preventDefault()
        e.dataTransfer.dropEffect=t?'copy':'none'
        if(t?.node!==highlight){clear();highlight=t?.node;highlight?.classList.add('receiving97')}
        clearTimeout(timer);timer=setTimeout(clear,600)
      }
      function receive(e){
        clear()
        const dt=e.dataTransfer||e.clipboardData
        if(!isFiles(dt)||e.defaultPrevented)return
        const el=e.target===document.body?[...document.querySelectorAll('dialog[open]')].at(-1)||document.querySelector('#practice73,#grades45,.own81,#notes66'):e.target
        const t=target(el)
        if(t?.native)return
        if(e.type==='drop')e.preventDefault() // never navigate the desktop window to a user file
        if(!t)return
        e.preventDefault();e.stopImmediatePropagation()
        const {node,input}=t,files=[...dt.files]
        const dirs=[...(dt.items||[])].filter(x=>x.webkitGetAsEntry?.()?.isDirectory)
        node.closest('dialog,#practice73,#grades45,form')?.querySelector('.notice97')?.remove()
        if(t.landing){
          if(!dirs.length&&files.some(f=>/\.(?:docx|pptx|txt|md)$/i.test(f.name)))return course97(files,node)
          if(dirs.length&&(dirs.length!==1||files.length>1||!dirs[0].getAsFileSystemHandle))return message(node,'请只拖入一个文件夹，也可点击「挂载文件夹」选择。')
          const pending=dirs.length?dirs[0].getAsFileSystemHandle().catch(()=>null):null
          const scope=learner47
          void openPacks50(pending?'mount':'file').then(()=>{
            const pick=document.querySelector('#packs50[open] #file50')
            if(!pick||scope!==learner47||student24.active()||guard29.visitor)return
            if(pending)pick.mount97?.(pending)
            else pick.receive97?.(files)
          }).catch(()=>message(node,'资源中心暂时无法打开，请稍后再试。'))
          return
        }
        if(dirs.length){
          if(dirs.length===1&&files.length<=1&&input?.mount97&&dirs[0].getAsFileSystemHandle){
            input.mount97(dirs[0].getAsFileSystemHandle())
          }else message(node,'请到学习资源中心一次挂载一个资料夹，或展开文件夹，拖入其中的文件。')
          return
        }
        if(!files.length)return message(node,'没有收到文件。可从文件夹拖入，或复制图片后按 Ctrl + V。')
        if(t.course||input?.id==='file50'&&files.some(f=>/\.(?:docx|pptx|txt|md)$/i.test(f.name)))return course97(files,node)
        if(input?.id==='files66'&&input.keep97?.())return
        if(t.text)return void append(node,files)
        if(t.score){
          const tabular=/\.(?:xlsx|csv|tsv|txt)$/i.test(files[0].name)
          if(files.length!==1)return message(node,'请一次拖入一张成绩截图或一份成绩表，方便逐场核对。')
          if(!tabular&&!matches(files[0],'image/*,.pdf'))return message(node,'支持成绩截图、PDF、Excel (.xlsx)、CSV、TSV 或 TXT。')
          const id=tabular?'importScore23':'reader45'
          if(node.id!==id){
            if(node.matches('dialog')){
              if(node.querySelector('form[data-saving],input[type=file]:disabled'))return message(node,'正在处理上一份成绩，请稍后再试。')
              if((node.querySelector('[name=score]')?.value||node.querySelector('[name=exam47]')?.value||node.querySelector('textarea')?.value)&&!confirm('切换导入方式会放弃当前未保存的内容。继续吗？'))return
              node.close()
            }
            document.getElementById(tabular?'import45':'read45')?.click()
          }
          const dlg=document.querySelector('#'+id+'[open]')
          if(!dlg)return message(node,'请打开成绩管理中的导入成绩。')
          return give(dlg.querySelector('input[type=file]'),files,dlg)
        }
        if(input.id==='file50')return input.receive97(files)
        give(input,files,node)
      }
      document.addEventListener('dragenter',hint,true)
      document.addEventListener('dragover',hint,true)
      document.addEventListener('dragleave',e=>{if(!e.relatedTarget)clear()},true)
      document.addEventListener('dragend',clear,true)
      document.addEventListener('drop',receive,true)
      document.addEventListener('paste',receive,true)
    })()
    // The archive keeps original school notices separate from app references.
    // Child assignments can request only the pages associated with that task.
    window.received97=(()=>{
      const canRead=()=>!!learner47&&guard29.saved()&&!guard29.blocked&&!guard29.visitor
      const parent=()=>canRead()&&!student24.active()
      const source=()=>canRead()&&typeof remember!=='undefined'?Object.values(remember['13100d13c207107b9f1dc7787dfb9991b5acebbe6c913981a12fff059a6747c3']||{}).filter(Boolean):[]
      const count=()=>parent()?source().length:0
      const view=(cards,title,schoolOnly=false)=>{
        if(!cards.length||!canRead()||(!schoolOnly&&!parent()))return
        const who=learner47,student=student24.active()
        const dlg=document.createElement('dialog')
        dlg.id='sources97'
        dlg.style.cssText='box-sizing:border-box;width:min(880px,96vw);max-width:96vw;max-height:92dvh;overflow:auto;background:white;color:#1b324c;padding:0;border:0;border-radius:14px;margin:auto'
        const el=(tag,container,text)=>{
          const node=document.createElement(tag)
          node.textContent=text||'';container.append(node);return node
        }
        const header=el('div',dlg)
        header.style.cssText='display:flex;align-items:center;gap:12px;position:sticky;top:0;z-index:2;background:white;border-bottom:1px solid #dae4ee;padding:12px 16px;flex-wrap:wrap'
        const h=el('b',header,title)
        h.style.flex='1';h.id='header97';dlg.setAttribute('aria-labelledby',h.id)
        const close=el('button',header,'关闭')
        close.onclick=()=>dlg.close()
        const list=el('div',dlg)
        list.style.cssText='padding:0 16px 16px;line-height:1.7;overflow-wrap:anywhere'
        for(const category of [...new Set(cards.map(c=>c.category))]){
          const group=cards.filter(c=>c.category===category)
          if(cards.length>1)el('h3',list,category+' · '+group.length)
          for(const card of group){
            const item=el('details',list)
            item.style.cssText='padding:12px 0;border-bottom:1px solid #e1e9f4'
            item.open=cards.length===1
            el('summary',item,card.title).style.cssText='cursor:pointer;font-weight:600;color:#1b478d'
            if(card.text)el('p',item,card.text).style.whiteSpace='pre-wrap'
            const pages=(card.pages||[]).filter(x=>/^[a-f0-9]{64}$/.test(x.id))
            for(const [j,page] of pages.entries()){
              const bar=el('div',item)
              bar.style.cssText='margin:12px 0 6px;display:flex;gap:8px;align-items:center;flex-wrap:wrap'
              el('span',bar,page.name).style.flex='1 1 160px'
              const zoom=el('button',bar,'放大'),rotate=el('button',bar,'旋转')
              const area=el('div',item)
              area.style.cssText='max-height:72dvh;overflow:auto;background:#f3f6fa;text-align:center'
              const img=el('img',area)
              img.alt=page.name;img.loading='lazy'
              img.style.cssText='display:block;margin:auto;max-width:100%;height:auto;cursor:zoom-in'
              let big=false,turn=0
              function fit(){
                const sideways=turn%2,ratio=sideways?img.naturalHeight:img.naturalWidth
                if(!ratio||!area.clientWidth)return
                const scale=big?Math.max(1,area.clientWidth*1.65/ratio):Math.min(1,area.clientWidth/ratio)
                const w=img.naturalWidth*scale,h=img.naturalHeight*scale
                img.style.maxWidth='none';img.style.width=w+'px';img.style.height=h+'px'
                img.style.transform='rotate('+turn*90+'deg)'
                img.style.margin=sideways?((w-h)/2)+'px '+((h-w)/2)+'px':'0 auto'
                img.style.cursor=big?'zoom-out':'zoom-in'
                zoom.textContent=big?'适应宽度':'放大'
              }
              const observer=new ResizeObserver(fit)
              observer.observe(area);dlg.addEventListener('close',()=>observer.disconnect(),{once:true})
              img.onload=fit
              img.onerror=()=>{area.textContent='暂时无法读取原图，请检查本机资料库。'}
              img.onclick=zoom.onclick=()=>{big=!big;fit()}
              rotate.onclick=()=>{turn=(turn+1)%4;fit()}
              const load=()=>{if(item.open&&!img.hasAttribute('src'))img.src='/api/img/'+page.id}
              item.addEventListener('toggle',load);load()
            }
          }
        }
        document.body.append(dlg)
        const monitor=setInterval(()=>{if(!canRead()||learner47!==who||student24.active()!==student)dlg.close()},300)
        dlg.addEventListener('close',()=>{clearInterval(monitor);dlg.remove()},{once:true})
        dlg.showModal()
      }
      function open(date){
        if(!parent())return
        const who=learner47
        hub47.manage53(async()=>{
          if(!parent()||who!==learner47)return
          const rows=source().filter(x=>!date||x.category==='成绩单'&&x.exam===date)
          view(rows,date?'学校成绩单原图':'收到的原文与附件')
        })
      }
      function attach(node,id){
        if(!node||!id||!canRead())return
        const card=source().find(c=>c.category==='老师通知与讲义'&&c.for97?.includes(id))
        if(!card)return
        const pages=card.pages.filter((_,i)=>!card.only97?.[id]||card.only97[id].includes(i))
        const action=document.createElement('button')
        action.textContent=pages.length?'查看老师原图 · '+pages.length:'查看老师通知'
        action.type='button'
        action.onclick=()=>view([{...card,pages}],'作业原件',true)
        node.after(action)
      }
      return {count,open,attach}
    })()

    // A shared preview for notes, recitation and oral practice. No file is kept by this endpoint.
    async function readLearningFile(file,controller=new AbortController()){
      if(file.size>16777216)throw Error('文件超过 16 MB，请分段上传。')
      const data=new FormData()
      data.append('file',file,file.name||'photo.jpg')
      const timeout=setTimeout(()=>controller.abort(),120000)
      try{
        const res=await fetch(typeof backend47==='function'?backend47('learning-text'):'/api/learning-text',
          {method:'POST',headers:{'X-Tutor':'local','X-Learner':learner47},body:data,signal:controller.signal})
        const x=await res.json()
        if(!res.ok||!x.text)throw Error(typeof x.detail==='string'?x.detail:'请检查图片，也可以直接粘贴原文。')
        return x
      }catch(e){
        if(e.name==='Error')throw e
        throw Error('这次没读到文字，原文已保留。请重试或直接粘贴。')
      }finally{clearTimeout(timeout)}
    }
    function bindCamera(video,cam,close,capture,upload,live,notice){
      let stream,pending=false,serial=0
      const stop=()=>{
        serial++
        stream?.getTracks().forEach(t=>t.stop())
        stream=null;video.srcObject=null
        video.hidden=close.hidden=true
        cam.textContent='拍照'
      }
      close.onclick=stop
      cam.onclick=async()=>{
        if(!live()||pending)return
        if(stream){
          if(!video.videoWidth)return notice('画面准备中，稍等一下再拍。')
          const canvas=document.createElement('canvas')
          canvas.width=video.videoWidth;canvas.height=video.videoHeight
          canvas.getContext('2d').drawImage(video,0,0)
          stop()
          canvas.toBlob(f=>{if(live())f?upload(f):notice('没拍清楚，请再拍一次。')},'image/jpeg',.94)
          return
        }
        if(!navigator.mediaDevices?.getUserMedia||navigator.maxTouchPoints>0)return capture.click()
        const ticket=++serial
        pending=true;cam.disabled=true
        try{
          const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1920}},audio:false})
          if(ticket!==serial||!live()){s.getTracks().forEach(t=>t.stop());return}
          stream=s;video.srcObject=s;video.hidden=close.hidden=false;cam.textContent='拍下这一页'
        }catch{if(live())notice('相机没有打开，请检查权限，也可以上传已有照片。')}
        finally{pending=false;cam.disabled=false}
      }
      return stop
    }
    // Keep only references in a plan. Rebuild the index for the active profile when it opens.
    const planLabels={paper:'试卷',question:'原题',note:'笔记与资料',material:'背诵与口语',video:'视频',song:'英文歌',words:'单词',own:'自备资料'}
    const norm=s=>clean(s).toLowerCase().normalize('NFKC').replace(/\s/g,'')
    const keyOf=x=>JSON.stringify([x.type,x.id,x.n??null])
    function parts(x){
      const output=[]
      for(const para of x.text.trim().split(/\n\s*\n/)){
        let line=''
        const units=para.match(/[^。！？.!?\n]+[。！？.!?\n]*|[。！？.!?\n]+/gu)||[]
        for(let sentence of units){
          if(line&&line.length+sentence.length>150){output.push(line.trim());line=''}
          while(sentence.length>220){
            let n=sentence.lastIndexOf(' ',200)
            if(n<100)n=180
            output.push(sentence.slice(0,n));sentence=sentence.slice(n)
          }
          line+=sentence
        }
        if(line.trim())output.push(line.trim())
      }
      return output
    }
    function indexForPlan(refs=null){
      const index=new Map()
      const wanted=refs&&new Set(refs.map(keyOf))
      const selected=type=>refs&&new Set(refs.filter(r=>r.type===type).map(r=>r.id))
      const papers=selected('paper'),questions=selected('question'),notes=selected('note')
      const materials=selected('material'),videos=selected('video')
      const add=(type,id,title,subject,extra,n,run,points=[])=>{
        const ref={type,id,n},key=keyOf(ref)
        if(wanted&&!wanted.has(key))return
        index.set(key,{ref,title,subject,run,key,points,source:refs?'':extra||'',match:refs?'':norm([title,subject,extra].join(' '))})
      }
      for(const paper of all){
        if(refs&&!papers.has(paper.id)&&!questions.has(paper.id))continue
        const title=paper.name||'练习卷',subject=subjectOf(paper)
        const load=action=>paper.lazy47&&typeof load47==='function'?load47([paper],action):action()
        add('paper',paper.id,title,subject,'',null,()=>load(()=>choose(all.indexOf(paper))))
        if(refs&&!questions.has(paper.id))continue
        for(const q of paper.items||[]){
          if(wanted&&!wanted.has(keyOf({type:'question',id:paper.id,n:q.n})))continue
          const point=clean(q.ai?.知识点||q.title47||(Array.isArray(q.ts)?names(q):''))
          const stem=clean(q.text||q.d?.[1])
          add('question',paper.id,'第 '+q.n+' 题 · '+(point||stem||title).slice(0,44),subject,[point,stem,title].join(' '),q.n,()=>load(()=>original65(paper,q.n)),point.split(/[，、,·；;|]/).map(clean))
        }
      }
      if(!refs||notes.size)for(const item of window.studyNotes?.forPlan?.(notes)||[]){
        add('note',item.id,item.title,item.subject,item.body,null,()=>window.studyNotes.showItem(item.id))
      }
      const rows=refs?[...materials].map(id=>store()[id]).filter(x=>x?.type==='material'&&x.role===role()&&!x.deleted):values('material')
      for(const row of rows){
        const title=labels[row.kind]+' · '+row.title
        const show=n=>launch(row.kind,'learn',row.id,n??0)
        if(!refs){
          add('material',row.id,title,row.subject,row.text,null,()=>show(0))
          continue
        }
        const lines=parts(row)
        for(const {type,id,n} of refs){
          if(type!=='material'||id!==row.id)continue
          if(n!=null&&(!Number.isInteger(n)||!lines[n]))continue
          const suffix=n!=null&&lines.length>1?' · 第 '+(n+1)+' 段':''
          add(type,id,title+suffix,row.subject,'',n,()=>show(n))
        }
      }
      if(typeof clips==='object'){
        const ids=refs?[...videos]:Object.keys(clips)
        for(const id of ids){
          const clip=clips[id]
          if(!clip)continue
          if(typeof onDisk!=='undefined'&&!onDisk.has(id))continue
          add('video',id,clip.title||clip.file,clip.subject,clip.folder,null,()=>openClip(id))
        }
      }
      if((!refs||selected('song').size)&&typeof songs11!=='undefined'&&typeof song11==='function'){
        songs11.forEach(([name,...lyrics],i)=>add('song',name,name,'英语',lyrics.join(' '),i,()=>song11(i)))
      }
      if((!refs||selected('words').size)&&typeof spelling!=='undefined'&&Array.isArray(spelling.words)&&typeof spelling.menu==='function'){
        const units=new Map()
        for(const word of spelling.words){
          if(!Number.isInteger(word.u)||word.u<0)continue
          if(!units.has(word.u))units.set(word.u,[])
          units.get(word.u).push([word.e,word.z].join(' '))
        }
        for(const [n,list] of units){
          add('words','unit-'+n,'外研版七上词表 · '+(n===0?'预备单元':'第 '+n+' 单元')+' · '+list.length+' 词','英语',list.join(' '),n,()=>spelling.menu('train',n))
        }
      }
      if(typeof studyText==='function'&&ids11.material){
        for(const [id,own] of Object.entries(get11('material'))){
          if(!own?.title||!own.app)continue
          const type=own.app==='songs'?'song':['chars','bank','words'].includes(own.app)?'words':'own'
          add(type,id,own.title,typeof materialSubject==='function'?materialSubject(own.app):own.subject,own.text,null,()=>studyText(own.app,id))
        }
      }
      return index
    }
    function planTopics(index){
      // Count each original question once per topic. Never infer mastery from occurrence counts.
      const bins=new Map()
      for(const x of index.values())for(const word of x.points||[]){
        const id=norm(word)
        if(id.length<2||id.length>28||/^(待确认|未识别|待补充|暂无|其他|未分类|待核对|知识点|综合题|选择题|填空题|解答题|第\d+题)$/.test(id))continue
        const group=bins.get(id)||{word,id,count:0,refs:new Set(),subjects:new Set()}
        group.subjects.add(x.subject)
        if(!group.refs.has(x.key)){group.count++;group.refs.add(x.key)}
        bins.set(id,group)
      }
      return [...bins.values()].sort((a,b)=>b.count-a.count)
    }

    function alternateTypes(rows){
      const buckets=new Map(),output=[]
      for(const row of rows){
        if(!buckets.has(row.ref.type))buckets.set(row.ref.type,[])
        buckets.get(row.ref.type).push(row)
      }
      for(let i=0;output.length<rows.length;i++){
        for(const group of buckets.values())if(group[i])output.push(group[i])
      }
      return output
    }
    // Group once when a parent starts from a source. Selections never move rows
    // under the pointer. An explicit search still spans every available subject.
    function planOrder(index,first,topics,linked){
      const rows=Array.from(index.values())
      if(!first)return rows
      const subject=first.subject
      const words=subject==='英语'?new Set(
        ((first.title+' '+first.source).toLowerCase().match(/[a-z]{3,}/g)||[])
        .filter(w=>!/^(the|and|are|was|were|for|has|have|had|its|with|this|that|they|their|your|you|she|his|our|her|him|from|can|will|not|when|what|how|there|but|into|about|here|these|those|which|one|all|some|any|very|would|could|should|than|then|does|did|being|been|out|lesson|book|unit|read|text|english)$/.test(w))
        .slice(0,200)
      ):null
      const points=topics.filter(x=>linked.has(x.id)||first.match.includes(x.id)).slice(0,12)
      const name=norm(first.title.replace(/^(口语练习|背诵练习|口语跟读|背诵)\s*·\s*/,''))
      const buckets=[[],[],[],[],[]]
      for(const x of rows){
        if(x.key===first.key){buckets[3].push(x);continue}
        const same=x.subject===subject&&!!subject
        if((first.ref.type==='paper'&&x.ref.type==='question'||
            first.ref.type==='question'&&x.ref.type==='paper')&&first.ref.id===x.ref.id){
          x.reason=first.ref.type==='paper'?'本卷':'所在试卷'
          buckets[0].push(x);continue
        }
        if(points.some(p=>x.match.includes(p.id))||(name.length>=3&&x.match.includes(name))){
          x.reason='同主题';buckets[0].push(x);continue
        }
        if(same&&words?.size){
          const shared=(x.title+' '+x.source).toLowerCase().match(/[a-z]{3,}/g)?.find(w=>words.has(w))
          if(shared){x.reason='含 '+shared.slice(0,16);buckets[1].push(x);continue}
        }
        buckets[same?2:4].push(x)
      }
      if(words?.size){
        const related=alternateTypes([...buckets[0],...buckets[1],...buckets[2]])
        return related.concat(buckets[3],alternateTypes(buckets[4]))
      }
      return buckets.flatMap(alternateTypes)
    }
    function planner(seed=null){
      if(guard29.blocked)return guard29.crisis()
      if(!persisting()){
        const who=learner47,mode=role()
        return guard29.consent(()=>{
          if(who!==learner47||mode!==role())return
          if(persisting())planner(seed)
          else say11('当前仅本次学习。可以继续练习，开启学习留档后再安排待办。')
        })
      }
      const owner=identity()
      const lazy=all.filter(p=>p.lazy47)
      // Load small sets on demand. In a large library a note must not download
      // the entire paper collection just to let the parent find one exercise.
      if(lazy.length&&lazy.length<=16&&lazy.reduce((n,p)=>n+(p.total47||0),0)<=480&&typeof load47==='function'){
        const page=location.hash
        return load47(lazy,()=>{if(valid(owner)&&page===location.hash)planner(seed)})
      }
      const index=indexForPlan(),chosen=[]
      const passages=new Map(),positions=new Map()
      const refFor=x=>positions.has(x)?{...x.ref,n:positions.get(x)}:x.ref
      if(seed){
        const key=keyOf(seed.type==='material'?{...seed,n:null}:seed)
        const first=index.get(key)
        if(first){
          chosen.push(first)
          if(seed.type==='material'&&Number.isInteger(seed.n))positions.set(first,seed.n)
        }
      }
      const dlg=document.createElement('dialog')
      dlg.className='lessonPlan73'
      dlg.setAttribute('aria-labelledby','createPlanTitle73')
      dlg.innerHTML=`<form><header><h2 id="createPlanTitle73">按知识点安排</h2><button type="button" aria-label="关闭安排">关闭</button></header>
        <div class="fields73"><label>学习主题<input required name="topic" maxlength="80" placeholder="例如 一元一次方程"></label>
        <label>复习日期<input required name="date" type="date"></label></div>
        <div class="split73"><section><h3>挑选相关内容</h3>
        <div class="filters73"><select aria-label="按类型查找"></select><input type="search" placeholder="搜知识点、题干或词句" aria-label="查找内容" maxlength="60"></div>
        <div class="pool73"></div><div class="pages73"></div></section>
        <section><h3>学习顺序</h3><div class="selected73"></div></section></div>
        <footer><span role="status"></span><button class="green" type="submit">加入学习待办</button></footer></form>`
      const $=s=>dlg.querySelector(s),form=$('form'),pool=$('.pool73'),ordered=$('.selected73'),pager=$('.pages73'),select=$('select'),text=$('input[type=search]'),msg=$('[role=status]'),save=$('[type=submit]')
      const date=form.elements.date,topic=form.elements.topic
      date.value=localDate(Date.now());topic.value=chosen[0]?.title.slice(0,80)||''
      const counts={}
      for(const x of index.values())counts[x.ref.type]=(counts[x.ref.type]||0)+1
      if(lazy.length)counts.question=all.reduce((n,p)=>n+(p.total47??p.items?.length??0),0)
      select.add(new Option('全部类型',''))
      for(const [k,v] of Object.entries(planLabels))if(counts[k])select.add(new Option(v+' · '+counts[k],k))
      let page=0,busy=false
      const ranked=planTopics(index)
      const linked=new Set()
      if(seed?.type==='paper')for(const item of index.values()){
        if(item.ref.id===seed.id&&item.ref.type==='question')for(const word of item.points)linked.add(norm(word))
      }
      const origin=chosen[0]
      const candidates=planOrder(index,origin,ranked,linked)
      const groups=document.createElement('div')
      groups.className='topics73'
      form.querySelector('.fields73').after(groups)
      let limit=5
      const waiting=new Map(lazy.map(x=>[x.id,x]))
      const more=document.createElement('small')
      more.setAttribute('role','status')
      pool.before(more)
      let seq=0,debounce
      const remoteResults=new Map()
      const search=()=>{
        page=0
        clearTimeout(debounce)
        const ticket=++seq
        remoteResults.clear()
        more.textContent=''
        const q=text.value.trim()
        if(waiting.size&&(!select.value||select.value==='question')){
          if(!q)more.textContent='输入题干或知识点，可查找尚未打开的试卷。'
          else{
            more.textContent='正在查找其余试卷…'
            debounce=setTimeout(async()=>{
              if(!dlg.open||!valid(owner))return
              try{
                const rows=await api('find47',{q})
                if(ticket!==seq||!dlg.open||!valid(owner))return
                const perPaper=new Map()
                for(const [id,n,stem] of rows){
                  const paper=waiting.get(id)
                  if(!paper)continue
                  perPaper.set(id,(perPaper.get(id)||0)+1)
                  const ref={type:'question',id,n},key=keyOf(ref)
                  const title='第 '+n+' 题 · '+clean(stem||paper.name).slice(0,44)
                  remoteResults.set(key,chosen.find(x=>x.key===key)||index.get(key)||{ref,key,title,subject:subjectOf(paper),match:norm(title),points:[]})
                }
                more.textContent=Array.from(perPaper.values()).some(n=>n===12)?'未打开的试卷每份先显示 12 道匹配题，可缩小范围继续查找。':''
                draw()
              }catch(e){
                if(ticket!==seq||!dlg.open)return
                more.textContent=e.status===409?e.message:'部分试卷暂时未能查找。'
                more.append(button('重试',search))
              }
            },180)
          }
        }
        draw()
      }
      function suggestions(){
        const offset=groups.scrollLeft
        const first=chosen[0]
        const list=origin?.subject&&origin.subject!=='综合'
          ?ranked.filter(x=>linked.has(x.id)||x.subjects.has(origin.subject)||origin.match.includes(x.id))
          :ranked
        const boosted=first?list.filter(x=>linked.has(x.id)||first.match.includes(x.id)).slice(0,25):[]
        const entries=boosted.concat(list.slice(0,50).filter(x=>!boosted.includes(x)))
        groups.replaceChildren()
        groups.removeAttribute('data-scroll')
        groups.hidden=!entries.length
        if(!entries.length)return
        const hint=document.createElement('small')
        hint.textContent=boosted.length?'相关知识点':'试卷知识点'
        groups.append(hint)
        for(const x of entries.slice(0,limit)){
          const active=norm(text.value)===x.id
          const btn=button(x.word+' · '+x.count+' 题',()=>{
            if(!active&&(!topic.value.trim()||topic.value===first?.title.slice(0,80)||entries.some(e=>e.word===topic.value)))topic.value=x.word
            text.value=active?'':x.word
            select.value=''
            search()
          })
          btn.setAttribute('aria-pressed',String(active))
          btn.title='查找包含「'+x.word+'」的题目和资料'
          groups.append(btn)
        }
        if(entries.length>5){
          groups.append(button(limit===5?'更多知识点':'收起',()=>{limit=limit===5?25:5;suggestions()}))
        }
        requestAnimationFrame(()=>{
          if(!groups.isConnected)return
          groups.toggleAttribute('data-scroll',groups.scrollWidth>groups.clientWidth+1)
          groups.scrollLeft=offset
        })
      }
      function draw(){
        const terms=text.value.split(/\s+/).map(norm).filter(Boolean)
        let filtered=candidates.filter(x=>(!select.value||x.ref.type===select.value)&&terms.every(t=>x.match.includes(t)))
        if(remoteResults.size){
          const seen=new Set(filtered.map(x=>x.key))
          for(const [key,x] of remoteResults)if(!seen.has(key))filtered.push(x)
        }
        // Prioritise resources across types for a topic instead of filling the first page with questions.
        if(terms.length&&!select.value)filtered=alternateTypes(filtered)
        const pages=Math.ceil(filtered.length/6)
        if(page>=pages)page=Math.max(0,pages-1)
        pool.replaceChildren()
        if(!filtered.length&&!more.textContent)pool.textContent='没有找到。试试缩短关键词，或先导入需要的资料。'
        for(const x of filtered.slice(page*6,page*6+6)){
          const hit=chosen.includes(x)
          const b=button('',()=>{
            if(hit)chosen.splice(chosen.indexOf(x),1)
            else if(chosen.length>=12){msg.textContent='每次最多安排 12 项。可以把其余内容留到明天。';return}
            else chosen.push(x)
            draw()
          })
          b.setAttribute('aria-pressed',String(hit))
          const label=document.createElement('small'),name=document.createElement('b')
          label.textContent=[planLabels[x.ref.type],x.subject,x.reason].filter(Boolean).join(' · ')
          name.textContent=(hit?'已选　':'＋ ')+x.title;b.append(label,name);pool.append(b)
        }
        const prev=button('上一页',()=>{page--;draw()}),next=button('下一页',()=>{page++;draw()})
        prev.disabled=!page;next.disabled=page>=pages-1
        pager.replaceChildren(prev,' '+(pages?page+1:0)+' / '+pages+' ',next)
        ordered.replaceChildren()
        if(!chosen.length)ordered.textContent='选中后按顺序列在这里。可以先看一段讲解，再练一道原题。'
        chosen.forEach((x,i)=>{
          const line=document.createElement('div'),title=document.createElement('span')
          title.textContent=(i+1)+'. '+x.title
          if(x.ref.type==='material'){
            if(!passages.has(x))passages.set(x,parts(store()[x.ref.id]))
            const lines=passages.get(x)
            if(lines.length>1){
              const box=document.createElement('label'),picker=document.createElement('input')
              box.className='passage73'
              picker.type='number';picker.min='1';picker.max=String(lines.length);picker.required=true
              picker.value=String((positions.get(x)??0)+1)
              picker.setAttribute('aria-label','第 '+(i+1)+' 项起始段落')
              const preview=document.createElement('small')
              const update=()=>{
                if(!picker.validity.valid){preview.textContent='请填 1 到 '+lines.length+' 之间的整数。';return}
                const n=picker.valueAsNumber-1
                const line=lines[n]
                if(!line)return
                positions.set(x,n)
                preview.textContent=line.slice(0,36)+(line.length>36?'…':'')
              }
              picker.oninput=update
              box.append('从第 ',picker,' / '+lines.length+' 段开始')
              title.append(box,preview)
              update()
            }
          }
          const up=button('上移',()=>{chosen.splice(i,1);chosen.splice(i-1,0,x);draw()})
          up.disabled=!i
          line.append(title,up,button('移除',()=>{chosen.splice(i,1);draw()}));ordered.append(line)
        })
        suggestions()
        msg.textContent='找到 '+filtered.length+' 项 · 已选 '+chosen.length+' 项 · 在当前档案和模式中打开'
        save.disabled=busy||!chosen.length
      }
      form.addEventListener('keydown',e=>{
        if(e.key==='Enter'&&e.target.matches('input,select')&&!e.isComposing)e.preventDefault()
      })
      select.onchange=text.oninput=search
      if(seed&&chosen.length){
        const query=ranked.find(x=>linked.has(x.id)||chosen[0].match.includes(x.id))
        if(query){
          // Suggest a topic while keeping all resource types reachable.
          topic.value=query.word
        }
      }
      const baseline=JSON.stringify([topic.value,date.value,chosen.map(x=>keyOf(refFor(x)))])
      dlg.pendingDraft73=()=>busy||baseline!==JSON.stringify([topic.value,date.value,chosen.map(x=>keyOf(refFor(x)))])
      const dismiss=()=>{if(!busy&&(!dlg.pendingDraft73()||confirm('放弃还没保存的陪学安排吗？')))dlg.close()}
      $('header button').onclick=dismiss
      dlg.oncancel=e=>{e.preventDefault();dismiss()}
      dlg.onclose=()=>{clearTimeout(debounce);seq++;dlg.remove()}
      form.onsubmit=async e=>{
        e.preventDefault()
        if(!chosen.length||busy||!valid(owner))return
        const title=topic.value.trim()
        if(!title){topic.focus();msg.textContent='请给今天的学习起个名字。';return}
        const task={title,date:date.value,time:'',status:0,role:role(),plan73:chosen.map(refFor)}
        const same=Object.entries(visibleTasks73()).find(([,t])=>t?.plan73&&!t.archived&&t.status!==2&&t.date===task.date&&t.title===task.title&&JSON.stringify(t.plan73.map(keyOf))===JSON.stringify(task.plan73.map(keyOf)))
        if(same){
          dlg.close();openPath13('todo');showPlan(same[0])
          const notice=document.querySelector('.review73 [role=status]')
          if(notice)notice.textContent='当天已有这份安排，已打开原进度。'
          return
        }
        const key='topic73-'+uuid()
        busy=true;save.disabled=true;msg.textContent='正在保存…'
        try{
          await write(owner,{},{[ids11.todo23]:{[key]:task}})
          if(!valid(owner))return
          dlg.close();openPath13('todo');showPlan(key)
        }catch(e){busy=false;save.disabled=false;msg.textContent=e.status===409?e.message:'没能保存，选择还在，请检查连接后重试。'}
      }
      document.body.append(dlg);search();dlg.showModal()
    }
    // Reload a single task on conflict. Never replace another draft or a different learner's memory.
    const taskKey73=()=>ids11.todo23
    async function latestPlan(owner,key,before){
      const table=taskKey73(),data=await api('state?section=progress')
      const updated=data?.progress?.[table]?.[key]
      if(!valid(owner)||!updated||updated.role!==role()||get11('todo23')[key]!==before||
         updated.practice73!==before.practice73||JSON.stringify(updated.plan73)!==JSON.stringify(before.plan73)){
        throw Error('安排已变更，请刷新后核对当前档案。')
      }
      prev[table][key]=structuredClone(updated)
      get11('todo23')[key]=updated
      return updated
    }
    async function revisePlan(key,patch,base){
      const owner=identity(),table=taskKey73()
      if(!persisting()||!base||base.role!==role())throw Error('请在原来的学习档案中调整安排。')
      const allowed=['title','time','date','archived']
      if(!base.plan73&&!base.shared81)allowed.push('status')
      const changed=allowed.filter(k=>Object.hasOwn(patch,k)&&base[k]!==patch[k])
      const save=async current=>{
        if(!valid(owner)||!current||current.role!==role())throw Error('请先核对当前档案。')
        if(changed.some(k=>current[k]!==base[k]&&current[k]!==patch[k])||
           (Boolean(current.archived)!==Boolean(base.archived)&&!changed.includes('archived'))){
          const notice='另一窗口已调整安排。最新内容为「'+current.title+'」 '+(current.date||'未安排')+' '+(current.time||'')+(current.archived?'（已归档）':'')
          throw Error(notice+'。请保留你的文字，重新打开后核对。')
        }
        const next={...current}
        for(const k of changed)next[k]=patch[k]
        await write(owner,{},{[table]:{[key]:next}})
      }
      const current=get11('todo23')[key]
      try{await save(current)}
      catch(e){
        if(e.status!==409||e.message.includes('切换孩子'))throw e
        // A simultaneous checkmark is independent of a title/date edit.
        await save(await latestPlan(owner,key,current))
      }
    }
    function showPlan(key,position=-1){
      const task=get11('todo23')[key]
      if(!task||task.role!==role())return say11('请在安排任务时使用的模式下查看。')
      if(!task.plan73)return launch('recite','learn',task.practice73,task.segment||0)
      if(!persisting())return say11('开启学习留档后再打开这份清单。')
      const owner=identity()
      // A restored plan may be opened from the calendar before its paper has loaded.
      const ids=new Set(task.plan73.filter(x=>x.type==='question').map(x=>x.id))
      const lazy=all.filter(x=>x.lazy47&&ids.has(x.id))
      if(lazy.length&&typeof load47==='function')return load47(lazy,()=>{if(valid(owner))showPlan(key,position)})
      const index=indexForPlan(task.plan73),d=document.createElement('dialog')
      d.className='lessonPlan73 review73';d.setAttribute('aria-label','陪学清单')
      d.innerHTML='<header><h2></h2><button type="button">关闭</button></header><p></p><div class="selected73"></div><footer><span role="status"></span></footer>'
      const list=d.querySelector('.selected73'),msg=d.querySelector('[role=status]')
      d.querySelector('h2').textContent=task.title
      d.querySelector('header button').onclick=()=>d.close()
      let saving=false
      const refresh=button('更新清单',async()=>{
        if(saving||!valid(owner))return
        busy(true)
        try{
          const latest=await latestPlan(owner,key,get11('todo23')[key])
          if(!d.open||!valid(owner))return
          d.querySelector('h2').textContent=latest.title
          if(typeof current13!=='undefined'&&current13==='todo')openPath13('todo',false)
          msg.textContent=latest.archived?'这份清单已归档。':'已更新，请核对后再打勾。'
          refresh.hidden=true
          draw()
        }catch(e){msg.textContent=e.status===409?e.message:'暂时无法更新，请检查连接和当前档案。'}
        finally{busy(false)}
      })
      refresh.hidden=true
      msg.after(refresh)
      function busy(value){
        saving=value
        refresh.disabled=value
        list.setAttribute('aria-busy',String(value))
        for(const b of list.querySelectorAll('button[aria-pressed]'))b.disabled=value||!refresh.hidden
        for(const b of list.querySelectorAll('button:not([aria-pressed])'))b.disabled=value||b.dataset.missing==='1'
      }
      function locate(){
        const line=list.children[position]
        if(!line)return
        const check=line.querySelector('button[aria-pressed]')
        const top=d.getBoundingClientRect().top+d.querySelector('header').offsetHeight+20
        const bottom=d.getBoundingClientRect().bottom-d.querySelector('footer').offsetHeight-20
        const box=check.getBoundingClientRect()
        if(box.top<top||box.bottom>bottom)d.scrollTop+=(box.top+box.bottom-top-bottom)/2
        if(!check.disabled)check.focus({preventScroll:true})
      }
      d.onclose=()=>d.remove()
      function draw(){
        const current=get11('todo23')[key]
        const flags=current.checked73||[]
        d.querySelector('p').textContent=current.date+' · 已完成 '+flags.length+' / '+current.plan73.length+' 项。完成后亲自打勾，不计入独立答对。'
        list.replaceChildren()
        current.plan73.forEach((ref,i)=>{
          const x=index.get(keyOf(ref)),line=document.createElement('div'),done=flags.includes(i)
          const check=button(done?'已完成':'打勾',async()=>{
            if(saving||!valid(owner))return
            position=i;busy(true);msg.textContent='正在保存…'
            const checked73=done?flags.filter(n=>n!==i):flags.concat(i)
            const status=checked73.length===current.plan73.length?2:checked73.length?1:0
            try{
              await write(owner,{},{[ids11.todo23]:{[key]:{...current,checked73,status}}})
              if(!valid(owner))return
              msg.textContent=status===2?'都做完了！想一想，今天哪一步已经能自己讲清了？':'进度已保存。'
              if(typeof current13!=='undefined'&&current13==='todo')openPath13('todo',false)
              draw()
            }catch(e){
              if(e.status===409&&!e.message.includes('切换孩子')){
                refresh.hidden=false
                msg.textContent='另一窗口更改了这份安排。请先更新清单。'
                refresh.disabled=false
                refresh.focus()
              }else msg.textContent=e.status===409?e.message:'没有保存成功，请检查连接后再试。'
            }finally{busy(false)}
          })
          check.setAttribute('aria-pressed',String(done));check.setAttribute('aria-label',(done?'取消完成':'完成')+'第 '+(i+1)+' 项')
          const label=document.createElement('span')
          label.textContent=(i+1)+'. '+(x?x.title:'资料已移除或当前不可用')
          const start=button('打开',()=>{
            if(!x||!valid(owner)||saving)return
            if(ref.type==='video'){x.run();return}
            d.close()
            const host=document.getElementById('root')
            let shown=false
            const attach=()=>{
              if(shown||!valid(owner))return
              const bar=document.createElement('div')
              bar.className='return73'
              const back=button('‹ 返回陪学清单',()=>{
                if(!valid(owner))return
                if(openPath13('todo')===false)return
                 if(valid(owner))showPlan(key,i)
              })
              const label=document.createElement('span')
              label.textContent='第 '+(i+1)+' / '+current.plan73.length+' 项　'+current.title
              bar.append(back,label,button('收起',()=>bar.remove()))
              host.prepend(bar)
              shown=true
            }
            const observer=new MutationObserver(()=>{
              if(!valid(owner)){observer.disconnect();return}
              const first=host.firstElementChild
              if(first&&first!==before){observer.disconnect();attach()}
            })
            const before=host.firstElementChild
            observer.observe(host,{childList:true})
            setTimeout(()=>observer.disconnect(),10000)
            x.run()
            if(document.querySelector('dialog[open]')&&host.firstElementChild===before){
              observer.disconnect();attach()
            }
          })
          start.dataset.missing=x?"0":"1";start.disabled=!x;line.append(label,start,check);list.append(line)
        })
        if(position>=0)requestAnimationFrame(()=>{if(d.open)locate()})
      }
      document.body.append(d);draw();d.showModal()
    }


    function session(options={}){
      const owner=identity(),id='attempt-'+uuid(),kind=options.kind||'recite'
      let promise
      return async(rate,ref,scope)=>{
        if(!valid(owner))throw Error('已切换档案。')
        if(!promise){
          const title=clean(options.title||document.querySelector('#root h1')?.textContent||scope||labels[kind]).slice(0,65)
          const row={type:'attempt',role:role(),time:Date.now(),kind,id,rate,
            title,subject:options.subject||(kind==='oral'||/[A-Za-z]/.test(ref)&&!/\p{Script=Han}/u.test(ref)?'英语':/特征/.test(scope)?'地理':/重点句/.test(scope)?'道法':'语文'),
            source:options.source||'',segment:options.segment||0,
            excerpt:clean(ref).slice(0,36),origin:options.origin||''}
          promise=write(owner,{[id]:row}).catch(e=>{promise=null;throw e})
        }
        await promise
      }
    }
    function logRows(){
      if(typeof learner47==='undefined'||!persisting())return []
      const spoken=values('result81').map(x=>({
        time:x.time,date:localDate(x.time),k:x.id,kind:'practiced',stamp:true,earned:0,mode:x.role,
        source:x.mode,subject:x.subject,name:x.label,practice73:x.id,
        ref:x.score==null?'已听':x.score===100?'已通过':'待练 '+x.score+'%',noRight29:true,noCheck29:true
      }))
      return spoken.concat(values('attempt').map(x=>({
        time:x.time,date:localDate(x.time),k:x.id,kind:'practiced',stamp:true,earned:0,mode:x.role,
        source:labels[x.kind],subject:x.subject,name:x.title,practice73:x.id,
        ref:x.rate==null?'完成录音':'文字正确率 '+x.rate+'%',noRight29:true,noCheck29:true
      }))).sort((x,y)=>y.time-x.time)
    }
    function visit(id){
      const row=store()[id]
      if(!row||row.role!==role())return
      if(row.type==='result81')return exercise81('desk')
      if(row.origin&&!row.source&&paths13.has(row.origin))return openPath13(row.origin)
      launch(row.kind,row.source?'learn':'history',row.source,row.segment)
    }
    // Teacher messages are untrusted text. Only selected, reviewed rows can become assignments.
    const days81=[1,2,4,7,15]
    const when81=(date,n=1)=>{const x=new Date(date+'T12:00:00');x.setDate(x.getDate()+n-1);return localDate(x)}
    const subjects81='语文 数学 英语 生物 道法 地理 历史 物理 化学 科学 其他'.split(' ')
    const types81={work:'书面作业',listen:'听课文',recite:'分段背诵',oral:'朗读练习',words:'英语单词',check:'订正核对',send:'打卡提醒',note:'家长备忘'}
    const safe81=v=>String(v??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]))
    const options81=(dict,value)=>Object.entries(dict).map(([v,k])=>`<option value="${safe81(v)}" ${v===value?'selected':''}>${safe81(k)}</option>`).join('')
    function classify81(s,prev='其他'){
      const m=s.match(/道德与法治|道法|政治|生物[学]?|语文|数学|英语|物理|化学|地理|历史|科学/)
      return m?(/政治|道德/.test(m[0])?'道法':m[0].slice(0,2)):/\bUnit\s*\d|[A-Za-z]{3,} [A-Za-z]{3,}/i.test(s)?'英语':prev
    }
    function teaching81(x){
      const focus=x.title.replace(/^(背诵|朗读|完成|订正)[ ·]*/,'')
      if(x.prep)return x.prep
      if(x.kind==='recite'){
        const ask={
          '生物':'让孩子不看资料，用自己的话解释「'+focus+'」。请他举一个例子，再对照课本补上漏掉的关键词。',
          '道法':'围绕「'+focus+'」先问是什么、为什么、怎么做，再说一个身边的例子。最后按老师标出的重点句抽背。',
          '地理':'让孩子在图上指出「'+focus+'」涉及的位置，说出一个分布特点和原因。合上资料后再抽背。',
          '历史':'请孩子围绕「'+focus+'」说清时间、人物、起因和影响。对照课本核实，再合书抽背。',
          '语文':'让孩子先说「'+focus+'」写了什么，再逐段背。卡住时只给下句的第一个字，最后连起来背一次。',
          '英语':'先听「'+focus+'」，按意思分句跟读。遮住原文背一遍，核对时留意时态和词尾。'
        }[x.subject]
        if(ask)return ask
      }
      if(x.kind==='work'&&x.subject==='数学')return '先核对「'+focus+'」的页码和题号。请孩子说清已知条件和要求，独立计算，最后用另一种办法验算一道题。'
      if(x.kind==='work'&&x.subject==='语文'&&/听写|默写/.test(x.title))return '按老师的范围准备词表，读一个词等孩子写完再读下一个。核对形近字和偏旁，把错字单独再听写一次。'
      return ({
        listen:'听完每一段，让孩子说出一句听到的内容。没听清的部分再单独播放一次。',
        recite:'请孩子合上资料说出「'+focus+'」的要点。对照原文圈漏句，再换个顺序抽背。',
        oral:'先听一遍，按句停顿跟读。让孩子用自己的话复述「'+focus+'」，再练没读顺的句子。',
        words:'先听再跟读，遮住单词听写。只复练拼错或发音不稳的词。',
        check:'先独立做完，再用红笔逐题核对。圈出改动，说清错因，合上答案重做一遍。',
        send:'核对老师指定的平台、材料和时间。分次录制时检查每段能播放，提交后确认平台回执。',
        work:'备好「'+focus+'」。让孩子独立完成，核对题号和漏题，挑一道不确定的题讲给你听。',
        note:'按老师通知整理纸质资料，确认装订和保管位置。'
      })[x.kind]||''
    }
    function line81(subject,title,kind,content='',note=''){
      return {subject,title:title.slice(0,95),kind,content,note,review:['recite','oral','words'].includes(kind),selected:kind!=='note'}
    }
    function numeral81(text){
      if(/^\d+$/.test(text))return text
      if(/\d/.test(text))text=text.replace(/\d/g,c=>'零一二三四五六七八九'[+c])
      const digit=k=>'零一二三四五六七八九'.indexOf(k==='两'?'二':k==='〇'?'零':k)
      if(!/[十百千]/.test(text))return [...text].map(digit).join('')
      let result=0,value=0
      for(const ch of text){
        const size={十:10,百:100,千:1000}[ch]
        if(size){result+=(value||1)*size;value=0}else value=digit(ch)
      }
      return String(result+value)
    }
    // A dictated vocabulary list can contain whole phrases, contractions and Chinese glosses.
    // Only a clear repeat count on newly assigned listen/read/recite work applies to day one.
    function requested95(kind,title){
      if(!['listen','oral','recite'].includes(kind))return 1
      const text=title.normalize('NFKC').replace(/《[^》]*》/g,'《》')
      if(!/遍/.test(text)||/任选|自由|可选|可以|自愿|鼓励|根据|不要求|或者|选择|分[为成]?\s*[一二三四五六七八九十\d]+\s*遍|选做|不用|最多|建议|不超|至少|每天|每日|各自|[至到或、~－—–-]\s*[一二两三四五六七八九十\d]+\s*遍/.test(text))return 1
      const matches=[...text.matchAll(/([零〇一二两三四五六七八九十百千\d]+)\s*遍/g)]
      if(matches.length!==1||/第\s*$/.test(text.slice(0,matches[0].index)))return 1
      const raw=matches[0][1]
      if(!/^(?:[2-9]|10|[二两三四五六七八九十])$/.test(raw))return 1
      return Number(numeral81(raw))
    }
    function quota95(task){
      return task?.day81===1&&Number.isInteger(task.repeat95)&&task.repeat95>=2&&task.repeat95<=10?task.repeat95:1
    }
    function recorded95(task,index){
      const v=task?.laps95?.[index]
      return Number.isInteger(v)&&v>0?Math.min(quota95(task),v):0
    }
    function progress95(task,brief){
      const n=quota95(task)
      if(n===1||!brief?.items?.length)return ''
      const total=brief.items.length
      let laps=0
      for(let i=0;i<total;i++)laps+=recorded95(task,i)
      return ' · 练习进度 '+laps+' / '+total*n
    }
    function terms90(text,continuation=false){
      const scope=/\b(?:unit|module|lesson|part|page|book|section|starter)\s*[\dA-Z一二三四五六七八九十]+(?![a-z])/gi
      const terms=text.replace(scope,' ').replace(/[‘’]/g,"'").match(/[a-z]+(?:['-][a-z]+)*(?:[ \t]+[a-z]+(?:['-][a-z]+)*)*/gi)||[]
      if(!continuation&&terms.length===1&&/单词/.test(text)&&!/短语|词组|搭配|句子/.test(text))return terms[0].split(/\s+/)
      return terms.map(clean)
    }
    function vocabularyLine90(line){
      if(!/^[A-Za-z]/.test(line)||/[!?。！？]/.test(line)||/\b(?:unit|module|lesson|part|page|book|section|starter)\s*\d/i.test(line))return false
      if(/背诵|选做|自愿|提醒|家长|明天|下节|提交|通知|检查|上传|打卡|预习|作业|不(?:必|用|要)|无需|订正|完成|朗读|跟读|听写|默写/.test(line))return false
      return line.split(/[,，;；、]/).every(item=>/^[\sA-Za-z'‘’\-]+(?:[.:\s\-]*[\u3400-\u9fff]{1,16})?\.?\s*$/.test(item)&&(item.match(/[a-z]+/gi)||[]).length<=8)
    }
    function parse81(raw,subject){
      const rows=[]
      let sub=subject
      const subjects='道德与法治|生物学|政治|'+subjects81.join('|')
      const heading='(?:(?:本周|本周末|周末|今天|今日|周[一二三四五六日]|补充)?(?:家庭)?(?:作业|任务)(?:补充)?)'
      const verb='做完|做|完成|用红笔|订正|背(?!景)|读|背诵|朗读|跟读|熟读|听写|默写|抄写|预习|复习|写|练习|阅读|磨耳朵|听课文|听录音|听一遍|听《|听第|听读|听故事|听单词|听力'
      const negative='(?:不用|无需|不必|不要|不需要|不要求|不需|不再|免交|免打卡|没有作业|不留作业)'
      const lead='(?:'+subjects+')(?=\\s*(?:'+heading+'|'+verb+'|'+negative+'|今天|今日|要|请|把|先|第|课文|单词|[,:：]|$))'
      const prefix=new RegExp('^(?:今天|今日|还有|然后|接下来|再来)?('+lead+')\\s*[:,]?\\s*')
      const header=new RegExp('^'+heading+'(?:是|为)?\\s*[:,、]?\\s*')
      const nextSubject=new RegExp('(?:[,。;!?]|然后|接下来|还有|再来| ) *(?=(?:今天|今日)?'+lead+')','g')
      const optional='选做|学有余力|自愿|可额外|仅供参考|有余力|有时间|可以选|可选|其余选做|其他选做|剩余选做'
      const nextVerb=new RegExp('(?:[,。;!?] *(?:然后|还要|接着|再|另外|最后|只要|只需)?|然后|还要|接着) *(?=(?:'+verb+'|'+optional+'|(?:明天|今天)?'+negative+'))','g')
      // Protect book titles from page conversion and splitting, including Chinese list markers.
      const part='(?:\\d{1,2}[、.](?!\\d)|[一二三四五六七八九十]{1,3}、|\\((?:\\d{1,2}|[一二三四五六七八九十]{1,3})\\))'
      const newPart=new RegExp('(?:[,。;!?] *| )(?='+part+' *(?:'+verb+'|'+optional+'|'+negative+'|'+lead+'))','g')
      const spoken=raw.split(/(《[^《》\n]+》)/g).map((s,i)=>i%2?s:s
        .normalize('NFKC').replace(/\\(?=[.\n])/g,'').replace(/[ \t]+/g,' ')
        .replace(newPart,'\n')
        .replace(/(?: |[。;])(?=\d{1,2}[、.](?!\d))/g,'\n')
        .replace(/第?([零〇一二两三四五六七八九十百千\d]{1,9})页?\s*(?:到|至)\s*第?([零〇一二两三四五六七八九十百千\d]{1,9})页/g,(_,a,b)=>'第'+numeral81(a)+'–'+numeral81(b)+'页')
        .replace(/([零〇一二两三四五六七八九十百\d]{1,6})点([零〇一二三四五六七八九\d]{1,4})(?=重点句|小节|课|节|的重点)/g,(_,a,b)=>numeral81(a)+'.'+numeral81(b))
        .replace(nextSubject,'\n')
        .replace(/([页遍段题]|第[零一二两三四五六七八九十百\d]+(?:课|单元|小节))(?=(?:语文|英语|生物|道法|政治|数学|物理|化学|历史|地理)(?:作业|要|读|听|背|做|写|完成|订正|磨耳朵))/g,'$1\n')
        .replace(nextVerb,(cut,pos,text)=>{
          const clause=text.slice(Math.max(0,pos-60),pos).split(/[。;!?\n]/).pop()
          if(!/[。;!?]/.test(cut)&&/选做|学有余力|自愿|可额外|有余力|有时间|可以选|可选|仅供参考/.test(clause))return cut
          if(!/[。;!?]|只要|只需/.test(cut)&&/不必|不用|不要|无需|不需要/.test(clause))return cut
          const follow=cut.match(/^(?:, *)?(再|最后|然后|接着) *$/)
          return '\n'+(follow?.[1]||'')
        })).join('')
      const numbering=new RegExp('^\\s*(?:'+part+')?\\s*')
      let vocabulary=null,lastBook=''
      for(let l of spoken.split(/\n+/)){
        l=l.replace(numbering,'').trim()
        if(!l)continue
        if(vocabulary&&vocabularyLine90(l)){
          const more=terms90(l,true)
          if(more.length){
            vocabulary.content=[vocabulary.content,...more].filter(Boolean).join('\n')
            continue
          }
        }
        vocabulary=null
        // Carry a title only for explicit continuations like 再读三遍, not another subject.
        const prevBook=lastBook
        lastBook=''
        const continuation=l.match(/^(?:再|最后|然后|接着)\s*(听|朗读|跟读|读|背诵|背)(第[零一两二三四五六七八九十百\d、到至和第\-–]+(?:自然)?段|[一两二三四五六七八九十\d]+遍|全文)(?=[,。;!?]|$)/)
        if(continuation&&prevBook)l=continuation[1]+'《'+prevBook+'》'+continuation[2]+l.slice(continuation[0].length)
        else l=l.replace(/^(?:然后|接着|最后|再)\s*(?=听|读|朗读|跟读|背|做|完成|订正|写|复习|预习|磨耳朵)/,'')
        const intro=l.match(prefix)
        if(intro){
          sub=classify81(intro[1])
          l=l.slice(intro[0].length)
        }else if(sub==='其他'||/^请同学/.test(l)||/^\S{0,8}作业/.test(l)){
          sub=classify81(l.replace(/《[^《》]*》/g,''),sub)
        }
        l=l.replace(header,'').replace(numbering,'').trim()
        if(intro)l=l.replace(/^(?:今天|今日)?(?:要|先)?(?=背|读|朗读|听|写|完成|订正|磨耳朵)/,'')
        if(rows.length>70)break
        if(!l||/^(各位家长|请家长协助|各位同学好|同学们好|家长们好|温馨提示|亲爱的家长)/.test(l))continue
        if(/有余力|有时间|可以选|可选|选做|可额外|自愿|后续会发放|尚未发放|请装订|请订好|无电子版|妥善保管|暂不布置|(?:不用|无需|不必|不要|不需要|不再)(?:重新|再|额外)?(?:带|做|交|背|写|打卡|订正|提交|完成|朗读|听写|拍照|上传|录音|录制|抄写)|不留作业|没有作业|仅供参考|^(?:今天|明天|今日|本周|这次|本次)?(?:不必|不需|不用|不要求|不要|无需|免交|免打卡)/.test(l)){
          rows.push(line81(sub,l,'note'));continue
        }
        const tip=l.match(/(?:下(?:周[一二三四五六日天]|节课)|明天|周[一二三四五六日天])[^，。；,;）)]{0,10}(?:抽背|检查|默写|抽查)[^，。；,;）)]{0,18}/)?.[0].trim()||''
        const need=!/不用|无需|不必|不需|不要求|不再|不要|免交|免打卡/.test(l)&&/小管家|上传(?:音频|录音|视频|图片|照片)|提交录音|打卡/.test(l)
        const books=Array.from(l.matchAll(/《([^《》]+)》/g),m=>m[1])
        const title=l.replace(/[（(]?下(?:周[一二三四五六日天]|节课)[^，。；,;）)]{0,10}(?:抽背|检查|抽查)[^，。；,;）)]{0,18}[）)]?/,'').replace(/[,，。;； ]+$/,'').replace(/^请同学们?/,'').trim()
        const k=/订正|改错|红笔/.test(l)?'check':
          /背诵|背熟|熟背|熟记|背会|背下|^(?:请)?(?:要|再|先)?背(?!景)|(?:把.*|[》段节文句])背(?:一遍|两遍|[几三四五六七八九十\d]+遍|下来|好|完|$)/.test(title)?'recite':
          /朗读|跟读|熟读|^读(?!后感)|读[一两二三四五六七八九十\d]+遍/.test(title)?'oral':
          /^(?:请|先|再|要)?(?:听(?!写|说|力)|磨耳朵)/.test(title)?'listen':
          (sub==='英语'||/单词|英文/.test(l))&&/听写|默写/.test(l)?'words':'work'
        if(books.length&&['oral','recite','listen'].includes(k)){
          if(books.length===1)lastBook=books[0]
          const scope=title.replace(/《[^《》]+》/g,'').match(/第[零一二三四五六七八九十百\d、到至和第\-–]+(?:自然)?段|[一两二三四五六七八九十\d]+遍/g)?.join(' ')||''
          if(books.length>1&&scope||scope.includes('遍')&&requested95(k,title)!==requested95(k,scope))rows.push(line81(sub,title,k,'',tip))
          else for(const name of books)rows.push(line81(sub,(k==='oral'?'朗读':k==='listen'?'听':'背诵')+'《'+name+'》'+scope,k,'',tip))
        }else if(title&&(!need||k!=='work'||/完成(?!打卡)|练习|作业|写字|抄写/.test(l))){
          const task=line81(sub,title,k,'',tip)
          if(k==='work'&&!/练习|同步|完成|默写|听写|预习|复习|订正|阅读|抄写|作业|做|页|改错|写|练|背|读|听|第[一二三四五六七八九十百、\d]{1,18}题|P\s*\d/i.test(title))task.selected=false
          if(k==='words'){
            task.content=terms90(title).join('\n')
            vocabulary=task
          }
          rows.push(task)
        }
        if(need)rows.push(line81(sub,(/小管家/.test(l)?'小管家 · ':'')+(/音频|录音/.test(l)?(k==='recite'?'上传背诵音频':'上传音频'):'完成打卡'),'send','',l))
      }
      return rows
    }
    function imageText81(t){
      if(/习以固本|学以致创|Proof\(证据|新课程同步练习/.test(t))return {kind:'check',subject:'英语',text:t}
      if(/(?:^|\n)\s*[1-9]\s*[A-Z][a-z]+ /.test(t)&&(t.match(/[a-zA-Z]/g)||[]).length>85){
        const text=t.split(/\n/).filter(l=>/[a-z]{2}/i.test(l)&&!/\p{Script=Han}/u.test(l)).join(' ').replace(/\s*(?<!\d)\b[1-9]\s+(?=[A-Z][a-z])/g,'\n\n').trim()
        return {kind:'oral',subject:'英语',text}
      }
      const h=t.split('\n')[0].trim(),numbered=/^\d+\.\d+/.test(h)
      if(numbered)t=t.split('\n').filter(l=>l.trim()!==h).join('\n')
      const text=t.replace(/\n(?!\s*\d+[.、](?!\d))/g,'').replace(/\n(?=\s*\d+[.、])/g,'\n\n').replace(/(?<=\p{Script=Han}) +(?=\p{Script=Han}|[，。；、])/gu,'')
      return {kind:'recite',subject:classify81(h),text:numbered?text:t}
    }
    const exercise81=(id='desk',payload)=>{pending={screen:'desk81',id,payload,owner:identity()};if(view==='practicePage73')open();else openPath13('practice73',true,true)}

    // Never store images or recordings with an attempt.
    let pending=null
    function launch(kind='recite',screen='home',id='',segment=0){
      if(screen==='learn'&&String(id).startsWith('lesson81-'))return exercise81('job',id.slice(9))
      pending={kind,screen,id,segment,owner:identity()}
      if(view==='practicePage73')open()
      else openPath13('practice73',true,true)
    }
    function open(){
      if(guard29.blocked)return guard29.crisis()
      const args=pending?.owner===identity()?pending:{}
      pending=null
      ui11('practicePage73','<div id="practice73"></div>')
      const root=document.getElementById('practice73')
      if(!guard29.saved()&&!guard29.visitor){
        guard29.consent(()=>{if(root.isConnected){pending={...args,owner:identity()};open()}})
        return
      }
      const owner=identity(),live=()=>root.isConnected&&valid(owner)
      let kind=args.kind||'recite',page=0,request,stopCapture,utterance,busy=false
      const find=sel=>root.querySelector(sel)
      function stop(){
        stop81();stop81=()=>{};dirty81=false
        request?.abort();request=null
        stopCapture?.();stopCapture=null
        if(utterance){window.narrator48?.cancel();utterance=null}
      }
      const watcher=new MutationObserver(()=>{if(!live()){stop();watcher.disconnect()}})
      watcher.observe(document.getElementById('root'),{childList:true,subtree:true})
      // This screen lives inside the existing practice session. It inherits the active learner and consent.
      const parent81=()=>role()==='parent'&&persisting()
      const today81=()=>localDate(Date.now())
      const taskRows81=()=>Object.entries(visibleTasks73()).filter(([key,x])=>x?.shared81&&x.practice73==='lesson81-'+key&&!x.archived)
      const all81=()=>Object.values(store()).filter(x=>x?.type==='result81'&&!x.deleted&&(x.role===role()||x.shared81)).sort((a,b)=>b.time-a.time)
      let stop81=()=>{},dirty81=false
      function panel81(title,body,back=desk81,label='返回陪练'){
        frame(title,back,'<div class="study81">'+body+'<p class="tell81" role="status" aria-live="polite"></p></div>')
        find('#back73').textContent=label
        find('#back73').onclick=()=>{if(!dirty81||confirm('放弃这次还没保存的内容？'))back()}
        find('h1').tabIndex=-1;find('h1').focus({preventScroll:true})
        window.scrollTo({top:0,behavior:'instant'})
        dirty81=false
      }
      const message81=t=>{if(live()&&find('.tell81'))find('.tell81').textContent=t}
      const group81=(label,id,cls='')=>`<button type="button" class="${cls}" id="${id}">${safe81(label)}</button>`
      function say81(field,subject,kind='reference'){
        speechFields88.set(field,()=>{
          field.dataset.voice81=typeof kind==='function'?kind():kind
          const subjectNow=typeof subject==='function'?subject():subject
          field.lang=subjectNow==='英语'||field.dataset.voice81==='terms'?'en':'zh-CN'
        })
        return ()=>{
          if(!live()||!field?.isConnected||!enabled())return
          field.focus()
          field.setSelectionRange(field.value.length,field.value.length)
          start(field,true)
        }
      }
      // Derive today's levels from the same attempts and assignments used by families.
      // A checked task can still have mistakes. Opening a level never awards stars.
      function levels86(tasks=taskRows81(),rows=all81()){
        if(!persisting())return []
        const today=today81(),trials=new Map(),output=[]
        for(const row of rows){
          if(!row.shared81||!row.job||!Number.isInteger(row.index))continue
          if(!trials.has(row.job))trials.set(row.job,new Map())
          const job=trials.get(row.job)
          if(!job.has(row.index))job.set(row.index,new Map())
          const modes=job.get(row.index)
          if(!modes.has(row.mode))modes.set(row.mode,row)
        }
        const defaults={words:'在线听写',oral:'读课文',recite:'背课文',listen:'听课文'}
        for(const [key,t] of tasks){
          const x=store()[t.brief81],attempts=trials.get(key)
          if(t.shared81!==true||!t.date||t.date>today||x?.type!=='brief81'||x.deleted||x.id!==t.brief81||
             !Object.hasOwn(defaults,x.kind)||!Array.isArray(x.items)||!x.items.length)continue
          if(t.date<today&&t.status===2&&![...(attempts?.values()||[])].some(items=>[...items.values()].some(z=>localDate(z.time)===today)))continue
          const words=x.kind==='words',target=defaults[x.kind],total=x.items.length,unit=words?'词':'段'
          let passed=0,first,redo,errors=0
          for(let index=0;index<total;index++){
            const seen=attempts?.get(index)
            const evidence=words?[...(seen?.values()||[])].filter(z=>['在线听写','纸笔听写','跟读纠音'].includes(z.mode)&&z.score!=null)
              :seen?.has(target)?[seen.get(target)]:[]
            const missed=evidence.find(z=>z.score!=null&&z.score<100)
            if(missed){errors++;redo??={index,mode:missed.mode}}
            else if(evidence.length&&t.checked81?.includes(index)&&(x.kind==='listen'||evidence.some(z=>z.score===100)))passed++
            else first??={index,mode:target}
          }
          const aim=redo||first
          const title=words&&x.items.some(v=>t.title.toLowerCase().includes(v.toLowerCase()))?
            '英语 · 单词练习'+(t.day81>1?' · 第'+t.day81+'天复习':''):t.title
          output.push({key,date:t.date,title,total,passed,unit,errors,aim,done:passed===total})
        }
        return output.sort((a,b)=>a.date.localeCompare(b.date))
      }
      const aim86=l=>l.done?'已过关':(l.errors?'再练':'练习')+'第 '+(l.aim.index+1)+' '+l.unit+' · '+l.aim.mode
      function enter86(level){
        if(!level?.aim||!live()||saving81)return
        job81(level.key,level.aim.index,level.aim.mode,true)
      }
      function path86(){
        const tasks=persisting()?taskRows81().sort((a,b)=>a[1].date.localeCompare(b[1].date)):[]
        const need=new Map()
        for(const [key,t] of tasks){
          const x=store()[t.brief81]
          if(t.date<=today81()&&t.status!==2&&x?.type==='brief81'&&x.id===t.brief81&&!x.deleted&&
             ['recite','oral','listen','words'].includes(x.kind)&&Array.isArray(x.items)&&!x.items.length&&!need.has(x.id))need.set(x.id,{key,t})
        }
        const list=levels86(tasks),passed=list.filter(l=>l.done).length,next=list.find(l=>!l.done)
        const count=list.length
        const lead=next?'第 '+(list.indexOf(next)+1)+' 关 · '+aim86(next):'今天的练习都过关了'
        panel81('今日闯关',count?`<div class="track86">
          <div class="bar73"><h2>已过 ${passed} / ${count} 关</h2><progress aria-label="今日闯关进度" value="${passed}" max="${count}"></progress></div>
          <div class="bar73"><b>${lead}</b>${group81(next?(next.errors?'再练错项':next.passed?'继续闯关':'开始闯关'):'查看练习记录','play86','green')}</div>
          <small>听课文要听完每段，朗读、背诵和单词要逐项核对。做错的可以再练，过关不另发星。</small>
          <ol id="steps86" aria-label="今天的关卡"></ol></div>`:`<h2>还没有可以闯的关</h2>
          <p>${!persisting()?'仅本次学习时可以自选练习。保存学习记录后才能使用作业闯关。':'这里显示今天和待补做的听读背、单词练习。复习到期后才会出现。'}</p>
          <div class="bar73">${parent81()?group81('导入群作业','add86','green'):''}${group81('自选单词','vocab86')+group81('选择课文','text86')}</div>`)
        if(need.size){
          const extra=document.createElement('section')
          const label=[...need.values()].some(({t})=>store()[t.brief81]?.kind==='words')?'待补材料':'待补原文'
          extra.innerHTML='<h2>'+label+' · '+need.size+' 项</h2><small>拍照、粘贴或口述原文，核对后这项作业和之后的复习都能用。</small>'
          for(const {key,t} of need.values()){
            const row=document.createElement('div');row.className='pair81'
            row.innerHTML='<div><b>'+safe81(t.title)+'</b></div>'
            row.append(button(store()[t.brief81].kind==='words'?'补充词表':'补充原文',()=>source81(store()[t.brief81],key,true)))
            extra.append(row)
          }
          find('.tell81').before(extra)
        }
        if(!count){
          if(find('#add86'))find('#add86').onclick=()=>inbox81([],path86)
          find('#vocab86').onclick=()=>wordSetup81()
          find('#text86').onclick=()=>home()
          return
        }
        find('#play86').onclick=()=>{
          if(next)return enter86(next)
          desk81()
          const head=find('#history81').previousElementSibling
          head.tabIndex=-1;head.focus({preventScroll:true});head.scrollIntoView({block:'center'})
        }
        list.forEach((l,i)=>{
          const li=document.createElement('li')
          li.className='pair81'
          if(l===next)li.setAttribute('aria-current','step')
          li.innerHTML=`<div><b>第 ${i+1} 关　${safe81(l.title)}</b><small>${safe81(l.date)} · 通过 ${l.passed} / ${l.total} ${l.unit}${l.done?'':' · '+aim86(l)}</small></div>`
          if(!l.done)li.append(button('进入第 '+(i+1)+' 关',()=>enter86(l)))
          else li.append(Object.assign(document.createElement('b'),{textContent:'已过关'}))
          find('#steps86').append(li)
        })
      }
      function guide86(key,index,mode,answered=false){
        const el=find('#guide86')
        if(!el||!live())return
        const list=levels86(),l=list.find(v=>v.key===key)
        el.replaceChildren()
        if(!l){el.append(button('查看今日闯关',path86));return}
        const next=l.done?list.find(v=>!v.done):l
        const here=!l.done&&l.aim.index===index&&l.aim.mode===mode
        const info='第 '+(list.indexOf(l)+1)+' 关 · '+(l.done?'已过关':'通过 '+l.passed+' / '+l.total+' '+l.unit)
        el.append(Object.assign(document.createElement('b'),{textContent:info}))
        if(l.done||answered||!here){
          const task=visibleTasks73()[key],lap=recorded95(task,index)
          const again=lap>0&&lap<quota95(task)?'继续第 '+(lap+1)+' 遍':'重新练习'
          const caption=!next?'查看通关结果':l.done?'进入第 '+(list.indexOf(next)+1)+' 关':here?again:aim86(l)
          el.append(button(caption,()=>{
            if(saving81||!el.isConnected||dirty81&&!confirm('这次还没有核对，切换会清除输入。继续吗？'))return
            if(!next)return path86()
            enter86(next)
          },'green'))
        }
      }
      function desk81(){
        const tasks=taskRows81().sort((a,b)=>a[1].date.localeCompare(b[1].date))
        const due=tasks.filter(([,x])=>x.status!==2&&x.date<=today81())
        const later=tasks.filter(([,x])=>x.status!==2&&x.date>today81())
        const done=tasks.filter(([,x])=>x.status===2)
        const rows=all81()
        const latest=new Map()
        for(const z of rows){
          const key=JSON.stringify([z.shared81?'assigned':'personal',z.trace])
          if(!latest.has(key))latest.set(key,z)
        }
        // A paper-only retry belongs to the whole text. Once the text is supplied,
        // the individual paragraph checks replace it, while the original log stays visible.
        const pending91=new Map()
        const weak=[...latest.values()].filter(z=>{
          if(z.score==null||z.score>=100)return false
          if(z.job&&['分段背诵','朗读练习'].includes(z.mode)){
            const x=store()[visibleTasks73()[z.job]?.brief81]
            if(!x?.items?.length||x.deleted||types81[x.kind]!==z.mode)return true
            const mode=x.kind==='oral'?'读课文':'背课文'
            const index=x.items.findIndex((_,i)=>{
              const entry=latest.get(JSON.stringify(['assigned',trace91(x,i,mode)]))
              return !entry||entry.time<z.time||entry.score==null
            })
            if(index<0)return false
            pending91.set(z,{index,mode})
          }
          return true
        })
        const jobs=ls=>ls.map(([k,t])=>`<div class="pair81"><div><b>${safe81(t.title)}</b><small>${safe81(t.date)} · ${t.status===2?'已完成':t.status?'进行中':'待完成'}${t.date<today81()&&t.status!==2?' · 待补做':''}${quota95(t)>1?progress95(t,store()[t.brief81]):''}</small></div><button data-job81="${safe81(k)}">${t.status===2?'查看练习':'进入学习'}</button></div>`).join('')
        panel81('陪练与复习',`<div class="bar73">${parent81()?group81('导入群作业','inbox81','green'):''}${group81('课文听读背','text81')+group81('单词陪练','words81')+group81('今日闯关','levels86')+group81('更新进度','refresh81')}</div>
          <h2>今天要练 · ${due.length} 项</h2>${jobs(due)||'<p>今天没有待完成的安排。可以自选课文或单词开始练习。</p>'}
          <details><summary>后续安排 · ${later.length} 项</summary>${jobs(later)}</details>
          <details><summary>已完成 · ${done.length} 项</summary>${jobs(done)}</details>
          <h2>薄弱项 · ${weak.length} 项</h2><small>布置的作业和自选练习分开统计，各看最近一次核对。听示范不计分。跟读按转写核对，纸笔练习由本人核对。</small>
          <div id="weak81"></div><h2>练习记录</h2><div id="history81"></div>`,()=>home(),'返回材料库')
        if(find('#inbox81'))find('#inbox81').onclick=()=>inbox81()
        find('#text81').onclick=()=>home()
        find('#levels86').onclick=()=>path86()
        find('#words81').onclick=()=>wordSetup81()
        find('#refresh81').onclick=async e=>{
          const el=e.currentTarget;el.disabled=true
          try{
            const fresh=(await api('state?section=progress'))?.progress
            if(!live()||!el.isConnected||!persisting())return
            if(!fresh||typeof fresh!=='object')throw Error()
            for(const key of [storage,ids11.todo23]){
              const pick=row=>key===storage?['brief81','result81'].includes(row?.type):row?.shared81
              const before=prev[key]||{},now=remember[key]||{}
              const keys=new Set([...Object.keys(before),...Object.keys(fresh[key]||{})])
              for(const k of keys){
                const val=fresh[key]?.[k]
                if(!pick(before[k])&&!pick(val))continue
                if(JSON.stringify(before[k])!==JSON.stringify(now[k]))continue
                if(!val){delete before[k];delete now[k]}
                else{before[k]=structuredClone(val);now[k]=val}
              }
              prev[key]=before;remember[key]=now
            }
            desk81();message81('已更新作业和练习记录。')
          }catch{if(el.isConnected)message81('暂时无法更新，请检查本机服务再重试。')}
          finally{el.disabled=false}
        }
        if(!persisting())message81('当前为临时练习，刷新后清除。')
        find('#refresh81').hidden=!persisting()
        for(const b of root.querySelectorAll('[data-job81]'))b.onclick=()=>job81(b.dataset.job81)
        function report(target,table,empty){
          const h=find(target)
          if(!table.length){h.textContent=empty;return}
          let offset=0
          const more=button('查看更多',renderNext)
          function renderNext(){
            more.remove()
            const page=table.slice(offset,offset+60)
            for(const x of page)renderRow(x)
            offset+=page.length
            if(offset<table.length){
              more.textContent='再看 '+Math.min(table.length-offset,60)+' 项'
              h.append(more)
            }
          }
          renderNext()
          function renderRow(x){
            const item=document.createElement('div');item.className='pair81'
            item.innerHTML=`<div><b>${safe81(x.label)}</b><small>${stamp(x.time)} · ${x.role==='student'?'学生':x.shared81?'家庭陪练':'自选练习'} · ${safe81(x.mode)} · ${x.score==null?'已完成':x.score===100?'通过':'待练 '+x.score+'%'}${x.missed?' · '+safe81(x.missed):''}</small></div>`
            if(x.job&&visibleTasks73()[x.job]?.shared81&&!visibleTasks73()[x.job].archived)item.append(button('再练',()=>job81(x.job,pending91.get(x)?.index??x.index,pending91.get(x)?.mode||x.mode)))
            else if(!x.shared81&&x.source&&store()[x.source]?.text&&store()[x.source].role===role()&&!store()[x.source].deleted)item.append(button('再练',()=>{
              const row=store()[x.source],text=parts(row)[x.index]
              if(!text)return message81('原段落已变更，请回材料库重新选择。')
              train81({...row,source:row.id,indices:[x.index],items:[text]},0,x.mode)
            }))
            else if(!x.shared81&&x.word)item.append(button('再练',()=>train81({kind:'words',title:'单词复练',subject:'英语',items:[x.word]},0,x.mode)))
            h.append(item)
          }
        }
        const counts=new Map()
        for(const z of weak){
          const sub=z.subject||'其他'
          counts.set(sub,(counts.get(sub)||0)+1)
        }
        if(counts.size>1){
          const label=document.createElement('label'),select=document.createElement('select')
          label.className='bar73'
          label.append('查看薄弱项',select)
          select.add(new Option('全部学科（'+weak.length+'）',''))
          for(const [sub,n] of counts)select.add(new Option(sub+'（'+n+'）',sub))
          select.onchange=()=>{
            find('#weak81').replaceChildren()
            report('#weak81',weak.filter(z=>!select.value||(z.subject||'其他')===select.value),'暂时没有需要重练的项目。')
          }
          find('#weak81').before(label)
        }
        report('#weak81',weak,'暂时没有需要重练的项目。')
        report('#history81',rows,'完成练习后，这里会分别记录听、读、背和听写结果。')
      }
      // Read selected, pasted and dropped pages in order. Forget the queue on exit.
      function intake91(files,{appendText,addFile,setDirty,onReading}){
        let processing=false
        const queue89=[],errors89=[]
        stop81=()=>{queue89.length=0;root.oninput=null;root.ondrop=root.ondragover=root.onpaste=null}
        const raw=find('#raw81')
        function caption89(data,input){
          const text=data.getData('text/plain')||''
          if(!input.length)return text
          // A file drop may include its absolute path, URI or name as a plain-text fallback.
          const names=new Set(input.map(file=>file.name))
          return text.split(/\r\n?|\n/).filter(line=>{
            const v=line.trim().replace(/^["']|["']$/g,'')
            return !names.has(v)&&!(/^(?:file:|[a-z]:[\\/]|\\\\|\/|\[(?:图片|文件|动画表情)\]$)/i.test(v))
          }).join('\n')
        }
        async function accept(input,caption=''){
          if(!live()||!files.isConnected)return
          if(busy)return message81('正在保存，完成后请重新导入。')
          if(!processing)errors89.length=0
          const alert89=msg=>{if(processing&&!errors89.includes(msg))errors89.push(msg);message81(msg)}
          if(input.length+queue89.length+(processing?1:0)>12)return alert89('一次最多选 12 个文件。请等读取结束后再分批导入。')
          if(caption){const msg=appendText(caption);if(msg)return alert89(msg)}
          if(!input.length)return
          setDirty()
          queue89.push(...input)
          if(processing)return message81('正在读取，另有 '+queue89.length+' 个文件排队。')
          processing=true;onReading(true)
          while(queue89.length){
            if(!live()||!files.isConnected)return
            const f=queue89.shift()
            message81('正在本机读取 '+f.name+(queue89.length?'，还剩 '+queue89.length+' 个文件。':''))
            try{
              await addFile(f)
            }catch(e){errors89.push(f.name+'　'+e.message)}
          }
          if(!live()||!files.isConnected)return
          processing=false;onReading(false)
          message81(errors89.join(' / ')||'已读取，请核对内容。')
        }
        files.onchange=()=>{const input=[...files.files];files.value='';accept(input)}
        function ingest89(e){
          const data=e.clipboardData||e.dataTransfer
          if(!data)return
          const input=[...data.files]
          if(e.type==='paste'){
            if(e.defaultPrevented||!live()||!files.isConnected||document.querySelector('dialog[open]'))return
            if(!input.length){
              if(!raw||!parent81()||!raw.getClientRects().length||raw.disabled||raw.readOnly)return
              const here=e.target===raw
              if(!here&&e.target.closest?.('input,textarea,select,[contenteditable],[role=textbox],[data-no-voice]'))return
              const text=data.getData('text/plain').replace(/\r\n?/g,'\n')
              if(!text.trim())return
              const end=raw.value.length,from=here?raw.selectionStart:end,to=here?raw.selectionEnd:end
              // Ordinary edits and selection replacement retain the native paste and undo behavior.
              const heading=/^(?:各位家长|同学们|请同学|今天|本周|今日|周末|道德与法治|政治|生物学)/.test(text.trimStart())||
                subjects81.some(name=>text.trimStart().startsWith(name))
              const separate=from===end&&raw.value.trim()&&!raw.value.endsWith('\n')&&!text.startsWith('\n')&&(!here||heading)
              const value=separate?'\n'+text:text
              if(busy||end-(to-from)+value.length>raw.maxLength){
                e.preventDefault()
                return message81(busy?'正在保存，完成后请重新导入。':'群消息超过 30000 字，本次内容未加入，请分批导入。')
              }
              if(here&&!separate)return
              e.preventDefault()
              if(!here)raw.focus()
              // Break the browser's typing group so Undo removes just the latest teacher message.
              if(end)raw.setSelectionRange(0,0)
              raw.setSelectionRange(end,end)
              const before=raw.value
              if(!document.execCommand?.('insertText',false,value)&&raw.value===before){
                raw.setRangeText(value,from,to,'end')
                raw.dispatchEvent(new Event('input',{bubbles:true}))
              }
              return
            }
          }
          e.preventDefault()
          accept(input,caption89(data,input))
        }
        root.onpaste=ingest89
        root.ondragover=e=>{e.preventDefault();if(e.dataTransfer)e.dataTransfer.dropEffect='copy'}
        root.ondrop=ingest89
      }
      function inbox81(initial=[],back=desk81){
        if(!parent81())return desk81()
        panel81('导入群作业',`<p>可口述多科作业，连续粘贴各科微信消息或拖入图片。核对后再布置。</p>
          <div class="bar73"><label>默认学科 <select id="subject81">${options81(Object.fromEntries(subjects81.map(v=>[v,v])),'其他')}</select></label>
          <label>开始日期 <input type="date" id="date81" value="${today81()}"></label></div>
          <textarea id="raw81" rows="5" maxlength="30000" aria-label="老师的群消息" placeholder="例如　生物周末作业，完成同步 P113–117，背诵《细菌》《真菌》。"></textarea>
          <div class="bar73">${group81('说作业','sayJob81')+group81('生成待办和备课','parse81','green')+group81('选图片或文件','fileBtn81')+group81('手动加一项','plus81')}</div>
          <input type="file" id="upload81" accept="image/*,.txt,.md,.pdf,.docx,.json" hidden multiple>
          <small>可连续粘贴或拖入群消息和附件，每批最多 12 个文件。支持图片、PDF、Word 和作业清单，在本机识别，核对后只保存所选文字。小管家打卡仍需在原平台提交。</small>
          <div id="clips81"></div><h2 id="count81"></h2><div id="rows81"></div>
          <div class="bar73" id="confirmBar81"><button id="commit81" class="green">确认布置</button><span role="status" id="feedback81"></span></div>`,back)
        const raw=find('#raw81'),list=find('#rows81'),commit=find('#commit81'),files=find('#upload81'),feedback=find('#feedback81')
        const cards=[],clips=new Map()
        let nextTarget90=0
        const refreshTargets90=()=>{for(const refresh of clips.values())refresh()}
        let lastMessage=null,previousKeys=new Set()
        const messageKey=()=>JSON.stringify([raw.value.trim(),find('#subject81').value])
        const parsedKey=x=>JSON.stringify([x.subject,x.kind,x.title,x.note,x.content])
        const unsetMessage=()=>lastMessage!==null&&messageKey()!==lastMessage
        let processing=false
        const setDirty=()=>{dirty81=true;feedback.textContent=''}
        root.oninput=setDirty
        const date=find('#date81')
        const update=()=>{
          const chosen=cards.filter(x=>x.select.checked&&!x.select.disabled),n=chosen.reduce((v,x)=>v+(x.review.checked?5:1),0)
          find('#count81').textContent=cards.length?'核对作业 · 已选 '+chosen.length+' 项':''
          commit.textContent='确认加入 '+n+' 条待办'
          commit.disabled=!n||processing
          refreshTargets90()
          find('#confirmBar81').hidden=!cards.length
          for(const c of cards){
            c.defer.parentElement.hidden=c.kind.value!=='words'||!!c.content.value.trim()
            if(c.defer.parentElement.hidden)c.defer.checked=false
            c.hint.textContent=c.review.checked&&date.value?'第 1、2、4、7、15 天　'+days81.map(n=>when81(date.value,n).slice(5)).join(' / '):''
            const rounds=requested95(c.kind.value,c.title.value)
            if(rounds>1)c.hint.textContent+=(c.hint.textContent?'。':'')+'首日每段练 '+rounds+' 遍'+(c.review.checked?'，之后每次复习练 1 遍。':'。')+'可在标题中修改遍数。'
            c.guide.textContent=teaching81({subject:c.subject.value,title:c.title.value,kind:c.kind.value,prep:c.title.value===c.original&&c.kind.value===c.mode&&c.subject.value===c.startSubject?c.prep:''})
          }
        }
        function add(x){
          const node=document.createElement('section')
          node.className='row81'
          node.innerHTML=`<div class="bar73"><label><input type="checkbox" class="chosen81" ${x.selected?'checked':''}> 布置</label>
            <select aria-label="学科">${options81(Object.fromEntries(subjects81.map(v=>[v,v])),x.subject)}</select>
            <select aria-label="练习方式">${options81(types81,x.kind)}</select>
            <button type="button" class="remove81">移除</button></div>
            <input type="text" maxlength="95" aria-label="作业内容" placeholder="作业内容" value="${safe81(x.title)}">
            <p class="prep81"></p>
            <textarea rows="2" aria-label="材料原文" placeholder="可拖入图片或文档，也可粘贴课文、重点句或单词。纸质作业可留空。"></textarea>
            <label class="defer91" hidden><input type="checkbox"> 暂无词表，先布置再补充</label>
            <input aria-label="老师提醒" maxlength="380" placeholder="老师提醒，如下节课抽背" value="${safe81(x.note)}">
            <label><input type="checkbox" class="cycle81" ${x.review?'checked':''}> 安排 5 次练习（含首次）</label><small class="dates81"></small>`
          const [subject,kind]=node.querySelectorAll('select')
          const c={node,subject,kind,title:node.querySelector('[aria-label=作业内容]'),note:node.querySelector('[aria-label=老师提醒]'),content:node.querySelector('textarea'),select:node.querySelector('.chosen81'),review:node.querySelector('.cycle81'),hint:node.querySelector('.dates81'),guide:node.querySelector('.prep81')}
          c.prep=x.prep||'';c.original=x.title;c.mode=x.kind;c.startSubject=x.subject
          c.defer=node.querySelector('.defer91 input')
          c.content.value=x.content||''
          c.wordsChanged=wordTools90(c.content,()=>kind.value)
          if(enabled()){
            const say=button('口述材料',say81(c.content,()=>subject.value,()=>kind.value==='words'?'terms':'reference'))
            node.querySelector('.remove81').before(say)
          }
          c.select.disabled=x.kind==='note'
          if(x.kind==='note')c.review.checked=false
          node.oninput=()=>{c.edited=true;update()}
          node.querySelector('.remove81').onclick=()=>{cards.splice(cards.indexOf(c),1);node.remove();update()}
          kind.onchange=()=>{c.wordsChanged();c.select.disabled=kind.value==='note';c.select.checked=!c.select.disabled;c.review.checked=['recite','oral','words'].includes(kind.value);update()}
          if(!x.selected){
            let notes=find('#notes81')
            if(!notes){notes=document.createElement('details');notes.id='notes81';notes.innerHTML='<summary>通知和可选事项 · 默认不布置</summary>';list.after(notes)}
            notes.append(node)
          }else list.append(node)
          c.key90=String(++nextTarget90);cards.push(c);setDirty();update();return c
        }
        function addRows(xs,parsed=false){
          let n=0
          for(const x of [...xs].sort((a,b)=>Number(b.selected)-Number(a.selected))){
            if(cards.some(c=>c.title.value===x.title&&c.subject.value===x.subject&&x.title))continue
            if(parsed&&previousKeys.has(parsedKey(x)))continue
            const c=add(x)
            if(parsed)c.rawKey=parsedKey(x)
            n++
          }
          return n
        }
        function reveal(){
          find('#count81').scrollIntoView({block:'nearest'})
          if(list.firstChild)find('#count81').scrollIntoView({block:'start'})
        }
        function parse(){
          if(!raw.value.trim())return message81('请先粘贴群消息，或选择图片。')
          const rows=parse81(raw.value,find('#subject81').value)
          if(!rows.length||rows.length>70)return message81('请核对老师通知，一次整理 1 至 70 项。')
          const keys=new Set(rows.map(parsedKey))
          let kept=0
          for(const c of [...cards]){
            if(!c.rawKey||keys.has(c.rawKey))continue
            if(c.edited){c.rawKey=null;kept++;continue}
            cards.splice(cards.indexOf(c),1)
            c.node.remove()
          }
          const notes=find('#notes81')
          if(notes&&!notes.querySelector('.row81'))notes.remove()
          const n=addRows(rows,true)
          // A corrected sentence keeps its place. Leave manually edited or imported lists in their chosen order.
          if(lastMessage!==null&&cards.every(c=>c.rawKey&&!c.edited)){
            const order=new Map([...keys].map((k,i)=>[k,i]))
            cards.sort((a,b)=>order.get(a.rawKey)-order.get(b.rawKey))
            for(const c of cards)c.node.parentNode.append(c.node)
          }
          lastMessage=messageKey()
          previousKeys=keys
          update()
          if(kept)feedback.textContent='另保留了 '+kept+' 项手改内容，请核对后再布置。'
          message81(n?'已生成 '+n+' 项，通知和选做内容默认不勾选。':cards.length?'没有新增作业，已保留你的调整。':'没有新增作业。已移除的内容可用「手动加一项」补回。')
          proof.refresh()
          if(!proof.hints.hidden)proof.hints.scrollIntoView({block:'nearest'})
          else reveal()
        }
        date.onchange=update
        find('#subject81').addEventListener('change',refreshTargets90)
        const proof=homeworkHints93(raw,()=>live()&&parent81()&&!busy&&!processing,()=>{
          if(lastMessage!==null)parse()
        })
        raw.addEventListener('input',refreshTargets90)
        find('#parse81').onclick=parse
        const speak=find('#sayJob81')
        find('#back73').before(speak)
        speak.hidden=!enabled()
        find('#sayJob81').onclick=say81(raw,'其他','homework')
        raw.dataset.voice81='homework'
        find('#plus81').onclick=()=>add(line81(find('#subject81').value,'','work')).title.focus()
        find('#fileBtn81').onclick=()=>files.click()
        // Use a section number or passage title only when it identifies one assignment.
        const section90=t=>t.normalize('NFKC').match(/\d+(?:\.\d+)+/)?.[0]
        function titleMatch90(target,source){
          const normalize=t=>clean(t.normalize('NFKC')).toLowerCase().replace(/[\s《》“”]/g,'')
          const title=normalize(target),header=normalize(source)
          const number=section90(header)
          if(number&&section90(title))return number===section90(title)
          const work=title.replace(/^(?:请)?(?:复习|熟读|朗读|背诵|听写|跟读|订正|完成|材料|课文)+/,'')
          const topic=work.replace(/^(?:第)?[一二三四五六七八九十百零〇两\d]+[章节、.．]*/,'')
          return work.length>1&&header.includes(work)||topic.length>1&&header.endsWith(topic)
        }
        function clip(text,name){
          const data=imageText81(text)
          const el=document.createElement('details')
          el.open=true
          el.innerHTML=`<summary>${safe81(name)} · ${types81[data.kind]} · 核对识别结果</summary><textarea aria-label="识别文字" rows="4"></textarea>
            <label class="target90">关联作业<select aria-label="关联作业"></select></label>
            <small class="feedback90" role="status"></small><div class="bar73"></div>`
          const field=el.querySelector('textarea'),bar=el.querySelector('div'),target=el.querySelector('select'),hint=el.querySelector('small')
          const remove=()=>{clips.delete(el);el.remove();setDirty()}
          field.value=data.text
          let selected='',signature='',candidates=[],sub,choice
          const header=()=>/^\d+\.\d+/.test(text.trim())?text.trim().split('\n')[0]:field.value.trim().split('\n')[0]
          const refresh=()=>{
            const guessed=classify81(field.value.split('\n')[0])
            sub=guessed!=='其他'?guessed:data.subject!=='其他'?data.subject:find('#subject81').value
            // Answer sheets belong in the correction view, where answers stay hidden initially.
            candidates=cards.filter(c=>data.kind==='check'?c.kind.value==='check':['oral','listen','recite','words'].includes(c.kind.value))
            const related=candidates.filter(c=>c.subject.value===sub||c.subject.value==='其他'||sub==='其他')
            const possible=related.filter(c=>c.kind.value===data.kind)
            const matched=(possible.length?possible:related).filter(c=>titleMatch90(c.title.value,header()))
            const number=section90(header()),other=possible.length===1&&section90(possible[0].title.value)
            const conflict=number&&other&&number!==other
            choice=conflict?null:matched.length===1?matched[0]:possible.length===1?possible[0]:possible.length?null:'new'
            const title=c=>c.subject.value+' · '+(c.title.value.trim()||'未填标题')
            const labels=candidates.map(c=>[c.key90,title(c)])
            const waiting=!cards.length&&!!raw.value.trim()
            const automatic=waiting?'按群消息匹配作业':choice==='new'?'单独新增一项':choice?'匹配到 '+title(choice):conflict?'小节号不同，请选择':'有多项作业，请选择'
            const sig=JSON.stringify([automatic,labels])
            if(sig===signature)return
            signature=sig
            if(selected&&selected!=='new'&&!candidates.some(c=>c.key90===selected))selected='missing'
            target.replaceChildren(new Option(automatic,''))
            if(selected==='missing')target.add(new Option('原作业已变更，请重新选择','missing'))
            for(const [key,label] of labels)target.add(new Option(label,key))
            if(waiting||choice!=='new'||selected==='new')target.add(new Option('单独新增一项','new'))
            target.value=selected
          }
          target.onchange=()=>{selected=target.value;hint.textContent=''}
          field.oninput=()=>{hint.textContent='';refresh()}
          function use(){
            const entry=field.value.trim()
            if(!entry){hint.textContent='请先填写或核对识别文字。';field.focus();return}
            if(entry.length>25000){hint.textContent='每项材料最多 25000 字，请分段加入。';return}
            if(!cards.length&&raw.value.trim())parse()
            refresh()
            let c=selected==='new'?'new':selected?candidates.find(c=>c.key90===selected):choice
            if(!c){
              hint.textContent='请选择要补充的作业，也可以单独新增一项。'
              target.focus();return
            }
            const normalized=t=>t.normalize('NFKC').replace(/\r\n?/g,'\n').trim()
            const duplicate=card=>('\n\n'+normalized(card.content.value)+'\n\n').includes('\n\n'+normalized(entry)+'\n\n')
            if(c==='new'){
              if(candidates.some(card=>card.subject.value===sub&&card.kind.value===data.kind&&duplicate(card))){
                hint.textContent='这份材料已经加入，请核对后移除重复附件。';return
              }
              const title=(data.kind==='check'?'用红笔订正同步练习':clean(header()).slice(0,65))||'复习材料'
              const item=line81(sub,title,data.kind)
              if(item.kind==='oral'&&raw.value.trim()&&!/朗读|跟读|熟读/.test(raw.value))item.selected=false
              c=add(item)
            }else if(duplicate(c)){
              hint.textContent='这项作业已有相同材料。可移除重复附件，或改选其他作业。';return
            }
            const next=[c.content.value,entry].filter(Boolean).join('\n\n')
            if(next.length>25000){hint.textContent='合并后超过 25000 字，请分段或单独新增一项。';return}
            c.edited=true
            c.content.value=next;c.wordsChanged()
            if(c.subject.value==='其他')c.subject.value=sub
            const fold=c.node.closest('details')
            if(fold)fold.open=true
            remove();update();c.content.focus()
          }
          bar.append(button('加入练习材料',use),button('作为群消息',()=>{if(!appendMessage89(field.value))return message81('群消息超过 30000 字，请分批导入。');remove();parse()}),button('查看原识别文字',()=>{field.value=text;field.oninput()}),button('移除',remove))
          find('#clips81').append(el);clips.set(el,refresh);refresh();setDirty()
        }
        function appendMessage89(text){
          text=String(text||'').replace(/\r\n?/g,'\n').trim()
          if(!text)return true
          const next=raw.value+(raw.value&&!raw.value.endsWith('\n')?'\n':'')+text
          if(next.length>raw.maxLength)return false
          raw.value=next
          raw.dispatchEvent(new Event('input',{bubbles:true}))
          return true
        }
        intake91(files,{
          setDirty,
          onReading:value=>{processing=value;update()},
          appendText:text=>appendMessage89(text)?'':'群消息超过 30000 字，本次内容未加入，请分批导入。',
          async addFile(f){
            if(/\.json$/i.test(f.name)){
              if(f.size>1000000)throw Error('作业清单超过 1 MB。')
              const pack=JSON.parse(await f.text())
              if(!files.isConnected||!live())return
              if(pack.format!=='family-homework-1'||!Array.isArray(pack.rows)||pack.rows.length>70)throw Error('请选择家有同桌作业清单。')
              addRows(pack.rows.map(x=>{
                if(!subjects81.includes(x.subject)||!Object.hasOwn(types81,x.kind)||typeof x.title!=='string')throw Error('作业清单格式有误。')
                return {...line81(x.subject,x.title,x.kind,String(x.content||''),String(x.note||'')),prep:String(x.prep||'').slice(0,320),review:x.review===true,selected:x.selected!==false&&x.kind!=='note'}
              }))
            }else{
              const file=await readLearningFile(f,request=new AbortController())
              if(!live()||!files.isConnected)return
              clip(file.text,f.name)
            }
          }
        })
        commit.onclick=async()=>{
          if(!parent81()||!live()||processing||busy)return
          if(unsetMessage()||(lastMessage===null&&raw.value.trim())){
            if(!raw.value.trim()){
              if(!confirm('群消息已清空，仍按下方清单布置？'))return
            }else{
              parse()
              if(!unsetMessage()&&lastMessage!==null)feedback.textContent='群消息有更新，请核对清单后再确认。'
              else{feedback.textContent='群消息还未整理，请核对内容或分批导入。';raw.focus()}
              return
            }
          }
          if(!date.value||!/^\d{4}-\d\d-\d\d$/.test(date.value))return feedback.textContent='请确认开始日期。'
          if(clips.size)return feedback.textContent='还有图片待核对。请先加入材料或移除。'
          const batch=[],seen=new Set()
          for(const c of cards.filter(c=>c.select.checked)){
            const x=line81(c.subject.value,clean(c.title.value),c.kind.value,c.content.value.trim(),clean(c.note.value))
            x.review=c.review.checked
            if(x.title===c.original&&x.kind===c.mode&&x.subject===c.startSubject&&c.prep)x.prep=c.prep
            if(!x.title||x.content.length>25000){c.title.focus();return feedback.textContent='请补齐标题，每项材料最多 25000 字。'}
            if(x.kind==='words'&&readTerms90(x.content).some(t=>t.length>100)){c.content.focus();return feedback.textContent='每个单词或短语最多 100 个字符，请分行。'}
            if(x.kind==='words'&&!wordLines81(x.content).length&&(!c.defer.checked||x.content)){
              c.content.focus();return feedback.textContent='请填写英文单词，每行一项。还没有词表时，可勾选「暂无词表，先布置再补充」。'
            }
            const key=x.subject+'|'+x.title
            if(seen.has(key)){c.title.focus();return feedback.textContent='清单内有重复的作业，请核对。'}
            seen.add(key);batch.push(x)
          }
          if(!batch.length)return
          busy=true;commit.disabled=true;feedback.textContent='正在保存…'
          try{
            const n=await assign81(batch,date.value)
            if(!live()||!commit.isConnected)return
            dirty81=false;desk81();message81(n?'已加入 '+n+' 条待办。重复项已跳过。':'相同日期已有这些作业，没有重复添加。')
          }catch(e){if(commit.isConnected)feedback.textContent=e.status===409?'另一窗口已修改，请核对后重试。':e.message||'未能保存，内容已保留。'}
          finally{busy=false;commit.disabled=false}
        }
        addRows(initial);update()
        if(!initial.length&&matchMedia('(min-height:660px) and (pointer:fine)').matches)raw.focus({preventScroll:true})
        raw.addEventListener('preview82',()=>{if(live()&&raw.isConnected)parse()})
      }
      const readTerms90=t=>[...new Set(t.split(/[\n,，、;；]+/).map(s=>s.trim().replace(/^\d+[.、)]\s*/,'').split(/[\t\u3400-\u9fff]/)[0].trim()).filter(s=>/[a-z]/i.test(s)))]
      const wordLines81=t=>readTerms90(t).filter(s=>s.length<=100)
      const lines81=x=>x.kind==='words'?wordLines81(x.content):x.content.trim().split(/\n+/).flatMap(t=>t.trim().length>480?parts({text:t}):[t.trim()]).filter(Boolean)
      async function assign81(batch,date){
        if(!parent81())throw Error('请在家长模式下布置。')
        const change={},todos={}
        for(const x of batch){
          if(x.kind==='note')continue
          const key=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify([x.title,x.subject,date,x.kind]))))).map(b=>b.toString(16).padStart(2,'0')).join('').slice(0,32)
          const id='brief81-'+key
          const items=['words','recite','oral','listen'].includes(x.kind)?lines81(x):[]
          if(items.length>300)throw Error('每项最多 300 段或单词，请分批安排。')
          const old=store()[id]
          if(old&&(old.content!==x.content||old.note!==x.note))throw Error('同一天已有同名作业，材料或提醒不同。请修改标题再布置。')
          if(!old)change[id]={...x,items,id,type:'brief81',time:Date.now(),role:'parent'}
          const rounds=requested95(x.kind,x.title)
          for(const n of x.review?days81:[1]){
            const k='study81-'+key+'-'+n,prior=get11('todo23')[k]
            if(prior)continue
            todos[k]={title:(x.subject+' · '+x.title+(n===1?'':' · 第'+n+'天复习')).slice(0,100),date:when81(date,n),time:'',status:0,role:'parent',practice73:'lesson81-'+k,shared81:true,brief81:id,day81:n,checked81:[],...(n===1&&rounds>1?{repeat95:rounds}:{})}
          }
        }
        const count=Object.keys(todos).length
        if(count)await write(owner,change,{[ids11.todo23]:todos})
        return count
      }
      function select81(row,n=0){
        if(row.role!==role()||row.deleted)return home()
        const items=parts(row)
        panel81('选择段落',`<h2>${safe81(row.title)}</h2><div class="bar73"><label><input type="checkbox" id="all81"> 全选</label><span id="sel81"></span></div>
          <div class="passages81">${items.map((t,i)=>`<label><input type="checkbox" value="${i}" ${n===i?'checked':''}><span><b>第 ${i+1} 段</b>　${safe81(t)}</span></label>`).join('')}</div>
          <div class="bar73">${group81('开始练习','start81','green')}${parent81()?group81('布置给孩子','assign81'):''}</div>`,()=>home(),'返回材料库')
        const checks=[...root.querySelectorAll('.passages81 input')]
        const chosen=()=>checks.filter(c=>c.checked).map(c=>+c.value)
        const update=()=>{
          const n=chosen().length;find('#sel81').textContent='已选 '+n+' / '+items.length+' 段'
          find('#all81').checked=n===items.length
          for(const c of root.querySelectorAll('#start81,#assign81'))c.disabled=!n
        }
        find('#all81').onchange=e=>{for(const c of checks)c.checked=e.target.checked;update()}
        for(const c of checks)c.onchange=update
        update()
        find('#start81').onclick=()=>train81({...row,source:row.id,indices:chosen(),items:chosen().map(i=>items[i])})
        if(find('#assign81'))find('#assign81').onclick=()=>inbox81([line81(row.subject,row.title+' · 第'+chosen().map(i=>i+1).join('、')+'段',row.kind,chosen().map(i=>items[i].replace(/\n/g,' ')).join('\n'))],()=>select81(row,n))
      }
      // Keep spaces by default. A run of individually spoken words can be split and undone before saving.
      function wordTools90(field,kind){
        const box=document.createElement('div'),count=document.createElement('small')
        box.className='bar73 terms90'
        let undo=null,changed
        const toggle=button('按空格分行',()=>{
          if(kind()!=='words')return
          if(undo!==null){field.value=undo;undo=null}
          else{
            undo=field.value
            field.value=readTerms90(field.value).flatMap(t=>t.split(/\s+/)).join('\n')
          }
          changed=new Event('input',{bubbles:true});field.dispatchEvent(changed)
        })
        box.append(count,toggle);field.after(box)
        const refresh=()=>{
          if(kind()!=='words'){box.hidden=true;undo=null;return}
          const terms=readTerms90(field.value),n=terms.length
          const split=terms.some(t=>/\s/.test(t))
          box.hidden=!field.value.trim()
          toggle.hidden=undo===null&&!split
          toggle.textContent=undo===null?'按空格分行':'撤销分行'
          count.textContent=terms.some(t=>t.length>100)?'每项最多 100 个字符，请分行。':!n?'请填写英文单词或短语。':n>300?'超过 300 项，请分批练习。':'共 '+n+' 项'+(split?' · 词组保留空格':'')
        }
        field.addEventListener('input',e=>{if(e!==changed)undo=null;refresh()})
        refresh()
        return ()=>{undo=null;refresh()}
      }
      function wordSetup81(initial=''){
        panel81('单词陪练',`<div class="bar73"><h2>选择要练的单词</h2><button id="sayTerms81">说出单词</button><button id="group81">选入本组词汇</button></div>
          <p>每行一个单词或短语。开始后可切换磨耳朵、跟读纠音、纸笔听写和在线听写。</p>
          <textarea id="terms81" rows="7" aria-label="单词或短语" placeholder="可拖入图片或文档，也可输入 seed、leaf、root"></textarea>
          <div class="bar73">${group81('开始练习','start81','green')}${parent81()?group81('布置给孩子','assign81'):''}</div>`)
        const field=find('#terms81'),group=find('#group81')
        find('#sayTerms81').hidden=!enabled()
        find('#sayTerms81').onclick=say81(field,'英语','terms')
        field.value=initial;field.lang='en';dirty81=!!initial;field.oninput=()=>dirty81=!!field.value.trim()
        const wordsChanged=wordTools90(field,()=>'words')
        if(typeof wordBank13==='undefined'||typeof sets13==='undefined')group.hidden=true
        else group.onclick=()=>{dirty81=true;field.value=(typeof batch13!=='undefined'&&batch13.length?batch13:sets13[0]).map(k=>wordBank13[k][0]).join('\n');wordsChanged();field.focus()}
        function go(assign){
          const items=readTerms90(field.value)
          if(items.some(t=>t.length>100))return message81('每个单词或短语最多 100 个字符，请分行。')
          if(!items.length||items.length>300)return message81('请填写 1 至 300 个单词或短语。')
          const row=line81('英语','单词听写 · '+items.slice(0,3).join(' / '),'words',items.join('\n'))
          if(assign)return inbox81([row],()=>wordSetup81(field.value))
          train81({...row,items})
        }
        find('#start81').onclick=()=>go(false)
        if(find('#assign81'))find('#assign81').onclick=()=>go(true)
      }
      function job81(key,which,mode='',level86=false){
        const task=visibleTasks73()[key],x=task&&store()[task.brief81]
        if(!persisting()||!task?.shared81||task.archived||task.practice73!=='lesson81-'+key||x?.type!=='brief81'||x.id!==task.brief81){desk81();message81('任务已变更，请更新进度。');return}
        const index=which??Math.max(0,x.items.findIndex((_,i)=>!task.checked81?.includes(i)))
        if(!mode&&quota95(task)>1)mode={listen:'听课文',oral:'读课文',recite:'背课文'}[x.kind]
        if(x.items.length)return train81({...x,job:key,level86},index,mode)
        panel81(task.title,`<h2>${safe81(types81[x.kind])}</h2><p>${safe81(x.note)}</p><p class="prep81">${safe81(teaching81(x))}</p>
          ${x.content?`<details><summary>${x.kind==='check'?'已独立完成，查看订正参考':'查看材料'}</summary><div class="line81">${safe81(x.content)}</div></details>`:''}
          ${x.kind==='send'?'<p>请在老师指定的平台上传音频。此处只记录完成情况。</p>':''}
          ${x.kind==='words'?'<p>补充词表后，就可以开始听写和跟读。以后的复习也会用这份词表。</p><button class="green" id="attach81">补充词表</button>':['recite','oral','listen'].includes(x.kind)?'<p>按老师指定的材料练习。可以拍照、口述或粘贴原文后再逐项核对。</p><button id="attach81">录入本节原文</button>':''}
          ${x.kind==='words'?'':`<div class="bar73">${group81(x.kind==='send'?'已在原平台提交':quota95(task)>1?'已自行练完 '+quota95(task)+' 遍':'已完成','ok81','green')+group81('还要再练','retry81')}</div>`}`)
        window.received97.attach(find('details')?.querySelector('.line81')||find('.prep81'),x.id)
        if(find('#attach81'))find('#attach81').onclick=()=>source81(x,key)
        if(x.kind==='words')return
        async function mark(ok){
          if(await record81({...x,job:key},0,types81[x.kind],ok?100:0,ok?'':'待复练',ok)){desk81();message81(ok?'完成情况已记录。':'已加入薄弱项，任务仍待完成。')}
        }
        find('#ok81').onclick=()=>mark(true)
        find('#retry81').onclick=()=>mark(false)
      }
      function source81(x,key,fromPath=false){
        const words=x.kind==='words'
        panel81(words?'补充词表':'补充纸质材料',`<h2>${safe81(x.title)}</h2>
          <p>${words?'单词或短语每行一项，词组中间保留空格。':'每段一行。'}核对后，这次作业和后续复习共用这份材料。</p>
          <label for="paper81">可粘贴或拖入图片，每批最多 12 个文件。</label>
          <input type="file" id="paper81" accept="image/*,.pdf,.txt,.md,.docx" multiple>
          <textarea id="body81" rows="7" aria-label="${words?'英语词表':'纸质材料原文'}" placeholder="${words?'例如 apple、cut down、as a result':'每段原文写一行。'}"></textarea>
          <small id="count91" role="status"></small>
          <div class="bar73">${group81(fromPath?'核对后返回闯关':'核对后开始练习','keep81','green')}</div>`,fromPath?path86:()=>job81(key),fromPath?'返回闯关':'返回作业')
        const input=find('#body81'),go=find('#keep81'),files=find('#paper81')
        if(words)wordTools90(input,()=>x.kind)
        if(enabled())go.before(button(words?'说出单词':'口述原文',say81(input,x.subject,words?'terms':'reference')))
        input.oninput=()=>{
          dirty81=true
          if(!go.disabled)message81('')
          if(!words)find('#count91').textContent=input.value.trim()?'共 '+lines81({...x,content:input.value}).length+' 段':''
        }
        function appendPage(text){
          const cleanPage=t=>t.replace(/\r\n?/g,'\n').trim()
          const page=cleanPage(text)
          if(!page)return '没有读到文字，请重新选择。'
          if(('\n'+cleanPage(input.value)+'\n').includes('\n'+page+'\n'))return '相同内容已在材料里，未重复加入。'
          const next=[input.value.trimEnd(),page].filter(Boolean).join('\n')
          if(next.length>25000)return '合并后超过 25000 字，本次内容未加入。'
          input.value=next
          input.dispatchEvent(new Event('input',{bubbles:true}))
          return ''
        }
        // Recognise the same numbered teaching sheet as the homework preview.
        // Always keep a readable copy of the unmerged page in this draft.
        function readPage(name,text){
          const raw=text.replace(/\r\n?/g,'\n').trim()
          const section=raw.match(/^(\d+\.\d+)\s*[\u3400-\u9fff]/)?.[1]
          const wanted=x.title.normalize('NFKC').match(/\d+\.\d+/)?.[0]
          const points=raw.match(/^\s*\d+[.、](?!\d)/gm)||[]
          if(words||!section||points.length<2||wanted&&section!==wanted)return appendPage(raw)
          const sheet=imageText81(raw)
          const merged=sheet.text.trim().replace(/\n+/g,'\n')
          if(sheet.kind!=='recite'||merged.split('\n').length!==points.length)return appendPage(raw)
          const msg=appendPage(merged)
          if(msg)return msg
          const detail=document.createElement('details'),caption=document.createElement('summary'),original=document.createElement('div')
          const file=name.length>28?name.slice(0,22)+'…':name
          caption.textContent=file+' · 已按序号整理为 '+points.length+' 段，查看原文'
          original.className='line81';original.textContent=raw
          const restore=button('还原这页识别文字',()=>{
            const lines='\n'+input.value+'\n',key='\n'+merged+'\n'
            if(lines.indexOf(key)<0||lines.indexOf(key)!==lines.lastIndexOf(key)){
              message81('这一页已改动，请对照上方识别文字核对。');return
            }
            const next=lines.replace(key,()=>'\n'+raw+'\n').slice(1,-1)
            if(next.length>25000){message81('还原后超过 25000 字，请先分批整理。');return}
            input.value=next
            input.dispatchEvent(new Event('input',{bubbles:true}))
            detail.remove();input.focus()
          })
          detail.append(caption,original,restore)
          input.before(detail)
          return ''
        }
        intake91(files,{
          appendText:appendPage,
          setDirty:()=>{dirty81=true},
          onReading:value=>{go.disabled=value},
          async addFile(f){
            const data=await readLearningFile(f,request=new AbortController())
            if(!live()||!input.isConnected)return
            const msg=readPage(f.name,data.text)
            if(msg)throw Error(msg)
          }
        })
        go.onclick=async()=>{
          if(!live()||busy||go.disabled)return
          const content=input.value.trim(),items=lines81({...x,content})
          if(words&&readTerms90(content).some(t=>t.length>100))return message81('每个单词或短语最多 100 个字符，请分行。')
          if(!content||!items.length||content.length>25000||items.length>300)return message81(words?'请填写 1 至 300 个英文单词或短语，合计不超过 25000 字。':'请补充有效原文，一次最多 25000 字、300 段。')
          const controls=[...root.querySelectorAll('button:enabled,input:enabled,textarea:enabled')]
          for(const el of controls)el.disabled=true
          busy=true
          try{
            const tasks=Object.fromEntries(taskRows81().filter(([,t])=>t.brief81===x.id).map(([k,t])=>[k,{...t,attached81:uuid()}]))
            if(!tasks[key])throw Error()
            await write(owner,{[x.id]:{...x,content,items}},{[ids11.todo23]:tasks})
            if(input.isConnected){dirty81=false;if(fromPath)path86();else job81(key)}
          }catch{
            if(input.isConnected&&live())message81('保存失败，原文已保留。请检查连接，或核对其他窗口是否已修改。')
          }finally{
            busy=false
            for(const el of controls)el.disabled=false
          }
        }
      }
      let saving81=false
      const trace91=(x,index,mode)=>JSON.stringify([x.id,index,mode,x.subject])
      async function record81(x,i,mode,score,missed='',count=true){
        if(!live()||saving81)return false
        saving81=true
        try{
          const id='result81-'+uuid(),word=x.kind==='words'?x.items[i]:'',index=x.indices?.[i]??i
          const label=word||x.title+(x.items.length?' · 第 '+(index+1)+' 段':'')
          const extra={},task=x.job&&visibleTasks73()[x.job]
          if(x.job&&(!task?.shared81||task.archived||task.brief81!==x.id||!persisting()))throw Error('请重新打开任务。')
          const trace=word?JSON.stringify([word.toLowerCase(),mode]):trace91(x,index,mode)
          const row={type:'result81',id,trace,time:Date.now(),label,mode,score,missed,word,index,role:role(),shared81:!!task,subject:x.subject,job:x.job||'',source:x.source||''}
          if(task){
            let enough=count
            const rounds=quota95(task)
            const changes={}
            if(count&&rounds>1&&x.items.length){
              const laps=Math.min(rounds,recorded95(task,i)+1)
              changes.laps95={...task.laps95,[i]:laps}
              enough=laps===rounds
            }
            const checked=[...new Set([...(task.checked81||[]),...(enough?[i]:[])])]
            const status=checked.length>=Math.max(x.items.length,1)?2:1
            extra[ids11.todo23]={[x.job]:{...task,...changes,checked81:checked,status,last81:id}}
          }
          await write(owner,{[id]:row},extra)
          if(live()){
            const progress=task&&visibleTasks73()[x.job],prefix=(persisting()?'已记录 · ':'本次练习 · ')+mode
            const state=progress?(progress.status===2?'，该项已完成。':'，已完成 '+progress.checked81.length+' / '+Math.max(x.items.length,1)+'。'):''
            message81(prefix+(score!=null&&score<100?'，已加入薄弱项，请再练一次。':state))
          }
          return true
        }catch(e){message81(e.status===409?'其他窗口更新了任务，请刷新核对。':'没有保存成功，请检查连接后重试。');return false}
        finally{saving81=false}
      }
      function train81(x,i=0,mode='',hideWord=false){
        const words=x.kind==='words',text=x.items[i]
        if(!text)return desk81()
        const modes=words?['磨耳朵','跟读纠音','纸笔听写','在线听写']:['听课文','读课文','背课文']
        if(!modes.includes(mode))mode=modes[0]
        const listen=mode===modes[0],speaking=mode===modes[1],test=words&&modes.indexOf(mode)>=2,online=mode==='在线听写'
        const index=x.indices?.[i]??i
        const results=all81().filter(z=>x.job?z.job===x.job&&z.index===index:words?!z.job&&z.word===text:z.source===x.id&&z.index===index)
        const viewText=safe81(text)
        const mask=test||mode==='背课文'||(words&&hideWord)
        const title=words?(test?'单词听写':'单词陪练'):x.title
        const head=title+(x.job&&!words&&!title.endsWith(types81[x.kind])?' · '+types81[x.kind]:'')
        panel81(head,`<div class="bar73 modes81">${modes.map(k=>`<button type="button" data-mode81="${k}" aria-pressed="${mode===k}">${k}</button>`).join('')}</div>
          <div class="bar73 nav81">${group81('上一'+(words?'词':'段'),'prev81')}<b>${i+1} / ${x.items.length}</b>${group81('下一'+(words?'词':'段'),'next81')}</div>
          ${x.note?`<p>${safe81(x.note)}</p>`:''}
          <section id="prompt81" class="line81 ${words?'big81':''}" ${mask?'hidden':''}>${viewText}</section>
          <div class="bar73">${group81('播放示范','play81','green')}
            ${listen?group81('连续播放','auto81')+'<label><input type="checkbox" id="loop81"> 循环本组</label>':''}
            ${!test?group81(mask?'查看原文':'遮住原文','mask81'):''}</div>
          <div id="work81"></div>
          <small id="summary81">${modes.map(k=>{const z=results.find(a=>a.mode===k);return k+' '+(z?z.score==null?'已听':z.score===100?'通过':'待练':'未练')}).join('　')}</small>
          ${x.level86?'<div id="guide86" class="bar73" role="status" aria-live="polite"></div>':''}
          ${x.job?'<details><summary>备课提示</summary><p>'+safe81(teaching81(x))+'</p></details>':''}`,x.level86?path86:desk81,x.level86?'返回闯关':'返回陪练')
        if(!mask)window.received97.attach(find('#prompt81'),x.id)
        if(x.level86)guide86(x.job,i,mode)
        const box=find('#work81'),play=find('#play81'),auto=find('#auto81'),prompt=find('#prompt81')
        let serial=0,audio=null,timeout,release94=()=>{},beforeDemo94=()=>{},shown=i
        const active=()=>live()&&box.isConnected
        const halt=()=>{
          serial++;clearTimeout(timeout)
          if(audio){audio.pause();audio.onended=null;audio=null}
          window.narrator48?.cancel()
          play.textContent='播放示范'
          if(auto)auto.textContent='连续播放'
        }
        stop81=()=>{halt();release94()}
        const change=(n,m)=>{
          if(saving81||!active())return
          if(dirty81&&!confirm('这次还没有核对，切换会清除输入。继续吗？'))return
          train81(x,n,m,words&&!test&&prompt.hidden)
        }
        for(const b of root.querySelectorAll('[data-mode81]'))b.onclick=()=>change(shown,b.dataset.mode81)
        find('#prev81').disabled=i===0;find('#next81').disabled=i===x.items.length-1
        find('#prev81').onclick=()=>change(shown-1,mode)
        find('#next81').onclick=()=>change(shown+1,mode)
        if(!test)find('#mask81').onclick=e=>{prompt.hidden=!prompt.hidden;e.target.textContent=prompt.hidden?'查看原文':'遮住原文'}
        const assigned=x.job&&visibleTasks73()[x.job],rounds=quota95(assigned)
        const repeatTip=rounds>1?document.createElement('small'):null
        if(repeatTip){
          repeatTip.id='rounds95'
          repeatTip.setAttribute('role','status')
          find('.nav81').after(repeatTip)
          describe95()
        }else if(assigned?.day81>1&&requested95(x.kind,x.title)>1){
          const tip=document.createElement('small')
          tip.textContent='第 '+assigned.day81+' 天复习 · 今天每段练 1 遍。'
          find('.nav81').after(tip)
        }
        function describe95(){
          if(!repeatTip)return
          const task=visibleTasks73()[x.job]
          const done=recorded95(task,shown)
          const target={listen:'听课文',oral:'读课文',recite:'背课文'}[x.kind]
          const hint=done===rounds?'本段已练够。':mode!==target?'切换到「'+target+'」再练。':
            listen?'听完整段记 1 遍，勾选循环后连续播放，练够会停。':'每次核对记 1 遍。'
          repeatTip.textContent=target+' · 本段已练 '+done+' / '+rounds+' 遍。'+hint
        }
        function update(answered=false){
          if(!active())return
          describe95()
          if(x.level86)guide86(x.job,shown,mode,answered)
          if(shown!==i){
            const progress=all81().filter(z=>x.job?z.job===x.job&&z.index===shown:words?!z.job&&z.word===x.items[shown]:z.source===x.id&&z.index===(x.indices?.[shown]??shown))
            find('#summary81').textContent=modes.map(k=>{const z=progress.find(v=>v.mode===k);return k+' '+(z?z.score==null?'已听':z.score===100?'通过':'待练':'未练')}).join('　')
            return
          }
          const old=find('#summary81').textContent.split('　')
          const item=all81().find(z=>z.mode===mode&&(x.job?z.job===x.job&&z.index===index:words?!z.job&&z.word===text:z.source===x.id&&z.index===index))
          if(item){old[modes.indexOf(mode)]=mode+' '+(item.score==null?'已听':item.score===100?'通过':'待练');find('#summary81').textContent=old.join('　')}
        }
        async function mark(score,missed='',count=true){
          if(!active())return false
          const ok=await record81(x,i,mode,score,missed,count&&(words||!x.job||x.kind==='oral'&&mode==='读课文'||x.kind==='recite'&&mode==='背课文'))
          if(ok&&active()){dirty81=false;update(true)}
          return ok
        }
        function sound(n,continuous,token,after){
          if(!active()||token!==serial)return
          const word=x.items[n],current=()=>active()&&token===serial
          if(continuous){
            shown=n;update();find('#prev81').disabled=!n;find('#next81').disabled=n===x.items.length-1
            prompt.textContent=word
            if(!words){prompt.hidden=false;find('#mask81').textContent='遮住原文'}
            find('.nav81 b').textContent=(n+1)+' / '+x.items.length
          }
          const ended=async()=>{
            if(!current())return
            if(listen){
              const seen=all81().some(z=>z.mode===mode&&localDate(z.time)===today81()&&z.job===(x.job||'')&&z.index===(x.indices?.[n]??n)&&(words?z.word===word:z.source===(x.source||'')))
              const listening=!words&&x.kind==='listen',task=listening&&x.job&&visibleTasks73()[x.job]
              const outstanding=quota95(task)>1&&recorded95(task,n)<quota95(task)
              if((!seen||outstanding)&&!await record81(x,n,mode,null,'',listening)){if(current())halt();return}
              if(!current())return
              update(true)
            }
            const repeat=find('#loop81')?.checked
            const task=x.kind==='listen'&&x.job&&visibleTasks73()[x.job]
            let next=n+1<x.items.length?n+1:repeat?0:-1
            if(continuous&&repeat&&quota95(task)>1){
              // Resume only the unfinished passages, and stop once every passage is done.
              next=-1
              for(let delta=1;delta<=x.items.length;delta++){
                const j=(n+delta)%x.items.length
                if(recorded95(task,j)<quota95(task)){next=j;break}
              }
            }
            if(continuous&&next>=0)timeout=setTimeout(()=>sound(next,true,token),750)
            else if(continuous)train81(x,n,mode,words&&prompt.hidden)
            else{halt();after?.()}
          }
          const error=()=>{if(current()){beforeDemo94();halt();message81('本机声音暂不可用。可以先看文字，检查本机语音服务后重试。')}}
          const narrate=()=>{
            if(!current())return
            if(!window.narrator48)return error()
            const u={text:word,lang:words||x.subject==='英语'?'en-US':'zh-CN',onend:ended,onerror:error}
            window.narrator48.speak(u)
          }
          const row=words&&typeof wordBank13!=='undefined'&&Object.values(wordBank13).find(w=>w[0].toLowerCase()===word.toLowerCase())
          if(!row)return narrate()
          audio=new Audio('/extra11/voice13_'+row[5]+'.mp3')
          audio.onended=ended;audio.play().catch(narrate)
        }
        function toggle(continuous){
          beforeDemo94()
          if(play.textContent==='停止播放'||auto?.textContent==='停止播放'){
            halt()
            if(auto&&shown!==i)train81(x,shown,mode,words&&prompt.hidden)
            return
          }
          halt();message81('')
          ;(continuous?auto:play).textContent='停止播放'
          sound(shown,continuous,serial)
        }
        play.onclick=()=>toggle(false)
        if(auto)auto.onclick=()=>toggle(true)
        if(listen){box.textContent=x.kind==='listen'?'听完自动记录。选「连续播放」可以从当前段听到最后。':words?'听完再切到跟读或听写。':'听完会记录本段。请切到读课文或背课文，按作业要求核对。';return}
        if(test){
          box.innerHTML=(online?'<form class="bar73"><input aria-label="听写答案" autocomplete="off" spellcheck="false" autocapitalize="off" placeholder="听后拼写"><button>核对拼写</button></form>':'<p>在纸上写好，再展开答案逐词核对。</p><button id="answer81">写好了，核对答案</button>')+'<p id="answerMsg81" role="status"></p>'
          const msg=find('#answerMsg81')
          if(online){
            const field=box.querySelector('input')
            field.lang='en';const submit=box.querySelector('form button')
            field.oninput=()=>{dirty81=true;msg.textContent='';submit.disabled=false}
            box.querySelector('form').onsubmit=async e=>{
              e.preventDefault()
              if(!field.value.trim()||saving81||submit.disabled)return
              const norm=v=>clean(v.normalize('NFKC')).replace(/’/g,"'").toLowerCase()
              const ok=norm(text)===norm(field.value)
              msg.textContent=ok?'拼写正确。':'再试一次，正确拼写是 '+text
              submit.disabled=true
              if(!await mark(ok?100:0,ok?'':'拼写'))submit.disabled=false
              if(!ok)field.select()
            }
          }else find('#answer81').onclick=()=>{
            prompt.hidden=false;find('#answer81').hidden=true
            const report=async ok=>{if(await mark(ok?100:0,ok?'':'拼写'))msg.textContent=ok?'已核对，写对了。':'已记为薄弱词。'}
            msg.append(button('写对了',()=>report(true)),button('写错了，再练',()=>report(false)))
          }
          return
        }
        if(words){
          const w=typeof wordBank13!=='undefined'&&Object.values(wordBank13).find(w=>w[0].toLowerCase()===text.toLowerCase())
          box.innerHTML=`<p>${w?safe81(w[1]+'　'+w[2]):''}</p><p>对照示范听自己的录音，留意重音和词尾。下方也可核对转写，匹配率只比较文字。</p>
          <div class="bar73"><button id="echo81">录音对比</button><audio hidden controls></audio></div><div class="bar73" id="judge81" hidden></div>`
          const mic=find('#echo81'),player=box.querySelector('audio'),judge=find('#judge81')
          const together=button('连听示范和录音',()=>{
            if(!active()||take||!voiceURL)return
            if(together.textContent==='停止对比'){interrupt();return}
            interrupt()
            together.textContent='停止对比'
            play.textContent='停止播放'
            sound(i,false,serial,()=>{
              if(!active()||!voiceURL||take||document.hidden)return
              player.currentTime=0
              together.textContent='停止对比'
              player.play().catch(()=>{
                together.textContent='连听示范和录音'
                if(active())message81('请点播放器回听自己的录音。')
              })
            })
          })
          together.hidden=true
          player.after(together)
          let take=null,version=0,voiceURL=''
          function resetCompare(){together.textContent='连听示范和录音'}
          function discard(){
            player.pause()
            player.removeAttribute('src');player.load()
            if(voiceURL)URL.revokeObjectURL(voiceURL)
            voiceURL=''
            player.hidden=together.hidden=judge.hidden=true
            resetCompare()
          }
          function finish(){
            const prior=take
            if(!prior)return
            take=null
            clearTimeout(prior.limit)
            try{if(prior.rec?.state==='recording')prior.rec.stop()}catch{}
            prior.stream?.getTracks().forEach(t=>t.stop())
            wake67.dictating(false)
            mic.disabled=false
            mic.textContent=voiceURL?'重新录音':'录音对比'
          }
          function interrupt(){
            finish()
            player.pause()
            resetCompare()
            halt()
          }
          const hide=()=>{if(document.hidden)interrupt()}
          pausePractice94=interrupt
          document.addEventListener('visibilitychange',hide)
          window.addEventListener('pagehide',interrupt)
          release94=()=>{
            if(pausePractice94===interrupt)pausePractice94=null
            document.removeEventListener('visibilitychange',hide)
            window.removeEventListener('pagehide',interrupt)
            version++
            finish();discard()
          }
          beforeDemo94=()=>{
            finish()
            player.pause()
            resetCompare()
          }
          player.onplay=()=>{
            if(!active()||take){player.pause();return}
            halt()
            judge.hidden=false
          }
          player.onpause=player.onended=resetCompare
          mic.onclick=async()=>{
            if(!active())return
            if(take){finish();return}
            interrupt()
            mic.disabled=true
            const t=take={id:++version}
            wake67.dictating(true)
            try{
              const source=await navigator.mediaDevices.getUserMedia({audio:true})
              if(t!==take||!active()){
                source.getTracks().forEach(track=>track.stop())
                if(t===take)finish()
                return
              }
              t.stream=source
              const recorder=t.rec=new MediaRecorder(source),chunks=[]
              recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
              recorder.onerror=()=>{
                if(t!==take)return
                version++;finish()
                if(active())message81('录音中断，请检查麦克风后重试。')
              }
              recorder.onstop=()=>{
                if(t===take)finish()
                if(!active()||version!==t.id)return
                if(!chunks.length){message81('没有录到声音，请再读一遍。');return}
                voiceURL=URL.createObjectURL(new Blob(chunks,{type:recorder.mimeType}))
                player.src=voiceURL
                player.hidden=together.hidden=false
                mic.textContent='重新录音'
                message81('先听示范，再听自己的录音。听完可以自评。')
              }
              recorder.start()
              discard()
              mic.disabled=false;mic.textContent='停止录音'
              t.limit=setTimeout(()=>{if(take===t)finish()},15000)
              message81('录音最多 15 秒，仅供本次对比。')
            }catch{
              if(t!==take)return
              finish()
              if(active())message81('请允许麦克风访问，也可以用下方文字核对。')
            }
          }
          find('#judge81').append(button('对照后读准了',()=>mark(100,'自评')),button('还要纠音',()=>mark(0,'对照示范再读')))
        }
        const holder=document.createElement('div');box.append(holder)
        const compare=recite68.mount(holder,text,{scope:words?'单词':'本段',before:()=>{halt();if(!speaking)prompt.hidden=true},
          practice:{kind:speaking?'oral':'recite',submit81:async result=>{
            const misses=result.lines.flatMap(l=>l.diffs.map(d=>d.expected)).filter(Boolean).join('、').slice(0,58)
            if(!await mark(result.rate,misses||(!result.rate?'请重试':'')))throw Error()
          }}})
        compare.open=true
        compare.querySelector('textarea').addEventListener('input',()=>dirty81=true)
      }

      root.pendingDraft73=()=>dirty81
      function frame(title,back,body){
        stop()
        root.innerHTML=`<div class="tools11"><h1></h1><button type="button" id="back73"></button></div>
        <section class="paper11">${body}</section>`
        find('h1').textContent=title
        find('#back73').textContent=back?'返回材料库':'返回应用中心'
        find('#back73').onclick=back||(()=>openPath13('apps'))
      }
      function home(history=false){
        frame('背诵与口语',null,`<div class="bar73"><nav aria-label="练习分类"></nav><button type="button" id="add73" class="green">＋ 添加材料</button></div>
        <p id="privacy73"></p><div class="bar73"><input id="query73" type="search" placeholder="按标题、学科或内容查找" aria-label="查找练习">
        <span role="status" id="number73"></span></div><div id="items73"></div><div id="pages73" class="bar73"></div>`)
        find('#privacy73').textContent=persisting()?'按当前孩子和使用模式保存。练习记录也能在「学习记录」查看。':'仅本次使用。刷新后清除，不写入家庭档案。'
        for(const [k,label] of [['recite','背诵材料'],['oral','口语材料'],['history','练习记录']]){
          const tab=button(label,()=>{if(k!=='history')kind=k;page=0;home(k==='history')})
          tab.setAttribute('aria-pressed',String(k===(history?'history':kind)));find('nav').append(tab)
        }
        find('#add73').onclick=()=>form()
        const quick=find('#add73').parentNode
        quick.append(button('陪练与复习',desk81),button('单词陪练',()=>wordSetup81()))
        if(parent81())quick.append(button('导入群作业',()=>inbox81()))
        function render(){
          const q=find('#query73').value.trim().toLowerCase()
          const data=values(history?'attempt':'material').filter(row=>(history||row.kind===kind)&&
            [row.title,row.text,row.excerpt,row.subject,labels[row.kind]].join(' ').toLowerCase().includes(q))
          const panel=find('#items73'),pages=find('#pages73')
          const last=Math.max(0,Math.ceil(data.length/8)-1)
          page=Math.min(page,last)
          find('#number73').textContent='共 '+data.length+' 条'
          panel.replaceChildren();pages.replaceChildren()
          if(!data.length){
            panel.innerHTML='<p></p>'
            panel.firstChild.textContent=q?'没找到，试试只写一个关键词。':history?'还没有记录。完成一次录音跟读或核对背诵，就会出现在这里。':'把今天要练的课文拍下来，或者直接粘贴一段文字。'
            if(!q&&!history)panel.append(button('拍照、上传或粘贴文字',()=>form()))
          }
          for(const x of data.slice(page*8,page*8+8)){
            const line=document.createElement('div')
            line.className='item73'
            const body=document.createElement('div')
            const name=document.createElement('b'),small=document.createElement('small')
            name.textContent=x.title
            small.textContent=[stamp(x.time),x.subject,labels[x.kind],history?x.rate==null?'完成录音':'文字正确率 '+x.rate+'%':parts(x).length+' 段',x.excerpt||clean(x.text).slice(0,34)].join(' · ')
            body.append(name,small);line.append(body)
            if(!history||store()[x.source]?.text||x.origin){
              line.append(button(history?'再练一次':'开始练习',()=>history?visit(x.id):learn(x.id,0)))
            }
            if(!history){
              line.append(button('选择段落',()=>select81(x)))
              const more=document.createElement('details')
              more.innerHTML='<summary>更多</summary>'
              more.append(button('另存修改版',()=>form(x)),button('移除材料',async e=>{
                if(!confirm('移除这份材料？以往练习记录会保留。'))return
                const b=e.currentTarget;b.disabled=true
                try{await write(owner,{[x.id]:{deleted:true}});if(live()&&panel.isConnected)render()}
                catch{b.disabled=false;find('#number73').textContent='材料未移除，请稍后再试。'}
              }))
              line.append(more)
            }
            panel.append(line)
          }
          if(last){
            const b=button('上一页',()=>{page--;render()}),n=button('下一页',()=>{page++;render()})
            b.disabled=!page;n.disabled=page===last;pages.append(b,(page+1)+' / '+(last+1),n)
          }
        }
        find('#query73').oninput=()=>{page=0;render()};render()
      }
      function form(old){
        frame('添加练习材料',()=>{if(!busy&&(!find('#reference73').value.trim()||confirm('放弃还没保存的材料？')))home()},`
          <div class="bar73"><label>用途 <select id="type73"><option value="recite">背诵</option><option value="oral">口语跟读</option></select></label>
          <label>学科 <select id="sub73">${['语文','英语','数学','道法','历史','地理','生物','物理','化学','其他'].map(s=>'<option>'+s+'</option>').join('')}</select></label>
          <input id="title73" aria-label="材料标题" maxlength="60" placeholder="标题，可留空"></div>
          <div class="bar73"><button type="button" id="camera73">拍照</button><button type="button" id="choose73">上传图片</button><button type="button" id="file73">上传文档</button>
          <input type="file" hidden id="photo73" multiple accept="image/*,.pdf,.docx,.md,.txt"><input type="file" hidden id="doc73" multiple accept=".pdf,.docx,.md,.txt">
          <input type="file" hidden id="capture73" accept="image/*" capture="environment"></div>
          <video autoplay muted playsinline hidden></video><button id="stopCamera73" type="button" hidden>关闭相机</button>
          <p class="status73" role="status">可直接拖入图片、PDF（最多 12 页）、Word（.docx）和纯文本，每份最多 16 MB。可连续添加，先核对再保存。</p>
          <label for="reference73">练习原文</label>
          <textarea id="reference73" rows="9" maxlength="60000" placeholder="可拖入图片、PDF 或 Word，也可粘贴文字或截图。每段之间可以空一行。"></textarea>
          <div class="bar73"><small id="estimate73"></small><button type="button" id="confirm73" class="green"></button></div>`)
        const ref=find('#reference73'),msg=find('.status73'),save=find('#confirm73'),sub=find('#sub73'),type=find('#type73')
        const sayRef=button('口述原文',say81(ref,()=>sub.value))
        sayRef.hidden=!enabled();sayRef.id='sayRef81';find('#camera73').before(sayRef)
        type.value=kind;sub.value=old?.subject||(kind==='oral'?'英语':'语文')
        type.onchange=()=>{kind=type.value;if(kind==='oral')sub.value='英语';update()}
        if(old){find('#title73').value=old.title;ref.value=old.text}
        save.textContent=persisting()?'保存并练习':'本次练习'
        function update(){
          save.disabled=busy||!ref.value.trim()||ref.value.length>60000
          find('#estimate73').textContent=ref.value.trim().length+' 字 · '+parts({text:ref.value}).length+' 段'
          for(const n of root.querySelectorAll('button:not(#back73),select,input,textarea'))if(n!==save)n.disabled=busy
        }
        ref.addEventListener('input',update);update()
        async function upload(file){
          if(!file||busy||!live())return
          if(file.size>16777216){msg.textContent='文件超过 16 MB，请分段上传。';return}
          busy=true;update();msg.textContent='正在提取文字，原文会保留…'
          request=new AbortController()
          try{
            const x=await readLearningFile(file,request)
            if(!live()||!ref.isConnected)return
            const combined=[ref.value.trim(),x.text.trim()].filter(Boolean).join('\n\n')
            if(combined.length>60000)throw Error('合并后超过 6 万字，原文已保留，请分份录入。')
            ref.value=combined
            msg.textContent='已提取 '+x.text.length+' 个字符。请核对数字、标点和分段，再保存。';return true
          }catch(e){msg.textContent=e.name==='Error'?e.message:'这次没读到文字，原文已保留。请重试或直接粘贴。'}
          finally{busy=false;if(live()&&ref.isConnected)update()}
        }
        for(const id of ['#photo73','#doc73','#capture73']){
          const input=find(id)
          input.onchange=async()=>{
            const batch=[...input.files];input.value=''
            if(batch.length>12){msg.textContent='一次最多 12 份，请分批添加。';return}
            const failed=[]
            for(const file of batch){
              if(!live()||!ref.isConnected||busy)return
              if(!await upload(file))failed.push(file.name+' '+msg.textContent)
            }
            if(batch.length>1||failed.length)msg.textContent='已追加 '+(batch.length-failed.length)+' 份，请核对文字。'+failed.join(' / ')
          }
        }
        find('#choose73').onclick=()=>find('#photo73').click()
        find('#file73').onclick=()=>find('#doc73').click()
        ref.onpaste=e=>{const f=e.clipboardData?.files?.[0];if(f){e.preventDefault();upload(f)}}
        stopCapture=bindCamera(find('video'),find('#camera73'),find('#stopCamera73'),find('#capture73'),
          upload,()=>live()&&ref.isConnected,text=>{msg.textContent=text})
        const id='material-'+uuid()
        save.onclick=async()=>{
          if(busy||!ref.value.trim())return
          if(!/[\p{L}\p{N}]/u.test(ref.value)){msg.textContent='请加入要练习的文字。';return}
          const x={type:'material',kind,id,role:role(),subject:sub.value,time:Date.now(),text:ref.value.trim(),
            title:find('#title73').value.trim()||clean(ref.value).slice(0,22)}
          busy=true;update()
          try{await write(owner,{[id]:x});busy=false;if(live())learn(id,0)}
          catch(e){busy=false;update();msg.textContent='保存失败，原文仍在这里。请检查连接后重试。'}
        }
      }
      function learn(id,n){
        const row=store()[id]
        if(!row?.text||row.role!==role()){home();find('#privacy73').textContent='这份材料已移除或无法打开。以往记录仍可查看。';return}
        kind=row.kind
        const text=parts(row),line=text[n]
        if(!line)return home()
        frame(labels[kind],()=>{if(window.familyDraft73.allow())home()},`<h2></h2><div class="bar73"><button id="prev73">上一段</button><b></b><button id="next73">下一段</button></div>
          <p class="source73"></p><div class="bar73"><button id="mask73">遮住原文</button><button id="example73">听示范</button>
          <button id="plan73">加入今日待办</button><button id="topic73">关联学习资料</button></div><p role="status" class="status73"></p><div id="mark73"></div>`)
        find('h2').textContent=row.title;find('b').textContent='第 '+(n+1)+' / '+text.length+' 段'
        const p=find('.source73'),msg=find('.status73')
        window.received97.attach(p,id)
        p.textContent=line
        function move(to){if(!find('.recite68 textarea').value||find('.metrics68')||confirm('这段还没核对，切换会清除作答，继续吗？'))learn(id,to)}
        find('#next73').after(button('选择段落',()=>{if(window.familyDraft73.allow())select81(row,n)}))
        find('#prev73').disabled=n===0;find('#prev73').onclick=()=>move(n-1)
        find('#next73').disabled=n===text.length-1;find('#next73').onclick=()=>move(n+1)
        const mask=find('#mask73')
        mask.onclick=()=>{p.hidden=!p.hidden;mask.textContent=p.hidden?'查看原文':'遮住原文'}
        const demo=find('#example73')
        demo.onclick=()=>{
          if(utterance){stop();demo.textContent='听示范';return}
          if(!window.narrator48){msg.textContent='本机语音服务未连接，可以用录音或文字练习。';return}
          const u=utterance={text:line,lang:row.subject==='英语'?'en-US':'zh-CN'}
          const resetDemo=()=>{utterance=null;demo.textContent='听示范'}
          u.onend=()=>{if(utterance===u&&demo.isConnected){resetDemo();record81({...row,source:id,items:text},n,'听课文',null,'',false)}}
          u.onerror=()=>{if(utterance!==u)return;resetDemo();msg.textContent='示范未能播放，可以录音或输入文字。'}
          demo.textContent='停止示范';window.narrator48.speak(u)
        }
        const todo=find('#plan73')
        find('#topic73').hidden=todo.hidden=!persisting()
        find('#topic73').onclick=()=>planner({type:'material',id,n})
        const tasks=visibleTasks73()
        const existing=Object.keys(tasks).find(k=>tasks[k]?.practice73===id&&tasks[k].segment===n&&!tasks[k].archived&&tasks[k].status!==2)
        let taskKey=existing||'practice-'+id+'-'+n+'-'+localDate(Date.now())
        if(tasks[taskKey]?.archived||tasks[taskKey]?.date&&tasks[taskKey].date!==localDate(Date.now())&&!existing)taskKey+='-'+uuid()
        function planState(){
          const task=visibleTasks73()[taskKey]
          todo.textContent=task?.status===2?'今日已完成':task?'标记本段完成':'加入今日待办'
          todo.disabled=task?.status===2
        }
        if(persisting())planState()
        todo.onclick=async()=>{
          todo.disabled=true
          try{
            const task=visibleTasks73()[taskKey]
            const data=task?{...task,status:2}:{title:labels[kind]+' · '+row.title+' · 第 '+(n+1)+' 段',date:localDate(Date.now()),time:'',status:0,practice73:id,segment:n,role:role()}
            await write(owner,{},{[ids11.todo23]:{[taskKey]:data}})
            msg.textContent=task?'这段练完了！已更新学习待办。':'已加入今天的学习待办，可从任务返回本段。'
            planState()
          }catch(e){todo.disabled=false;msg.textContent=e.status===409?e.message:'待办没保存成功，请重试。'}
        }
        const box=recite68.mount(find('#mark73'),line,{scope:'本段',before:()=>{
          stop();demo.textContent='听示范';if(kind==='recite'&&!p.hidden)mask.click()
        },practice:{kind,subject:row.subject,source:id,title:row.title,segment:n}})
        box.open=true
      }
      if(args.screen==='desk81'){
        if(args.id==='dictate'){
          inbox81()
          if(find('#sayJob81')&&enabled()&&navigator.userActivation?.isActive)find('#sayJob81').click()
        }else if(args.id==='inbox'){
          inbox81()
          const raw=find('#raw81')
          if(raw&&typeof args.payload==='string'&&args.payload){
            raw.value=args.payload
            raw.dispatchEvent(new Event('input',{bubbles:true}))
            raw.dispatchEvent(new Event('preview82'))
          }
        }
        else if(args.id==='levels')path86()
        else if(args.id==='job')job81(args.payload)
        else if(args.id==='words')wordSetup81(args.payload)
        else desk81()
      }else if(args.screen==='add')form(args.draft)
      else if(args.screen==='learn')learn(args.id,args.segment||0)
      else home(args.screen==='history')
    }
    function draft85(mode,text){
      if(mode==='inbox')return exercise81('inbox',text)
      if(mode==='words')return exercise81('words',splitTerms85(text))
      const english=/[a-z]/i.test(text)&&!/\p{Script=Han}/u.test(text)
      const subject=english?'英语':classify81(text.slice(0,25),'语文')
      pending={owner:identity(),kind:subject==='英语'?'oral':'recite',screen:'add',draft:{title:'',subject,text}}
      if(view==='practicePage73')open()
      else openPath13('practice73',true,true)
    }
    return {draft85,exercise81,launch,open,session,visit,logRows,planner,showPlan,revisePlan,readLearningFile,bindCamera,fromNote(x,body,kind){pending={owner:identity(),kind,screen:"add",draft:{title:x.title,subject:x.subject,text:body}};openPath13("practice73",true,true)},preferOral(){pending={kind:'oral',owner:identity()}}}
  })()
  window.familyPractice73=practice73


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
  const splitTerms85=text=>text.replace(/[，,。;；、]+|[.?!]+(?=\s|$)/g,'\n').split('\n').map(t=>t.trim()).filter(Boolean).join('\n')
  function start(field,record=true,ptt=null) {
    if (!enabled() || active) return
    pausePractice94?.()
    if(diary70.recording){const msg=document.getElementById('status70');if(msg)msg.textContent='请先结束当前口述，再使用听写。';return}
    if (!valid(field) || !field.getClientRects().length) field=null
    if(field)speechFields88.get(field)?.()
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
    // Dictation is a draft. Only the last successful voice edit can be undone here.
    const home85=!ptt&&!field&&!!document.getElementById('mic23')&&window.familyPractice73?.draft85&&wake67.identity()
    const writing88=field&&!field.dataset.recite68&&!ptt&&['text','search','textarea'].includes(field.type)
    const voiceDraft=field?.dataset.voice81||(home85?'free':writing88?'field':'')
    let undoVoice=null,replaceVoice=null,syncVoice=()=>{},undoPoint=null
    if(voiceDraft&&canRecord){
      const control=(label,action)=>{
        const b=document.createElement('button')
        b.type='button';b.textContent=label;b.hidden=true;b.onclick=action
        put.before(b)
        return b
      }
      undoVoice=control('撤销录入',()=>{
        if(!undoPoint||out.readOnly||out.value!==undoPoint.after)return
        const {before,start,end}=undoPoint
        out.value=before;undoPoint=null;expected87=null;state87()
        out.focus();out.setSelectionRange(start,end)
        msg.textContent='已撤销上次录入。'
        syncVoice()
      })
      replaceVoice=control('重说选中部分',()=>{if(out.selectionStart<out.selectionEnd)listen(true)})
      syncVoice=()=>{
        undoVoice.hidden=out.readOnly||!undoPoint||undoPoint.after!==out.value
        replaceVoice.hidden=out.readOnly||out.selectionStart===out.selectionEnd
        if(!out.readOnly)redo.textContent=out.value.trim()?'再录一段':'开始录音'
      }
      out.addEventListener('input',()=>{undoPoint=null;syncVoice()})
      for(const name of ['select','selectionchange','keyup','pointerup'])out.addEventListener(name,syncVoice)
    }
    const reciting=!!field?.dataset.recite68
    // Keep one take only in this dialog. A second transcription may replace only its own unedited result.
    const modes87={zh:'中文',en:'英语'}
    const hasReview87=canRecord&&!ptt&&!!(voiceDraft||reciting||field)
    const review87=hasReview87?document.createElement('div'):null
    let clip87=null,player87=null,url87='',language87,retry87,play87,expected87=null
    function pause87(){
      player87?.pause()
      if(play87){play87.textContent='听录音';play87.setAttribute('aria-pressed','false')}
    }
    function clear87(){
      pause87()
      if(player87){player87.removeAttribute('src');player87.load();player87=null}
      if(url87)URL.revokeObjectURL(url87)
      url87='';clip87=null;expected87=null
      if(retry87){retry87.onclick=null;retry87.hidden=play87.hidden=true}
    }
    let proof93=null
    if(voiceDraft==='homework'||home85){
      proof93=homeworkHints93(out,()=>!closed&&d.open&&!student24.active()&&!guard29.visitor,undo=>{
        msg.textContent=undo?'已撤销这处修改。':'已修改，请核对后再生成预览。'
      })
    }
    function state87(){
      proof93?.refresh()
      if(!review87)return
      language87.disabled=out.readOnly
      play87.hidden=!clip87||out.readOnly
      retry87.hidden=!clip87||out.readOnly||expected87!==out.value
    }
    if(review87){
      review87.className='listen87'
      review87.innerHTML='<select id="language87" aria-label="识别语言"></select><button id="play87" type="button" hidden>听录音</button><button type="button" id="retry87" hidden>重新识别</button>'
      out.after(review87)
      language87=$('#language87');retry87=$('#retry87');play87=$('#play87')
      for(const [key,label] of Object.entries(modes87)){
        if(key==='homework'&&!['homework','free'].includes(voiceDraft))continue
        language87.add(new Option(label,key))
      }
      language87.value=/^en(?:-|$)/i.test(field?.lang||'')?'en':voiceDraft==='homework'&&modes87.homework?'homework':modes87.auto?'auto':'zh'
      language87.onchange=()=>{
        if(!clip87)return
        msg.textContent=expected87===out.value?'点「重新识别」可用所选语言核对刚才的录音。':'已保留修改。下次录音将用所选语言。'
      }
      out.addEventListener('input',()=>{expected87=null;state87()})
      play87.onclick=async()=>{
        if(!clip87)return
        if(!player87){
          url87=URL.createObjectURL(clip87)
          player87=new Audio(url87)
          player87.onended=pause87
        }
        if(!player87.paused){pause87();return}
        const audio87=player87
        try{
          await audio87.play()
          if(audio87===player87){play87.textContent='暂停';play87.setAttribute('aria-pressed','true')}
        }catch{if(audio87===player87){pause87();msg.textContent='无法回放这段录音，请重新录制。'}}
      }
    }
    if(field?.dataset.recite68==='oral'){
      put.textContent='核对并比较'
      d.querySelector('h2').textContent='录音跟读'
      d.querySelector('small').textContent='请先改正转写偏差，再与原文比较。这里只核对文字，不能判断发音是否标准。'
    }else if(reciting){
      put.textContent='核对并评分'
      d.querySelector('h2').textContent='录音背诵'
      d.querySelector('small').textContent='先改正听写偏差。点击「核对并评分」后对照原文，本次不自动打卡。'
    }else if(field?.dataset.voice81==='homework'){
      put.textContent='生成预览'
      d.querySelector('h2').textContent='说作业'
      d.querySelector('small').textContent='说出学科和要求，可以一次说多科。改好页码和专有名词再生成预览，确认后才布置。'
    }else if(field?.dataset.voice81){
      const terms=field.dataset.voice81==='terms'
      d.querySelector('h2').textContent=terms?'说出单词':'口述原文'
      d.querySelector('small').textContent=terms?'每个单词或短语用逗号分开。插入前可换行和修改拼写。':'每次说一段。先核对识别结果，再插入原文。'
    }else if(ptt){
      d.querySelector('h2').textContent=field?'按住说话 · 听写':'按住说话 · 语音口令'
      if(!field)d.querySelector('small').textContent='支持打开栏目、播放英文歌和按篇名朗诵。其他内容只显示为文字。'
    }else{
      if(field){
        const label=(field.getAttribute('aria-label')||field.labels?.[0]?.firstChild?.nodeValue||'').trim()
        if(label&&label.length<=14)$('#speechTitle56').textContent='语音输入 · '+label
        if(numeric){
          out.placeholder=score?'例如 九十五点五分':'口述数字，再核对数值'
          $('small').textContent='核对数值后再插入。重新录音会替换刚才的数字。'
        }else if(b>a){
          $('small').textContent='确认后替换选中的 '+(b-a)+' 个字符，关闭可保留原文。'
        }
      }
      if(home85){
        const box=document.createElement('div')
        box.id='use85';box.role='group';box.setAttribute('aria-label','把文字用于学习')
        const kid=learner47,role=student24.mode()
        const parent=()=>!student24.active()&&!guard29.visitor
        const options=parent()?[['inbox','作业预览']]:[]
        options.push(['text','录入课文'],['words','练习单词'])
        const textOnly=()=>!d.open||closed||composition||out.readOnly||put.disabled
        const use=mode=>{
          if(textOnly())return
          const text=out.value.trim()
          if(!text)return editing('先说一段话或输入文字。')
          if(mode==='words'&&!/[a-z]/i.test(text))return editing('请说出或输入英文单词，用逗号或换行分开。')
          if(text.length>(mode==='inbox'?30000:60000))return editing('内容太长，请分段录入。')
          const blocked=()=>!enabled()||!navReady13||guard29.blocked||document.hidden||
            !wake67.identity()||kid!==learner47||role!==student24.mode()||wake67.busyForm(true)||
            document.querySelector('dialog[open]:not(#speech23)')
          if(blocked())return editing('请先处理页面中的草稿或弹窗。可先复制这段文字。')
          guard29.consent(()=>{
            if(textOnly())return
            if(mode==='inbox'&&!parent())return editing('布置作业需要家长留档。可以先复制文字。')
            if(blocked())return editing('学习状态已变动，请先复制这段文字。')
            end()
            window.familyPractice73.draft85(mode,text)
          })
        }
        for(const [mode,label] of options){
          const btn=document.createElement('button')
          btn.type='button';btn.textContent=label;btn.dataset.use85=mode
          btn.onclick=()=>use(mode);box.append(btn)
        }
        const prior=syncVoice
        syncVoice=()=>{
          prior()
          box.hidden=out.readOnly
          for(const btn of box.children)btn.disabled=!out.value.trim()
        }
        if(!canRecord)out.addEventListener('input',syncVoice)
        $('footer').after(box)
        out.placeholder='说出作业要求、课文或英语单词'
        $('small').textContent=parent()?'核对文字后选择用途。作业需要另行确认才会布置。':'核对文字后，可以录入课文或练习单词。'
      }
      wake67.mount(d);remote72.mount(d)
    }
    function cleanup(){
      clearInterval(timer)
      if(recorder?.state==='recording')recorder.stop()
      stream?.getTracks().forEach(t=>t.stop())
      stream=null
    }
    function end() {
      if(closed)return
      closed=true;cycle++;abort?.abort();cleanup();clear87()
      active=null
      ptt?.done()
      wake67.dictating(false)
      sourceDialog?.removeEventListener('close',end)
      if(d.open)d.close()
      d.remove()
    }
    sourceDialog?.addEventListener('close',end,{once:true})
    d.addEventListener('close',end,{once:true})
    d.addEventListener('cancel',end,{once:true})
    $('.x23').onclick=end
    d.addEventListener('keydown',e=>{
      e.stopPropagation()
      if(e.key!=='F2'||e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||ptt||!canRecord||closed)return
      if(e.isComposing||composition)return
      e.preventDefault()
      if(e.repeat)return
      if(!stop.hidden&&recorder?.state==='recording')cleanup()
      else if(!redo.disabled&&!redo.hidden&&!out.readOnly)listen()
    })
    if(canRecord&&!ptt)for(const key of [stop,redo]){
      key.setAttribute('aria-keyshortcuts','F2')
      key.title='F2 开始或结束录音'
    }
    out.addEventListener('compositionstart',()=>composition=true)
    out.addEventListener('compositionend',()=>composition=false)
    function editing(text,focus=true) {
      wake67.dictating(false)
      msg.textContent=text
      stop.hidden=true;redo.hidden=!canRecord;redo.disabled=false
      put.disabled=false;out.readOnly=false;syncVoice();state87()
      if(focus)out.focus()
    }
    async function listen(replace=false) {
      if(!d.open || !canRecord || (out.readOnly&&recorder?.state==='recording'))return
      pause87()
      const rewrite=replace===true&&voiceDraft&&out.selectionEnd>out.selectionStart
      const before=out.value,leftBound=rewrite?out.selectionStart:before.length,rightBound=rewrite?out.selectionEnd:leftBound
      wake67.dictating(true)
      const id=++cycle
      const alive=()=>!closed && d.open && id===cycle && (!ptt||ptt.ok())
      const chunks=[]
      msg.textContent='正在打开麦克风…'
      redo.disabled=true;put.disabled=true;out.readOnly=true;syncVoice();state87()
      try{
        const s=await navigator.mediaDevices.getUserMedia({audio:true})
        if(!alive()){s.getTracks().forEach(t=>t.stop());return}
        stream=s
        if(ptt)s.getAudioTracks()[0].onended=()=>{if(alive()){end();wake67.notify('麦克风已断开，请检查后重试。')}}
        recorder=new MediaRecorder(s,{mimeType:'audio/webm'})
        recorder.ondataavailable=e=>{if(alive()&&e.data.size)chunks.push(e.data)}
        recorder.onerror=()=>{if(alive()){cycle++;cleanup();if(retry87)expected87=null;editing('录音中断了，可以重试或用输入法口述。')}}
        recorder.onstop=async()=>{
          if(!alive())return
          cleanup();stop.hidden=true;redo.hidden=false;redo.textContent='再录一段'
          const recording87=new Blob(chunks,{type:'audio/webm'})
          chunks.length=0
          if(review87){
            clear87()
            if(recording87.size)clip87=recording87
          }
          async function transcribe87(){
            msg.textContent='正在本机识别…'
            pause87();wake67.dictating(true)
            redo.disabled=true;put.disabled=true;out.readOnly=true;syncVoice();state87()
            abort=new AbortController()
            const timeout=setTimeout(()=>abort.abort(),80000)
            try{
              if(ptt&&!ptt.manual&&!field){
                const action=await wake67.shortcut(recording87,abort.signal).catch(()=>null)
                if(!alive())return
                if(action){
                  end()
                  action()
                  return
                }
              }
              // Windows dictation expects 16 kHz mono, signed 16-bit PCM.
              const context=new AudioContext({sampleRate:16000})
              let samples
              try {
                const buffer=await context.decodeAudioData(await recording87.arrayBuffer())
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
                body:JSON.stringify({pcm:btoa(pieces.join('')),language:(language87?.value||field?.lang)==='en'?'en-US':'zh-CN'}),signal:abort.signal})
              const data=await resp.json()
              if(!alive())return
              if(!resp.ok||!data.text)return editing(data.error||'没有听清，可重试或用输入法口述。')
              let text=data.text.trim()
              if(ptt&&!ptt.manual&&!field){
                const action=ptt.recognized(text)
                if(action){
                  end()
                  action()
                  return
                }
              }
              if(compact||numeric)text=text.replace(/[。！？，、]+$/,'')
              if(numeric)text=spokenNumber(text,score)
              if(voiceDraft){
                if(rewrite&&/[。！？.?!]$/.test(text)&&!/[。！？.?!]$/.test(before.slice(leftBound,rightBound)))text=text.slice(0,-1)
                if(!text.trim())return editing('没有听清，原文字已保留。')
                const sep=voiceDraft==='reference'?'\n\n':voiceDraft==='field'&&field.type!=='textarea'?(/[a-z0-9]$/i.test(before)&&/^[a-z0-9]/i.test(text)?' ':''):'\n'
                const gap=!rewrite&&before.trim()&&!before.endsWith('\n')?sep:''
                out.value=before
                out.setRangeText(gap+text,leftBound,rightBound,'end')
                undoPoint={before,start:leftBound,end:rightBound,after:out.value}
              }else if(numeric)out.value=text
              else out.value=before+(reciting && /[a-z]$/i.test(before) && /^[a-z]/i.test(text)?' ':'')+text
              editing(voiceDraft?'核对识别结果，选中文字可重说。':ptt&&!field?'没有匹配到可执行的口令。你可以复制这段文字。':'请核对文字，尤其是数字和符号。可以修改后再插入。')
              if(!rewrite)out.setSelectionRange(out.value.length,out.value.length)
            }catch{if(alive())editing('本机识别暂时不可用，请尝试输入法语音或直接填写。')}
            finally{
              clearTimeout(timeout)
              if(alive()&&review87){
                expected87=out.value
                state87()
              }
            }
          }
          if(review87)retry87.onclick=()=>{
            if(!alive()||out.readOnly||expected87!==out.value||!clip87)return
            transcribe87()
          }
          await transcribe87()
        }
        if(ptt)ptt.since=performance.now()
        recorder.start()
        stop.hidden=false;redo.hidden=true;stop.focus()
        let seconds=0
        msg.textContent=ptt&&!ptt.manual?'正在听，松开语音键就能识别。':'正在听，请说话。每段最多 60 秒。'
        timer=setInterval(()=>{
          if(!alive())return cleanup()
          msg.textContent='正在听　'+(++seconds)+' / 60 秒'
          if(seconds>=60){
            if(ptt)ptt.manual=true
            cleanup()
          }
        },1000)
      }catch{
        cleanup()
        if(alive()){expected87=null;editing('未能打开麦克风。请检查设备和浏览器权限，或用输入法口述。')}
      }
    }
    if(numeric)out.addEventListener('change',()=>{out.value=spokenNumber(out.value,score)})
    stop.onclick=cleanup
    redo.onclick=listen
    put.onclick=async()=>{
      if(composition || !d.open || put.disabled)return
      let text=numeric ? spokenNumber(out.value,score) : out.value
      if(field?.dataset.voice81&&text.trim()){
        text=text.trim()
        if(field.dataset.voice81==='terms')text=splitTerms85(text)
        const sep=field.dataset.voice81==='reference'?'\n\n':'\n'
        if(a===b&&a===original.length&&original.trim()){
          const count=original.match(/\n*$/)[0].length
          text=sep.slice(count)+text
        }
      }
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
      if(reciting)field.dispatchEvent(new E('confirmed68'))
      if(field.dataset.voice81==='homework')field.dispatchEvent(new E('preview82'))
      // A confirmed insertion is an edit, including for fields that only save on change.
      if(field.isConnected && field.value!==original)field.dispatchEvent(new E('change',{bubbles:true}))
    }
    if(ptt){
      ptt.cancel=end
      ptt.release=()=>{
        if(closed||!d.open)return
        if(recorder?.state==='recording'){
          if(performance.now()-ptt.since<260){
            end()
            wake67.notify('按住语音键，看到「正在听」后再说话。')
          }else cleanup()
        }else if(redo.disabled&&!abort){
          end()
          wake67.notify('麦克风还没准备好，请允许权限后再按住说话。')
        }
      }
      // A manual retry in the review dialog is dictation only.
      redo.onclick=()=>{ptt.manual=true;listen()}
    }
    d.showModal()
    composition=false
    if(record&&canRecord)listen()
    else editing(canRecord?'点「开始录音」或按 F2，说完再按 F2。也可用输入法口述。':'请用设备输入法的语音键口述，核对后再插入。')
  }
  const installed=new WeakSet()
  function bind(doc) {
    if(!doc?.body||installed.has(doc))return
    installed.add(doc)
    remote72.bind(doc)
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
        if(f.id==="text70"||f.dataset.recite68||!valid(f)||pairs.has(f))continue
        const btn=doc.createElement('button')
        btn.type='button';btn.className='fdMic56';btn.hidden=true
        btn.innerHTML=icon
        const name=f.getAttribute('aria-label')||f.placeholder||f.labels?.[0]?.firstChild?.nodeValue?.trim()||''
        btn.title='语音输入'+(name?' · '+name.slice(0,36):'')+'（在输入框按 F2 打开）'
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
    // A click on the toolbar mic must preserve the caret. A click elsewhere clears a stale field.
    function target88(e){
      const el=e.target
      if(el.closest?.('#speech23,#mic23,.fdMic56'))return
      if(el.matches?.(selector))last=valid(el)?el:null
      else if(el.id!=='wbFrame')last=null
    }
    doc.addEventListener('pointerdown',target88,true)
    // Unfocused paste events target the page body. Only route them to the current homework inbox.
    if(doc===document)doc.addEventListener('paste',e=>{
      if(!e.defaultPrevented&&e.target===doc.body&&!doc.body.isContentEditable){
        doc.querySelector('#practice73 #raw81')?.closest('#practice73')?.onpaste?.(e)
      }
    })
    doc.addEventListener('focusin',e=>{target88(e);schedule()},true)
    doc.addEventListener('keydown',e=>{
      if(e.key!=='F2'||e.defaultPrevented||e.isComposing||e.repeat||e.ctrlKey||e.altKey||e.shiftKey||e.metaKey||!enabled())return
      if(valid(e.target)){
        e.preventDefault();e.stopImmediatePropagation();start(e.target,false)
        return
      }
      // Match the toolbar shortcut, without reusing a previously focused field or opening the mic.
      if(doc!==document||active||doc.body.isContentEditable||doc.hidden||doc.querySelector('dialog[open]')||!wake67.identity())return
      if(e.target!==doc.body&&!e.target.matches?.('#mic23,#practice73 h1'))return
      const mic=doc.getElementById('mic23')
      if(!mic?.getClientRects().length||mic.disabled||mic.closest('[inert],[data-no-voice]'))return
      e.preventDefault();e.stopImmediatePropagation()
      last=null;start(null,false)
    },true)
    for(const type of ['scroll','focusout','transitionend','animationend','input'])doc.addEventListener(type,()=>schedule(),true)
    win.addEventListener('resize',()=>schedule())
    win.visualViewport?.addEventListener('resize',()=>schedule())
    win.visualViewport?.addEventListener('scroll',()=>schedule())
    schedule(true)
  }
  // A day's text belongs to one learner and role. Audio lives only in the open page.
  const diary70 = (() => {
    const storage='9e7e070814220187259aebdaaca6bb729a6dd9b4a70ca4047ff3802b3dc339a6',temporary=new Map()
    const mode=()=>student24.active()?'student':'parent'
    const permanent=()=>!!learner47 && guard29.saved() && !guard29.visitor && !guard29.blocked
    const who=()=>JSON.stringify([learner47,mode(),guard29.visitor,guard29.saved()])
    const pad=n=>String(n).padStart(2,'0')
    const dateKey=d=>[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')
    const duration=s=>Math.floor(s/60)+':'+pad(s%60)
    const suggestions=['今天发生了哪件你特别想记住的事？','当时你在想什么？谁说的一句话让你印象最深？','如果给明天的自己留句话，你想说什么？']
    let cancel=null,recording=false
    function compose(raw,duration){
      const lines=raw.trim().replace(/^(?:嗯+|呃+|那个)[，, ]*/,'')
        .replace(/^(?:我想|我要|我打算|我准备)(?:要)?(?:拍摄|拍|做)(?:一[条个段支部])?(?:关于)?(?:短视频|视频|短片|小视频)[，,：: ]*/,'')
        .replace(/^(?:我想|我要|我打算|我准备)(?:拍摄|拍|记录|做)(?:一[条个段支部])?(?:关于)?/,'')
        .replace(/^(?:主题是|内容是|讲的是|主要是|就是想|关于|记录一下|介绍一下|记录|分享一下)[，,：: ]*/,'')
        .split(/[，,。！？!?；;：:\n]+/).map(s=>s.trim()).filter(Boolean)
      const compact=s=>s.replace(/\s+/g,' ')
      const title=compact((lines.shift()||raw.trim()).replace(/(?:的)?(?:短视频|小视频|视频|短片)$/,'')).slice(0,32)||'我的新发现'
      const isStory=/第一次|那天|今天|昨天|有一次|放学|早上|周末|晚上|星期|我和/.test(raw)
      const isHow=/怎样|怎么|步骤|教程|制作|做法|实验|方法|首先|第一步|过程|教大家|教你/.test(raw)
      const isNature=/树|植物|动物|雨|海边|日落|花|鸟|昆虫|小猫|小狗|蝴蝶|蚂蚁|金鱼|星星|蜗牛/.test(raw)
      const feeling=/我(?:发现|觉得|明白|学到|喜欢|希望|懂得|感到|想说)|原来|让我|最开心|最难忘|感受|没想到|下次/
      const comments=lines.filter(s=>feeling.test(s))
      const events=lines.filter(s=>!feeling.test(s))
      const focus=title.replace(/^(?:我是|今天|我要|我想|我去|我在|我和|关于)/,'').slice(0,18)||title
      const lead=isStory?title+'。':isHow?'想知道'+focus.replace(/^如何/,'怎么')+'吗？一起来看。':'今天，带你看看'+focus+'。'
      const closing=comments.length?comments.join('，')+'。':isHow?'如果换成你，会怎么做？':isNature?'你观察到什么有趣的细节了？':'你也有过这样的经历吗？'
      const count=duration===15?1:duration===30?2:4
      const parts=Array.from({length:count},()=>[])
      events.forEach((s,i)=>parts[Math.min(count-1,Math.floor(i*count/events.length))].push(s))
      const prompts=isHow?['需要准备哪些东西？','最关键的一步怎么做？','哪里最容易出错？','最后怎样知道成功了？']:
        isNature?['它在什么地方？','仔细看，它刚才怎么动了？','换个角度，又看到了什么？','这个变化有多特别？']:
        ['故事是从哪里开始的？','当时发生了什么？','最有意思的一刻是什么？','后来怎么样了？']
      function visual(s,i){
        const clue=s.replace(/^(?:然后|首先|接着|再|最后|第一步|先)/,'').slice(0,18)
        if(/折|剪|画|写|拿|做|揉|搅|倒|放入|放进|盖|拧|拼|搭|加水/.test(s))return '从上方拍手部动作，让人看清「'+clue+'」这一步。'
        if(/跑|踢|跳|走|飞|游|爬|骑|滑/.test(s))return '从侧面拍「'+clue+'」，留出移动的空间。'
        if(/声音|听|歌|叫声/.test(s))return '靠近声源，留两秒环境声，再说「'+clue+'」。'
        if(/以前|现在|变|长大|原来|后来/.test(s))return '固定机位，把「'+clue+'」前后的画面接起来。'
        return (isNature?'拉近镜头，拍清':isHow?'拍摄这一步的细节，突出':i%2?'切到近景，拍清':'用中景交代')+'「'+clue+'」。'
      }
      const shots=[['开场',isHow?'先给成品或效果一个特写，再切回开始。':'先拍与「'+focus+'」有关的一个细节，再拉远交代场景。',lead]]
      parts.forEach((part,i)=>{
        const s=part.join('，')
        shots.push(['镜头 '+(i+2),s?visual(s,i):isHow?'拍清动作和结果。':isNature?'稳住镜头，记录一处小变化。':'拍下当时的地点或物件。',s?s+'。':'【补一句】'+prompts[i]])
      })
      shots.push(['结尾',isHow?'展示最后的效果，停留两秒。':'回到开头的画面，让最后一句自然说完。',closing])
      const start=duration===15?3:duration===30?5:7
      const end=duration===15?3:duration===30?5:8
      const time=i=>i===0?0:i===shots.length?duration:start+Math.round((i-1)*(duration-start-end)/count)
      const copy=shots.map(([tag,picture,say],i)=>time(i)+'–'+time(i+1)+' 秒　'+tag+'\n画面　'+picture+'\n口播　'+say).join('\n\n')
      return {title,copy}
    }
    function prepareVideo(root,el,changed){
      root.querySelector('h1').textContent='口述写文案'
      root.querySelector('.heading70 p').textContent='说出一个点子，把它变成能拍的小故事。'
      root.querySelector('aside h2').textContent='我的脚本'
      root.querySelector('label[for=text70]').textContent='我的拍摄想法'
      el('text').placeholder='比如，我想拍家里那盆绿豆是怎么发芽的。第一天我把它泡进水里，第二天……'
      el('text').rows=4
      const block=document.createElement('section')
      block.className='video70'
      block.innerHTML=`<div class="actions70"><label for="length70">视频时长</label><select id="length70"><option value="15">15 秒</option><option value="30" selected>30 秒</option><option value="60">60 秒</option></select>
        <button class="green" id="make70" type="button">整理拍摄文案</button></div>
        <div hidden id="draft70"><label for="title70">视频标题</label><input id="title70" maxlength="80">
        <label for="shots70">分镜与口播</label><textarea id="shots70" rows="13" maxlength="15000"></textarea>
        <div class="actions70"><small id="estimate70"></small><button type="button" id="copy70">复制文案</button></div></div>
        <p id="guide70" role="status">按你的想法在本机整理。缺少的细节会留给你自己补充。</p>`
      el('text').after(block)
      const shots=el('shots'),title=el('title'),select=el('length'),guide=el('guide')
      function estimate(){
        const script=shots.value.split('\n').filter(line=>/^口播/.test(line)&&!line.includes('【补一句】')).join('').replace(/口播|\s|\p{P}/gu,'')
        const seconds=Math.ceil(script.length/4)
        el('estimate').textContent=seconds?'口播约 '+seconds+' 秒'+(seconds>Number(select.value)?'，可以再精简一点。':'，试着读一遍。'):''
      }
      const read=()=>({title:title.value,script:shots.value,duration:Number(select.value)})
      function load(row){
        title.defaultValue=title.value=row?.title||''
        shots.defaultValue=shots.value=row?.script||''
        select.value=String(row?.duration||30)
        el('draft').hidden=!shots.value
        guide.textContent=shots.value?'脚本可以修改。开拍前，检查画面里有没有姓名、校牌或住址。':'按你的想法在本机整理。缺少的细节会留给你自己补充。'
        estimate()
      }
      el('make').onclick=()=>{
        const raw=el('text').value.trim()
        if(!raw){guide.textContent='先说说你想拍什么吧。';el('text').focus();return}
        if(shots.value&&!confirm('按现在的想法重新整理？这会替换当前文案，原始想法会保留。'))return
        const result=compose(raw,Number(select.value))
        title.value=result.title;shots.value=result.copy
        el('draft').hidden=false
        estimate();changed()
        guide.textContent=shots.value.includes('【补一句】')?'把「补一句」换成自己的经历，别把提示读出来。':'读一遍看看顺不顺口。拍摄时注意保护自己和同学的隐私。'
        el('draft').scrollIntoView({block:'nearest'})
      }
      el('copy').onclick=async()=>{
        try{
          await navigator.clipboard.writeText(title.value+'\n\n'+shots.value)
          guide.textContent='已复制。拍摄前请检查个人信息，拍到别人先征得同意。'
        }catch{shots.select();guide.textContent='选好了分镜，请手动复制。'}
      }
      block.addEventListener('input',()=>{estimate();changed()})
      select.onchange=()=>{if(shots.value)guide.textContent='时长已改变，点「整理拍摄文案」可以重新分配镜头时间。'}
      return {read,load,lock(value){block.querySelectorAll('button,input,textarea,select').forEach(x=>x.disabled=value)}}
    }
    function open(video=false){
      const questions=video?['你想拍什么？最想给大家看的是哪一幕？','先发生了什么，后来又发生了什么？','你想让看完视频的人记住什么？']:suggestions
      if(guard29.blocked)return guard29.crisis()
      cancel?.()
      const owner=who(),persist=permanent(),prefix=(video?'video_':'day_')+mode()+'_'
      if(!persist&&!temporary.has(owner))temporary.set(owner,{})
      const data=persist?(remember[storage]??={}):temporary.get(owner)
      ui11(video?'videoPage70':'diaryPage70',`<section id="diary70">
        <div class="heading70"><div><h1>我的一天</h1><p>每天三分钟，留住今天的小事。</p></div><button type="button" id="home70">返回应用中心</button></div>
        <div class="columns70"><article>
          <div class="date70"><strong id="date70"></strong><span id="mode70"></span></div>
          <section class="prompt70">
            <div><small id="step70">想一想</small><h2 id="ask70"></h2></div>
            <output id="timer70" aria-live="off" aria-label="本次录音剩余时间">3:00</output>
          </section>
          <div class="actions70">
            <button type="button" id="record70" class="green">开始口述</button>
            <button type="button" id="pause70" hidden>暂停</button>
            <button type="button" id="cancel70" hidden>取消录音</button>
            <button type="button" id="next70">换个问题</button>
          </div>
          <p id="status70" role="status"></p>
          <audio controls hidden id="play70" aria-label="回听本次录音"></audio>
          <label for="text70">日记正文</label>
          <textarea id="text70" rows="8" maxlength="6000" placeholder="说完会在这里显示文字。你也可以直接写下来。"></textarea>
          <div class="actions70"><small id="size70"></small><button id="delete70" type="button" hidden>删除这篇</button><button id="save70" class="green" type="button">保存日记</button></div>
          <small id="privacy70"></small>
        </article>
        <aside><div class="date70"><h2>日记本</h2><span id="count70"></span></div>
          <div id="history70"></div><div class="actions70" id="pages70"><button id="older70" type="button">更早</button><button id="newer70" type="button">较新</button></div>
        </aside></div>
      </section>`)
      const root=document.getElementById('diary70'),el=k=>root.querySelector('#'+k+'70')
      const body=el('text'),status=el('status'),startButton=el('record'),saveButton=el('save')
      const now=()=>dateKey(new Date())
      const blank=()=>'new'
      const shortDate=d=>d==='new'?now():d.slice(0,10)
      let day=blank(),source='',version='',page=0,prompt=0,busy=false,job=null,disposed=false,clip=''
      const valid=()=>!disposed && root.isConnected && owner===who() && !guard29.blocked
      let originalScript=''
      const editor=video?prepareVideo(root,el,()=>counter()):null
      const hasChanges=()=>body.value!==source || video&&JSON.stringify(editor.read())!==originalScript
      const key=()=>prefix+day
      root.pendingDraft73=()=>hasChanges()||!!job||busy
      const consent=()=>!hasChanges() || confirm('有还没保存的文字，确定放弃这次修改吗？')
      const message=t=>{status.textContent=t}
      const counter=()=>{
        el('size').textContent=body.value.trim().length+' / 6000 字'
        saveButton.disabled=body.value.length>6000||!!job||busy||!body.value.trim()||!hasChanges()
      }
      function historyList(){
        const days=Object.keys(data).filter(k=>k.startsWith(prefix)&&data[k]?.text).map(k=>k.slice(prefix.length)).sort().reverse()
        el('count').textContent=video?days.length+' 份作品':days.length?new Set(days.map(shortDate)).size+' 天 · '+days.length+' 篇':'从今天开始'
        const all=[...new Set([blank(),...days])]
        page=Math.min(page,Math.floor((all.length-1)/8))
        el('history').replaceChildren()
        for(const date of all.slice(page*8,page*8+8)){
          const row=document.createElement('button'),label=document.createElement('strong'),line=document.createElement('span')
          row.type='button'
          label.textContent=video?(date==='new'?'＋ 新建作品':data[prefix+date].date):date==='new'?'＋ 写新日记':(shortDate(date)===now()?'今天 · '+date.slice(5,10):shortDate(date))+(data[prefix+date].clock?'　'+data[prefix+date].clock:'')
          line.textContent=data[prefix+date]?.title||data[prefix+date]?.text?.slice(0,52)||(video?'说一个新的点子':'写下今天的故事')
          row.append(label,line)
          if(day===date)row.setAttribute('aria-current','date')
          row.onclick=()=>{if(!busy&&!job&&date!==day&&consent())load(date)}
          row.disabled=!!job||busy
          el('history').append(row)
        }
        el('pages').hidden=all.length<=8
        el('older').disabled=(page+1)*8>=all.length
        el('newer').disabled=!page
      }
      el('older').onclick=()=>{page++;historyList()}
      el('newer').onclick=()=>{page--;historyList()}
      function question(n){
        prompt=n%3
        el('step').textContent=video?['拍什么','怎么拍','说什么'][prompt]:['一件小事','当时的心情','给明天的话'][prompt]
        el('ask').textContent=questions[prompt]
      }
      function clearClip(){
        if(!clip)return
        el('play').pause()
        el('play').removeAttribute('src')
        el('play').hidden=true
        URL.revokeObjectURL(clip);clip=''
      }
      function refresh(){
        const running=job?.rec?.state==='recording'||job?.rec?.state==='paused'
        startButton.disabled=!!(busy||job&&!running)
        startButton.textContent=running?'结束并识别':body.value.trim()?'继续口述':'开始口述'
        el('pause').hidden=!running
        el('pause').textContent=job?.rec?.state==='paused'?'继续':'暂停'
        el('next').hidden=!!job
        el('cancel').hidden=!job
        el('cancel').textContent=job?.rec?.state==='inactive'?'取消识别':'取消录音'
        editor?.lock(!!job||busy)
        body.readOnly=!!job||busy
        el('delete').hidden=!source
        el('delete').disabled=!!job||busy
        el('home').disabled=!!job||busy
        counter()
        historyList()
      }
      function load(date){
        day=date
        const row=data[key()]
        body.defaultValue=body.value=source=row?.text||''
        version=row?.version||''
        editor?.load(row)
        originalScript=video?JSON.stringify(editor.read()):''
        el('date').textContent=video?(row?.date||'新的视频想法'):(day==='new'?'新日记 · ':shortDate(day)===now()?'今天 · ':'')+shortDate(day)
        el('mode').textContent=(mode()==='student'?'学生':'家长')+(persist?' · 本机保存':' · 仅本次')
        el('timer').textContent='3:00'
        el('privacy').textContent=persist?'只保存确认后的文字。家长和学生分开显示，使用同一家庭档案的人可能看到内容。':'本次练习不会写入家庭档案，刷新或离开本次会话后将清除。'
        saveButton.textContent=persist?(video?'保存作品':day==='new'?'保存日记':'保存修改'):'暂存本次'
        clearClip()
        question(0)
        message(source?'已经记下来了，还可以继续补充。':'想说多久都可以，最多三分钟。说完先核对文字，再保存。')
        refresh()
      }
      async function save(remove=false){
        if(!valid()||busy||job||(!remove&&(!body.value.trim()||!hasChanges()||body.value.length>6000)))return
        if(remove&&!confirm(video?'要删除这条拍摄想法和脚本吗？删除后无法恢复。':'删除 '+shortDate(day)+' 的这篇日记？删除后无法恢复。'))return
        busy=true;refresh()
        const when=new Date()
        const id=day==='new'?prefix+(video?'':dateKey(when)+'-')+when.getTime()+'-'+Math.random().toString(36).slice(2):key()
        const next={...(editor&&!remove?editor.read():{}),version:crypto.randomUUID?.()||Date.now()+'-'+Math.random(),
          text:remove?'':body.value.trim(),date:data[id]?.date||(day==='new'?dateKey(when):shortDate(day)),
          clock:data[id]?.clock||pad(when.getHours())+':'+pad(when.getMinutes())}
        try{
          if(persist){
            const write=async()=>{
              const latest=(await api('state?section=progress')).progress[storage]?.[id]
              if((latest?.version||'')!==version)throw Error('这份内容已在另一个窗口改过。请复制当前文字，再刷新查看。')
              if(!valid())throw Error('当前档案已切换，请重新打开日记。')
              const result=await api('progress',{[storage]:{[id]:next},expected73:{key:storage,field:'version',items:{[id]:version}}})
              if(!result)throw Error('还没保存成功，文字仍在这里，请重试。')
            }
            if(navigator.locks)await navigator.locks.request('diary-'+owner+id,write)
            else await write()
            if(!valid())return
            ;(prev[storage]??={})[id]=structuredClone(next)
          }
          data[id]=next
          page=0
          load(remove||!video?blank():id.slice(prefix.length))
          message(remove?'已删除。':persist?video?'保存好了！下次可以接着写。':'记下来了！已放入日记本，可以继续写下一篇。':'已暂存在这个页面，刷新后会清除。')
        }catch(e){message(e.message||'未能保存，请稍后重试。')}
        finally{busy=false;if(valid())refresh()}
      }
      function endMic(x){
        clearInterval(x.timer)
        if(x.rec && x.rec.state!=='inactive')x.rec.stop()
        x.stream?.getTracks().forEach(t=>t.stop())
      }
      function finish(text){
        const x=job
        job=null
        if(x){
          x.abort.abort()
          endMic(x)
          recording=false
          wake67.dictating(false)
        }
        if(valid()){
          message(text)
          el('timer').textContent='3:00'
          refresh()
        }
      }
      function elapsed(x){
        return x.used+(x.rec.state==='recording'?performance.now()-x.since:0)
      }
      async function begin(){
        if(!valid()||busy||active)return
        if(job){
          endMic(job)
          refresh()
          return
        }
        if(!enabled()||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder?.isTypeSupported('audio/webm')){
          message('麦克风不可用。你可以直接写，或使用设备输入法口述。');return
        }
        clearClip()
        const x=job={used:0,abort:new AbortController()}
        recording=true
        wake67.dictating(true)
        refresh()
        message('请允许浏览器使用麦克风。')
        try{
          x.stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true},video:false})
          if(job!==x||!valid()||document.hidden||!enabled()){endMic(x);if(job===x)finish('录音已取消。');return}
          const rec=x.rec=new MediaRecorder(x.stream,{mimeType:'audio/webm',audioBitsPerSecond:48000})
          const chunks=[]
          rec.ondataavailable=e=>{if(job===x&&e.data.size)chunks.push(e.data)}
          rec.onerror=()=>{if(job===x)finish('录音中断，之前的文字还在。可以再试一次。')}
          rec.onstop=async()=>{
            endMic(x)
            if(job!==x||!valid())return
            const blob=new Blob(chunks,{type:'audio/webm'})
            chunks.length=0
            clearClip()
            el('play').src=clip=URL.createObjectURL(blob)
            el('play').hidden=false
            refresh()
            message('正在本机整理成文字，可先回听这段录音。')
            const timeout=setTimeout(()=>x.abort.abort(),165000)
            try{
              const text=(await transcribe(blob,x.abort.signal)).trim()
              if(job!==x||!valid())return
              if(!text)throw Error('没有听清，请回听后重试或手动补充。')
              const value=[body.value.trimEnd(),text].filter(Boolean).join('\n')
              body.value=value
              body.scrollTop=body.scrollHeight
              finish(value.length>6000?'文字超过 6000 字，请先精简再保存。':video?'先核对你的想法，再点「整理拍摄文案」。':'说完啦！读一遍，确认是你想说的话，再保存。')
            }catch(e){if(job===x)finish('未能完整识别，可回听录音并手动补充。已有文字会保留。')}
            finally{clearTimeout(timeout)}
          }
          x.since=performance.now()
          x.first=prompt
          rec.start()
          refresh()
          message('正在录音。慢慢说，说完随时可以结束。')
          x.timer=setInterval(()=>{
            if(job!==x)return
            if(!valid()||!enabled()){finish('录音已停止。');return}
            const ms=elapsed(x)
            el('timer').textContent=duration(Math.max(0,Math.ceil((180000-ms)/1000)))
            if(ms>=180000){endMic(x);refresh()}
            else if(Math.floor(ms/60000)!==(x.minute||0)){x.minute=Math.floor(ms/60000);question(x.first+x.minute)}
          },200)
        }catch{if(job===x)finish('没有打开麦克风。请检查权限，也可以直接写。')}
      }
      function pause(){
        const x=job
        if(!x?.rec)return
        if(x.rec.state==='recording'){
          x.used=elapsed(x)
          x.rec.pause()
          x.stream.getAudioTracks().forEach(t=>t.enabled=false)
          message('录音已暂停。准备好后点「继续」。')
        }else if(x.rec.state==='paused'&&!document.hidden){
          x.stream.getAudioTracks().forEach(t=>t.enabled=true)
          x.since=performance.now();x.rec.resume()
          message('正在录音，接着刚才的话说吧。')
        }
        refresh()
      }
      el('pause').onclick=pause
      el('cancel').onclick=()=>finish('已取消，原来的文字还在。')
      el('next').onclick=()=>question(prompt+1)
      el('home').onclick=()=>{if(consent())openPath13('apps')}
      el('delete').onclick=()=>save(true)
      body.oninput=()=>{counter();if(!busy&&!job)message(hasChanges()?'文字还未保存，核对后再保存。':'');startButton.textContent=body.value.trim()?'继续口述':'开始口述'}
      saveButton.onclick=()=>save(false)
      startButton.onclick=begin
      function hidden(){
        if(!document.hidden||!job)return
        if(!job.rec)finish('已取消打开麦克风。')
        else if(job.rec.state==='recording')pause()
      }
      const observer=new MutationObserver(()=>{if(!valid())dispose()})
      function dispose(){
        if(disposed)return
        disposed=true
        observer.disconnect()
        document.removeEventListener('visibilitychange',hidden)
        window.removeEventListener('pagehide',dispose)
        finish('')
        clearClip()
        cancel=null
      }
      cancel=dispose
      observer.observe(document.getElementById('root'),{subtree:true,childList:true})
      document.addEventListener('visibilitychange',hidden)
      window.addEventListener('pagehide',dispose)
      load(blank())
      if(!guard29.saved()&&!guard29.visitor){
        guard29.consent(()=>{if(root.isConnected)open(video)})
        const title=document.querySelector('#consent29 h2')
        if(title)title.textContent=video?'拍摄文案怎么保存':'口述日记怎么保存'
      }
    }
    async function transcribe(blob,signal){
      const ctx=new AudioContext({sampleRate:16000})
      let samples
      try{samples=(await ctx.decodeAudioData(await blob.arrayBuffer())).getChannelData(0)}
      finally{await ctx.close()}
      const parts=[]
      // Windows dictation accepts at most a minute per call. Split near a pause.
      for(let offset=0;offset<samples.length;){
        let end=Math.min(samples.length,offset+960000)
        if(end<samples.length){
          const limit=end-96000
          let quiet=Infinity
          for(let pos=end-1600;pos>limit;pos-=800){
            let energy=0
            for(let i=pos;i<pos+1600;i++)energy+=samples[i]**2
            if(energy<quiet){end=pos+800;quiet=energy}
            if(energy<.0001)break
          }
        }
        const size=end-offset
        if(size<=800)break
        const raw=new Uint8Array(size*2),pcm=new DataView(raw.buffer)
        let peak=0
        for(let i=0;i<size;i++){
          const value=samples[offset+i]
          peak=Math.max(peak,Math.abs(value))
          pcm.setInt16(i*2,Math.round(Math.max(-1,Math.min(1,value))*32767),true)
        }
        offset=end
        if(peak<.003)continue
        const blocks=[]
        for(let i=0;i<raw.length;i+=8192)blocks.push(String.fromCharCode(...raw.subarray(i,i+8192)))
        const res=await fetch('/api/speech',{method:'POST',headers:{'X-Tutor':'local','Content-Type':'application/json'},
          body:JSON.stringify({pcm:btoa(blocks.join(''))}),signal})
        const line=await res.json()
        if(!res.ok||!line.text)throw Error('请回听核对')
        parts.push(line.text)
      }
      return parts.join('\n')
    }
    return {open,transcribe,get recording(){return recording}}
  })()
  window.diary70=diary70

  // RC003 reports keyboard events. The browser cannot distinguish them from a keyboard.
  const remote72=(()=>{
    const pref='familydesk.remote72.key'
    const supported=()=>!!(window.isSecureContext && window.AudioContext && navigator.mediaDevices?.getUserMedia &&
      window.MediaRecorder?.isTypeSupported('audio/webm') && !document.documentElement.dataset.container &&
      ['localhost','127.0.0.1','[::1]'].includes(location.hostname))
    const usable=k=>/^(F(?:[45789]|10|1[3-9]|2[0-4])|ContextMenu|MediaPlayPause)$/.test(k)
    let key='F5',owner='',held=null,learn=null,ticker=null,current=null
    try{const saved=localStorage.getItem(pref);if(usable(saved))key=saved}catch{}
    const el=id=>document.getElementById(id+'72')
    function status(text){
      const badge=document.getElementById('mic23')
      if(badge){
        if(owner)badge.dataset.remote72=key
        else delete badge.dataset.remote72
      }
      if(!el('remote'))return
      const enabled=!!owner
      const allow=!!wake67.identity()&&supported()
      const button=el('power')
      button.disabled=!enabled&&!allow
      button.textContent=enabled?'关闭遥控器':'启用遥控器'
      button.setAttribute('aria-pressed',String(enabled))
      el('remote').dataset.on=String(enabled)
      el('mode').textContent=enabled?'本窗口已启用':'未启用'
      el('key').textContent=key
      el('learn').textContent=learn?'取消试按':'更换按键'
      el('reset').hidden=key==='F5'
      el('learn').disabled=!!held
      el('reset').disabled=!!held
      el('info').textContent=!allow?'请在本机 Edge 或 Chrome 中打开家有同桌，确认已启用语音输入。':
        text||(enabled?'按住 '+key+'，看到「正在听」后说话，松开识别。':'启用前可以试按 '+key+'，只检测按键，不会录音。')
    }
    function choose(value){
      disable()
      key=value
      try{localStorage.setItem(pref,key)}catch{return status('仅本页使用此按键，请重新启用。')}
      status('已选 '+key+'。请重新启用遥控器。')
    }
    function cancel(){
      const c=current
      held=current=null
      if(c)c.cancel()
      learn=null
    }
    function disable(){
      owner=''
      clearInterval(ticker)
      cancel()
      status()
    }
    function check(){
      if(owner&&owner!==wake67.identity())disable()
    }
    function open(){
      if(guard29.blocked)return guard29.crisis()
      learn=null
      ui11('remotePage72',`<section id="remote72">
        <div class="heading72"><h1>小米遥控器</h1><button id="back72" type="button">返回硬件接入</button></div>
        <div class="panel72">
          <section class="intro72">
            <div class="state72"><span id="mode72"></span><span>电脑麦克风</span></div>
            <h2>按住说话，松开识别</h2>
            <p>点进输入框就能听写，核对后再插入。点一下空白处，可以说「打开自备资料」「打开单词陪练」或「播放一首英文歌」。</p>
            <div class="buttons72"><button id="power72" type="button" class="green"></button><kbd id="key72"></kbd><button id="learn72" type="button"></button><button id="reset72" type="button">恢复 F5</button></div>
            <p id="info72" role="status"></p>
          </section>
          <section class="try72"><h2><label for="trial72">试说一句</label></h2>
            <textarea id="trial72" rows="3" placeholder="点这里，再按住语音键说说今天最开心的事。"></textarea>
            <p>试写内容不会保存。按 Esc 可取消录音。</p>
          </section>
        </div>
        <section class="guide72"><h2>第一次连接</h2>
          <ol><li>打开 Windows 设置，进入「蓝牙和设备」，选择「添加设备」中的蓝牙。</li>
          <li>小米蓝牙遥控器 2 Pro（RC003）通常可按住主页键和菜单键约 3 秒，灯闪后选择 MI RC 或 Xiaomi Bluetooth Remote 2 Pro。以设备说明书为准。</li>
          <li>在本页按一次语音键，检查能否收到按下和松开。启用后如有权限提示，请先允许使用电脑麦克风，再按住重试。</li></ol>
          <p>遥控器只负责按键，收音用电脑麦克风。键盘同名键也会生效，刷新可用 Ctrl + R。仅在当前窗口前台使用，刷新或切换孩子后需重新启用。每段最多 60 秒。</p>
        </section></section>`)
      el('back').onclick=()=>openPath13('hardware')
      el('power').onclick=()=>{
        if(owner)return disable()
        if(!supported()||!wake67.identity())return status()
        cancel()
        owner=wake67.identity()
        ticker=setInterval(check,350)
        status()
      }
      el('learn').onclick=()=>{
        if(learn){learn=null;status();return}
        disable()
        learn=el('remote')
        status('请按下并松开新按键。支持 F4、F5、F7 至 F10、F13 至 F24、菜单键和播放暂停键。')
      }
      el('reset').onclick=()=>choose('F5')
      status()
    }
    function consume(e){e.preventDefault();e.stopImmediatePropagation()}
    function down(e){
      if(!e.isTrusted||!e.code)return
      const code=e.code
      if(held&&code===held.code){consume(e);return}
      if(e.ctrlKey||e.altKey||e.metaKey||e.shiftKey||e.isComposing||document.hidden)return
      if(learn&&!learn.isConnected)learn=null
      if(learn){
        if(code==='Escape'){consume(e);learn=null;status();return}
        if(!usable(code)){
          if(!e.target?.matches('input,textarea'))status('请选功能键，例如 F5 或 F8。字母、方向键和确认键保留原用途。')
          return
        }
        consume(e)
        if(!e.repeat&&!held){held={code,learn:true};status('收到 '+code+'，松开完成设置。')}
        return
      }
      if(code!==key||(!owner&&!el('remote')))return
      check()
      consume(e)
      if(e.repeat||held)return
      if(!owner){
        if(el('remote')){held={code,test:true};status('已按下 '+code+'，请松开。')}
        return
      }
      const target=e.target
      if(active||diary70.recording||current)return
      const field=valid(target)&&target.getClientRects().length?target:null
      if(!field&&(target?.matches('input,textarea,select,[contenteditable=true]')||target?.isContentEditable||
        document.querySelector('dialog[open]')||target?.closest('[data-no-voice]')))return
      const c=held=current={code,owner,
        ok:()=>owner===c.owner&&owner===wake67.identity()&&!document.hidden&&current===c,
        done:()=>{if(current===c)current=null;if(held===c)held=null;status()},
        recognized:text=>field||!c.ok()?null:wake67.remoteAction(text)
      }
      status('已按下 '+code+'，正在打开麦克风…')
      try{start(field,true,c)}finally{if(!c.cancel)c.done()}
    }
    function up(e){
      if(!e.isTrusted||!held||e.code!==held.code)return
      consume(e)
      const c=held
      held=null
      if(c.learn){
        if(learn?.isConnected)choose(c.code)
        learn=null
      }else if(c.test)status('已收到 '+c.code+' 的按下和松开。现在可以启用遥控器。')
      else if(c.ok()){c.release();status('已松开 '+c.code+'。')}
      else c.cancel()
    }
    function bind(doc){
      doc.defaultView.addEventListener('keydown',down,true)
      doc.defaultView.addEventListener('keyup',up,true)
    }
    function interrupt(){
      if(current||held||learn){cancel();status('本次操作已取消。回到页面后可以重新按住说话。')}
    }
    window.addEventListener('blur',interrupt)
    document.addEventListener('visibilitychange',()=>{if(document.hidden)interrupt()})
    window.addEventListener('pagehide',disable)
    window.addEventListener('hashchange',interrupt)
    function mount(d){
      check()
      if(!owner)return
      const b=document.createElement('button')
      b.type='button'
      b.className='off72'
      b.textContent='关闭遥控器 · '+key
      b.onclick=()=>{disable();b.remove()}
      d.append(b)
    }
    return {open,bind,mount}
  })()
  window.remote72={open:remote72.open}
  window.familyVoice56={bind,finish,start:()=>start(last,false),leave:()=>{last=null;finish()}}
  window.addEventListener('pagehide',finish)
  window.addEventListener('hashchange',finish)
  bind(document)
})()

;// Capture browser Back before the route handler replaces a draft with a new page.
// No draft text is copied into history or browser storage.
window.familyDraft73=(()=>{
  function dirty(){
    for(const node of document.querySelectorAll('dialog[open],#diary70,#practice73')){
      if(node.pendingDraft73?.())return true
    }
    const input=document.querySelector('#practice73 #reference73')
    if(input&&(input.value.trim()||document.querySelector('#title73')?.value.trim()))return true
    for(const field of document.querySelectorAll('#root .recite68 textarea')){
      if(field.value.trim()&&!field.closest('details').querySelector('.metrics68'))return true
    }
    return false
  }
  const allow=()=>!dirty()||confirm('还有没保存或没核对的文字。确定放弃并离开吗？')
  let traversal
  window.navigation?.addEventListener('navigate',event=>{
    traversal=null
    if(event.navigationType!=='traverse'||!event.hashChange||!event.cancelable||!dirty())return
    if(!allow()){
      event.preventDefault()
      return
    }
    traversal={from:location.href,to:event.destination.url}
  })
  function route(e){
    if(e.oldURL===e.newURL||!e.oldURL)return true
    const accepted=traversal?.from===e.oldURL&&traversal?.to===e.newURL
    traversal=null
    if(!accepted&&!allow()){
      e.stopImmediatePropagation()
      history.pushState(null,'',e.oldURL)
      return false
    }else for(const d of document.querySelectorAll('dialog.lessonPlan73[open]'))d.close()
    return true
  }
  addEventListener('beforeunload',e=>{
    if(!dirty())return
    e.preventDefault()
    e.returnValue=true
  })
  function switchRole(){
    const root=document.getElementById('root')
    const reset=root?.querySelector('.return73,#practice73,#diary70,#notes66,#dash25,.recite68')||
      ['records','todo','calendar','studyNotes','review','week','plan','study','diary70','practice73','video70'].includes(current13)
    document.querySelectorAll('dialog:is(.lessonPlan73,.notes66)[open]').forEach(d=>d.close())
    if(!reset)return
    root.replaceChildren()
    history.replaceState(null,'','#dashboard')
    openPath13('dashboard',false)
  }
  return {allow,switchRole,route,dirty}
})()

;window.fdTimeline73=(()=>{
  function open(){
    const d=document.createElement('dialog'),bar=document.createElement('header')
    d.id='map73';d.setAttribute('aria-label','系统思维导图')
    const close=document.createElement('button')
    close.textContent='关闭';close.onclick=()=>d.close()
    bar.append('系统思维导图',close)
    const frame=document.createElement('iframe')
    frame.title='家有同桌功能导航和系统架构';frame.sandbox='allow-scripts allow-modals'
    frame.srcdoc="\u003c!doctype html>\n\u003chtml lang=\"zh-CN\">\n\u003chead>\n\u003cmeta charset=\"utf-8\">\n\u003cmeta name=\"viewport\" content=\"width=device-width,initial-scale=1\">\n\u003ctitle>家有同桌 · 系统思维导图\u003c/title>\n\u003cstyle>\n/* 家有同桌 · 两个入口共用。仅定义变量，不改变旧版布局。 */\n:root {\n  --jt-brand: #116051;\n  --jt-brand-hover: #0B4D41;\n  --jt-brand-soft: #E1EDE4;\n  --jt-paper: #FAF9F4;\n  --jt-surface: #FFFFFF;\n  --jt-ink: #1D3230;\n  --jt-muted: #526560;\n  --jt-line: #DCE4DF;\n  --jt-control: #71847F;\n  --jt-data: #3952D1;\n  --jt-data-soft: #EBEFFF;\n  --jt-reward: #FFDA65;\n  --jt-reward-ink: #493500;\n  --jt-success: #116051;\n  --jt-warning: #8A4F08;\n  --jt-danger: #B32C28;\n  --jt-focus: #3454D1;\n  --jt-sans: \"PingFang SC\",\"Microsoft YaHei\",\"Noto Sans CJK SC\",system-ui,sans-serif;\n  --jt-serif: \"STZhongsong\",\"Songti SC\",\"Noto Serif CJK SC\",serif;\n  --jt-math: \"Cambria Math\",\"STIX Two Math\",serif;\n  --jt-title: 1.875rem;\n  --jt-section: 1.25rem;\n  --jt-body: 1rem;\n  --jt-reading: 1.125rem;\n  --jt-meta: .875rem;\n  --jt-note: .8125rem;\n  --jt-s1: 4px;\n  --jt-s2: 8px;\n  --jt-s3: 12px;\n  --jt-s4: 16px;\n  --jt-s5: 20px;\n  --jt-s6: 24px;\n  --jt-s8: 32px;\n  --jt-s10: 40px;\n  --jt-gutter: 32px;\n  --jt-hit: 44px;\n  --jt-radius: 8px;\n  --jt-panel: 14px;\n  --jt-fast: 120ms;\n  --jt-enter: 200ms;\n  --jt-ease: cubic-bezier(.2,0,0,1);\n}\n@media(max-width:1023px){:root{--jt-gutter:24px;--jt-title:1.625rem}}\n@media(max-width:599px){:root{--jt-gutter:16px;--jt-title:1.5rem;--jt-section:1.125rem}}\n@media(prefers-reduced-motion:reduce){:root{--jt-fast:0ms;--jt-enter:0ms}}\n\n*{box-sizing:border-box}\nbody{margin:0;color:var(--jt-ink);font:var(--jt-body)/1.6 var(--jt-sans);background:var(--jt-paper)}\nmain{max-width:calc(1280px + var(--jt-gutter) * 2);margin:auto;padding:var(--jt-s5) var(--jt-gutter)}\nh1,h2,p{margin:0}\nheader,nav,.row,summary,.small{display:flex;align-items:center;gap:var(--jt-s4);flex-wrap:wrap}\nheader{justify-content:space-between}\nh1{font-size:var(--jt-title);line-height:1.35;letter-spacing:.03em}\nlabel{display:flex;align-items:center;gap:var(--jt-s2);font-weight:600;max-width:100%}\nbutton,input{min-height:var(--jt-hit);font:inherit;border:1px solid var(--jt-control);border-radius:var(--jt-radius);background:var(--jt-surface);color:inherit;padding:6px 14px}\nbutton,summary{cursor:pointer}\nbutton{font-weight:600}\ninput{min-width:0;width:16rem;max-width:100%;font-weight:400}\ninput::placeholder,small,.muted,.small{color:var(--jt-muted)}\n:focus-visible{outline:3px solid var(--jt-focus);outline-offset:2px}\nnav{margin:16px 0 12px;gap:8px;border-bottom:1px solid var(--jt-line);align-items:baseline}\nnav button{border:0;border-radius:0;border-bottom:3px solid transparent;background:none;padding:8px 12px}\nnav button[aria-pressed=true]{border-color:var(--jt-brand);color:var(--jt-brand);font-weight:700}\n#notice{margin-left:auto;color:var(--jt-muted);font-size:.9rem}\n.row{gap:12px;max-width:100%}\n.row label{flex:1;min-width:0;white-space:nowrap}\n[hidden]{display:none!important}\n.map,.list,#results{background:var(--jt-surface);border:1px solid var(--jt-line);border-radius:14px}\n.map{position:relative}\nsvg{display:block;height:auto;width:100%}\n.map button{position:absolute;padding:0;border:0;border-radius:4px;background:transparent;min-height:0}\n.map button:hover,.map button:focus-visible{box-shadow:inset 0 0 0 2px var(--jt-brand);background:color-mix(in srgb,var(--jt-brand) 5%,transparent)}\n.list{display:none}\ndetails+details,#results button+button{border-top:1px solid var(--jt-line)}\nsummary{list-style:none;padding:16px;min-height:48px;gap:8px;font-size:1.125rem;font-weight:700}\nsummary::-webkit-details-marker{display:none}\nsummary:before{content:attr(data-n);font-weight:600;font-size:.875rem;color:var(--jt-brand);font-variant-numeric:tabular-nums}\nsummary:after{content:'＋';margin-left:auto;color:var(--jt-brand)}\ndetails[open] summary:after{content:'−'}\ndetails[open] summary{background:var(--jt-brand-soft)}\nsummary small{font-size:.875rem;font-weight:400}\n.list button,#results button{text-align:left;display:grid;grid-template-columns:minmax(8em,auto) 1fr auto;align-items:center;gap:8px;width:100%;min-height:52px;border:0;border-radius:0;padding:12px 16px}\n.list button+button{border-top:1px solid var(--jt-line)}\n.list button:after,#results button:after{content:'›';font-size:20px;color:var(--jt-brand)}\n.list button:hover,#results button:hover,nav button:hover{background:var(--jt-brand-soft)}\nbutton small{font-size:var(--jt-meta);font-weight:400}\n#results p{padding:20px}\n.small{font-size:var(--jt-meta);margin:12px 0;justify-content:space-between}\ndialog{width:min(480px,calc(100% - 32px));padding:24px;border:0;border-radius:14px;background:var(--jt-surface);color:var(--jt-ink);margin:auto}\ndialog::backdrop{background:color-mix(in srgb,var(--jt-ink) 45%,transparent)}\ndialog h2{font-size:var(--jt-section);margin:8px 0 12px}\ndialog p{font-size:var(--jt-reading);line-height:1.8}\ndialog small{font-weight:600;color:var(--jt-brand);font-size:var(--jt-meta)}\ndialog form{text-align:right;margin-top:20px}\ndialog button{background:var(--jt-brand);color:var(--jt-surface);border:none;min-width:100px}\n@media screen and (max-width:72rem), screen and (pointer:coarse){\n .map{display:none}.list{display:block;overflow:hidden}\n}\n@media screen and (max-width:44rem){\n .row{width:100%}label input{flex:1}.row button{padding:6px 9px}\n nav #notice{margin:0 0 8px 0;width:100%}\n .list button,#results button{grid-template-columns:minmax(0,1fr) auto;gap:0}\n .list button:after,#results button:after{grid-area:1/2/3/3}\n summary{display:grid;grid-template-columns:auto 1fr auto;gap:0 10px}\n summary small{grid-column:2}\n summary:after{grid-area:1/3/3/4}\n}\n@page{size:A3 landscape;margin:8mm}\n@media print{\n body{background:white;-webkit-print-color-adjust:exact;print-color-adjust:exact}\n main{padding:0;max-width:none}\n header,nav,dialog,.list,#results,.small,.map button{display:none!important}\n main>section.sheet[hidden],section.sheet{display:block!important}\n .sheet+.sheet{break-before:page}\n .map{display:block;border:0}\n}\n\u003c/style>\n\u003c/head>\u003cbody>\n\u003cmain>\n\u003cheader>\n\u003ch1>系统思维导图\u003c/h1>\n\u003cdiv class=\"row\">\u003clabel for=\"query\">查找\u003cinput id=\"query\" type=\"search\" placeholder=\"试试「背诵」「手机」\">\u003c/label>\u003cbutton id=\"print\">打印两页\u003c/button>\u003c/div>\n\u003c/header>\n\u003cnav aria-label=\"思维导图\">\u003cbutton id=\"features\" aria-pressed=\"true\">功能导航\u003c/button>\u003cbutton id=\"system\" aria-pressed=\"false\">系统架构\u003c/button>\u003cspan id=\"notice\" role=\"status\">\u003c/span>\u003c/nav>\n\u003csection id=\"results\" aria-label=\"两张图中的搜索结果\" hidden>\u003c/section>\n\u003cfooter class=\"small\">\u003cspan>家有同桌 FamilyDesk　·　2026.12.18\u003c/span>\u003cspan>含本地测试中的功能。教材和资源按需准备，W 版专家需要另行授权。\u003c/span>\u003c/footer>\n\u003c/main>\n\u003cdialog aria-labelledby=\"detail\">\u003csmall>\u003c/small>\u003ch2 id=\"detail\">\u003c/h2>\u003cp>\u003c/p>\u003cform method=\"dialog\">\u003cbutton autofocus>返回导图\u003c/button>\u003c/form>\u003c/dialog>\n\u003cscript>\n'use strict'\nconst maps = [\n {\n  \"name\": \"功能导航\",\n  \"summary\": \"七个主栏目和常用的跨栏目操作\",\n  \"sections\": [\n   {\n    \"group\": \"全局看板\",\n    \"sub\": \"今天先做什么\",\n    \"leaves\": [\n     [\n      \"学习概览\",\n      \"看计划和进度\",\n      \"看学习驾驶舱、近期练习趋势和学科分布，接着上次的题往下讲。\"\n     ],\n     [\n      \"今日学习\",\n      \"练习与到期复测\",\n      \"先独立尝试，再按需要查看提示。到期的内容可以回到原题复测。\"\n     ],\n     [\n      \"学习待办\",\n      \"按知识点安排\",\n      \"在「全局看板 → 学习待办 → 按知识点安排」填写主题和日期。挑选笔记、课文、试卷、原题、视频、英文歌或单词，排好顺序，点「加入学习待办」。打开一项，练完点「返回陪学清单」再打勾。每份最多 12 项。日历与任务看板可查看进度。\"\n     ],\n     [\n      \"学习链接\",\n      \"收藏常用课程\",\n      \"按类别整理常用课程和网站，方便下次打开。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"试卷与试题\",\n    \"sub\": \"从一道题开始\",\n    \"leaves\": [\n     [\n      \"导入试卷\",\n      \"照片、PDF、Word\",\n      \"导入整卷和配套答案，检查学科、年级、分题和图片范围。\"\n     ],\n     [\n      \"导入试题\",\n      \"粘贴或拍照\",\n      \"一道或多道题都能录。先核对识别的题干、题号和答案，再备课。\"\n     ],\n     [\n      \"我的试卷\",\n      \"回看原题和答案\",\n      \"选择试卷，按题号或知识点查找。题目旁点「关联学习」，就能把这道原题和笔记、视频等内容放进一份陪学清单。\"\n     ],\n     [\n      \"进入讲题\",\n      \"提问、提示、变式\",\n      \"先听孩子讲思路，再逐步提示。讲完换一道题，看看能否独立完成。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"错题复习\",\n    \"sub\": \"找出卡在哪一步\",\n    \"leaves\": [\n     [\n      \"错题本\",\n      \"错因与独立复练\",\n      \"收录错题时记下错因。展开「薄弱点诊断」可按学科、年级和考点找待复练题，回到原题或换一道变式。\"\n     ],\n     [\n      \"知识地图\",\n      \"按考点找题\",\n      \"按学科和考点回看练习情况。应用中心的数学知识地图还可返回对应原题。\"\n     ],\n     [\n      \"记忆训练\",\n      \"备课与复习计划\",\n      \"按错因和可用时间选题，安排到期复习。需要时可以打印练习单。\"\n     ],\n     [\n      \"练习包编审\",\n      \"初测、专练、复测\",\n      \"家长从错题本的「更多」进入。记录错因，独立编题，逐题审校，核对来源、授权范围和脱敏情况后再导出。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"学科资料\",\n    \"sub\": \"从教材找到练习\",\n    \"leaves\": [\n     [\n      \"教材库\",\n      \"年级、版本与册次\",\n      \"按学科选择对应教材，目录不符时可更换版本。完整教材和配套资料需自行准备。\"\n     ],\n     [\n      \"笔记与资料\",\n      \"课件生成讲义\",\n      \"导入课件或写笔记，勾选后生成提纲、易错提醒和自测题，可导出 Word、Markdown 或打印。打开笔记点「安排复习」可加入陪学清单，也可以直接选「用来背诵」或「练口语」。\"\n     ],\n     [\n      \"考点动画\",\n      \"互动图解与试题\",\n      \"拖动图形、调整参数，再查关联题目。也可以从「试题讲解」按题查找。\"\n     ],\n     [\n      \"学习资源中心\",\n      \"资源包与挂载\",\n      \"下载、更新、卸载或离线导入资源包。挂载文件夹后，核对学科、教材和章节，确认激活。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"成绩与成长\",\n    \"sub\": \"看见每次进步\",\n    \"leaves\": [\n     [\n      \"成绩管理\",\n      \"目标与得分趋势\",\n      \"手动录入、导入表格，或从试卷和学校截图识别。核对后记录，按同学科得分率比较。\"\n     ],\n     [\n      \"考试中心\",\n      \"考前冲刺与复盘\",\n      \"按周测、月考、期中或期末查看场次。考前按日期和范围倒排复习，考后回顾各科表现。\"\n     ],\n     [\n      \"学情报告\",\n      \"家庭周报与海报\",\n      \"结合学习记录、复练情况和成绩回看一周。选择时间范围，还能生成「盘点来时路」长图。\"\n     ],\n     [\n      \"成长记录\",\n      \"喜报、勋章与心愿\",\n      \"同科进步、满分或达成目标可触发喜报。回看独立答对、订正和复述的过程，记录约好的心愿。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"应用中心\",\n    \"sub\": \"随手打开学习工具\",\n    \"leaves\": [\n     [\n      \"启发辅导\",\n      \"从问题回到思路\",\n      \"从一题或一个知识点开始提问。数学知识地图可以帮助定位相关考点。\"\n     ],\n     [\n      \"背诵与口语\",\n      \"添加材料与记录\",\n      \"到「应用中心 → 背诵与口语 → 添加材料」选背诵或口语跟读。拍照、上传图片或文档、粘贴原文，核对后点「保存并练习」。选「加入今日待办」练当前段，或点「关联学习资料」将课文加入陪学清单。结果可在「练习记录」和「成绩与成长 → 学习记录」回看。\"\n     ],\n     [\n      \"口述创作\",\n      \"日记与视频文案\",\n      \"「我的一天」每次可口述三分钟。保存后清空正文，同一天可以再写一篇。从日记本打开旧文修改。「口述写文案」按 15 秒、30 秒或 60 秒整理分镜、画面和口播。\"\n     ],\n     [\n      \"应用市场\",\n      \"开发者与技能库\",\n      \"在「应用中心」查看官方应用、我的应用、公开市场和开发者。开发者可套用词卡、多页课程模板，校验并预览，下载 JSON 留底后再决定是否投稿。另可打开技能库，或在 W 版授权专家。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"系统设置\",\n    \"sub\": \"管理全家的使用方式\",\n    \"leaves\": [\n     [\n      \"账号与显示\",\n      \"家庭档案与偏好\",\n      \"用昵称建档，设置年级、学期和目标。多个孩子分别记录错题、成绩与学习进度。\"\n     ],\n     [\n      \"模型与连接\",\n      \"AI 连接与自检\",\n      \"按需配置本机模型或腾讯 IMA，用环境自检确认服务状态，授权前核对资料范围。部分版本的入口叫「模型与知识库」和「AI 助手授权」。\"\n     ],\n     [\n      \"讲题与复习\",\n      \"学习记忆\",\n      \"按学科记录孩子易错的地方和喜欢的讲法，辅导时回看对应提醒。\"\n     ],\n     [\n      \"功能清单\",\n      \"日志与客户端设置\",\n      \"从「系统设置 → 功能清单」或「更新日志」打开系统思维导图。桌面版另有「系统设置 → 客户端设置」，可在「服务与设备」分组找到。浏览器里没有桌面窗口选项。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"语音与手机\",\n    \"sub\": \"跨栏目操作\",\n    \"leaves\": [\n     [\n      \"语音唤醒\",\n      \"你好，同桌\",\n      \"点顶部麦克风开启语音唤醒。说「你好，同桌」，听到「在呢」后说「打开背诵练习」或「打开口语练习」。也可以点歌或朗诵本机已有的文章。没听清时，请看提示再唤醒一次。\"\n     ],\n     [\n      \"小米遥控器\",\n      \"硬件接入\",\n      \"蓝牙配对后，打开「系统设置 → 硬件接入 → 小米遥控器」，点「设置遥控器」。启用后按住语音键说话，电脑麦克风收音，松开识别。也可用 F5 试按。输入框内先核对文字，其他地方可以说打开栏目的口令。\"\n     ],\n     [\n      \"手机联动\",\n      \"同一网络扫码练习\",\n      \"家长从学习资源中心选孩子和练习包，扫码连接。进度回到电脑，完成标记和独立答对分开记录。\"\n     ],\n     [\n      \"拍照传回\",\n      \"电脑端核对再导入\",\n      \"手机拍题或选照片，电脑端预览，再加入试题或试卷。W 版还可以转入拍题批改。\"\n     ]\n    ]\n   }\n  ]\n },\n {\n  \"name\": \"系统架构\",\n  \"summary\": \"家庭学习资料如何流转\",\n  \"sections\": [\n   {\n    \"group\": \"使用入口\",\n    \"sub\": \"同一家庭的不同设备\",\n    \"leaves\": [\n     [\n      \"本地版\",\n      \"独立学习\",\n      \"在本机打开试卷、讲题和复习，基础练习不依赖 WorkBuddy。\"\n     ],\n     [\n      \"WorkBuddy\",\n      \"授权后使用专家\",\n      \"W 版保留家庭学习功能。相同 Windows 用户在配对后可共用学习库，原有独立库保留原位置。\"\n     ],\n     [\n      \"手机浏览器\",\n      \"限时扫码连接\",\n      \"电脑端主动开启，限同一可信家庭网络。结束配对后旧连接失效。\"\n     ],\n     [\n      \"Docker\",\n      \"单独部署\",\n      \"使用家庭密码和独立数据卷。容器中的资料和 Windows 家庭学习库需要分别管理。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"家庭身份\",\n    \"sub\": \"当前在陪谁学习\",\n    \"leaves\": [\n     [\n      \"孩子档案\",\n      \"昵称与学段\",\n      \"年级可从一年级选到高三。可选择的年级和已提供的教材内容分开管理。\"\n     ],\n     [\n      \"教材偏好\",\n      \"版本和学期\",\n      \"按孩子选择学科和教材，导入试卷时核对年级和学期。\"\n     ],\n     [\n      \"使用模式\",\n      \"家长和学生\",\n      \"家长和学生按模式使用各自的入口。陪学清单按孩子和模式分别保存，切回创建时的孩子与模式可继续。管理、授权和公开练习包编审由家长操作。\"\n     ],\n     [\n      \"保存选择\",\n      \"留档或临时使用\",\n      \"适用页面可选择仅本次使用。已有档案、原卷和成绩仍按各自的保存规则管理。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"输入与识别\",\n    \"sub\": \"先核对再使用\",\n    \"leaves\": [\n     [\n      \"文档与截图\",\n      \"试题、成绩和课文\",\n      \"添加背诵或口语材料时，可上传 PDF、DOCX、TXT、Markdown，或粘贴文字、截图。图片和扫描页要用本机文字识别组件。请对照原件检查数字、标点和分段。\"\n     ],\n     [\n      \"唤醒与听写\",\n      \"本机语音处理\",\n      \"唤醒词在本机识别。听到「在呢」后说要打开的栏目。未命中快捷口令时可借助本机听写。按键听写和持续唤醒可以分别启用。\"\n     ],\n     [\n      \"笔记与课件\",\n      \"提取可读文字\",\n      \"笔记、课件和批注按孩子与模式显示，生成讲义时保留出处。\"\n     ],\n     [\n      \"照片收件\",\n      \"手机传到电脑\",\n      \"家长先预览照片，再接收或丢弃，未经确认的照片不直接成为试题。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"辅导服务\",\n    \"sub\": \"把资料用在一道题上\",\n    \"leaves\": [\n     [\n      \"本机备课\",\n      \"原题与分步引导\",\n      \"围绕核对过的题干和答案准备提问、提示和变式练习，家长可以检查讲解。\"\n     ],\n     [\n      \"学科工具\",\n      \"听歌与分句跟读\",\n      \"在「听英文歌」添加自己有权使用的音频和歌词。公开源码没有预装音乐和离线示范。本机另配的「听歌学英语」可分开听真人演唱和分句跟读，配对的 W 版也可使用。\"\n     ],\n     [\n      \"外部知识库\",\n      \"按需连接 IMA\",\n      \"开启前确认向外部服务发送的关键词和资料范围，敏感内容先脱敏。\"\n     ],\n     [\n      \"W 版专家\",\n      \"批改与组卷\",\n      \"通过家长授权的连接协助拍题批改、整卷核对、练习组卷和生成家长报告。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"资源管理\",\n    \"sub\": \"资料和进度分开\",\n    \"leaves\": [\n     [\n      \"本机文件\",\n      \"试卷、图片和音频\",\n      \"自备资料和家庭学习库分开保存，换机时记得备份音频、歌词和原卷等自备文件。\"\n     ],\n     [\n      \"学习资源包\",\n      \"在线更新与离线导入\",\n      \"资源按包和版本管理。卸载包后，同版本重新安装可接续原进度。\"\n     ],\n     [\n      \"只读挂载\",\n      \"核对后激活\",\n      \"原件留在选定文件夹，系统登记目录和匹配结果。换机后需要重新授权。\"\n     ],\n     [\n      \"应用市场\",\n      \"检查和回退\",\n      \"按需安装内容，核对来源与版本。连接同一个家庭库时可共用安装结果。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"学习记录\",\n    \"sub\": \"按孩子保存\",\n    \"leaves\": [\n     [\n      \"家庭学习库\",\n      \"本机 SQLite\",\n      \"配对的两个入口读取同一份家庭档案、试卷记录、错题和成绩。\"\n     ],\n     [\n      \"作答记录\",\n      \"独立或有提示\",\n      \"区分独立答对和使用提示。陪学清单逐项打勾记录完成进度，不计入独立答对。背诵与口语按孩子和模式保存练习结果。选择「仅本次使用」后，练习不会写入家庭档案。\"\n     ],\n     [\n      \"离线补存\",\n      \"恢复连接后重试\",\n      \"待补存作答按所属档案检查。切换孩子后，不把旧记录写入新档案。\"\n     ],\n     [\n      \"并发校验\",\n      \"保留最新修改\",\n      \"多窗口修改或删除成绩时校验版本。失效的旧窗口不能覆盖新成绩或把已删记录写回来。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"反馈与复习\",\n    \"sub\": \"从记录回到下一次练习\",\n    \"leaves\": [\n     [\n      \"错因归类\",\n      \"安排针对练习\",\n      \"从同类错因整理概念题、易错点题和迁移题，避免把原卷直接用于公开发布。\"\n     ],\n     [\n      \"独立复测\",\n      \"复习安排\",\n      \"按复习计划回到原题或换情境再试，保留提示情况和结果。\"\n     ],\n     [\n      \"考试分析\",\n      \"同科得分率\",\n      \"按年级、学科和时间比较成绩，核对进步幅度和目标差距。\"\n     ],\n     [\n      \"成长激励\",\n      \"记录与周报\",\n      \"满足条件后生成喜报，结合勋章和周报回看孩子做得到的事。\"\n     ]\n    ]\n   },\n   {\n    \"group\": \"备份与迁移\",\n    \"sub\": \"换电脑时带走什么\",\n    \"leaves\": [\n     [\n      \"数据库备份\",\n      \"学习档案和记录\",\n      \"保存家庭数据库，核对备份日期和所在目录。只备份数据库不包含所有附件。\"\n     ],\n     [\n      \"资料原件\",\n      \"学习资源与附件\",\n      \"另存个人资料和资源文件。挂载目录清单不等于目录中的原件。\"\n     ],\n     [\n      \"换机助手\",\n      \"独立版迁移\",\n      \"在旧设备生成迁移包，在新设备校验并恢复至新库。迁移包未加密，请妥善保管。\"\n     ],\n     [\n      \"恢复检查\",\n      \"核对和回退\",\n      \"核对孩子档案、试卷、错题、成绩和附件。确认恢复完整前保留旧库。\"\n     ]\n    ]\n   }\n  ]\n }\n]\nconst $ = s => document.querySelector(s)\nconst css=getComputedStyle(document.documentElement)\nconst [ink,muted,green,blue,line,paper,surface,gold]=['ink','muted','brand','data','line','paper','surface','reward'].map(k=>css.getPropertyValue('--jt-'+k).trim())\nconst esc=s=>s.replaceAll('&','&amp;').replaceAll('\u003c','&lt;').replaceAll('>','&gt;')\nconst names=[$('#features'),$('#system')]\nconst field=$('#query'),notice=$('#notice'),dialog=$('dialog'),results=$('#results')\nconst sheets=[],index=[]\nlet active=0\nfunction label(x,y,s,size=23,weight=400,color=ink,anchor='start'){\n return `\u003ctext x=\"${x}\" y=\"${y}\" fill=\"${color}\" font-size=\"${size}\" font-weight=\"${weight}\" text-anchor=\"${anchor}\">${esc(s)}\u003c/text>`\n}\nfunction openDetail(item){\n const [topic,sub,text]=item.leaf\n $('dialog small').textContent=item.map+'　›　'+item.group\n $('#detail').textContent=topic+' · '+sub\n $('dialog p').textContent=text\n dialog.showModal()\n}\nfunction entry(item,inSearch=false){\n const b=document.createElement('button')\n const note=document.createElement('small')\n b.append(document.createTextNode(item.leaf[0]),note)\n note.textContent=(inSearch?item.map+' / '+item.group+'　·　':'')+item.leaf[1]\n b.onclick=()=>openDetail(item)\n return b\n}\nfunction makeMap(m,pos){\n const page=document.createElement('section')\n page.className='sheet'\n page.setAttribute('aria-label',m.name)\n page.hidden=!!pos\n const tree=document.createElement('div'),list=document.createElement('div')\n tree.className='map';list.className='list'\n page.append(tree,list)\n $('.small').before(page)\n sheets.push(page)\n const parts=[`\u003csvg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 1600 1080\" width=\"1600\" height=\"1080\" role=\"img\" font-family=\"Microsoft YaHei, PingFang SC, Noto Sans CJK SC, sans-serif\">\n \u003ctitle>家有同桌 · ${m.name}\u003c/title>\u003cdesc>${m.summary}\u003c/desc>\n \u003crect width=\"1600\" height=\"1080\" fill=\"${surface}\"/>\n \u003cpath d=\"M34 77H1566M34 1022H1566\" stroke=\"${line}\" stroke-width=\"2\"/>`,\n label(36,51,'0'+(pos+1)+'   /   02',21,600,green),label(162,53,m.name,30,700),\n label(1564,51,m.summary,22,400,muted,'end'),\n label(36,1060,'家有同桌   FamilyDesk      /      2026.12.18',20,600,green),\n label(1564,1060,'含本地测试功能，内容以安装版本和已配置的资源为准。',20,400,muted,'end')]\n m.sections.forEach(({group,sub,leaves},i)=>{\n  const x=i\u003c4?550:1050,sgn=i\u003c4?-1:1,cy=192+(i%4)*238\n  const color=i\u003c4?green:blue\n  const number='0'+(i+1)\n  const lineY=cy+14\n  const start=800+sgn*86,inner=x-sgn*88\n  parts.push(`\u003cpath d=\"M${start} 549 C${start+sgn*44} 549 ${inner-sgn*55} ${lineY} ${inner} ${lineY} H${x+sgn*92}\" fill=\"none\" stroke=\"${color}\" stroke-width=\"4\" stroke-opacity=\".75\" stroke-linecap=\"round\"/>`,\n  label(x,cy-38,number,19,600,color,'middle'), label(x,cy,group,28,700,color,'middle'),\n  label(x,cy+48,sub,19,400,muted,'middle'))\n  const d=document.createElement('details')\n  d.open=i===0\n  const summary=document.createElement('summary')\n  summary.dataset.n=number;summary.textContent=group\n  const prompt=document.createElement('small');prompt.textContent=sub\n  summary.append(prompt);d.append(summary);list.append(d)\n  leaves.forEach((leaf,j)=>{\n   const y=cy+(j-1.5)*56,xx=i\u003c4?408:1192,point=x+sgn*92,mid=xx-sgn*34\n   const lx=i\u003c4?36:1212\n   parts.push(`\u003cpath d=\"M${point} ${lineY} C${mid} ${lineY} ${mid} ${y} ${xx} ${y}\" fill=\"none\" stroke=\"${color}\" stroke-opacity=\".58\" stroke-width=\"2.3\"/>\n   \u003ccircle cx=\"${xx}\" cy=\"${y}\" r=\"5\" fill=\"${color}\"/>`,\n   label(lx,y+8,leaf[0],22,600),label(i\u003c4?389:1564,y+8,leaf[1],20,400,muted,'end'))\n   if(j\u003c3)parts.push(`\u003cpath d=\"M${lx} ${y+28}h353\" stroke=\"${line}\"/>`)\n   const item={leaf,group,map:m.name,body:[m.name,group,sub,...leaf].join(' ').toLowerCase()}\n   index.push(item)\n   d.append(entry(item))\n   const area=document.createElement('button')\n   area.setAttribute('aria-label',group+' · '+leaf[0]+' · '+leaf[1])\n   area.onclick=()=>openDetail(item)\n   area.style.cssText=`left:${(lx-8)/16}%;top:${(y-27)/10.8}%;width:23%;height:5%`\n   tree.append(area)\n  })\n })\n parts.push(`\u003crect x=\"703\" y=\"456\" width=\"194\" height=\"186\" rx=\"24\" fill=\"${ink}\"/>\n \u003cg transform=\"translate(800 510)\">\u003cpath d=\"M-35-11Q-16-10-4 0V28Q-18 17-35 17Z\" fill=\"${surface}\"/>\u003cpath d=\"M35-11Q16-10 4 0V28Q18 17 35 17Z\" fill=\"${surface}\"/>\u003ccircle cy=\"-13\" r=\"9\" fill=\"${gold}\"/>\u003c/g>`,\n label(800,586,'家有同桌',34,700,surface,'middle'),label(800,617,'FamilyDesk',21,500,surface,'middle'),'\u003c/svg>')\n tree.insertAdjacentHTML('afterbegin',parts.join('\\n'))\n}\nmaps.forEach(makeMap)\nfunction apply(){\n const words=field.value.toLowerCase().trim().split(/\\s+/).filter(Boolean)\n results.hidden=!words.length\n results.replaceChildren()\n sheets.forEach((sheet,i)=>{sheet.hidden=i!==active||!!words.length;names[i].setAttribute('aria-pressed',String(i===active&&!words.length))})\n if(!words.length){notice.textContent='选择一项，查看使用方法';return}\n const matched=index.filter(item=>words.every(w=>item.body.includes(w)))\n notice.textContent='两张图中找到 '+matched.length+' 项'\n if(!matched.length){\n  const p=document.createElement('p')\n  p.textContent='没有找到。可以试试「听歌」「学习记录」或「备份」。'\n  results.append(p)\n }\n for(const item of matched)results.append(entry(item,true))\n}\nnames.forEach((b,i)=>b.onclick=()=>{active=i;field.value='';apply()})\n$('#print').onclick=()=>window.print()\nfield.oninput=apply\nfield.addEventListener('keydown',e=>{\n if(e.key==='Enter'&&!e.isComposing){e.preventDefault();results.querySelector('button')?.click()}\n})\napply()\n\u003c/script>\n\u003cscript>addEventListener(\"keydown\",e=>{if(e.key===\"Escape\"&&!document.querySelector(\"dialog[open]\"))parent.postMessage(\"map73.close\",\"*\")})\u003c/script>\u003c/body>\u003c/html>"
    const escape=e=>{if(e.source===frame.contentWindow&&e.data==='map73.close')d.close()}
    addEventListener('message',escape)
    d.onclose=()=>{removeEventListener('message',escape);d.remove()}
    d.append(bar,frame);document.body.append(d);d.showModal()
  }
  function mount(){
    const header=document.querySelector('#root .updateLog')||document.querySelector('#root article')
    if(!header||document.getElementById('searchUpdates73'))return
    const bar=document.createElement('div')
    bar.className='logTools73'
    bar.innerHTML='<input id="searchUpdates73" type="search" aria-label="搜索更新日志" placeholder="搜索功能、日期或版本"><span role="status"></span><button type="button">系统思维导图</button>'
    const input=bar.querySelector('input'),count=bar.querySelector('span')
    bar.querySelector('button').onclick=open
    function filter(){
      const raw=input.value.trim().toLowerCase(),terms=raw.split(/\s+/)
      let shown=0
      const sections=[...header.parentNode.querySelectorAll('.updateLog>section')].concat([...header.parentNode.children].filter(n=>n.tagName==='ARTICLE'))
      for(const item of sections){
        const body=item.textContent.toLowerCase()+' '+(item.querySelector('time')?.dateTime||'')
        item.hidden=!terms.every(t=>body.includes(t))
        if(!item.hidden)shown++
      }
      count.textContent=shown?'显示 '+shown+' / '+sections.length+' 条':'没有匹配的更新，换个关键词试试。'
    }
    header.before(bar);input.oninput=filter;filter()
    if(header.classList.contains('updateLog'))new MutationObserver(filter).observe(header,{childList:true})
  }
  return {open,mount}
})()

;(()=>{const style=document.createElement("style");style.id="design73";style.textContent="\n.lessonPlan73 .selected73 .passage73{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin-block:6px;font-size:.94em}\n.lessonPlan73 .selected73 .passage73 input{width:6em;max-width:100%;text-align:center}\n.lessonPlan73 .selected73 .passage73+small{display:block;overflow-wrap:anywhere;line-height:1.5}\n.home47 .linkedExam73{border-top:1px solid var(--rule,#dce4ef);padding-top:12px;margin-top:12px;flex-wrap:wrap}\n.home47 .linkedExam73 strong{flex:1 1 180px;overflow-wrap:anywhere;min-width:0}\n/* One set of type sizes, accent colours and touch targets for the two shells. */\n:is(#root,#sub11,.fd68,#diary70,#remote72,dialog.fdInfo64){\n --jt-brand:var(--accent62,var(--brand,#245fe4));--jt-brand-hover:var(--dark62,var(--deep,#163d97));\n --jt-brand-soft:var(--wash62,var(--tint,#edf3ff));--jt-muted:var(--dim62,var(--soft,#52627a));\n --jt-line:var(--rule,#dce4ef);--jt-ink:var(--ink,#192b45);\n --body73:clamp(15px,1rem,19px);--title73:clamp(24px,calc(19px + .82vw),30px);\n --heading73:clamp(18px,calc(16px + .36vw),20px)\n}\n:is(#app13,#root,.fd68,dialog) :is(button,input,select,textarea){font-family:inherit}\n#root :is(.tools11,.heading70,.heading72,.fd68) h1,#root .fd68 h1{font-size:var(--title73)!important;line-height:1.4!important}\n#root :is(.book23,.paper11,.fd68,.heading70,.heading72) h2{font-size:var(--heading73)!important;line-height:1.5}\n#root .book23 .cal23 button[aria-pressed=true] :is(b,small){color:#fff!important;opacity:1}\n#root .book23 .cal23 button[aria-pressed=true]{background:var(--jt-brand)!important;color:white!important}\n.hub47 .agree47 input[type=checkbox]{flex:0 0 20px;min-width:20px;height:20px;margin:2px 0 0}\n.hub47 .agree47{align-items:flex-start;scroll-margin-bottom:72px}\n.stem73{font-size:1.125rem;line-height:1.8;overflow-wrap:anywhere;white-space:pre-wrap;text-align:left;padding:12px 16px;margin:0}\n#root .device73{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:0 0 20px;border-bottom:1px solid var(--jt-line);margin-bottom:22px}\n#root .device73 p{margin:6px 0 0}\n:is(#root,body) .quick73,#practice73 .bar73,#practice73 nav,.logTools73,.item73,#root .studio73 .top73{\n display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:12px 0\n}\n#root .quick73 button,body dialog .quick73 button,#practice73 button,.logTools73 button,#root .studio73 button{min-height:40px;font-size:15px;width:auto;white-space:normal}\n#root .entry73{width:100%;min-width:0;grid-column:1/-1}\n/* Climate recall has its own library toolbar. Keep only the recording\n   action beside each group, even after regenerating the exercises. */\n#root .climateRecall38 > .quick73{display:flex}\n#root .climateRecall38 > .quick73 ~ #cards38 .entry73 .quick73 button:not(.speak68){display:none}\n#practice73{max-width:1080px;margin:auto;line-height:1.7;font-size:var(--body73);color:var(--jt-ink)}\n#practice73 .paper11{padding:clamp(14px,2.1vw,28px)}\n#practice73 :is(h1,h2){margin:0;overflow-wrap:anywhere}\n#practice73 :is(h1,nav,input[type=search],#title73),#root .studio73 .actions68 :is(h3,small){flex:1 1 auto;min-width:0}\n#practice73 nav{gap:4px;margin:0}\n#practice73 nav button{border:0;background:transparent;color:var(--jt-muted)}\n#practice73 nav button[aria-pressed=true]{background:var(--jt-brand-soft);color:var(--jt-brand);font-weight:700}\n#practice73 :is(input,select),.logTools73 input{min-height:41px;min-width:0;max-width:100%;font-size:16px}\n#practice73 :is(label,input,select){line-height:1.5}\n#practice73 :is(video,textarea){width:100%;max-width:100%;resize:vertical;box-sizing:border-box;line-height:1.75;font-size:17px}\n#practice73 :is([hidden]),#root .updateLog>section[hidden],#root .logTools73~article[hidden]{display:none!important}\n#practice73 video{max-height:42vh}\n#practice73 :is(small,.status73,#privacy73),#root .studio73 small,.logTools73 span{font-size:14px;color:var(--jt-muted);display:block}\n#practice73 .bar73 small,.logTools73 span{margin-right:auto}\n#practice73 .item73{padding:16px 0;margin:0;border-top:1px solid var(--jt-line);overflow-wrap:anywhere}\n#practice73 .item73>div{flex:1 1 230px}\n#practice73 summary{cursor:pointer;color:var(--jt-brand);line-height:40px}\n#practice73 .source73{white-space:pre-wrap;overflow-wrap:anywhere;font-size:clamp(20px,1.5vw,26px);padding:20px;background:var(--jt-brand-soft);line-height:1.8}\n#root .fd68 .studio73{max-width:1240px;width:100%;margin:auto;padding:0;background:none;border:0;color:var(--jt-ink);font-size:var(--body73);overflow-wrap:anywhere}\n#root .studio73 .top73{justify-content:space-between;padding:6px 0 12px}\n#root .studio73 .top73 h2{font-size:var(--title73)!important;margin:5px 0 0}\n#root .studio73 :is(p,small){margin:4px 0;line-height:1.65;color:var(--jt-muted)}\n#root .studio73 h3{margin:0;font-size:18px}\n#root .studioLayout73{display:grid;grid-template-columns:minmax(0,1.75fr) minmax(280px,1fr);gap:20px}\n#root .studioLayout73>*,#root .devFoot73 section{min-width:0;border:1px solid var(--jt-line);border-radius:14px;background:var(--surface,#fff);padding:clamp(14px,2vw,24px)}\n#root .studio73 .actions68{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0}\n#root .studio73 a{font-weight:600;color:var(--jt-brand)}\n#root .studio73 .json73{width:100%;box-sizing:border-box;margin:12px 0 4px;min-height:330px;font:15px/1.7 Consolas,\"Microsoft YaHei UI\",monospace;background:var(--light,#f6f8fb);color:var(--jt-ink);border:1px solid var(--jt-line);padding:16px;resize:vertical}\n#root .studio73 .meta73{display:flex;flex-wrap:wrap;justify-content:space-between;gap:6px;color:var(--jt-muted);margin-top:18px}\n#root .studio73 .meta73 b{color:var(--jt-ink)}\n#root .studio73 .run73{font-size:15px;color:var(--jt-brand);line-height:1.7}\n#root .studio73 .run73[data-error]{color:#ae392b}\n#root .studio73 .path73{border-bottom:1px solid var(--jt-line);margin:0 0 20px;padding-bottom:15px}\n#root .studio73 code{display:block;background:var(--jt-brand-soft);color:var(--jt-ink);font-size:15px;margin:12px 0;padding:10px}\n#root .studio73 .studioSide73 label{display:flex;align-items:flex-start;gap:8px;margin:10px 0;line-height:1.6}\n#root .studio73 input[type=checkbox]{width:18px;height:18px;min-height:18px;flex:0 0 18px;margin-top:4px;accent-color:var(--jt-brand)}\n#root .devFoot73{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:20px}\n#map73{padding:0;box-sizing:border-box;width:min(97vw,1640px);height:94dvh;max-width:none;max-height:none;border:0;border-radius:14px;color:#152845}\n#map73::backdrop{background:#16263b80}\n#map73 header{display:flex;position:static;height:54px;align-items:center;justify-content:space-between;padding:0 18px;font-size:17px;font-weight:700;border-bottom:1px solid #dae4f0;background:#fff}\n#map73 iframe{display:block;height:calc(100% - 55px);width:100%;border:0}\n@media(max-width:940px){\n #root .studioLayout73,#root .devFoot73{grid-template-columns:minmax(0,1fr)}\n #root .studio73 .json73{min-height:215px}\n}\n@media(max-width:650px){\n #setup47 .save65{position:static!important}\n #root .book23 :is(.tools11,.row,.tabs23) button:not(.cal23 button),#root .book23 button:is([data-prev],[data-next]){min-width:44px;min-height:44px}\n #root .quick73 button,body dialog .quick73 button,#practice73 button,.logTools73 button{min-height:44px}\n .logTools73 input{flex:1 1 100%}#practice73 .bar73>input{flex-basis:100%}\n #root .studio73 .actions68 h3{flex-basis:100%}\n #root .quick73,body dialog .quick73{gap:6px}\n #root #diary70 #text70{min-height:154px}\n}\n\ndialog.lessonPlan73{width:min(94vw,920px);max-width:94vw;max-height:92dvh;border:1px solid var(--rule,#dde5ee);border-radius:14px;background:#fff;color:var(--ink,#182841);padding:clamp(12px,2vw,26px);box-sizing:border-box;font-size:16px;overflow:auto}\ndialog.lessonPlan73::backdrop{background:#172d4a72}\ndialog.lessonPlan73.review73{width:min(94vw,680px)}\n.lessonPlan73 :is(header,footer,.selected73>div,.pages73,.filters73){display:flex;gap:8px;align-items:center;justify-content:space-between}\ndialog.lessonPlan73 header,dialog.lessonPlan73 footer{position:static;height:auto;padding:0;background:transparent;color:inherit;box-shadow:none;border:none}\ndialog.lessonPlan73 h2{margin:0;font-size:22px;word-break:break-word;color:inherit}\n.lessonPlan73 :is(h3,p){font-size:16px;margin:12px 0;line-height:1.7}\n.lessonPlan73 .fields73,.lessonPlan73 .split73{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:12px 0}\n.lessonPlan73 .fields73{grid-template-columns:1fr 180px}\n.lessonPlan73 :is(section,label,.filters73>*,.selected73>div>span){min-width:0;overflow-wrap:anywhere}\n.lessonPlan73 .fields73 label{display:grid;gap:6px}\n.lessonPlan73 .filters73 input,.lessonPlan73 .selected73>div>span{flex:1}\n.lessonPlan73 .fields73 input{width:100%}\n.lessonPlan73 :is(button,select,input){min-height:42px;height:auto;font:inherit;box-sizing:border-box}\n.lessonPlan73 :is(.pool73,.selected73){display:grid;grid-template-columns:minmax(0,1fr);gap:6px;margin:10px 0}\n.lessonPlan73 .selected73>div{border-bottom:1px solid var(--rule,#dce4ef);padding:6px 0}\n.lessonPlan73 .pool73 button{display:grid;gap:2px;min-width:0;text-align:left;max-width:100%;white-space:normal}\n.lessonPlan73 .pool73 button b{font-size:15px;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}\n.lessonPlan73 .pool73 small{font-size:13px}\ndialog.lessonPlan73 button[aria-pressed=true]{background:var(--accent62,var(--brand,#245ee5));color:white}\ndialog.lessonPlan73 footer{margin-top:18px;flex-wrap:wrap}\ndialog.lessonPlan73 footer span{font-size:14px;flex:1}\n@media(max-width:700px){\n .lessonPlan73 .fields73,.lessonPlan73 .split73{grid-template-columns:minmax(0,1fr);gap:8px}\n .lessonPlan73 .pool73{max-height:280px;overflow:auto}\n .lessonPlan73 :is(button,select,input){padding:6px 8px;min-height:44px}\n .lessonPlan73 .selected73>div{flex-wrap:wrap}\n .lessonPlan73 .selected73>div>span{flex-basis:100%}\n .lessonPlan73 .filters73{flex-wrap:wrap}\n .lessonPlan73 .filters73 input{min-width:min(120px,100%)}\n}\n\n.lessonPlan73 .topics73:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:6px 0 10px;border-bottom:1px solid var(--rule,#dce4ef)}\n.lessonPlan73 .topics73 button{font-size:14px;padding:6px 10px;min-height:36px;max-width:100%;word-break:break-word;white-space:normal}\n.lessonPlan73 .topics73 small{font-size:14px;margin-inline-end:6px}\n@media(max-width:700px){.lessonPlan73 .topics73 button{min-height:44px}.lessonPlan73 .topics73{max-height:150px;overflow:auto}}\n\nbody dialog.lessonPlan73 button:not(.green):not([aria-pressed=true]),body dialog .quick73 button:not(.green){color:var(--ink,#182841);background:#fff;border:1px solid var(--rule,#dce4ef)}\nbody dialog.lessonPlan73 button:not(.green):not([aria-pressed=true]):hover{color:var(--brand,#245bea);border-color:currentColor}\nbody dialog.lessonPlan73 :is(button.green,button[aria-pressed=true]){background:var(--accent62,var(--brand,#245bea))!important;color:white!important}\nbody dialog.lessonPlan73 input,body dialog.lessonPlan73 select{color:var(--ink,#182841)}\nbody dialog.lessonPlan73 .pool73 button b{color:inherit}\nbody dialog.lessonPlan73 .pool73 button[aria-pressed=true] small{color:inherit}\nbody dialog.lessonPlan73 button:disabled{opacity:.64}\nbody dialog.lessonPlan73 header,body dialog.lessonPlan73 footer{position:sticky;background:#fff;z-index:3;padding:6px 0}\nbody dialog.lessonPlan73 header{top:-1px;border-bottom:1px solid var(--rule,#dce4ef)}\nbody dialog.lessonPlan73 footer{bottom:-1px;border-top:1px solid var(--rule,#dce4ef)}\nbody dialog.lessonPlan73{padding-block:0;scroll-padding-block:68px}\n#root .lessonPlan73 h3,body dialog.lessonPlan73 h2,body dialog.lessonPlan73 h3{color:var(--ink,#182841)}\n@media(max-width:600px){\n  #root #dash25 section :is(h2,h3) button,#root #dash25 section header button{min-height:44px!important}\n  body dialog.lessonPlan73 button{min-height:44px}\n  body dialog.lessonPlan73 header h2{font-size:18px;line-height:1.4}\n  body dialog.lessonPlan73 footer span{font-size:13px}\n}\n#root .studio73 textarea.json73{min-height:clamp(244px,39vh,424px)!important;line-height:1.65!important;font-size:15px!important;padding:12px 40px 12px 14px!important;resize:vertical}\n#root .studio73 .run73{line-height:1.55;overflow-wrap:anywhere}\n#root .studio73 .run73[data-error]{color:#a13725}\n#root #practice73 textarea#reference73,#root #practice73 .recite68 textarea{min-height:146px!important;line-height:1.7}\n#root #practice73 textarea#reference73{min-height:216px!important}\n@media(max-width:480px){body dialog.lessonPlan73 button{padding:7px 10px}body dialog.lessonPlan73 .pool73 button{padding:6px 10px;line-height:1.35}}\nbody dialog.lessonPlan73 button[aria-pressed=true] :is(b,small){color:#fff!important;opacity:1!important}\nbody dialog.lessonPlan73 button,body dialog.lessonPlan73 select,body dialog.lessonPlan73 input{min-height:44px!important}\nbody dialog.lessonPlan73 .pool73 button{min-height:57px!important}\n#root .return73{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px;border-bottom:1px solid var(--jt-line);padding-bottom:10px}\n#root .return73 span{flex:1;min-width:4rem;color:var(--jt-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n#root .return73 button{min-height:44px;color:var(--jt-brand);font-size:15px}\nbody dialog.lessonPlan73 header button{flex:none;white-space:nowrap}\n/* Plan controls */\nbody dialog.lessonPlan73 {padding-block:0!important}\nbody dialog.lessonPlan73 form{margin:0;padding:0;display:block}\nbody dialog.lessonPlan73 header{top:0}\nbody dialog.lessonPlan73 footer{bottom:0}\n@media(max-width:700px){\n body dialog.lessonPlan73 .topics73:not([hidden]){display:flex;align-items:center;flex-wrap:nowrap;overflow:auto hidden;max-height:none;padding:6px 1px;max-width:100%;scroll-padding-inline:6px}\n body dialog.lessonPlan73 .topics73 small{flex:none;line-height:1.4}\n body dialog.lessonPlan73 .topics73[data-scroll] small::after{content:\"左右滑动 ›\";display:block;font-size:12px}\n body dialog.lessonPlan73 .topics73 button{flex:none;white-space:normal;max-width:80%;line-height:1.4}\n body dialog.lessonPlan73 footer{padding-bottom:max(6px,env(safe-area-inset-bottom))}\n body dialog.lessonPlan73 .pool73{max-height:none}\n body dialog.lessonPlan73 select{max-width:100%}\n}\n\n#root .siteGrid25 [data-do=star][aria-pressed=true]{color:#945011!important}\n\n#lesson11:has(.head73) .entry73 .quick73 button:not(.speak68),.climateRecall38:has(.entry73)>.quick73{display:none}\n\n/* Layout-specific accent controls and small-screen record navigation. */\n#root #themes25 button,#root #calendar23>.row button{min-height:44px!important}\n#root #themes25 [aria-pressed=\"true\"]{box-shadow:inset 0 0 0 1px var(--brand);font-weight:700}\n#root #calendar26 .month26 .other26 .day26:not(.selected26,.today26),\n#root #calendar26 .mini26 .other26:not(.selected26,.today26){color:var(--dim62,var(--soft))}\n@media(max-width:480px){\n#root .book23 #calendar23>.row{display:grid;grid-template-columns:auto 44px minmax(0,1fr) 44px;gap:4px;align-items:center}\n#root .book23 #calendar23>.row>b{font-size:15px;font-variant-numeric:tabular-nums;text-align:center}\n#root .book23 #calendar23>.row>.push{grid-column:1/-1;justify-self:end}\n}";document.head.append(style)})()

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

  #invite56 .inviteBody56{padding:18px 23px;text-align:center}
  #invite56 img.qr56{display:block!important;width:185px!important;height:185px!important;min-width:0!important;max-width:100%!important;max-height:none!important;margin:0 auto!important;object-fit:contain!important;image-rendering:pixelated;border:0!important;padding:0!important;transform:none!important}
  #invite56 a.qrLink56{display:inline-block;max-width:100%;line-height:1.4;text-decoration:none;color:#2452a8!important;font-weight:600;font-size:14px;background:none!important;border:none!important;min-height:0!important;padding:0!important;margin:0 auto 10px}
  #invite56 .actions56{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
  #invite56 .actions56>*{flex:1 0 auto;box-sizing:border-box;justify-content:center;display:flex;align-items:center;white-space:nowrap;font-size:14px!important;padding:7px 10px!important}
  #invite56 .actions56 .primary56{background:var(--info-active)!important;color:white!important;border-color:var(--info-active)!important}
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

  html:has(.fdInfo64[open]){overflow:hidden;scrollbar-gutter:stable}
  body dialog.fdInfo64:is(#info45,#info57){--info-ink:var(--ink,#112940);--info-active:var(--brand,#176652);--info-line:var(--rule,#e0e8ed);
    padding:0;border:0;margin:auto;max-width:none;width:min(1120px,94vw);max-height:none;height:min(880px,91dvh);background:white;
    color:var(--info-ink);border-radius:18px;box-shadow:0 18px 65px #071e3736;line-height:1.8;overflow:hidden;overscroll-behavior:contain}
  body dialog.fdInfo64[open]{display:grid;grid-template-rows:auto auto minmax(0,1fr);grid-template-columns:minmax(0,1fr)}
  body dialog.fdInfo64::backdrop{background:#071e3866}
  dialog.fdInfo64 .brand64{display:flex;align-items:center;gap:8px;padding:12px 24px;font-size:19px;line-height:1.3}

  body dialog.fdInfo64:is(#info45,#info57) .tabs64{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));padding:0 clamp(10px,3vw,38px);gap:0}
  body dialog.fdInfo64:is(#info45,#info57) .tabs64 .more98{grid-column:1/-1;display:flex;justify-content:center;gap:clamp(16px,3vw,38px);border-top:1px solid var(--rule,#dee6ef)}
  body dialog.fdInfo64:is(#info45,#info57) .tabs64 .more98 button{font-size:13px!important;color:#536782;flex:none;width:auto;min-height:34px;padding:4px 0!important}
  .fdInfo64 .guide98{max-width:1020px;margin:0 auto;display:grid;grid-template-columns:210px minmax(0,1fr);padding:34px 18px 50px;gap:clamp(24px,4vw,58px);align-items:start;color:var(--info-ink)}
  .fdInfo64 .guide98 .index98{border-right:1px solid var(--rule,#dee6ef);padding-right:18px}
  .fdInfo64 .guide98 .index98 strong{font-size:15px;display:block;padding:0 12px 10px}
  .fdInfo64 .guide98 .index98 select{display:none}
  body dialog.fdInfo64:is(#info45,#info57) .guide98 .index98 button{display:block;width:100%;line-height:1.6;white-space:normal;text-align:left;min-height:44px!important;border:0!important;margin:2px 0;padding:9px 12px!important;background:transparent!important;box-shadow:none!important;color:#3d5368!important;font-size:15px!important;font-weight:500!important}
  body dialog.fdInfo64:is(#info45,#info57) .guide98 .index98 button:is(:hover,[aria-pressed=true]){background:#ebf2ff!important;color:#184fc2!important;font-weight:650!important;box-shadow:inset 3px 0 #255fe1!important}
  .fdInfo64 .guide98 article{max-width:43em;margin:0;background:none;padding:0 5px;border:0;box-shadow:none}
  .fdInfo64 .guide98 article small{color:#526580;font-size:14px}
  .fdInfo64 .guide98 article h1{font-size:clamp(23px,2.3vw,30px);line-height:1.5;margin:8px 0 10px;letter-spacing:0}
  .fdInfo64 .guide98 article :is(p,li){font-size:16px;line-height:1.85;margin:0 0 15px;color:#334960}
  .fdInfo64 .guide98 article ol{padding:20px 0 0 1.5em;margin:20px 0 24px;border-top:1px solid var(--rule,#dee6ef)}
  .fdInfo64 .guide98 article li{padding-left:6px}
  .fdInfo64 .guide98 article li::marker{font-weight:700;color:var(--brand,#245be6)}
  body dialog.fdInfo64:is(#info45,#info57) .guide98 button.jump98{background:var(--brand,#245be6)!important;color:#fff!important;border:0!important;font-size:15px!important;min-height:44px!important;padding:8px 18px!important}
  body dialog.fdInfo64:is(#info45,#info57) .guide98 article h1{font-size:clamp(21px,2.3vw,29px)!important;line-height:1.45!important;text-wrap:balance}
  body dialog.fdInfo64:is(#info45,#info57) .guide98 button.jump98:hover{filter:brightness(.92)}
  @media(max-width:720px){
    body dialog.fdInfo64:is(#info45,#info57) .tabs64{grid-template-columns:repeat(3,minmax(0,1fr));padding:0 6px}
    body dialog.fdInfo64:is(#info45,#info57) .tabs64 .more98{justify-content:space-evenly;gap:5px;overflow-x:auto}
    body dialog.fdInfo64:is(#info45,#info57) .tabs64 .more98 button{font-size:12px!important}
    .fdInfo64 .guide98{display:block;padding:14px 14px 36px}
    .fdInfo64 .guide98 .index98{border:0;padding:0 4px 12px}
    .fdInfo64 .guide98 .index98 :is(strong,div){display:none}
    .fdInfo64 .guide98 .index98 select{display:block;width:100%;min-height:42px;padding:5px 10px;font-size:16px}
    .fdInfo64 .guide98 article small{display:none}
  }
  dialog.fdInfo64 .brand64 span{font-size:13px;letter-spacing:.3px;color:#627489}
  dialog.fdInfo64 .brand64 button{margin-left:auto;width:38px;height:38px;padding:0;border:0;font-size:23px;color:inherit;background:transparent;box-shadow:none}
  dialog.fdInfo64 .brand64 button:hover{background:var(--light,#f3f6f8)}
  dialog.fdInfo64 .tabs64{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));padding:0 clamp(12px,4vw,58px);border-bottom:1px solid var(--info-line)}
  dialog.fdInfo64 .tabs64 button{font-size:15px;line-height:1.4;white-space:nowrap;min-width:0;padding:11px 0;min-height:42px;margin:0;color:#536676;
    background:transparent;border:0;border-radius:0;box-shadow:none;position:relative;font-weight:500}
  dialog.fdInfo64 .tabs64 button:is([aria-selected=true],:hover){color:var(--info-active);font-weight:700}
  dialog.fdInfo64 .tabs64 button[aria-selected=true]::after{content:'';position:absolute;height:3px;background:currentColor;border-radius:4px;bottom:0;left:calc(50% - 1.7em);width:3.4em}
  dialog.fdInfo64 :is(button,[role=tabpanel]):focus-visible{outline:2px solid var(--info-active);outline-offset:-3px}
  dialog.fdInfo64 [role=tabpanel]{min-height:0;overflow:auto;overscroll-behavior:contain;scrollbar-gutter:stable both-edges;overflow-wrap:anywhere}
  dialog.fdInfo64 [role=tabpanel][hidden]{display:none!important}
  dialog.fdInfo64 .copy64,#info45.fdInfo64 .copy45{margin:0 auto;padding:30px clamp(16px,5vw,60px) 50px;max-width:900px;border:0;background:none;box-shadow:none}
  dialog.fdInfo64 .copy64 h1{font-size:clamp(23px,2.6vw,30px);line-height:1.35;margin:0 0 14px}
  dialog.fdInfo64 .copy64 h2{font-size:clamp(18px,2vw,21px);margin:24px 0 8px}
  dialog.fdInfo64 .copy64 p{font-size:16px;line-height:1.9;color:#3d5368;margin:10px 0}
  dialog.fdInfo64 .copy64 a{color:var(--info-active);text-underline-offset:3px}
  .fdInfo64 #invite56{width:min(560px,100%);max-width:none;max-height:none;height:auto;border:none;margin:10px auto;background:transparent;box-shadow:none}
  .fdInfo64 #invite56 .primary56{background:var(--info-active);border-color:var(--info-active)}
  .fdInfo64 #invite56 .copy56{background:var(--light,#f3f6fb)}
  .fdInfo64 #panel64-site{scrollbar-gutter:auto;overflow:hidden}
  .fdInfo64 #official56{display:flex;flex-direction:column;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden}
  .fdInfo64 #official56 p[role=status]{padding:28px;text-align:center}
  .fdInfo64 #official56 iframe{display:block;width:100%;height:100%;border:0}
  @media(max-width:700px){
    body dialog.fdInfo64:is(#info45,#info57){width:100vw;height:100dvh;border-radius:0;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)}
    dialog.fdInfo64 .brand64{padding:6px 12px;font-size:17px}
    dialog.fdInfo64 .tabs64{grid-template-columns:repeat(3,minmax(0,1fr));padding:0 4px}
    dialog.fdInfo64 .tabs64 button{font-size:14px;padding:7px 0;min-height:40px}
    dialog.fdInfo64 .copy64,#info45.fdInfo64 .copy45{padding:22px 16px 38px}
    dialog.fdInfo64 [role=tabpanel]{scrollbar-gutter:auto}
    .fdInfo64 #invite56 .inviteBody56{padding:14px}
    .fdInfo64 #invite56 h3{font-size:18px}
  }

/* Shared pages also appear within the independent edition's themed shell. */
body dialog.fdInfo64:is(#info45,#info57) .tabs64 button,
body dialog.fdInfo64:is(#info45,#info57) .brand64 button{border:0!important;box-shadow:none!important;border-radius:0!important;background:transparent!important;color:var(--soft,#536676)!important;min-width:0;line-height:1.4!important}
body dialog.fdInfo64:is(#info45,#info57) .tabs64 button{font-size:clamp(14px,1.4vw,15px)!important;padding:7px 0!important;font-weight:500!important}
body dialog.fdInfo64:is(#info45,#info57) .tabs64 button:is([aria-selected=true],:hover){color:var(--brand,#176652)!important;font-weight:700!important;background:var(--light,#f1f6f7)!important;border-radius:8px 8px 0 0!important}
body dialog.fdInfo64:is(#info45,#info57) .brand64 button{font-size:24px!important;padding:0!important}
body dialog.fdInfo64:is(#info45,#info57) .copy64,body dialog#info45.fdInfo64 .copy45{padding:clamp(18px,3vw,32px) clamp(18px,4vw,46px) 56px!important;margin:0 auto!important;max-width:900px;width:100%;box-sizing:border-box}
body dialog.fdInfo64:is(#info45,#info57) .copy64 h1{font-size:clamp(23px,2.6vw,30px)!important;margin:0 0 14px!important}
body dialog.fdInfo64:is(#info45,#info57) .copy64 h2{font-size:clamp(18px,2vw,21px)!important;margin:22px 0 8px!important}
body dialog.fdInfo64:is(#info45,#info57) .copy64 p{line-height:1.9!important;font-size:16px!important;margin:10px 0!important}
@media(max-width:700px){body dialog.fdInfo64:is(#info45,#info57){border-radius:0!important}}

  `
  document.head.append(style)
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
  function fillInvite(d){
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
  }
  async function fillSite(d,host){
    const msg=document.createElement('p');msg.setAttribute('role','status');msg.textContent='正在打开家有同桌官网…'
    d.append(msg)
    const frame=document.createElement('iframe')
    frame.title='家有同桌官方网站'
    frame.sandbox='allow-scripts allow-popups allow-popups-to-escape-sandbox'
    frame.referrerPolicy='no-referrer'
    const receiver=e=>{
      if(e.source===frame.contentWindow&&e.data==='back-to-familydesk56')host.close()
    }
    window.addEventListener('message',receiver)
    host.addEventListener('close',()=>window.removeEventListener('message',receiver),{once:true})
    const cancel=new AbortController(),timer=setTimeout(()=>cancel.abort(),8000)
    host.addEventListener('close',()=>cancel.abort(),{once:true})
    let page
    try{
      const resp=await fetch('/official',{signal:cancel.signal,credentials:'same-origin'})
      if(!resp.ok)throw Error()
      page=await resp.text()
      if(typeof page!=='string'||!/<head[ >]/i.test(page)||!page.includes('家有同桌'))throw Error()
      msg.hidden=true
    }catch{
      if(!host.open||!msg.isConnected)return
      page="\u003c!doctype html>\u003chtml lang=\"zh-CN\">\u003chead>\u003cmeta charset=\"utf-8\">\u003cmeta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n\u003ctitle>家有同桌 · FamilyDesk\u003c/title>\u003cstyle>\n*{box-sizing:border-box}body{background:#fbfcff;color:#112844;margin:0;font-family:\"Microsoft YaHei\",sans-serif}\nheader,main,footer{margin:auto;width:min(90%,1100px)}header,footer{display:flex;align-items:center;gap:14px;padding:21px 0;flex-wrap:wrap}\nheader b{font-size:22px;line-height:1.25}header small{color:#2455c8;font-size:13px;display:block;letter-spacing:1px}\nheader a{margin-left:auto}a{color:#1551c6;text-decoration:none;font-weight:600}section{padding:50px 0;border-bottom:1px solid #e0e8f3}\n#start{display:grid;grid-template-columns:1.45fr 1fr;align-items:center;gap:4%}h1{font-size:clamp(28px,4.4vw,54px);margin:16px 0;line-height:1.38}\nh1 span{color:#1c57d9}p{line-height:1.85;color:#455d78;margin:10px 0 16px;max-width:40em}\nh2{font-size:28px;line-height:1.42;margin:0 0 16px}.blocks{display:grid;grid-template-columns:repeat(3,1fr);gap:32px}\nh3{margin:8px 0 0;font-size:20px}i{font-style:normal;color:#3261ce;font-size:14px}button,.action{display:inline-block;cursor:pointer;font-weight:600;font-family:inherit;font-size:15px;color:white;background:#215bea;border-radius:10px;border:0;padding:12px 18px;margin-right:18px}\nsvg{width:100%;height:auto}footer{font-size:14px}footer span{margin-left:auto}\n@media(max-width:700px){#start,.blocks{grid-template-columns:1fr;gap:12px}#start svg{width:100%;max-height:180px}section{padding:28px 0}header{padding-bottom:5px}p{font-size:15px}}\n\u003c/style>\u003c/head>\u003cbody>\n\u003cheader>\u003cb>家有同桌\u003csmall>FamilyDesk\u003c/small>\u003c/b>\u003ca href=\"https://github.com/zhangping121-bit/family-tutor-local\" target=\"_blank\" rel=\"noopener noreferrer\">项目与下载 ↗\u003c/a>\u003c/header>\n\u003cmain>\u003csection id=\"start\">\u003cdiv>\u003ci>AI 家庭教育辅导系统\u003c/i>\u003ch1>让家长辅导有方法，\u003cbr>\u003cspan>让孩子学习有方向。\u003c/span>\u003c/h1>\n\u003cp>把备课交给 AI，把时间留给孩子。导入自家的试卷，从第一句怎么问，到下一次何时复习，和孩子一起看见进步。\u003c/p>\n\u003cbutton id=\"back\" type=\"button\">进入学习系统 →\u003c/button>\u003ca href=\"#methods\">了解使用方法 ↓\u003c/a>\u003c/div>\n\u003csvg viewBox=\"0 0 450 342\" aria-hidden=\"true\">\u003crect width=\"450\" height=\"342\" rx=\"30\" fill=\"#edf4ff\"/>\u003ccircle cx=\"302\" cy=\"140\" r=\"95\" fill=\"#fff1d2\"/>\u003ccircle cx=\"302\" cy=\"140\" r=\"66\" fill=\"#ffb336\"/>\n\u003cpath fill=\"#a9c9fc\" d=\"M42 114Q153 102 225 198Q297 102 408 114V219L225 287L42 219Z\"/>\u003cpath fill=\"#709ff7\" d=\"M36 153Q117 130 225 224Q333 130 414 153V225L225 292L36 225Z\"/>\n\u003cpath fill=\"#3268eb\" d=\"M28 186Q112 164 225 250Q338 164 422 186V260Q330 238 225 300Q120 238 28 260Z\"/>\u003cpath fill=\"#14386f\" d=\"M28 225Q105 199 225 275Q345 199 422 225V269Q342 243 225 308Q108 243 28 269Z\"/>\u003c/svg>\u003c/section>\n\u003csection id=\"methods\">\u003ch2>从一道题开始\u003c/h2>\u003cdiv class=\"blocks\">\n\u003cdiv>\u003ci>01　准备\u003c/i>\u003ch3>选好年级和教材\u003c/h3>\u003cp>为每个孩子单独建档，选好学期和常用教材。先用手头的一道例题熟悉流程。\u003c/p>\u003c/div>\n\u003cdiv>\u003ci>02　陪练\u003c/i>\u003ch3>先听孩子怎么想\u003c/h3>\u003cp>看原题、说思路，卡住时再给提示。记录有效的提问方法，下次讲到这门课还能用。\u003c/p>\u003c/div>\n\u003cdiv>\u003ci>03　复习\u003c/i>\u003ch3>隔几天再试一次\u003c/h3>\u003cp>从错题本里选出要复习的题，独立完成后再对答案。看看哪些题已经能自己讲清楚。\u003c/p>\u003c/div>\u003c/div>\u003c/section>\n\u003csection>\u003ch2>在你的设备上使用\u003c/h2>\u003cp>家庭电脑可用 Windows 版，家庭服务器可用 Docker 版。使用 WorkBuddy 的家庭还可以选择专家版。课程和试卷由家庭准备，AI 讲题需要另外连接模型。\u003c/p>\n\u003ca href=\"https://github.com/zhangping121-bit/family-tutor-local/releases\" target=\"_blank\" rel=\"noopener noreferrer\">查看各版本及安装说明 ↗\u003c/a>\u003c/section>\u003c/main>\n\u003cfooter>毕竟，孩子是我们一辈子的事业。\u003cspan>创始人　张禹煊\u003c/span>\u003c/footer>\n\u003cscript>document.getElementById('back').onclick=()=>{if(window.parent===window)location.href='/';else parent.postMessage('back-to-familydesk56','*')}\u003c/script>\u003c/body>\u003c/html>\n"
      msg.textContent='正在显示离线官网。'
      const retry=document.createElement('button')
      retry.type='button';retry.textContent='重试完整版'
      retry.onclick=()=>{
        window.removeEventListener('message',receiver)
        d.replaceChildren();fillSite(d,host)
      }
      msg.append(retry)
    }finally{clearTimeout(timer)}
    if(!host.open||!msg.isConnected)return
      const bridge='<script>addEventListener("keydown",e=>{if(e.key==="Escape")parent.postMessage("back-to-familydesk56","*")})</'+'script>'
    frame.srcdoc=page.replace(/<head[^>]*>/i,tag=>tag+bridge)
    d.append(frame)
  }
  const labels={about:'产品介绍',start:'快速入门',learn:'使用教程',together:'陪学方法',faq:'常见问题',help:'联系与反馈',
    story:'关于我们',site:'官方网站',privacy:'隐私政策',terms:'使用条款',invite:'推荐给朋友'}
  const guides={
    about:[
      ['家有同桌能做什么','把备课交给 AI，把时间留给孩子。','从老师发的一条作业开始，陪孩子走完今天的练习，再看明天要复习什么。',[
        '收到群消息，先把几科作业一起粘贴进来。核对页码和背诵段落，选好今晚要做的几项。',
        '孩子打开学习待办，做完一项勾一项。遇到卡住的地方，记下题号或说说自己没想明白的那一步。',
        '家长回看练习记录，挑一处没掌握的地方，隔天再让孩子独立试一次。'],'从第一份作业开始','start'],
      ['家长和孩子怎么用','同一份作业，分两步交给孩子','家长把要求理顺，孩子自己安排先后。',[
        '家长先核对当前孩子和年级。家里有几个孩子时，录入前先切到对应的档案。',
        '把老师要求的页码、题号、订正方式写清楚。背诵材料可以分段，纸质作业保留题号就行。',
        '孩子在「学习待办」里看今天要做的事。临睡前一起核对有无需要上传、交纸质作业或家长签字的项目。'],'查看学习待办','todo'],
      ['本机能做哪些事','先用手边的课本和试卷','整理资料、安排练习和回看成绩，都可以从家里的电脑开始。',[
        '有电子资料就拖进自备资料，只有纸书也可以先写下页码和要求。',
        '讲题时先请孩子复述题意。需要针对原题生成 AI 讲解或继续追问时，再检查模型是否已经配置。',
        '若使用外接盘，移动或拔下前先确认材料存放位置。换电脑时同时备份学习记录和资料文件。'],'打开自备资料','own']
    ],
    start:[
      ['导入第一份作业','老师在群里发了作业，怎么办？','打开「应用中心 → 背诵与口语 → 导入群作业」。一次可以放进多科消息。',[
        '复制微信群消息，在输入框粘贴。也可以口述，或拖入老师发的图片、PDF 和 Word 文档。',
        '检查拆出的学科、页码和练习方式。比如“完成同步第 20 至 22 页”和“背诵第二段”应当是两项。通知和选做题可以取消勾选。',
        '需要反复练的内容勾选复习，核对日期后再加入待办。小管家等平台要求上传的作业，最后仍要回原平台提交。'],'导入群作业','inbox'],
      ['添加自备资料','图片和文档不用手填路径','零散文件直接拖入，整套资料可以挂载文件夹。',[
        '打开「应用中心 → 自备资料」，从资源管理器拖入文件。也可以点击选择文件。',
        '如果是一整套教材，在学习资源中心选择挂载文件夹。保留原来的文件夹，外接盘要保持连接。',
        '要把图片里的文字做成练习，去「背诵与口语 → 添加材料」核对文字，再选段练习。'],'打开自备资料','own'],
      ['孩子从哪里开始','今晚先做哪一项？','从「全局看板 → 学习待办」看今天的任务。',[
        '先核对现在用的是谁的档案，再让孩子选一项能独立完成的任务。',
        '纸面练习做完再标记。背诵任务先读熟，再合上课本试背。',
        '家长看一眼有没有漏掉订正、拍照、签名和老师要求的打卡。'],'查看学习待办','todo']
    ],
    learn:[
      ['课文分段听读背','老师只要求背一段，怎么练？','在「应用中心 → 背诵与口语」选材料。原文和练习记录分开保留。',[
        '点「添加材料」，拍课文、贴文字或拖入图片。按课本分好自然段，核对识别错的字。',
        '选择指定段落，先听一遍，再朗读，最后背诵。听、读、背分别记录。',
        '把不熟的段落单独安排复习。勾选复习后按第 1、2、4、7、15 天安排。'],'打开背诵与口语','practice73'],
      ['单词跟读与听写','用同一组词练听、说、写','在「背诵与口语 → 单词陪练」里，每行输入一个单词或短语。',[
        '先用磨耳朵熟悉读音。跟读时点麦克风，允许使用后再开口。',
        '纸笔听写时先在纸上写完，再对照原词。在线听写可以直接输入拼写。',
        '看练习记录，把漏写的字母圈出来，下一轮只练还拿不准的词。'],'打开单词陪练','words'],
      ['录成绩和查排名','怎么查各科成绩和排名？','从「成绩管理」看各科最近一次分数，从「考试中心」看同一场考试。',[
        '拖入成绩截图或表格。核对日期、科目、分数和考试场次，确认后保存。',
        '单科未写满分时默认 100 分。点「修改」可调整。试卷是 120 分制时，填 120 再看得分率。',
        '打开考试中心，选择场次。有学校原始成绩单的场次还可看名次。总分单列，学科不明确的先补学科。'],'打开成绩管理','scores'],
      ['整理课堂笔记','把拍下来的几页笔记放在一起','打开「学科资料 → 笔记与资料」。',[
        '拍照、粘贴截图或添加 PDF。一次只整理一个主题，先按课本顺序排好。',
        '核对识别出来的文字，尤其注意否定词、数字和单位。保存时写清学科和标题。',
        '勾选同一主题的笔记和课件整理讲义，或点「安排复习」把材料放进陪学清单。'],'打开笔记与资料','studyNotes']
    ],
    together:[
      ['错题怎么讲','先听孩子说到哪一步','试着只问一句：“这道题，你从哪里开始拿不准的？”',[
        '请孩子圈出已知条件，再用自己的话说要解决什么。先听完，不急着纠正。',
        '只给一个提示。比如碰到相交线，先问“这两个角共用一个顶点吗？两条边各自往哪儿延长？”',
        '合上解析，请孩子自己重做。隔两天再试一次，看看他能不能说出理由。'],'打开错题本','errors'],
      ['背完以后怎么查','会背了，还要查哪些地方？','口头背得流利，落笔时也可能写错字。',[
        '家长只报篇名，请孩子在纸上默写指定句子。',
        '对照原文，先圈出错字，再请孩子说说是哪一笔、哪个偏旁写错了。',
        '第二天只抽查昨天出错的句子。老师有签字要求时，检查过关后在纸上签名。'],'打开陪练与复习','desk'],
      ['考完先看什么','先选一个值得再练的地方','看一次考试，先核对分制，再找具体题目。',[
        '选中这次考试，检查各科满分是否和原卷一致。不同分制先看得分率。',
        '从失分里挑一道孩子能说出思路的题，分清是没读懂、没掌握还是写错了。',
        '让孩子定一个小目标，例如下次动笔前先画出题目里的条件。复测时再看有没有做到。'],'打开考试中心','exams47']
    ],
    faq:[
      ['为什么只显示一科','已经录了多科，只看到一科？','先检查当前孩子、年级、学科筛选和日期范围。',[
        '切回「全部学科」和「全部时间」。上方显示各科最近一次成绩，点学科可以查看对应记录。',
        '展开学校成绩单，查看总分、排名和学科待核的记录。补齐学科后再保存，避免重复录入。',
        '若要看同一次考试的所有科目，到考试中心选场次。'],'查看成绩管理','scores'],
      ['图片拖不进去','拖入文件后没有反应？','先确定你要存原件，还是提取文字做练习。',[
        '要保存文件，打开「自备资料」。要读取文字，拖进群作业、笔记或练习材料的输入框。',
        '聊天里的缩略图拖不动时，先打开原图复制，点进输入框按 Ctrl + V。也可以先保存到电脑，再选择文件。',
        '群作业每批最多 12 份文件。录成绩时请一次只放一张截图或一份表格。'],'去添加资料','own'],
      ['麦克风没反应','说话后没有文字，怎么检查？','先点输入框，再开启语音输入。',[
        '检查麦克风有没有静音，确认系统允许当前客户端或浏览器使用麦克风。',
        '先说一句短话，等识别结果出现。英语练习选跟读，录作业时可用中文口述。',
        '仍不能使用时，可先粘贴文字完成任务。反馈时说明使用的设备和出现问题的页面。'],'联系与反馈','help'],
      ['公告和日志在哪','想看开发者留言或版本改动？','右上角铃铛是家长公告。',[
        '点铃铛阅读开发者写给家长的话。读过后，这个浏览器的提示红点会消失。',
        '查功能改动时，打开「系统设置 → 更新日志」，按日期查找。'],'查看更新日志','updates']
    ]
  }
  function guide(panel,key,host){
    const topics=guides[key]
    panel.innerHTML=`<div class="guide98"><div class="index98"><strong>${labels[key]}</strong>
      <div role="group" aria-label="选择主题">${topics.map(([label],i)=>`<button type="button" data-topic98="${i}">${label}</button>`).join('')}</div>
      <select aria-label="选择主题">${topics.map(([label])=>`<option>${label}</option>`).join('')}</select></div>
      <article aria-live="polite"></article></div>`
    const article=panel.querySelector('article'),select=panel.querySelector('select')
    const buttons=panel.querySelectorAll('[data-topic98]')
    function choose(i){
      const [label,title,lead,steps,action,target]=topics[i]
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
      select.selectedIndex=i
      article.innerHTML=`<small>家长指南　/　${labels[key]}</small><h1>${title}</h1><p>${lead}</p>
        <ol>${steps.map(x=>`<li>${x}</li>`).join('')}</ol><button type="button" class="jump98">${action}　→</button><p role="status"></p>`
      panel.scrollTop=0
      article.querySelector('button').onclick=()=>{
        if(Object.hasOwn(labels,target))return open(target)
        if(guard29.blocked||guard29.visitor||student24.active()){
          article.querySelector('[role=status]').textContent='请先切换到家长模式，再打开这项功能。'
          return
        }
        host.close()
        if(['inbox','words','desk'].includes(target))window.familyPractice73.exercise81(target)
        else openPath13(target)
      }
    }
    buttons.forEach((b,n)=>b.onclick=()=>choose(n))
    select.onchange=()=>choose(select.selectedIndex)
    choose(0)
  }
  const primary98=['about','start','learn','together','faq','help']
  const extra98=['story','site','privacy','terms','invite']
  const tabsHTML=keys=>keys.map(k=>`<button type="button" role="tab" data-doc45="${k}" data-project="${k}" id="tab64-${k}" aria-controls="panel64-${k}">${labels[k]}</button>`).join('')
  function open(key='about'){
    if(!Object.hasOwn(labels,key))return
    const id='info57'
    let host=document.getElementById(id)
    if(!host){
      host=document.createElement('dialog')
      host.id=id
      host.className='fdInfo64'
      host.setAttribute('aria-label','家有同桌 · 家长指南')
      host.innerHTML=`<div class="brand64">${logo}<strong>家有同桌</strong><span>FamilyDesk</span><button type="button" data-exit45 data-exit aria-label="关闭" title="关闭 (Esc)">×</button></div>
        <div class="tabs64" role="tablist" aria-label="家长指南">${tabsHTML(primary98)}
          <div class="more98" role="presentation">${tabsHTML(extra98)}</div></div>
        ${Object.keys(labels).map(k=>`<div role="tabpanel" tabindex="0" id="panel64-${k}" aria-labelledby="tab64-${k}" hidden></div>`).join('')}`
      document.body.append(host)
      const tabs=Array.from(host.querySelectorAll('[role=tab]'))
      host.onclick=e=>{
        const tab=e.target.closest('[role=tab]')
        if(tab)open(tab.dataset.project)
        if(e.target.closest('[data-exit]'))host.close()
      }
      host.onkeydown=e=>{
        if(e.altKey||e.ctrlKey||e.metaKey||!tabs.includes(e.target))return
        const i=tabs.indexOf(e.target),n=tabs.length
        const next={ArrowRight:(i+1)%n,ArrowLeft:(i+n-1)%n,Home:0,End:n-1}[e.key]
        if(next===undefined)return
        e.preventDefault()
        open(tabs[next].dataset.project)
      }
      host.addEventListener('close',()=>{if(!host.open)host.remove()})
    }
    const tab=host.querySelector('#tab64-'+key)
    for(const item of host.querySelectorAll('[role=tab]')){
      const selected=item===tab
      item.tabIndex=selected?0:-1
      item.setAttribute('aria-selected',String(selected))
      if(selected)item.setAttribute('aria-current','page')
      else item.removeAttribute('aria-current')
      host.querySelector('#'+item.getAttribute('aria-controls')).hidden=!selected
    }
    if(!host.open)host.showModal()
    tab.focus({preventScroll:true})
    const panel=host.querySelector('#panel64-'+key)
    if(panel.childElementCount)return
    if(guides[key])return guide(panel,key,host)
    if(key==='story')key='about'
    if(key==='invite'){
      panel.innerHTML='<div id="invite56" class="fdLinkDialog56"></div>'
      fillInvite(panel.firstElementChild)
    }else if(key==='site'){
      panel.innerHTML='<div id="official56"></div>'
      fillSite(panel.firstElementChild,host)
    }else{
      panel.innerHTML=window.familyPages57.render(key)
    }
  }
  const site=()=>open('site'),invite=()=>open('invite')
  window.fdLinks56={site,invite,open,labels:{about:'家长指南',site:labels.site,privacy:labels.privacy,terms:labels.terms,invite:labels.invite,help:labels.help}}
})()

// Project and help pages only reference public information.
;(()=>{
 const pages={
  about:['关于我们','家有同桌 · FamilyDesk','让家长辅导有方法，让孩子学习有方向。','把备课交给 AI，把时间留给孩子。先让孩子说思路，再根据卡住的地方给提示。过几天换一道题独立试试，用学习记录看懂孩子的变化。','创始人　张禹煊','毕竟，孩子是我们一辈子的事业。'],
  privacy:['隐私政策','家庭资料由你管理','请监护人陪同使用，用昵称就可以建档。孩子的档案、练习、错题和成绩保存在运行本系统的电脑或家庭服务器。共用的试卷和学习资源可由不同档案使用。浏览器还会保存偏好和待同步的记录。','麦克风和相机由你主动开启。本机版可通过 Windows 中文听写处理录音。使用系统输入法时，请查看所用输入法的隐私设置。','配对手机时，选定练习和照片会通过家庭局域网传输。使用外接模型、知识库或第三方服务前，请先核对发送的内容和服务商设置。','推荐卡和推荐语仅使用公开介绍和 GitHub 链接。打开外部网页后，由相应网站处理访问请求。','在家庭档案中更正资料，在记录页面管理学习记录。清理设备前先确认已备份，另行保管或删除导出的文件。'],
  terms:['使用条款','陪孩子一起学习','本项目供家庭学习与辅导使用。请监护人协助孩子设置账号、选择资源和使用联网功能。','请只导入自己有权使用的资料，分享前检查截图和文档中是否含有个人信息。','切题、文字识别和 AI 讲解可能有误，请对照原卷、教材或老师的要求核对。学习统计仅供家庭参考。','源代码授权以项目随附的 LICENSE 文件为准。外部服务的账号、费用和使用条件由相应服务商提供。']
 }
 pages.help=['联系与反馈','登录遇到问题？','请先核对所选身份和登录码。需要协助时，请联系这台设备的家长或管理员。','反馈问题时，请说明使用的版本和操作步骤。公开提交前，请隐去孩子的姓名、学校、成绩和登录信息。']
 function open(key){return window.fdLinks56.open(key)}
 function render(key){
   const [title,heading,...paras]=pages[key]
   const feedback=key==='help'?'<a target="_blank" rel="noopener noreferrer" href="https://github.com/zhangping121-bit/family-tutor-local/issues">前往 GitHub 反馈问题 ↗</a>':''
   return `<article class="copy64"><h1>${title}</h1><h2>${heading}</h2>${paras.map(text=>'<p>'+text+'</p>').join('')}${feedback}</article>`
 }
 const entries=Object.entries(window.fdLinks56.labels)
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
 window.familyPages57={open,footer,render,suggest(m){
  return entries.filter(([k,t])=>(t+({invite:'发给朋友 分享 发送 推荐卡 二维码 介绍给好友',site:'官网 主页 下载 安装',about:'项目简介 家有同桌 familydesk'}[k]||'')).includes(m)).map(([k,t])=>['links',t,k==='invite'?'复制推荐语或保存带二维码的推荐卡':'家有同桌 · FamilyDesk',()=>open(k)])
 }}
})()
