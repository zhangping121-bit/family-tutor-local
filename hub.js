// Offline shortcuts and release notices. Callers supply only the tools available in their edition.
window.StudyHub = (() => {
  const paths = {
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    bell: 'M5 10a7 7 0 0 1 14 0v4l2 3H3l2-3zM10 20a2.5 2.5 0 0 0 4 0M12 2v1',
    paper: 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h5',
    upload: 'M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6',
    search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0zm-2 5 6 6',
    check: 'M9 4H5v17h14V4h-4M9 2h6v4H9zM8.5 13l2.5 2.5 5-5',
    repeat: 'M3 10a9 9 0 1 1 1 7M3 4v6h6M12 7v5l3 2',
    file: 'M3 6h7l2 2h9v12H3zM3 11h18',
    focus: 'M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 9v4l3 2M10 2h4M18 6l2-2',
    pencil: 'M4 15 16 3l5 5L9 20l-6 1zM13 6l5 5M13 21h8',
    calc: 'M3 7h7M6.5 3.5v7M14 7h7M4 14l5 5m0-5-5 5M14 15h7m-7 4h7',
    book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    play: 'M3 5h18v14H3zM10 9v6l5-3z',
    music: 'M9 17V6l11-3v12M9 10l11-3M9 17a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0m11-2a3.5 2.8 0 1 1-7 0 3.5 2.8 0 1 1 7 0',
    picture: 'M3 4h18v16H3zM3 17l5-5 3 3 4-5 6 6M10 8a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 1 1 2.8 0',
    pen: 'M12 3l8 9-5 7H9l-5-7zM12 3v8m2 2a2 2 0 1 1-4 0 2 2 0 1 1 4 0M9 22h6',
    sound: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
    triangle: 'M3 20 20 3v17zM13 16l3-3v3zM7 16l2 2M11 12l2 2',
    weather: 'M8 19a4 4 0 1 1 1-7 5 5 0 0 1 10 1 3 3 0 0 1-1 6zM5 8a5 5 0 0 1 9-1M4 3l1 1M10 1v1M1 8h1',
    plus:'M5 12h14M12 5v14', close:'M6 6l12 12M6 18 18 6', back:'M19 12H5m7-7-7 7 7 7',
    save:'M4 14v6h16v-6M12 3v12m-5-5 5 5 5-5',
    calendar:'M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 14h2m4 0h2m-8 3h2'
  }
  const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name] || paths.book}"/></svg>`
  const el = (tag, cls, text) => {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (text != null) node.textContent = text
    return node
  }
  function button(label, fn, glyph) {
    const b = el('button','hubButton')
    b.type = 'button'
    b.setAttribute('aria-label',label)
    b.title = label
    if (glyph) b.innerHTML = icon(glyph)
    else b.textContent = label
    b.onclick = fn
    return b
  }
  function dialog(title) {
    const d = el('dialog','hubDialog')
    d.setAttribute('aria-label',title)
    const head = el('div','hubTop')
    head.append(el('h2','',title),button('关闭',()=>d.close(),'close'))
    const body = el('div','hubBody')
    d.append(head,body)
    document.body.append(d)
    d.addEventListener('close',()=>d.remove(),{once:true})
    return {d,body}
  }
  function create(namespace, entries, defaults) {
    const menuKey = namespace+'.shortcuts', readKey = namespace+'.readRelease'
    const memory = new Map()
    function read(k) {
      if (memory.has(k)) return memory.get(k)
      try { return localStorage.getItem(k) } catch { return null }
    }
    function save(k,v) {
      try { localStorage.setItem(k,v);memory.delete(k);return true }
      catch { memory.set(k,v);return false }
    }
    // A running timer uses the wall clock, including time spent in another tool.
    let until = 0, remaining = 1500, minutes = 25
    function timer() {
      const {d,body} = dialog('专注计时')
      const select = el('select')
      select.setAttribute('aria-label','专注时长')
      for(const n of [1,5,10,15,25,45]) select.add(new Option(n+' 分钟',n,false,n===minutes))
      const display = el('div','hubTime')
      display.setAttribute('role','timer')
      const run = button('开始',()=>{
        tick()
        if (until) until=0
        else {
          if (!remaining) remaining=minutes*60
          until=Date.now()+remaining*1000
        }
        tick()
      })
      const reset = button('重置',()=>{ until=0;remaining=minutes*60;tick() })
      select.onchange=()=>{ minutes=Number(select.value);reset.click() }
      function tick() {
        if(until) remaining=Math.max(0,Math.ceil((until-Date.now())/1000))
        if(!remaining) until=0
        display.textContent=remaining?[Math.floor(remaining/60),remaining%60].map(n=>('0'+n).slice(-2)).join(':'):'本轮完成'
        const label=until?'暂停':remaining===minutes*60?'开始':remaining?'继续':'再来一轮'
        run.textContent=label;run.setAttribute('aria-label',label);run.title=label
        select.disabled=Boolean(until)
      }
      body.classList.add('hubMini')
      body.append(select,display,run,reset,el('p','','关闭面板后继续计时，刷新网页后重置。'))
      tick()
      const interval=setInterval(tick,300)
      d.addEventListener('close',()=>clearInterval(interval),{once:true})
      d.showModal()
    }
    let scratch=''
    function notebook() {
      const {d,body}=dialog('草稿纸')
      const area=el('textarea')
      area.setAttribute('aria-label','本页草稿')
      area.placeholder='写下解题步骤、易错点或要追问的内容…'
      area.value=scratch;area.rows=9
      area.oninput=()=>{ scratch=area.value }
      body.append(area,el('small','','草稿只在当前页面保留，刷新或关闭网页后清空。'))
      d.showModal();area.focus()
    }
    const tools=[
      ...entries,
      {key:'focus',title:'专注计时',desc:'按学习计划设定 1 至 45 分钟',icon:'focus',color:'orange',open:timer},
      {key:'note',title:'草稿纸',desc:'随手记下解题步骤和疑问',icon:'pencil',color:'violet',open:notebook}
    ]
    const byKey=new Map(tools.map(t=>[t.key,t]))
    function savedMenu(){
      let keys
      try {keys=JSON.parse(read(menuKey))} catch {}
      if(!Array.isArray(keys)) keys=defaults
      return [...new Set(keys.filter(k=>byKey.has(k)))]
    }
    function mount(host,close=()=>{}) {
      let ids=savedMenu()
      host.classList.add('hubPanel')
      const mine=el('div','hubGrid'), more=el('div','hubGrid hubMore')
      const search=el('input','hubSearch')
      search.type='search';search.placeholder='查找更多应用';search.setAttribute('aria-label',search.placeholder)
      const status=el('span','hubStatus')
      status.setAttribute('role','status')
      const first=el('div','hubHeading'), second=el('div','hubHeading')
      const reset=button('恢复默认',()=>{
        ids=defaults.slice()
        changed('已恢复默认菜单')
      })
      first.append(el('h2','','我的菜单'),status,reset)
      second.append(el('h2','','更多应用'),search)
      host.replaceChildren(first,mine,second,more)
      function changed(message) {
        status.textContent=save(menuKey,JSON.stringify(ids))?message:'无法保存，当前页面内有效'
        render()
      }
      function tile(t,pinned) {
        const card=el('div','hubTile')
        const launch=button(t.title,()=>{close();t.open()})
        launch.className='hubLaunch';launch.dataset.tool=t.key
        const glyph=el('span','hubIcon '+(t.color||'blue'))
        glyph.innerHTML=icon(t.icon)
        const label=el('span','hubLabel')
        label.append(el('strong','',t.title))
        if(!pinned)label.append(el('small','',t.desc))
        launch.replaceChildren(glyph,label)
        const toggle=button((pinned?'从我的菜单移除':'添加到我的菜单')+' · '+t.title,()=>{
          const parent=pinned?mine:more
          const index=Array.from(parent.children).indexOf(card)
          ids=pinned?ids.filter(k=>k!==t.key):[...ids,t.key]
          changed('已'+(pinned?'移除':'添加')+'「'+t.title+'」')
          const next=parent.children[index]||parent.lastElementChild
          ;(next?.querySelector('.hubToggle')||search).focus({preventScroll:true})
        },pinned?'close':'plus')
        toggle.classList.add('hubToggle')
        card.append(launch,toggle)
        return card
      }
      function render(){
        mine.replaceChildren(...ids.map(key=>tile(byKey.get(key),true)))
        if(!ids.length)mine.append(el('p','hubEmpty','点击下方应用的加号，放到这里。'))
        reset.disabled=JSON.stringify(ids)===JSON.stringify(defaults)
        const term=search.value.trim().toLowerCase()
        const rest=tools.filter(t=>!ids.includes(t.key)&&(t.title+' '+t.desc+' '+(t.tags||'')).toLowerCase().includes(term))
        more.replaceChildren(...rest.map(t=>tile(t,false)))
        if(!rest.length)more.append(el('p','hubEmpty',term?'没有找到匹配的应用，也可以看看上方的菜单。':'所有应用都已添加。'))
      }
      host.addEventListener('hubSync',()=>{ids=savedMenu();render()})
      search.oninput=render
      render()
    }
    function openHub(){
      const {d,body}=dialog('应用中心')
      d.classList.add('hubWide')
      mount(body,()=>d.close())
      d.showModal()
    }
    const bell=button('更新公告',showNews,'bell')
    bell.classList.add('hubBell')
    let releases=[],fullLog
    function refresh(){
      const current=releases[0]
      if(!current) return
      const unread=read(readKey)!==(current.id||current.version)
      bell.classList.toggle('hubUnread',unread)
      bell.title=(unread?'有新版本 · ':'更新公告 · ')+current.version
      bell.setAttribute('aria-label',unread?'更新公告，有新版本':'更新公告')
    }
    function markRead(){
      if(releases.length)save(readKey,releases[0].id||releases[0].version)
      refresh()
    }
    function setReleases(items,all){
      releases=items;fullLog=all
      refresh()
    }
    window.addEventListener('storage',e=>{
      if(e.key===readKey||e.key===null)refresh()
      if(e.key===menuKey||e.key===null)document.querySelectorAll('.hubPanel').forEach(p=>p.dispatchEvent(new Event('hubSync')))
    })
    function showNews(){
      const {d,body}=dialog('更新公告')
      body.classList.add('hubNews')
      const nav=el('div','hubDates'), page=el('div','hubRelease')
      nav.setAttribute('role','group');nav.setAttribute('aria-label','按日期查看版本')
      if(!releases.length){
        body.append(el('p','','暂时无法读取更新记录，请刷新页面重试。'))
        d.showModal();return
      }
      const buttons=[]
      function choose(i){
        const item=releases[i]
        buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)))
        const list=el('ol')
        item.changes.forEach(change=>list.append(el('li','',change)))
        page.replaceChildren(el('small','',item.date+'  ·  '+item.version),el('h3','',item.title),list)
        if(fullLog)page.append(button('查看完整日志',()=>{d.close();fullLog()}))
        page.scrollTop=0
      }
      releases.forEach((item,i)=>{
        const b=button(item.date+' '+item.version,()=>choose(i))
        b.replaceChildren(el('strong','',item.date),el('small','',item.version))
        nav.append(b);buttons.push(b)
      })
      body.append(nav,page)
      choose(0);d.showModal();markRead()
    }
    return {mount,openHub,bell,showNews,setReleases,markRead}
  }
  return {create, dialog}
})()
