const $ = (x) => document.getElementById(x),
  H = (x) =>
    String(x ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;'),
  B = (s, f, c = '') => `<button class="${c}" onclick="${H(f)}">${s}</button>`
const hash15 = 'ad8ebb430945d75d47fe212e5094f4e21a532ec3b72777e39d8ad917d24dfd2d',
  native = { id: hash15, name: '', items: [], pages: [], keys: [], built: true },
  topics = [],
  sheets = [],
  pics = [],
  bank = [],
  refs = [],
  ranges = []
let all = [],
  book = native,
  filter = 0,
  topic = -1,
  view = '',
  q,
  mode,
  idx = 0,
  quizChoice = -1,
  returnY = 0,
  goBack,
  autoTimer,
  speechId = 0,
  timed = 0,
  timer,
  notice,
  remember = {}
const hist = () => (remember[book.id] ??= {}),
  stat = (item) => (hist()[item.n] ??= {})
function tip(t) {
  clearTimeout(notice)
  $('toast').textContent = t
  $('toast').hidden = false
  notice = setTimeout(() => ($('toast').hidden = true), 3200)
}
function halt() {
  clearTimeout(autoTimer)
  speechId++
  window.speechSynthesis?.cancel()
  if ($('player')) $('player').remove()
}
function screen(name, html, y = 0) {
  const old15 = view
  beforeScreen15(name)
  rememberBars11()
  if (name !== 'tonight') context14 = 'tonight'
  if (view === 'shelf') {
    clearFiles17($('root'))
    stopVideo()
    if (name !== 'shelf') asMistakes = false
  }
  if ($('videoPane')?.open) $('videoPane').close()
  halt()
  if (!['teach', 'course'].includes(name)) {
    endTime()
  }
  $('toast').hidden = true
  view = name
  window.speechSynthesis?.cancel()
  nav11(name)
  $('root').innerHTML = html
  restoreBars11()
  afterScreen15(old15, name, y)
  if (navReady13) evening.trail38.attach()
}
function studyCount26(o) {
  const history = remember[o.id] || {}
  const visited = new Set()
  for (const row of Object.values(get11('visits23') || {})) {
    if (row?.book === o.id && row.time) visited.add(String(row.n))
  }
  for (const [id, n, kind] of events) {
    if (id === o.id && ['seen', 'done', 'ok', 'hint', 'retry'].includes(kind)) visited.add(String(n))
  }
  return o.items.filter(
    (x) =>
      typeof history[x.n]?.wrong === 'boolean' ||
      history[x.n]?.done ||
      Array.isArray(history[x.n]?.cursor) ||
      visited.has(String(x.n)),
  ).length
}
function pct() {
  const n = studyCount26(book),
    marked = book.items.filter((a) => stat(a).done).length
  return `<div class="sheet row bar"><b>学习进度</b><progress value="${n}" max="${book.items.length || 1}"></progress>已学 ${n} / ${book.items.length} · 手动标记已讲 ${marked} 题</div>`
}
function selectGroup(t) {
  topic = t
  filter = 0
  list()
}
const matches = (x, f) => [true, !stat(x).done, stat(x).done, stat(x).wrong][f],
  names = (x) => x.ts.map((t) => topics[t]?.[0] || '待确认').join(' · ')
function sharedEditor38() {
  if (!book.items.length) return ''
  const options = book.items.map((x) => `<option value="${Number(x.n)}">第 ${Number(x.n)} 题</option>`).join('')
  return `<details class="sharedEditor38"><summary onclick="if(!this.parentElement.open)readShared38(this.nextElementSibling)">设置共用材料</summary>
    <form class="row" id="sharedEditor38" onsubmit="saveShared38(event)">
    <label>从 <select name="first" onchange="readShared38(this.form)">${options}</select></label>
    <label>到 <select name="last">${options}</select></label>
    <textarea name="material" rows="3" maxlength="5000" aria-label="共用材料" placeholder="粘贴这几道题共用的文字材料。清空并保存可取消关联。"></textarea>
    <button class="green">保存共用材料</button></form></details>`
}
function readShared38(form) {
  const a = Number(form.elements.first.value),
    m = histFor(book)['shared38_' + a] || ''
  form.elements.material.value = m
  let last = a
  if (m)
    for (const item of book.items.slice(form.elements.first.selectedIndex + 1)) {
      if (histFor(book)['shared38_' + item.n] !== m) break
      last = item.n
    }
  form.elements.last.value = String(last)
}
function saveShared38(ev) {
  ev.preventDefault()
  const f = ev.target.elements,
    a = f.first.selectedIndex,
    b = f.last.selectedIndex
  if (a < 0 || b < a) return tip('请核对起止题号。')
  const text = f.material.value.trim()
  for (const x of book.items.slice(a, b + 1)) histFor(book)['shared38_' + x.n] = text
  save()
  ev.target.parentElement.open = false
  tip(text ? '已关联共用材料。' : '已取消关联。')
}
function list(y = 0) {
  activeSubject = subjectOf(book)
  if (!book.items.length) return paper()
  let a = book.items.filter((x) => (!volume || x.volume === volume) && (topic < 0 || x.ts.includes(topic))),
    items = a.filter((x) => matches(x, filter))
  screen(
    'list',
    `<div class="row top">${B('← 我的试卷', 'today()', 'flat')}<span class="push"></span>${B('知识点课堂', 'mapView()', 'green') + B('看原卷', 'paper()')}${book.built ? B('评分标准', 'paper(1,true)') : book.keys?.length ? B('配套答案', 'paper(1,true)') : ''}</div><h1>${H(book.name)}</h1><small>${badge(book)}　·　${book.pages.length} 页 · ${book.items.length} 道题 · ${book.built ? '90 分钟 · 120 分　卷头写第二单元，文件与答案写第三单元' : '请核对题图及答案'}</small>${report23.paperMark99(book,all.indexOf(book))}${pct()}
 ${jobsPanel()}${groupTabs()}${sharedEditor38()}${itemBar17()}<div class="row top">${['全部', '未讲', '已讲', '错题'].map((f, j) => B(f + ' ' + a.filter((i) => matches(i, j)).length, 'filter=' + j + ';list()', filter === j ? 'hot' : '')).join('')}<select class="push" aria-label="按知识点" onchange="selectGroup(+this.value)"><option value=-1>全部知识点</option>${topics
   .concat([['待确认']])
   .map(([name], t) =>
     book.items.some((x) => x.ts.includes(t))
       ? `<option value="${t}" ${t === topic ? 'selected' : ''}>${H(name)}</option>`
       : '',
   )
   .join('')}</select></div>
 <div class="row slim">${hist().last && book.items.some((x) => x.n === hist().last) ? B('继续第 ' + hist().last + ' 题', 'resumeQ(' + hist().last + ')', 'green') : ''}</div>
 <div class=empty15 id=empty17 hidden>当前范围内没找到题目。${B('清空搜索', "$('findItem17').value='';searchItems17()")}</div>
  ${
    items
      .map(
        (x) =>
          `<article id="item${x.n}"><div class="row"><span class=num>${x.n}</span><small>${x.lesson8 ? H(x.ref) + '　' : ''}第 ${x.p} 页</small><span class="chip ${stat(x).done ? 'ok' : ''}">${stat(x).done ? '已讲' : '未讲'}</span>${stat(x).wrong ? '<span class="chip bad">错题</span>' : ''}<small>${H(names(x))}</small>${statusFor(x)}${editable17(book, x) ? B(issue17(book, x) || '核对原题', 'editQ(' + x.n + ')', 'flat push ' + (issue17(book, x) ? 'review17' : '')) : ''}</div><p class=prompt>${H(x.d[1].slice(0, 112))}</p>${qVideos(book, x)}<div class="actions row">${[
            ['讲这道题', 0],
            ['提示', 1],
            [book.built ? '图解' : '提纲', 2],
            ['讲解', 6],
            ['变式', 3],
            ['视频 ' + actualFiles27(questionClips(book, x)).length + ' 个', 5],
          ]
            .map(([s, i]) => B(s, 'teach(' + x.n + ',' + i + ')', i ? '' : 'hot'))
            .join(
              '',
            )}<button class="flat" onclick="familyPractice73.planner({type:'question',id:book.id,n:${Number(x.n)}})">关联学习</button>${B(stat(x).wrong ? '移出错题本' : '收进错题本', 'toggle(' + x.n + ',"wrong")', 'push')}</div></article>`,
      )
      .join('') || '<p class=sheet>这组暂时没有题目。可以切换筛选，或去整张卷子里补题。</p>'
  }`,
    y,
  )
  $('findItem17').onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) openFirst17()
  }
}
function toggle(n, k) {
  let state = stat(book.items.find((x) => x.n === n))
  state[k] = !state[k]
  if (k === 'wrong') state.removed = !state[k]
  if (k === 'wrong' && state[k])
    track(
      'mistake',
      book.items.find((x) => x.n === n),
    )
  save()
  if (view === 'list') list(scrollY)
  else flags()
}
function flags() {
  let st = stat(q)
  $('flags').innerHTML =
    B(st.done ? '✓ 已讲 · 撤回' : '标记已讲', `toggle(${q.n},'done')`, st.done ? 'ok' : 'green') +
    B(st.wrong ? '移出错题本' : '收进错题本', `toggle(${q.n},'wrong')`, st.wrong ? 'bad' : '') +
    B('复习规划', 'changeMode(6)') +
    B('下一题 →', 'nextQ()', 'push')
  retell29(book, q, $('flags'))
}
let queue = [],
  sub = 0
function endTime() {
  clearInterval(timer)
  $('clock').innerText = ''
  timed = 0
  queue = []
}
function priority(x) {
  let a = stat(x)
  return a.wrong ? 0 : !a.done ? 1 : 2
}
function nextQ() {
  let a = book.items.filter((x) => (!volume || x.volume === volume) && (topic < 0 || x.ts.includes(topic))),
    next = a[a.findIndex((x) => x.n === q.n) + 1]
  if (next) teach(next.n, 0)
  else list()
}

function teach(n, m = 0) {
  if (!evening.enter(book, n, ['ask', 'hint', 'diagram', 'practice', 'check', 'video', 'explain'][m]))
    original65(book,n)
}
function run(n) {
  teach(n)
}
function resumeQ(n) {
  teach(n)
}

// Only derive a first step from a single, fully matched linear equation.
function equation65(raw) {
  const text=String(raw||'').normalize('NFKC').replace(/[−–]/g,'-').trim()
    .replace(/^(?:第\s*\d+\s*题|\d+\s*[、:])\s*/,'')
    .replace(/^(?:请)?解(?:下列)?方程\s*[:.]?\s*/,'').replace(/[。；;,.]$/,'').trim()
  const m=/^([+-]?)\s*((?:\d+(?:\.\d+)?)?)\s*([xX])\s*([+-])\s*(\d+(?:\.\d+)?)\s*=\s*([+-]?\s*\d+(?:\.\d+)?)$/.exec(text)
  if(!m||!Number(m[2]||1)||!Number(m[5]))return
  const [,sign,coef,x,op,num,right]=m,term=sign+coef+x
  const inverse=op==='-'?'加上':'减去'
  return [
    '看 '+text+'。要把 '+term+' 单独留在左边，怎样消去「'+op+num+'」？',
    '等式两边同时'+inverse+' '+num+'。右边的 '+right+' 应该怎么变？',
    '写出变形后的等式，再想怎样让 '+x+' 的系数变成 1。~把求得的值代回 '+text+'，看左右两边是否相等。'
  ]
}
function opening65(q,lines){
  const hint=equation65(q.text)
  if(hint){
    lines[0]='一元一次方程'
    lines[2]=hint[0];lines[4]=hint[1];lines[5]=hint[2]
    lines[3]='等式两边做同样的运算，才能保持相等。'
    lines[12]='把结果代回原方程，左右两边是否相等？'
  }
  return lines
}
function filterForOriginal65(o,n){
  book=o;activeSubject=subjectOf(o);filter=0;topic=-1
  list()
  requestAnimationFrame(()=>document.getElementById('item'+n)?.scrollIntoView({block:'center'}))
}
function original65(o,n){
  book=o;volume='';activeSubject=subjectOf(o);filter=0;topic=-1
  if(evening.enter(o,n,'ask')){evening.new38();return}
  const x=o.items.find(item=>item.n===n)
  if(!x?.text?.trim())return filterForOriginal65(o,n)
  if(typeof classPage==='function')return run(n,7)
  const dlg=document.createElement('dialog')
  dlg.className='original65'
  dlg.innerHTML=`<h2>第 ${n} 题 · 独立复测</h2><p>${H(x.text)}</p>
    <small>完整讲解还在准备中。请先独立作答，再对照原卷核对。小测不会替原题打勾。</small>
    <div class="row"><button type="button">返回</button><button class="green" type="button">查看原题</button></div>`
  dlg.querySelector('button').onclick=()=>dlg.close()
  dlg.querySelector('.green').onclick=()=>{dlg.close();filterForOriginal65(o,n)}
  dlg.onclose=()=>dlg.remove()
  document.body.append(dlg);dlg.showModal()
}

function guided(q) {
  let t = topics[q.ts[0]],
    text = q.text || '请查看原卷框选部分'
  return opening65(q,[
    t?.[0] || '观察原题',
    text,
    t?.[2] || '这道题给了哪些条件？要找什么？',
    '哪一个词限制了位置、数量或方向？试着把它圈出来。',
    t?.[3] || '画图并标出已知量和未知量。',
    '说出每一步用到的条件。~按纸上的图和算式逐行复查。',
    '本题没有内置标准答案。请对照老师的评分标准检查单位和结论。',
    t?.[4] || '换一个数，哪些步骤还适用？',
    '',
    t?.[5] || '逐步说明依据，再把数值代回原条件。',
    '去掉一个条件，还能得到唯一的答案吗？',
    '尝试找出两个符合剩余条件、结果却不同的例子。',
    '能否独立解释用到了哪个条件？',
  ])
}
function assign(q) {
  q.ts = topics.slice(0, initialTopics).flatMap((t, j) => (t[1].test(q.text) && !(j === 8 && q.text.includes('折痕')) ? [j] : []))
  if (!q.ts.length) q.ts = [topics.length]
  q.d = guided(q)
  return q
}
function download(blob, n) {
  let a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = n
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
let pageNo = 1,
  zoomScale = 1,
  pen = '选题',
  redoStack = [],
  annotation = true
function paper(p = 1, key = false) {
  pageNo = p
  let pages = key ? (book.built ? sheets.slice(4) : book.keys) : book.pages,
    src = pages[p - 1]
  if (!src) return
  let items = key ? [] : book.items.filter((x) => x.p === p),
    id = 'ink' + (key ? 'a' : '') + p,
    st = hist(),
    ink = (st[id] ??= [])
  redoStack = []
  screen(
    'paper',
    `<div class="row top"><h2>${key ? '评分标准' : '整张卷子'}</h2><small>${H(book.name)}</small>${B('题目列表', 'list()')}${book.built || book.keys?.length ? B(key ? '返回原卷' : '评分标准', 'paper(1,' + !key + ')') : ''}</div><div class="row slim">${pages.map((a, i) => B('第 ' + (i + 1) + ' 页', `paper(${i + 1},${key})`, p === i + 1 ? 'green' : '')).join('')}${B('−', 'resizeSheet(-.25)')}${B('＋', 'resizeSheet(.25)')}${B('打印本页', 'print()')}${B('保存图片', 'savePage()')}</div>
 <div class="row slim" id=pens></div>
 <small class=wide id=instr></small><div class=paperbox><div id=paper class=paper style="width:${zoomScale * 100}%"><img id=scan alt="第 ${p} 页">${items.map((x) => `<button class=spot title="讲第 ${x.n} 题" style="${x.col == null ? '' : x.col === 2 ? 'left:7%;width:86%;' : 'left:' + (x.col ? 52 : 7) + '%;width:41%;'}top:${x.start * 100}%;height:${(x.end - x.start) * 100}%" onclick="teach(${x.n},0)"><b>${x.n}</b></button>`).join('')}<canvas id=ink></canvas></div></div>`,
  )
  let canvas = $('ink'),
    ctx = canvas.getContext('2d'),
    image = $('scan'),
    line
  function redraw() {
    if (!canvas.isConnected) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    if (!annotation) return
    for (let l of ink) {
      ctx.beginPath()
      ctx.strokeStyle = l.kind === '荧光笔' ? '#ffce0080' : '#d03925'
      ctx.lineWidth = canvas.width * (l.kind === '荧光笔' ? 0.021 : 0.0038)
      ctx.lineCap = ctx.lineJoin = 'round'
      for (let [x, y] of l.xy) ctx.lineTo(x * canvas.width, y * canvas.height)
      ctx.stroke()
    }
  }
  image.onload = () => {
    canvas.width = image.naturalWidth
    canvas.height = image.naturalHeight
    redraw()
  }
  image.src = src
  function tools() {
    let names = ['选题', '画笔', '荧光笔', '橡皮']
    if (!book.built && !key) names.push('补题')
    $('pens').innerHTML =
      names.map((a) => B(a, `selectPen('${a}')`, pen === a ? 'hot' : '')).join('') +
      B('撤销', 'undoMark(0)') +
      B('恢复', 'undoMark(1)') +
      B(annotation ? '隐藏标注' : '显示标注', 'toggleInk()')
    canvas.style.pointerEvents = pen === '选题' ? 'none' : 'auto'
    canvas.style.touchAction = 'none'
    $('instr').innerText =
      pen === '补题'
        ? '从题目上边缘拖到下边缘，可补题或调整已有题框。'
        : pen === '选题'
          ? '点选题框打开辅导。滚动查看，放大后可横向滚动。'
          : '在原卷上拖动画线。橡皮会擦除触碰到的整笔。'
  }
  window.selectPen = (t) => {
    pen = t
    annotation = true
    tools()
    redraw()
  }
  window.toggleInk = () => {
    annotation = !annotation
    tools()
    redraw()
  }
  window.undoMark = (d) => {
    let a = d ? redoStack : ink,
      b = d ? ink : redoStack
    if (a.length) {
      b.push(a.pop())
      save()
      redraw()
    }
  }
  window.savePage = () => {
    let c = document.createElement('canvas')
    c.width = canvas.width
    c.height = canvas.height
    let a = c.getContext('2d')
    a.drawImage(image, 0, 0)
    a.drawImage(canvas, 0, 0)
    c.toBlob((b) => download(b, '第' + p + '页.png'))
  }
  let pos = (e) => {
    let r = canvas.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]
  }
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId)
    annotation = true
    line = { kind: pen, xy: [pos(e)] }
    if (!['补题', '橡皮'].includes(pen)) {
      ink.push(line)
      redoStack = []
    }
  }
  canvas.onpointermove = (e) => {
    if (!line) return
    let pt = pos(e)
    line.xy.push(pt)
    if (pen === '橡皮') {
      let i = ink.findIndex((l) => l.xy.some(([x, y]) => Math.hypot(pt[0] - x, pt[1] - y) < 0.02))
      if (i >= 0) redoStack.push(...ink.splice(i, 1))
    }
    redraw()
    if (pen === '补题') {
      let y = line.xy[0][1]
      ctx.fillStyle = '#d7972233'
      ctx.fillRect(0, y * canvas.height, canvas.width, (pt[1] - y) * canvas.height)
    }
  }
  canvas.onpointerup = async (e) => {
    if (!line) return
    let a = line.xy[0][1],
      b = pos(e)[1]
    line = null
    redraw()
    if (pen === '补题' && Math.abs(a - b) > 0.01) {
      let n = Number(prompt('填写题号。使用已有题号可以调整原框。', Math.max(0, ...book.items.map((x) => x.n)) + 1))
      if (!Number.isInteger(n) || n < 1) return
      let old = book.items.find((x) => x.n === n)
      if (old && !confirm('替换第 ' + n + ' 题的题框？')) return
      let text = prompt('可填题干关键词，留空按原图讲。', old?.text || '')
      if (text === null) return
      let x = assign({ n, p, text, start: Math.min(a, b), end: Math.max(a, b) })
      await rebuild(x, old?.answer || '')
      paper(p)
      return
    }
    save()
  }
  pen = '选题'
  tools()
  paperTools23(items, p, key, ink, redraw)
}
function resizeSheet(x) {
  zoomScale = Math.min(3, Math.max(0.5, zoomScale + x))
  $('paper').style.width = zoomScale * 100 + '%'
}

let events = [],
  prev = {},
  writes = Promise.resolve(),
  loading = false,
  startPlan = [],
  clockPaused = false
let learner47='',familyState47=null
async function api(path, data) {
  if (path === 'course-profiles' && compatibility29)
    return {
      数学: { 客观: 6, 简答: 3, 证明: 1 },
      语文: { 客观: 5, 简答: 2, 口述: 2, 写作: 1 },
      英语: { 客观: 5, 翻译: 3, 口述: 2 },
      历史: { 客观: 6, 简答: 3, 口述: 1 },
      地理: { 客观: 6, 简答: 3, 口述: 1 },
      道法: { 客观: 6, 简答: 3, 口述: 1 },
      政治: { 客观: 6, 简答: 3, 口述: 1 },
      物理: { 客观: 6, 简答: 3, 实验: 1 },
      化学: { 客观: 6, 简答: 3, 实验: 1 },
      生物: { 客观: 6, 简答: 3, 实验: 1 },
      科学: { 客观: 6, 简答: 3, 实验: 1 },
      信奥: { 客观: 9, 编程: 1 },
    }

  const form = data instanceof FormData,
    r = await fetch('/api/' + path, {
      method: data === undefined ? 'GET' : 'POST',
      headers: { 'X-Tutor': 'local', ...(learner47?{'X-Learner':learner47}:{}), ...(form ? {} : { 'Content-Type': 'application/json' }) },
      body: data === undefined ? undefined : form ? data : JSON.stringify(data),
      keepalive: data !== undefined && !form && JSON.stringify(data).length < 10000,
    })
  if (!r.ok) {
    const err = await r.json().catch(() => ({}))
    if(r.status===409&&String(err.detail).includes('切换孩子'))tip('另一窗口已切换孩子，请刷新档案。')
    throw Object.assign(Error(typeof err.detail === 'string' ? err.detail : '本机课程库暂时无法写入'), {
      status: r.status,
    })
  }
  return r.json()
}
// Each write is staged separately. Retry only the changed fields, in the same order.
const pending28 = (() => {
  const prefix = () => learner47&&learner47!=='main'?'tutor:kid:'+learner47+':waiting:':'tutor:waiting:28:',
    temp = new Map()
  let last = 0,
    timer = 0,
    working = false
  const list = () => {
    const all = new Map(temp)
    try {
      for (const key of Object.keys(localStorage))
        if (key.startsWith(prefix())) all.set(key, JSON.parse(localStorage.getItem(key)))
    } catch {}
    return [...all].sort(([a], [b]) => a.localeCompare(b))
  }
  function note(msg) {
    let e = $('unsaved28')
    if (!e) {
      e = document.createElement('aside')
      e.id = 'unsaved28'
      e.setAttribute('role', 'status')
      e.innerHTML = '<span></span><button type=button>立即重试</button>'
      e.querySelector('button').onclick = retry
      document.body.append(e)
    }
    e.hidden = !msg
    e.querySelector('span').textContent = msg || ''
    if ($('pending36')) coach29.watch36.sync()
  }
  async function flush() {
    if (working) return
    working = true
    try {
      for (const [k, value] of list()) {
        const rest=parkScores48(k,value);if(Object.keys(rest).length)await student24.persist(rest)
        temp.delete(k)
        try {
          localStorage.removeItem(k)
        } catch {}
      }
      if ($('unsaved28') && !list().length) note('')
    } catch {
      note(temp.size ? '未保存，本机缓存不可用。请保持页面打开并重试。' : '已暂存到此浏览器，连接恢复后将自动保存。')
      clearTimeout(timer)
      timer = setTimeout(retry, 5000)
    } finally {
      working = false
    }
  }
  function retry() {
    writes = writes
      .then(() => (navigator.locks ? navigator.locks.request('tutor-pending-28', flush) : flush()))
      .catch(() => note('保存尚未完成，请重试。'))
    return writes
  }
  function put(delta) {
    last = Math.max(Date.now(), last + 1)
    const k = prefix() + last + '-' + crypto.randomUUID(),
      data = structuredClone(delta)
    try {
      localStorage.setItem(k, JSON.stringify(data))
    } catch {
      temp.set(k, data)
    }
    return retry()
  }
  function overlay(progress) {
    for (const [, delta] of list())
      for (const [id, values] of Object.entries(delta)) {
        if(id===ids11.scores23)continue
        const group = (progress[id] ??= {})
        for (const [k, v] of Object.entries(values))
          group[k] = /^\d+$/.test(k) && v && typeof v === 'object' ? { ...group[k], ...v } : v
      }
    return progress
  }
  window.addEventListener('online', retry)
  return {
    put,
    pending40:()=>list().length,
    overlay,
    restore() {
      if (list().length) return retry()
    },
  }
})()
function draft28(form, key) {
  if (!form || !key) return
  const id = 'tutor:draft:28:' + (learner47==='main'?'':learner47+':')+key
  const fields = [...form.elements].filter((n) =>
    n.matches('input:not([type=password]):not([type=file]),textarea,select'),
  )
  try {
    const data = JSON.parse(sessionStorage.getItem(id))
    if (data)
      fields.forEach((el, n) => {
        if (data[n] != null) {
          if (el.type === 'checkbox') el.checked = !!data[n]
          else el.value = data[n]
        }
      })
  } catch {}
  const stash = () => {
    try {
      sessionStorage.setItem(id, JSON.stringify(fields.map((x) => (x.type === 'checkbox' ? x.checked : x.value))))
    } catch {}
  }
  form.addEventListener('input', stash)
  form.addEventListener('change', stash)
  return () => {
    try {
      sessionStorage.removeItem(id)
    } catch {}
  }
}

function save() {
  let delta = {}
  for (let [k, a] of Object.entries(remember)) {
    let old = prev[k] || {}
    for (let [key, v] of Object.entries(a)) {
      if (JSON.stringify(old[key]) === JSON.stringify(v)) continue
      let dst = (delta[k] ??= {})
      if (/^\d+$/.test(key) && v && typeof v === 'object') {
        dst[key] = Object.fromEntries(
          Object.entries(v).filter(([n, p]) => JSON.stringify(old[key]?.[n]) !== JSON.stringify(p)),
        )
      } else dst[key] = v
    }
  }
  if (Object.keys(delta).length) {
    prev = structuredClone(remember)
    pending28.put(delta)
  }
  return writes
}
function track(kind, x = q, o = book) {
  const st = (histFor(o)[x.n] ??= {}),
    level = st.openHint29 || 0
  if (kind !== 'done') st.openHint29 = 0
  return event29(o, x, kind, level)
}
const topicIndex48 = new Map()
function decorate(x, o = book) {
  if (!x.ai) {
    x.ai = promptCard(x, o)
    x.guideOnly = true
  } else x.guideOnly = false
  assign(x)
  if (!o.built && subjectOf(o) !== '数学') {
    x.ts = [topics.length]
    x.d = guided(x)
  }
  let a = x.ai
  if (!a) return x
  let r = (subjectOf(o) === '数学' ? '' : subjectOf(o) + ' · ') + a.知识点.slice(0, 30),
    known = subjectOf(o) === '数学' && x.ts[0] === topics.length ? topics.slice(0, initialTopics).findIndex((t) => t[1].test(r)) : -1
  if (known >= 0) x.ts = [known]
  if (x.ts[0] === topics.length && r) {
    let i = topicIndex48.get(r) ?? -1
    if (i < 0) {
      i = topics.length
      topicIndex48.set(r,i)
      topics.push([r, /(?!)/, a.开场问题, a.概念, a.检测, a.检测答案])
    }
    x.ts = [i]
  }
  x.d = [
    r,
    x.text,
    a.开场问题,
    a.递进提示,
    a.概念,
    a.推导.replace(/[；;]/g, '~'),
    a.结论,
    a.变式,
    '',
    a.变式答案,
    a.探究,
    a.探究解释,
    a.易错,
  ]
  return x
}
const initialTopics = topics.length
function tidy() {
  for (let o of all)
    for (let x of o.items) if (!x.ai && (!x.ts.length || x.ts[0] >= initialTopics)) x.ts = [topics.length]
}
async function sync() {
  await writes
  let b = book.id,
    [s, h29] = await Promise.all([api('state'), api('health').catch(() => null)])
  if (h29?.ready) compatibility29 = h29.teaching !== 29
  resources = s.resources || []
  remember = pending28.overlay(s.progress)
  if(!window.scopeLoaded50){
    window.scopeLoaded50=true
    if(get11('prefs').packs50?.[profileGrade45()]) applyProfileScope50()
  }
  prev = structuredClone(remember)
  events = restoreHistory29(s.events)
  all = s.books
  topicIndex48.clear()
  topics.length = 0
  for (const k in evening.pack) delete evening.pack[k]
  for (let o of all) {
    o.name = remember[o.id]?.name || o.name
    if (!o.built) o.items.forEach((x) => decorate(x, o))
  }
  tidy()
  book = all.find((a) => a.id === b) || native
}
function statusFor(x) {
  if (x.guideOnly && x.state === 'wait') return '<span class=chip>本机引导卡</span>'
  if (x.fromPhoto) return '<span class=chip>概念讲解 · 无配套答案</span>'
  return !x.state
    ? ''
    : `<span class=chip>${{ ready: '本地课已保存', wait: '排队中', busy: '正在备课', review: '需补题干', error: '待复核' }[x.state]} · ${x.answer ? '有参考答案' : '未配答案'}</span>`
}
function jobsPanel() {
  return jobs17()
}
let revision17 = 0,
  polling = false
async function poll() {
  if (polling || view === 'tonight' || !all.some((o) => o.items.some((x) => ['busy', 'wait'].includes(x.state)))) return
  polling = true
  try {
    let changes = false
    const version17 = revision17,
      batch17 = await api('jobs')
    if (version17 !== revision17) return
    for (let v of batch17) {
      let o = all.find((o) => o.id === v.book),
        x = o?.items.find((x) => x.n === v.n)
      if (!x || (x.state === v.state && x.text === v.q.text && x.answer === v.q.answer)) continue
      if (view === 'tonight' && evening.current() === 'x' + o.id + '_' + x.n) continue
      evening.invalidate17(o.id, v.n)
      delete x.ai
      Object.assign(x, decorate({ ...v.q, state: v.state }, o))
      changes = true
    }
    if (!changes) return
    tidy()
    pollDesk17()
    if (view === 'mapView') mapView(scrollY)
    if (view === 'indexKnowledge') indexKnowledge()
    if (view === 'subjectsPage' && !document.activeElement?.matches('input,select')) subjectsPage()
    if (view === 'ledger' && !document.activeElement?.matches('input,textarea,select')) ledgerBody()
    if (view === 'shelf' && $('books')) bookCards($('search').value)
    if (['teach', 'course'].includes(view) && q?.state === 'ready' && !book.built)
      tip('本地课程有更新，点重讲或切换板块即可查看。')
  } catch {
  } finally {
    polling = false
  }
}
function reference(x) {
  return `<p></p><details class=rule><summary>核对原题与参考答案</summary><p>${H(x.answer || '未按题号匹配到参考答案。')}</p>${book.keys?.length ? B('翻答案页', `paper(${x.ap || 1},true)`) : ''}${B('修正识别 / 重做本题', 'editQ(' + x.n + ')')}${x.state === 'wait' ? B('优先生成', 'prioritize(' + x.n + ')') : ''}</details>`
}
async function prioritize(n) {
  await api('first', { book: book.id, n })
  tip('当前题完成后优先生成这一题')
}
async function rebuild(x, answer) {
  await api('rebuild', { book: book.id, n: x.n, p: x.p, text: x.text, start: x.start, end: x.end, answer })
  await sync()
}
// The toolbar stays outside the scroll area even when the paper is enlarged.
function fitPhoto27(d, src, alt) {
  const picture = d.querySelector('img')
  if (!d.querySelector('.photoWindow27')) {
    d.innerHTML = `<div class="photoBar27">
     <button type="button" aria-label="缩小">−</button>
     <button type="button" aria-label="放大">＋</button>
     <button type="button">全图</button><button type="button">适宽</button>
     <button type="button" data-close>关闭大图</button></div>
     <div class="photoWindow27" tabindex="0"></div>`
    d.querySelector('.photoWindow27').append(picture)
  }
  d.setAttribute('aria-label', '原图预览')
  const wrap = d.querySelector('.photoWindow27')
  const [minus, plus, fit, width, close] = d.querySelectorAll('button')
  let mode = 'all',
    scale = 1
  function resize() {
    if (!d.open || !picture.naturalWidth) return
    const full = wrap.clientWidth,
      ratio = picture.naturalWidth / picture.naturalHeight
    const visible = Math.min(full, Math.floor(wrap.clientHeight * ratio))
    const size = mode === 'all' ? visible : mode === 'width' ? full : Math.round(visible * scale)
    picture.style.width = size + 'px'
    fit.setAttribute('aria-pressed', mode === 'all')
    width.setAttribute('aria-pressed', mode === 'width')
    minus.disabled = size <= visible
    plus.disabled = size >= Math.max(4 * full, picture.naturalWidth)
    if (mode === 'all') {
      wrap.scrollTop = 0
      wrap.scrollLeft = 0
    }
  }
  function change(factor, event) {
    const prev = picture.getBoundingClientRect(),
      frame = wrap.getBoundingClientRect()
    if (!prev.width || !picture.naturalWidth) return
    const px = event?.clientX ?? frame.left + wrap.clientWidth / 2,
      py = event?.clientY ?? frame.top + wrap.clientHeight / 2
    const x = Math.min(1, Math.max(0, (px - prev.left) / prev.width)),
      y = Math.min(1, Math.max(0, (py - prev.top) / prev.height))
    const min = Math.min(
      wrap.clientWidth,
      Math.floor((wrap.clientHeight * picture.naturalWidth) / picture.naturalHeight),
    )
    scale = Math.max(
      1,
      Math.min(Math.max(4 * wrap.clientWidth, picture.naturalWidth), prev.width * factor) / Math.max(1, min),
    )
    mode = scale > 1 ? 'zoom' : 'all'
    resize()
    const after = picture.getBoundingClientRect()
    wrap.scrollLeft += after.left + x * after.width - px
    wrap.scrollTop += after.top + y * after.height - py
  }
  wrap.onwheel = (e) => {
    if (!e.deltaY) return
    e.preventDefault()
    const pixels = e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? wrap.clientHeight : 1)
    change(Math.exp(Math.min(0.4, Math.max(-0.4, -pixels * 0.0022))), e)
  }
  let drag
  picture.draggable = false
  wrap.onpointerdown = (e) => {
    if (e.button !== 0 || e.target !== picture || e.pointerType === 'touch') return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: wrap.scrollLeft, top: wrap.scrollTop }
    wrap.setPointerCapture(e.pointerId)
    wrap.classList.add('panning27')
  }
  wrap.onpointermove = (e) => {
    if (drag?.id !== e.pointerId) return
    wrap.scrollLeft = drag.left + drag.x - e.clientX
    wrap.scrollTop = drag.top + drag.y - e.clientY
  }
  wrap.onlostpointercapture =
    wrap.onpointercancel =
    wrap.onpointerup =
      () => {
        drag = null
        wrap.classList.remove('panning27')
      }
  minus.onclick = () => change(1 / 1.4)
  plus.onclick = () => change(1.4)
  fit.onclick = () => {
    mode = 'all'
    resize()
  }
  width.onclick = () => {
    mode = 'width'
    resize()
    wrap.scrollTop = wrap.scrollLeft = 0
  }
  close.onclick = () => d.close()
  picture.alt = alt || '试卷原图'
  picture.style.width = '100%'
  picture.onload = resize
  picture.src = src
  d.showModal()
  const observer = new ResizeObserver(resize)
  observer.observe(wrap)
  d.onclose = () => observer.disconnect()
  resize()
}

function previewPage(src) {
  fitPhoto27($('zoom'), src)
}
function shelf(mode = 'paper') {
  const mistake = mode === 'wrong',
    q = mode !== 'paper',
    title = mistake ? '收录错题' : q ? '导入试题' : '导入试卷'
  if (view === 'shelf' && mode14 === mode && $('subjectnew')?.value === activeSubject) return
  keep15()
  mode14 = mode
  asMistakes = mistake
  volume = ''
  selected = [[], []]
  screen(
    'shelf',
    `<section class="desk14 import14"><div class=head14><div><h1>${title}</h1><small>${q ? '可粘贴题干、截图，或直接拍照' : '支持照片、PDF 和 Word 文档，多页按添加顺序合并'}</small></div>${B('返回我的试卷', 'today()', 'reset14')}</div>
 <section class=table14>
 <div id=draft15 hidden></div><div class=meta14>${inputsMeta('new')}</div><div class="row"><small id="profile29"></small><button onclick="paper29.preview(document.getElementById('subjectnew').value)">按学科组卷</button></div>
 ${
   q
     ? `<div class=typed14><label>题干<textarea rows=4 id=stem14 placeholder="可粘贴题目，或切换豆包等输入法直接说题。多道题请按 1、2、3 的顺序分行编号。"></textarea></label>
 <label>参考答案（可选）<textarea rows=2 id=ans14 placeholder="有多道题时，按相同题号填入答案。"></textarea></label></div>`
     : ''
 }
 <div class=quickEntry>${student24.active()||guard29.visitor||document.documentElement.dataset.container?'':'<button type="button" id="photo53" onclick="hub47.phone()">手机拍照传回</button>'}${B('上传照片', "quickImport('image/*')")}${B('相机 / 高拍仪', "quickImport('camera')")}${B('导入 PDF', "quickImport('.pdf')")}${B('导入 Word', "quickImport('.docx')")}</div>
 <div class=grid>${[q ? '试题文件' : '试卷文件', '配套答案（可选）'].map((t, k) => `<div class=source14><label class=drop id="zone${k}">${t}<input type=file multiple id="input${k}" accept=".pdf,.docx,image/*" onchange="selection(${k},this.files)"><small id="desc${k}" class=wide>点选或拖入文件</small></label><div id=files${k}></div></div>`).join('')}</div>
 <div class=row><select id=stored aria-label="选已存答案" onchange="if(this.value)selection(1,[],true)"></select>${q ? '' : B('只存答案，稍后补卷', 'onlyKey()', 'flat')}</div><dialog id=snap></dialog>
 <div class=foot14><label><input type=checkbox id=collect ${mistake ? 'checked' : ''}> 同时收录到错题本</label><label><input type=checkbox id=linkKeys48 checked> 补答案时关联同年级原卷，保留学习记录</label>
 ${q?'':'<label><input type="checkbox" id="scanGrade45"> 同时识别卷首成绩（照片或 PDF 首页）</label>'}
 <button class=prime14 id=commit14 onclick="submit14()">${q ? '保存试题并备课' : '导入试卷并备课'} →</button></div><div id=loader role=status></div>
 </section><small>文件在本机处理。导入后可在题目列表核对题干与配套答案。</small>
 <a href="/api/backup" download>备份课程库</a>
 </section>`,
  )
  if (q) {
    $('kindnew').value = '专项练习'
    $('weekrownew').hidden = true
  }
  paper29.importInfo()
  $('subjectnew').onchange = () => {
    activeSubject = $('subjectnew').value
    resourceOptions()
    paper29.importInfo()
  }
  resourceOptions()
  bindImport15()
  for (let i of [0, 1]) {
    let el = $('zone' + i)
    el.ondragover = (e) => e.preventDefault()
    el.ondrop = (e) => {
      e.preventDefault()
      if (!loading) selection(i, e.dataTransfer.files)
    }
  }
}
function selection(i, fs, replace = false) {
  const files = Array.from(fs)
  if (i === 1 && files.length) $('stored').value = ''
  if (replace) selected[i] = files
  else
    for (const f of files) {
      if (!/\.(pdf|docx|jpe?g|png|bmp|webp|tiff?)$/i.test(f.name) && !f.type.startsWith('image/')) {
        tip('请选择图片、PDF 或 DOCX 文件')
        continue
      }
      if (f.size > 80 * 1024 * 1024 || !f.size) {
        tip(!f.size ? '文件为空，请重新选择。' : '单个文件需小于或等于 80 MB。')
        continue
      }
      if (
        !selected[i].some(
          (a) => a === f || (a.name === f.name && a.lastModified === f.lastModified && a.size === f.size),
        )
      )
        selected[i].push(f)
    }
  $('input' + i).value = ''
  $('desc' + i).textContent = selected[i].length
    ? '已选择 ' + selected[i].length + ' 个文件，点击继续添加'
    : '点选或拖入文件'
  $('zone' + i).classList.toggle('has15', !!selected[i].length)
  clearFiles17($('files' + i))
  previewFiles17(i)
  $('loader')?.sync65?.()
}
function file14(i, j, move) {
  let a = selected[i].slice(),
    f = a.splice(j, 1)[0]
  if (move) a.splice(j - 1, 0, f)
  selection(i, a, true)
}
document.addEventListener('paste', (e) => {
  if (view !== 'shelf' || loading || document.querySelector('dialog[open]')) return
  const fs = [...(e.clipboardData?.files || [])].filter((x) => x.type.startsWith('image/'))
  if (fs.length) {
    e.preventDefault()
    selection(e.target.id === 'ans14' || e.target.closest?.('#zone1,#files1') ? 1 : 0, fs)
  }
})
// Package plain text as an offline Word document for the same parser/preview as an uploaded file.
async function makeDoc14(text, label) {
  const lines = text
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  // 单行的 1.5 先按小数处理。显式编号可用“1、5”或“1. 5”。
  const decimal = lines.length === 1 && /^1[.．]\d/.test(lines[0])
  if (decimal || !/^(?:第\s*)?1\s*(?:题|[.．、:：])/.test(lines[0])) lines[0] = '1、' + lines[0]
  return new File([lines.join('\n')], label + '.txt', { type: 'text/plain' })
}
async function submit14() {
  if (loading) return tip('正在处理上一份资料，请稍候。')
  if($('commit14')?.disabled)return
  const btn=$('commit14'),
    err = $('loader'),
    stem = $('stem14')?.value.trim(),
    ans = $('ans14')?.value.trim()
  if ((stem && selected[0].length) || (ans && (selected[1].length || $('stored').value)))
    return (err.textContent = '同一栏请只保留文字或文件中的一种，以免重复导入。')
  if (!stem && !selected[0].length)
    return (err.textContent = mode14 === 'paper' ? '请先选择试卷文件。' : '请粘贴题干、上传试题文件或拍照。')
  btn.disabled = true
  const payload = selected.map((a) => a.slice())
  try {
    if (stem)
      payload[0] = [
        await makeDoc14(
          stem,
          stem
            .split('\n')[0]
            .slice(0, 32)
            .replace(/[\\/:*?"<>|]/g, '_'),
        ),
      ]
    if (ans) payload[1] = [await makeDoc14(ans, '参考答案')]
    if (btn.isConnected) await upload(payload)
  } catch (e) {
    err.textContent = '录入失败。' + e.message
  } finally {
    btn.disabled = false
  }
}

let selected = [[], []]
async function upload(payload = selected) {
  if (loading) return
  if (!payload[0].length) return payload[1].length ? onlyKey() : tip('请先选择试卷')
  let f = new FormData(),
    attr = readMeta('new'),
    collect = $('collect').checked,
    withScore = !!$('scanGrade45')?.checked
  if (!payload[1].length) attr.resource = $('stored').value
  f.append('metadata', JSON.stringify({...attr,link47:!!$('linkKeys48')?.checked}))
  payload.forEach((a, i) => a.forEach((t) => f.append(i ? 'answers' : 'papers', t)))
  let el = $('loader')
  busy15(el, true)
  el.innerText = '正在查找本机课程，首次识别图片需要一些时间。请等到出现备课进度后再关闭此页。'
  loading = true
  try {
    let r = await api('import', f)
    await sync()
    let imported = all.find((o) => o.id === r.id)
    if (!imported) throw Error('该资料已在其他年级或隐藏学科中，请核对后再试。')
    if (!r.cached) Object.assign(histFor(imported), attr)
    filters = { grade: '', term: '', kind: '', week: '' }
    if (collect) {
      for (let x of imported.items) {
        let it = (histFor(imported)[x.n] ??= {})
        if (!it.wrong) {
          collectForReview(it)
          it.collected = Date.now()
          events.unshift([imported.id, x.n, 'mistake', Date.now()])
          api('event', { book: imported.id, n: x.n, kind: 'mistake' })
        }
      }
    }
    doneImport15(el)
    deskFilter14 = {}
    asMistakes = false
    histFor(native).chosen = imported.id
    await save()
    if (el.isConnected) {
      book = imported
      activeSubject = subjectOf(book)
      filter = 0
      topic = -1
      if (collect) {
        logSubject = activeSubject
        logFilter = '待复练'
        logKey = ''
        ledger()
      } else list()
      if (withScore) report23.scanPaper45(payload[0][0], activeSubject, imported.id)
    }
    tip(r.cached ? '已打开之前导入的试卷，没有重复保存' : '已保存原卷。可核对题目和参考答案。')
  } catch (e) {
    el.innerText = e.message
  } finally {
    loading = false
    busy15(el, false)
  }
}

function rename(i) {
  let s = prompt('试卷名称', all[i].name)?.trim()
  if (s) {
    all[i].name = s
    histFor(all[i]).name = s
    save()
    bookCards('')
  }
}
function histFor(o) {
  return (remember[o.id] ??= {})
}
function choose(i, m = 0) {
  volume = ''
  book = all[i]
  activeSubject = subjectOf(book)
  histFor(native).chosen = book.id
  save()
  topic = -1
  filter = 0
  if (m === 2 || !book.items.length) return paper()
  if (m === 1) return mapView()
  list()
}
function mapView(y = 0) {
  volume = ''
  activeSubject = subjectOf(book)
  let gs = topics
    .concat([['待确认']])
    .map(([t], i) => [t, i, book.items.filter((x) => x.ts.includes(i))])
    .filter((d) => d[2].length)
  screen(
    'mapView',
    `<div class=row>${B('← 我的试卷', 'today()', 'flat')}<span class=muted>${H(book.name)}</span>${B('核对题目', 'list()', 'push')}</div>
 <div class="path row">${['导入试卷和答案', '自动分析', '提取知识点', '家长选择', '开始辅导'].map((s, i) => `<span class="${i === 3 ? 'current' : ''}">${i + 1}　${s}</span>`).join('')}</div><h1>今天讲哪个知识点？</h1><small>${book.items.length} 道题 · ${gs.length} 个分组。每组先看错题，再讲新题。</small>${groupTabs()}${jobsPanel()}
 <div class=grid>${gs.map(([s, i, a]) => `<article><div class=tag>${a.length} 题　·　已讲 ${a.filter((x) => stat(x).done).length}</div><h2>${H(s)}</h2>${lessonVideos(topicClips(subjectOf(book), s, i), subjectOf(book) === '地理' || (subjectOf(book) === '生物' && s.includes('概念')))}<div class="row slim">${a.map((x) => B(x.ref || '第 ' + x.n + ' 题', `startTopic(${i},${x.n})`, stat(x).wrong ? 'bad' : '')).join('')}</div><div class="actions row">${B('开始辅导 →', 'startTopic(' + i + ')', 'green')}${B('同组题目', 'selectGroup(' + i + ')', 'flat')}</div></article>`).join('')}</div>`,
    y,
  )
}
function startTopic(t, n) {
  volume = ''
  topic = t
  filter = 0
  run(
    n ||
      book.items
        .filter((x) => x.ts.includes(t))
        .sort((x, y) => (x.ai ? 0 : 10) + priority(x) - ((y.ai ? 0 : 10) + priority(y)))[0].n,
  )
}
function makePlan() {
  let rows = [],
    areas = new Map()
  all.forEach((o, i) =>
    o.items.forEach((x) => {
      let a = remember[o.id]?.[x.n] || {},
        past = events.filter((e) => e[0] === o.id && e[1] === x.n && e[2] !== 'done'),
        last = past[0],
        fails = past.filter((e) => e[2] !== 'ok').length
      let k = subjectOf(o) + ' · ' + (topics[x.ts[0]]?.[0] || '待核对').replace(subjectOf(o) + ' · ', ''),
        area = areas.get(k) || { trouble: 0, count: 0, books: new Set() }
      if (past.length) {
        area.count++
        area.trouble += fails
        area.books.add(i)
        areas.set(k, area)
      }
      let due = last?.[2] === 'ok' && Date.now() - last[3] > 86400000 * (past[1]?.[2] === 'ok' ? 7 : 2)
      let score = a.wrong ? 95 : last && last[2] !== 'ok' ? 85 : due ? 75 : !a.done && !last ? 40 : !last ? 30 : 5
      let why = a.wrong
        ? '错题本待复练'
        : last && last[2] !== 'ok'
          ? '再说一遍就稳了'
          : due
            ? '到了回顾时间'
            : !a.done && !last
              ? '尚未讲过'
              : !last
                ? '讲过，待检测'
                : '近期独立答对'
      if (!o.built && !x.ai) return
      if (o.id === book.id) score += 2
      rows.push({ i, n: x.n, k, why, score, book: o.name })
    }),
  )
  rows.sort((a, b) => b.score - a.score || a.n - b.n)
  if (rows.length) {
    let first = rows[0]
    for (let x of rows) if (x.k === first.k) x.score += 4
  }
  return [rows.sort((a, b) => b.score - a.score), [...areas].sort((a, b) => b[1].trouble - a[1].trouble)]
}
function today() {
  volume = ''
  let h = remember[hash15] || {},
    last = all.findIndex((o) => o.id === h.recent && o.items.some((x) => x.n === remember[o.id]?.last))
  let recent = last >= 0 ? all[last] : null
  book = all.find((o) => o.id === h.chosen) || recent || all[0] || native
  activeSubject = subjectOf(book)
  let [rows, areas] = makePlan(),
    pending = errorRows().filter((x) => x.a.wrong)
  startPlan = rows.filter((x) => x.score >= 75).slice(0, 5)
  screen(
    'today',
    `${desk14(recent, last, pending)}
 ${startPlan.length ? `<article><h2>建议复习</h2>${startPlan.map((a, j) => `<div class="row pick"><div class=flex><strong>${H(a.k)}</strong><small class=wide>${H(a.book)} · 第 ${a.n} 题</small></div><span class=chip>${a.why}</span>${B('讲这道题', 'pickOne(' + j + ')', 'flat')}</div>`).join('')}</article>` : ''}
 ${areas.length ? '<h2>跨卷复习记录</h2>' + areas.map(([k, a]) => `<div class="row sheet bar"><b>${H(k)}</b><small>测过 ${a.count} 题 · 提示或出错 ${a.trouble} 次</small></div>`).join('') : ''}`,
  )
  paintDesk14()
}
function allMistakes() {
  logSubject = logKey = ''
  logFilter = '待复练'
  filters = { grade: '', term: '', kind: '', week: '' }
  ledger()
}
function openSubjectVideos(i) {
  vidSubject = subjectOf(all[i])
  vidSearch = ''
  vidOnly = false
  movieShelf()
}
function quickImport(kind) {
  if (kind === 'camera') return handleCam()
  let a = $('input0')
  a.accept = kind
  a.click()
  setTimeout(() => (a.accept = '.pdf,.docx,image/*'), 1200)
}
function resumeOld(i) {
  volume = ''
  book = all[i]
  activeSubject = subjectOf(book)
  topic = -1
  filter = 0
  let n = hist().last
  if (book.items.some((x) => x.n === n)) resumeQ(n)
  else list()
}
function pickOne(j) {
  book = all[startPlan[j].i]
  activeSubject = subjectOf(book)
  topic = -1
  filter = 0
  run(startPlan[j].n)
}
const subjects = ['数学', '英语', '语文', '生物', '地理', '历史', '道法', '科学', '物理', '化学', '政治', '信息技术', '其他']
let activeSubject = '数学',
  logSubject = '',
  logFilter = '待复练',
  logKey = '',
  logSelection = [],
  stream = null,
  asMistakes = false
function subjectOf(o) {
  return o.built ? '数学' : histFor(o).subject || o.subject || '数学'
}
function optionsSubjects(v, includeAll = false) {
  return (
    (includeAll ? '<option value="">全部学科</option>' : '') +
    subjects.map((t) => `<option ${v === t ? 'selected' : ''}>${t}</option>`).join('')
  )
}
function pickSubject(i, path) {
  activeSubject = subjects[i]
  let o = all.find((a) => subjectOf(a) === activeSubject)
  volume = ''
  if (o) {
    book = o
    topic = -1
    filter = 0
  }
  if (path === 0) indexKnowledge()
  else deskSubject14(activeSubject)
}
function indexKnowledge() {
  let blocks = new Map()
  all.forEach((o, i) => {
    if (subjectOf(o) !== activeSubject || !fits(o)) return
    for (let x of o.items)
      for (let t of x.ts) {
        let n = topics[t]?.[0] || '待核对'
        if (!blocks.has(n)) blocks.set(n, [])
        blocks.get(n).push([i, x.n, t])
      }
  })

  screen(
    'indexKnowledge',
    `<div class="row top">${B('← 所有学科', 'subjectsPage()', 'flat')}<select aria-label="学科" onchange="activeSubject=this.value;indexKnowledge()">${optionsSubjects(activeSubject)}</select>${B('试卷', 'deskSubject14(activeSubject)', 'push')}${B('看本学科错题', 'logSubject=activeSubject;ledger()')}</div><h1>${activeSubject} · 知识点</h1>${facetBox()}<small>从已导入的试卷归纳。相同知识点可以关联不同试卷。</small>
 <div class=row><button onclick="coach29.tree(activeSubject)">查看教材坐标与掌握证据</button></div>
 ${refList()}<div class=grid>${[...blocks].map(([s, a]) => `<article><span class=tag>${new Set(a.map((x) => x[0])).size} 份卷子 · ${a.length} 题</span><h2>${H(s)}</h2>${lessonVideos(topicClips(activeSubject, s, a[0][2]), activeSubject === '地理' || (activeSubject === '生物' && s.includes('概念')))}${a.map(([i, n, t]) => `<div class="row pick"><small class=flex>${H(all[i].name)}<br>${badge(all[i])}</small>${B('第 ' + n + ' 题 →', `openSubjectQ(${i},${n},${t})`, remember[all[i].id]?.[n]?.wrong ? 'bad' : '')}</div>`).join('')}</article>`).join('') || `<article><h2>还没有${activeSubject}试卷</h2><p>导入后，知识点和原题会自动归到这里。</p>${B('导入' + activeSubject + '卷', 'shelf()', 'hot')}</article>`}</div>`,
  )
}
function openSubjectQ(i, n, t) {
  volume = ''
  book = all[i]
  filter = 0
  topic = t
  run(n)
}
function setSubject(v) {
  activeSubject = v
  let o = all.find((o) => subjectOf(o) === v)
  if (o) book = o
  filter = 0
  topic = -1
  deskSubject14(v)
}
function reassign(i) {
  let v = $('subject' + i).value
  if(!report23.protect99(all[i],{...meta(all[i]),subject:v}))return
  histFor(all[i]).subject = v
  save()
  activeSubject = v
  shelf()
}
function stopVideo() {
  if (stream) stream.getTracks().forEach((t) => t.stop())
  stream = null
}
async function photo() {
  const pop = $('snap'),
    devices = navigator.mediaDevices
  if (!pop || pop.open) return
  pop.innerHTML = `<div class="row"><h2>相机与高拍仪</h2><button class="push" id="closeCam23">完成</button></div>
 <div class="row"><select aria-label="拍摄设备" id="device23"><option value="">自动选择摄像头</option></select>
 <select aria-label="页面类型" id="target23"><option value="0">题目页</option><option value="1">答案页</option></select><button id="rotate23">旋转 90°</button></div>
 <div class="view23"><video id="feed" autoplay playsinline muted></video></div>
 <p id="camstatus" role="status"></p><div class="row"><button class="green" disabled id="capture23">拍这一页</button>
 <button id="undoCam23" disabled>撤回上一页</button><button id="fileCam23">改用文件</button><button id="retryCam23">刷新设备</button></div>
 <small>支持 USB 摄像头模式。拍好一页可直接翻页继续，点「完成」后核对顺序。若设备只支持厂商扫描软件，请导入图片或 PDF。</small>`
  pop.showModal()
  const v = $('feed'),
    dev = $('device23'),
    status = $('camstatus'),
    snap = $('capture23'),
    target = $('target23'),
    undo = $('undoCam23'),
    taken = []
  let ticket = 0,
    rot = 0,
    local
  const live = () => pop.isConnected && pop.open
  const counts = () =>
    (status.textContent =
      '题目 ' +
      selected[0].length +
      ' 页　·　答案 ' +
      selected[1].length +
      ' 页　·　' +
      v.videoWidth +
      ' × ' +
      v.videoHeight)
  const fail = () => {
    snap.disabled = true
    status.textContent = '未取得画面。检查 USB 和摄像头权限，关闭占用设备的软件，或改用文件。'
  }
  function layout() {
    const area = v.parentElement
    v.style.width = (rot % 2 ? area.clientHeight : area.clientWidth) + 'px'
    v.style.height = (rot % 2 ? area.clientWidth : area.clientHeight) + 'px'
    v.style.transform = 'rotate(' + rot * 90 + 'deg)'
  }
  const resize = new ResizeObserver(layout)
  resize.observe(v.parentElement)
  async function open(camera) {
    const n = ++ticket
    stopVideo()
    snap.disabled = true
    v.srcObject = null
    status.textContent = '正在连接拍摄设备…'
    try {
      const s = await devices.getUserMedia({
        video: {
          width: { ideal: 3840 },
          height: { ideal: 2160 },
          ...(camera ? { deviceId: { exact: camera } } : { facingMode: { ideal: 'environment' } }),
        },
        audio: false,
      })
      if (!live() || n !== ticket) {
        s.getTracks().forEach((t) => t.stop())
        return
      }
      local = stream = s
      v.srcObject = s
      const track = s.getVideoTracks()[0]
      track.onended = () => {
        if (n === ticket && live()) fail()
      }
      await v.play()
      if (!live() || n !== ticket) return
      layout()
      counts()
      snap.disabled = false
      const cams = (await devices.enumerateDevices()).filter((x) => x.kind === 'videoinput')
      if (n !== ticket || !live()) return
      dev.replaceChildren(...cams.map((x, i) => new Option(x.label || '摄像头 ' + (i + 1), x.deviceId)))
      dev.value = track.getSettings().deviceId || camera
    } catch {
      if (n === ticket && live()) fail()
    }
  }
  dev.onchange = () => open(dev.value)
  $('retryCam23').onclick = () => open('')
  $('rotate23').onclick = () => {
    rot = (rot + 1) % 4
    layout()
  }
  $('closeCam23').onclick = () => pop.close()
  $('fileCam23').onclick = () => {
    pop.close()
    $('input' + target.value).click()
  }
  pop.onclose = () => {
    ticket++
    resize.disconnect()
    if (stream === local) stopVideo()
    v.srcObject = null
  }
  undo.onclick = () => {
    const item = taken.pop()
    if (!item) return
    selection(
      item.i,
      selected[item.i].filter((f) => f !== item.file),
      true,
    )
    undo.disabled = !taken.length
    counts()
  }
  snap.onclick = async () => {
    if (!v.videoWidth || snap.disabled) return
    const n = ticket,
      i = +target.value,
      c = document.createElement('canvas')
    snap.disabled = true
    c.width = rot % 2 ? v.videoHeight : v.videoWidth
    c.height = rot % 2 ? v.videoWidth : v.videoHeight
    const ctx = c.getContext('2d')
    ctx.translate(c.width / 2, c.height / 2)
    ctx.rotate((rot * Math.PI) / 2)
    ctx.drawImage(v, -v.videoWidth / 2, -v.videoHeight / 2)
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/jpeg', 0.95))
    if (!live() || n !== ticket) return
    snap.disabled = false
    if (!blob) {
      status.textContent = '这一页未保存，请重拍。'
      return
    }
    const file = new File([blob], (i ? '答案' : '题目') + Date.now() + '.jpg', { type: 'image/jpeg' })
    selection(i, [file])
    taken.push({ i, file })
    undo.disabled = false
    counts()
  }
  await open('')
}

function photoWrong() {
  if (logSubject) activeSubject = logSubject
  shelf('wrong')
}
function addWrong(o, x, kind) {
  let a = (histFor(o)[x.n] ??= {})
  collectForReview(a)
  a.collected = a.collected || Date.now()
  if (kind) track('mistake', x, o)
}
function errorRows() {
  const byQuestion=new Map()
  for(const event of events){
    if(event[2]==='done')continue
    const k=event[0]+':'+event[1]
    if(!byQuestion.has(k))byQuestion.set(k,[])
    byQuestion.get(k).push(event)
  }
  let out = []
  all.forEach((o, i) =>
    o.items.forEach((x) => {
      let st = remember[o.id]?.[x.n] || {},
        eventsQ = byQuestion.get(o.id+':'+x.n)||[]
      let fail = eventsQ.filter((e) => ['retry', 'hint', 'mistake'].includes(e[2]))
      if (!st.wrong && !st.collected && !fail.length) return
      let last = eventsQ[0],
        status = computeMastery(o.id, x.n).status,
        date = last?.[3] || st.collected || 0
      out.push({
        x,
        o,
        i,
        a: { ...st, wrong: status === '待复练', reason: mapped29(st.reason) },
        k: names(x),
        status,
        subject: subjectOf(o),
        last,
        history: eventsQ,
        date,
        count: eventsQ.filter((e) => ['mistake', 'retry'].includes(e[2])).length,
      })
    }),
  )
  return out.sort((a, b) => b.date - a.date)
}
function groupFocus72(rows){
 const groups=new Map()
 rows.forEach((r,j)=>{
  if(r.status!=='待复练')return
  const grade=meta(r.o).grade
  const nonspecific=new Set(['','待确认','其他','未分类','综合',r.subject,grade])
  const keys=[...new Set((r.k||'').split(' · ').map(s=>s.trim()).filter(s=>!nonspecific.has(s)))]
  for(const k of keys.length?keys:['待确认']){
   const scope=[r.subject,grade,k],key=JSON.stringify(scope)
   if(!groups.has(key))groups.set(key,{scope,items:[],retries:0,seen:new Set()})
   const g=groups.get(key)
   const id=JSON.stringify([r.o.id,r.x.n])
   if(g.seen.has(id))continue
   g.seen.add(id)
   g.items.push({r,j})
   g.retries+=r.history.filter(h=>h[2]==='retry').length
  }
 })
 return [...groups.values()].sort((a,b)=>Number(a.scope[2]==='待确认')-Number(b.scope[2]==='待确认')||b.items.length-a.items.length||b.retries-a.retries)
}
function focusSource72(o){
 const title=String(o.name||'').trim(),first=o.items?.[0]
 if(!title||!first)return title
 // Typed imports name the document after the first 32 characters of line one.
 // The parser may normalise punctuation and join wrapped lines in the stem.
 const key=t=>t.normalize('NFKC').replace(/[\\/:*?"<>|]/g,'_').replace(/\s+/g,'')
 const label=key(title)
 if([first.text,first.d?.[1]].some(t=>{
  if(!t)return false
  const raw=String(t).trim()
  if(raw===title)return true
  if(title.length>32||!label)return false
  const text=key(raw.slice(0,128))
  if(text===label||title.length===32&&text.startsWith(label))return true
  // For a shorter first line require a question number and a line boundary.
  if(!/^\d+[、.．)）]/.test(title)||!text.startsWith(label))return false
  return raw.slice(0,96).split(/\s+/).some((_,i,a)=>i+1<a.length&&key(a.slice(0,i+1).join(''))===label)
 }))return ''
 return title
}
function clearFocus72(){
 filters={grade:'',term:'',kind:'',week:''}
 openFocus72()
}
function showFocus72(rows){
 const box=$('focus72'),groups=groupFocus72(rows)
 box.querySelector('summary').textContent='薄弱点诊断'+(groups.length?' · '+groups.length+' 组':'')
 const html=groups.map(({scope,items,retries},i)=>{
  const unknown=scope[2]==='待确认'
  const label=unknown?'先核对题目':items.length>1?'集中复练':retries>1?'再讲一次':'先复测'
  const list=items.map(({r,j})=>{
   const ready=r.o.built||r.x.ai
   const title=focusSource72(r.o),n=Number(r.x.n)
   const raw=String(r.x.text||r.x.d?.[1]||'').trim()
   const stem=raw.replace(new RegExp('^'+n+'(?:、|[.．](?![0-9]))\\s*'),'')||raw||'查看原题'
   const text=stem.length>88?stem.slice(0,88)+'…':stem
   return '<li><b>第 '+n+' 题</b>'+(title?'　<small>'+H(title)+'</small>':'')+'<p>'+H(text)+'</p><div class="row">'+B('原题复测','logOpen('+j+',7)')+B('变式训练','logOpen('+j+',6)')+(ready?'':'<small>备课未完成，先核对变式内容</small>')+'</div></li>'
  }).join('')
  return '<details '+(!i?'open':'')+'><summary>'+H(scope.filter(Boolean).join(' · '))+'　'+items.length+' 题</summary><b>'+label+'</b>　'+(unknown?'知识点不明，暂不判断。':'待复练 '+items.length+' 题，记录“再讲一次” '+retries+' 次。'+(items.length===1?'单题不足以判断整个知识点。':'先独立做原题，再用变式检查。'))+'<ol>'+list+'</ol></details>'
 }).join('')
 const filtered=logSubject||logKey.trim()||Object.values(filters).some(Boolean)||logFilter==='已订正'
 const empty=filtered?'当前筛选下没有待复练题。 '+B('清除筛选','clearFocus72()'):'暂无待复练题。收录错题后，可在这里按知识点复练。'
 box.querySelector('div').innerHTML=html?'<small>按当前筛选的待复练题数排序。跨知识点的题分别列出，手动收录不计为答错。</small>'+html:empty
}
function openFocus72(){
 logSubject=logKey=''
 logFilter='待复练'
 openPath13('errors',true,true)
 requestAnimationFrame(()=>{const box=$('focus72');if(box){box.open=true;box.querySelector('summary').focus();box.scrollIntoView({block:'start'})}})
}


function ledger() {
  const keepFocus72=$('focus72')?.open
  screen(
    'ledger',
    `<div class="row top"><h1>错题本</h1><div class="actions64">
   <div class="ledgerTools15">${B('连续复测','evening.drillStart17()','green')}</div>${B('＋ 收录错题','photoWrong()')}
   ${more64('更多',(student24.active()||guard29.visitor?'':B('练习包编审','studio59.open()'))+B('按学科组卷','printSet()')+B('导出台账','csvLog()','selection64')+B('打印所选变式','printSet(true)','selection64'))}
   </div></div>
 <div class=search15><select aria-label="按学科筛选错题" onchange="logSubject=this.value;ledgerBody()">${optionsSubjects(logSubject, true)}</select><input id=loginput type=search aria-label="搜索错题" class=flex value="${H(logKey)}" placeholder="知识点、卷名、题干、错因" oninput="logKey=this.value;ledgerBody()">${facetBox()}${B('重置筛选', 'resetLedger15()', 'flat')}<span id=logcount></span></div>
 <div class="viz35" id="status35"><div class=row id=filters></div><div id=ledger35></div></div><style>#focus72{color:var(--jt-ink);background:var(--jt-surface);padding:0 16px;overflow-wrap:anywhere;border-left:3px solid var(--jt-brand);margin:12px 0;scroll-margin-top:110px}#focus72 summary{cursor:pointer;min-height:48px;padding:12px 0;font-weight:600;color:var(--jt-brand)}#focus72 button{min-height:48px!important;white-space:normal}#focus72 li{word-break:break-word;padding:10px 0;border-bottom:1px solid var(--jt-line)}#focus72 ol{padding:0;list-style:none}#focus72 .row{flex-wrap:wrap}</style><details id=focus72><summary>薄弱点诊断</summary><div></div></details><div id=logbody></div>`,
  )
  $('loginput').value=logKey
  ledgerBody()
  if(keepFocus72)$('focus72').open=true
}
function ledgerBody() {
  let a = errorRows().filter(
    (v) =>
      fits(v.o) &&
      (!logSubject || v.subject === logSubject) &&
      [v.k, focusSource72(v.o), v.x.d[1], v.x.text, v.a.reason, v.a.reasonDesc, v.a.note].join(' ').includes(logKey.trim()),
  )
  $('filters').innerHTML = ['待复练', '已订正', '全部']
    .map((t) =>
      B(
        t + ' ' + a.filter((v) => t === '全部' || v.status === t).length,
        `logFilter='${t}';ledgerBody()`,
        logFilter === t ? 'green' : '',
      ),
    )
    .join('')
  let z = (logSelection = a.filter((v) => logFilter === '全部' || v.status === logFilter))
  $('ledger35').innerHTML = design35.ledger(a, logFilter)
  $('logcount').innerText = z.length + ' 道 · ' + new Set(z.map((t) => t.i)).size + ' 份卷子'
  document.querySelectorAll('.ledgerTools15 button,.selection64').forEach((b) => (b.disabled = !z.length))
  const drill = $('root').querySelector('.ledgerTools15 .green'),
    ready17 = z.filter((v) => v.o.built || v.x.ai).length
  drill.disabled = !ready17
  drill.textContent = ready17 ? '连续复测 ' + ready17 + ' 题' : '连续复测'
  drill.title = ready17 < z.length ? '有 ' + (z.length - ready17) + ' 道题尚未备好' : '按当前筛选结果逐题复测'
  showFocus72(z);$('logbody').innerHTML =
    z
      .map(
        (
          { x, o, i, a, k, status, history, subject, count, date },
          j,
        ) => `<article><div class=row><span class="chip ${a.wrong ? 'bad' : 'ok'}">${status}${status === '待复练' ? ' · 保温' : ''}</span><b>${subject}　${H(k)}</b><small class=push>${count ? '标错或答错 ' + count + ' 次' : history.some((e) => e[2] === 'hint') ? '提示后答对' : '已收录'}</small></div><h3>${H(x.d[1].slice(0, 100))}</h3>${qVideos(o, x)}<small>${badge(o)}<br>${H(focusSource72(o)||'录入题目')} · 第 ${x.p} 页 · 第 ${x.n} 题 · ${when(date)}</small>
 <div class="row actions">${bu11('错题详情', 'openError32(' + JSON.stringify(o.id) + ',' + x.n + ')')}${B('重新讲解', `logOpen(${j},0)`, 'green')}${B('变式训练', `logOpen(${j},6)`)}${B('独立复测', `logOpen(${j},7)`)}${reasonFields29(a, j)}</div>
 <details class=rule><summary>解析卡片 · 先问后讲</summary>${!o.built && !x.ai ? '<small>备课未完成，当前是通用提示。</small>' : ''}<p><b>问孩子</b>　${H(x.d[2])}</p><p><b>思路</b>　${H(x.d[4])}</p><p><b>推导</b>　${H(x.d[5].replaceAll('~', '　'))}</p><p><b>核对</b>　${H(x.d[6])}</p><p><b>易错点</b>　${H(x.ai?.易错 || x.d[12])}</p>${x.answer ? '<p>卷附参考答案　' + H(x.answer) + '</p>' : ''}</details>
 <details class=rule><summary>复习记录和家长备注</summary>${history.map((e) => `<p>${when(e[3])}　${{ ok: '独立答对', retry: '再讲一次', hint: '提示后答对', mistake: '收录错题', retell: '复述通过' }[e[2]] || ''}</p>`).join('')}<textarea aria-label="备注" oninput="ledgerNote(${j},this.value)">${H(a.note)}</textarea></details></article>`,
      )
      .join('') || emptyLedger15()
}
function when(v) {
  return v ? new Date(v).toLocaleString('zh-CN', { hour12: false }) : '日期未记录'
}
function reason(j, v) {
  let { o, x } = logSelection[j]
  ;(histFor(o)[x.n] ??= {}).reason = v
  save()
}
function ledgerNote(j, v) {
  let { o, x } = logSelection[j]
  ;(histFor(o)[x.n] ??= {}).note = v
  save()
}
function logOpen(j, s) {
  volume = ''
  let { o, x } = logSelection[j]
  book = o
  topic = -1
  filter = 0
  if(s===7)return original65(o,x.n)
  if(s===6)return teach(x.n,3)
  run(x.n, s)
}
function csvLog() {
  let a = [
    [
      '年级',
      '学期',
      '考试类型',
      '周次',
      '学科',
      '来源',
      '题号',
      '页码',
      '知识点',
      '状态',
      '错因',
      '可验证描述',
      '最高提示级别',
      '标错或错误次数',
      '最近时间',
      '备注',
    ],
    ...logSelection.map((v) => [
      meta(v.o).grade,
      meta(v.o).term,
      meta(v.o).kind,
      meta(v.o).week,
      v.subject,
      v.o.name,
      v.x.n,
      v.x.p,
      v.k,
      v.status,
      v.a.reason || '待确认',
      v.a.reasonDesc || '',
      'S' + (v.a.support29 || 0),
      v.count,
      when(v.date),
      v.a.note || '',
    ]),
  ]
  let csv = a
    .map((row) =>
      row
        .map(
          (s) =>
            '"' +
            String(s)
              .replace(/^[\s]*[=+@-]/, (x) => "'" + x)
              .replaceAll('"', '""') +
            '"',
        )
        .join(','),
    )
    .join('\r\n')
  download(new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' }), '错题本台账.csv')
}
function printSet(original = false) {
  if (!original) return paper29.preview(logSubject || logSelection[0]?.subject || activeSubject)
  let a = logSelection.filter((v) => v.o.built || v.x.ai)
  if (!a.length) return tip('请先选择已经备好课的错题')
  $('root').insertAdjacentHTML(
    'beforeend',
    `<div id=repaper><h1>错题变式练习</h1>${a.map((v, j) => `<div class=printq><small>${j + 1}　${v.subject} · ${H(v.k)}</small><h3>${H(v.x.d[7])}</h3></div>`).join('')}<div style="break-before:page"><h2>家长核对页</h2>${a.map((v, j) => `<p>${j + 1}.　${H(v.x.d[9])}　${H(v.o.name)} 第 ${v.x.n} 题</p>`).join('')}</div></div>`,
  )
  window.print()
  $('repaper').remove()
}
const grades = [...'一二三四五六七八九'].map(x=>x+'年级').concat('高一','高二','高三'),
  terms = ['上学期', '下学期'],
  kinds = ['周测', '月考', '期中', '期末', '单元检测', '专项练习', '其他']
let filters = { grade: '', term: '', kind: '', week: '' }
function meta(o) {
  if (o.cards) return o
  let m = histFor(o)
  return {
    grade: m.grade || '七年级',
    term: m.term || '上学期',
    kind: m.kind || (o.built ? '周测' : '其他'),
    week: m.week ?? (o.built ? '15' : ''),
    subject: subjectOf(o),
  }
}
function badge(o) {
  let a = meta(o)
  return H(
    a.grade +
      ' · ' +
      a.term +
      ' · ' +
      a.subject +
      ' · ' +
      a.kind +
      (a.kind === '周测' && a.week ? ' · 第' + a.week + '周' : ''),
  )
}
function fits(o) {
  let a = meta(o)
  return Object.keys(filters).every((k) => !filters[k] || a[k] === filters[k])
}
function opts(a, v, any = '') {
  return (
    (any ? `<option value="">${any}</option>` : '') +
    a.map((t) => `<option value="${t}" ${t === v ? 'selected' : ''}>${t}</option>`).join('')
  )
}
function facetBox() {
  return `<div class="row facets">${[
    ['grade', grades, '全部年级'],
    ['term', terms, '全部学期'],
    ['kind', kinds, '全部考试'],
  ]
    .map(
      ([k, a, s]) =>
        `<select aria-label="${s}" onchange="filterNow('${k}',this.value)">${opts(a, filters[k], s)}</select>`,
    )
    .join(
      '',
    )}${filters.kind === '周测' ? `<label>第 <input type=number min=1 max=60 style="width:78px" value="${H(filters.week)}" onchange="filterNow('week',this.value)"> 周</label>` : ''}${B('重置筛选', 'filterNow()', 'flat')}</div>`
}
function filterNow(k, v) {
  if (!k) filters = { grade: '', term: '', kind: '', week: '' }
  else filters[k] = v
  if (filters.kind !== '周测') filters.week = ''
  if (view === 'ledger') ledger()
  else if (view === 'indexKnowledge') indexKnowledge()
  else if (view === 'subjectsPage') {
    subjectsPage()
  }
}
function inputsMeta(i, o) {
  let a = o
    ? meta(o)
    : {
        subject: activeSubject,
        grade: filters.grade || (grades.includes(profileGrade45()) ? profileGrade45() : '七年级'),
        term: filters.term || get11('prefs').packs50?.[profileGrade45()]?.term || '上学期',
        kind: filters.kind || '周测',
        week: filters.week,
      }
  return `<div class="row details">${[
    ['subject', schoolSubjects45(), '学科'],
    ['grade', grades, '年级'],
    ['term', terms, '学期'],
    ['kind', kinds, '考试类型'],
  ]
    .map(
      ([k, arr, s]) =>
        `<select id="${k}${i}" aria-label="${s}" ${k === 'kind' ? `onchange="$('weekrow${i}').hidden=this.value!=='周测'"` : ''}>${opts(arr, a[k])}</select>`,
    )
    .join(
      '',
    )}<label id="weekrow${i}" ${a.kind !== '周测' ? 'hidden' : ''}>第 <input type=number min=1 max=60 style="width:75px" id="week${i}" value="${H(a.week)}"> 周</label></div>`
}
function readMeta(i) {
  let m = {}
  for (let k of ['subject', 'grade', 'term', 'kind', 'week']) m[k] = $(k + i).value
  if (m.kind !== '周测') m.week = ''
  return m
}
function changeMeta(i) {
  let o = all[i],
    m = readMeta(i)
  if (o.built) m.subject = '数学'
  if(!report23.protect99(o,m))return
  Object.assign(histFor(o), m)
  save()
  activeSubject = m.subject
  book = o
  topic = -1
  filter = 0
  filters = { grade: '', term: '', kind: '', week: '' }
  shelf()
  tip('已更新分类，原题和记录保留')
}
function handleCam() {
  photo()
}
function customPaper(o, x) {
  return subjectOf(o) !== '数学' && !o.built
}
function labelTopic(o, x) {
  return x.ts.map((i) => topics[i]?.[0] || '待核对').join(' · ')
}
function unique12(ids, key = (v) => v) {
  const seen = new Set()
  return ids.filter((item) => {
    let k = key(item),
      v = same12[k] || k
    if (seen.has(v)) return false
    seen.add(v)
    return true
  })
}
let onDisk = new Set(),
  vidSearch = '',
  vidSubject = '',
  vidOnly = false
let resources = [],
  volume = ''
function matchedRefs(s = activeSubject) {
  return resources.filter((r) => r.kind !== '课本补充' && fits(r))
}
function refList() {
  let a = matchedRefs()
  if (!a.length) return ''
  return (
    '<h2>参考答案 · 待补原卷</h2>' +
    a
      .map(
        (r) =>
          `<article><div class=row><b>${H(r.name)}</b><small>${H(r.grade)} · ${H(r.term)} · ${r.pages.length} 页</small>${B(r.cards.length ? '口头复习与核对' : '查看答案', 'showRef(' + resources.indexOf(r) + ')', 'push green')}</div><small>${r.multiple ? '有多组重复题号，保留原页，按组核对。' : '补入试卷后可按题号核对。'} 不计入试卷或错题。</small></article>`,
      )
      .join('')
  )
}
// Optional sixth card field links a reference to its one-based source page.
// Old answer-only files keep the existing viewer.
function chapter27(subject, lesson) {
  const entries = resources.filter(
    (r) => r.kind === '课本补充' && r.subject === subject && r.textbook && (!lesson || r.textbook.lesson === lesson),
  )
  if (!entries.length) return ''
  return `<section class="chapter27">${lesson ? '' : '<h2>课本补充</h2>'}${entries
    .map((r) => {
      const t = r.textbook
      return `<a href="#ref=${encodeURIComponent(r.id)}">
     <small>${H(t.volume)} · 第 ${H(t.unit)} 单元 · 第 ${H(t.page)} 页</small>
     <strong>${H(r.name)}　›</strong><span>${H(t.section)} · ${H(t.activity)}</span>
     <span>${H(r.cards[0][1])}</span></a>`
    })
    .join('')}</section>`
}

function refRoute26(target) {
  const params = new URLSearchParams(target)
  const index = resources.findIndex((r) => r.id === params.get('ref'))
  if (index < 0) {
    history.replaceState(null, '', '#today')
    today()
    tip('本机没有这份参考答案。')
    return
  }
  const prev = fromURL13
  fromURL13 = true
  try {
    return showRef(index, Number(params.get('page')) || 1)
  } finally {
    fromURL13 = prev
  }
}
function annotatedRef26(index, page) {
  const ref = resources[index],
    cards = ref.cards,
    pages = ref.pages
  if (!Number.isInteger(page) || !pages[page - 1]) page = 1
  activeSubject = ref.subject
  const hash = '#ref=' + encodeURIComponent(ref.id) + (page === 1 ? '' : '&page=' + page)
  if (location.hash !== hash) {
    if (fromURL13) history.replaceState(null, '', hash)
    else history.pushState(null, '', hash)
  }
  const student = student24.active()
  const chapter = ref.kind === '课本补充' && ref.textbook
  const caption = chapter ? '老师的解答' : ref.scoreTotal ? '参考答案与评分点' : '参考与批注'
  const source = chapter ? '老师原图' : ref.scoreTotal ? '评分原页' : '批注原图'
  const here = (n) => cards.filter((c) => c[5] === n)
  const chips = pages
    .map((src, i) => {
      const list = here(i + 1),
        numbers = list.map((c) => String(c[0]).match(/\d+/)?.[0]).filter(Boolean)
      const title = numbers.length > 1 ? '第 ' + numbers[0] + '–' + numbers.at(-1) + ' 题' : '第 ' + (i + 1) + ' 页'
      return `<button type="button" aria-pressed="${i + 1 === page}" data-refpage="${i + 1}">${H(title)}</button>`
    })
    .join('')
  const notes = here(page)
    .map(
      ([label, question, explain, followup, why]) => `
    <article><div class="sourceLabel26 ${label.includes('待核对') ? 'pending26' : label.includes('推断') ? 'inferred26' : ''}">${H(label)}</div><h2>${H(question)}</h2>
     <details class="key26" ${student ? '' : 'open'}><summary>${student ? '查看' : ''}${caption}</summary><p>${H(explain)}</p></details>
     <details><summary>${H(followup)}</summary><p>${H(why)}</p></details></article>`,
    )
    .join('')
  const prev = fromURL13
  fromURL13 = true
  try {
    screen(
      'showRef',
      `<section id="source26">
      <div class="headRef26"><button id="backRef26">‹ ${chapter ? H(ref.subject) + '学习资料' : '我的试卷'}</button><span>${H(ref.subject)}　·　${pages.length} 张原图　·　${cards.length} 道题</span></div>
      <h1>${H(ref.name)}</h1>
      ${chapter ? `<div id="chapterRef27">${H(chapter.volume)} · 第 ${chapter.unit} 单元 · ${H(chapter.section)} · 第 ${chapter.page} 页</div>` : `<div class="sourceTabs26" role="group" aria-label="切换参考答案原图">${chips}</div>`}
      <div class="sourceGrid26">
       <div class="photo26"><details ${student ? '' : 'open'}><summary>查看${source}　${page} / ${pages.length}</summary>
        <button type="button" id="zoomRef26" aria-label="放大${source}"><img src="${H(pages[page - 1])}" alt="${H(ref.subject)}${source}，第 ${page} 张"></button>
        <small>点图片放大查看</small></details></div>
       <div class="notes26">${notes}</div>
      </div></section>`,
    )
  } finally {
    fromURL13 = prev
  }
  document.title = '家有同桌 · ' + ref.name
  $('backRef26').onclick = () => openPath13(chapter ? 'subject' + subjects.indexOf(ref.subject) : 'today')
  $('zoomRef26').onclick = () => previewPage(pages[page - 1])
  $('source26')
    .querySelectorAll('[data-refpage]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          if (+b.dataset.refpage !== page) annotatedRef26(index, +b.dataset.refpage)
        }),
    )
}

function showRef(index, page = 1) {
  const ref = resources[index]
  if (ref?.cards?.length && ref.cards.every((c) => Number.isInteger(c[5]) && ref.pages[c[5] - 1]))
    return annotatedRef26(index, page)

  let r = resources[index]
  activeSubject = r.subject
  screen(
    'showRef',
    `<div class=row>${B('← ' + H(r.subject) + '试卷', 'deskSubject14(activeSubject)', 'flat')}${B('补入对应试卷', 'pairLater(' + index + ')', 'push hot')}</div><h1>${H(r.name)}</h1>
 <p>只有参考答案。${r.cards.length ? '下面是根据答案编的口头练习，先让孩子说，再打开提示。' : ''}</p>

 <div class=grid>${r.cards.map(([n, q, a, t, k], idx) => `<article><strong class=tag>${H(n)}</strong><h2>${H(q)}</h2>${lessonVideos(refClips(r, idx), r.subject === '历史' && idx === 1)}<details class=rule><summary>怎么讲</summary>${H(a)}</details><p>再问一句　${H(t)}</p><details><summary>核对思路</summary>${H(k)}</details></article>`).join('')}</div>
 ${r.pages.map((s, i) => `<details class=sheet ${r.cards.length ? '' : 'open'}><summary>查看参考答案 · 第 ${i + 1} 页</summary><img class=wide loading=lazy src="${H(s)}" alt="参考答案第 ${i + 1} 页" onclick="previewPage(this.src)"></details>`).join('')}`,
  )
}
function pairLater(i) {
  let r = resources[i]
  activeSubject = r.subject
  shelf('paper')
  for (let k of ['subject', 'term', 'grade', 'kind', 'week']) $(k + 'new').value = r[k] || ''
  $('weekrownew').hidden = r.kind !== '周测'
  resourceOptions()
  $('stored').value = r.id
  tip(r.multiple ? '有重复题号，仅关联答案页，请按组核对。' : '已选配套答案，请添加试卷。')
}
function resourceOptions() {
  let s = $('subjectnew').value,
    a = resources.filter((r) => r.kind !== '课本补充' && r.subject === s)
  $('stored').hidden = !a.length
  $('stored').innerHTML =
    '<option value="">或配对已存的' +
    H(s) +
    '答案</option>' +
    a.map((r) => `<option value="${r.id}">${H(r.name)}${r.multiple ? '（仅对照原页）' : ''}</option>`).join('')
}
async function onlyKey() {
  if (loading) return
  if (!selected[1].length) return tip('请先在右侧“配套答案”里选择文件。')
  let f = new FormData(),
    m = readMeta('new'),
    el = $('loader')
  f.append('metadata', JSON.stringify(m))
  for (let file of selected[1]) f.append('answers', file)
  loading = true
  busy15(el, true)
  el.textContent = '正在保存答案…'
  try {
    let r = await api('resource', f)
    await sync()
    doneImport15(el)
    if (el.isConnected) showRef(resources.findIndex((v) => v.id === r.id))
  } catch (e) {
    el.textContent = e.message
  } finally {
    loading = false
    busy15(el, false)
  }
}
function groupTabs() {
  let g = [...new Set(book.items.map((x) => x.volume).filter(Boolean))]
  if (!g.length) return ''
  return (
    '<div class="row slim">' +
    ['', ...g].map((s, i) => B(s || '全部课时', 'chooseGroup(' + i + ')', s === volume ? 'green' : '')).join('') +
    '</div>'
  )
}
function chooseGroup(i) {
  volume = ['', ...new Set(book.items.map((x) => x.volume).filter(Boolean))][i] || ''
  topic = -1
  filter = 0
  list()
}
function startRoute() {
  let target = location.hash.slice(1) || 'dashboard'
  if (['library34', 'topics34', 'papers34'].includes(target.split('/')[0]))
    return openPath13(target.split('/')[0], false)
  if (target === 'todo/lesson') {
    history.replaceState(null, '', '#todo')
    return openPath13('todo', false)
  }
  if (target === 'review/lesson') {
    history.replaceState(null, '', '#review')
    return openPath13('review', false)
  }
  if (target === 'records/lesson') {
    history.replaceState(null, '', '#records')
    return openPath13('records', false)
  }
  if (target === 'tonight/lesson') {
    context14 = 'tonight'
    return evening.open()
  }
  if (target.startsWith('ref=')) return refRoute26(target)
  if (target.startsWith('items=')) return openItems15(target)
  if (paths13.has(target)) return openPath13(target, false)
}
window.addEventListener('hashchange',e=>{if(window.familyDraft73&&!window.familyDraft73.route(e))return;
  if (!navReady13) return
  fromURL13 = true
  try {
    startRoute()
  } finally {
    fromURL13 = false
  }
})
// Keep the last confirmed result visible until SQLite acknowledges this attempt.
// The same request id can be retried after the response was lost.
// Compare only an unambiguous scalar. Leave free explanations to the adult.
function mathCheck43(input,expected,question=''){
 const clean=s=>String(s??'').normalize('NFKC').replace(/[−﹣]/g,'-').replace(/(cm|mm|dm|km|m)\^2/gi,'$12').replace(/(\d),(?=\d{3}(?:,|\D|$))/g,'$1').trim()
 const units={
  '°':['angle',1],'度':['angle',1],'°c':['temperature',1],'摄氏度':['temperature',1],
  'mm':['length',1],'毫米':['length',1],'cm':['length',10],'厘米':['length',10],
  'dm':['length',100],'分米':['length',100],'m':['length',1000],'米':['length',1000],
  'km':['length',1000000],'千米':['length',1000000],'公里':['length',1000000],
  '秒':['time',1],'s':['time',1],'分钟':['time',60],'分':['time',60],'小时':['time',3600],
  '平方毫米':['area',1],'mm2':['area',1],'平方分米':['area',10000],'dm2':['area',10000],'平方千米':['area',1000000000000],'km2':['area',1000000000000],
  '平方厘米':['area',100],'cm2':['area',100],'平方米':['area',1000000],'m2':['area',1000000],
  '千克':['mass',1000],'kg':['mass',1000],'克':['mass',1],'g':['mass',1],
  '元':['money',1],'升':['volume',1000],'毫升':['volume',1],'l':['volume',1000],'ml':['volume',1],'%':['percent',1]
 }
 function scalar(s,reference){
  let text=clean(s).toLowerCase().replace(/^(?:答案|结果|答)?\s*(?:是|为|:)?\s*/,'')
  // A worked solution can start with an equation. Only accept a pure scalar before punctuation.
  if(reference)text=text.split(/[。!?,，；;\n]/)[0].trim()
  else text=text.replace(/^(?:∠?[a-z]{1,5}|夹角|角度|长度)\s*(?:=|是|为)\s*/,'').split(/[。!?,，；;\n]/)[0].trim()
  const m=text.match(/^([+-]?(?:\d{1,32}(?:\.\d{1,18})?|\.\d{1,18}))(?:\s*\/\s*(\d{1,28}))?\s*([a-z°%\u4e00-\u9fa5]{0,5}2?)\.?$/)
  if(!m||m[3]&&!Object.hasOwn(units,m[3]))return null
  const [a,b='']=m[1].split('.')
  const u=units[m[3]]
  return {num:BigInt((a||'0')+b),den:10n**BigInt(b.length)*BigInt(m[2]||1),unit:u}
 }
 const a=scalar(input,false),b=scalar(expected,true)
 if(!a||!b||!b.den)return ''
 if(!a.den)return '分母不能为零。请点「再练一次」，重新核对计算。'
 if(!b.unit&&a.unit){
  const tail=clean(question).match(/(多少度|几度|多少米|多少厘米|多少千米|多少毫米|多少平方米|多少平方厘米)[?？。]?\s*$/)
  if(tail)b.unit=units[tail[1].replace(/多少|几/,'')]
 }
 const both=a.unit&&b.unit
 if(both&&a.unit[0]!==b.unit[0]){
   return (b.unit[0]==='angle'?'这道题求角度，请用“°”或“度”。':'作答单位与题目要求不符。')+'请点「再练一次」重新作答。'
 }
 const factor=x=>BigInt(both?x.unit[1]:1)
 return a.num*factor(a)*b.den===b.num*factor(b)*a.den?'':'答案中的数值和参考答案不同。请核对换算和计算，点「再练一次」重新作答。'
}

// Mutations use the revision captured by the form. Never optimistically publish a score.
async function saveScores48(base,changes){
 const key=ids11.scores23,expected47={}
 for(const name of Object.keys(changes))expected47[name]=base[name]??null
 await writes
 const apply=async()=>{
  // Older isolated desktop shells have no compare-and-write endpoint. Serialize their tabs.
  const payload={[key]:changes,expected47}
  if(typeof familyState47!=='undefined'&&!familyState47){
   const latest=(await api('state?section=progress')).progress[key]||{}
   for(const k of Object.keys(changes)){
    if(JSON.stringify(latest[k]??null)!==JSON.stringify(expected47[k]))
     throw Object.assign(Error('另一窗口已修改或删除成绩，请关闭表单后重新核对。'),{status:409})
   }
  }
  const result=await api('progress',payload)
  return result.scores47||(await api('state?section=progress')).progress[key]||{}
 }
 try{
  const scores=navigator.locks?await navigator.locks.request('familydesk-scores',apply):await apply()
  remember[key]=scores;prev[key]=structuredClone(scores)
  deskSync48.signal()
 }catch(e){
  if(e.status===409){
   try{
    const scores=(await api('state?section=progress')).progress[key]||{}
    remember[key]=scores;prev[key]=structuredClone(scores)
    if($('grades45'))report23.show()
    else if($('result47'))hub47.exams()
   }catch{}
   throw e
  }
  throw Error(e.status?e.message:'暂时无法确认是否保存，请保留输入，恢复连接后核对成绩。')
 }
}
const deskSync48=(()=>{
 let timer,active=false,day='',snapshot='',paint=false
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('familydesk-edits'):null
 function signal(){channel?.postMessage(1)}
 function later(){clearTimeout(timer);timer=setTimeout(refresh,130)}
 const eligible=()=>!document.hidden&&$('dash25')&&!document.querySelector('dialog[open]')&&!document.activeElement?.matches('input,textarea,select,[contenteditable=true]')
 async function refresh(){
  if(active||!eligible())return
  const dash=$('dash25')
  active=true
  try{
   await writes
   const wait=writes
   const data=await api('state?section=activity47')
   if(!eligible()||dash!==$('dash25')||wait!==writes)return
   const date=new Date().toDateString()
   const token=JSON.stringify([data.events,data.progress,data.agenda47])
   if(token!==snapshot||day!==date){
    const incoming=pending28.overlay(data.progress)
    const changed=JSON.stringify(incoming)!==JSON.stringify(remember)||JSON.stringify(data.events)!==JSON.stringify(events)||(day&&date!==day)||JSON.stringify(data.agenda47)!==JSON.stringify(agenda??null)
    day=date;snapshot=token;agenda=data.agenda47
    if(changed){
     remember=incoming;prev=structuredClone(remember);events=restoreHistory29(data.events)
     paint=true
     const expanded=dash.querySelector('.health35')?.open
     const y=scrollY
     try{portal25.dashboard();pending15()}finally{paint=false}
     if(expanded&&$('pre29'))$('pre29').dataset.keepOpen='1'
     if(y)scrollTo(0,y)
    }
   }
   if(eligible())report23.mount45()
  }catch(e){if(e.status===409&&typeof changeAlert47==='function')changeAlert47()}
  finally{active=false;if($('dash25')&&dash!==$('dash25')&&!$('dash25').dataset.fresh48)later()}
  if($('dash25'))$('dash25').dataset.fresh48='1'
 }
 let agenda
 function enter(){
  const dash=$('dash25')
  if(dash&&legacy48().length&&!$('verify48')){
   const prompt=document.createElement('button');prompt.id='verify48'
   prompt.textContent='旧版成绩待核对 · 打开成绩管理'
   prompt.onclick=()=>openPath13('scores')
   dash.querySelector('.metrics25')?.after(prompt)
  }
  if(dash&&agenda){
   const {submitted,reviewed,plans}=agenda
   if(submitted||plans.length){
    const node=document.createElement('div');node.className='sheet';node.id='workbuddyStats48'
    const heading=document.createElement('strong')
    heading.textContent='W 版今日记录'
    node.append(heading,document.createTextNode('　已交 '+submitted+' 题，已判定 '+reviewed+' 题。交卷单独统计。'))
    for(const item of plans){
     const line=document.createElement('div')
     line.textContent=item.state+' · '+item.task+' · '+item.minutes+' 分钟'
     node.append(line)
    }
    dash.querySelector('.metrics25')?.after(node)
   }
  }
  if(!paint){snapshot='';later()}
 }
 function wake(){
  if(document.hidden||typeof navReady13==='undefined'||!navReady13)return
  grading38.restore();later()
 }
 if(channel)channel.onmessage=later
 for(const name of ['pageshow','online','focus'])window.addEventListener(name,wake)
 document.addEventListener('visibilitychange',wake)
 window.addEventListener('storage',e=>{if(e.key?.includes('waiting:')&&e.newValue===null)later()})
 setInterval(()=>{if(eligible()&&day!==new Date().toDateString())later()},15000)
 return {signal,enter,later}
})()

// Keep legacy scores off the ordinary retry path until a parent has compared the two values.
const parked48='familydesk:verify48:'
function parkScores48(k,value){
 const key=ids11.scores23
 if(!Object.hasOwn(value,key))return value
 const rest={...value};delete rest[key]
 const id=parked48+k
 if(!localStorage.getItem(id))localStorage.setItem(id,JSON.stringify(value[key]))
 return rest
}
function legacy48(){
 const child=typeof learner47!=='undefined'&&learner47&&learner47!=='main'?learner47:''
 const prefix=parked48+(child?'tutor:kid:'+child+':waiting:':'tutor:waiting:28:')
 const list=[]
 try{
  for(const id of Object.keys(localStorage).sort()){
   if(!id.startsWith(prefix))continue
   const batch=JSON.parse(localStorage.getItem(id))
   for(const [key,row] of Object.entries(batch))list.push({id,key,row})
  }
 }catch{}
 return list
}
function verifyScores48(){
 const list=legacy48()
 if(!list.length||!$('grades45'))return
 const base=structuredClone(get11('scores23'))
 const box=document.createElement('section');box.className='sheet';box.id='legacyScores48'
 const title=document.createElement('b')
 title.textContent='旧版有 '+list.length+' 条离线成绩待核对，暂未计入统计和喜报。'
 box.append(title)
 const format=r=>[r.grade45,r.date,r.subject,r.exam,r.score+' / '+r.max].filter(Boolean).join(' · ')
 for(const {id,key,row} of list){
  const line=document.createElement('p'),current=base[key]
  const deleted=Object.hasOwn(base,key)&&!current
  line.textContent='旧版　'+(row?format(row):'请求删除')+'　｜　当前　'+(current?format(current):deleted?'已删除':'无此记录')+'　'
  const add=(label,apply)=>{
   const b=document.createElement('button');b.textContent=label
   b.onclick=async()=>{
    if(!confirm(line.firstChild.textContent+'　确认'+label+'？'))return
    const buttons=line.querySelectorAll('button')
    buttons.forEach(n=>n.disabled=true)
    try{
     const batch=JSON.parse(localStorage.getItem(id)||'{}')
     if(!Object.hasOwn(batch,key))throw Error('这条记录已处理，请重新核对。')
     if(apply)await saveScores48(base,{[key]:row?{...row,rev45:crypto.randomUUID(),from45:''}:null})
     const latest=JSON.parse(localStorage.getItem(id)||'{}')
     delete latest[key]
     if(Object.keys(latest).length)localStorage.setItem(id,JSON.stringify(latest))
     else localStorage.removeItem(id)
     if($('grades45'))report23.show()
    }catch(e){tip(e.message)}
    finally{buttons.forEach(n=>n.disabled=false)}
   }
   line.append(b)
  }
  if(!deleted&&(row||current))add(row?'核对并补存':'确认删除',true)
  add('忽略这条旧记录',false)
  box.append(line)
 }
 $('grades45').before(box)
}

const grading38 = (() => {
  const inflight = new Map(),
    fallback = new Map()
  const field = (source, n) => 'receipt38:' + source + ':' + n
  // A stale tab is not a conflicting answer. Keep the request under the original learner.
 const changedLearner = error => error.status===409 && error.message.includes('切换孩子')
 const attemptPrefix=()=>'tutor:attempt38:'+(typeof learner47!=='undefined'&&learner47&&learner47!=='main'?learner47+':':'')
 const slot=(o,n,src)=>attemptPrefix()+src+':'+o.id+':'+n
 function pending(o, n, src) {
    const k = slot(o, n, src)
    try {
      return JSON.parse(sessionStorage.getItem(k)) || fallback.get(k)
    } catch {
      return fallback.get(k)
    }
  }
  function keep(k, value) {
    if (value) fallback.set(k, value)
    else fallback.delete(k)
    try {
      if (value) sessionStorage.setItem(k, JSON.stringify(value))
      else sessionStorage.removeItem(k)
    } catch {}
  }
  function submit(o, x, kind, source, level = 0, edit = false) {
    const n = x.n,
      k = slot(o, n, source),
      f = field(source, n)
    if (inflight.has(k)) return inflight.get(k)
    const old = histFor(o)[f],
      prior = pending(o, n, source)
    const req = prior || { id: crypto.randomUUID(), previous: old?.id || '', source, kind, level, edit }
    keep(k, req)
    const run = async () => {
      const receipt = await api('event', { book: o.id, n, kind: req.kind, attempt38: req })
      if (!receipt || receipt.id !== req.id) throw Error('请更新本机服务后重试。')
      const st = (histFor(o)[n] ??= {})
      histFor(o)[f] = receipt
      const baseline = (prev[o.id] ??= {})
      baseline[f] = structuredClone(receipt)
      if (req.edit && old) {
        const i = events.findIndex((r) => r[0] === o.id && r[1] === n && r[3] === old.ts)
        if (i >= 0) events.splice(i, 1)
      }
      if (!events.some((r) => r[0] === o.id && r[1] === n && r[3] === receipt.ts)) {
        events.unshift([o.id, n, receipt.kind, receipt.ts])
        if (req.edit) events.sort((a, b) => b[3] - a[3])
      }
      st.requires29 = true
      if (['retry', 'hint'].includes(receipt.kind)) {
        st.collected ||= receipt.ts
        st.removed = false
        st.wrong = true
      }
      if (req.edit && !receipt.hadError && receipt.kind === 'ok') {
        st.collected = 0
        st.wrong = false
      }
      if (source === 'lesson') {
        st.test = receipt.kind
        st.done = true
        st.removed = false
        st.openHint29 = 0
        st.answerShown38 = false
        st.retest38 = false
        st.due = day11() + (+st.days || 1)
      }
      if (source !== 'oral') st.support29 = receipt.level
      if(receipt.review47)st.review=receipt.review47
     if(!st.removed&&(st.collected || st.wrong)) st.wrong = !computeMastery(o.id, n).pass
      keep(k, null)
      deskSync48.signal()
      return receipt
    }
    const job = writes.then(run).finally(() => inflight.delete(k))
    inflight.set(k, job)
    writes = job.catch((err) => {
      if(err.status===409){if(!changedLearner(err))keep(k,null)}else schedule()
    })
    return job
  }
   // Resume the exact request. A lost acknowledgement must not create another attempt.
 let recoveryTimer,restoring=false
 function schedule(){
  clearTimeout(recoveryTimer)
  recoveryTimer=setTimeout(restore,5000)
 }
 async function restore(){
  if(restoring||!navigator.onLine)return
  restoring=true
  try{
   const prefix=attemptPrefix()
   const keys=new Set([...fallback.keys(),...Object.keys(sessionStorage)])
   for(const k of keys){
    if(!k.startsWith(prefix)||inflight.has(k))continue
    const match=/^(lesson|oral|coach):([^:]+):(\d+)$/.exec(k.slice(prefix.length))
    if(!match)continue
    const [,source,id,num]=match,n=Number(num)
    const o=all.find(b=>b.id===id)||{id,items:[]}
    const x=o.items.find(x=>x.n===n)||{n}
    const req=pending(o,n,source)
    if(!req)continue
    try{
     const receipt=await submit(o,x,req.kind,source)
     if(source==='lesson'&&o.name&&new Date(receipt.ts).toDateString()===new Date().toDateString()){
      log23.record('x'+id+'_'+n,{n,ref:'第 '+n+' 题',title:x.ai?.知识点||x.text||'第 '+n+' 题'},o,subjectOf(o),receipt.kind)
     }
     save()
     if($('decision38'))evening.refresh38('已自动补存。')
     tip('连接已恢复，作答记录已保存。')
     deskSync48.later()
    }catch(e){
     if(changedLearner(e)){
       tip('另一窗口已切换孩子，回到原档案后会自动补存。')
       break
     }
     if(e.status===409)tip('这道题已有新记录，请核对最新结果。')
     else{schedule();break}
    }
   }
  }catch{schedule()}finally{restoring=false}
 }

 return {pending,submit,field,restore}
})()

const evening = (() => {
  const pack = {},
    title = {},
    groups8 = {},
    names = {},
    letters = {},
    stems9 = {},
    start = [],
    quick = [],
    first = {},
    offline = false,
    saveId = '75df498d7fd1b8a918fa6158e1341d6a3addd902d3c87bdd4e92bf86f8f31996'
  const grades = { ok: '独立答对', hint: '提示后答对', retry: '再讲一次' }
  const id = (s) => document.getElementById(s),
    e = (t) =>
      String(t ?? '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
  const btn = (t, a, c = '') => `<button type="button" class="${c}" onclick="evening.${e(a)}">${e(t)}</button>`
  let practice = [],
    state = {},
    mode = 'warm',
    key = '',
    route = [],
    focus = 0
  const load = () => {
    if (!offline) return remember[saveId] || {}
    try {
      return JSON.parse(localStorage.getItem(saveId)) || {}
    } catch {
      return state
    }
  }
  function write() {
    if (offline) {
      try {
        localStorage.setItem(saveId, JSON.stringify(state))
      } catch {
        if (id('nmsg')) id('nmsg').textContent = '浏览器未允许保存，仅本次有效。'
      }
      return
    }
    remember[saveId] = state
    save()
  }
  function original(a) {
    if (offline || !a.source) return null
    return all.find((o) => o.id === a.source)
  }
  function result(k) {
    let a = pack[k],
      st = a.source && !offline ? remember[a.source]?.[a.n] : null
    return st?.test && grades[st.test] ? st.test : state[k]
  }
  function pending() {
    return Object.keys(pack).filter((k) => ['retry', 'hint'].includes(result(k)))
  }
  function badge(k) {
    let v = result(k)
    return grades[v] ? (v === 'ok' ? '✓ ' : '↻ ') : ''
  }
  function open() {
    return prep22()
  }
  function banner() {
    return ''
  }
  const group8 = (k) => pack[k]?.sub,
    course8 = (k) => Object.keys(pack).filter((n) => group8(k) === group8(n))
  function pick(k, m = 'subject') {
    if (!pack[k]) return
    state = agent23.preview ? { ...load() } : load()
    key = k
    mode = m
    if (mode === 'drill') {
      initial = 'ask'
      book = original(pack[k]) || book
    }
    state.last = k
    state.mode = mode === 'drill' ? 'subject' : m
    const related = original(pack[k])
    if (!agent23.preview && related?.items.some((x) => x.n === pack[k].n)) {
      histFor(native).recent = related.id
      histFor(related).last = pack[k].n
      save()
    }
    if (!agent23.preview) write()
    show()
    if (!offline && !agent23.preview && !fromURL13 && navReady13) log23.record(k, pack[k], related, title[pack[k].sub])
  }
  function back() {
    state = load()
    if (!offline && typeof q !== 'undefined' && q) {
      let f = Object.keys(pack).find((v) => pack[v].source === book.id && pack[v].n === q.n)
      if (f && f !== key) return pick(f)
    }
    show()
  }
  function plan(s) {
    if (s === 'warm') return pick(start[0], 'warm')
    if (s === 'practice') {
      practice = pending()
      if (practice.length) pick(practice[0], 'practice')
      return
    }
    pick(first[s])
  }
  function jump(n) {
    if (n < 0 || n >= route.length) return end()
    pick(route[n], mode)
  }
  let initial = '',
    frame8 = 0,
    sourceBtns = []
  let drill17 = [],
    rated17 = new Map()
  function invalidate17(id, n) {
    delete pack['x' + id + '_' + n]
  }
  function prepare17(o, n) {
    let k = Object.keys(pack).find((k) => pack[k].source === o.id && pack[k].n === n)
    if (k) return k
    let x = o.items.find((x) => x.n === n)
    if (!x?.ai) return
    const s = 'x' + o.id
    title[s] = subjectOf(o)
    groups8[s] = o.name
    for (const z of o.items.filter((z) => z.ai)) {
      const a = z.ai
      pack[s + '_' + z.n] = {
        sub: s,
        group: s,
        source: o.id,
        n: z.n,
        page: z.p,
        ap: z.ap,
        ref: '第 ' + z.n + ' 题',
        stem: z.text,
        title: a.知识点,
        ask: a.开场问题,
        hint: a.递进提示,
        steps: a.推导.split(/[；;~]/),
        final: a.结论,
        pit: a.易错,
        test: a.变式,
        sol: a.变式答案,
        more: [a.检测, a.检测答案],
        vid: questionClips(o, z),
      }
    }
    return s + '_' + n
  }
  function drillStart17() {
    drill17 = logSelection.map(({ o, x }) => prepare17(o, x.n)).filter(Boolean)
    if (!drill17.length) return tip('这组题尚未备好，请先核对题目或稍后再试。')
    rated17.clear()
    context14 = 'errors'
    pick(drill17[0], 'drill')
    const skipped = logSelection.length - drill17.length
    if (skipped) tip('本轮跳过 ' + skipped + ' 道尚未备好的题。')
  }
  function drillEnd17() {
    const grade = (k) => rated17.get(k)
    const pass = drill17.filter((k) => grade(k) === 'ok')
    const left = drill17.filter((k) => !grade(k))
    const again = drill17.filter((k) => grade(k) && grade(k) !== 'ok')
    const group = (label, arr) =>
      arr.length
        ? `<h2>${label} · ${arr.length}</h2><div class=drillList17>${arr.map((k) => btn(title[pack[k].sub] + ' · ' + pack[k].ref + '　' + pack[k].title, "pick('" + k + "','drill')")).join('')}</div>`
        : ''
    paint(`<section class=summary17><div class=row><h1>本轮复测</h1><button class=push onclick="ledger()">返回错题本</button></div>
   <div class=bar17><div><b>独立答对 ${pass.length} / ${drill17.length} 题</b><small>还需复练 ${again.length} 题　·　未记录 ${left.length} 题</small></div>
   ${left.length ? btn('继续未测题', "pick('" + left[0] + "','drill')", 'green') : ''}
   ${again.length ? btn('只练未掌握的题', 'drillRetry17()', 'green') : ''}</div>
   ${group('需要复练', again)}${group('本轮未记录', left)}${group('独立答对', pass)}</section>`)
  }
  function drillRetry17() {
    drill17 = drill17.filter((k) => rated17.has(k) && rated17.get(k) !== 'ok')
    rated17.clear()
    if (drill17.length) pick(drill17[0], 'drill')
    else ledger()
  }
  function enter(o, n, how = 'ask') {
    const k = prepare17(o, n)
    if (!k) return false

    context14 = ['today', 'errors', 'plan', 'points', 'records', 'review', 'todo'].includes(current13)
      ? current13
      : 'tonight'
    state = load()
    initial = how
    pick(k)
    return true
  }
  function direct(k) {
    state = load()
    pick(k)
  }
  function source(which) {
    let a = pack[key],
      o = original(a),
      x = o?.items.find((x) => x.n === a.n),
      s = a.sub,
      node = id('fSource')
    node.scrollTop = 0
    node.classList.remove('hasPaper')
    let barLeft11 = id('fLeftTabs').scrollLeft
    id('fLeftTabs').innerHTML = sourceBtns
      .map(([v, t]) => btn(t, "source('" + v + "')", v === which ? 'green' : ''))
      .join('')
    id('fLeftTabs').scrollLeft = barLeft11
    node.replaceChildren()
    const photo = (u, box) => {
      if (!u) return
      let im = new Image()
      if (which === 'main') im.className = 'fFit'
      im.alt = a.ref + ' · 题图'
      im.onclick = () => zoom(im)
      im.tabIndex = 0
      im.onkeydown = (ev) => {
        if (ev.key === 'Enter') zoom(im)
      }
      if (box) {
        im.onload = () => {
          im.onload = null
          let c = document.createElement('canvas'),
            w = im.naturalWidth,
            h = im.naturalHeight
          let [l, t, r, b] = box.length === 3 ? [box[0] ? 0.44 : 0, box[1], box[0] ? 0.91 : 0.455, box[2]] : box
          c.width = w * (r - l)
          c.height = h * (b - t)
          c.getContext('2d').drawImage(im, -l * w, -t * h)
          im.src = c.toDataURL('image/png')
          im.style.visibility = 'visible'
        }
        im.style.visibility = 'hidden'
      }
      im.src = u
      node.append(im)
    }
    if (which === 'answers') {
      const score = x?.answerOverride48?null:score27(a, o)
      const ref = String(score?.[2] || x?.answer || '')
        .split(' 解题提示')[0]
        .trim()
      const fallback = stems9[key]?.answer || a.final || ''
      const answer = ref || fallback
      if (answer) {
        const box = document.createElement('div')
        box.className = 'key9'
        box.dataset.text32 = 'true'
        const sourceName=x?.answerOverride48?'家长更正答案 · 以此为准':score ? '参考答案与评分要点' : ref ? '卷附参考答案' : '本题讲解结论 · 供核对'
        box.innerHTML =
          '<b>' +
          e(a.ref) +
          ' · ' +
          sourceName +
          '</b><div class="fAnswer keyMain" style="white-space:pre-wrap">' +
          e(answer) +
          '</div>'
        node.prepend(box)
      }
      let links=x?.answerOverride48?[]:o?.built
        ? sheets.slice(4)
        : o?.keys ||
          (!offline ? resources.find((r) => r.subject === title[s] && r.kind !== '课本补充')?.pages : []) ||
          []
      const page = score27(a, o)?.[5] || x?.ap || a.ap
      if (page && links[page - 1]) photo(links[page - 1])
      else links.forEach((p) => photo(p))
      if (!node.childElementCount) node.textContent = '这道题暂时没有匹配到参考答案。请切回原题，或在讲解里核对思路。'
      if (node.childElementCount && !offline && !agent23.preview) {
        expose38(true)
        coach29.markAnswer38(a.source ? a.source + '_' + a.n : key)
      }
      node.querySelectorAll('img').forEach((im) => {
        im.alt = '参考答案原页'
        im.onerror = () => im.replaceWith(document.createTextNode('答案原图加载失败，请重新打开本题或检查原卷文件。'))
      })
    } else if (which === 'photo') photo(o?.pages[a.page - 1])
    else if (x && o?.pages[x.p - 1] && remember[o.id]?.['bounds23_' + x.p]?.[x.n]) {
      const [l, t, w, h] = remember[o.id]['bounds23_' + x.p][x.n]
      photo(o.pages[x.p - 1], [l, t, l + w, t + h])
      if (x.text) {
        const txt = document.createElement('p')
        txt.textContent = x.text
        node.append(txt)
      }
    } else if (a.stem) {
      node.innerHTML = '<p class=question14>' + H(a.stem) + '</p>'
    } else {
      if (!offline && o?.built && x?.d?.[1]) {
        const title14 = document.createElement('p')
        title14.className = 'question14'
        title14.textContent = x.d[1]
        node.append(title14)
      }
      let images = offline ? offline[key] : o?.built ? pics[a.n - 1] : x?.shots || [o?.pages[0]]
      if (images?.length) images.forEach((u) => photo(u, a.box))
      else node.textContent = '暂未取得题图。'
    }
    if (which === 'main' && o && x) {
      const text = histFor(o)['shared38_' + x.n]
      if (text) {
        const material = document.createElement('section')
        material.className = 'sharedText38'
        material.innerHTML = '<b>共用材料</b><p></p>'
        material.querySelector('p').textContent = text
        node.prepend(material)
      }
    }
  }
  const score27 = () => null,
    lessonData27 = (a) => a
  function solution27(a) {
    const o = original(a),
      x = o?.items.find((t) => t.n === a.n),
      card = score27(a, o)
    if (card) {
      const label = card[0].replace(/^第\s*\d+\s*题\s*·\s*/, ''),
        answer = card[2].split(' 解题提示')[0].trim()
      return `<div class="key9" data-score27><small>${e(label)}</small><div class="fAnswer keyMain">${e(answer)}</div>${btn('看评分原页', "source('answers')")}</div>`
    }
    if (x?.answerOverride48 || !x?.answer || !o.keys?.[x.ap - 1]) return ''
    const official = x.lesson8 === 'w',
      letter = /^[A-D]$/.test(x.answer.trim())
    const option = letter && stems9[key]?.opts?.['ABCD'.indexOf(x.answer.trim())]
    const answer = option ? x.answer + '．' + option : x.answer
    return `<div class="key9"><small>${official ? '老师参考答案' : '配套参考答案'} · ${e(a.ref)}</small>
     <div class="fAnswer keyMain">${e(answer)}</div>${btn('看答案原页', "source('answers')")}</div>`
  }

  function check9(k, a) {
    const matched = solution27(a)
    if (matched) return matched

    const q = stems9[k],
      letter = q?.letter
    let label = q?.label || (/^[mg]\d+$/.test(k) ? '标准答案' : /^[hp]\d+$/.test(k) ? '评分参考' : '参考答案')
    let answer = q?.answer || a.final || a.steps.join('\n')
    if (letter) answer = letter + '．' + q.opts['ABCD'.indexOf(letter)]
    let reason = q?.note || ''
    if (/^m(1[7-9]|2\d)$/.test(k)) reason = a.steps.join('\n')
    return `<div class=key9><b>${e(label)}</b><div class="fAnswer keyMain">${e(answer)}</div>${reason ? `<div class=notes9>${e(reason)}</div>` : ''}</div>`
  }
  function listen(right = false) {
    let syn = window.speechSynthesis,
      button = id(right ? 'fExplainVoice' : 'fVoice')
    if (!button) return
    const name = right ? '读讲解' : '读题'
    if (!syn) {
      button.textContent = '无本机语音'
      return
    }
    if (syn.speaking || syn.pending) {
      syn.cancel()
      button.textContent = name
      return
    }
    const sel = window.getSelection(),
      textArea = id(right ? 'fContent' : 'fSource')
    const chosen =
      sel?.rangeCount && textArea?.contains(sel.anchorNode) && textArea.contains(sel.focusNode)
        ? sel.toString().trim()
        : ''
    const data =
      chosen ||
      (right
        ? [...textArea.querySelectorAll('.fSteps p:not([hidden]),.fAnswer:not([hidden]),.fWarn:not([hidden])')]
            .filter((n) => n.getClientRects().length)
            .map((n) => n.innerText)
            .join('。')
        : stems9[key]?.plain || pack[key].stem || (!pack[key].source ? pack[key].ask : ''))
    if (!data) {
      button.textContent = '图片题请看图'
      return
    }
    const voice = syn.getVoices().find((x) => x.localService && x.lang.startsWith('zh'))
    if (!voice) {
      button.textContent = '无本机中文语音'
      return
    }
    const text = data.replace(/_+|（　　）/g, '，空格，').replace(/([A-D])\.\s/g, '，$1，')
    const chunks = text.match(/[^。！？\n]{1,115}[。！？\n]?/g) || [text]
    const go = (i) => {
      if (!button.isConnected || i === chunks.length) {
        button.textContent = name
        return
      }
      let v = new SpeechSynthesisUtterance(chunks[i])
      v.lang = voice.lang
      v.voice = voice
      v.rate = 0.92
      v.onend = () => {
        if (button.textContent === '停止') go(i + 1)
      }
      v.onerror = () => (button.textContent = name)
      button.textContent = '停止'
      syn.speak(v)
    }
    go(0)
  }

  function movie(k) {
    let box = id('fMovie')
    if (!box) return
    if (!offline) coach29.watch36.stop(box)
    if (onDisk.has(k) && clips[k])
      box.innerHTML = `<video controls playsinline preload=metadata onerror="mediaFailure9(this)" src="/api/video/${e(k)}"></video><small>${e(clips[k].title)} · 本机文件</small>`
    else box.textContent = '等待本机文件就绪。'
    const video = box.querySelector('video')
    if (video && !offline) coach29.video(video, k, key)
    if (video) {
      video.addEventListener('play', () => id('stage23')?.querySelector('video')?.pause())
      video.play().catch(() => {}) // Keep native controls if the browser requires another tap.
    }
    id('fContent')
      ?.querySelectorAll('.fVideos [data-local27]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.local27 === k)))
  }
  function panel(v, answer = false) {
    if (v === 'check') v = 'explain'
    cancelAnimationFrame(frame8)
    window.speechSynthesis?.cancel()
    let a = pack[key],
      o = original(a),
      x = o?.items.find((x) => x.n === a.n),
      s = a.sub
    a = lessonData27(a, o, x)
    let local = actualFiles27(a.vid),
      videos = local.length > 0
    let modes = { ask: '先问', hint: '提示', explain: '讲解', diagram: '四步推断', practice: '变式' }
    if (!offline || videos) modes.video = '视频'
    if (!offline) {
      for (const k of Object.keys(modes)) if (!custom23.on(k)) delete modes[k]
      if (!modes[v]) v = Object.keys(modes)[0]
      if (v === 'practice' && answer && !agent23.preview) badge23.practice(key)
    }

    if (!modes[v]) v = 'ask'

    let barRight11 = id('fRightTabs').scrollLeft
    id('fRightTabs').innerHTML = Object.entries(modes)
      .map(([k, t]) => btn(t, "panel('" + k + "')", v === k ? 'green' : ''))
      .join('')
    if (modes.video) {
      const badge = id('fRightTabs').querySelector('button:last-child')
      if (badge) {
        badge.dataset.films27 = local.length + ' 个'
        badge.setAttribute('aria-label', '视频 ' + local.length + ' 个')
        badge.title = local.length ? '本题有 ' + local.length + ' 个本机视频' : '暂无本机视频，可以生成本题视频'
      }
    }
    id('fRightTabs').scrollLeft = barRight11
    microUI23.leave()
    let h = '',
      hold = id('fContent')
    hold.scrollTop = 0
    const paragraphs = (ls) =>
      `<div class=fSteps>${ls
        .filter(Boolean)
        .map((r, i) => `<p><b>${i + 1}</b>${e(r)}</p>`)
        .join('')}</div>`
    const final = (txt) => `<div class=fAnswer>${e(txt)}</div>`
    const lead = (t) => `<h2>${e(t)}</h2>`
    if (v === 'ask')
      h = `<span class=fTag>${student24.cue('家长照着问', '先想一想')}</span>${lead(a.source ? a.ask : s === 'b' ? '题里哪个词最重要？说说你的理由。' : '你打算从哪几个方面回答？先说第一点。')}<div class=fWait>${student24.cue('先听孩子说，再决定要不要提示。', '说出第一步，再决定要不要看提示。')}</div>`
    if (v === 'hint')
      h = `<span class=fTag>${student24.cue('给一点提示', '试试这个线索')}</span>${lead(a.hint)}${a.follow ? `<div class=nFollow><strong>${e(a.follow[0])}</strong><p>${e(a.follow[1])}</p></div>` : ''}`
    if (v === 'explain')
      h =
        paragraphs(a.steps) +
        `<p class=fWarn><b>易错处　</b>${e(a.pit)}</p>${a.criterion ? `<p>${student24.cue('听他说清　', '试着说清　')}${e(a.criterion)}</p>` : ''}`
    if (v === 'explain') {
      const solution = check9(key, a)
      h += `<details class="solution27" ${!offline && student24.active() ? '' : 'open'}><summary>${solution.includes('data-score27') ? '答案与评分要点' : '核对本题答案'}</summary>${solution}</details>`
    }
    if (v === 'practice')
      h =
        lead(a.test) +
        btn(answer ? '收起答案' : '核对答案', "panel('practice'," + !answer + ')', 'hot') +
        (answer ? final(a.sol) : '')
    if (v === 'diagram')
      h =
        lead('四步推断') +
        paragraphs(['读题　' + a.ask, '找条件　' + a.hint, '推断　' + a.steps.join('。'), '验证　' + a.pit])

    if (v === 'video') {
      h = `<div id=fMovie></div>${local.length > 1 ? `<div class="row fVideos" aria-label="切换本机视频">${local.map((k) => `<button type="button" data-local27="${e(k)}">${e(clips[k].title)}</button>`).join('')}</div>` : ''}`
    }

    if (id('fVoice')) id('fVoice').textContent = '读题'
    if (v === 'explain' && window.speechSynthesis && (offline || custom23.on('listen')))
      h += '<button id=fExplainVoice type=button onclick="evening.listen(true)">读讲解</button>'

    if (!offline && v === 'ask' && custom23.on('memory')) h += reminder23(title[s])
    if (!offline && ['diagram', 'video'].includes(v)) h += '<section id="make23"></section>'
    if (!offline) coach29.watch36.stop(hold)
    hold.innerHTML = (a.guideOnly ? '<small>本机引导卡 · 可结合原卷和参考答案讲解</small>' : '') + h
    if (!offline) custom23.lesson(v, a, hold, modes, panel)
    if (!offline) coach29.courseVisit(key, a, v, answer)
    if (!offline && v === 'diagram' && !agent23.preview) coach29.library34.inline(key, hold)
    if (id('make23')) {
      const ref = document.createElement('div')
      ref.innerHTML = check9(key, a)
      microUI23.mount(
        id('make23'),
        key,
        a,
        stems9[key]?.plain || a.stem || x?.text,
        ref.querySelector('.keyMain')?.textContent,
        v,
      )
    }
    if (!offline && !agent23.preview) {
      if (v === 'explain') retell29(o, x, hold)
      if (v === 'hint')
        coachHint29(a, o, x, hold, (level) => {
          const { st, locked } = attempt38()
          if (!locked) {
            st.openHint29 = Math.max(level, st.openHint29 || 0)
            save()
          }
          expose38()
        })
      activePanel38 = v
      mobile38(v)
      expose38(v === 'explain' || v === 'diagram' || (v === 'practice' && answer))
      if (v === 'practice' && a.test) {
        const b = document.createElement('button')
        b.textContent = '提交变式作答与依据'
        b.onclick = () => coach29.direct(a.source ? a.source + '_' + a.n : key, answer)
        hold.append(b)
      }
    }
    if (v === 'video') {
      for (const b of hold.querySelectorAll('[data-local27]')) b.onclick = () => movie(b.dataset.local27)
      if (local.length) {
        const last = get11('coach29').last
        movie(local.includes(last?.clip) ? last.clip : local[0])
      } else id('fMovie').innerHTML = '<p>暂无匹配的本机视频。</p>'
    }
  }
  function show() {
    let a = pack[key],
      s = a.sub,
      k = group8(key),
      count = pending().length,
      o = original(a)
    let slots = mode === 'drill' ? drill17 : mode === 'practice' && practice.includes(key) ? practice : course8(key)
    route = mode === 'warm' ? start : mode === 'practice' ? practice : mode === 'quick' ? quick : slots
    if (!route.includes(key)) {
      mode = 'subject'
      route = slots
    }
    focus = route.indexOf(key)
    const tabs = ''
    let line = `<div class=fBar>${offline ? '<button onclick="recite()">英语背诵</button>' : context14 === 'tonight' ? '<button onclick="evening.backToPrep22()">← 返回选题</button>' : `<button onclick="openPath13('${context14}',false)">← ${paths13.get(context14).entry[1]}</button>`}${offline ? tabs : ''}<button class="nReplay ${mode === 'practice' ? 'green' : ''}" onclick="evening.plan('practice')" ${count ? '' : 'disabled'}>待复讲　${count}</button></div>`
    if (!offline && context14 !== 'tonight')
      line = `<div class="fBar focused14"><button onclick="openPath13('${context14}',false)">← ${paths13.get(context14).entry[1]}</button><b>${e(o?.name || groups8[k])}</b>${o ? `<button onclick="choose(${all.indexOf(o)})">题目列表</button>` : ''}</div>`
    if (
      !offline &&
      context14 === 'today' &&
      o &&
      book.id === o.id &&
      (view === 'list' || (returnList15 === o.id && view === 'tonight'))
    )
      line = `<div class="fBar focused14"><button onclick="backToItems15()">← 题目列表</button><b>${e(o.name)}</b><button onclick="today()">我的试卷</button></div>`
    let top = `<div class=fBar id=fHead><h1>${e(title[s])}　${e(a.ref)}</h1><small>${mode === 'quick' ? '推荐 · 待核对' : mode === 'warm' ? '五科各一题' : mode === 'practice' ? '待复讲' : mode === 'drill' ? '连续复测' : e(groups8[k])}　${focus + 1} / ${route.length}</small><select id=nSelect aria-label="直接选题" onchange="evening.pick(this.value,'${mode === 'drill' ? 'drill' : mode === 'practice' ? 'practice' : 'subject'}')">${slots.map((t) => `<option value="${t}" ${t === key ? 'selected' : ''}>${(mode === 'drill' ? (rated17.has(t) ? (rated17.get(t) === 'ok' ? '✓ ' : '↻ ') : '') + e(title[pack[t].sub] + ' · ') : badge(t)) + e(pack[t].ref + '　' + (stems9[t]?.opts?.length ? '选择题' : stems9[t]?.materials ? '材料题' : pack[t].title))}</option>`).join('')}</select><button type=button id="stamp23" onclick="log23.today()">${agent23.preview ? 'AI 展示 · 不打卡' : '学习记录'}</button>${questionTools11(a)}${offline ? '' : '<button id="skillsHere25" onclick="skills25.here()">技能库</button>'}<button type="button" onclick="openIma22(evening.pack[evening.current()].title)">查 IMA</button></div>`
    sourceBtns = [['main', a.stem ? '题目' : a.source ? '原题' : '口头题']]
    if (o) sourceBtns.push(['photo', '原卷照片'])
    if (o?.built || o?.keys?.length || (s.startsWith('x') && o?.items.find((z) => z.n === a.n)?.answer) || letters[k])
      sourceBtns.push(['answers', letters[k] ? '综合参考' : '参考答案'])
    let status = mode === 'drill' ? rated17.get(key) : result(key)
    const bar = `<div class=nGrade><div class=nControl id=decision38>${buttons(status)}<small id=nmsg aria-live=polite>${grades[status] ? '已记 · ' + grades[status] : ''}</small></div><div class=nControl>${btn('小结', 'end()', 'flat')}${focus ? btn('上一题', 'jump(' + (focus - 1) + ')') : ''}${btn(focus === route.length - 1 ? '本轮结束' : mode === 'warm' ? '下一科 →' : '下一题 →', 'jump(' + (focus + 1) + ')', 'hot')}</div></div>`
    paint(
      `<div id=nightRoot><div id=flatEight data-no="${e(a.n)}">${line}${top}<div id=fGrid><div class=fPane><div class=sourceTools15><div class=fBar id=fLeftTabs></div></div><div id=fSource></div></div><div class=fPane><div class=fBar id=fRightTabs></div><div id=fContent></div></div></div>${bar}<dialog id=nZoom><button type=button onclick="this.parentNode.close()">关闭大图</button><img alt="题目大图"></dialog></div></div>`,
    )
    editing38 = ''
    source('main')
    panel(initial || 'ask')
    initial = ''
    if (window.speechSynthesis)
      id('fLeftTabs').insertAdjacentHTML('afterend', '<button id=fVoice onclick="evening.listen()">读题</button>')
    layout38()
    fit8()
  }
  function fit8() {
    let el = id('flatEight')
    if (el)
      el.style.height =
        innerWidth >= 940 ? Math.max(465, innerHeight - el.getBoundingClientRect().top - scrollY - 8) + 'px' : 'auto'
  }
  addEventListener('resize', fit8)
  function buttons(status) {
    return Object.keys(grades)
      .map((g) =>
        btn(
          offline ? grades[g] : student24.labels()[Object.keys(grades).indexOf(g)],
          "rate('" + g + "')",
          'nRate ' + (status === g ? 'selected' : ''),
        ),
      )
      .join('')
  }
  function paint(html) {
    screen('tonight', html)
  }
  function lessonBack38() {
    let last, button
    function remember38() {
      if (!id('flatEight') || offline || agent23.preview) return
      const o = original(pack[key])
      last = {
        o,
        k: key,
        ctx: context14,
        part: activePanel38,
        side:
          sourceBtns[[...id('fLeftTabs').children].findIndex((el) => el.classList.contains('green'))]?.[0] || 'main',
        top: id('fSource').scrollTop,
        right: id('fContent').scrollTop,
        y: scrollY,
        hash: location.hash,
        history: history.state,
        mode,
        list: returnList15,
        main: !id('flatEight').classList.contains('showLesson38'),
      }
    }
    function resume() {
      const r = last
      last = null
      if (!r || !pack[r.k]) return
      const prev = fromURL13
      fromURL13 = true
      try {
        if (r.o) {
          book = r.o
          activeSubject = subjectOf(book)
        }
        context14 = r.ctx
        returnList15 = r.list
        key = r.k
        state = load()
        mode = r.mode
        initial = r.part
        if (location.hash !== r.hash) history.pushState(r.history, '', r.hash)
        show()
        if (r.side !== 'main') source(r.side)
        if (r.main) mobile38('main')
        const restore = () => {
          if (view === 'tonight' && key === r.k && id('fSource')) {
            id('fSource').scrollTop = r.top
            id('fContent').scrollTop = r.right
            scrollTo(0, r.y)
          }
        }
        requestAnimationFrame(restore)
        Promise.allSettled([...id('fSource').querySelectorAll('img')].map((im) => im.decode())).then(restore)
      } finally {
        fromURL13 = prev
      }
    }
    function attach() {
      if (!last || agent23.preview || offline) return
      if (id('flatEight') || ['dashboard', 'list', 'todo', 'books'].includes(view)) {
        last = null
        return
      }
      if (!button) {
        button = document.createElement('button')
        button.id = 'resume38'
        button.type = 'button'
        button.onclick = resume
      }
      button.textContent = '← 返回讲题 · ' + pack[last.k].ref
      id('root').prepend(button)
    }
    return { remember: remember38, attach, resume }
  }
  const trail38 = lessonBack38()
  function backTool38() {
    if (offline || !id('flatEight')) return
    const el = id('flatEight')
    el.addEventListener(
      'click',
      (ev) => {
        const b = ev.target.closest('button,a')
        if (!b || b.closest('#decision38,.nGrade,#strip38,#fRightTabs,#fLeftTabs,#nZoom')) return
        if (b.closest('#tools38,#fContent') && !b.matches('.nReplay')) trail38.remember()
      },
      true,
    )
  }

  // One decision per attempt, independently of the selected lesson panel.
  const saving38 = new Set()
  let editing38 = '',
    activePanel38 = 'ask'
  function attempt38() {
    const a = pack[key],
      o = original(a),
      x = o?.items.find((q) => q.n === a.n)
    const st = x ? (histFor(o)[a.n] ??= {}) : (state['standalone38:' + key] ??= {})
    const last = x ? histFor(o)[grading38.field('lesson', a.n)] : st.last38
    const pending = x && grading38.pending(o, a.n, 'lesson')
    const locked = !!last && !st.retest38
    const sameDay = !last?.ts || new Date(last.ts).toDateString() === new Date().toDateString()
    return { a, o, x, st, last, pending, locked, sameDay, edit: locked && sameDay && editing38 === key }
  }
  function refresh38(note = '') {
    const row = id('decision38')
    if (!row || offline || agent23.preview) return
    const { st, last, pending, locked, sameDay, edit } = attempt38()
    const busy = saving38.has(key)
    const level = edit ? last.level : st.openHint29 || 0
    const read = edit ? last.level === 5 : st.answerShown38
    const help = level || read
    const action = (label, doIt, cls = '') => btn(label, doIt, cls)
    const fresh = action('重新独立测', 'new38()', 'restart38')
    let html = ''
    if (busy) {
      note = '正在保存…'
    } else if (pending) {
      note = note || '这次作答还没存好。'
      html = action('重试保存', 'retry38()', 'hot')
    } else if (locked && !edit) {
      note = note || (sameDay ? '已记 · ' : '上次 · ') + grades[last.kind]
      html = fresh + (sameDay ? action('改记录', 'edit38(true)', 'flat') : '')
    } else {
      const labels = student24.labels()
      html =
        (!help ? action(labels[0], "rate('ok')", 'nRate') : '') +
        action(labels[1], "rate('hint')", 'nRate') +
        action(labels[2], "rate('retry')", 'nRate')
      if (read && !student24.active() && !edit && !st.openHint29) html += action('核对原作答', 'paper38()', 'flat')
      if (edit) {
        html += action('取消', 'edit38(false)', 'flat')
        note = '更正本轮，不增加次数。'
      } else if (help) {
        html += fresh
        note = read ? '已看讲解或答案，本轮按有帮助记录。' : '已用 S' + level + ' 提示，本轮按有帮助记录。'
      }
    }
    row.innerHTML = html + '<small id="nmsg" role="status">' + e(note) + '</small>'
    fit8()
  }
  function expose38(answers = false) {
    if (offline || agent23.preview || !id('decision38')) return
    const { st, locked } = attempt38()
    if (answers && !locked && !st.answerShown38) {
      st.answerShown38 = true
      save()
    }
    refresh38()
  }
  function edit38(on) {
    editing38 = on ? key : ''
    refresh38()
  }
  function new38() {
    const { st, pending } = attempt38()
    if (saving38.has(key) || pending) return
    editing38 = ''
    st.openHint29 = 0
    st.answerShown38 = false
    st.retest38 = true
    if (mode === 'drill') rated17.delete(key)
    save()
    source('main')
    panel('ask')
    refresh38('请先独立重做，再记录这次结果。')
    if (innerWidth < 940) id('fGrid').scrollIntoView({ block: 'start' })
  }
  function paper38() {
    const { st, locked } = attempt38()
    if (locked || student24.active() || st.openHint29 || !st.answerShown38) return
    if (confirm('孩子在打开答案前已经独立完成了这道题，并且原作答正确吗？')) rate('ok', true)
  }
  function retry38() {
    const { pending } = attempt38()
    if (pending) rate(pending.kind, false, true)
  }
  async function rate(v, paper = false, retry = false) {
    if (!grades[v] || agent23.preview) return
    if (offline) return offlineRate38(v)
    const { a, o, x, st, last, pending, locked, edit } = attempt38()
    if (saving38.has(key) || (!retry && (pending || (locked && !edit)))) return
    const level = edit
      ? last.level
      : paper && !student24.active() && st.answerShown38 && !st.openHint29
        ? 0
        : st.answerShown38
          ? 5
          : st.openHint29 || 0
    if (level && v === 'ok') v = 'hint'
    const k = key,
      drill = mode === 'drill',
      bag = state,
      host = id('decision38')
    saving38.add(k)
    refresh38()
    let message = ''
    try {
      if (x) {
        const receipt = await grading38.submit(o, x, v, 'lesson', level, edit)
        v = receipt.kind
      } else {
        st.last38 = { kind: v, level }
        st.retest38 = false
        st.answerShown38 = false
        st.openHint29 = 0
      }
      if (drill) rated17.set(k, v)
      bag[k] = v
      bag.last = k
      bag.mode = mode
      if (state !== bag) load()[k] = v
      if (o && x) {
        histFor(native).recent = o.id
        histFor(o).last = x.n
      }
      log23.record(k, a, o, title[a.sub], v)
      save()
      if (key !== k || host !== id('decision38')) return
      message = '已记 · ' + grades[v]
      const b = document.querySelector('.nReplay'),
        n = pendingCount38()
      if (b) {
        b.textContent = '待复讲　' + n
        b.disabled = !n
      }
      pending15()
      const op = id('nSelect')?.selectedOptions[0]
      if (op) op.textContent = badge(k) + op.textContent.replace(/^[✓↻] /, '')
    } catch (err) {
      message = err.status === 409 ? err.message : '这次作答还没存好，请重试。'
      if (err.status === 409) tip(message)
    } finally {
      saving38.delete(k)
      if (key === k && id('decision38')) {
        editing38 = ''
        refresh38(message)
      }
    }
  }
  function pendingCount38() {
    return pending().length
  }
  let layoutObserver38
  function layout38() {
    if (offline || !id('decision38')) return
    const head = id('fHead'),
      grid = id('fGrid'),
      tabs = id('fRightTabs')
    const tools = document.createElement('details')
    tools.id = 'tools38'
    tools.innerHTML = '<summary>工具</summary><div></div>'
    const dest = tools.lastElementChild
    head.append(tools)
    dest.addEventListener('click', (ev) => {
      if (ev.target.closest('button')) tools.open = false
    })
    const strip = document.createElement('div')
    strip.id = 'strip38'
    strip.innerHTML = '<button type="button">看题</button>'
    grid.before(strip)
    strip.firstChild.onclick = () => {
      source('main')
      panel('ask')
      mobile38('main')
    }
    const position = () => {
      for (const b of [...head.children]) if (b.tagName === 'BUTTON') dest.append(b)
      if (innerWidth < 940) {
        if (tabs.parentNode !== strip) strip.append(tabs)
      } else if (tabs.parentNode === strip) grid.lastElementChild.prepend(tabs)
      fit8()
    }
    const bar = id('flatEight').firstElementChild
    if (bar !== head && bar.lastElementChild?.tagName === 'BUTTON' && bar.children.length > 1)
      dest.append(bar.lastElementChild)
    const summary = id('flatEight').querySelector('.nGrade .nControl:last-child button')
    if (summary?.textContent === '小结') dest.append(summary)
    head.querySelectorAll('button').forEach((b) => {
      if (b.parentNode === head) dest.append(b)
    })
    tools.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        tools.open = false
        tools.firstElementChild.focus()
      }
    })
    id('flatEight').addEventListener('pointerdown', (ev) => {
      if (!tools.contains(ev.target)) tools.open = false
    })
    backTool38()
    position()
    layoutObserver38?.disconnect()
    layoutObserver38 = new ResizeObserver(() => {
      if (grid.isConnected) position()
    })
    layoutObserver38.observe(head)
    mobile38(activePanel38 === 'ask' ? 'main' : activePanel38)
    refresh38()
  }
  function mobile38(v) {
    const el = id('flatEight'),
      strip = id('strip38')
    if (!el || !strip) return
    el.classList.toggle('showLesson38', v !== 'main')
    strip.firstChild.setAttribute('aria-pressed', v === 'main')
  }

  function offlineRate38(v) {
    if (!grades[v]) return
    let a = pack[key],
      o = original(a),
      x = o?.items.find((x) => x.n === a.n)
    if (o && x && v === 'ok' && histFor(o)[x.n]?.openHint29) v = 'hint'
    if (mode === 'drill') {
      if (rated17.get(key) === v && (offline || log23.hasGrade(key, v))) return
      rated17.set(key, v)
    } else if (
      (offline || log23.hasGrade(key, v)) &&
      state[key] === v &&
      result(key) === v &&
      (!x || !!remember[o.id]?.[x.n]?.wrong === (v !== 'ok'))
    )
      return
    state[key] = v
    state.last = key
    state.mode = mode
    if (o && x) {
      book = o
      let st = (histFor(o)[x.n] ??= {})
      histFor(native).recent = o.id
      histFor(o).last = x.n
      st.done = true
      st.wrong = v !== 'ok'
      st.due = day11() + (+st.days || 1)
      st.test = v
      st.removed = false
      if (st.wrong) st.collected = st.collected || Date.now()
      track(v, x)
    }
    if (!offline) log23.record(key, a, o, title[a.sub], v)
    id('nmsg').textContent = offline ? (v === 'ok' ? '已记录' : '已加到待复讲') : log23.praise(key, v)
    document.querySelectorAll('.nRate').forEach((b, i) => b.classList.toggle('selected', Object.keys(grades)[i] === v))
    let n = pending().length,
      b = document.querySelector('.nReplay')
    if (b) {
      b.textContent = '待复讲　' + n
      b.disabled = !n
    }
    if (!offline) pending15()
    let op = id('nSelect').selectedOptions[0]
    op.textContent = badge(key) + op.textContent.replace(/^[✓↻] /, '')
    write()
  }
  function zoom(im) {
    const d = id('nZoom')
    if (d.open) return
    fitPhoto27(d, im.src, im.alt)
    if (offline) return
    history.pushState({ ...history.state, zoom38: true }, '', location.href)
    function back() {
      if (d.open) d.close()
    }
    window.addEventListener('popstate', back, { once: true })
    d.addEventListener(
      'close',
      () => {
        window.removeEventListener('popstate', back)
        if (history.state?.zoom38) history.back()
      },
      { once: true },
    )
  }
  function course(k) {
    let a = pack[key],
      o = original(a)
    if (!o) return
    book = o
    topic = -1
    volume = ''
    filter = 0
    run(a.n, k)
  }
  function end() {
    window.speechSynthesis?.cancel()
    if (mode === 'drill') return drillEnd17()
    let passed = route.filter((k) => result(k) === 'ok'),
      todo = route.filter((k) => ['hint', 'retry'].includes(result(k))),
      other = route.filter((k) => !grades[result(k)])
    let advice = todo.length
      ? student24.cue(
          '先让孩子独立再答一次需要提示的题，能说出依据再标独立答对。',
          '刚才用过提示的题，试着自己再做一遍，讲清楚每一步的理由。',
        )
      : other.length
        ? '没有记录的题暂不判断掌握情况。'
        : '把刚才的解题方法用自己的话讲一遍，今天就可以收尾了。'
    let grouped = (caption, arr) =>
      arr.length
        ? `<div class=nList><h2>${caption} · ${arr.length}</h2>${arr.map((k) => btn(title[pack[k].sub] + '　' + pack[k].ref + '　' + pack[k].title, "pick('" + k + "','" + mode + "')")).join('')}</div>`
        : ''
    paint(
      `<div id=nightRoot><div class=nTop><h1>本轮小结</h1>${btn('回到刚才那题', 'open()')}</div><p>${advice}</p><div class=nControl>${pending().length ? btn('复讲 ' + pending().length + ' 题', "plan('practice')", 'green') : ''}${btn('重新选题', 'prep22()')}</div>${grouped('再讲一次', todo)}${grouped('未记录', other)}${grouped('独立答对', passed)}</div>`,
    )
  }

  function videoNames() {
    let n = {}
    for (const [k, a] of Object.entries(pack))
      for (const vid of a.vid) (n[vid] ??= new Set()).add((groups8[group8(k)] || '') + ' ' + a.ref + ' ' + a.title)
    return n
  }
  // Inside evening: use the very same cards and grading records as the teaching view.
  function prep22(startMode = 'ask') {
    state = load()
    for (const o of all) {
      const ready = o.items.find((x) => x.ai && !pack['x' + o.id + '_' + x.n])
      if (ready) prepare17(o, ready.n)
    }
    const eligible = (k) =>
      pack[k] && (!k.startsWith('x') || original(pack[k])?.items.some((x) => x.n === pack[k].n && x.ai))
    const groups = new Map(),
      again = pending().filter(eligible),
      last = eligible(state.last || '') ? state.last : null
    function sourceName(k) {
      const a = pack[k]
      return original(a)?.name || names[group8(k)] || groups8[group8(k)] || title[a.sub]
    }
    function label(k) {
      const a = pack[k]
      return [title[a.sub], a.ref, a.title].filter(Boolean).join(' · ')
    }
    const recent = remember[native.id]?.recent
    const order = [...all].sort((a, b) => Number(b.id === recent) - Number(a.id === recent))
    const available = new Set()
    for (const k of Object.keys(pack).filter(eligible)) {
      const a = pack[k],
        id = a.source || group8(k)
      if (!groups.has(id)) groups.set(id, { label: sourceName(k), keys: [] })
      groups.get(id).keys.push(k)
      if (a.source) available.add(a.source)
    }
    const sets = order.map((o) => ({ label: o.name, keys: groups.get(o.id)?.keys || [], idx: all.indexOf(o) }))
    for (const [id, g] of groups) if (!available.has(id) || !all.some((o) => o.id === id)) sets.push(g)
    let first = sets.findIndex((s) => s.keys.length && s.idx !== undefined && all[s.idx].id === recent)
    if (first < 0) first = sets.findIndex((s) => s.keys.includes(last))
    if (first < 0)
      first = Math.max(
        0,
        sets.findIndex((s) => s.keys.length),
      )
    ui11(
      'prep22',
      `<div class="tools11"><h1>进入讲题</h1><button onclick="openPath13('papers')">导入试卷</button>
     <button id="imaPrep22">查 IMA 资料</button></div>
     <div class="prep22">
       <p class="help22">${student24.cue('选一道题，先听孩子说思路。卡住了再看提示和讲解，最后换一道相似题，让孩子独立做。', '挑一道题自己试试。卡住了再看提示，做完核对答案，最后用变式检验一下。')}</p>
       <div class="prepGrid22">
         <section class="pick22"><h2>从试卷选题</h2>
           <label>试卷或专题<select id="paper22">${sets.map((s, i) => `<option value="${i}">${e(s.label)} · ${s.keys.length ? s.keys.length + ' 题' : '待核对'}</option>`).join('')}</select></label>
           <div id="questions22"></div>
         </section>
         <aside>
          ${last ? `<section class="resume22"><h2>上次讲到</h2><p>${e(label(last))}</p><button id="resume22">继续讲这题</button></section>` : ''}
          <section class="again22"><h2>待复讲 · ${again.length} 题</h2>
          ${
            again.length
              ? `<p>上次需要提示或没答对的题。独立答对后会从这里移除。</p><button id="repeat22">逐题复讲</button>
            <div id="retryList22">${again.map((k, i) => `<button data-retry="${i}">${e(label(k))}</button>`).join('')}</div>`
              : '<p>暂无待复讲题。讲完选择「提示后答对」或「再讲一次」，下次就能在这里找到。</p>'
          }</section>
         </aside>
       </div>
     </div>`,
    )
    const paper = id('paper22'),
      box = id('questions22')
    const startLesson = (k, retry = false) => {
      if (!eligible(k)) return say11('题目已变化，请重新选题。')
      context14 = 'tonight'
      initial = retry ? 'ask' : startMode
      if (retry) practice = again.slice()
      if (location.hash === '#tonight') history.pushState({ fromPrep22: true }, '', '#tonight/lesson')
      pick(k, retry ? 'practice' : 'subject')
    }
    function render() {
      const s = sets[+paper.value]
      if (!s?.keys.length) {
        box.innerHTML = `<p>这份试卷还没有可用的讲解。请在试卷中核对题目和答案，等待备课完成。</p><button class="green" id="inspect22">查看试卷</button>`
        id('inspect22').onclick = () => (s?.idx != null ? choose(s.idx) : openPath13('today'))
        return
      }
      box.innerHTML = `<label>题目<select id="question22">${s.keys.map((k, i) => `<option value="${i}">${e([pack[k].ref, pack[k].title].filter(Boolean).join(' · '))}</option>`).join('')}</select></label>
      <div class="preview22"><small></small><h3></h3><p></p></div>
      <div class="group22"><button class="green" id="teach22">开始讲题</button><button id="lookup22">查这个知识点</button></div>`
      const select = id('question22'),
        item = () => s.keys[+select.value]
      select.selectedIndex = s.keys.includes(last)
        ? s.keys.indexOf(last)
        : Math.max(
            0,
            s.keys.findIndex((k) => result(k) !== 'ok'),
          )
      select.onchange = () => {
        const k = item(),
          a = pack[k]
        box.querySelector('small').textContent = [title[a.sub], a.ref, grades[result(k)] || '尚未记录']
          .filter(Boolean)
          .join(' · ')
        box.querySelector('h3').textContent = a.title || '先读题'
        box.querySelector('p').innerHTML =
          student24.cue('可以先问孩子　', '先想一想　') + e(a.ask || '题目给出了哪些条件？你打算先用哪一个？')
      }
      select.onchange()
      id('teach22').onclick = () => startLesson(item())
      id('lookup22').onclick = () => openIma22(pack[item()].title)
    }
    paper.selectedIndex = first
    paper.onchange = render
    render()
    id('imaPrep22').onclick = () => openIma22()
    if (last) id('resume22').onclick = () => startLesson(last)
    if (again.length) {
      id('repeat22').onclick = () => startLesson(again[0], true)
      id('retryList22').onclick = (ev) => {
        const button = ev.target.closest('button[data-retry]')
        if (button) startLesson(again[+button.dataset.retry], true)
      }
    }
  }

  function backToPrep22() {
    if (location.hash === '#tonight/lesson' && history.state?.fromPrep22) history.back()
    else openPath13('tonight')
  }
  function catalog29() {
    const seen = new Set(
      Object.values(pack)
        .filter((a) => a.source)
        .map((a) => a.source + '_' + a.n),
    )
    for (const o of all) {
      const ready = o.items.find((x) => x.ai && !seen.has(o.id + '_' + x.n))
      if (ready) prepare17(o, ready.n)
    }
    const out = []
    for (const [k, a] of Object.entries(pack)) {
      const o = original(a),
        x = o?.items.find((z) => z.n === a.n)
      if (a.source && !x) continue
      const info = lessonData27(a, o, x)
      out.push({
        ...info,
        id: a.source ? a.source + '_' + a.n : k,
        key: k,
        bookId: a.source || '',
        subject: o ? subjectOf(o) : title[a.sub],
        bookName: o?.name || groups8[group8(k)] || title[a.sub],
        more: info.more || [x?.ai?.检测, x?.ai?.检测答案],
        stem: stems9[k]?.plain || a.stem || x?.text || '',
      })
    }
    return out
  }
  function open29(k, how) {
    if (!pack[k]) return
    context14 = 'tonight'
    initial = how
    const o = original(pack[k])
    if (o) {
      book = o
      activeSubject = subjectOf(o)
    }
    pick(k)
  }
  return {
    refresh38,
    trail38,
    edit38,
    new38,
    paper38,
    retry38,
    catalog29,
    open29,
    prep22,
    backToPrep22,
    drillStart17,
    drillRetry17,
    invalidate17,
    open,
    back,
    pick,
    plan,
    jump,
    rate,
    zoom,
    course,
    end,
    banner,
    enter,
    panel,
    source,
    direct,
    listen,
    movie,
    videoNames,
    pack,
    current: () => key,
  }
})()
let context14 = 'tonight'
function tonight() {
  context14 = 'tonight'
  evening.prep22()
}
const el11 = (id) => document.getElementById(id),
  esc11 = (t) =>
    String(t ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;')
const bu11 = (t, fn, on = false) =>
  `<button type=button class="${on ? 'main11' : ''}" onclick="${esc11(fn)}">${esc11(t)}</button>`
function day11() {
  let d = new Date()
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000
}
function date11(n) {
  let d = new Date(n * 86400000)
  return d.getUTCMonth() + 1 + '月' + d.getUTCDate() + '日'
}
const ids11 = {
  prefs: '125e730e38b97a395c2ea6d7a1be34c82db48cedd43ce6c2546342f75d633402',
  'my-spelling': '82e95d2be50a0e06689ffc41cefa103e1d2c47e6c9fb91b5c185cabc1c74f6a3',
  math: '2a7199cfa2494c7c6477ceebba79cd323444027730b15da1cf5d32aa8164bf1c',
  poem: '75d0167b038bdad040bf445899f97616d3a1d1059d29b61b1a57137b8c037ffd',
  essay: '924949ce3d3415fd243c08cccfb8fb6b2714b5bf2288a63b1bbcd1fe9eae53ca',
  notes: '5291b40adb430f8b3e469174cbe228509442f18e4952b176d425273edcf59d2f',
  song: 'd3f7fd6cf351caeccf05b6e4ef50d44e17a5630bda61ea404c413046a57401d3',
  study13: '11560455374e9ee2152ac1059f708729f80a47f9574a93d58d6a8023f48d01f9',
}
function visibleTasks73(){
  const role=student24.active()?'student':'parent'
  return Object.fromEntries(Object.entries(get11('todo23')).filter(([,t])=>!(t?.plan73||t?.practice73)||t.role===role||t.shared81===true&&String(t.practice73).startsWith('lesson81-')))
}
function get11(k) {
  if (typeof remember !== 'undefined') return (remember[ids11[k]] ??= {})
  if (!cache11[k])
    try {
      cache11[k] = JSON.parse(localStorage.getItem(k)) || {}
    } catch {
      cache11[k] = {}
    }
  return cache11[k]
}
function put11(k, f, v) {
  let obj = get11(k)
  obj[f] = v
  if (typeof remember !== 'undefined') return save()
  try {
    localStorage.setItem(k, JSON.stringify(obj))
  } catch {
    say11('目前无法保存，请检查浏览器本地存储。')
  }
}
function say11(msg) {
  if (typeof tip === 'function') tip(msg)
  else alert(msg)
}
const opt11 = () => ({
  count: 10,
  speed: 1,
  autoplay: false,
  size: 19,
  contrast: false,
  video: true,
  review: true,
  ...get11('prefs'),
})
const workBuddyEdition = document.documentElement.dataset.familyEdition === 'wb'
function themeIndex73(p) {
  const raw = p.theme
  return /^[0-6]$/.test(String(raw)) ? Number(raw) : -1
}
function appearance25(p) {
  const palettes = [
    ['松林绿', '#10634f', '#094b3c', '#e7f3ee', '#f2f8f5'],
    ['海岸蓝', '#235bab', '#123a7d', '#e5efff', '#f4f8ff'],
    ['日落橙', '#a2491a', '#78330d', '#ffebde', '#fff8f3'],
    ['山水墨', '#374958', '#233642', '#e6ecf2', '#f5f7f9'],
    ['中国红', '#aa3436', '#7c2428', '#ffeded', '#fff7f7'],
    ['极简紫', '#7141a2', '#522b82', '#f0e9fa', '#f9f6fd'],
    ['晴空蓝', '#245fe4', '#1745b8', '#eaf1ff', '#f4f7ff'],
  ]
  const selected73 = palettes[themeIndex73(p)]
  const style73 = document.body.style
  // The layout sets --brand again below body, so change the source tokens too.
  const keys73 = ['brand', 'deep', 'tint', 'light', 'focus', 'accent62', 'dark62', 'wash62']
  const values73 = selected73 && [1, 2, 3, 4, 1, 1, 2, 3].map(i => selected73[i])
  keys73.forEach((name, i) => {
    const key = '--' + name
    if (values73) style73.setProperty(key, values73[i])
    else style73.removeProperty(key)
  })
  document.body.style.setProperty('--lesson25', p.size + (p.zoom25 === 2 ? 3 : p.zoom25 === 3 ? 6 : 0) + 'px')
  return palettes
}

function apply11() {
  let p = opt11()
  document.body.classList.toggle('mono11', p.contrast)
  document.body.classList.toggle('quiet11', !p.video)
  document.body.style.setProperty('--fs11', p.size + 'px')
  appearance25(p)
}
function ui11(name, html) {
  let s = '<section class="new11" id="lesson11">' + html + '</section>'
  if (typeof screen === 'function') screen(name, s)
  else {
    if (typeof spelling !== 'undefined') spelling.stop()
    el11('root').innerHTML = s
    scrollTo(0, 0)
  }
}

function prefs11(tab = 'settings') {
  if (student24.active()) {
    student24.exit()
    return
  }
  const o = opt11()
  const select = (k, title, a, suffix) =>
    `<label><span>${title}</span><select aria-label="${title}" onchange="change11('${k}',+this.value)">${a.map((v) => `<option value=${v} ${o[k] === v ? 'selected' : ''}>${v === 0 ? '只复习' : v + suffix}</option>`).join('')}</select></label>`
  const toggle = (k, title) =>
    `<label><span>${title}</span><span aria-hidden=true class=state15>${o[k] ? '已开启' : '已关闭'}</span><input type=checkbox aria-label="${title}" role=switch ${o[k] ? 'checked' : ''} onchange="change11('${k}',this.checked)"></label>`
  const [, title, page] = paths13.get(tab).entry
  ui11(
    page,
    `<section class=prefs15>
  <div class="tools11 settingsHeading26"><h1>${title}</h1>${tab === 'settings' || tab === 'lessonSettings' ? '<small>更改自动保存到本机</small>' : ''}<button id="allTests25" class="push">${tab === 'checkSettings' ? '重新自检' : '全部自检'}</button></div>
  ${student24.preferences()}<div class=prefGrid15>
   <section class=paper11><h2>阅读显示</h2>
    ${select('size', '正文字号', [17, 19, 22, 25], ' px')}
    <div class=sample15><small>字号预览</small>一条线段有两个三等分点，怎样确定它们的位置？</div>
    ${toggle('contrast', '灰度显示')}
   </section>
   <section class=paper11><h2>讲题与复习</h2>
    ${toggle('video', '讲题时显示视频入口')}
    ${toggle('review', '复习计划显示一周安排')}
    ${select('count', '每日新学四会词', [0, 5, 10, 15, 20, 30], ' 个')}
    ${select('speed', '英文发音速度', [0.7, 0.85, 1, 1.15], ' 倍')}
    ${toggle('autoplay', '默写时自动发音')}
   </section>
  </div>
  <div class=backup15><a href="/api/backup" download>备份本机课程记录</a><small>另行复制“我的资料”文件夹、外部视频和模型。</small>${bu11('自备资料', 'own13()')}${bu11('功能完成情况', 'progress11()')}${bu11('恢复默认设置', 'reset11()')}</div>
  <details><summary>教材与资源</summary>安装时不附带课本、试卷、图片、音视频及模型。请导入自己的材料。媒体文件保存在用户目录下 .family-tutor-local 的“我的资料”文件夹，请另行备份。</details>
 </section>`,
  )
  settings25.mount(tab)
}
function change11(k, v) {
  put11('prefs', k, v)
  apply11()
}
function reset11() {
  for (let [k, v] of Object.entries({
    count: 10,
    speed: 1,
    autoplay: false,
    size: 19,
    contrast: false,
    video: true,
    review: true,
    theme: -1,
    zoom25: 1,
  }))
    change11(k, v)
  prefs11()
}
const areas13 = [
  [
    '全局看板',
    '看板',
    'M3 3h7v10H3z M14 3h7v6h-7z M3 17h7v4H3z M14 13h7v8h-7z',
    [
      ['dashboard', '学习概览', 'overview25', () => portal25.dashboard()],
      ['study', '今日学习', 'studyPage29', () => coach29.show('study')],
      ['todo', '学习待办', 'todoPage25', () => todo25.show()],
      ['links', '学习链接', 'linksPage25', () => links25.show()],
    ],
  ],
  [
    '试卷与试题',
    '试卷',
    'M5 3h14v18H5z M8 7h8 M8 11h8 M8 15h4 M14 16l1 1 2-3',
    [
      ['today', '我的试卷', 'today list edit mapView showRef paper course teach', () => today()],
      ['papers', '导入试卷', 'shelf', () => shelf('paper')],
      ['questions', '导入试题', 'questionInput14', () => shelf('question')],
      ['points', '按知识点找题', 'indexKnowledge', () => indexKnowledge()],
      ['tonight', '进入讲题', 'tonight prep22', () => tonight()],
    ],
  ],
  [
    '错题复习',
    '错题',
    'M5 3h13a2 2 0 0 1 2 2v16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z M7 3v18 M11 8l5 5 M16 8l-5 5',
    [
      ['errors', '错题本', 'ledger', () => ledger()],
      ['atlas29', '知识地图', 'atlas29Page29', () => coach29.show('atlas29')],
      ['mem29', '记忆训练', 'mem29Page29', () => coach29.show('mem29')],
      ['analysis29', '学情报告', 'analysis29Page29', () => coach29.show('analysis29')],
      ['prep29', '备课与计划', 'prep29Page29', () => coach29.show('prep29')],
      ['collect', '收录错题', 'collectPage13', () => photoWrong()],
      ['plan', '复习计划', 'reviewPage13', () => review11()],
      ['records', '学习记录', 'log23', () => log23.show()],
      ['review', '学习复盘', 'reviewPage23', () => review23.show()],
      ['scores', '成绩管理', 'scoresPage23', () => report23.show()],
      ['exams47', '考试中心', 'examPage47', () => hub47.exams()],
      ['sprint47', '考前冲刺', 'sprintPage47', () => hub47.sprint()],
      ['weekly47', '家庭周报', 'weeklyPage47', () => hub47.weekly()],
    ],
  ],
  [
    '学科资料',
    '学科',
    'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    [
      ['subjects', '全部学科', 'subjectsPage cards11', () => subjectsPage()],
      ['studyNotes', '笔记与资料', 'studyNotesPage', () => window.studyNotes.open()],
      ['library34', '教材库', 'library34Page', () => coach29.library34.show('library34')],
      ['topics34', '考点动画', 'topics34Page', () => coach29.library34.show('topics34')],
      ['papers34', '试题讲解', 'papers34Page', () => coach29.library34.show('papers34')],
      ...subjects.map((s, i) => ['subject' + i, s, 'subjectDesk' + i, () => subjectPage14(i)]),
    ],
  ],
  [
    '应用中心',
    '应用',
    'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    [
      ['apps', '全部应用', 'appCenter', () => showAppCenter()],
      ['skills', '技能库', 'skillsPage25', () => skills25.show()],
      ['videos', '本机视频', 'movieShelf', () => videos11()],
      ['films', '数学动画', 'films', () => films()],
      ['own', '自备资料', 'ownPage13', () => own13()],
    ],
  ],
  [
    '系统设置',
    '设置',
    'M3 6h5m4 0h9M3 18h9m4 0h5 M3 12h11m4 0h3 M12 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M16 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    [
      ['settings', '账号与显示', 'prefs11', () => prefs11()],
      ['modelSettings', '模型与连接', 'modelSettings26', () => prefs11('modelSettings')],
      ['checkSettings', '环境自检', 'checkSettings26', () => prefs11('checkSettings')],
      ['lessonSettings', '讲题与复习', 'lessonSettings26', () => prefs11('lessonSettings')],
      ['calendar', '日历', 'tasksPage23', () => tasks23.render('月')],
      ['board', '任务看板', 'boardPage23', () => tasks23.render('看板')],
      ['wishes', '成长记录与心愿', 'wishPage23', () => reward23.show()],
      ['hardware', '硬件接入', 'hardwarePage23', () => hardware23()],
      ['agents', 'AI 连接', 'agentPage23', () => agent23.show()],
      ['memory', '学习记忆', 'memoPage23', () => memory23()],
      ['status', '功能清单', 'statusPage13', () => progress11()],
      ['updates', '更新日志', 'updatesPage', showUpdates],
    ],
  ],
]
// Classify routes once, before building the navigation, search and history indexes.
{
  const byKey=new Map(areas13.flatMap(area=>area[3].map(entry=>[entry[0],entry])))
  const take=keys=>keys.map(k=>byKey.get(k)).filter(Boolean)
  const planning=['calendar','board']
  const growth=['scores','exams47','sprint47','analysis29','records','weekly47','review','wishes']
  const relocated=new Set([...planning,...growth])
  for(const section of areas13)section[3]=section[3].filter(([k])=>!relocated.has(k))
  const home=areas13.find(section=>section[3][0][0]==='dashboard')
  home[3].splice(3,0,...take(planning))
  const apps=areas13.findIndex(section=>section[3][0][0]==='apps')
  areas13.splice(apps,0,['成绩与成长','成长','M4 3v17h17M8 16v-4m5 4V9m5 7V5M7 8l5-4 3 1 5-3',take(growth)])
}
const tools64=[
  {key:'practice73',title:'背诵与口语',desc:'拍照、上传文档或粘贴文字，分段练习',tags:'我的课文 背诵练习 添加材料 录入 拍照 上传 口语练习 记录',icon:'sound',color:'blue',open:()=>openPath13('practice73',true,true)},
  {key:'diary70',title:'我的一天',desc:'每天三分钟，口述日记',tags:'日记 口述日记 语音日记 我的一天 今天 写作',icon:'book',color:'teal',open:()=>openPath13('diary70',true,true)},
  {key:'video70',title:'口述写文案',desc:'把想法整理成分镜和口播',tags:'短视频 拍摄文案 写脚本 口播 分镜 文案',icon:'play',color:'violet',open:()=>openPath13('video70',true,true)},
 {key:'focus72',title:'薄弱点诊断',desc:'按知识点找出待复练原题',tags:'薄弱点 诊断 错题 复测',icon:'book',color:'teal',open:openFocus72},
  {key:'coach60',title:'启发辅导',desc:'从一道题开始，跟着提问理清思路',tags:'引导 提示 陪练 讲题',icon:'book',color:'teal',open:()=>window.openCoach60()},
  {key:'math7',title:'数学知识地图',desc:'七年级数学，按薄弱点练习',tags:'数学 七上 知识图谱',icon:'triangle',color:'violet',open:()=>window.familyMath7.open()}
]
function shortcuts65(term){
  if(!term)return []
  const parent=!student24.active()&&!guard29.visitor
  const items=[
    ['questions','上传作业','导入试题 · 贴文字、照片、PDF 或 Word',()=>openPath13('questions'),'交作业 上传题目 作业上传'],
    ['questions','手机拍照传回','导入试题 · 手机联动',()=>{openPath13('questions');const b=$('photo53');if(b)b.click();else hub47.phone()},'手机传图 手机拍题 扫码传图'],
    ['settings','切换孩子','家庭档案与切换',()=>paths13.has('family47')?openPath13('family47'):hub47.settings(),'切换学生 更换孩子 添加孩子 多孩子'],
    ['apps','WorkBuddy 智能专家','W 版 · 专家工作台',()=>openPath13('wb'),'专家 智能专家'],
    ['analysis29','家长报告','W 版 · WorkBuddy 家长报告',()=>openPath13('wb-report'),'家长周报']
  ]
  return items.filter(([key,title,desc,action,tags],i)=>{
    if(i>0&&!parent)return false
    if(i===1&&document.documentElement.dataset.container)return false
    if(i>=3&&!paths13.has(i===3?'wb':'wb-report'))return false
    return (title+' '+tags).toLowerCase().includes(term.toLowerCase())
  }).map(row=>row.slice(0,4)).concat(window.studyNotes?.suggest(term)||[])
}

function suggest64(term){
  const entries81=[
    ['own','挂载文件夹','自备资料 · 电脑或 U 盘',()=>openPath13('own'),'自备资源 导入文件 挂载资料夹'],
    ['practice73','陪练与复习','课文听读背 · 查看薄弱项',()=>window.familyPractice73.exercise81(),'选择段落 复习计划'],
    ['practice73','今日闯关','听读背和单词练习 · 错项再练',()=>window.familyPractice73.exercise81('levels'),'学习闯关 闯关练习'],
    ['practice73','单词陪练','磨耳朵 · 纠音 · 纸笔和在线听写',()=>window.familyPractice73.exercise81('words'),'磨耳朵 跟读纠音 听写']
  ]
  if(!student24.active()&&!guard29.visitor)entries81.push(['practice73','导入群作业','从微信消息生成待办和备课',()=>window.familyPractice73.exercise81('inbox'),'微信群作业 老师通知'])
  const picks=term?entries81.filter(r=>(r[1]+r[4]).includes(term)).map(r=>r.slice(0,4)):[]
  if(picks.length)return picks

  const shortcuts=shortcuts65(term)
  if(shortcuts.length)return shortcuts
  return [...tools64,{title:'学习资源中心',desc:'学科资料 · 教材、资源包与挂载',tags:'下载 安装 激活 更新',open:()=>window.openPacks50()}]
    .filter(t=>(t.title+' '+t.tags).includes(term)).map(t=>['apps',t.title,t.desc,t.open])
}
function addResource64(sub){
  const anchor=sub.querySelector('[data-page=papers34]')
  if(!anchor)return
  const link=document.createElement('button')
  link.id='openPacks50'
  link.type='button'
  link.textContent='学习资源中心'
  link.setAttribute('aria-haspopup','dialog')
  link.onclick=()=>window.openPacks50()
  anchor.after(link)
}
function more64(label,body){
  return '<details class="more64"><summary>'+label+'</summary><div>'+body+'</div></details>'
}
document.addEventListener('click',e=>{
  for(const menu of document.querySelectorAll('.more64[open]')){
    if(!menu.contains(e.target)||e.target.closest('button'))menu.open=false
  }
})
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||document.querySelector('dialog[open]'))return
  const menu=document.querySelector('.more64[open]')
  if(menu){e.preventDefault();menu.open=false;menu.querySelector('summary').focus()}
})
// The compact selector uses the same routes and permission checks as the tab row.
function compact64(){
  const sub=document.getElementById('sub11')
  if(!sub||sub.querySelector('[data-page=settings]'))return
  let select=sub.querySelector('#jump64')
  if(!select){
    const label=document.createElement('label')
    label.className='picker64'
    const name=document.createElement('span')
    name.textContent=areas13[group13][0]
    select=document.createElement('select')
    select.id='jump64'
    select.setAttribute('aria-label','切换'+name.textContent+'栏目')
    select.onchange=()=>{
      const k=select.value
      const dest=Array.from(sub.querySelectorAll('button')).find(b=>(b.dataset.page||b.id)===k)
      select.value=sub.querySelector('button.active')?.dataset.page||''
      if(dest&&!dest.hidden)dest.click()
    }
    label.append(name,select)
    sub.append(label)
  }
  const options=Array.from(sub.querySelectorAll('button[data-page],#openPacks50'))
    .filter(b=>!b.hidden&&!(b.dataset.page==='wb'&&student24.active()))
    .map(b=>[b.dataset.page||b.id,b.textContent+(b.dataset.n?' · '+b.dataset.n:'')])
  const key=JSON.stringify(options)
  if(select.dataset.items!==key){
    select.replaceChildren(...options.map(([value,title])=>new Option(title,value)))
    select.dataset.items=key
  }
  select.value=sub.querySelector('button.active')?.dataset.page||''
}

const groups43=[
 ['家庭与学习',['settings','lessonSettings','memory']],
 ['服务与设备',['modelSettings','agents','hardware','checkSettings']],
 ['关于系统',['status','updates']]
]
{
 const order=groups43.flatMap(([,keys])=>keys)
 const list=areas13.find(([, , ,items])=>items[0][0]==='settings')[3]
 list.sort(([a],[b])=>order.indexOf(a)-order.indexOf(b))
}
const material14 = buildMaterials()
const guide14 = [
  'guide',
  '补充讲练',
  'kb11',
  () => kbPage11(['数学', '英语', '语文'].includes(activeSubject) ? activeSubject : '数学'),
  '按科查看已导入的题目',
]
const ownGroup14 = new Map()

const paths13 = new Map(),
  pages13 = new Map(),
  scroll13 = new Map()
let group13 = -1,
  current13 = '',
  navReady13 = false,
  fromURL13 = false
for (let [g, area] of areas13.entries())
  for (let entry of area[3]) {
    paths13.set(entry[0], { g, entry })
    for (let page of entry[2].split(' ')) pages13.set(page, entry[0])
  }
paths13.set('remote72',{g:paths13.get('hardware').g,entry:['remote72','小米遥控器','remotePage72',()=>window.remote72.open()]})
pages13.set('remotePage72','remote72')
for(const card of tools64.filter(t=>['diary70','video70','practice73'].includes(t.key))){
 const page=card.key==='practice73'?'practicePage73':card.key==='diary70'?'diaryPage70':'videoPage70'
 paths13.set(card.key,{g:paths13.get('apps').g,entry:[card.key,card.title,page,()=>card.key==='practice73'?window.familyPractice73.open():window.diary70.open(card.key==='video70')]})
 pages13.set(page,card.key)
}
for (let [s, items] of Object.entries(material14))
  for (let entry of items) {
    const key = entry[0]
    ownGroup14.set(key, 'subject' + subjects.indexOf(s))
    paths13.set(key, { g: paths13.get('subjects').g, entry })
    for (let page of entry[2].split(' ')) pages13.set(page, key)
  }
paths13.set('guide', { g: paths13.get('subjects').g, entry: guide14 })
pages13.set('kb11', 'guide')
function openPath13(key, push = true, fromApps = false) {
  if(push&&navReady13&&!fromURL13&&!window.familyDraft73.allow())return false

  if (
    student24.active() &&
    ['settings', 'modelSettings', 'checkSettings', 'lessonSettings', 'ima', 'hardware', 'memory', 'ai'].includes(key)
  ) {
    student24.exit()
    return
  }
  const target = paths13.get(key)
  if (!target) return
  if (el11('find13').open) el11('find13').close()
  if (ownGroup14.has(key)) activeSubject = subjects[+ownGroup14.get(key).slice(7)]
  if (push && key === 'today' && view === 'today') deskFilter14 = {}
  if (push && location.hash !== '#' + key) history.pushState(fromApps ? { learningApp: key } : null, '', '#' + key)
  fromURL13 = true
  try {
    return target.entry[3]()
  } finally {
    fromURL13 = false
  }
}
function nav11(name) {
  if (name === 'shelf')
    name = mode14 === 'wrong' ? 'collectPage13' : mode14 === 'question' ? 'questionInput14' : 'shelf'
  if ((name === 'cards11' || (name === 'showRef' && $('chapterRef27'))) && subjects.includes(activeSubject))
    name = 'subjectDesk' + subjects.indexOf(activeSubject)
  const key = name === 'tonight' ? context14 : pages13.get(name) || 'today',
    g = (['diary70','video70','practice73'].includes(key)||learning20.isApp(key)) ? paths13.get('apps').g : paths13.get(key).g,
    main = el11('nav'),
    sub = el11('sub11')
  if (!main.children.length) {
    main.innerHTML = areas13
      .map(
        ([title, short, d, entries]) =>
          `<button type=button aria-label="${title}" onclick="openPath13('${entries[0][0]}')"><svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${d}"/></svg><span>${title}</span><small>${short}</small></button>`,
      )
      .join('')
  }
  function mark(b, on) {
    b.classList.toggle('active', on)
    if (on) b.setAttribute('aria-current', 'page')
    else b.removeAttribute('aria-current')
  }
  if (group13 !== g) {
    if (group13 >= 0) scroll13.set(group13, sub.scrollLeft)
    Array.from(main.children).forEach((b, i) => mark(b, i === g))
    sub.innerHTML = areas13[g][3]
      .map(([k, t]) => `<button type=button data-page="${k}" onclick="openPath13('${k}')">${t}</button>`)
      .join('')
    addResource64(sub)
    sub.scrollLeft = scroll13.get(g) || 0
    group13 = g
  }
  const activeKey = key==='remote72'?'hardware':
    key === 'guide'
      ? 'subject' + Math.max(0, subjects.indexOf(activeSubject))
      : key === 'ima' || (['diary70','video70','practice73'].includes(key)||learning20.isApp(key))
        ? 'apps'
        : ownGroup14.get(key) || key
  if (key !== current13 || sub.querySelector('.active')?.dataset.page !== activeKey) {
    Array.from(sub.children).forEach((b) => mark(b, b.dataset.page === activeKey))
    let btn = sub.querySelector('.active')
    if (btn) {
      const r = btn.getBoundingClientRect(),
        bounds = sub.getBoundingClientRect()
      if (r.left < bounds.left) sub.scrollLeft += r.left - bounds.left - 6
      else if (r.right > bounds.right) sub.scrollLeft += r.right - bounds.right + 6
    }
    if (navReady13 && !fromURL13 && name !== 'list' && location.hash !== '#' + key)
      history.pushState(null, '', '#' + key)
    current13 = key
  }
  document.title = '家有同桌 · ' + paths13.get(key).entry[1]
  portal25.recent(key)
}
// Keep the selected label visible when a tablet rotates or the viewport shrinks.
new ResizeObserver(() => {
  const sub = el11('sub11'),
    active = sub.querySelector('[aria-current=page]')
  if (!active || !sub.clientWidth) return
  const b = active.getBoundingClientRect(),
    a = sub.getBoundingClientRect()
  if (sub.querySelector('[data-page=settings]') && matchMedia('(min-width:961px)').matches) {
    if (b.top < a.top || b.bottom > a.bottom) sub.scrollTop += b.top - a.top - 12
    return
  }
  if (b.left < a.left) sub.scrollLeft += b.left - a.left - 5
  else if (b.right > a.right) sub.scrollLeft += b.right - a.right + 5
}).observe(el11('sub11'))

function stampFallback23(o, x) {
  if (x && navReady13 && !fromURL13 && !agent23.preview)
    log23.record('x' + o.id + '_' + x.n, { n: x.n, ref: '第 ' + x.n + ' 题', title: names(x) }, o, subjectOf(o))
}
function paperTools23(items, p, key, ink, redraw) {
  const host = $('paper'),
    box = host.parentElement,
    bar = document.createElement('div')
  bar.className = 'row slim'
  bar.id = 'paperTools23'
  $('pens').after(bar)
  const data = hist(),
    saved = data['bounds23_' + p] || {},
    undo = [],
    redo = []
  let selected = null,
    edit = false,
    drag = null
  const spots = Array.from(host.querySelectorAll('.spot')),
    orig = spots.map((b) => [
      parseFloat(b.style.left || '0') / 100,
      parseFloat(b.style.top) / 100,
      parseFloat(b.style.width || '100') / 100,
      parseFloat(b.style.height) / 100,
    ])
  let coords = items.map((x, i) => saved[x.n] || orig[i])
  const copy = () => coords.map((a) => a.slice())
  const commit = () => {
    data['bounds23_' + p] = Object.fromEntries(items.map((x, i) => [x.n, coords[i]]))
    save()
  }
  bar.innerHTML = `${key ? '' : `<button id="toc23">题号目录</button><button id="adjust23">调整位置</button><button id="align23">对齐</button><button id="resetBox23">恢复原框</button><button id="prevBox23">撤销调整</button><button id="nextBox23">重做调整</button><small id="overlap23"></small>`}<button id="fitPage23">适应宽度</button><button id="clearInk23">清空本页标注</button>`
  $('fitPage23').onclick = () => {
    resizeSheet(1 - zoomScale)
    box.scrollLeft = 0
  }
  $('clearInk23').onclick = () => {
    if (ink.length && confirm('清空本页的手写标注？题目和学习记录会保留。')) {
      redoStack = ink.splice(0).reverse()
      save()
      redraw()
    }
  }
  box.onwheel = (e) => {
    if (e.ctrlKey) {
      e.preventDefault()
      resizeSheet(e.deltaY < 0 ? 0.1 : -0.1)
    }
  }
  if (key) return
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v))
  function paint() {
    let overlap = false
    spots.forEach((b, i) => {
      let [x, y, w, h] = coords[i]
      Object.assign(b.style, {
        left: x * 100 + '%',
        top: y * 100 + '%',
        width: w * 100 + '%',
        height: h * 100 + '%',
      })
      b.classList.toggle('selected23', edit && i === selected)
      if (
        coords.some(
          ([l, t, width, height], j) =>
            j < i &&
            Math.min(x + w, l + width) - Math.max(x, l) > 0.008 &&
            Math.min(y + h, t + height) - Math.max(y, t) > 0.004,
        )
      )
        overlap = true
    })
    $('overlap23').textContent = overlap ? '题框有重叠，可用题号目录选题。' : ''
    $('prevBox23').disabled = !undo.length
    $('nextBox23').disabled = !redo.length
  }
  function toggle(v) {
    edit = v
    host.classList.toggle('edit23', edit)
    $('adjust23').classList.toggle('green', edit)
    $('adjust23').textContent = edit ? '完成调整' : '调整位置'
    if (edit) {
      selectPen('选题')
      $('instr').textContent = '拖动题框移动，拖右下角改变大小。松手自动保存。按「完成调整」返回选题。'
    } else if (pen === '选题') selectPen('选题')
    paint()
  }
  $('adjust23').onclick = () => toggle(!edit)
  $('pens').addEventListener('click', () => {
    if (edit) toggle(false)
  })
  $('toc23').onclick = () => {
    const d = document.createElement('dialog')
    d.className = 'box23'
    document.body.append(d)
    d.innerHTML = '<div class="row"><h2>题号目录</h2><button class="push">关闭</button></div>'
    d.querySelector('button').onclick = () => d.close()
    d.onclose = () => d.remove()
    book.items.forEach((x) => {
      const b = document.createElement('button')
      b.textContent = '第 ' + x.n + ' 题 · 第 ' + x.p + ' 页'
      b.onclick = () => {
        d.close()
        if (p !== x.p) paper(x.p)
        const s = Array.from($('paper').querySelectorAll('.spot')).find((v) => v.title === '讲第 ' + x.n + ' 题')
        if (s) {
          s.focus()
          s.scrollIntoView({ block: 'center' })
        }
      }
      d.append(b)
    })
    d.showModal()
  }
  const change = (fn) => {
    undo.push(copy())
    redo.length = 0
    fn()
    paint()
    commit()
  }
  $('prevBox23').onclick = () => {
    if (undo.length) {
      redo.push(copy())
      coords = undo.pop()
      paint()
      commit()
    }
  }
  $('nextBox23').onclick = () => {
    if (redo.length) {
      undo.push(copy())
      coords = redo.pop()
      paint()
      commit()
    }
  }
  $('resetBox23').onclick = () => {
    if (confirm('恢复本页识别时的题框？')) change(() => (coords = orig.map((a) => a.slice())))
  }
  $('align23').onclick = () =>
    change(() => {
      const groups = new Map()
      for (const [i, x] of items.entries()) {
        const col = x.col ?? 'default'
        if (!groups.has(col)) groups.set(col, [])
        groups.get(col).push(i)
      }
      for (const group of groups.values()) {
        group.sort((a, b) => coords[a][1] - coords[b][1])
        const [left, , width] = coords[group.includes(selected) ? selected : group[0]]
        group.forEach((i, j) => {
          const cur = coords[i],
            next = coords[group[j + 1]]
          cur[0] = left
          cur[2] = width
          if (next && next[1] > cur[1] + 0.006) cur[3] = Math.min(cur[3], next[1] - cur[1])
        })
      }
    })
  spots.forEach((b, i) => {
    const grip = document.createElement('i')
    b.append(grip)
    b.addEventListener(
      'click',
      (e) => {
        if (edit) {
          e.preventDefault()
          e.stopImmediatePropagation()
          selected = i
          paint()
        }
      },
      true,
    )
    b.onpointerdown = (e) => {
      if (!edit) return
      selected = i
      paint()
      b.setPointerCapture(e.pointerId)
      drag = { i, x: e.clientX, y: e.clientY, old: copy(), stretch: e.target === grip }
      e.preventDefault()
    }
    b.onpointermove = (e) => {
      if (!edit || drag?.i !== i) return
      const [l, t, w, h] = drag.old[i],
        dx = (e.clientX - drag.x) / host.offsetWidth,
        dy = (e.clientY - drag.y) / host.offsetHeight
      coords[i] = drag.stretch
        ? [l, t, clamp(w + dx, 0.04, 1 - l), clamp(h + dy, 0.009, 1 - t)]
        : [clamp(l + dx, 0, 1 - w), clamp(t + dy, 0, 1 - h), w, h]
      paint()
    }
    b.onpointerup = () => {
      if (drag?.i !== i) return
      undo.push(drag.old)
      redo.length = 0
      drag = null
      paint()
      commit()
    }
    b.onpointercancel = () => {
      if (drag) {
        coords = drag.old
        drag = null
        paint()
      }
    }
  })
  paint()
}

// One durable progress key per local calendar day and question. Existing paper events
// still provide the authoritative grade history, not inferred check-ins.
ids11.visits23 = 'dcb2e44396e77c14463553ac562cbbdd1d673272180817ddd8d260fafb0cb3ce'
ids11.motion23 = '7a2ea48b08c449fa8951be6a20ab195a407aa93f1358896431c5abcbe3472856'
const interruptsStreak = kind => ['retry', 'hint', 'mistake', 'unclear', 'removed'].includes(kind)
const log23 = (() => {
  const grade = {
    ok: '独立答对',
    hint: '提示后答对',
    retry: '再讲一次',
    mistake: '收进错题本',
    done: '已讲',
    seen: '已打开',
    practiced:'已练习',
  }
  const day = (ms) => {
    const d = new Date(ms)
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  }
  const clock = (ms) => new Date(ms).toTimeString().slice(0, 5)
  const today = () => day(Date.now())
  function streak() {
    const days = new Set(Object.keys(get11('visits23')).map((x) => x.slice(0, 10)))
    const d = new Date()
    d.setHours(12, 0, 0, 0)
    if (!days.has(day(d))) d.setDate(d.getDate() - 1)
    let n = 0
    while (days.has(day(d))) {
      n++
      d.setDate(d.getDate() - 1)
    }
    return { days, n }
  }
  function home() {
    const { days, n } = streak()
    return `<button class="check23" onclick="log23.today()"><b>${days.has(today()) ? '✓ 今日已打卡' : '开始讲题后自动打卡'}</b><span>${n ? '连续 ' + n + ' 天　' : ''}学习记录 · ${reward23.account().balance} 星 ›</span></button>${days.size ? '<button onclick="badge23.open()">成长徽章 · ' + badge23.stats().data.filter((b) => b.at).length + ' ›</button>' : ''}`
  }
  function praise(key, v) {
    if (v === 'hint') return '借一点提示，你就做到了！'
    if (v === 'retry') return '愿意再试，很好。先找第一步。'
    const x = get11('visits23')[today() + ':' + key]
    if (x?.corrected) return '刚才卡住的题，你自己做出来了！'
    const count = Object.entries(get11('visits23')).filter(([k, r]) => k.startsWith(today()) && r.earned).length
    return count > 1 ? '今天已独立答对 ' + count + ' 题！' : '这道题你自己做对了！'
  }
  function record(k, a, o, subject, kind = 'seen') {
    const now = Date.now(),
      mode = student24.mode(),
      visits = get11('visits23'),
      prefix = day(now) + ':'
    // The same paper question can be opened via a topic shortcut or the full worksheet.
    const field =
      visits[prefix + k] || !o?.id
        ? prefix + k
        : Object.keys(visits).find(
            (id) => id.startsWith(prefix) && visits[id]?.book === o.id && visits[id].n === a.n,
          ) || prefix + k
    const old = visits[field]
    const row = old || {
      k,
      book: o?.id,
      n: a.n,
      subject,
      source: o?.name || '专题讲题',
      name: a.title,
      ref: a.ref,
      first: now,
      firstMode: mode,
    }
    const first = !old && !streak().days.has(today())
    const retryAt = old?.retryAt || (interruptsStreak(kind) ? now : 0)
    const corrected = old?.corrected || (retryAt && kind === 'ok' ? now : 0)
    put11('visits23', field, {
      ...row,
      mode,
      retryAt,
      corrected,
      noCheck29: old ? !!old.noCheck29 : true,
      noRight29: !old?.earned || !!old.noRight29,
      time: now,
      earnedMode: old?.earned ? old.earnedMode || 'parent' : kind === 'ok' ? mode : null,
      earned: old?.earned || (kind === 'ok' ? now : 0),
      kind: kind === 'seen' ? old?.kind || kind : kind,
    })
    badge23.notify()
    const badge = $('stamp23')
    if (badge) badge.textContent = '✓ 今日已记录'
    if (first && $('nmsg') && !$('nmsg').textContent) $('nmsg').textContent = '今天开始啦，先讲清一道题。'
  }
  let filter = '',
    chosen = '',
    listing = []
  function rows(source=events) {
    const table = new Map(),
      seen = new Set()
    const id = (r) => (r.book ? r.book + '_' + r.n : r.k)
    for (const v of Object.values(get11('visits23'))) {
      if (!v?.time) continue
      const r = {
        ...v,
        source: all.find((z) => z.id === v.book)?.name || v.source,
        date: day(v.time),
        stamp: true,
      }
      table.set(r.date + ':' + id(r), r)
      seen.add(id(r))
    }
    const byId = new Map(all.map((o) => [o.id, o]))
    for (const [book, n, kind, at] of source) {
      const o = byId.get(book),
        x = o?.items.find((x) => x.n === n)
      if (!x || !grade[kind] || !Number.isFinite(at)) continue
      const date = day(at),
        field = date + ':' + book + '_' + n,
        old = table.get(field)
      seen.add(book + '_' + n)
      if (kind === 'retell' || (old && (old.graded || (old.stamp && old.time >= at && old.kind !== 'seen')))) continue
      const row = old || {
        book,
        n,
        subject: subjectOf(o),
        source: o.name,
        name: x.ai?.知识点 || names(x),
        ref: '第 ' + n + ' 题',
        date,
      }
      table.set(field, { ...row, time: Math.max(at, row.time || 0), kind, graded: true })
    }
    for (const o of all)
      for (const x of o.items) {
        const st = remember[o.id]?.[x.n],
          k = o.id + '_' + x.n
        if (!st || seen.has(k) || !(st.done || st.wrong || st.test)) continue
        table.set('old:' + k, {
          book: o.id,
          n: x.n,
          subject: subjectOf(o),
          source: o.name,
          name: x.ai?.知识点 || names(x),
          ref: '第 ' + x.n + ' 题',
          kind: st.test || (st.wrong ? 'mistake' : 'done'),
          date: '日期不详',
          time: 0,
        })
      }
    return Array.from(table.values()).concat(window.familyPractice73?.logRows()||[]).sort((a, b) => b.time - a.time)
  }
  function csv(list) {
    const cells = (x) =>
      '"' +
      String(x ?? '')
        .replace(/^\s*[=@+\-]/, (m) => "'" + m)
        .replaceAll('"', '""') +
      '"'
    const data = [
      ['日期', '时间', '当天打卡', '学科', '试卷', '题号', '知识点', '最近结果', '最近学习模式', '首次独立答对模式'],
      ...list.map((r) => [
        r.date,
        r.time ? clock(r.time) : '',
        r.stamp ? '是' : '历史练习',
        r.subject,
        r.source,
        r.ref,
        r.name,
        grade[r.kind],
        r.stamp ? student24.title(r.mode) : '',
        r.earned ? student24.title(r.earnedMode) : '',
      ]),
    ]
    const a = document.createElement('a')
    a.href = URL.createObjectURL(
      new Blob(['\ufeff' + data.map((line) => line.map(cells).join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      }),
    )
    a.download = '家有同桌-学习记录-' + today() + '.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 3000)
  }
  function show() {
    const list = rows(),
      { days, n } = streak(),
      d = today()
    const dates = [...new Set([d, ...list.map((x) => x.date)])]
    if (!dates.includes(chosen)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(chosen)) dates.push(chosen)
      else chosen = d
    }

    ui11(
      'log23',
      `<div class="tools11"><h1>学习记录</h1><button onclick="openPath13('tonight')" class="green">进入讲题</button>
     <button onclick="coach29.watch36.history()">观看记录</button><button id="downloadLog23" ${list.length ? '' : 'disabled'}>导出全部记录</button></div>
     <section class="book23"><div class="days23"><div><b>${days.has(d) ? '今日已打卡' : '今日待打卡'}</b>
     <p>连续 ${n} 天　·　累计打卡 ${days.size} 天</p></div>
     <div class="row"><button onclick="openPath13('wishes')">可用证据星 ${reward23.account().balance} · 兑换心愿</button><button onclick="badge23.open()">成长徽章</button><button onclick="openPath13('review')">学习复盘</button></div></div>
     <div id="calendar23"></div>
     <p class="note23">打开一道题开始讲解，当天自动打卡一次。同题只列一次，以当天最后一次记录为准。早期练习单独保留，不补算打卡。</p>
     <div class="filters23"><label>日期 <select id="date23">${dates.map((v) => `<option ${v === chosen ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
     <label>学科 <select id="subject23"><option value="">全部学科</option>${[...new Set(list.map((x) => x.subject))]
       .filter(Boolean)
       .map((s) => `<option ${s === filter ? 'selected' : ''}>${H(s)}</option>`)
       .join('')}</select></label></div>
     <div id="history23"></div></section>`,
    )
    $('downloadLog23').onclick = () => csv(list)
    const select = (v) => {
      chosen = v
      if (!dates.includes(v)) $('date23').add(new Option(v, v))
      $('date23').value = v
      render()
    }
    $('date23').onchange = () => select($('date23').value)
    $('subject23').onchange = render
    function render() {
      filter = $('subject23').value
      reward23.calendar(list, chosen, select)
      listing = list.filter((r) => r.date === chosen && (!filter || filter === r.subject))
      const correct = listing.filter((x) => x.kind === 'ok').length,
        retry = listing.filter((x) => ['hint', 'retry', 'mistake'].includes(x.kind)).length
      $('history23').innerHTML =
        design35.compact(
          [
            ['独立答对', correct],
            ['需复讲', retry],
            ['其他记录', listing.length - correct - retry],
          ],
          '本日学习结果',
          ' 题',
          '当天没有学习记录。',
        ) +
        `<h2>共 ${listing.length} 题　·　独立答对 ${correct} 题　·　需复讲 ${retry} 题</h2>` +
        (listing.length
          ? listing
              .map(
                (r, i) =>
                  `<button class="entry23" data-row="${i}"><small>${r.time ? clock(r.time) : '—'}　${H(r.subject)}</small><span><b>${H(r.ref)}　${H(r.name)}</b><small>${H(r.source)}${r.stamp ? ' · ' + student24.title(r.mode) : ''}</small></span><em class="r-${r.kind}">${grade[r.kind] || '已打开'} ›</em></button>`,
              )
              .join('')
          : `<p class="note23">${filter ? '这一天没有该学科的记录。' : '这一天还没有讲题记录。'}${chosen === d ? '从试卷选一道题开始吧。' : ''}</p>${list.length && list[0].date !== chosen ? '<button id="lastDay23">查看最近一次学习</button>' : ''}`)
      if ($('lastDay23'))
        $('lastDay23').onclick = () => {
          chosen = list[0].date
          filter = ''
          show()
        }
      $('history23')
        .querySelectorAll('[data-row]')
        .forEach((b) => (b.onclick = () => revisit(listing[+b.dataset.row])))
    }
    render()
  }
  function revisit(r, source = 'records') {
    if(r.practice73)return window.familyPractice73.visit(r.practice73)
    const o = all.find((z) => z.id === r.book)
    if (r.book && !o) return tip('这份试卷已不在当前题库。')
    if (!o && !evening.pack[r.k]) return tip('这个专题暂时无法打开。')
    const old = context14
    if (o) {
      book = o
      activeSubject = subjectOf(o)
    }
    if (o && !o.built && !o.items.find((x) => x.n === r.n)?.ai) return choose(all.indexOf(o))
    history.pushState({ log23: true }, '', '#' + source + '/lesson')
    context14 = source
    if (o) {
      if (!evening.enter(o, r.n)) {
        context14 = old
        choose(all.indexOf(o))
      }
    } else evening.pick(r.k)
  }
  return {
    home,
    record,
    rows,
    show,
    praise,
    revisit,
    hasGrade(k, v) {
      return get11('visits23')[today() + ':' + k]?.kind === v
    },
    at(date) {
      chosen = date
      filter = ''
      openPath13('records')
    },
    today() {
      chosen = today()
      filter = ''
      openPath13('records')
    },
  }
})()

ids11.wish23 = 'fc76e220b5d8f3db7cb89ac9f3ccf07b4acfe897b10521a2e1d7991ef6d35e07'
const reward23 = (() => {
  const fmt = (d) =>
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  const today = () => fmt(new Date())
  function legacy29(visits = get11('visits23'), wishes = get11('wish23')) {
    const first = new Map(),
      entries = []
    const credit = (t, text, base, kind, mode) =>
      entries.push([
        t,
        text + ' · ' + student24.title(mode) + (mode === 'student' ? ' ×1.5' : ''),
        base * student24.rate(mode),
        kind,
        mode || 'parent',
      ])
    for (const [k, v] of Object.entries(visits)) {
      const day = k.slice(0, 10)
      if (!v?.first) continue
      if (!v.noCheck29 && (!first.has(day) || first.get(day).first > v.first)) first.set(day, v)
      if (v.earned && !v.noRight29)
        credit(v.earned, v.subject + ' · ' + v.ref + ' ' + v.name + ' 独立答对', 2, 'right', v.earnedMode)
    }
    for (const v of first.values()) credit(v.first, '每日首次打卡', 1, 'checkin', v.firstMode)
    for (const x of Object.values(wishes)) if (x?.spent) entries.push([x.spent, '兑换 · ' + x.title, -x.cost, 'spent'])
    entries.sort((a, b) => b[0] - a[0])
    return { balance: entries.reduce((a, r) => a + r[2], 0), entries }
  }

  // Replaying the event ledger makes retries idempotent. Legacy receipts never run through the new rules.
  function earned29(store = get11('coach29'), onGrant) {
    const log = Object.entries(store)
      .filter(([k, e]) => k.startsWith('ev:') && e)
      .map(([, e]) => e)
      .sort((a, b) => a.ts - b.ts || a.seq - b.seq)
    const progress = new Map(),
      daily = new Map(),
      awards = [],
      proof = [],
      badges = {}
    const grant = (name, e) => {
      badges[name] ??= e.ts
      onGrant?.(name, e)
    }
    for (const e of log) {
      const date = fmt(new Date(e.ts))
      if (!progress.has(e.id)) progress.set(e.id, {})
      const rec = progress.get(e.id)
      if (!daily.has(date)) daily.set(date, { sum: 0, groups: new Map() })
      const d = daily.get(date)
      if (!d.groups.has(e.id)) d.groups.set(e.id, {})
      const group = d.groups.get(e.id)
      const before = rec.last
      rec.last = date
      if (!e.grade) continue
      const row = { e, date, stars: 0, reason: '' }
      proof.push(row)
      if (e.grade !== 'ok' || e.help || e.level29 > 0 || !e.answer?.trim()) {
        rec.blocked = true
        rec.mastered = false
        rec.tell = null
        row.reason = '需要帮助，保留作答，先回看再独立试一次'
        continue
      }
      if (e.type === 'tell') {
        rec.tell = e
        row.reason = '已独立复述，继续完成检测'
        grant('tell', e)
        continue
      }
      let base = 0
      if (e.type === 'test' && rec.tell?.uid === e.uid && rec.tell.seq < e.seq) {
        rec.mastered = true
        rec.test = e
        grant('solve', e)
        if (rec.blocked) grant('fix', e)
        if (!group.base) {
          base = 2
          row.reason = '先复述，再独立通过检测'
        }
      } else if (e.type === 'review') {
        if (before && before < date) {
          grant('recall', e)
          if (rec.blocked) grant('fix', e)
          if (rec.test && Date.parse(date) - Date.parse(fmt(new Date(rec.test.ts))) >= 604800000 && rec.mastered)
            grant('week', e)
          if (!group.base) {
            base = 1
            row.reason = '隔天独立回忆'
          }
        } else row.reason = before ? '今天已练过，隔天再回忆' : '先学一次，再隔天回忆'
      } else if (e.type === 'transfer' && rec.mastered && rec.test?.q.trim() !== e.q.trim()) {
        grant('transfer', e)
        if (!group.bonus) {
          base = 1
          row.reason = '掌握后独立通过变式'
        }
      }
      if (!base) {
        row.reason ||= group.base || group.bonus ? '今天这项已经结算' : '还需要先独立复述并通过检测'
        continue
      }
      rec.blocked = false
      if (e.type === 'transfer') group.bonus = true
      else group.base = true
      const raw = base * student24.rate(e.mode)
      row.stars = Math.min(raw, Math.max(0, 12 - d.sum))
      d.sum += row.stars
      if (raw > row.stars) row.reason += ' · 今日已达 12 星上限'
      if (row.stars)
        awards.push([
          e.ts,
          e.subject + ' · ' + e.title + ' · ' + row.reason + (e.mode === 'student' ? '（学生 ×1.5）' : ''),
          row.stars,
          'proof',
          e.mode,
          e.uid,
        ])
    }
    return { awards, proof, badges }
  }
  function account(visits = get11('visits23'), wishes = get11('wish23'), store = get11('coach29')) {
    const { entries } = legacy29(visits, wishes)
    const growth = earned29(store)
    entries.push(...growth.awards)
    entries.sort((a, b) => b[0] - a[0])
    const frozen = Object.values(wishes).reduce((n, v) => n + (v?.state29 === 'pending' && !v.spent ? v.cost : 0), 0)
    return { balance: entries.reduce((a, r) => a + r[2], 0) - frozen, frozen, entries, ...growth }
  }

  function calendar(rows, chosen, select) {
    const d = new Date((chosen === '日期不详' ? today() : chosen) + 'T12:00:00'),
      dates = new Map()
    for (const r of rows) dates.set(r.date, (dates.get(r.date) || 0) + 1)
    const box = $('calendar23')
    function render() {
      const day = new Date(d),
        month = range === '月',
        week = range === '周'
      if (month) day.setDate(1)
      const first = day.getDay(),
        count = month ? new Date(day.getFullYear(), day.getMonth() + 1, 0).getDate() : week ? 7 : 1
      if (week) day.setDate(day.getDate() - first)
      const cells = []
      for (let i = 0; i < count; i++) {
        const key = fmt(day)
        cells.push(
          `<button data-cal="${key}" class="${key === today() ? 'now23' : ''}" aria-pressed="${key === chosen}" ${key > today() ? 'disabled' : ''}><b>${month ? day.getDate() : key.slice(5).replace('-', '/')}</b><small>${dates.has(key) ? dates.get(key) + ' 题' : '—'}</small></button>`,
        )
        day.setDate(day.getDate() + 1)
      }
      box.innerHTML = `<div class="row"><button id="resetDay23">今天</button><button id="earlier23" aria-label="上一${range}">‹</button><b>${d.getFullYear()} 年 ${d.getMonth() + 1} 月</b><button id="later23" aria-label="下一${range}">›</button><div class="push">${['日', '周', '月'].map((t) => `<button class="${t === range ? 'green' : ''}" data-period="${t}">${t}</button>`).join('')}</div></div>
     <div class="cal23 ${month || week ? '' : 'one23'}">${month || week ? Array.from('日一二三四五六', (x) => '<small>周' + x + '</small>').join('') : ''}${month ? '<i></i>'.repeat(first) : ''}${cells.join('')}</div>`
      box.querySelectorAll('[data-period]').forEach(
        (b) =>
          (b.onclick = () => {
            range = b.dataset.period
            render()
          }),
      )
      box.querySelectorAll('[data-cal]').forEach((b) => (b.onclick = () => select(b.dataset.cal)))
      $('resetDay23').onclick = () => select(today())
      const step = (i) => {
        const dt = new Date(d)
        if (month) {
          dt.setDate(1)
          dt.setMonth(dt.getMonth() + i)
        } else dt.setDate(dt.getDate() + i * count)
        return fmt(dt)
      }
      $('earlier23').onclick = () => select(step(-1))
      $('later23').disabled = step(1) > today() && (!week || fmt(day) > today())
      $('later23').onclick = () => select(step(1) > today() ? today() : step(1))
    }
    render()
  }
  let range = '周',
    busy = false

  const statusOf = (w) => w.state29 || (w.spent ? 'legacy' : 'ready')
  const stateTitle = {
    legacy: '已兑换 · 旧记录',
    ready: '可申请',
    pending: '待家长确认',
    approved: '等孩子确认收到',
    done: '已收到',
    withdraw: '已撤回',
    reject: '家长未同意',
  }
  const transitions = {
    request: [['ready', 'reject', 'withdraw'], 'pending', '申请兑换'],
    withdraw: [['pending'], 'withdraw', '撤回申请'],
    reject: [['pending'], 'reject', '暂不同意'],
    approve: [['pending'], 'approved', '家长同意并扣星'],
    receive: [['approved'], 'done', '孩子确认收到'],
  }
  function allowed(action) {
    const isStudent = student24.active()
    if (['approve', 'reject'].includes(action)) return !isStudent
    if (action === 'receive' || action === 'withdraw' || action === 'request')
      return isStudent || !get11('student24').profile
    return action === 'add'
  }
  async function change(k, action, item) {
    if (busy || !allowed(action)) return
    busy = true
    const fail = (text) => {
      const node = $('wishNote29')
      if (node) node.textContent = text
      else tip(text)
    }
    fail('正在核对余额与申请状态…')
    const run = async () => {
      await writes
      const db = (await api('state')).progress,
        ws = db[ids11.wish23] || {},
        v = db[ids11.visits23] || {},
        store = db[ids11.coach29] || {}
      if (!allowed(action) || view !== 'wishPage23') return
      const now = Date.now(),
        role = student24.mode()
      // Browser locks cover one origin. Reserve the next slot and compare all open claims across both apps.
      let slot85=Object.keys(ws).length
      while(Object.hasOwn(ws,'wish85-'+slot85))slot85++
      const next85='wish85-'+slot85
      if(action==='add')k=next85
      if(action!=='add'){
        const seen=get11('wish23')[k],actual=ws[k]
        if(!seen||!actual||statusOf(seen)!==statusOf(actual)||seen.title!==actual.title||seen.cost!==actual.cost||
          seen.audit29?.length!==actual.audit29?.length||seen.audit29?.at(-1)?.time!==actual.audit29?.at(-1)?.time)
          throw Error('申请已变动。请点「更新心愿」核对后再操作。')
      }
      const before85=Object.fromEntries(Object.entries(ws).filter(([key,w])=>key===k||w&&!w.spent))
      before85[next85]=null
      let current = ws[k],
        event = '添加心愿'
      if (action === 'add') {
        if (
          !item.title ||
          item.title.length > 40 ||
          !Number.isSafeInteger(item.cost) ||
          item.cost < 1 ||
          item.cost > 10000
        )
          throw Error('请填心愿名称和 1 到 10000 之间的整数。')
        if (Object.values(ws).some((x) => x && !x.spent && x.title === item.title))
          throw Error('已存在这个心愿，可以直接申请。')
        item = { ...item, state29: 'ready' }
      } else {
        const [from, to, label] = transitions[action]
        if (!current || !from.includes(statusOf(current)) || (current.spent && action !== 'receive'))
          throw Error('这条申请已经处理，请刷新查看。')
        const { balance } = account(v, ws, store)
        if ((action === 'request' && balance < current.cost) || (action === 'approve' && balance < 0))
          throw Error('可用星星不足，先到今日学习完成一次检测。')
        item = { ...current, state29: to }
        event = label
        if (action === 'approve') item.spent = now
        if (action === 'receive') item.received29 = now
      }
      item.audit29 = [
        ...(current?.audit29 || []),
        {
          time: now,
          event,
          role:
            role === 'student'
              ? '学生'
              : ['request', 'withdraw', 'receive'].includes(action)
                ? '孩子 · 共用设备'
                : '家长',
        },
      ]
      try{
        const result=await api('progress',{[ids11.wish23]:{[k]:item},expected73:{key:ids11.wish23,items:before85}})
        if(!result)throw Error('未收到保存确认，请重新打开成长记录。')
      }catch(err){
        if(err.status!==409)throw err
        throw Error('另一窗口已更新。请点「更新心愿」核对余额和状态。')
      }
      remember[ids11.wish23] = { ...ws, [k]: item }
      prev[ids11.wish23] = structuredClone(remember[ids11.wish23])
      if (view === 'wishPage23') {
        show()
        fail(event + ' · ' + item.title + '，' + stateTitle[item.state29])
      }
    }
    try {
      if (!navigator.locks) throw Error('请使用本机 Edge 或 Chrome。')
      await navigator.locks.request('tutor-wish-23', run)
    } catch (e) {
      fail('未能保存，请核对后重试。' + e.message)
    } finally {
      busy = false
    }
  }
  function show() {
    const { balance, frozen, entries, proof } = account(),
      wishes = get11('wish23')
    const received = entries.filter((x) => x[2] > 0).reduce((n, x) => n + x[2], 0)
    const earned = entries
      .filter((x) => x[3] === 'proof' && fmt(new Date(x[0])) === today())
      .reduce((n, x) => n + x[2], 0)
    const when = (t) => H(new Date(t).toLocaleString('zh-CN'))
    const wish = (k, v) => {
      const state = statusOf(v)
      const actions = Object.entries(transitions).filter(([act, [from]]) => from.includes(state) && allowed(act))
      const pending = state === 'pending',
        request = actions.some(([act]) => act === 'request')
      return `<div class="wish23"><div class="row"><b>${H(v.title)}</b><span>${v.cost} 星 · ${stateTitle[state]}</span>
      ${actions.map(([act, [, , name]]) => `<button data-wish="${H(k)}" data-step29="${act}" ${act === 'request' && v.cost > balance ? 'disabled' : ''}>${name}</button>`).join('')}
      ${request && v.cost > balance ? `<small>还差 ${v.cost - balance} 星</small>` : ''}
      ${!actions.length && !['done', 'legacy'].includes(state) ? `<small>请从头像切换至${pending ? '家长辅导确认申请' : '学生自助学习操作'}</small>` : ''}</div>
      ${v.audit29 ? `<details><summary>处理记录</summary>${v.audit29.map((x) => `<p>${when(x.time)} · ${H(x.role)} · ${H(x.event)}</p>`).join('')}</details>` : v.spent ? when(v.spent) : ''}</div>`
    }
    ui11(
      'wishPage23',
      `<div class="tools11"><h1>成长记录与心愿</h1><button type="button" id="refreshWish85">更新心愿</button><button onclick="badge23.open()">我的勋章</button><button onclick="openPath13('study')">今日学习</button></div>
   <div class="book23"><div class="days23"><h2>可用 ${balance} 星</h2><span>待确认冻结 ${frozen} 星　今日获得 ${earned} 星　累计获得 ${received} 星</span></div>
   ${design35.earned(earned)}<p id="rules24">${student24.rules()}</p>
   <details><summary>证据星怎么算</summary><p>独立复述并独立通过检测得 2 星，隔天独立回忆得 1 星。同题同日这两项只取首次，掌握后独立通过不同的变式另得 1 星。学生独立登录按 1.5 倍，家庭每天最多 12 星。切换身份不会重新结算。</p>
   <p>打开、打卡、单点“答对”和借助提示都不发星。家长核对或学生自评后保留原答。旧证据星按原值保留，兑换只用可用星，已获得的勋章永久保留。</p></details>
   <h2>我的心愿</h2><form id="wishForm23" class="row">
   <input required name="wish" maxlength="40" placeholder="例如，一起挑一本书" aria-label="心愿"><label>需要 <input required name="cost" type="number" min="1" step="1" max="10000" value="3"> 星</label>
   <button class="green">添加心愿</button><button type="button" id="small29">试试 3 星小心愿</button></form>
   <p>申请时冻结，同意后扣星。撤回或未获同意会解冻，孩子收到后再确认。${get11('student24').profile ? '' : '未启用学生登录时请把设备交给孩子申请和签收。'}</p>
   <p id="wishNote29" role="status"></p>
   ${
     Object.entries(wishes)
       .reverse()
       .map(([k, v]) => wish(k, v))
       .join('') || '<p>还没有心愿，可先和家长约定一个小目标。</p>'
   }
   <div id="medals23">${badge23.wall()}</div>
   <h2>证据星明细</h2>${entries.map(([t, n, pts, kind]) => `<div class="row wish23"><small>${when(t)}</small><span>${kind === 'checkin' || kind === 'right' ? '原积分 · ' : ''}${H(n)}</span><b>${pts > 0 ? '+' : ''}${pts} 星</b></div>`).join('') || '<p>还没有获得证据星。试一次独立复述和检测吧。</p>'}
   <details><summary>查看每次核对依据 · ${proof.length} 次</summary>${proof
     .reverse()
     .map(
       ({
         e,
         stars,
         reason,
       }) => `<details class="wish23"><summary>${when(e.ts)}　${H(e.title)}　+${stars} 星 · ${H(reason)}</summary>
   <p>${e.mode === 'student' ? '学生自评' : '家长核对'} · ${H(e.q)}</p><p>原答　${H(e.answer)}</p><p>参考　${H(e.a)}</p></details>`,
     )
     .join('')}</details></div>`,
    )
    medals37.mount()
    $('refreshWish85').onclick=async e=>{
      if(busy)return
      const button=e.currentTarget,kid=learner47,role=student24.mode()
      const current=()=>button.isConnected&&kid===learner47&&role===student24.mode()&&view==='wishPage23'
      busy=true
      button.disabled=true
      $('wishNote29').textContent='正在更新心愿…'
      try{
        await writes
        if(!current())return
        if(pending28.pending40())throw Error()
        const data=(await api('state?section=progress')).progress
        if(!current())return
        if(!data||pending28.pending40())throw Error()
        for(const key of [ids11.visits23,ids11.coach29,ids11.wish23]){
          if(JSON.stringify(remember[key]||{})!==JSON.stringify(prev[key]||{}))throw Error()
        }
        for(const key of [ids11.visits23,ids11.coach29,ids11.wish23]){
          remember[key]=data[key]||{}
          prev[key]=structuredClone(remember[key])
        }
        const draft=new FormData($('wishForm23'))
        show()
        for(const [k,v] of draft)$('wishForm23').elements.namedItem(k).value=v
        $('wishNote29').textContent='已更新余额和心愿。'
      }catch{
        if(current())$('wishNote29').textContent='没有更新，请检查连接或待同步的记录后再试。'
      }finally{busy=false;button.disabled=false}
    }
    $('wishForm23').onsubmit = (e) => {
      e.preventDefault()
      const f = new FormData(e.target)
      change(null, 'add', { title: f.get('wish').trim(), cost: +f.get('cost') })
    }
    $('small29').onclick = () => {
      const f = $('wishForm23').elements
      f.wish.value = '一起玩 15 分钟桌游'
      f.cost.value = '3'
      f.wish.focus()
    }
    document.querySelectorAll('[data-wish]').forEach(
      (b) =>
        (b.onclick = () => {
          const k = b.dataset.wish,
            a = b.dataset.step29,
            w = wishes[k]
          if (confirm(transitions[a][2] + '「' + w.title + '」（' + w.cost + ' 星）？')) change(k, a)
        }),
    )
  }

  return { show, calendar, account, earned29, legacy29 }
})()

ids11.medal23 = '784dd90a7346c565bc40cab8fc22087e8c50be409aebc1390af438dded1213a4'
// Original enamel emblems. Each part is rendered as paths at export resolution.
const emblem37 = (() => {
  const paints = [
    ['#adfcff', '#2ce6ff', '#2482fa', '#111f69', '#07102b'],
    ['#fff8a7', '#ffc333', '#ff551c', '#9e1426', '#260b19'],
    ['#ffface', '#ffe08a', '#df902b', '#754320', '#181421'],
    ['#b3fffb', '#3debb7', '#159f91', '#174463', '#07192a'],
    ['#ffd2ff', '#d88bff', '#8e53fe', '#492285', '#190d30'],
    ['#ffeeab', '#fc9373', '#ff3874', '#982151', '#29122a'],
  ]
  const order = [2, 0, 4, 1, 3, 0, 5, 4, 2, 1, 0, 2, 1, 4, 3, 5]
  const names = [
    '启航号',
    '北极星',
    '落日峰',
    '日冕',
    '晶核',
    '破晓',
    '回旋镖',
    '轨道',
    '金钻',
    '荣耀杯',
    '苍穹之翼',
    '闪电核心',
    '烈焰重生',
    '极地狼',
    '星环引力',
    '赤龙之心',
  ]
  function pen(g) {
    function grad(x, y, a, b, ...cs) {
      const l = g.createLinearGradient(x, y, a, b)
      cs.forEach((v, i) => l.addColorStop(i / (cs.length - 1), v))
      return l
    }
    function glow(x, y, r, c) {
      const l = g.createRadialGradient(x, y, 0, x, y, r)
      l.addColorStop(0, c)
      l.addColorStop(1, c.slice(0, 7) + '00')
      g.fillStyle = l
      g.fillRect(x - r, y - r, 2 * r, 2 * r)
    }
    function path(d, f, s, w = 1) {
      const p = typeof d === 'string' ? new Path2D(d) : d
      if (f) {
        g.fillStyle = f
        g.fill(p)
      }
      if (s) {
        g.strokeStyle = s
        g.lineWidth = w
        g.stroke(p)
      }
    }
    function poly(a, ...c) {
      path('M' + a.join(' ') + 'Z', ...c)
    }
    function ring(x, y, r, f, s, w = 1) {
      const p = new Path2D()
      p.arc(x, y, r, 0, Math.PI * 2)
      path(p, f, s, w)
    }
    return { grad, glow, path, poly, ring }
  }
  function draw(g, { i, level = 1 }, x, y, size, skin = -1) {
    const [ice, neon, main, deep, ink] = paints[skin >= 0 ? skin : order[i]]
    const { grad, glow, path, poly, ring } = pen(g)
    g.save()
    g.translate(x, y)
    g.scale(size / 600, size / 600)
    g.lineJoin = 'round'
    const gold = level >= 3 || i < 10
    const a = gold ? '#fff2a4' : '#c9ebff',
      b = gold ? '#eca541' : '#7f9ec8',
      c = gold ? '#8f4317' : '#33476d'
    const chrome = grad(-80, -215, 85, 222, '#fff', a, b, c, '#fff', a, b, c, a)
    const edge = grad(-175, -110, 172, 90, c, b, '#fff', b, c, a, '#fff', c, b)
    const lit = grad(-75, -135, 70, 140, '#fff', ice, neon, main, deep)
    const steel = grad(-80, -116, 75, 118, '#fff', a, '#fff', b, c)
    const core = grad(-53, -167, 86, 155, main, deep, ink, deep)
    // Faceted fins, cut into separate pieces instead of a single flat silhouette.
    const sides = (fn) => {
      for (const sign of [-1, 1]) {
        g.save()
        g.scale(sign, 1)
        fn()
        g.restore()
      }
    }
    const form = (d, f = chrome) => {
      path(d, ink, ink, 19)
      path(d, f, edge, 6)
    }
    if (level === 4) {
      ring(0, 0, 265, null, chrome, 5)
      ring(0, 0, 252, null, neon, 2)
      sides(() => {
        poly([130, -123, 234, -233, 226, -129], chrome, ink, 7)
        poly([153, -128, 225, -210, 186, -126], lit)
        poly([67, 222, 255, 96, 216, 202, 151, 221, 168, 199], chrome, ink, 6)
        poly([92, 212, 239, 117, 202, 176], lit)
        poly([11, -202, 62, -278, 88, -188], chrome, ink, 6)
        poly([26, -210, 59, -259, 60, -189], main)
      })
      poly([0, -292, 49, -218, 0, -170, -49, -218], lit, chrome, 7)
      poly([0, 206, 32, 243, 0, 285, -32, 243], core, chrome, 7)
      poly([0, 221, 18, 243, 0, 272, -18, 243], lit)
    }
    sides(() => {
      for (let j = 2; j >= 0; j--) {
        const h = -175 + j * 76,
          w = 285 - j * 19
        poly([98, h + 60, w, h, w - 31, h + 73, 129, h + 152], chrome, ink, 10)
        poly([108, h + 75, w - 11, h + 10, w - 39, h + 54, 110, h + 128], lit)
        poly([110, h + 89, w - 11, h + 10, w - 39, h + 54, 110, h + 128], deep)
        path(`M127 ${h + 106}L${w - 39} ${h + 54}L${w - 11} ${h + 10}`, null, ice, 4)
      }
      if (level >= 2) poly([100, -136, 179, -231, 174, -129, 140, -68], lit, chrome, 6)
      if (level >= 3) poly([112, 149, 215, 78, 175, 166, 58, 207], lit, chrome, 7)
    })
    const frames = [
      'M0 -229L190 -150 183 28Q166 149 0 246Q-166 149 -183 28L-190 -150Z',
      'M0 -240L198 -106 198 87 0 246 -198 87 -198 -106Z',
      'M0 -239L114 -185 200 -181 185 -24 152 124 0 247 -152 124 -185 -24 -200 -181 -114 -185Z',
    ]
    const rim = frames[i % 3]
    form(rim)
    const layer = (scale, f, s, w) => {
      g.save()
      g.scale(scale, scale)
      path(rim, f, s, w)
      g.restore()
    }
    layer(0.945, ink, edge, 4)
    layer(0.9, lit, ink, 5)
    layer(0.83, core, ice, 3)
    g.save()
    g.scale(0.81, 0.81)
    g.clip(new Path2D(rim))
    glow(0, -80, 230, main + 'ad')
    for (let j = 0; j < 24; j++) {
      g.rotate(Math.PI / 12)
      poly([0, 0, -9, -252, 27, -252], '#ffffff0d')
    }
    for (let r = 115; r <= 200; r += 22) ring(0, 0, r, null, ice + '30', 1.6)
    g.restore()
    sides(() => {
      poly([172, 10, 185, -69, 201, -30, 182, 46, 144, 96], chrome, ink, 4)
      poly([173, 10, 183, -44, 187, -19, 173, 45, 152, 69], main)
      poly([160, -133, 30, -202, 139, -152], ice)
      if (level >= 3) poly([65, -191, 121, -246, 102, -165], chrome, ink, 6)
    })
    // Central crystal and the stars of the current rank.
    poly([0, -261, 46, -216, 0, -178, -46, -216], lit, chrome, 7)
    poly([0, -251, 0, -213, -35, -216], ice)
    poly([0, -213, 34, -216, 0, -187], deep)
    for (let j = 0; j < (i < 10 ? 1 : level); j++) {
      const dx = (j - ((i < 10 ? 1 : level) - 1) / 2) * 50,
        dy = 170 - Math.abs(dx) * 0.33
      const p = []
      for (let n = 0; n < 10; n++) {
        const t = (n * Math.PI) / 5 - Math.PI / 2,
          r = n % 2 ? 11 : 24
        p.push(dx + Math.cos(t) * r, dy + Math.sin(t) * r)
      }
      poly(p, '#fff7ba', ink, 5)
    }
    path('M-54 191L0 222L54 191', null, ice, 5)
    g.save()
    g.translate(0, -14)
    const mark = (d, f = steel) => {
      path(d, ink, ink, 14)
      path(d, f, '#fff', 3)
    }
    const eye = (x, y) => {
      glow(x, y, 35, neon + 'a0')
      ring(x, y, 6, 'white')
    }
    switch (i) {
      case 10: // falcon
        mark(
          'M-150 -77L-78 -74 -121 -113 -8 -96Q59 -99 92 -38L129 -28Q154 -17 139 32L97 19 58 37 13 115 -15 64 -86 108 -57 38 -134 66 -84 4 -134 -8 -69 -39Z',
        )
        poly([-145, -75, -53, -42, 23, -47, -43, -20], main)
        poly([-119, 54, -20, -1, 62, 7, -16, 24, -77, 96, -54, 31], deep)
        poly([-16, 24, 57, 14, 14, 102], main)
        poly([-31, -39, 94, -31, 38, -4, 7, -8], ink)
        poly([74, -30, 120, -27, 136, -16, 137, 20, 98, 10, 53, 24], lit)
        path('M-83 -101L43 -65 90 -39 11 -83Z', 'white')
        eye(33, -21)
        break
      case 11: // lightning
        ring(0, 0, 117, null, chrome, 8)
        ring(0, 0, 103, null, neon, 4)
        mark('M33 -139L-117 26 -23 26 -51 140 131 -43 31 -35 80 -139Z')
        poly([38, -131, 3, 1, -103, 20], ice)
        poly([4, 1, 119, -38, -41, 125], lit)
        poly([4, 1, 119, -38, 22, -27, 71, -132], main)
        path('M-103 20L4 1L-41 125', null, '#fff', 4)
        break
      case 12: // flame
        mark(
          'M-15 125Q-152 87 -104 -66Q-98 -25 -69 -20Q-20 -57 -46 -145Q64 -100 50 -15Q85 -25 86 -80Q167 40 64 110L27 122Q91 30 20 7Q29 48 -15 61Q6 14 -25 -12Q-75 48 -15 125Z',
          lit,
        )
        path('M-27 -124Q32 -91 -37 7L-8 -24 16 -3Q30 -75 -27 -124', '#fff3c4')
        path('M-3 120Q-40 92 -15 66L-6 86Q30 64 31 31Q65 94 -3 120Z', '#fff7ab')
        path('M74 92Q112 45 89 -25Q133 18 74 92', ice)
        break
      case 13: // wolf
        mark(
          'M-128 -125L-45 -77 0 -88 45 -77 128 -125 105 -23 128 38 89 25 71 74 0 128 -71 74 -89 25 -128 38 -105 -23Z',
        )
        sides(() => {
          poly([118, -111, 56, -69, 94, -24], deep)
          poly([0, -79, 45, -66, 85, -17, 23, 22], main)
          poly([0, -79, 23, 22, 0, 57], lit)
          poly([94, -28, 21, 13, 8, 55, 39, 26, 69, 23], ink)
          poly([88, 23, 37, 56, 0, 114, 70, 68], deep)
          poly([36, 16, 64, 3, 54, 16, 40, 21], neon)
          eye(46, 14)
        })
        poly([-26, 70, 0, 61, 26, 70, 0, 95], ink)
        break
      case 14: // orbit
        ring(0, 0, 101, lit, chrome, 8)
        path('M-96 -2Q-5 -2 63 -77Q-24 -125 -96 -2', '#ffffff66')
        path('M-42 85Q50 47 85 -53Q125 54 8 95Z', deep)
        path('M-90 8C-299 217 312 -45 64 -85C220 -107 166 -12 -19 59C-136 108 -210 100 -90 8Z', steel, '#fff', 3)
        glow(23, -45, 42, '#ffffffaa')
        ring(-109, -91, 17, steel)
        ring(100, 78, 9, neon)
        break
      case 15: // dragon
        mark(
          'M-129 -112L-55 -67 -91 -134 8 -77 75 -125 55 -61 93 -52 75 -26 140 2 112 49 81 32 53 51 114 61 88 85 14 77 -24 128 -78 100 -57 59 -127 77 -87 20 -145 17 -99 -27 -146 -36 -83 -48Z',
          lit,
        )
        poly([-88, -121, 22, -62, -12, -55], ice)
        poly([-73, -35, 76, -47, 43, -6, -16, -4], ink)
        eye(31, -25)
        poly([-118, 8, -59, -26, 14, 5, -41, 8, -99, 57, -67, 12], deep)
        poly([-49, 37, 16, 12, -25, 113, -67, 93], steel)
        poly([43, 4, 124, 5, 108, 35, 81, 22, 55, 47], ice)
        poly([77, 7, 101, 12, 85, 18], ink)
        break
      case 0: // rocket
        g.rotate(0.55)
        mark('M0 -136Q69 -67 50 28L95 93 32 77H-32L-95 93 -50 28Q-69 -67 0 -136Z')
        poly([0, -129, -37, -61, 37, -61], main)
        ring(0, -9, 34, deep, chrome, 9)
        ring(-8, -16, 12, ice)
        poly([-21, 82, 0, 144, 21, 82], neon)
        break
      case 5:
        mark('M-126 106L-71 -18 -126 0 -48 -76 -82 -78 0 -143 82 -78 48 -76 126 0 71 -18 126 106 0 30Z')
        poly([-77, 66, 0, -76, 77, 66, 0, 2], main)
        break
      case 6:
        mark('M-130 96Q-140 79 -117 48L-20 -96Q0 -125 20 -96L117 48Q140 79 130 96L0 -2Z')
        poly([-110, 66, -3, -92, -4, -17], lit)
        poly([110, 66, 3, -92, 4, -17], deep)
        break
      case 1:
        ring(0, 0, 101, null, chrome, 12)
        ring(0, 0, 73, null, neon, 4)
        g.rotate(0.38)
        mark('M0 -137L35 -35L123 0L35 35L0 137L-35 35L-123 0L-35 -35Z')
        poly([0, -126, 0, 0, 32, -34], main)
        poly([0, 126, 0, 0, -32, 34], main)
        ring(0, 0, 19, deep, ice, 5)
        break
      case 3:
        for (let k = 0; k < 12; k++) {
          g.rotate(Math.PI / 6)
          poly([-18, -75, 0, -142, 18, -75], steel, ink, 5)
        }
        ring(0, 0, 73, lit, chrome, 8)
        ring(-16, -19, 33, null, ice, 5)
        break
      case 2:
        ring(43, -45, 63, lit)
        mark('M-144 72L-33 -102 21 -24 58 -58 149 72Z')
        poly([-33, -96, 10, 64, -65, 64, -12, 3, -43, 13], main)
        poly([59, -49, 59, 66, 137, 66], deep)
        break
      case 4:
        mark('M-98 -53L0 -123 98 -53 98 54 0 123 -98 54Z', lit)
        poly([0, 0, -88, -48, -88, 53, 0, 111], deep)
        poly([0, 0, 88, -48, 88, 53, 0, 111], main)
        mark('M-37 -3L0 -42 37 -3 0 44Z')
        break
      case 8:
        ring(0, 0, 122, core, chrome, 10)
        ring(0, 0, 108, null, neon, 4)
        mark('M0 -96L83 -23 0 95 -83 -23Z')
        poly([0, -92, 80, -23, 0, 90], main)
        poly([-80, -23, 0, -23, 0, 90], deep)
        break
      case 9:
        path('M-74 -73H-127Q-122 9 -29 19M74 -73H127Q122 9 29 19', null, chrome, 15)
        mark('M-83 -96H83Q72 -1 18 36V78L71 91V107H-71V91L-18 78V36Q-72 -1 -83 -96Z')
        poly([0, -76, 24, -41, 0, -10, -24, -41], main)
        break
      default:
        mark('M-135 -32L-70 -93H70L135 -32 0 117Z', lit)
        poly([-128, -31, 0, 108, -51, -31], deep)
        poly([128, -31, 0, 108, 51, -31], main)
        poly([-51, -31, 0, -89, 51, -31], ice)
        path('M-132 -31H132M-68 -89L-51 -31 0 108 51 -31 67 -89', null, '#fff', 4)
    }
    g.restore()
    for (const [px, py, k] of [
      [-105, -183, 19],
      [160, 65, 13],
      [55, 177, 8],
    ]) {
      glow(px, py, k * 2, '#ffffffaa')
      g.save()
      g.translate(px, py)
      poly([-k, 0, -2, -3, 0, -k * 1.5, 2, -3, k, 0, 2, 3, 0, k * 1.5, -2, 3], 'white')
      g.restore()
    }
    g.restore()
  }
  return { draw, pen, names, paints, order }
})()

const medals37 = (() => {
  const { draw, pen, names, order, paints } = emblem37
  const tiers = [1, 3, 6, 10],
    ranks = ['未解锁', '初辉', '白银', '黄金', '星耀']
  const themes = ['星际远征', '极速赛道', '金色山巅']
  const date = (t) => {
    const d = new Date(t)
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((v) => String(v).padStart(2, '0')).join('-')
  }
  const cache = new Map()
  function icon(r) {
    const key = r.i + ':' + (r.level || 1)
    if (!cache.has(key)) {
      const c = document.createElement('canvas')
      c.width = c.height = 480
      draw(c.getContext('2d'), { ...r, level: r.level || 1 }, 240, 240, 480)
      cache.set(key, c.toDataURL())
    }
    return cache.get(key)
  }
  function list() {
    const ledger = new Map()
    const { data } = badge23.stats((m, e) => {
      if (!ledger.has(m)) ledger.set(m, new Map())
      const hits = ledger.get(m)
      if (!hits.has(e.id)) hits.set(e.id, e)
    })
    return data.map((r) => {
      const hits = [...(ledger.get(r.metric)?.values() || [])],
        count = hits.length
      const level = r.i < 10 ? 1 : r.at ? Math.max(1, tiers.filter((t) => t <= count).length) : 0
      return {
        ...r,
        hits,
        count,
        level,
        rank: r.i < 10 ? '纪念版' : ranks[level],
        title: names[r.i],
        next: r.i < 10 ? null : tiers[level],
      }
    })
  }
  let selected = null,
    scope = 'all',
    sessionWear = null
  const worn = () => (guard29.saved() ? get11('medal23').wear37 : sessionWear)
  const progress = (r) =>
    !r.at
      ? r.desc
      : r.i < 10
        ? '初代纪念勋章 · 永久保留'
        : r.next
          ? `再完成 ${r.next - r.count} 项，升级到${ranks[r.level + 1]}`
          : '星耀 · 已完成全部阶段'
  const task = [
    '合上讲解，试着说清为什么。',
    '先讲依据，再独立解出一道题。',
    '再试一次曾经需要帮助的题。',
    '选一道学过的题，换个条件独立做。',
    '隔天再来，不看提示，回想学过的内容。',
    '独立通过检测，至少七天后再独立回忆。',
  ]
  function wall() {
    const rows = list(),
      won = rows.filter((r) => r.at).sort((a, b) => b.at - a.at),
      pin = won.find((r) => r.i === worn())
    const visible = rows
      .filter((r) => scope === 'all' || (scope === 'won' ? r.at : !r.at))
      .sort((a, b) => Number(b.i >= 10) - Number(a.i >= 10))
    const r =
      visible.find((x) => x.i === selected) ||
      visible.find((x) => x === pin) ||
      won.find((x) => visible.includes(x)) ||
      visible[0]
    const top = `<div class="bar37"><div><h2>我的勋章</h2><small>学习系列 ${won.filter((x) => x.i >= 10).length} / 6　·　纪念系列 ${won.filter((x) => x.i < 10).length} 枚</small></div>
   <div class="actions38">${r?.at ? ' <button class="green" data-do="single38">单枚海报</button>' : ''}
   ${won.length ? '<button data-do="collection">收藏海报</button>' : ''}</div></div>
   <div class="filters37">${[
     ['all', '全部', rows.length],
     ['won', '已获得', won.length],
     ['todo', '待解锁', rows.length - won.length],
   ]
     .map(([k, t, n]) => `<button data-filter37="${k}" aria-pressed="${k === scope}">${t} ${n}</button>`)
     .join('')}</div>`
    if (!r) return top + '<p>这里暂时没有勋章。切换到全部，看看下一枚。</p>'
    const color = paints[order[r.i]][1]
    const selectedRank = r.at ? r.rank + ' · ' + date(r.at) + ' 解锁' : '待解锁 · 外观预览'
    const journey =
      r.i >= 10
        ? `<div class="levels37" aria-label="查看各阶外观">${tiers.map((n, j) => `<button type="button" data-rank37="${j + 1}" class="${r.level > j ? 'on' : ''}" aria-pressed="${(r.level || 1) === j + 1}" title="预览${ranks[j + 1]}">${ranks[j + 1]}　${n}</button>`).join('')}</div>`
        : ''
    return (
      top +
      `<div class="body37"><div class="show37" style="--glow37:${color}">
     <div class="badge37"><img src="${icon(r)}" alt="${r.title}"><small>№ ${String(r.i + 1).padStart(2, '0')}　/　${r.title}</small></div>
     <div class="caption37"><small data-info37 aria-live="polite">${selectedRank}</small><h3>${r.name}</h3><div>${r.at ? r.desc : task[r.i - 10]}</div>${journey}
     ${r.i >= 10 ? `<small>已完成 ${r.count} 项　·　${progress(r)}</small>` : ''}
     <div class="action37" data-primary37>${r.at ? `<button data-do="poster" data-medal="${r.i}">生成海报</button><button data-do="wear">${r === pin ? '取消佩戴' : '佩戴勋章'}</button><button data-do="icon">下载透明图</button>` : `<button data-do="challenge">${['练习复述', '去独立检测', '重做错题', '挑战变式', '隔天回忆', '隔周复测'][r.i - 10]}</button>`}</div>
     <div data-restore37 hidden><div class="action37"><button data-do="restore">退出预览</button></div></div>
     </div></div>
     <div class="case37">${visible.map((x) => `<button type="button" data-select37="${x.i}" aria-pressed="${x.i === r.i}" aria-label="${x.name}，${x.rank}" class="${x.at ? '' : 'locked37'}"><img alt="" src="${icon(x)}"><b>${x.name}</b><small>${x === pin ? '佩戴中' : x.rank}</small></button>`).join('')}</div></div>
     <details class="proof37"><summary>${r.name} · ${r.hits.length ? '查看解锁依据与进度' : '查看获得条件'}</summary>
       <p>${r.i < 10 ? '纪念系列保留最初的解锁日期，不再按打卡和旧积分发放。' : '每项只计一次，用过提示的作答不计入。包含学生独立自评。点选各阶可预览外观，兑换心愿不影响勋章。'}</p>
       ${r.hits.map((e) => `<div>${date(e.ts)}　${H(e.subject)} · ${H(guard29.clean(e.title))}　<small>${e.mode === 'student' ? '学生自评' : '家长核对'}</small></div>`).join('')}
     </details><small role="status" id="tip37"></small>`
    )
  }
  function mount() {
    const root = $('medals23')
    if (!root) return
    const update = (selector) => {
      root.innerHTML = wall()
      root.querySelector(selector)?.focus({ preventScroll: true })
    }
    root.onclick = (e) => {
      const b = e.target.closest('button')
      if (!b) return
      const a = b.dataset
      if (a.filter37 != null) {
        scope = a.filter37
        selected = null
        return update('[data-filter37][aria-pressed=true]')
      }
      if (a.select37 != null) {
        selected = Number(a.select37)
        update('[data-select37][aria-pressed=true]')
        if (innerWidth < 800) root.querySelector('.show37')?.scrollIntoView({ block: 'nearest' })
        return
      }
      if (a.do === 'collection') return collection()
      const r = list().find(
        (r) => r.i === Number(root.querySelector('[data-select37][aria-pressed=true]')?.dataset.select37),
      )
      if (!r) return
      if (a.do === 'restore') return update('[data-rank37][aria-pressed=true]')
      if (a.rank37 && r.i >= 10) {
        const level = +a.rank37
        if (level === (r.level || 1)) return update('[data-rank37][aria-pressed=true]')
        for (const el of root.querySelectorAll('[data-rank37]')) el.setAttribute('aria-pressed', el === b)
        root.querySelector('.badge37 img').src = icon({ ...r, level })
        root.querySelector('[data-info37]').textContent =
          ranks[level] + '外观预览 · ' + (level > r.level ? '还差 ' + (tiers[level - 1] - r.count) + ' 项' : '已达成')
        root.querySelector('[data-primary37]').hidden = true
        const single = root.querySelector('[data-do=single38]')
        if (single) single.hidden = true
        root.querySelector('[data-restore37]').hidden = false
        return
      }
      if (a.do === 'challenge') return coach29.challenge38(r.i)
      if (!r.at) return
      if (a.do === 'poster' || a.do === 'single38') return poster(r.i)
      if (a.do === 'wear') {
        const i = worn() === r.i ? null : r.i
        if (guard29.saved()) put11('medal23', 'wear37', i)
        else sessionWear = i
        selected = r.i
        update('[data-do=wear]')
        $('tip37').textContent =
          (i === null ? '已取消佩戴' : '已佩戴「' + r.title + '」，可在学习概览看到。') +
          (guard29.saved() ? '' : ' · 仅本次显示')
      }
      if (a.do === 'icon') {
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 1200
        draw(canvas.getContext('2d'), r, 600, 600, 1200)
        download(canvas, r.title + '-' + r.name, $('tip37'))
      }
    }
  }
  function home() {
    const i = worn(),
      won = list().filter((x) => x.at)
    const pin = won.find((x) => x.i === i),
      r = pin || won.sort((a, b) => b.at - a.at)[0]
    return `<button id="${pin ? 'pin37' : 'collection37'}" onclick="medals37.reveal38(${r?.i ?? 'null'})" title="我的勋章">${r ? `<img src="${icon(r)}" alt="">` : ''}${pin ? r.title + ' · ' + r.rank : '我的勋章' + (won.length ? ' · ' + won.length : '')} ›</button>`
  }
  function download(c, file, msg) {
    c.toBlob((b) => {
      if (!b) {
        msg.textContent = '图片没能生成，请重试。'
        return
      }
      const a = document.createElement('a')
      a.href = URL.createObjectURL(b)
      a.download = file + '.png'
      a.click()
      msg.textContent = `已生成 ${c.width} × ${c.height} PNG，请在下载中查看。`
      setTimeout(() => URL.revokeObjectURL(a.href), 30000)
    })
  }
  // Backgrounds are deterministic so preview, copy and file output agree.
  function scene(g, w, h, y, theme) {
    const { grad, glow, path, poly, ring } = pen(g)
    let n = 4157
    function rnd() {
      n = (n * 16807) % 2147483647
      return n / 2147483647
    }
    const colors = [
      ['#060c27', '#102c84', '#179fff', '#5df2ff'],
      ['#170819', '#970d2d', '#ff3d22', '#ffd34f'],
      ['#100e1b', '#492652', '#db7041', '#ffdf93'],
    ][theme]
    const [ink, mid, lit, hue] = colors
    g.fillStyle = grad(0, 0, 0, h, ink, mid, lit, mid, ink, ink)
    g.fillRect(0, 0, w, h)
    if (theme === 0) {
      glow(140, y - 40, 670, '#792dffb5')
      glow(980, y, 620, '#00ceff99')
      for (let j = 0; j < 650; j++) ring(rnd() * w, rnd() * h, rnd() ** 4 * 2 + 0.4, j % 5 ? '#c6eaff88' : '#ffffff')
      for (let j = 0; j < 32; j++) {
        let x = rnd() * 1400 - 160,
          dy = rnd() * h * 0.75,
          len = 40 + rnd() * 290
        path(
          `M${x} ${dy}l${len} ${-len * 0.61}`,
          null,
          grad(x, dy, x + len, dy - len * 0.61, j % 2 ? hue : '#ffffff', '#ffffff00'),
          0.6 + rnd() * 3,
        )
      }
      g.save()
      g.translate(540, y)
      g.rotate(-0.45)
      for (let j = 0; j < 3; j++) {
        g.beginPath()
        g.ellipse(0, 0, 570 + j * 64, 122 + j * 12, 0, 0, Math.PI * 2)
        g.strokeStyle = j === 1 ? '#ffffffaa' : '#54ebff75'
        g.lineWidth = j === 1 ? 4 : 2
        g.stroke()
      }
      glow(-480, 78, 44, '#ffffff')
      ring(-480, 78, 11, 'white')
      g.restore()
      // A rim-lit planet behind the achievement.
      g.save()
      g.shadowColor = hue
      g.shadowBlur = 55
      ring(
        540,
        y + 1590,
        1430,
        grad(0, y + 155, 0, y + 430, '#d3ffff', '#199bf9', '#144597', '#0a1745', '#061030'),
        '#e7ffff',
        5,
      )
      g.restore()
      for (let i = 0; i < 450; i++) {
        const x = rnd() * 1080,
          dy = y + 164 + (x - 540) ** 2 / 2750 + rnd() * 130
        g.fillStyle = '#b6eaff22'
        g.fillRect(x, dy, 4 + rnd() * 42, rnd() * 3)
      }
      glow(760, y + 189, 175, '#96faffb5')
    } else if (theme === 1) {
      g.save()
      g.translate(540, y)
      g.rotate(-0.57)
      for (let j = 0; j < 112; j++) {
        const dy = rnd() * h - h / 2,
          x = rnd() * 1600 - 1200
        g.fillStyle = ['#13082380', '#f7432588', '#ffce3555', '#fffae144'][j % 4]
        g.fillRect(x, dy, rnd() * 920, 1 + rnd() ** 4 * 72)
      }
      for (const yp of [-290, 148]) {
        g.fillStyle = ink
        g.fillRect(-900, yp, 1800, 119)
        for (let a = -19; a <= 18; a++)
          for (let b = 0; b < 3; b++)
            if ((a + b) % 2) {
              g.fillStyle = yp < 0 ? '#ff612d' : '#ffde7a'
              g.fillRect(a * 40, yp + b * 40, 40, 40)
            }
      }
      for (let t of [-440, -425, -158, 290, 304]) {
        g.fillStyle = t > 0 ? hue : '#ffffed'
        g.fillRect(-1120, t, 2240, t === -158 ? 22 : 6)
      }
      for (let a = -18; a < 19; a++) for (let b = 0; b < 9; b++) ring(a * 31, -45 + b * 23, 1 + b, '#27062880')
      g.restore()
      glow(540, y, 497, '#ff5500bb')
    } else {
      glow(540, y, 680, '#ffd89099')
      ring(540, y - 28, 354, grad(0, y - 404, 0, y + 240, '#fff8cd', '#ffbb5c', '#e36338'))
      for (let j = 0; j < 26; j++) ring(540, y - 28, 369 + j * 9, null, '#ffeeba40', 1)
      for (let j = 0; j < 4; j++) {
        let x = -300,
          bottom = y + 340 + j * 95
        while (x < w) {
          const span = 100 + 240 * rnd(),
            top = bottom - 180 - 285 * rnd()
          poly([x - span, bottom, x, top, x + span, bottom], grad(x, top, x, bottom, '#562849', '#160f24'))
          poly(
            [x - span, bottom, x, top, x - 29, top + 102, x + 3, top + 120, x - 74, top + 146],
            j === 0 ? '#ffb974' : '#a75448',
          )
          x += span * 0.85
        }
      }
      for (let j = 0; j < 180; j++) ring(rnd() * w, y - 500 + rnd() * 900, 0.4 + 2.7 * rnd(), '#ffe596bf')
    }
    g.fillStyle = grad(0, y + 120, 0, y + 430, ink + '00', ink)
    g.fillRect(0, y + 120, w, h - y - 120)
    for (let j = 0; j < 13000; j++) {
      g.fillStyle = j % 2 ? '#ffffff0b' : '#00000012'
      g.fillRect(rnd() * w, rnd() * h, 2, 2)
    }
    return hue
  }
  function paint(canvas, spec, style, shape, slogan, showScore, hd, clean) {
    const w = 1080,
      h = [1440, 1920, 1080][shape],
      ratio = hd ? 2 : 1
    canvas.width = w * ratio
    canvas.height = h * ratio
    canvas.style.setProperty('--ratio37', w / h)
    const g = canvas.getContext('2d')
    g.scale(ratio, ratio)
    const square = shape === 2,
      tall = shape === 1
    const y = clean ? 960 : square ? 436 : tall ? 810 : 590,
      size = (square ? 435 : tall ? 852 : 704) * (spec.emblem?.level === 4 && !clean ? 0.91 : 1)
    const accent = scene(g, w, h, y, style)
    const { path, ring } = pen(g)
    const ink = '#fbfcff',
      meta = spec.meta(showScore)
    const line = (
      s,
      x,
      dy,
      fs,
      color = ink,
      weight = 800,
      wide = 930,
      align = 'center',
      font = '"Microsoft YaHei UI","Microsoft YaHei",sans-serif',
    ) => {
      g.save()
      g.font = weight + ' ' + fs + 'px ' + font
      g.textAlign = align
      g.textBaseline = 'middle'
      g.fillStyle = color
      g.fillText(String(s), x, dy, wide)
      g.restore()
    }
    if (!clean) {
      const curtain = g.createLinearGradient(0, 0, 0, tall ? 600 : square ? 308 : 410)
      curtain.addColorStop(0, '#090b21ac')
      curtain.addColorStop(0.65, style === 0 ? '#090b212d' : '#090b21bb')
      curtain.addColorStop(1, '#090b2100')
      g.fillStyle = curtain
      g.fillRect(0, 0, w, h)
      const header = square ? 62 : tall ? 115 : 82
      line('家有同桌   /   ' + spec.category, 63, header, 32, '#ffffff', 700, 602, 'left')
      line(meta.tag, 1016, header, 34, accent, 800, 385, 'right', 'Arial,"Microsoft YaHei"')
      path('M64 ' + (header + 43) + 'H1016', null, '#ffffff55', 2)
      for (let j = 0; j < 3; j++) {
        const x = 64 + j * 19
        path(`M${x} ${header + 51}l9 -17h11l-9 17Z`, accent)
      }
      const titleSize = square ? 74 : tall ? 121 : 103,
        titleY = square ? 178 : tall ? 306 : 216
      g.save()
      g.shadowColor = '#00000099'
      g.shadowBlur = 18
      g.shadowOffsetY = 6
      line(meta.title, 540, titleY, titleSize)
      g.restore()
    }
    const focus = y + (square ? 14 : tall ? 6 : 19)
    if (spec.gallery) {
      const arr = spec.gallery,
        N = arr.length,
        cols = N <= 3 ? N : N <= 6 ? 3 : 4,
        rows = Math.ceil(N / cols)
      const span = Math.min(920 / cols, (size * 0.95) / rows),
        dy = span * 0.98
      for (let j = 0; j < N; j++) {
        const r = Math.floor(j / cols),
          count = Math.min(cols, N - r * cols),
          x = 540 + ((j % cols) - (count - 1) / 2) * span
        const cy = focus + (r - (rows - 1) / 2) * dy
        draw(g, arr[j], x, cy, span * 0.95)
      }
    } else {
      g.save()
      g.shadowColor = '#050611c4'
      g.shadowBlur = 32
      g.shadowOffsetY = 22
      const stamp = document.createElement('canvas')
      stamp.width = stamp.height = Math.ceil(size * ratio)
      draw(stamp.getContext('2d'), spec.emblem, stamp.width / 2, stamp.height / 2, stamp.width)
      g.drawImage(stamp, 540 - size / 2, focus - size / 2, size, size)
      g.restore()
    }
    if (clean) {
      canvas.ariaLabel = '纯图壁纸 · ' + meta.title
      return
    }
    const foot = square ? 702 : tall ? 1312 : 1000
    line(meta.head, 540, foot, square ? 65 : tall ? 113 : 87, accent, 900)
    line(meta.sub, 540, foot + (square ? 76 : tall ? 125 : 103), square ? 39 : 47, ink, 700)
    line(meta.info, 540, foot + (square ? 136 : tall ? 211 : 175), square ? 31 : 36, '#d6deee', 500)
    const bar = h - (square ? 165 : tall ? 282 : 210)
    path(`M68 ${bar}H1012`, null, accent + '88', 2)
    for (let x of [68, 1012]) ring(x, bar, 5, accent)
    line(slogan, 540, bar + (square ? 56 : tall ? 103 : 76), square ? 40 : 51, ink, 700)
    line(meta.date, 540, h - (square ? 44 : tall ? 77 : 49), square ? 27 : 32, accent, 600)
    canvas.ariaLabel = [meta.title, meta.head, meta.sub, meta.info, slogan, meta.date].join('，')
  }
  function studio(spec) {
    const d = document.createElement('dialog')
    d.id = spec.id
    d.className = 'studio37 box23'
    d.innerHTML = `<header><h2>${spec.category}</h2><button type="button" data-close>关闭</button></header>
   <div class="layout37"><div class="stage37"><canvas role="img"></canvas></div>
   <div class="options37"><b>选择画面</b><div class="style37">${themes.map((name, i) => `<button type="button" data-theme="${i}"><span></span>${name}</button>`).join('')}</div>
   <b>图片尺寸</b><div class="style37">${['海报 3∶4', '壁纸 9∶16', '方图 1∶1'].map((s, i) => `<button type="button" data-shape="${i}">${s}</button>`).join('')}</div>
   ${spec.id === 'poster23' ? '<label hidden data-pure><input type="checkbox"> 纯图壁纸，留出锁屏时钟位置</label>' : ''}
   <div class="quote37"><b>给自己的一句话</b><select aria-label="海报寄语">${spec.lines.map((s) => `<option>${H(s)}</option>`).join('')}<option value="">自己写一句…</option></select>
   <input hidden maxlength="18" autocomplete="off" type="text" aria-label="自定义寄语" placeholder="限 18 字，勿填个人信息"><small role="note"></small></div>
   <label><input type="checkbox" data-hd> 高清导出 · 2 倍分辨率</label>
   ${spec.score ? '<label><input id="reveal23" type="checkbox"> 同时展示两次成绩</label>' : ''}
   <small>默认不显示姓名、学校、原始成绩和答题内容。图片在本机生成。</small>
   <div class="row"><button class="green" id="${spec.id === 'poster23' ? 'png23' : 'savePoster23'}">下载海报</button></div>
   </div></div>`
    document.body.append(d)
    d.onclose = () => d.remove()
    const q = (s) => d.querySelector(s),
      c = q('canvas')
    q('[data-close]').onclick = () => d.close()
    let style = spec.theme || 0,
      shape = 0
    const pref = 'tutor:poster38:' + spec.id
    try {
      const last = JSON.parse(localStorage.getItem(pref))
      if ([0, 1, 2].includes(last?.style)) style = last.style
      if ([0, 1, 2].includes(last?.shape)) shape = last.shape
    } catch {}
    const redraw = () => {
      for (const b of d.querySelectorAll('[data-theme]')) b.setAttribute('aria-pressed', +b.dataset.theme === style)
      for (const b of d.querySelectorAll('[data-shape]')) b.setAttribute('aria-pressed', +b.dataset.shape === shape)
      const pure = q('[data-pure]'),
        bare = shape === 1 && pure?.querySelector('input').checked
      if (pure) pure.hidden = shape !== 1
      const field = q('.quote37 input'),
        choice = q('select').value
      q('.quote37').hidden = !!bare
      field.hidden = !!choice
      const custom = field.value.trim(),
        safe = choice || guard29.clean(custom)
      q('.quote37 small').textContent = !choice && custom !== safe ? '已隐藏可能的个人信息，请检查预览。' : ''
      paint(c, spec, style, shape, safe || spec.lines[0], q('#reveal23')?.checked, q('[data-hd]').checked, bare)
      q('.row .green').textContent = ['下载海报', '下载壁纸', '下载方图'][shape] + ' · ' + c.width + ' × ' + c.height
      const msg = q('[role=status]')
      if (msg) msg.textContent = ''
    }
    d.onclick = (e) => {
      const b = e.target.closest('button')
      if (!b) return
      if (b.hasAttribute('data-theme')) {
        style = +b.dataset.theme
        redraw()
      }
      if (b.hasAttribute('data-shape')) {
        shape = +b.dataset.shape
        redraw()
      }
      if (b.matches('[data-theme],[data-shape]'))
        try {
          localStorage.setItem(pref, JSON.stringify({ style, shape }))
        } catch {}
    }
    d.onchange = redraw
    q('.quote37 input').oninput = redraw
    const file = '家有同桌-' + spec.category + '-' + spec.meta(false).title
    report23.share(d, c, file)
    q('.row .green').onclick = () => download(c, file, q('[role=status]'))
    redraw()
    d.showModal()
  }
  const earnedLines = [
    '我的思路，我能讲明白',
    '这一次，我自己解出来了',
    '上次卡住的地方，今天走通了',
    '题目变了，我也能找到办法',
    '隔了一天，我还记得',
    '过了一周，我还能独立答对',
  ]
  const phrases = ['我能把这一步讲清楚', '再难的题，也有第一步', '换个角度，我再试一次', '今天的我，又向前一步']
  function poster(i) {
    const r = list().find((x) => x.i === i)
    if (!r?.at) return
    studio({
      id: 'poster23',
      category: '勋章海报',
      emblem: r,
      theme: [0, 1, 2][(i + 2) % 3],
      lines: [i < 10 ? '每一步，都值得纪念' : earnedLines[i - 10], ...phrases.slice(1)],
      meta: () => ({
        title: r.title,
        head: r.name,
        tag: 'NO. ' + String(i + 1).padStart(2, '0'),
        sub: r.rank + ' · ' + (i < 10 ? '成长纪念' : r.count ? r.count + ' 项独立记录' : '成长纪念'),
        info: r.desc,
        date: date(r.at) + '   /   首次解锁',
      }),
    })
  }
  function collection() {
    const won = list()
      .filter((x) => x.at)
      .sort((a, b) => b.at - a.at)
    if (!won.length) return
    studio({
      id: 'poster23',
      category: '收藏海报',
      gallery: won,
      theme: 2,
      lines: ['每一枚，都有我的故事', ...phrases.slice(1)],
      meta: () => ({
        title: '我的勋章收藏',
        head: won.length + ' 枚勋章',
        tag: 'COLLECTION',
        sub:
          '学习系列 ' +
          won.filter((x) => x.i >= 10).length +
          ' 枚　·　纪念系列 ' +
          won.filter((x) => x.i < 10).length +
          ' 枚',
        info: '最近解锁　' + won[0].name,
        date: date(Date.now()) + '   /   收藏纪念',
      }),
    })
  }
  function report(r) {
    const { row, delta } = r
    studio({
      id: 'report23',
      category: row ? '成绩进步海报' : '学习复盘海报',
      emblem: { i: row ? 9 : r.ok ? 10 : 0, level: 1 },
      score: !!row,
      theme: row ? 1 : 0,
      lines: ['一步一步，走到今天', ...phrases.slice(1)],
      meta: (show) =>
        r.award45 ? { ...r.award45, tag: 'PROGRESS', info: show ? r.award45.info : '记录这一次的突破' } : row
          ? {
              title: row.subject + (delta.same ? '成绩进步' : '得分率提升'),
              tag: 'PROGRESS',
              head: delta.mark,
              sub: '与上一次' + row.subject + '考试相比',
              info: show
                ? delta.prev.score + ' / ' + delta.prev.max + '　→　' + row.score + ' / ' + row.max
                : '记录这一次的突破',
              date: delta.prev.date + '　→　' + row.date,
            }
          : {
              title: r.title,
              tag: 'REVIEW',
              head: r.ok ? r.ok + ' 题' : r.total + ' 题',
              sub: r.ok ? '独立答对' : '学习足迹',
              info: '打卡 ' + r.days + ' 天　·　学习 ' + r.total + ' 题　·　获得 ' + r.points + ' 星',
              date: r.a + '　—　' + r.b,
            },
    })
  }
  function learn(e, count, day) {
    const i = e.type === 'transfer' ? 13 : e.type === 'review' ? 14 : 11
    studio({
      id: 'gain37',
      category: '进步海报',
      emblem: { i },
      lines: phrases.slice(1),
      meta: () => ({
        title: '我的学习足迹',
        tag: 'MILESTONE',
        head: e.subject + ' · 第 ' + count + ' 次',
        sub: i === 13 ? '换个条件也会做' : i === 14 ? '复习时自己答出来了' : '这次我自己做到了',
        info: e.mode === 'student' ? '独立完成 · 学生自评' : '独立完成 · 家长核对',
        date: day,
      }),
    })
  }
  function reveal38(i) {
    selected = i
    scope = 'all'
    if (current13 === 'wishes') reward23.show()
    badge23.open()
  }
  return { reveal38, wall, mount, poster, collection, report, learn, icon, home, list, tiers }
})()
const badge23 = (() => {
  const date = (t) => {
    const d = new Date(t)
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  }
  const rules = [
    ['启程', '第一次讲题打卡', '天', 1, 'days', '1'],
    ['三日成习', '连续 3 天打卡', '天', 3, 'streak', '3'],
    ['一周不断', '连续 7 天打卡', '天', 7, 'streak', '7'],
    ['稳定节奏', '同一个月打卡 10 天', '天', 10, 'month', '10'],
    ['独立解题', '首次独立答对一道题', '题', 1, 'right', '✓'],
    ['迎难而上', '曾经需要复讲的题，独立答对一次', '题', 1, 'retry', '↗'],
    ['回头看', '独立订正 3 道不同的题', '题', 3, 'retry', '3'],
    ['举一反三', '核对 3 道不同题目的变式答案', '题', 3, 'variants', '×3'],
    ['积少成多', '累计获得 20 积分', '分', 20, 'points', '20'],
    ['百积分达人', '累计获得 100 积分', '分', 100, 'points', '100'],
  ]
  const palette = [
    '#157668',
    '#146782',
    '#354e91',
    '#a64b33',
    '#267147',
    '#175678',
    '#604885',
    '#277067',
    '#ae5423',
    '#9e3e35',
    '#157668',
    '#146782',
    '#354e91',
    '#a64b33',
    '#267147',
    '#175678',
  ]
  function stats(onGrant) {
    const bag = get11('medal23'),
      dates = {},
      data = rules.map(([name, desc, unit, max, metric, mark], i) => ({
        name,
        desc,
        unit,
        max,
        metric,
        mark,
        i,
        num: 0,
        at: bag['earned' + i] || 0,
      }))
    function step(metric, n, t) {
      for (const r of data)
        if (r.metric === metric) {
          r.num = Math.max(r.num, Math.min(n, r.max))
          if (!r.at && n >= r.max) r.at = t
        }
    }
    let last = '',
      streak = 0,
      days = 0,
      points = 0,
      mo = 0
    for (const [t, , value, kind] of reward23.legacy29().entries.reverse()) {
      if (value < 1) continue
      step('points', (points += value), t)
      if (kind === 'checkin') {
        const d = new Date(t),
          curr = date(t)
        d.setDate(d.getDate() - 1)
        streak = last === date(d) ? streak + 1 : 1
        mo = last.slice(0, 7) === curr.slice(0, 7) ? mo + 1 : 1
        step('days', ++days, t)
        step('streak', streak, t)
        step('month', mo, t)
        last = curr
      } else step('right', 1, t)
    }
    for (const [k, t] of Object.entries(bag)) if (k.startsWith('variant:')) dates[k] = t
    Object.values(dates)
      .sort((a, b) => a - b)
      .forEach((t, i) => step('variants', i + 1, t))
    const pending = new Set(),
      done = new Set()
    for (const v of Object.values(get11('visits23')).sort((a, b) => a.first - b.first)) {
      const k = v.book ? v.book + '_' + v.n : v.k
      if (!v.noRight29 && ((v.retryAt && v.retryAt < v.earned) || (pending.has(k) && v.earned) || v.corrected)) {
        done.add(k)
        step('retry', done.size, v.corrected || v.earned)
      }
      if (v.retryAt) pending.add(k)
    }
    const { badges, awards } = reward23.earned29(get11('coach29'), onGrant)
    const goals = [
      ['讲得清', '合上讲解，独立说清依据', 'tell', '讲'],
      ['独立过关', '复述后独立通过检测', 'solve', '✓'],
      ['自己改对', '需要帮助后独立过关', 'fix', '改'],
      ['换题也会', '掌握后独立做对变式', 'transfer', '变'],
      ['隔天想起', '隔天不看提示独立回忆', 'recall', '忆'],
      ['隔周仍会', '检测一周后仍能独立回忆', 'week', '稳'],
    ]
    for (const [j, [name, desc, metric, mark]] of goals.entries()) {
      const i = 10 + j,
        at = bag['earned' + i] || badges[metric] || 0
      data.push({ name, desc, unit: '次', max: 1, metric, mark, i, num: at ? 1 : 0, at })
    }
    points += awards.reduce((n, r) => n + r[2], 0)
    days = new Set(
      Object.values(get11('visits23'))
        .filter((v) => v?.first)
        .map((v) => date(v.first)),
    ).size
    return { data: data.filter((r) => r.i >= 10 || r.at), points, days }
  }
  let toast
  function notify(event) {
    const current = medals37.list()
    const unlocked = current.filter((x) => x.at && !get11('medal23')['earned' + x.i])
    const upgrades = event
      ? current.filter(
          (x) => x.level > 1 && x.hits.at(-1) === event && medals37.tiers.includes(x.count) && !unlocked.includes(x),
        )
      : []
    if (!unlocked.length && !upgrades.length) return
    for (const b of unlocked) put11('medal23', 'earned' + b.i, b.at)
    const featured = unlocked[0] || upgrades[0]
    toast?.remove()
    const el = document.createElement('button')
    toast = el
    el.id = 'unlock23'
    el.setAttribute('aria-live', 'polite')
    el.innerHTML =
      '<img alt="" width="62" height="62"><span>' +
      [...unlocked.map((x) => '解锁「' + x.name + '」'), ...upgrades.map((x) => x.title + '升至' + x.rank)].join('，') +
      ' · 生成海报 ›</span>'
    el.querySelector('img').src = medals37.icon(featured)
    el.onclick = () => {
      el.remove()
      poster(featured.i)
    }
    document.body.append(el)
    setTimeout(() => el.remove(), 6200)
  }
  function practice(k) {} // Legacy medals stay unlocked. Only verified attempts grant new ones.
  function wall() {
    return medals37.wall()
  }
  function poster(i) {
    medals37.poster(i)
  }
  function open() {
    if (current13 !== 'wishes') openPath13('wishes')
    $('medals23')?.scrollIntoView()
  }

  return { wall, practice, poster, stats, notify, open }
})()

ids11.recap23 = '5120ffc59a7100c28be16efa185ec78c86327a7e767b764cc4fce356ca6aaf13'
const review23 = (() => {
  const fmt = (d) =>
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  let period = '周',
    offset = 0,
    custom = null
  function bounds(kind, skip) {
    const d = new Date(),
      y = d.getFullYear(),
      m = d.getMonth()
    let a, b
    if (kind === '周') {
      a = new Date(y, m, d.getDate() - d.getDay() + skip * 7)
      b = new Date(a)
      b.setDate(b.getDate() + 6)
    }
    if (kind === '月') {
      a = new Date(y, m + skip, 1)
      b = new Date(y, m + skip + 1, 0)
    }
    if (kind === '学期') {
      let base = m >= 8 ? 8 : m >= 1 ? 1 : -4
      a = new Date(y, base, 1)
      for (let i = 0; i < Math.abs(skip); i++)
        a.setMonth(a.getMonth() + (skip < 0 ? (a.getMonth() === 8 ? -7 : -5) : a.getMonth() === 8 ? 5 : 7))
      b = new Date(a.getFullYear(), a.getMonth() + (a.getMonth() === 8 ? 5 : 7), 0)
    }
    return [fmt(a), fmt(b)]
  }
  function due() {
    const old = get11('recap23'),
      list = log23.rows()
    return ['周', '月', '学期'].filter((t) => {
      const [a, b] = bounds(t, -1)
      return !old[t + a] && list.some((x) => x.date >= a && x.date <= b)
    })
  }
  function home() {
    const pending = due()
    return pending.length
      ? `<button class="notice23" onclick="review23.last()">上${pending[0]}复盘已就绪　查看建议 ›</button>`
      : ''
  }
  function show() {
    const [a, b] = custom || bounds(period, offset),
      key = period + a
    const range = (x) => x >= a && x <= b
    const rows = log23.rows().filter((r) => range(r.date)),
      graded = new Map(),
      seen = new Set(),
      problems = new Map()
    for (const r of rows) {
      const id = r.book ? r.book + '_' + r.n : r.k
      seen.add(id)
      if (!['ok', 'retry', 'hint', 'mistake'].includes(r.kind)) continue
      if (!graded.has(id)) graded.set(id, r)
      if (r.kind !== 'ok') problems.set(id, 1 + (problems.get(id) || 0))
    }
    const passed = (r) => r.kind === 'ok',
      values = [...graded.values()],
      ok = values.filter(passed).length
    const need = [...graded].filter(([, v]) => !passed(v)).sort(([l], [r]) => problems.get(r) - problems.get(l))
    const days = new Set(rows.filter((r) => r.stamp).map((r) => r.date)).size
    const pts = reward23
      .account()
      .entries.filter(([t]) => range(fmt(new Date(t))))
      .reduce((n, r) => n + r[2], 0)
    const groups = [...new Set(rows.map((r) => r.subject))],
      counts = groups.map((s) => {
        const ss = values.filter((r) => r.subject === s)
        return [s, ss.filter(passed).length, ss.length]
      })
    ui11(
      'reviewPage23',
      `<div class="tools11"><h1>学习复盘</h1>${['周', '月', '学期'].map((n) => `<button class="${period === n ? 'green' : ''}" data-review="${n}">${n}复盘</button>`).join('')}<button onclick="openPath13('scores')">成绩管理</button><button onclick="openPath13('records')">学习记录</button></div>
   <section class="book23"><div class="row"><button id="prior23">上一${period}</button><button id="this23">本${period}</button><button id="next23" ${offset >= 0 ? 'disabled' : ''}>下一${period}</button></div>
   <form class="row" id="span23"><input type="date" required aria-label="开始日期" value="${a}"> 至 <input type="date" required aria-label="结束日期" value="${b}"><button>按日期复盘</button></form>
   ${design35.review(seen.size, ok, need.length)}<div class="days23"><b>打卡 ${days} 天</b><b>学习 ${seen.size} 题</b><b>独立答对 ${ok} 题</b><b>需复讲 ${need.length} 题</b><b>证据星变化 ${pts > 0 ? '+' : ''}${pts}</b></div>
   <p class="note23">同一题只算一次，按所选时段内最后一次答题结果统计。仅打开或标为已讲不算独立答对。周日到周六为一周，学期默认按 2 月和 9 月起算。</p>
   <div class="row" id="reportEntry23"><b></b><button class="green push">生成学习报告</button><button onclick="openPath13('analysis29')">逐题学情报告</button></div><h2>各科独立答对情况</h2>${counts.map(([s, n, t]) => `<div class="row wish23"><b>${H(s)}</b><progress max="${t || 1}" value="${n}"></progress><span>${t ? n + ' / ' + t + ' 题' : '尚未判定'}</span></div>`).join('') || '<p>这段时间没有学习记录，可以切换日期查看。</p>'}
   <h2>下阶段建议</h2>${
     need
       .slice(0, 5)
       .map(
         ([id, r], idx) =>
           `<button class="entry23" data-revisit="${idx}"><small>${H(r.subject)} · ${H(r.ref)}</small><span><b>${H(r.name)}</b><small>${H(r.source)} · ${problems.get(id)} 天需复讲</small></span><em>${r.kind === 'hint' ? '不看提示再做' : '说清错因再做'} ›</em></button>`,
       )
       .join('') ||
     `<p>${!rows.length ? '选一份试卷，先讲一道题。' : seen.size > graded.size ? '还有 ' + (seen.size - graded.size) + ' 题没有记录掌握情况。' + student24.cue('下次让孩子独立做一遍，再标结果。', '下次独立做一遍，再标结果。') : '挑两道已答对的题，隔天试着做变式。'}</p>`
   }
   <div class="row"><button id="memoSave23" class="green">保存复盘笔记</button><button onclick="openPath13('tonight')">进入讲题</button><small id="memoStatus23" role="status"></small></div>
   <label class="field65" for="memo23">本次复盘</label><textarea id="memo23" rows="3" maxlength="1000" placeholder="这段时间进步在哪里？下一阶段想解决哪一道题？"></textarea></section>`,
    )
    report23.review({ title: custom ? '我的学习报告' : period + '学习报告', a, b, days, ok, total: seen.size })
    const saved = get11('recap23')
    $('memo23').value = saved['memo' + key + b] || ''
    if (!custom && offset < 0 && !saved[key]) put11('recap23', key, true)
    $('memoSave23').onclick = async () => {
      const msg = $('memoStatus23')
      await put11('recap23', 'memo' + key + b, $('memo23').value)
      if (prev[ids11.recap23]) msg.textContent = '已保存'
    }
    document.querySelectorAll('[data-review]').forEach(
      (el) =>
        (el.onclick = () => {
          period = el.dataset.review
          offset = 0
          custom = null
          show()
        }),
    )
    document
      .querySelectorAll('[data-revisit]')
      .forEach((el) => (el.onclick = () => log23.revisit(need[+el.dataset.revisit][1], 'review')))
    $('prior23').onclick = () => {
      offset--
      custom = null
      show()
    }
    $('next23').onclick = () => {
      offset++
      custom = null
      show()
    }
    $('this23').onclick = () => {
      offset = 0
      custom = null
      show()
    }
    $('span23').onsubmit = (e) => {
      e.preventDefault()
      const range = Array.from(e.target.querySelectorAll('input'), (x) => x.value)
      if (range[0] > range[1]) return tip('结束日期应晚于或等于开始日期。')
      custom = range
      show()
    }
  }
  return {
    home,
    show,
    bounds,
    last(kind) {
      period = kind || due()[0] || '周'
      offset = -1
      custom = null
      openPath13('review')
    },
  }
})()

ids11.todo23 = '59f1342aae0a5322f9613400b8308e180f38495fabc7cd29b584b82c7627f09d'
const tasks23 = (() => {
  const states = ['待办', '进行中', '已完成'],
    fmt = (d) =>
      [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  let date = fmt(new Date()),
    mode = '月',
    filter = '',
    archived = false,
    query = ''
  const items = () =>
    Object.entries(visibleTasks73())
      .filter(([, t]) => t && !!t.archived === archived && t.title.toLowerCase().includes(query.toLowerCase()))
      .sort(([, a], [, b]) => (a.date + a.time).localeCompare(b.date + b.time))
  function put(k, v) {
 if(Object.hasOwn(get11('todo23'),k)&&!Object.hasOwn(visibleTasks73(),k))return
 const saved=get11('todo23')[k]
 if(saved?.shared81&&student24.active()){tip('这项作业需要进入练习完成。');render();return}
 if((saved?.plan73||saved?.shared81)&&Object.hasOwn(v,'status')){
   if(Object.keys(v).length===1){tip('请在陪学清单中逐项打勾。');render();return}
   v.status=saved.status
 }

    if(saved?.plan73||saved?.practice73){
   const page=document.getElementById('lesson11')
   const active=()=>page?.isConnected
   window.familyPractice73.revisePlan(k,v,saved).then(()=>{
     if(active())render()
   }).catch(e=>{
     if(active())render()
     tip(e.status===409||e.message.includes('窗口')?e.message:'未能调整任务，请核对当前档案和连接后再试。')
   })
   return
 }
 put11('todo23', k, { ...get11('todo23')[k], ...v })
    render()
  }
  function edit(k = '', when = date, time = '') {
 if(Object.hasOwn(get11('todo23'),k)&&!Object.hasOwn(visibleTasks73(),k))return

    const stored = get11('todo23')[k],
      t = stored
        ? { ...stored, date: stored.date || (mode === '看板' ? '' : when) }
        : { date: when, time, title: '', status: 0 },
      d = document.createElement('dialog')
    d.className = 'box23'
    d.innerHTML = `<form><h2>${k ? '编辑任务' : '新建任务'}</h2><label>学习任务<input name="title" required maxlength="100"></label>
    <div class="row"><label>日期<input name="date" type="date"></label><label>时间<input name="time" type="time"></label></div>
    <label>状态<select name="status">${states.map((s, i) => `<option value="${i}">${s}</option>`).join('')}</select></label>
    <div class="row"><button type="button">取消</button><button class="green">保存</button></div></form>`
    document.body.append(d)
    const f = d.querySelector('form')
    for (const a of ['title', 'date', 'time', 'status']) f.elements.namedItem(a).value = t[a]
    if(stored?.shared81&&student24.active()){d.remove();return window.familyPractice73.launch('recite','learn',stored.practice73)}
    if(stored?.plan73||stored?.shared81)f.elements.namedItem('status').disabled=true
    if (stored?.guide29||stored?.practice73||stored?.plan73) {
      const go = document.createElement('button')
      go.type = 'button'
      go.textContent = '打开学习内容'
      go.onclick = () => {
        d.close()
        if(stored.plan73)return window.familyPractice73.showPlan(k);if(stored.practice73)return window.familyPractice73.launch('recite','learn',stored.practice73,stored.segment||0)
        coach29.launchTask(stored)
      }
      f.append(go)
    }
    const forget28 = draft28(f, 'task:' + (k || 'new'))
    f.querySelector('button').onclick = () => {
      forget28()
      d.close()
    }
    d.onclose = () => d.remove()
    f.onsubmit = async (e) => {
      e.preventDefault()
      const obj = Object.fromEntries(new FormData(f))
      obj.title = obj.title.trim()
      obj.status = +obj.status
      if (!obj.title) {
        tip('请填写学习任务，不能只输入空格。')
        return
      }
      const linked=stored?.plan73||stored?.practice73
     if(linked){
       if(f.getAttribute('aria-busy')==='true')return
       f.setAttribute('aria-busy','true')
       const feedback=f.querySelector('[role=status]')||document.createElement('p')
       feedback.setAttribute('role','status')
       feedback.textContent='正在保存…'
       f.append(feedback)
       const controls=[...f.elements].filter(el=>!el.disabled)
       for(const el of controls)el.disabled=true
       d.oncancel=ev=>ev.preventDefault()
       try{
         await window.familyPractice73.revisePlan(k,obj,stored)
         if(!d.isConnected)return
       }catch(e){
         feedback.textContent=e.status===409||e.message.includes('窗口')?e.message:'没有保存成功，编辑内容还在。请检查当前档案和连接后再试。'
         return
       }finally{
         d.oncancel=null
         for(const el of controls)el.disabled=false
         f.setAttribute('aria-busy','false')
       }
     }
     if (obj.date) date = obj.date
      else obj.time = ''
      if (mode !== '看板') calendar26.reveal('tasks')
      forget28()
      d.close()
      if(linked){render();return}
     put(k || crypto.randomUUID(), obj)
    }
    d.showModal()
  }
  function render() {
    if (mode !== '看板')
      return calendar26.show({
        editTask: edit,
        move: put,
        mode,
        date,
        change(day, view) {
          date = day
          mode = view
          render()
        },
      })
    const today = fmt(new Date()),
      rows = items()
    const card = ([
      k,
      t,
    ]) => `<div class="todo23 s${t.status}" data-key="${H(k)}" draggable="${!t.plan73}"><button data-edit="${H(k)}">${H(t.title)}</button>
   <small>${H(t.date || '未安排')} ${H(t.time)}</small><div class="row"><select aria-label="任务状态" ${t.plan73?'disabled title="在陪学清单中逐项打勾"':''}>${states.map((s, i) => `<option value="${i}" ${i === t.status ? 'selected' : ''}>${s}</option>`).join('')}</select><button data-archive>${archived ? '恢复' : '归档'}</button></div></div>`
    const filtered = rows.filter(
      ([, t]) =>
        !filter || (filter === 'today' && t.date === today) || (filter === 'empty' && !t.date) || t.date === filter,
    )
    const body = `<div class="row"><select id="filterTasks23" aria-label="任务日期"><option value="">所有日期</option><option value="today">今天</option><option value="empty">未安排</option>${[
      ...new Set(rows.map(([, t]) => t.date)),
    ]
      .filter(Boolean)
      .map((x) => '<option>' + x + '</option>')
      .join('')}</select><button id="archive23">${archived ? '返回当前任务' : '显示已归档'}</button></div>
     <form id="quick23" class="row"><input aria-label="添加任务" placeholder="添加学习任务…" required maxlength="100"><button>＋ 添加</button></form>
     <div class="board23">${states
       .map((s, i) => {
         const col = filtered.filter(([, t]) => t.status === i)
         return `<section data-bin="${i}" class="s${i}"><h2>${s}　${col.length}</h2>${col.map(card).join('') || '<p>将卡片拖到这里</p>'}</section>`
       })
       .join('')}</div>`
    ui11(
      'boardPage23',
      `<div class="tools11"><h1>任务看板</h1><button id="newTask23" class="green">＋ 新建任务</button></div><div class="book23"><form class="row" id="queryTasks23"><label class="field65" for="taskSearch65">搜索任务</label><input type="search" id="taskSearch65" placeholder="任务名称或关键词" value="${H(query)}"><button>查找</button></form>${body}</div>`,
    )
    const on = (s, fn) => document.querySelectorAll('#lesson11 ' + s).forEach((b) => (b.onclick = () => fn(b)))
    on('#newTask23', () => edit())
    on('[data-edit]', (b) => edit(b.dataset.edit))
    $('queryTasks23').onsubmit = (e) => {
      e.preventDefault()
      query = e.target.querySelector('input').value
      render()
    }
    $('filterTasks23').value = filter
    $('filterTasks23').onchange = (e) => {
      filter = e.target.value
      render()
    }
    $('archive23').onclick = () => {
      archived = !archived
      filter = ''
      render()
    }
    const clear28 = draft28($('quick23'), 'quick-task')
    $('quick23').onsubmit = (e) => {
      e.preventDefault()
      const title = e.target.querySelector('input').value.trim()
      if (!title) {
        tip('请填写学习任务，不能只输入空格。')
        return
      }
      clear28()
      archived = false
      query = ''
      put(crypto.randomUUID(), {
        title,
        date: filter === 'today' ? today : filter === 'empty' ? '' : filter,
        time: '',
        status: 0,
      })
    }
    document.querySelectorAll('.todo23').forEach((el) => {
      const k = el.dataset.key
      el.ondragstart = (e) => e.dataTransfer.setData('text/plain', k)
      el.querySelector('select').onchange = (e) => put(k, { status: +e.target.value })
      if(get11('todo23')[k]?.shared81){
       el.draggable=false;el.querySelector('select').disabled=true
       el.querySelector('[data-archive]').hidden=student24.active()
     }
     el.querySelector('[data-archive]').onclick = () => put(k, { archived: !archived })
    })
    document.querySelectorAll('[data-bin]').forEach((b) => {
      b.ondragover = (e) => e.preventDefault()
      b.ondrop = (e) => {
        e.preventDefault()
        const k = e.dataTransfer.getData('text/plain')
        if (Object.hasOwn(get11('todo23'), k)) put(k, { status: +b.dataset.bin })
      }
    })
  }
  return {
    details(k = '') {
      openPath13('board')
      edit(k)
    },
    at(day) {
      date = day
      openPath13('calendar')
    },
    render(which) {
      if (which) {
        mode = which
        archived = false
      }
      render()
    },
  }
})()

function movable23(d, head) {
  const place = (x, y) => {
    d.style.left = Math.max(2, Math.min(x, innerWidth - d.offsetWidth - 2)) + 'px'
    d.style.top = Math.max(2, Math.min(y, innerHeight - d.offsetHeight - 2)) + 'px'
  }
  const fit = () => {
    const b = d.getBoundingClientRect()
    place(b.x, b.y)
  }
  let pos
  head.onpointerdown = (e) => {
    if (e.target.closest('button') || e.button) return
    pos = [e.clientX - d.offsetLeft, e.clientY - d.offsetTop]
    head.setPointerCapture(e.pointerId)
  }
  head.onpointermove = (e) => {
    if (pos) place(e.clientX - pos[0], e.clientY - pos[1])
  }
  head.onlostpointercapture = () => (pos = null)
  window.addEventListener('resize', fit)
  const obs = new ResizeObserver(fit)
  obs.observe(d)
  d.addEventListener(
    'close',
    () => {
      obs.disconnect()
      window.removeEventListener('resize', fit)
    },
    { once: true },
  )
}
function float23(d, display) {
  d.id = 'focus23'
  const h = d.querySelector('.hubTop')
  const add = (label, t, fn) => {
    const b = document.createElement('button')
    b.ariaLabel = b.title = label
    b.textContent = t
    b.onclick = fn
    h.insertBefore(b, h.lastChild)
    return b
  }
  let w = 394
  const size = (x) => {
    w = Math.max(300, Math.min(740, w + x))
    d.style.width = w + 'px'
    display.style.fontSize = Math.round(w * 0.15) + 'px'
  }
  add('缩小', '−', () => size(-92))
  add('放大', '＋', () => size(92))
  const mini = add('最小化', '▁', () => {
    d.classList.toggle('mini23')
    mini.title = mini.ariaLabel = d.classList.contains('mini23') ? '恢复' : '最小化'
    mini.textContent = d.classList.contains('mini23') ? '↗' : '▁'
  })
  display.onclick = () => {
    if (d.classList.contains('mini23')) mini.click()
  }
  d.onkeydown = (e) => {
    if (e.key === 'Escape') d.close()
  }
  size(0)
  d.show()
  movable23(d, h)
}
// Let the IME handle candidate selection before application shortcuts.
window.addEventListener('keydown',event=>{
  if(event.isComposing||event.keyCode===229)event.stopImmediatePropagation()
},true)
const recorder23 = (() => {
  let close = () => {}
  function make(id, html, modal) {
    close()
    const d = document.createElement('dialog')
    d.id = id
    d.className = 'box23'
    d.innerHTML = html
    document.body.append(d)
    if (modal) d.showModal()
    else d.show()
    let active = true
    close = () => {
      if (!active) return
      active = false
      d.release?.()
      if (d.open) d.close()
      d.remove()
    }
    d.onclose = close
    d.querySelector('.x23').onclick = close
    return d
  }
  function speech() { window.familyVoice56.start() }
  async function film() {
    const d = make(
      'recorder23',
      `<div class="row"><b>背诵录像</b><button class="x23 push">关闭</button></div><video muted autoplay playsinline></video><small role="status">正在打开摄像头和麦克风…</small><div class="row"><button class="green" id="record23" disabled>开始录制</button><a id="saveRec23" hidden>保存录像</a></div>`,
    )
    movable23(d, d.firstElementChild)
    const v = d.querySelector('video'),
      msg = d.querySelector('small'),
      go = $('record23'),
      save = $('saveRec23')
    let s, t, r, url
    const release = () => {
      clearInterval(t)
      s?.getTracks().forEach((t) => t.stop())
    }
    d.release = () => {
      if (r?.state === 'recording') r.stop()
      release()
      if (url) URL.revokeObjectURL(url)
    }
    try {
      s = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: true,
      })
      if (!d.isConnected) return release()
      v.srcObject = s
      await v.play()
      const type = ['video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find((x) =>
        MediaRecorder.isTypeSupported(x),
      )
      r = new MediaRecorder(s, type ? { mimeType: type } : {})
      let chunks = []
      go.disabled = false
      msg.textContent = '可拖动窗口。录完请先保存，离开页面将丢弃未保存的录像。'
      r.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data)
      }
      r.onstop = () => {
        release()
        if (!d.isConnected) return
        const blob = new Blob(chunks, { type: r.mimeType })
        if (!blob.size) {
          msg.textContent = '录像未保存，请重试。'
          return
        }
        url = URL.createObjectURL(blob)
        v.srcObject = null
        v.autoplay = false
        v.controls = true
        v.muted = false
        v.src = url
        save.href = url
        save.download = '背诵-' + Date.now() + (r.mimeType.includes('mp4') ? '.mp4' : '.webm')
        save.hidden = false
        go.textContent = '重录'
        go.disabled = false
        go.onclick = film
        msg.textContent = '请回放检查。点击「保存录像」下载到本机。'
      }
      go.onclick = () => {
        if (r.state === 'recording') {
          go.disabled = true
          r.stop()
          return
        }
        let n = 0
        r.start(1000)
        go.textContent = '停止录制'
        msg.textContent = '正在录制…'
        t = setInterval(() => {
          msg.textContent = '正在录制 ' + ++n + ' 秒 · 最长 10 分钟'
          if (n >= 600) go.click()
        }, 1000)
      }
    } catch {
      release()
      msg.textContent = '无法录像，请检查摄像头、麦克风和浏览器权限。'
    }
  }
  window.addEventListener('pagehide', () => close())
  return {
    speech,
    film,
    leave() {
      close()
      window.familyVoice56.leave()
    },
  }
})()

ids11.memo23 = 'dcbdb53a9b4fea383eaaf8cd353403a74c552299e54b3bf780b0834468ef9403'
function hardware23() {
  ui11(
    'hardwarePage23',
    `<div class="tools11"><h1>硬件接入</h1></div><section class="book23"><div class="device73"><div><h2>小米遥控器</h2><p>用电脑麦克风收音。按住语音键说话，松开后识别，默认按键 F5。</p></div><button type="button" id="openRemote73" onclick="openPath13('remote72')">设置遥控器</button></div><h2>相机与高拍仪</h2>
 <p>连接 USB 高拍仪并开启摄像头模式。在导入页选择「相机 / 高拍仪」，可切换题目和答案、转正画面、连续拍摄。只支持扫描驱动的设备请用厂商软件保存图片或 PDF 后导入。</p>
 <div class="row"><button class="green" onclick="shelf('paper')">导入试卷</button><button onclick="shelf('question')">导入试题</button><button id="devices23">刷新列表</button></div>
 <p id="devicesInfo23"></p><h2>麦克风与背诵录像</h2><p>点输入框右侧的麦克风，核对后再插入。按 F2 可用输入法口述。英文课文和古诗文可打开摄像头录制背诵。</p>
 <div class="row"><button onclick="recorder23.speech()">试用语音输入</button><button onclick="openPath13('english')">英语背诵</button><button onclick="openPath13('poems')">古诗背诵</button></div></section>`,
  )
  const info = $('devicesInfo23')
  $('devices23').onclick = async () => {
    try {
      let ds = (await navigator.mediaDevices.enumerateDevices()).filter((x) => x.kind.endsWith('input'))
      info.textContent =
        ds.map((x) => x.label || (x.kind === 'videoinput' ? '摄像设备' : '麦克风') + '（待授权）').join('、') ||
        '没有检测到设备，请检查连接。'
    } catch {
      info.textContent = '请检查当前浏览器的设备权限。'
    }
  }
  $('devices23').click()
}
function rename23(i) {
  const o = all[i],
    d = document.createElement('dialog')
  d.className = 'box23'
  d.id = 'renameDialog23'
  d.innerHTML =
    '<form><h2>试卷改名</h2><label>试卷名称<input type="text" maxlength="150" required autocomplete="off"></label><small>原卷、题号和学习记录都会保留。</small><div class="row"><button type="button" class="push">取消</button><button class="green">保存</button></div></form>'
  document.body.append(d)
  const field = d.querySelector('input')
  field.value = o.name
  d.querySelector('button').onclick = () => d.close()
  d.onclose = () => d.remove()
  field.oninput = () => field.setCustomValidity('')
  d.querySelector('form').onsubmit = (e) => {
    e.preventDefault()
    const v = field.value.trim()
    if (!v) {
      field.setCustomValidity('请填写试卷名称')
      field.reportValidity()
      return
    }
    o.name = v
    histFor(o).name = v
    save()
    d.close()
    if (view === 'today') {
      if (deskFilter14.q) {
        deskFilter14.q = ''
        today()
      } else paintDesk14()
    } else subjectPage14(subjects.indexOf(activeSubject))
  }
  d.showModal()
  field.select()
}
const custom23 = (() => {
  const fold = $('fold23'),
    mobile = matchMedia('(max-width: 960px)')
  const index = () => (mobile.matches ? 'hideNavPhone23' : 'hideNavDesk23')
  function update(v) {
    document.documentElement.classList.toggle('folded23', v)
    fold.setAttribute('aria-expanded', String(!v))
    fold.title = fold.ariaLabel = (v ? '展开' : '收起') + (mobile.matches ? '导航栏' : '侧边栏')
  }
  function init() {
    let v = false
    try {
      v = localStorage.getItem(index()) === '1'
    } catch {}
    update(v)
  }
  fold.onclick = () => {
    const v = fold.getAttribute('aria-expanded') === 'true'
    update(v)
    try {
      localStorage.setItem(index(), v ? '1' : '0')
    } catch {}
  }
  mobile.addEventListener('change', init)
  init()
  const modes = [
    ['ask', '先问', '先听孩子的思路，找出卡住的地方'],
    ['hint', '提示', '只给一点线索'],
    ['explain', '讲解', '分步解题、易错点与参考答案'],
    ['diagram', '图解 / 提纲', '图示与分步动画'],
    ['practice', '变式', '练一道相似题，再核对答案'],
    ['video', '视频讲解', '先播放本机视频，也可生成本题视频'],
  ]
  const tools = [
    ['mic', '语音输入', '顶部麦克风和输入框听写按钮'],
    ['camera', '相机 / 高拍仪', '导入界面的拍照入口'],
    ['record', '背诵录像', '背诵时的摄像入口'],
    ['listen', '听讲解', '按本题步骤朗读'],
    ['memory', '学习记忆', '先问中的学科提醒'],
    ['starters', '起始提示', '先问中的快捷提问'],
  ]
  const defaults = [
    ['读题', '题目没读懂', '先圈出已知条件，题目最后要你求什么？'],
    ['提示', '不知道从哪开始', '试着说出第一步的理由，哪条条件能帮上忙？'],
    ['讲解', '有一步没跟上', '把这一步拆开说说，前后两步是怎么连起来的？'],
    ['练习', '想再练一道', '先独立作答，再核对哪一步和原题相同。'],
  ]
  const def = () => ({ flags: {}, prompts: structuredClone(defaults) })
  let cfg = def(),
    current = null
  try {
    const v = JSON.parse(localStorage.getItem('familyUI23'))
    if (v && v.flags && Array.isArray(v.prompts)) cfg = v
  } catch {}
  // Earlier preferences could hide every lesson mode except the old answer tab.
  if (!modes.some(([k]) => cfg.flags[k] !== false)) cfg.flags.explain = true
  delete cfg.flags.check
  const on = (k) => cfg.flags[k] !== false
  function apply() {
    for (const [k] of tools) document.documentElement.classList.toggle('hide-' + k + '23', !on(k))
  }
  apply()
  function dialog() {
    let draft = structuredClone(cfg),
      tab = 0,
      group = 0
    const d = document.createElement('dialog')
    d.className = 'box23'
    d.id = 'custom23'
    d.innerHTML = `<div class="row"><h2>自定义页面</h2><button aria-label="关闭" class="push">×</button></div>
   <small>选择讲题页面和输入工具中显示的内容。学习记录和已安装的应用都会保留。</small>
   <div id="tab23">${['模式', '输入工具', '起始提示'].map((t, i) => `<button data-part="${i}">${t}</button>`).join('')}</div>
   <section></section><p role="status"></p><footer class="row"><button>恢复默认</button><button class="push">取消</button><button class="green">保存</button></footer>`
    document.body.append(d)
    function draw() {
      const box = d.querySelector('section')
      d.querySelector('p').textContent = ''
      d.querySelectorAll('[data-part]').forEach((el, i) => {
        el.setAttribute('aria-pressed', String(i === tab))
        el.onclick = () => {
          tab = i
          draw()
        }
      })
      if (tab !== 2) {
        box.innerHTML = (tab === 0 ? modes : tools)
          .map(
            ([k, t, s]) =>
              `<label class="switch23"><span>${t}<small>${s}</small></span><input aria-label="${t}" role="switch" type="checkbox" data-name="${k}" ${draft.flags[k] === false ? '' : 'checked'}></label>`,
          )
          .join('')
        box.querySelectorAll('input').forEach(
          (el) =>
            (el.onchange = () => {
              draft.flags[el.dataset.name] = el.checked
            }),
        )
      } else {
        box.innerHTML = `<div class="row">${defaults.map(([a], i) => `<button data-group="${i}" class="${group === i ? 'green' : ''}">${a}</button>`).join('')}</div><p>在「先问」中点标题，把提示填入思路框。留空可隐藏这一条。</p><label>显示标题<input maxlength="18"></label><label>填入输入框的提示内容<textarea rows="4" maxlength="250"></textarea></label>`
        box.querySelectorAll('[data-group]').forEach(
          (el, i) =>
            (el.onclick = () => {
              group = i
              draw()
            }),
        )
        box.querySelectorAll('input,textarea').forEach((el, j) => {
          el.value = draft.prompts[group][j + 1]
          el.oninput = () => (draft.prompts[group][j + 1] = el.value)
        })
      }
    }
    const [reset, cancel, save] = d.querySelectorAll('footer button')
    d.querySelector('button').onclick = cancel.onclick = () => d.close()
    d.onclose = () => d.remove()
    reset.onclick = () => {
      draft = def()
      draw()
    }
    save.onclick = () => {
      if (!modes.some(([k]) => draft.flags[k] !== false)) {
        d.querySelector('[role=status]').textContent = '请至少保留一种讲题模式。'
        return
      }
      try {
        localStorage.setItem('familyUI23', JSON.stringify(draft))
      } catch {
        d.querySelector('[role=status]').textContent = '当前无法保存本机偏好。'
        return
      }
      cfg = draft
      apply()
      d.close()
      if ($('fContent') && current) evening.panel(current)
    }
    draw()
    d.showModal()
  }
  function lesson(v, a, hold, enabled, panel) {
    current = v
    if (v === 'ask' && on('starters')) {
      const box = document.createElement('details')
      box.id = 'coach23'
      box.innerHTML =
        '<summary><b>卡在哪一步？</b></summary><div class="row"></div><textarea rows="2" maxlength="600" placeholder="说说你的思路，或先点上面的提问"></textarea><div class="row"><button class="green">下一步</button><button>清空</button><small>仅本次练习使用</small></div><p role="status"></p>'
      box.querySelector('b').innerHTML = student24.cue('卡在哪一步？', '写下你的思路')
      const t = box.querySelector('textarea'),
        [go, clear] = box.querySelectorAll('button'),
        out = box.querySelector('p')
      let dest = 'hint'
      cfg.prompts.forEach(([, label, prompt], i) => {
        if (!label.trim() || !prompt.trim()) return
        const b = document.createElement('button')
        b.textContent = label
        b.onclick = () => {
          if (t.value.trim() && !cfg.prompts.some((x) => x[2] === t.value) && !confirm('用这条提示替换刚才写的思路？'))
            return
          t.value = prompt
          t.focus()
          dest = ['ask', 'hint', 'explain', 'practice'][i]
          out.textContent = ''
          go.textContent = dest === 'ask' ? '看读题提示' : '查看' + (enabled[dest] || '提示')
        }
        box.querySelector('.row').append(b)
      })
      go.onclick = () => {
        if (dest !== 'ask' && enabled[dest]) panel(dest)
        else out.textContent = a.hint || a.ask
      }
      clear.onclick = () => {
        t.value = ''
        out.textContent = ''
        go.textContent = '下一步'
        dest = 'hint'
      }
      hold.append(box)
    }
    if (v === 'explain') {
      const steps = Array.from(hold.querySelectorAll('.fSteps p')),
        buttons = document.createElement('div')
      buttons.className = 'row speak23'
      if (steps.length > 1) {
        const next = document.createElement('button')
        next.textContent = '逐步看'
        let i = 0
        next.onclick = () => {
          i = (i + 1) % (steps.length + 1)
          steps.forEach((el, j) => (el.hidden = !!i && j >= i))
          for (const e of hold.querySelectorAll('.solution27,.fWarn')) e.hidden = !!i && i < steps.length
          next.textContent = i === steps.length ? '全部展开' : i ? '下一步　' + i + ' / ' + steps.length : '逐步看'
        }
        buttons.append(next)
      }
      const read = $('fExplainVoice')
      if (read) {
        read.title = '可先选中一段文字，再点击朗读'
        read.onmousedown = (e) => e.preventDefault()
        buttons.append(read)
      }
      hold.prepend(buttons)
    }
  }
  return { dialog, lesson, on }
})()

ids11.scores23 = 'd2a2b82438fc85fd67a4400531489f69b75ba74e08626741a4c6dadf415d7494'
const scoreGrades45=['一年级','二年级','三年级','四年级','五年级','六年级','七年级','八年级','九年级','高一','高二','高三']
const schoolSubjects45=()=>[...subjects,'体育']
function scopeForGrade50(grade,fallback){
  const scope=get11('prefs').packs50?.[grade]
  const subject=[scope?.subject,fallback,'数学'].find(s=>schoolSubjects45().includes(s))
  return {subject,term:scope?.term||'上学期',edition:scope?.versions?.[subject]||'通用'}
}
function applyProfileScope50(){
  const grade=profileGrade45()
  const {subject,term}=scopeForGrade50(grade,get11('pupil27').record?.subject47)
  filters={grade,term:'',kind:'',week:''}
  activeSubject=subject
  // Preserve an open import draft and its metadata when editing the profile.
  if(view==='shelf' && $('gradenew') && !$('stem14')?.value && !$('ans14')?.value &&
      !$('stored')?.value && !selected.some(a=>a.length)){
    $('gradenew').value=grade
    $('termnew').value=term
    $('subjectnew').value=subject
    $('subjectnew').dispatchEvent(new Event('change',{bubbles:true}))
  }
}
function profileGrade45(){
 const grade=get11('pupil27').record?.grade
 return scoreGrades45.includes(grade)?grade:({'初一':'七年级','初二':'八年级','初三':'九年级','高一年级':'高一','高二年级':'高二','高三年级':'高三'})[grade]||'七年级'
}
function gradeOptions45(value,any=''){
 return (any?'<option value="">'+any+'</option>':'')+scoreGrades45.map((v,i)=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+v+(i>=6&&i<=8?'（初'+['一','二','三'][i-6]+'）':'')+'</option>').join('')
}
function pages45(host,total,page,size,handler){
 const max=Math.ceil(total/size)
 if(max<=1)return
 const nav=document.createElement('nav')
 nav.className='paging45'
 nav.innerHTML='<button type="button" '+(page?'':'disabled')+'>上一页</button><span>第 '+(page+1)+' / '+max+' 页 · 共 '+total+' 条</span><button type="button" '+(page+1===max?'disabled':'')+'>下一页</button>'
 nav.firstChild.onclick=()=>handler(page-1)
 nav.lastChild.onclick=()=>handler(page+1)
 host.append(nav)
}

ids11.targets45='677f7c0e0b5adfd17d5a6cf664e4bcd490192f4f221e648bd633553be9ba07aa'
const report23 = (() => {
  const fmt = (d) =>
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  const round = (n) => Number(n.toFixed(2))
  let year45=''
  const choose45=()=>year45||profileGrade45()
 let memo45=null
 const prev45=new WeakMap()
 function records(level=choose45(),source=get11('scores23')){
   if(memo45?.source===source&&memo45.level===level)return memo45.list
   const list=Object.entries(source).filter(([,x])=>x&&(x.grade45||'七年级')===level).map(([key,x])=>({...x,key})).sort((a,b)=>b.date.localeCompare(a.date)||a.subject.localeCompare(b.subject))
   const before=new Map(),last=new Map()
   for(let i=list.length-1;i>=0;i--){
     const row=list[i]
     before.set(row.key,last.get(row.subject));last.set(row.subject,row)
   }
   prev45.set(list,before)
   memo45={source,level,list}
   return list
 }
  function compare(row, list = records()) {
    const prev = list.find((x) => x.subject === row.subject && x.date < row.date)
    if (!prev) return null
    const same = prev.max === row.max
    const value = round(same ? row.score - prev.score : 100 * (row.score / row.max - prev.score / prev.max))
    return { prev, value, same, mark: (value > 0 ? '+' : '') + value + (same ? ' 分' : ' 个百分点') }
  }
  function cheers({ days, ok, total }) {
    if (ok) return '有 ' + ok + ' 道题，你已经能独立答对了！'
    if (days > 1) return '这段时间，你有 ' + days + ' 天坚持来学习。'
    if (total) return '你花时间看了 ' + total + ' 道题，挑一道试着讲给家人听吧。'
    return '选一道想弄懂的题，今天就从这里开始。'
  }
  function celebrate(host) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const colors = ['#ffbb38', '#fa654d', '#068c77', '#5489e6', '#ffe79e']
    for (let i = 0; i < 56; i++) {
      const bit = document.createElement('i')
      bit.className = 'confetti23'
      bit.style.background = colors[i % colors.length]
      host.append(bit)
      const right = i % 2,
        dx = (right ? -1 : 1) * (45 + Math.random() * host.clientWidth * 0.88),
        dy = -(100 + Math.random() * host.clientHeight * 0.76)
      bit.style.left = right ? '98%' : '2%'
      const anim = bit.animate(
        Array.from({ length: 33 }, (_, n) => {
          const t = n / 32
          return {
            transform: `translate(${dx * t}px,${4 * dy * t * (1 - t) + 96 * t}px) rotate(${t * (right ? -600 : 600)}deg)`,
            opacity: t < 0.75 ? 1 : 4 * (1 - t),
          }
        }),
        { duration: 1620 + Math.random() * 850, delay: Math.random() * 240 },
      )
      anim.onfinish = () => bit.remove()
    }
  }
  function share(d, c, filename) {
    const link = document.createElement('button')
    link.type = 'button'
    link.textContent = '分享'
    link.className = 'share23'
    d.querySelector('.row:last-child').insertBefore(link, d.querySelector('.row:last-child button'))
    const msg = document.createElement('small')
    msg.setAttribute('role', 'status')
    d.append(msg)
    link.onclick = () =>
      c.toBlob(async (b) => {
        if (!b) return
        const files = [new File([b], filename + '.png', { type: 'image/png' })]
        try {
          if (navigator.canShare?.({ files })) {
            await navigator.share({ files })
            return
          }
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })])
          msg.textContent = '图片已复制，可以粘贴到聊天窗口。'
        } catch (e) {
          if (e.name !== 'AbortError') msg.textContent = '请下载图片，手动选择分享对象。'
        }
      })
  }
  function render(report) {
    medals37.report(report)
  }

  function review(data) {
    const points = reward23
      .account()
      .entries.reduce(
        (n, [t, , v]) => n + (v > 0 && fmt(new Date(t)) >= data.a && fmt(new Date(t)) <= data.b ? v : 0),
        0,
      )
    const target = $('reportEntry23')
    target.querySelector('b').textContent = cheers(data)
    const b = target.querySelector('button')
    b.disabled = !data.total
    b.onclick = () => render({ ...data, points })
  }
 function parse(input){
   const raw=input.trim().replace(/^\uFEFF/,'').split(/\r?\n/),out=[],keys=new Set()
   if(raw.length>1001)throw Error('一次最多导入 1000 条。')
   for(const [i,line] of raw.entries()){
     if(!line.trim())continue
     const cells=line.split(/[,，\t]/).map(x=>x.trim().replace(/^"(.*)"$/,'$1').trim())
     if(!i&&['考试日期','日期'].includes(cells[0]))continue
     let [date,subject,score,max,exam47='',type47='其他']=cells
     const defaultMax98=!max&&Number(score)<=100
     if(defaultMax98)max='100'
     type47=type47||'其他'
     if(!kinds.includes(type47)||exam47.length>48||/^[=+@-]|[<>"\x00-\x1F]/.test(exam47))throw Error('请核对考试类型，场次名称不超过 48 字。')
     if(subject==='道德与法治')subject='道法'
     date=date.replace(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})$/,(_,y,m,d)=>y+'-'+m.padStart(2,'0')+'-'+d.padStart(2,'0'))
     const validDate=/^\d{4}-\d{2}-\d{2}$/.test(date)&&fmt(new Date(date+'T12:00:00'))===date&&date<=fmt(new Date())
     const validNums=[score,max].every(x=>/^\d{1,5}(\.\d{1,2})?$/.test(x))&&+max>0&&+score<=+max
     const key=date+'-'+subject+(choose45()==='七年级'?'':'-'+choose45())+(!exam47&&type47==='其他'?'':'-'+type47+'-'+encodeURIComponent(exam47))
     if(cells.length<3||cells.length>6||!validDate||!validNums||!schoolSubjects45().includes(subject)||keys.has(key))
       throw Error('第 '+(i+1)+' 行请检查日期、学科和成绩，得分须在 0 和满分之间。同场考试请勿重复填写同一科。')
     keys.add(key);out.push({key,date,subject,score:+score,max:+max,exam47,type47,...(defaultMax98?{defaultMax98:true}:{})})
   }
   if(!out.length)throw Error('还没有可以导入的成绩。')
   return out
 }
 // 同科只取最近一次，把喜报绑定到实际比较的两次考试。
 const entries45=new Set(),seen45=new Set()
 const esc45=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
 const rate45=r=>round(100*r.score/r.max)
 const goal45=sub=>get11('targets45')[choose45()+'-'+sub]||null
 const resultRev45=row=>row?.resultRev45??row?.rev45
 function win45(row,list){
   const delta=compare(row,list)
   const full=row.score===row.max
   const target=row.target45
   const met=!!target&&Math.round(row.score*100)*Math.round(target.max*100)>=Math.round(row.max*100)*Math.round(target.score*100)
   const better=delta?.value>0
   if(!better&&!full&&!met)return null
   const marks=[full?'满分':'',met?'达成目标':'',better?(delta.same?'成绩进步':'得分率提升'):''].filter(Boolean)
   const from=resultRev45(delta?.prev)||delta?.prev?.key||''
   const rev=resultRev45(row)
   const ticket=rev?(row.from45===from||full||met?rev:''):(!resultRev45(delta?.prev)?row.key:'')
   return {row,delta,full,met,better,marks,ticket}
 }
 function gains45(list=records()){
   const used=new Set(),wins=[]
   for(const row of list){
     if(used.has(row.subject)||!schoolSubjects45().includes(row.subject))continue
     used.add(row.subject)
     if(!Number.isFinite(row.score)||!Number.isFinite(row.max)||row.max<=0||row.score<0||row.score>row.max)continue
     const win=win45(row,list)
     if(win)wins.push(win)
   }
   return wins
 }
 function poster45(win){
   if(!win)return
   const {row,delta,better,marks,full}=win
   render({row,delta,award45:{title:row.subject+'喜报',head:better?delta.mark:full?'满分':'目标达成',sub:marks.join(' · '),
     info:(delta?delta.prev.score+' / '+delta.prev.max+' → ':'')+row.score+' / '+row.max,date:(better?delta.prev.date+' → ':'')+row.date}})
 }

 function read45(role){
   try{
     const list=JSON.parse(localStorage.getItem('tutor:celebrate45:'+(learner47==='main'?'':learner47+':')+role)||'[]')
     if(Array.isArray(list))return list.filter(x=>typeof x==='string')
   }catch{}
   return []
 }
 function acknowledge45(role,rows){
   const keys=new Set(read45(role))
   for(const {ticket} of rows)if(ticket){keys.add(ticket);seen45.add(role+ticket)}
   try{localStorage.setItem('tutor:celebrate45:'+(learner47==='main'?'':learner47+':')+role,JSON.stringify([...keys].slice(-96)))}catch{}
 }
 function show45(rows,preview=false){
   if(!rows.length||$('notice45'))return
   const role=student24.mode(),d=document.createElement('dialog')
   d.id='notice45';d.setAttribute('aria-labelledby','headline45')
   const multi=rows.length>1
   const date=v=>v.replace(/^(\d{4})-(\d\d)-(\d\d)$/,(_,y,m,k)=>y+' 年 '+Number(m)+' 月 '+Number(k)+' 日')
   const item=({row:r,delta:a,marks,better,full},i)=>{
     const subject=esc45(r.subject)
     const title=subject+' · '+marks.join(' / ')
     return `<div class="gain45"><div class="detail45"><strong>${title}</strong><small>${esc45(date(r.date))}${better?' · 与上次同科相比':''}</small></div>
       <div class="number45">${better?'+'+a.value:full?'满分':'达标'}<span>${better?(a.same?'分':'个百分点'):''}</span></div>
       ${multi?`<button type="button" data-make45="${i}" aria-label="制作${subject}进步海报">海报 ›</button>`:''}</div>`
   }
   d.innerHTML=`<button type="button" class="close45" aria-label="关闭喜报" data-accept45>×</button>
    <svg viewBox="0 0 480 205" width="480" height="205" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" class="cup45">
 <defs>
  <radialGradient id="sun45" cy=".68" r=".73"><stop stop-color="#ffb53b"/><stop offset=".47" stop-color="#ee4523"/><stop offset="1" stop-color="#a10d22"/></radialGradient>
  <linearGradient id="foil45"><stop stop-color="#a84306"/><stop offset=".09" stop-color="#f59520"/><stop offset=".22" stop-color="#ffe682"/><stop offset=".36" stop-color="#fff6be"/><stop offset=".58" stop-color="#ffbf2f"/><stop offset=".81" stop-color="#e87608"/><stop offset=".96" stop-color="#ffe67a"/><stop offset="1" stop-color="#ab4707"/></linearGradient>
  <linearGradient id="edge45" x2=".1" y2="1"><stop stop-color="#fff7bb"/><stop offset=".48" stop-color="#ffce50"/><stop offset="1" stop-color="#d9660c"/></linearGradient>
  <linearGradient id="ruby45" x2=".3" y2="1"><stop stop-color="#f1461c"/><stop offset="1" stop-color="#9e0b1c"/></linearGradient>
  <path id="spark45" d="M0-12Q1-1 10 0Q1 1 0 12Q-1 1-10 0Q-1-1 0-12" fill="#fff3ac"/>
  <path id="leaf45" d="M0 0Q-17-4-14-24Q2-19 0 0" fill="url(#edge45)" stroke="#ffdf76" stroke-width=".6"/>
  <g id="wreath45">
   <path d="M214 169Q127 154 125 74" fill="none" stroke="#f7ba43" stroke-width="2"/>
   <use href="#leaf45" transform="translate(126 83) rotate(19) scale(.8)"/>
   <use href="#leaf45" transform="translate(129 104) rotate(-6)"/>
   <use href="#leaf45" transform="translate(129 104) rotate(61) scale(.88)"/>
   <use href="#leaf45" transform="translate(139 123) rotate(-22) scale(1.05)"/>
   <use href="#leaf45" transform="translate(139 123) rotate(45)"/>
   <use href="#leaf45" transform="translate(153 140) rotate(-39) scale(1.12)"/>
   <use href="#leaf45" transform="translate(153 140) rotate(36) scale(1.04)"/>
   <use href="#leaf45" transform="translate(173 154) rotate(-55) scale(1.14)"/>
   <use href="#leaf45" transform="translate(173 154) rotate(17) scale(1.04)"/>
   <use href="#leaf45" transform="translate(196 164) rotate(-67) scale(1.13)"/>
   <use href="#leaf45" transform="translate(195 164) rotate(1) scale(.95)"/>
  </g>
  <g id="side45">
   <path d="M-7-4H56Q-10 99 88 137Q28 139 0 113" fill="url(#ruby45)"/>
   <path d="M50-4Q-7 93 84 136M3 6H79" fill="none" stroke="#ffb757" opacity=".7"/>
   <g stroke="#ffc568" stroke-linecap="round" stroke-width="1.3" transform="translate(85 62)">
    <path d="M0-11V-26M0 11V26M11 0H26M-11 0H-26M-8-8L-19-19M8 8L19 19M8-8L19-19M-8 8L-19 19"/>
    <path d="M0-10V-19M0 10V19M10 0H19M-10 0H-19M-7-7L-14-14M7 7L14 14M7-7L14-14M-7 7L-14 14" transform="rotate(22.5)"/>
    <use href="#spark45" transform="scale(.42)"/>
   </g>
   <path d="M139 26l-5 11 4 2 6-10M62 112l10-6-2-5-9 5M170 17l4 7 3-2-2-7M88 156l9-3-1-4-10 3" fill="#ffce63"/>
   <use href="#spark45" transform="translate(41 140) scale(.73)"/><use href="#spark45" transform="translate(156 62) scale(.6)"/>
   <circle cx="109" cy="22" r="1.7" fill="#fff3ac"/><circle cx="91" cy="118" r="2.2" fill="#ffe69a"/>
   <use href="#wreath45"/>
  </g>
 </defs>
 <path fill="url(#sun45)" d="M0 0H480V205H0z"/>
 <g fill="#ffdb68" opacity=".13"><path d="M237 120L212 -270H271L243 120Z" transform="rotate(0 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(15 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(30 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(45 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(60 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(75 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(90 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(105 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(120 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(135 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(150 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(165 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(180 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(195 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(210 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(225 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(240 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(255 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(270 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(285 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(300 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(315 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(330 240 120)"/><path d="M237 120L212 -270H271L243 120Z" transform="rotate(345 240 120)"/></g>
 <use href="#side45"/><use href="#side45" transform="translate(480) scale(-1 1)"/>
 <path d="M-1 168Q240 227 481 168V208H-1" fill="#fff9eb"/>
 <path d="M-1 162Q240 222 481 162" fill="none" stroke="#ffd67b" stroke-width="1.5"/>
 <g class="prize45">
  <path d="M194 51H166Q164 96 212 103M286 51H314Q316 96 268 103" fill="none" stroke="#a63607" stroke-width="13" stroke-linejoin="round"/>
  <path d="M194 50H166Q164 95 212 102M286 50H314Q316 95 268 102" fill="none" stroke="url(#edge45)" stroke-width="10" stroke-linejoin="round"/>
  <path d="M194 47H164Q161 90 202 101M286 47H316Q319 90 278 101" fill="none" stroke="#fff7be" stroke-width="2.7"/>
  <path d="M226 107H254Q238 134 268 146H212Q242 134 226 107Z" fill="url(#foil45)" stroke="#bd550e"/>
  <rect x="210" y="142" width="60" height="8" rx="4" fill="url(#foil45)" stroke="#ffe38b"/>
  <path d="M188 37H292Q291 109 240 122Q189 109 188 37" fill="url(#foil45)" stroke="#ffc444" stroke-width="2"/>
  <path d="M195 47Q201 91 220 102Q199 78 204 47Z" fill="#fff7c4"/>
  <path d="M277 48Q276 99 237 118Q281 109 287 48Z" fill="#ae4806" opacity=".4"/>
  <rect x="182" y="31" width="116" height="13" rx="6.5" fill="url(#foil45)" stroke="#ffed9d" stroke-width="2"/>
  <circle cx="240" cy="76" r="26" fill="#c86607" stroke="#fff3a8" stroke-width="2"/>
  <circle cx="240" cy="76" r="23" fill="url(#ruby45)"/>
  <path d="M240 56L246 69L260 70L249 80L252 94L240 87L228 94L231 80L220 70L234 69Z" fill="url(#edge45)" stroke="#ffec95"/>
  <path d="M240 56V76L220 70L234 69Z M240 76L249 80L252 94Z" fill="#fff9c8"/>
  <path d="M209 150H271L278 170H202Z" fill="#681428" stroke="#ffbf49" stroke-width="2"/>
  <rect x="219" y="154" width="42" height="11" rx="2" fill="url(#foil45)"/>
  <rect x="196" y="168" width="88" height="7" rx="3" fill="url(#foil45)" stroke="#ffdf7d"/>
  <use href="#spark45" transform="translate(203 33) scale(1.6)"/>
  <use href="#spark45" transform="translate(280 77) scale(.75)"/>
 </g>
</svg>
    <div class="paper45">
      <h2 id="headline45">成绩喜报</h2>
      <p class="cheer45">${preview?'示例预览 · 不计入真实成绩':multi?'这次有 '+rows.length+' 门学科传来好消息，值得庆祝！':'这一刻，值得为你喝彩！'}</p>
      <div class="list45 ${multi?'many45':'one45'}">${rows.map(item).join('')}</div>
      <div class="actions45">${multi||preview?'':'<button type="button" data-make45="0">制作海报</button>'}
       <button type="button" class="take45" data-accept45 autofocus>${preview?'关闭预览':'收下喜报'}</button></div>
    </div>`
   const opener=document.activeElement
   document.body.append(d)
   let next=null
   d.onclick=e=>{
     const b=e.target.closest('button')
     if(!b)return
     if(b.hasAttribute('data-make45'))next=rows[Number(b.dataset.make45)]
     d.close('read')
   }
   d.oncancel=()=>{d.returnValue='read'}
   const back=()=>{if(d.open)d.close('route')}
   addEventListener('popstate',back)
   d.onclose=()=>{
     removeEventListener('popstate',back)
     const read=d.returnValue==='read'
     if(read&&!preview)acknowledge45(role,rows)
     d.remove()
     if(opener?.isConnected)opener.focus({preventScroll:true})
     if(read&&next&&role===student24.mode())poster45(next)
   }
   d.showModal()
 }
 function view45(){
   const rows=gains45()
   if(rows.length)return show45(rows)
   // 只用于预览，示例绝不进入学习档案。
   const row={subject:'数学',date:fmt(new Date()),max:100,score:88}
   const prev={...row,date:fmt(new Date(Date.now()-7*86400000)),score:80}
   row.target45={score:85,max:100};show45([win45(row,[row,prev])],true)
 }
 function mount45(){
   const dash=$('dash25')
   if(!dash)return
   year45=''
   const role=student24.mode(),rows=gains45()
   let link=$('home45')
   if(rows.length&&!link){
     link=document.createElement('button')
     link.id='home45';link.type='button';link.onclick=view45
     dash.querySelector('.title25 h1').after(link)
   }
   if(link)link.textContent='成绩喜报'+(rows.length>1?' · '+rows.length+' 科':'')
   if(entries45.has(role))return
   entries45.add(role)
   const seen=read45(role)
   const fresh=rows.filter(({ticket})=>ticket&&!seen45.has(role+ticket)&&!seen.includes(ticket))
   if(!fresh.length)return
   function welcome(){
     if(!dash.isConnected||role!==student24.mode())return
     const dialog=document.querySelector('dialog[open]')
     if(dialog){dialog.addEventListener('close',welcome,{once:true});return}
     show45(fresh)
   }
   requestAnimationFrame(welcome)
 }
 function download45(rows,tag=filter||'各科'){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(['\uFEFF日期,学科,得分,满分,场次,考试类型\r\n',rows.map(x=>[x.date,x.subject,x.score,x.max,x.exam47||'',x.type47||'其他'].join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
   a.download=rows.length?choose45()+'-'+tag+'成绩.csv':'成绩导入模板.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }

 // A provisional paper maximum is only used until this learner links a result.
 // Read confirmed marks directly from scores23, including after a correction.
 function mayLink99(){
   return !student24.active()&&!guard29.visitor&&!guard29.blocked
 }
 function fits99(o,subject,grade){
   return o&&!o.built&&!o.cards&&subjectOf(o)===subject&&meta(o).grade===grade
 }
 function matching99(row){
   return row.paper45&&all.find(o=>o.id===row.paper45&&fits99(o,row.subject,row.grade45||'七年级'))
 }
 function linked99(o){
   if(!o||o.built||!mayLink99())return []
   return records(meta(o).grade).filter(x=>x.paper45===o.id&&x.subject===subjectOf(o))
 }
 function paperMark99(o,i){
   if(i<0||!o||o.built||o.cards||!mayLink99())return ''
   const rows=linked99(o),r=rows[0],max=histFor(o).paperMax99
   const label=r?`成绩 ${r.score} / ${r.max} · ${rate45(r)}%${rows.length>1?' 等 '+rows.length+' 条':''}`:
     (max?'满分 '+max+' · ':'')+'录入或关联成绩'
   return `<button type="button" class="paperMark99" onclick="report23.mark99(${i})" aria-label="${esc45(o.name)}，${esc45(label)}">${esc45(label)}</button>`
 }
 function mark99(i){
   const o=all[i]
   if(!o||o.built||o.cards||!mayLink99())return
   const {grade,subject,kind,week}=meta(o)
   year45=grade
   const rows=linked99(o)
   if(rows.length===1)return edit45(rows,'',rows[0].key,o.id)
   if(rows.length>1){
     const d=panel45('pickMark99','选择本次要核对的成绩',rows.map((r,i)=>`<button data-idx="${i}">${esc45([r.date,r.type47,r.exam47,r.score+' / '+r.max].filter(Boolean).join(' · '))}</button>`).join(''))
     d.querySelectorAll('[data-idx]').forEach(b=>b.onclick=()=>{
       const r=rows[b.dataset.idx];d.close();edit45([r],'',r.key,o.id)
     })
     return
   }
   const max=histFor(o).paperMax99
   edit45([{date:fmt(new Date()),subject,max:max||100,defaultMax98:!max,type47:kind,
     exam47:kind==='周测'&&week?'第 '+week+' 周':''}],'手动录入','',o.id)
 }
 function protect99(o,m){
   if((m.grade!==meta(o).grade||m.subject!==subjectOf(o))&&linked99(o).length){
     tip('这份试卷已关联成绩。请先在成绩中取消关联，再修改年级或学科。')
     return false
   }
   return true
 }
 function full99(o){
   if(o.built||o.cards||!mayLink99())return ''
   const [r]=linked99(o)
   if(r)return `<p>得分 ${r.score} / ${r.max} · 得分率 ${rate45(r)}%。点试卷旁的成绩可以一起修改得分和满分。</p>`
   return `<label>试卷满分<input id="paperMax99" type="number" step=".01" min=".01" max="99999" value="${esc45(histFor(o).paperMax99||100)}" required></label>`
 }
 function viewPaper99(r){
   const i=all.indexOf(matching99(r))
   if(i>=0&&mayLink99())choose(i)
   else tip('当前档案中未找到匹配的试卷。')
 }
 function scoreLink99(row){
   const o=matching99(row)
   return o&&mayLink99()?`<button type="button" class="paperMark99" data-view99="${esc45(row.key)}">看试卷 · ${esc45(o.name)}</button>`:''
 }
 function offer99(d,f,o,base){
   const m=meta(o)
   const candidates=records(m.grade,base).filter(x=>x.subject===m.subject&&!x.paper45)
   if(!candidates.length)return
   const label=document.createElement('label')
   label.className='existing99'
   label.innerHTML='关联已有成绩<select><option value="">新录一次，或选择已有记录</option></select>'
   const pick=label.querySelector('select')
   for(const row of candidates){
     pick.add(new Option([row.date,row.type47,row.exam47,row.score+' / '+row.max].filter(Boolean).join(' · '),row.key))
   }
   pick.onchange=()=>{
     const row=candidates.find(x=>x.key===pick.value)
     if(!row)return
     d.remove()
     edit45([row],'',row.key,o.id,'请核对这次考试。仅关联试卷会保留原成绩和喜报。',base)
   }
   f.before(label)
 }
 function edit45(rows,source,oldKey='',paperId='',note='',base=get11('scores23')){
   const origin=all.find(o=>o.id===paperId)
   const level=choose45(),learner=learner47
   const d=panel45('editScore45',oldKey?'修改成绩':note?'核对识别结果':'录入成绩',`
    <p>${esc45(choose45())} · ${esc45(note||'同日同科有多场考试时，请填写不同的场次名称。')}</p>
    ${!oldKey&&!note&&!paperId?'<div class="drop97">也可拖入成绩截图、PDF 或表格，或粘贴截图。</div>':''}<form id="scoreForm23"><div id="examFields47"><label>考试类型<select name="type47">${opts(kinds,rows[0]?.type47||'其他')}</select></label><label>场次名称<input name="exam47" maxlength="48" placeholder="如，上午周测" value="${esc45(rows[0]?.exam47||'')}"></label></div><div id="rows45"></div><div class="row">
    <button class="green">${note?'核对并保存':'保存成绩'}</button>${oldKey||paperId?'':'<button type="button" data-add>再加一科</button>'}</div></form>`)
   const f=d.querySelector('form'),host=f.querySelector('#rows45')
   if(origin&&!oldKey&&mayLink99())offer99(d,f,origin,base)
   function add(r){
     const div=document.createElement('div');div.className='row45'
     const useDefault=!!r.defaultMax98||(!r.max&&!(Number(r.score)>100))
     if(useDefault)r={...r,max:100}
     if(r.rawId97)div.dataset.rawId97=r.rawId97
     div.innerHTML=`<label>考试日期<input name="date" type="date" required max="${fmt(new Date())}" value="${esc45(r.date)}"></label>
       <label>学科<select required name="subject"><option value="">请选择</option>${opts(schoolSubjects45(),r.subject)}</select></label>
       <label>得分<input type="number" step=".01" min="0" max="99999" required name="score" value="${esc45(r.score)}"></label>
       <label>满分<input type="number" step=".01" min=".01" max="99999" required name="max" value="${esc45(r.max)}"></label>${oldKey?'':'<button type="button" aria-label="移除本行">×</button>'}`
     host.append(div)
     const score=div.querySelector('[name=score]'),max=div.querySelector('[name=max]'),sel=div.querySelector('[name=subject]')
     const extra=document.createElement('div')
     extra.className='pair99'
     extra.innerHTML='<label>关联试卷<select aria-label="关联试卷"></select></label><small aria-live="polite"></small>'
     div.append(extra)
     const picker=extra.querySelector('select'),hint=extra.querySelector('small')
     let manual=false,initial=r.max||'',defaulted=useDefault
     const start=paperId||r.paper45||''
     function render(){
       const o=all.find(v=>v.id===picker.value)
       const full=o&&histFor(o).paperMax99
       const parts=[]
       if(defaulted&&max.value==='100')parts.push('默认满分 100，可修改')
       div.dataset.defaultMax98=defaulted&&max.value==='100'?'1':''
       if(full&&Number(max.value)!==+full&&(!oldKey||r.paper45!==picker.value))parts.push('原卷满分 '+full+'，请核对后保存')
       if(score.value&&max.value&&+max.value>0&&+score.value>=0){
         parts.push(+score.value>+max.value?'得分不能超过满分':'得分率 '+rate45({score:+score.value,max:+max.value})+'%')
       }
       if(start&&!picker.value)parts.push('保存后该成绩不关联试卷')
       if(picker.value&&o&&meta(o).kind!=='其他'&&f.elements.type47.value!=='其他'&&meta(o).kind!==f.elements.type47.value)parts.push('考试类型与试卷不同，请确认场次')
       hint.textContent=parts.join(' · ')
     }
     function apply(){
       const o=all.find(v=>v.id===picker.value),full=o&&histFor(o).paperMax99
       if(!manual){
         const usePaper=full&&(!oldKey||r.paper45!==picker.value)&&(useDefault||!initial||!oldKey&&!note)
         max.value=usePaper?full:initial
         defaulted=useDefault&&!usePaper
       }
       render()
     }
     function populate(id){
       picker.replaceChildren(new Option('不关联',''))
       const options=mayLink99()?all.filter(o=>fits99(o,sel.value,level)):[]
       for(const o of options){
         const m=meta(o),linked=linked99(o)[0]
         if(linked&&o.id!==start)continue
         const full=linked?.max||histFor(o).paperMax99
         picker.add(new Option([o.name,m.term,m.kind,full?'满分 '+full:''].filter(Boolean).join(' · '),o.id))
       }
       picker.parentElement.hidden=picker.options.length===1&&!start
       picker.value=options.some(o=>o.id===id)?id:''
       apply()
     }
     score.oninput=render
     max.oninput=()=>{manual=true;defaulted=false;render()}
     picker.onchange=()=>{
       if(picker.value&&!oldKey&&!note&&f.elements.type47.value==='其他'&&host.children.length===1){
         const kind=meta(all.find(o=>o.id===picker.value)).kind
         if(kinds.includes(kind))f.elements.type47.value=kind
       }
       apply()
     }
     f.elements.type47.addEventListener('change',render)
     populate(start)
     sel.onchange=()=>{
       if(!manual&&!oldKey&&!note)initial=goal45(sel.value)?.max||100
       populate(paperId||'')
     }
     const del=div.querySelector('button')
     if(del)del.onclick=()=>{if(host.children.length>1)div.remove();else d.querySelector(':scope > [role=status]').textContent='至少保留一行，或点关闭。'}
   }
   rows.forEach(add)
   if(!oldKey&&!paperId)f.querySelector('[data-add]').onclick=()=>add({date:host.querySelector('input').value,max:100})
   f.onsubmit=async e=>{
     e.preventDefault()
     if(f.dataset.saving)return
     const button=f.querySelector('button.green')
     f.dataset.saving='1';button.disabled=true
     try{
       if(level!==choose45()||learner!==learner47||student24.active()||guard29.visitor||guard29.blocked)throw Error('当前档案或年级已切换，请关闭后重新录入。')
       const raw=[...host.children].map(r=>[...r.querySelectorAll('input[name],select[name]')].map(x=>x.value).join(',')).join('\n')
       const name=f.elements.exam47.value.trim()
       if(/[,，\t]/.test(name))throw Error('场次名称请勿含逗号或制表符。')
       const enriched=raw.split('\n').map(x=>x+','+name+','+f.elements.type47.value).join('\n')
       const parsed=parse(enriched)
       parsed.forEach((x,i)=>{
         const data=host.children[i].dataset
         const link=host.children[i].querySelector('.pair99 select').value
         if(link&&!fits99(all.find(o=>o.id===link),x.subject,level))throw Error('试卷与成绩的年级或学科不一致。')
         if(link||oldKey)x.paper45=link
         if(data.rawId97)x.rawId97=data.rawId97
         if(data.defaultMax98&&x.max===100)x.defaultMax98=true
       })
       if(await commit45(parsed,source,false,oldKey,base)){
         d.close()
         if($('result47'))hub47.exams(parsed[0].key)
         if($('rows14'))paintDesk14()
         else if(view==='list')list(window.scrollY)
       }
     }catch(e){d.querySelector(':scope > [role=status]').textContent=e.message}finally{delete f.dataset.saving;button.disabled=false}
   }
 }
 async function excel45(file){
   const body=new FormData()
   body.append('file',file)
   body.append('table','true')
   const resp=await fetch('/api/scores45',{method:'POST',headers:{'X-Tutor':'local'},body})
   if(!resp.ok)throw Error('表格读取失败')
   return (await resp.json()).text
 }
 function table45(){
   const d=panel45('importScore23','表格导入',`<p>第一张工作表按「日期、学科、得分、满分」排列。可在后面加「场次、考试类型」，同一天的两场考试请填写不同场次。可选择 Excel (.xlsx)、CSV、TSV 或粘贴表格。</p>
   <input type="file" id="scoreFile32" accept=".xlsx,.csv,.tsv,.txt"><button id="sample23">下载模板</button>
   <textarea aria-label="待导入成绩" rows="7" placeholder="拖入成绩表或粘贴日期、学科、得分、满分"></textarea><button class="green" id="loadScore23">核对并导入</button>`)
   const ta=d.querySelector('textarea'),msg=d.querySelector(':scope > [role=status]'),submit=$('loadScore23')
   $('sample23').onclick=()=>download45([])
   $('scoreFile32').onchange=async e=>{
     const file=e.target.files[0];if(!file)return
     if(ta.value.trim()&&!confirm('用新表格替换还没导入的内容吗？'))return
     submit.disabled=true;e.target.disabled=true;msg.textContent='正在读取…'
     try{
       if(file.size>2000000)throw Error('文件过大，请分批导入。')
       ta.value=/\.xlsx$/i.test(file.name)?await excel45(file):await file.text()
       msg.textContent='请核对表格内容。'
     }catch{msg.textContent='表格读取失败，请检查格式和文件大小（最多 2 MB），或直接粘贴。'}
     finally{e.target.disabled=false;submit.disabled=false}
   }
   const base=get11('scores23')
   submit.onclick=async()=>{submit.disabled=true;try{if(await commit45(parse(ta.value),'表格导入',true,'',base))d.close()}catch(e){msg.textContent=e.message}finally{submit.disabled=false}}
 }
 // School mini-program cards have a title and a score table separated by
 // an advertisement. Use only the exam heading and the student's own rows.
 function schoolCard97(text){
   const lines=text.normalize('NFKC').split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
   const head=lines.findIndex(x=>/考试时间/.test(x))
   const start=lines.findIndex(x=>/的成绩单$/.test(x))
   if(head<1||start<=head)return []
   const when=lines[head].replace(/\s/g,'').match(/考试时间:?(\d{4})[-年./](\d\d)[-月./](\d\d)/)
   if(!when)return []
   const date=when.slice(1).join('-')
   const title=lines.slice(0,head).filter(x=>!/可打印|领取|推荐/.test(x)).join('').replace(/\s+/g,'')
   const fromTitle=[...new Set(title.match(/数学|语文|英语|生物|历史|地理|化学|物理|道法|政治|科学|体育/g)||[])]
   const entries=[]
   const block=lines.slice(start+1).join('\n').replace(/[ \t]/g,'')
   const row=/^(?:(语文|英语|数学|历史|地理|生物学?|科学|道法|政治|物理|化学|体育)\(得分\)|得分|分数(?:\((\d+(?:\.\d+)?)分\))?)[:：]?\s*(\d{1,4}(?:\.\d{1,2})?)\s*$/gm
   for(const match of block.matchAll(row)){
     const subject=(match[1]||(fromTitle.length===1?fromTitle[0]:'')).replace('生物学','生物').replace('政治','道法')
     if(entries.some(x=>x.subject===subject))return []
     const score=Number(match[3]),max=match[2]?Number(match[2]):''
     if(max&&max<score)return []
     entries.push({date,subject,score,max})
   }
   return entries
 }
 async function readCard97(file,paper,signal,result){
   if(paper||result.rows.length||signal.aborted||file.size>16777216||!/^image\//.test(file.type))return result
   try{
     const data=new FormData();data.append('file',file)
     const res=await fetch(typeof backend47==='function'?backend47('learning-text'):'/api/learning-text',
       {method:'POST',headers:{'X-Tutor':'local','X-Learner':learner47},body:data,signal})
     if(!res.ok)return result
     const rows=schoolCard97((await res.json()).text)
     if(rows.length){
       if(!student24.active()&&guard29.saved()&&!guard29.visitor&&typeof remember!=='undefined'){
         const originals=Object.entries(remember['37cbb96c80e6ba4147df8364c21a5311639cceb28e73a9304c49a66d41221134']||{})
         for(const x of rows){
           const matches=originals.filter(([,v])=>v&&v.grade45===choose45()&&v.date===x.date&&v.subject===x.subject&&v.score===x.score)
           if(matches.length===1){
             const [id,r]=matches[0]
             Object.assign(x,{rawId97:id,exam47:r.exam47,type47:r.type47})
           }
         }
       }
       return {...result,rows,method:'学校成绩单识别'}
     }
   }catch(e){if(signal.aborted)throw e}
   return result
 }

 async function scan45(file,paper,signal){
   if(file.size>24*1024*1024)throw Error('文件须小于 24 MB，请裁剪后重试。')
   const body=new FormData();body.append('file',file);body.append('paper',String(paper))
   const url='/api/scores45'
   const res=await fetch(url,{method:'POST',headers:{'X-Tutor':'local'},body,signal})
   if(!res.ok){const msg=await res.json().catch(()=>null);throw Error(typeof msg?.detail==='string'?msg.detail:'本机暂时无法识别，请重试或手动录入。')}
   return readCard97(file,paper,signal,await res.json())
 }
 function review45(result,paper,subject,id){
   const rows=result.rows.length?result.rows:[{subject}]
   const linked=id&&all.find(o=>o.id===id)
   if(linked){
     const {kind,week}=meta(linked)
     if(kinds.includes(kind))rows[0].type47=kind
     if(!rows[0].exam47&&kind==='周测'&&/^\d{1,2}$/.test(week)&&Number(week)>0)rows[0].exam47='第 '+week+' 周'
   }
   for(const v of rows)if(!v.subject&&subject)v.subject=subject
   const link=''
   const note=link+(result.rows.length?'候选成绩来自'+result.method+'。请对照原件，确认是本人得分，逐项核对日期和满分。':'没有读到明确的个人得分，请对照原件补填，或改用清晰成绩截图。')
   edit45(rows,result.rows.length?result.method:'手动录入','',id,note)
 }
 function reader45(){
   const d=panel45('reader45','截图或试卷识别',`<p>粘贴学校小程序截图，或选择试卷照片或 PDF 首页。由当前工作台识别，不保存上传图片。请核对候选分数，确认后再保存。</p>
     <label class="drop45">拖入或点击选择图片、PDF，也可按 Ctrl + V 粘贴<input type="file" accept="image/*,.pdf"></label>
     <div class="row"><label><input type="checkbox" name="paper"> 试卷模式</label><button type="button" id="camera45">拍照</button><button type="button" id="manual45">手动录入</button></div>`)
   const msg=d.querySelector(':scope > [role=status]'),abort=new AbortController(),file=d.querySelector('[type=file]'),paper=d.querySelector('[name=paper]')
   d.addEventListener('close',()=>abort.abort())
   async function read(f){
     if(!f||file.disabled)return
     const mode=paper.checked||/\.pdf$/i.test(f.name)
     msg.textContent='正在本机识别，请稍候…';file.disabled=true
     const timer=setTimeout(()=>abort.abort(),55000)
     try{
       const result=await scan45(f,mode,abort.signal)
       if(!d.open)return
       d.close();review45(result,mode,'','')
     }catch(e){if(d.open)msg.textContent=e.message.includes('文件须')||/[\u4e00-\u9fa5]/.test(e.message)?e.message:'识别服务未响应，请关闭后重试或改为手动录入。'}
     finally{clearTimeout(timer);file.disabled=false;file.value=''}
   }
   file.onchange=()=>read(file.files[0])
   d.addEventListener('paste',e=>{e.preventDefault();const f=e.clipboardData?.files[0];if(f)read(f);else msg.textContent='请复制一张图片，或使用表格导入。'})
   $('camera45').onclick=()=>{file.setAttribute('capture','environment');file.click()}
   $('manual45').onclick=()=>{d.close();$('add45').click()}
 }

 function tally45(rows){
   const groups=new Map()
   let up=0,hits=0,full=0,goals=0
   for(let i=rows.length-1;i>=0;i--){
     const row=rows[i],s=row.subject
     let g=groups.get(s)
     if(!g){g={s,first:row,best:row,items:[],up:0};groups.set(s,g)}
     if(g.last&&compare(row,[row,g.last])?.value>0){g.up++;up++}
     if(row.score*g.best.max>=g.best.score*row.max)g.best=row
     if(row.target45){goals++;if(win45(row,[row])?.met)hits++}
     if(row.score===row.max)full++
     g.last=row;g.items.push(row)
   }
   return {rows,groups:[...groups.values()],up,hits,full,goals}
 }
 function insight45(list){
   const t=tally45(list),node=$('insight45')
   const icons=['M4 4h16v17H4zM8 2v5M16 2v5M5 10h14M8 15h3','M2 18l7-7 4 4 9-10m-7 0h7v7','M22 12a10 10 0 1 1-10-10M17 12a5 5 0 1 1-5-5m0 5 9-9m-4 4h5m-5 0V2','M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v6m-5 0h10']
   const stats=[['考试记录',list.length,'条'],['同科进步',t.up,'次'],['目标达成',t.goals?t.hits+' / '+t.goals:'—',''],['满分',t.full,'次']]
   node.innerHTML=stats.map(([k,v,u],i)=>`<div><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg><span class="metric46"><b>${v}</b> <span>${k}</span>
        <small>${[t.groups.length?'涵盖 '+t.groups.length+' 门学科':'等待首次录入','对比同科上一次',t.goals?'达标次数 / 设目标次数':'尚无目标记录','得分等于满分'][i]}</small></span></div>`).join('')
   $('trail45').disabled=!list.length
   $('trail45').onclick=()=>trail45(t)
   $('measure45').textContent=!list.length?'先录入一次成绩，就能留下起点。':'按筛选范围统计。同科相邻两次满分不同，按得分率比较。达标只统计录入时已设目标的记录。'
 }
 function trail45(t){
   const rows=t.rows,range=rows.at(-1).date+'  —  '+rows[0].date
   const d=panel45('trip45','盘点来时路',`<div class="head45"><small>${esc45(choose45())} · ${esc45(filter||'全部学科')} · ${rows.length} 条</small><button class="green" id="saveTrail45">保存长图</button></div>
   <p>长图包含考试日期与得分率，不含姓名、学校和原卷。请确认后再分享。</p>
   <canvas width="1080" height="${735+t.groups.length*260}" role="img" aria-label="${esc45(range+'，'+t.groups.map(g=>g.s+'首次'+rate45(g.first)+'%，最近'+rate45(g.last)+'%').join('，'))}"></canvas>`)
   const canvas=d.querySelector('canvas'),ctx=canvas.getContext('2d'),h=canvas.height
   const ink='#112e51',blue='#245ce2',gold='#ffcf72',muted='#506885',jade='#0c7962'
   function word(text,x,y,size,weight=500,fill=ink,align='left',max=960){
     ctx.fillStyle=fill;ctx.textAlign=align;ctx.font=weight+' '+size+'px "Microsoft YaHei",system-ui,sans-serif'
     ctx.fillText(String(text),x,y,max)
   }
   function line(a,b,c,e,color,width=1){
     ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,e);ctx.stroke()
   }
   function dot(x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fillStyle=fill;ctx.fill()}
   ctx.fillStyle='#f6f8fc';ctx.fillRect(0,0,1080,h)
   const sky=ctx.createLinearGradient(0,0,1080,340);sky.addColorStop(0,'#0e2349');sky.addColorStop(1,'#215da8')
   ctx.fillStyle=sky;ctx.fillRect(0,0,1080,330)
   for(let i=0;i<58;i++)dot(565+i*101%513,23+i*73%229,i%5===0?2.5:1,'#b2d8ff')
   dot(913,122,60,gold)
   ctx.save();ctx.beginPath();ctx.rect(0,0,1080,330);ctx.clip()
   ;['#517bbf','#305fa1','#163d76'].forEach((fill,i)=>{
     ctx.beginPath();ctx.moveTo(425+i*90,330)
     for(let j=0;j<7;j++)ctx.lineTo(545+i*66+j*102,254-Math.sin(j*1.64+i*2)*46+i*35-(j===3?65:0))
     ctx.lineTo(1100,335);ctx.fillStyle=fill;ctx.fill()
   })
   ctx.restore();ctx.beginPath();ctx.moveTo(691,330);ctx.bezierCurveTo(942,265,603,283,845,185);ctx.strokeStyle=gold;ctx.setLineDash([6,9]);ctx.lineWidth=4;ctx.stroke();ctx.setLineDash([])
   dot(845,185,9,gold);dot(761,247,7,gold)
   word('家有同桌    /    FamilyDesk',60,64,28,600,gold)
   word('盘点来时路',54,165,74,800,'#ffffff')
   word(choose45()+'   ·   '+(filter||'全部学科'),60,229,32,650,'#ffffff')
   word(range,60,285,27,500,'#d7e7ff')
   ;[[rows.length,'成绩记录'],[t.up,'同科进步'],[t.goals?t.hits+' / '+t.goals:'—','目标达成'],[t.full,'满分次数']].forEach(([v,k],i)=>{
     word(v,153+258*i,410,45,750,i===1?jade:ink,'center');word(k,153+258*i,452,24,500,muted,'center')
   })
   t.groups.forEach((g,i)=>{
     const y=490+i*260,a=g.first,z=g.last,delta=round(100*(z.score/z.max-a.score/a.max))
     ctx.beginPath();ctx.roundRect(38,y,1004,240,21);ctx.fillStyle='white';ctx.fill()
     word(g.s,70,y+52,34,750)
     word(g.items.length+' 次',205,y+50,23,500,muted)
     word(g.items.length===1?'第一次记录':delta===0?'与起点持平':(delta>0?'+':'')+delta+' 个百分点',1004,y+52,31,700,delta>0?jade:ink,'right')
     word(g.items.length===1?'起点  '+rate45(a)+'%':'起点  '+rate45(a)+'%    →    最近  '+rate45(z)+'%',70,y+111,29,600,blue)
     word('本期最高  '+rate45(g.best)+'%   ·   '+g.best.date,70,y+163,24,500,muted)
     word(g.items.length===1?'记住今天的起点，下一次再来看看。':delta>0?'哪一步帮你做得更好？把方法说给家人听。':delta<0?'试卷有难有易。选一道最想弄懂的题，一起找第一步。':'选个新情境，看看这次的方法还能不能用。',70,y+211,23,500,muted)
     const pts=g.items.slice(-10),xx=j=>pts.length===1?806:640+354*j/(pts.length-1),yy=r=>y+161-.86*rate45(r)
     for(let n=0;n<=2;n++)line(626,y+75+43*n,1006,y+75+43*n,'#dce7f6',2)
     pts.forEach((r,j)=>{if(j)line(xx(j-1),yy(pts[j-1]),xx(j),yy(r),blue,4)})
     pts.forEach((r,j)=>{dot(xx(j),yy(r),8,'white');dot(xx(j),yy(r),6,j===pts.length-1?jade:blue)})
     word('最近 '+pts.length+' 次得分率  ·  0–100%',818,y+195,19,500,muted,'center')
   })
   word('每一次尝试，都留下了下一步的线索。',540,h-162,36,700,ink,'center')
   word('起点、最近与最高均按本期得分率统计。进步按同科相邻两次比较。',540,h-103,23,500,muted,'center')
   word('目标达成 = 达标记录 / 设有目标的记录。试卷难度可能不同。',540,h-64,23,500,muted,'center')
   d.querySelector('#saveTrail45').onclick=()=>{
     canvas.toBlob(blob=>{
       if(!blob){d.querySelector(':scope > [role=status]').textContent='生成失败，请缩短时间范围后重试。';return}
       const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='家有同桌-盘点来时路-'+rows[0].date+'.png';a.click()
       setTimeout(()=>URL.revokeObjectURL(a.href),30000)
     },'image/png')
   }
 }
 let filter='',scope45=0
 function trend45(sub,history){
   const points=history.slice(0,10).reverse(),latest=points.at(-1),goal=goal45(sub)
   const goalNote=goal?'目标 '+goal.score+' / '+goal.max+'（'+rate45(goal)+'%）':'还没设置目标'
   const heading=`<div class="head45"><h2>${esc45(sub)} · 得分率</h2><small>${goalNote}</small></div>`
   if(!latest)return heading+'<p class="blank45">这段时间还没有这科成绩。录入一次就能看到得分率。</p>'
   const x=i=>points.length===1?256:42+432*i/(points.length-1)
   const y=v=>157-1.35*v
   const path=points.map((r,i)=>x(i)+','+y(rate45(r))).join(' ')
   const avg=round(points.reduce((v,r)=>v+100*r.score/r.max,0)/points.length)
   const best=Math.max(...points.map(rate45)),delta=compare(latest,history)
   const dot=(r,i)=>`<g><title>${r.date}　${r.score} / ${r.max}　${rate45(r)}%</title><circle cx="${x(i)}" cy="${y(rate45(r))}" r="4.5" fill="#245ce4" stroke="white" stroke-width="2"/>
     ${points.length<=6||i===points.length-1||i%2===0&&i!==points.length-2?`<text x="${x(i)}" y="179" text-anchor="middle">${r.date.slice(5).replace('-','/')}</text>`:''}</g>`
   return heading+`<div class="stats45"><span>最近一次<b>${rate45(latest)}%</b></span><span>近 ${points.length} 次平均<b>${avg}%</b></span><span>最高<b>${best}%</b></span></div>
    <svg class="trend45" viewBox="0 0 508 190" role="img" aria-label="${esc45(sub)}得分率，按考试日期依次为 ${points.map(r=>rate45(r)+'%').join('、')}">
      <defs><linearGradient id="ink45" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#4785ff" stop-opacity=".23"/><stop offset="1" stop-color="#4785ff" stop-opacity=".02"/></linearGradient></defs>
      ${[100,75,50,25,0].map(v=>`<text x="33" y="${y(v)+4}" text-anchor="end">${v}%</text><path d="M42 ${y(v)}H478" stroke="#e5ebf5"/>`).join('')}
      ${points.length>1?`<polygon points="42,157 ${path} 474,157" fill="url(#ink45)"/><polyline points="${path}" fill="none" stroke="#245ce4" stroke-linejoin="round" stroke-width="2.8"/>`:''}
      ${goal?`<path d="M42 ${y(rate45(goal))}H478" stroke="#d58712" stroke-width="1.8" stroke-dasharray="6 4"/>`:''}
      ${points.map(dot).join('')}
    </svg><small>${delta?'对比 '+delta.prev.date+'　'+delta.mark:'再录入一次同科成绩，就能比较变化。'}${goal?'　金色虚线为当前目标。':''}</small><p class="next45">${!delta?'先记下这次的好方法，下回试着再用一次。':delta.value>0?'比上一次更进一步！哪一步是你自己想出来的？':delta.value<0?'试卷有难有易。挑一道最想弄懂的题，先找出你会的那一步。':'这次和上次一样稳。试着换一道题，看看方法能不能用。'}</p>`
 }
 function panel45(id,title,body){
   const d=document.createElement('dialog')
   d.className='gradeDlg45';d.id=id;d.setAttribute('aria-labelledby',id+'Title')
   d.innerHTML=`<div class="head45"><h2 id="${id}Title">${title}</h2><button type="button" data-close45>关闭</button></div>${body}<p role="status"></p>`
   d.querySelector('[data-close45]').onclick=()=>d.close()
   d.onclose=()=>d.remove()
   document.body.append(d);d.showModal()
   return d
 }
 function targets45(){
   const d=panel45('targetBox45','各科目标',`<p>为每科设置想达到的分数。不同满分按得分率换算，达到或超过就报喜。新目标从下次录入起生效，清空目标分即可取消。</p>
   <form>${schoolSubjects45().map((s,i)=>{
     const t=goal45(s)
     return `<div class="tar45"><b>${s}</b><input aria-label="${s}目标分" name="t${i}" type="number" step=".01" min=".01" max="99999" placeholder="目标分" value="${t?.score??''}"> / <input aria-label="${s}满分" name="m${i}" type="number" step=".01" min=".01" max="99999" value="${t?.max??100}"></div>`
   }).join('')}<button class="green">保存目标</button></form>`)
   d.querySelector('form').onsubmit=e=>{
     e.preventDefault()
     const f=new FormData(e.target),changes={}
     for(const [i,s] of schoolSubjects45().entries()){
       const score=+f.get('t'+i),max=+f.get('m'+i)
       if(score&&(!max||score>max)){d.querySelector(':scope > [role=status]').textContent=s+'的目标分不能超过满分。';return}
       changes[choose45()+'-'+s]=score?{score,max}:null
     }
     Object.assign(get11('targets45'),changes);save();d.close();show();$('scoreMsg23').textContent='目标已更新，下次录入时生效。'
   }
 }
 async function commit45(arr,source,batch,oldKey='',base=get11('scores23')){
   const bag={...base}
   const replace=arr.filter(x=>bag[x.key]&&x.key!==oldKey&&(bag[x.key].score!==x.score||bag[x.key].max!==x.max))
   if(oldKey&&arr.some(x=>x.key!==oldKey&&bag[x.key]))throw Error('这一场已有该科成绩。请核对日期、场次和学科。')
   const changed=arr.filter(({key,score,max,defaultMax98})=>bag[key]?.score!==score||bag[key]?.max!==max||(bag[key]?.defaultMax98&&!defaultMax98))
   // A parent may enter the score before the paper arrives. Link the scan
   // atomically without replacing the earlier achievement or issuing it twice.
   const attach=arr.filter(r=>{
     const prior=bag[r.key]
     return prior&&r.paper45!==undefined&&(prior.paper45||'')!==r.paper45&&!changed.includes(r)
   })
   if(!changed.length&&!attach.length)throw Error('这些成绩已记录，无需重复导入。')
   for(const row of arr){
     const id=row.paper45
     if(!id)continue
     if(Object.entries(base).some(([k,v])=>k!==oldKey&&k!==row.key&&v?.paper45===id)||
        arr.some(x=>x!==row&&x.paper45===id))throw Error('这份试卷已关联另一条成绩。请从「我的试卷」打开原成绩修改，或先取消关联。')
     const prior=base[oldKey||row.key]
     if(prior?.paper45&&prior.paper45!==id&&!confirm('这条成绩已关联其他试卷，确认更换吗？两份原卷都会保留。'))return false
   }
   if(changed.length&&(batch||replace.length)&&!confirm('保存到'+choose45()+'，共 '+changed.length+' 条成绩'+(replace.length?'，其中替换同场同科 '+replace.length+' 条':'')+'，确定继续？'))return false
   const old=bag[oldKey]
   if(oldKey&&oldKey!==arr[0].key)bag[oldKey]=null
   for(const {key,...r} of changed){
     const prior=bag[key]||old
     if(prior?.rawId97&&!r.rawId97)r.rawId97=prior.rawId97
     const target45=prior&&prior.subject===r.subject?prior.target45||null:goal45(r.subject)
     bag[key]={...r,grade45:choose45(),target45,rev45:crypto.randomUUID(),source45:source||prior?.source45||'手动录入',paper45:r.paper45??prior?.paper45??''}
   }
   memo45=null
   const now=records(choose45(),bag)
   for(const x of changed){
     const prev=compare(x,now)?.prev
     bag[x.key].from45=resultRev45(prev)||prev?.key||''
   }
   memo45=null
   const changes=Object.fromEntries(changed.map(({key})=>[key,bag[key]]))
   if(oldKey&&oldKey!==arr[0].key)changes[oldKey]=null
   for(const {key,paper45} of attach)changes[key]={...bag[key],paper45,rev45:crypto.randomUUID(),resultRev45:resultRev45(bag[key])||''}
   await saveScores48(base,changes)
   if(attach.length&&!changed.length){
     if($('grades45'))draw45()
     tip(attach.some(r=>r.paper45)?'试卷已关联到原成绩，未重复计分。':'已取消关联，原卷和成绩都保留。')
     return true
   }
   const wins=gains45().filter(w=>changed.some(x=>x.key===w.row.key))
   filter=changed.length===1&&!changed[0].rawId97?changed[0].subject:'';scope45=0
   const msg='已记录 '+changed.length+' 条成绩。'+(wins.length?'下次打开首页可收取成绩喜报。':'')
   if($('grades45')){show();$('scoreMsg23').textContent=msg}else tip(msg)
   return true
 }
 // Keep unverified school marks out of percentages, rewards and weekly comparisons.
 function schoolRows97(level,all){
   if(student24.active()||guard29.visitor||!guard29.saved()||guard29.blocked||typeof remember==='undefined')return []
   const source=remember['37cbb96c80e6ba4147df8364c21a5311639cceb28e73a9304c49a66d41221134']||{}
   const rows=[]
   for(const [key,x] of Object.entries(source)){
     if(!x||x.grade45!==level)continue
     const saved=all.find(v=>v.rawId97===key)||all.find(v=>!v.rawId97&&x.subject&&v.date===x.date&&v.subject===x.subject&&v.exam47===x.exam47&&v.score===x.score)
     rows.push({...x,rawId97:key,subject:saved?.subject||x.subject,saved})
   }
   return rows.sort((a,b)=>b.date.localeCompare(a.date))
 }
 function schoolDetail97(rows,level){
   const groups=new Map()
   rows.forEach((x,i)=>{
     const group=x.date+'　'+x.exam47
     if(!groups.has(group))groups.set(group,[])
     const canAdd=!x.subject||schoolSubjects45().includes(x.subject)
     const rank=[x.classRank?'班排 '+x.classRank:'',x.schoolRank?'校排 '+x.schoolRank:'',x.level?'等级 '+x.level:''].filter(Boolean).join(' · ')
     const max=x.saved?.max||x.max||(canAdd&&x.score<=100?100:'')
     const assumed=x.saved?x.saved.defaultMax98:!x.max&&max===100
     const action=canAdd?'<button type="button" data-fill97="'+i+'">'+(x.saved?'修改':x.subject?'核对成绩':'补学科')+'</button>':'原始分'
     const detail=[rank,assumed?'默认满分':null,x.saved&&x.saved.score!==x.score?'核对后 '+x.saved.score+' 分':null].filter(Boolean).join(' · ')
     groups.get(group).push(`<div class="mark97"><span>${esc45(x.subject||'学科待核')}　<b>${esc45(x.score)}</b>${max?' / '+esc45(max):''}</span>
       <small>${esc45(detail)}</small><span>${action}</span></div>`)
   })
   const panel=document.createElement('div')
   panel.className='marks98'
   panel.innerHTML=[...groups].map(([name,marks])=>'<div class="exam97"><b>'+esc45(name)+'</b>　'+(window.received97?.count()?'<button type="button" data-view97="'+esc45(name.slice(0,10))+'">查看原图</button>':'')+marks.join('')+'</div>').join('')
   panel.onclick=e=>{
     if(student24.active()||guard29.visitor||!guard29.saved()||guard29.blocked)return
     const btn=e.target.closest('button')
     if(!btn)return
     if(btn.dataset.view97)return window.received97?.open(btn.dataset.view97)
     const x=rows[Number(btn.dataset.fill97)]
     if(!x)return
     year45=level
     if(x.saved)return edit45([x.saved],'',x.saved.key)
     edit45([{...x,max:x.max??''}],'学校成绩单','','','未注明满分时默认 100 分，可按试卷修改。请核对学科和得分。')
   }
   return panel
 }
 function schoolMarks97(all,from){
   const old=$('report98'),expanded=$('school97')?.open
   old?.remove()
   if(student24.active()||guard29.visitor||!guard29.saved()||guard29.blocked)return false
   const level=choose45(),raw=schoolRows97(level,all)
   if(!raw.length&&!all.length)return false
   const within=r=>!scope45||r.date>=from
   const rows=raw.filter(x=>within(x)&&(!filter||x.subject===filter))
   const latest=new Map()
   for(const x of [...raw.filter(x=>!x.saved),...all]){
     if(!within(x)||!x.subject||x.subject==='总分')continue
     if(!latest.has(x.subject)||latest.get(x.subject).date<x.date){
       latest.set(x.subject,x.max||x.score>100?x:{...x,max:100,defaultMax98:true})
     }
   }
   const panel=document.createElement('section')
   panel.id='report98'
   const cards=[...latest.values()].sort((a,b)=>schoolSubjects45().indexOf(a.subject)-schoolSubjects45().indexOf(b.subject))
   if(!cards.length&&!rows.length)return false
   const unknown=rows.filter(x=>!x.subject).length
   panel.innerHTML=`<h2>各科最近一次成绩</h2>
     <div class="subjects98">${cards.map(x=>`<button type="button" data-latest98="${esc45(x.subject)}" aria-pressed="${x.subject===filter}">
       <span>${esc45(x.subject)}</span><b>${esc45(x.score)}<small>${x.max?' / '+esc45(x.max):' 分'}</small></b>
       <small>${esc45(x.date)} · ${x.defaultMax98?'默认':x.max?'已录入':'满分待填'}</small></button>`).join('')}</div>
     <p class="hint97">点学科看历次成绩，再点一次看全部。单科满分默认 100 分，点「修改」可调整。总分单列，学科待核的记录暂不统计。</p>
     <details id="school97"><summary>${esc45(filter||'学校成绩单')} · ${new Set(rows.map(x=>x.date+'|'+x.exam47)).size} 场 · ${rows.length} 条原始记录${unknown?' · '+unknown+' 条学科待核':''}　查看各场分数和排名</summary></details>`
   if(!raw.length)panel.querySelector('.hint97').textContent='点学科筛选单科成绩，再点一次看全部。未注明满分的单科默认按 100 分计算，可在下方修改。'
   const details=panel.querySelector('details')
   details.hidden=!rows.length
   details.open=!!filter||!!expanded
   details.append(schoolDetail97(rows,level))
   panel.querySelectorAll('[data-latest98]').forEach(btn=>btn.onclick=()=>{
     filter=filter===btn.dataset.latest98?'':btn.dataset.latest98
     $('showSubject23').value=filter
     draw45()
     $('report98')?.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
   })
   $('insight45').before(panel)
   return !!rows.length
 }
 function draw45(page=0){
   const all=records(),from=new Date();from.setDate(from.getDate()-scope45+1)
   const hasMarks=schoolMarks97(all,fmt(from))
   const list=all.filter(r=>!scope45||r.date>=fmt(from))
   const sub=filter||list[0]?.subject||subjects[0]
   const group=list.filter(r=>r.subject===sub)
   $('chart45').innerHTML=trend45(sub,group)
   $('target46').innerHTML=cockpit46.score(group[0],goal45(sub),esc45(sub))
   const latest=schoolSubjects45().map(s=>list.find(r=>r.subject===s)).filter(Boolean)
   $('bars45').innerHTML=latest.map(r=>`<button data-sub45="${r.subject}" aria-pressed="${r.subject===sub}"><span>${r.subject}</span><i><u style="width:${rate45(r)}%"></u></i><b>${rate45(r)}%</b></button>`).join('')||'<p class="blank45">录入成绩后，可以在这里查看各科最近一次的得分率。</p>'
   $('bars45').querySelectorAll('button').forEach(b=>b.onclick=()=>{filter=b.dataset.sub45;$('showSubject23').value=filter;draw45()})
   const visible=filter?group:list
   $('export45').textContent='导出筛选结果（'+visible.length+'）'
   $('export45').disabled=!visible.length
   $('export45').onclick=()=>download45(visible)
   $('allExport48').textContent='导出'+choose45()+'全部（'+all.length+'）'
   $('allExport48').disabled=!all.length
   insight45(visible)
   const rawOnly=hasMarks&&!visible.length
   $('insight45').hidden=rawOnly
   $('chart45').parentElement.hidden=rawOnly
   if(hasMarks)$('measure45').textContent='下方按已录入的单科成绩统计，修改满分后会重新计算。'
   $('count45').textContent=visible.length+' 条'
   $('scoreList23').innerHTML=visible.slice(page*20,page*20+20).map(r=>{
     const delta=compare(r,all),win=win45(r,all)
     const tags=[win?.full?'满分':'',win?.met?'达标':'',delta?.mark||'首次记录'].filter(Boolean).join(' · ')
     return `<div class="item45"><div><b>${esc45(r.subject)}</b><small>${r.date} · ${esc45([r.type47,r.exam47,r.source45||'手动录入'].filter(Boolean).join(' · '))}</small>${scoreLink99(r)}</div>
     <div><b>${r.score} / ${r.max}</b><small>${r.defaultMax98?"默认满分 · ":""}得分率 ${rate45(r)}%${r.target45?' · 目标 '+rate45(r.target45)+'%':''}</small></div>
     <div>${win?`<button class="win45" data-win="${esc45(r.key)}">${tags} · 喜报</button>`:esc45(tags)}</div>
     <div class="row"><button data-fix="${esc45(r.key)}">修改</button><button data-remove="${esc45(r.key)}">删除</button></div></div>`
   }).join('')||(rawOnly?'<p>可在上方成绩单补充学科或核对原始分。</p>':'<p>没有符合条件的记录。可调整日期范围或录入成绩。</p>')
   pages45($('scoreList23'),visible.length,page,20,j=>{draw45(j);$('scoreList23').scrollIntoView({block:'center'})})
   const shown=get11('scores23')
   $('scoreList23').onclick=async e=>{
     const b=e.target.closest('button');if(!b)return
     const key=b.dataset.view99||b.dataset.win||b.dataset.fix||b.dataset.remove,r=all.find(x=>x.key===key)
     if(!r)return
     if(b.dataset.win)return show45([win45(r,all)])
     if(b.dataset.view99)return viewPaper99(r)
     if(b.dataset.fix)return edit45([r],'',r.key)
     if(confirm('删除 '+r.date+' 的'+r.subject+'成绩？图表和喜报会一起更新。')){
       b.disabled=true
       try{
         await saveScores48(shown,{[key]:null});memo45=null
         if($('grades45')){show();$('scoreMsg23').textContent='已删除这条成绩。'}
       }catch(error){if($('scoreMsg23'))$('scoreMsg23').textContent=error.message}
       finally{b.disabled=false}
     }
   }
 }
 function show(){
   if(!$('grades45')){year45='';filter='';scope45=0}
   ui11('scoresPage23',`<div id="grades45">
    <div class="tools11"><h1>成绩管理</h1><div class="actions64">
     <button id="add45" class="green">＋ 录入成绩</button>
     ${more64('导入成绩','<button id="import45">表格导入</button><button id="read45">截图 / 扫卷</button>')}
     ${more64('更多',`<button id="goal45">各科目标</button><button id="peek45">${gains45().length?'查看喜报':'预览喜报'}</button>`)}
     </div></div>
    <div class="row"><select aria-label="成绩年级" id="year45">${gradeOptions45(choose45())}</select><select aria-label="筛选学科" id="showSubject23"><option value="">全部学科</option>${opts(schoolSubjects45(),filter)}</select>
     <select id="time45" aria-label="成绩日期范围">${[0,30,90,180,365].map(n=>`<option value="${n}" ${n===scope45?'selected':''}>${n?'近 '+n+' 天':'全部时间'}</option>`).join('')}</select>
     <button type="button" id="trail45">盘点来时路　↗</button><small id="measure45"></small></div>
    <div class="drop97">可直接拖入一张成绩截图、PDF 或一份 Excel / CSV 表格，核对后保存。</div><p id="scoreMsg23" role="status"></p>
    <div id="insight45"></div><div class="graphs45"><section id="chart45"></section><section><h2>各科最近一次得分率</h2><div id="target46"></div><div id="bars45"></div></section></div>
    <section><div class="head45"><h2>单科成绩 <small id="count45"></small></h2><div class="row"><button id="export45">导出筛选结果</button><button id="allExport48">导出本年级全部</button><button onclick="openPath13('review')">学习复盘</button></div></div>
    <div id="scoreList23"></div></section></div>`)
   verifyScores48()
   $('year45').onchange=e=>{year45=e.target.value;show()}
   $('showSubject23').value=filter
   $('showSubject23').onchange=e=>{filter=e.target.value;draw45()}
   $('time45').onchange=e=>{scope45=+e.target.value;draw45()}
   $('goal45').onclick=targets45;$('peek45').onclick=view45
   $('add45').onclick=()=>edit45([{date:fmt(new Date()),subject:filter||subjects[0],max:goal45(filter||subjects[0])?.max||100}],'手动录入')
   $('import45').onclick=table45;$('read45').onclick=reader45
   $('allExport48').onclick=()=>download45(records(),'各科')
   draw45()
 }
  function new47(type47) {
    year45=''
    edit45([{date:fmt(new Date()),subject:subjects[0],max:100,type47}],'手动录入')
  }
  async function scanPaper45(file,subject,id){
    const paper=all.find(o=>o.id===id)
    if(!paper)return
    year45=meta(paper).grade||profileGrade45()
    const d=panel45('scanPaper45','核对试卷得分','<p>试卷已导入。正在本机读取首页得分…</p>')
    const controller=new AbortController()
    d.addEventListener('close',()=>controller.abort(),{once:true})
    const timer=setTimeout(()=>controller.abort(),55000)
    let result
    try{result=await scan45(file,true,controller.signal)}
    catch{result={rows:[]}}
    finally{clearTimeout(timer)}
    if(d.open){
      d.close()
      review45(result,true,subject,id)
    }
  }
  return { show, share, review, compare, parse, mount45, rows47:records,schoolRows97,schoolDetail97, new47, scanPaper45, paperMark99, mark99, full99, protect99, matching99 }
})()

// Defer probing until a card approaches the viewport. Keep at most two probes alive.
const duration23 = (() => {
  const indexed32 = {}
  const cache = new Map(),
    pending = new Map(),
    running = new Map()
  function clock(n) {
    if (!Number.isFinite(n) || n <= 0) return '时长未知'
    const s = Math.max(1, Math.round(n))
    return [s >= 3600 ? Math.floor(s / 3600) : null, Math.floor(s / 60) % 60, s % 60]
      .filter((t) => t !== null)
      .map((x) => String(x).padStart(2, '0'))
      .join(':')
  }
  const key = (url) => url + '#' + (typeof clipVersion !== 'undefined' ? clipVersion : '')
  const write = (node, n) => {
    node.textContent = clock(n)
    node.title = '视频时长 ' + clock(n)
    node.setAttribute('aria-label', node.title)
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target: node, isIntersecting } of entries) {
        const url = node.dataset.duration
        if (!isIntersecting) {
          pending.get(url)?.delete(node)
          continue
        }
        observer.unobserve(node)
        if (cache.has(key(url))) write(node, cache.get(key(url)))
        else if (running.has(url)) running.get(url).add(node)
        else {
          if (!pending.has(url)) pending.set(url, new Set())
          pending.get(url).add(node)
        }
      }
      pump()
    },
    { rootMargin: '240px' },
  )
  function pump() {
    while (running.size < 2 && pending.size) {
      const [url, set] = pending.entries().next().value
      pending.delete(url)
      if (![...set].some((n) => n.isConnected)) continue
      const v = document.createElement('video'),
        id = key(url)
      running.set(url, set)
      const finish = () => {
        clearTimeout(timer)
        v.onloadedmetadata = v.onerror = null
        const n = v.duration
        if (Number.isFinite(n) && n > 0) cache.set(id, n)
        for (const node of set) if (node.isConnected) write(node, n)
        v.removeAttribute('src')
        v.load()
        running.delete(url)
        pump()
      }
      const timer = setTimeout(finish, 12000)
      v.preload = 'metadata'
      v.muted = true
      v.onloadedmetadata = finish
      v.onerror = finish
      v.src = url
    }
  }
  function label(path) {
    const id = path.startsWith('/api/video/') ? path.slice(11) : ''
    const value = cache.get(key(path)) || (id && clipVersion === indexed32.version ? indexed32.seconds[id] : 0)
    if (Number.isFinite(value) && value > 0)
      return `<span class="length23" aria-label="视频时长 ${clock(value)}">${clock(value)}</span>`
    return `<span class="length23" data-duration="${H(path)}">待读取时长</span>`
  }
  function observe(area) {
    if (!area) return
    area.querySelectorAll('[data-duration]').forEach((node) => observer.observe(node))
  }
  function clear() {
    observer.disconnect()
    pending.clear()
  }
  document.addEventListener(
    'loadedmetadata',
    (e) => {
      const v = e.target
      if (v.tagName !== 'VIDEO' || !v.closest('#videoPane,#fMovie,#jPlay,#stage23') || !Number.isFinite(v.duration))
        return
      let tag = v.parentElement.querySelector('.length23')
      if (!tag) {
        tag = document.createElement('span')
        tag.className = 'length23'
        v.after(tag)
      }
      write(tag, v.duration)
    },
    true,
  )
  return { clock, label, observe, clear }
})()

// One family record, with optional local student sign-in. Never persist the active session.
ids11.student24 = '8a60951141f16685515acbbcbdfcd51e6271074a6950e7ac74d2679a55ed0abf'
const student24 = (() => {
  const id = ids11.student24
  const profile = () => get11('student24').profile
  const channel = typeof BroadcastChannel === 'function' ? new BroadcastChannel('family-study-24') : null
  let session = null,
    misses = 0,
    waitUntil = 0,
    unlock28 = null
  function begin28() {
    if (!profile()) return
    return new Promise((resolve) => {
      unlock28 = resolve
      lock28()
    })
  }
  function done28() {
    if (unlock28) {
      unlock28()
      unlock28 = null
    }
  }
  const active = () => !!session && session === profile()?.salt
  const mode = () => (active() ? 'student' : 'parent')
  const title = (m) => (m === 'student' ? '学生自助' : '家长辅导')
  const rate = (m) => (m === 'student' ? 1.5 : 1)
  const rules = () =>
    active()
      ? '学生自助 · 独立复述并答对得 3 星，隔日回忆和变式各 1.5 星。'
      : '家长辅导 · 独立复述并答对得 2 星，隔日回忆和变式各 1 星。'
  function cue(parent, student) {
    return `<span data-parent24="${H(parent)}" data-student24="${H(student)}">${H(active() ? student : parent)}</span>`
  }
  function preferences() {
    const p = profile()
    return `<section class="mode24" id="modePrefs24" aria-label="学习模式">
    <div><h2>学习模式 <small>${active() ? '学生自助 · 1.5 倍' : '家长辅导 · 默认'}</small></h2>
    <p>${active() ? H(p.name) + '，先自己试一试。独立复述并通过检测可得 3 星。' : p ? '学生入口已开启。' + H(p.name) + ' 单独登录后，本次学习获得 1.5 倍证据星。' : '平时由家长辅导。开启学生入口后，孩子可以单独登录，自助学习得 1.5 倍证据星。'}</p></div>
    <div class="row">${active() ? '<button class="green" onclick="student24.exit()">退出自助学习</button>' : p ? '<button class="green" onclick="student24.open()">学生登录</button><button onclick="student24.open(\'off\')">关闭入口</button>' : '<button class="green" onclick="student24.open(\'setup\')">开启学生自助学习</button>'}</div>
   </section>`
  }
  let previousMode73='parent'
  function render() {
    const changed73=previousMode73!==mode()
    previousMode73=mode()
    if(changed73&&navReady13)window.familyDraft73.switchRole()

    portal25.identity()
    if ($('source26')) refRoute26(location.hash.slice(1))
    const btn = $('mode24'),
      p = profile(),
      on = active()
    btn.hidden = !p
    btn.classList.toggle('studying24', on)
    btn.textContent = on ? '自助 ×1.5' : '学生登录'
    btn.title = on ? p.name + ' · 退出自助学习' : '学生登录 · 进入自助学习'
    btn.setAttribute('aria-label', btn.title)
    btn.onclick = () => (on ? exit() : open())
    if ($('modePrefs24')) $('modePrefs24').outerHTML = preferences()
    if ($('rules24')) $('rules24').textContent = rules()
    if (navReady13 && view === 'wishPage23') reward23.show()
    if (navReady13 && $('coach29')) coach29.show(current13)
    document
      .querySelectorAll('[data-student24]')
      .forEach((b) => (b.textContent = on ? b.dataset.student24 : b.dataset.parent24))
    if ($('nmsg') && !agent23.preview) $('nmsg').textContent = on ? '先自己试试，卡住再看提示。' : '已回到家长辅导'
    document.querySelectorAll('.nRate').forEach((b, i) => (b.textContent = labels()[i]))
  }
  const labels = () =>
    active() ? ['我独立答对了', '看提示后答对', '再试一次'] : ['独立答对', '提示后答对', '再讲一次']
  // An enabled student entry requires a fresh identity decision each time a page opens.
  function verifyParent28(required = false) {
    const p = profile()
    if (!p) return Promise.resolve(true)
    if ($('parentCheck28')) return Promise.resolve(false)
    const migrate = !p.parentSalt || !p.parentProof
    return new Promise((resolve) => {
      const d = document.createElement('dialog')
      d.className = 'box23'
      d.id = 'parentCheck28'
      d.setAttribute('aria-label', '身份验证')
      if (required) d.dataset.lock = 'yes'
      d.innerHTML = `<form autocomplete="off"><h2>${migrate ? '补设家长码' : required ? '选择学习身份' : '切回家长辅导'}</h2>
       <p>${migrate ? '本机原先只有学生登录码。请家长先补设独立的家长码。' : required ? '学生请用自己的登录码。家长输入家长码后可以管理设置和证据星。' : '请家长输入家长码。取消后继续自助学习。'}</p>
       <label>${migrate ? '新家长码' : '家长码'}<input name="parent" type="password" inputmode="numeric" required pattern="[0-9]{6,12}" maxlength="12" autocomplete="off" placeholder="6 至 12 位数字"></label>
       ${migrate ? '<label>确认家长码<input name="confirm" type="password" inputmode="numeric" required maxlength="12" autocomplete="off"></label>' : ''}
       <p role="alert"></p><div class=row><button class="green" type="submit">${migrate ? '保存家长码' : '进入家长辅导'}</button>
       ${required ? (migrate ? '' : '<button type="button" data-self>学生登录</button>') : '<button type="button" data-cancel>取消</button>'}</div></form>`
      document.body.append(d)
      const form = d.querySelector('form'),
        err = d.querySelector('[role=alert]'),
        confirmBtn = d.querySelector('.green')
      let ok = false,
        student = false
      d.oncancel = (e) => {
        if (required) e.preventDefault()
      }
      d.onclose = () => {
        form.reset()
        d.remove()
        if (ok) done28()
        if (student) open('locked')
        else if (required && !ok) verifyParent28(true)
        resolve(ok)
      }
      d.querySelector('[data-cancel]')?.addEventListener('click', () => d.close())
      d.querySelector('[data-self]')?.addEventListener('click', () => {
        student = true
        d.close()
      })
      form.onsubmit = async (e) => {
        e.preventDefault()
        if (confirmBtn.disabled) return
        if (Date.now() < waitUntil) {
          err.textContent = '请稍后再试。'
          return
        }
        const code = form.elements.namedItem('parent').value
        confirmBtn.disabled = true
        try {
          if (migrate) {
            if (code !== form.elements.namedItem('confirm').value) {
              err.textContent = '两次家长码不一致。'
              return
            }
            if ((await verifier(code, p.salt)) === p.proof) {
              err.textContent = '家长码不能和学生登录码相同。'
              return
            }
            const parentSalt = crypto.randomUUID()
            const updated = { ...p, parentSalt, parentProof: await verifier(code, parentSalt) }
            if (!d.open) return
            await api('progress', { [id]: { profile: updated } })
            setProfile(updated)
            channel?.postMessage('profile')
          } else if ((await verifier(code, p.parentSalt)) !== p.parentProof) {
            if (++misses >= 5) {
              misses = 0
              waitUntil = Date.now() + 30000
            }
            err.textContent = waitUntil > Date.now() ? '请 30 秒后重试。' : '家长码不对，请重新输入。'
            form.elements.namedItem('parent').value = ''
            return
          }
          if (!d.open) return
          misses = waitUntil = 0
          if(!window.familyDraft73.allow())return
          ok = true
          session = null
          render()
          d.close()
        } catch {
          err.textContent = '验证未完成，请检查本机服务后重试。'
        } finally {
          confirmBtn.disabled = false
        }
      }
      d.showModal()
    })
  }
  function lock28() {
    if (profile() && !active() && !$('login24') && !$('parentCheck28')) verifyParent28(true)
  }
  async function exit() {
    if (await verifyParent28()) tip('已验证，继续由家长辅导。')
  }

  function setProfile(p) {
    if (p?.salt !== session) session = null
    remember[id] = { profile: p }
    prev[id] = { profile: p }
    render()
  }
  if (channel)
    channel.onmessage = async (e) => {
      if (e.data?.visits) {
        const rows = get11('visits23'),
          before = (prev[ids11.visits23] ??= {})
        for (const [k, v] of Object.entries(e.data.visits)) {
          // Opening a question and grading it can share the same millisecond.
          const local = rows[k]
          if (!local || local.time < v.time || (local.time === v.time && v.earned && !local.earned))
            before[k] = rows[k] = v
        }
        return
      }
      if (e.data !== 'profile') return
      session = null
      $('login24')?.close()
      render()
      try {
        setProfile((await api('state')).progress[id]?.profile || null)
        lock28()
      } catch {
        tip('学生入口已变更，请刷新页面。')
      }
    }
  // The PIN stays in this page. The household database stores a salt and verifier only.
  async function verifier(pin, salt) {
    const buf = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', buf.encode(pin), 'PBKDF2', false, ['deriveBits'])
    const bits = await crypto.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: buf.encode(salt), iterations: 600000 },
      key,
      256,
    )
    return btoa(String.fromCharCode(...new Uint8Array(bits)))
  }
  function open(action = 'login') {
    if (active() || $('login24')) return
    const p = profile(),
      setup = action === 'setup',
      off = action === 'off'
    if (setup === !!p) return
    const locked = action === 'locked'

    const d = document.createElement('dialog')
    if (locked) d.dataset.lock = 'yes'
    d.id = 'login24'
    d.setAttribute('aria-labelledby', 'heading24')
    d.innerHTML = `<form autocomplete="off">
     <h2 id="heading24">${setup ? '开启学生自助学习' : off ? '关闭学生入口？' : '学生登录'}</h2>
     <p>${setup ? '为这个家庭档案设置一个学生登录码。开启后仍默认由家长辅导。' : off ? '关闭后将清除登录码，已得证据星、徽章和学习记录全部保留。以后可重新开启。' : '你好，' + H(p.name) + '！登录后通过复述和检测可获得 1.5 倍证据星。'}</p>
     ${setup ? `<label>学生昵称<input name="student" required maxlength="16" value="${H((pupil27.read().name || '').slice(0, 16))}" placeholder="请输入昵称"></label>` : ''}
     ${off ? '' : '<label>学生登录码<input name="pin" type="password" inputmode="numeric" required pattern="[0-9]{6,12}" maxlength="12" autocomplete="off" placeholder="6 至 12 位数字"></label>'}
     ${setup ? '<label>再次输入登录码<input name="again" type="password" inputmode="numeric" required maxlength="12" autocomplete="off" placeholder="请再输入一次"></label>' : ''}
     ${setup ? '<label>家长码<input name="parent" type="password" inputmode="numeric" required pattern="[0-9]{6,12}" maxlength="12" autocomplete="off" placeholder="与学生登录码不同"></label><label>确认家长码<input name="parentAgain" type="password" inputmode="numeric" required maxlength="12" autocomplete="off"></label>' : ''}
     <small>${off ? '其他已打开的自助学习页面也会退出。' : setup ? '家长码用于返回家长模式，请妥善保存。' : '与家长辅导共用学习记录和证据星。仅本页有效，刷新或重新打开时需再次验证。'}</small>
     <div role="alert"></div><footer><button type="button">取消</button><button class="green" type="submit">${setup ? '保存并开启' : off ? '确认关闭' : '登录并自助学习'}</button></footer>
   </form>`
    document.body.append(d)
    const f = d.querySelector('form'),
      err = f.querySelector('[role=alert]'),
      submit = f.querySelector('[type=submit]')
    f.querySelector('[type=button]').onclick = () => d.close()
    d.onclose = () => {
      f.reset()
      d.remove()
      if (locked && !active()) lock28()
      else if (locked) done28()
    }
    f.onsubmit = async (e) => {
      e.preventDefault()
      if (submit.disabled) return
      const name = f.elements.student?.value.trim(),
        pin = f.elements.pin?.value
      if (setup && !name) {
        err.textContent = '请填写学生昵称。'
        return
      }
      if (setup && pin !== f.elements.again.value) {
        err.textContent = '两次登录码不一致，请再输入一次。'
        return
      }
      const code = f.elements.namedItem('parent')?.value
      if (setup && code !== f.elements.parentAgain.value) {
        err.textContent = '两次家长码不一致。'
        return
      }
      if (setup && code === pin) {
        err.textContent = '家长码不能和学生登录码相同。'
        return
      }
      if (!setup && !off && Date.now() < waitUntil) {
        err.textContent = '请在 ' + Math.ceil((waitUntil - Date.now()) / 1000) + ' 秒后重试。'
        return
      }
      submit.disabled = true
      err.textContent = ''
      try {
        const salt = setup ? crypto.randomUUID() : p.salt
        const proof = off ? null : await verifier(pin, salt)
        if (!off && !setup && proof !== p.proof) {
          if (++misses >= 5) {
            waitUntil = Date.now() + 30000
            misses = 0
          }
          err.textContent = waitUntil > Date.now() ? '多次输入有误，请 30 秒后重试。' : '登录码不对，请再试一次。'
          f.elements.pin.value = ''
          f.elements.pin.focus()
          return
        }
        await writes
        await navigator.locks.request('tutor-identity-24', async () => {
          if (!d.open) return
          const state = (await api('state')).progress,
            remote = state[id]?.profile || null
          if (!d.open) return
          if (remote?.salt !== p?.salt) {
            setProfile(remote)
            d.close()
            tip('学生入口已有变化，请重新操作。')
            return
          }
          if (setup || off) {
            const parentSalt = crypto.randomUUID()
            const profile = off
              ? null
              : { name, salt, proof, parentSalt, parentProof: await verifier(code, parentSalt) }
            if (!d.open) return
            await api('progress', { [id]: { profile } })
            setProfile(profile)
            channel?.postMessage('profile')
            tip(off ? '已关闭学生入口。' : '已开启，现在仍是家长辅导。孩子可点右上角头像，选择「自助学习」登录。')
          } else {
            if(!window.familyDraft73.allow())return
           session = salt
            render()
            if (
              navReady13 &&
              ['settings', 'ima', 'checkSettings', 'modelSettings', 'lessonSettings'].includes(current13)
            )
              openPath13('dashboard')
            tip('已进入学生自助学习，接下来获得 1.5 倍证据星。')
          }
          misses = 0
          waitUntil = 0
          d.close()
        })
      } catch {
        err.textContent = '未能连接本机学习档案，请在本机 Edge 中重试。'
      } finally {
        submit.disabled = false
      }
    }
    d.showModal()
  }
  // When two windows mark a question, preserve the original check-in and the first
  // correct attempt independently. A later rating may change progress but not its award.
  async function persist(delta) {
    const vid = ids11.visits23,
      rows = delta[vid]
    if (!rows || !navigator.locks || !profile()) return api('progress', delta)
    return navigator.locks.request('tutor-visits-24', async () => {
      const saved = (await api('state')).progress[vid] || {}
      for (const [key, value] of Object.entries(rows)) {
        const old = saved[key]
        if (!old?.first || !value?.first) continue
        const first = old.first <= value.first ? old : value
        const right = old.earned && (!value.earned || old.earned <= value.earned) ? old : value
        const merged = {
          ...(old.time > value.time ? old : value),
          first: first.first,
          firstMode: first.firstMode || 'parent',
          noCheck29: !!first.noCheck29,
          noRight29: !!right.noRight29,
          earned: right.earned,
          earnedMode: right.earned ? right.earnedMode || 'parent' : null,
          retryAt: old.retryAt || value.retryAt,
          corrected: old.corrected || value.corrected,
        }
        rows[key] = merged
        if (get11('visits23')[key] === value) prev[vid][key] = get11('visits23')[key] = merged
      }
      await api('progress', delta)
      channel?.postMessage({ visits: rows })
    })
  }
  window.addEventListener('pagehide', () => {
    session = null
  })
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) {
      render()
      lock28()
    }
  })
  return {
    preferences,
    render,
    open,
    exit,
    lock28,
    begin28,
    mode,
    active,
    rate,
    title,
    rules,
    labels,
    cue,
    persist,
  }
})()

function findPages13(term = '') {
  const box = el11('find13'),
    input = el11('navQuery13')
  if (!box.open) {
    box.showModal()
    input.value = ''
    input.focus()
  }
  const m = term.toLowerCase().trim()
  let links = [
    ...areas13,
    ...Object.entries(material14).map(([s, items]) => [s + '资料', null, null, items]),
    ['学习插件', null, null, [...learning20.routes, imaEntry22]],
    ['讲练', null, null, [guide14]],
  ]
    .map(([name, , , entries]) => {
      let items = entries.filter(([k, t]) =>
        (
          name +
          t +
          (m === 'ima' ? '' : k) +
          (learning20.aliases[k] || '') +
          ({
            tonight: '今晚备课 今晚备案 家长讲题 选题 家长辅导 逐题讲解 待复讲',
            songs: '原曲 音乐 热身',
            bank: '单词 词汇 ',
            jojo: '阅读 趣味文学',
            guide: '索引',
            climate: '地理',
            geometry: '数学 翻折',
            agents: 'AI链接 AI连接 Agent MCP',
            wishes: '积分 兑换 愿望 徽章 海报 勋章 成就',
            records: '学习打卡 打卡记录',
            scores: '各科成绩 目标 喜报 进步 嘉年华 表扬',
            review: '每周 每月 学期 总结 报告 分享',
            hardware: '高拍仪 硬件 麦克风 摄像头',
            dashboard: '首页 学习总览 仪表盘',
            todo: '代办 待处理 紧急 提醒',
            links: '官网 课程 账号 书签 学校 公众号 教材 出版社',
            skills: '技能 教学方法 辅导方法',
            modelSettings: '讲题模型 知识库 外部连接',
            checkSettings: '检测 诊断 全部自检',
            lessonSettings: '更多设置 自动发音 语速 复习计划',
            settings:
              '学习偏好 备份 家长显示名称 灰度 阅读 配色 主题 字号 学习模式 自助学习 学生登录 登陆 登录码 家长辅导 1.5倍',
            updates: '更新记录 版本历史 最近变化 新功能 changelog',
            films: '数学动画 几何 配音 动画课 第15周',
            apps: '应用中心 工具箱 资源中心 草稿纸 专注计时 我的菜单 常用工具',
            papers: '上传 照片 试卷 答案 PDF Word',
            questions: '拍照 截图 题干 录入',
            today: '首页 搜题 题目 题库',
            plan: '今日学习 周安排 笔记',
          }[k] || '')
        )
          .toLowerCase()
          .includes(m),
      )
      return items.length
        ? `<section><b>${name}</b><div class=tools11>${items.map(([k, t]) => bu11(t, `openPath13('${k}')`, k === current13)).join('')}</div></section>`
        : ''
    })
    .join('')
  portal25.suggest(input, m, links)
}
document.addEventListener('keydown', (ev) => {
  if (
    (ev.ctrlKey || ev.metaKey) &&
    ev.key.toLowerCase() === 'k' &&
    navReady13 &&
    (!document.querySelector('dialog[open]') || el11('find13').open)
  ) {
    ev.preventDefault()
    findPages13()
  }
})

function home11() {
  let d = day11(),
    words = spelling.words.map((x) => get11('my-spelling')[x.e]).filter(Boolean),
    items = [
      ...words,
      ...Object.values(get11('poem')).filter((x) => x?.due),
      ...Object.values(get11('math')).filter((x) => !x.ok),
      ...errorRows()
        .filter((x) => x.a.wrong)
        .map((x) => ({ due: x.a.due || d })),
    ],
    notes = get11('notes')
  items.push(...words13.map((k) => state13()[k]).filter((s) => s?.due))
  let due = items.filter((x) => x.due && x.due <= d).length
  return `<div class="new11 weekPlan14"><div class=tools11><h1>本周安排</h1>${bu11('▷ 听一段英语', 'openPath13("songs")', true)}<small>今天已练 ${words.filter((x) => x.last === d).length} 个词</small></div>
 ${
   opt11().review
     ? '<div class=week11>' +
       Array.from(
         { length: 7 },
         (_, n) =>
           `<button aria-pressed="${n === reviewDay15}" aria-label="${date11(d + n)}复习" onclick="review11(${n})">${
             n === 0
               ? '今天'
               : date11(d + n)
                   .replace('月', '/')
                   .replace('日', '')
           }<b>${n ? items.filter((x) => x.due === d + n).length : due}</b></button>`,
       ).join('') +
       '</div>'
     : ''
 }
 <label class=tools11>今日笔记 <input style="flex:1" placeholder="记下明天还要问的一句话" maxlength=360 value="${esc11(notes['n' + d])}" onchange="put11('notes','n'+day11(),this.value)"></label>${notes['n' + (d - 1)] ? '<small>昨天　' + esc11(notes['n' + (d - 1)]) + '</small>' : ''}</div>`
}
function review11(n = 0) {
  reviewDay15 = n
  let d = day11() + n,
    match = (x) => x?.due && (n ? x.due === d : x.due <= d)
  let a = spelling.words.filter((w) => match(get11('my-spelling')[w.e]))
  let p = poetry.poems
    .map((v, k) => (match(get11('poem')['p' + k]) ? bu11(v.name, 'poetry.open(' + k + ')') : ''))
    .join('')
  let m = Object.entries(get11('math'))
    .filter(([, v]) => !v.ok && match(v))
    .map(([k, v]) => {
      let t = { name: '数学' }
      return bu11(
        t.name,
        'math11.open(' +
          v.idx +
          ',-1,' +
          Math.max(
            0,
            t.qs.findIndex((q) => 'q' + q.id === k),
          ) +
          ')',
      )
    })
    .join(' ')
  let z = errorRows().filter((x) => x.a.wrong && match({ due: x.a.due || day11() }))

  const more = words13.filter((k) => match(state13()[k])).length,
    hasDue = !!(p || m || a.length || z.length || more)
  const tools = [
    bu11('间隔复测与保持验证', 'openPath13("study")'),
    z.length ? bu11('试卷错题 ' + z.length + ' 道', 'allMistakes()', true) : '',
    more
      ? bu11(
          '拓展听写 ' + more + ' 词',
          'startQuiz13(words13.filter(k=>state13()[k]?.due' + (n ? '===' : '<=') + d + '))',
        )
      : '',
    a.length ? bu11('课本拼写 ' + a.length + ' 词', 'spelling.menu("train",-1)') : '',
    n ? bu11('回到今天', 'review11()') : '',
  ].join('')
  ui11(
    'reviewPage13',
    `${home11()}<h2 class=dueTitle15>${date11(d)}复习安排</h2><p>隔周保持只看独立检测至少 7 天后的复测结果。今天的新记录不会代替过去的证据。</p><button onclick="openPath13('study')">查看到期复测</button>
 ${
   hasDue
     ? `<p>${n ? '下方是当天到期的内容。' : '包含之前未完成的复习任务。'}</p><div class=tools11>${tools}</div>
 ${z.map((x) => `<section class="paper11 row"><span class=flex>${esc11(x.o.name)} · 第 ${x.x.n} 题</span>${bu11('重新讲解', 'book=all[' + x.i + '];run(' + x.x.n + ',0)')}</section>`).join('')}
 ${a.length ? '<p>' + a.map((x) => esc11(x.e)).join(' · ') + '</p>' : ''}<div class=tools11>${p} ${m}</div>`
     : `<section class=empty15><strong>${n ? '当天暂无到期任务' : '今天没有待复习的内容'}</strong><p>在讲题时记录答题情况，待复练的题会出现在这里。</p>${n ? tools : bu11('去我的试卷', 'today()', true)}</section>`
 }`,
  )
}
function videos11(s = '', v = '') {
  vidSubject = s
  vidSearch = v
  edition9 = ''
  movieShelf()
}
function openError32(bookId, n) {
  const o = all.find((x) => x.id === bookId)
  if (!o?.items?.some((x) => x.n === n)) return say11('没有找到原题。请返回错题本刷新列表。')
  return editError11(o, n)
}
function editError11(o, n) {
  const item = o.items.find((q) => q.n === n)
  const trail = events.filter((e) => e[0] === o.id && e[1] === n && e[2] !== 'done')
  const notes =
    trail
      .map(
        (e) =>
          '<p>' +
          esc11(when(e[3])) +
          '　' +
          esc11(
            { ok: '独立答对', retry: '再讲一次', hint: '提示后答对', mistake: '收录错题', retell: '复述通过' }[e[2]] ||
              '有记录',
          ) +
          '</p>',
      )
      .join('') || '<p>还没有复练记录。</p>'
  const prompt = item.d?.[1] || item.text || '题干在原卷图片中'
  const analysis = item.ai?.推导 || item.d?.[5] || ''

  let a = histFor(o)[n] || {},
    d = el11('videoPane'),
    form = ['lost', 'reason', 'mine', 'answer11', 'why11', 'days'],
    labels = ['扣分', '错因', '我的作答', '参考答案', '解析', '几天后复习'],
    x = o.items.find((x) => x.n === n)
  d.innerHTML = `<form class=new11 id=err11><h2>${esc11(o.name)} · 第 ${n} 题</h2><p>${esc11(prompt)}</p>
 <details><summary>原题解析与复习记录 · ${trail.length} 条</summary><p>${esc11(String(analysis || '暂未补充解析。').replaceAll('~', '　'))}</p>${notes}</details>
 ${form.map((k, j) => (j === 1 ? reasonFields29(a, null) : `<label>${labels[j]}${j === 0 || j === 5 ? `<input name=${k} type=number min=${j ? 1 : 0} max=365 step=${j ? 1 : 0.5} value="${esc11(a[k] ?? (j ? 1 : ''))}">` : `<textarea name=${k} rows=2 style="min-height:62px">${esc11(a[k] ?? (j === 3 ? x?.answer || '' : ''))}</textarea>`}</label><br>`)).join('')}<button class=main11>保存到错题本</button> ${bu11('取消', 'el11("videoPane").close()')}</form>`
  el11('err11').onsubmit = (ev) => {
    ev.preventDefault()
    let vals = Object.fromEntries(new FormData(ev.target))
    vals.reasonDesc = guard29.clean(vals.reasonDesc)
    Object.assign((histFor(o)[n] ??= {}), vals, {
      due: day11() + (+vals.days || 1),
      wrong: a.collected ? a.wrong : true,
      removed: a.removed || false,
      done: true,
      collected: a.collected || Date.now(),
      test: a.test || 'retry',
    })
    save()
    d.close()
    if (view === 'ledger') ledgerBody()
    say11('已存到错题本。')
  }
  d.showModal()
}
function questionTools11(a) {
  let o = all.find((o) => o.id === a.source)
  return o ? bu11('记错因', 'openError32(' + JSON.stringify(o.id) + ',' + a.n + ')') : ''
}

const barPosition11 = new Map(),
  barIds11 = ['.topic13', '#flatEight>.fBar:first-child', '#rTabs', '#rModes', '#fHead']
function rememberBars11() {
  for (let id of barIds11) {
    let t = document.querySelector(id)
    if (t) barPosition11.set(id, t.scrollLeft)
  }
}
function restoreBars11() {
  for (let id of barIds11) {
    let t = document.querySelector(id)
    if (t) {
      let x = barPosition11.get(id) || 0
      t.scrollLeft = x
      if (x)
        requestAnimationFrame(() => {
          if (t.isConnected) t.scrollLeft = x
        })
    }
  }
}
let deskFilter14 = {},
  mode14 = 'paper',
  deskMenu14 = -1
function deskSubject14(s) {
  deskFilter14 = { subject: s }
  today()
  activeSubject = s
}
function importSubject14(s, mode) {
  activeSubject = s
  shelf(mode)
}
function editBook14(i) {
  const o = all[i],
    d = $('videoPane')
  deskMenu14 = i
  d.innerHTML = `<form class="new11 fix14" onsubmit="event.preventDefault();saveBook14(${i})"><h2>试卷信息</h2><label>名称<input type=text required maxlength=150 id=name14 value="${H(o.name)}"></label>${inputsMeta(i, o)}${report23.full99(o)}<div class=tools11>${B('查看原卷', `choose(${i},2)`)}${B('按知识点讲', `choose(${i},1)`)}${B('找视频', `openSubjectVideos(${i})`)}</div><div class=row><button class=push type=button onclick="$('videoPane').close()">取消</button><button class=green type=submit>保存修改</button></div></form>`
  for (let b of d.querySelectorAll('.tools11 button')) b.type = 'button'
  if (o.built) $('subject' + i).disabled = true
  d.showModal()
}
function saveBook14(i) {
  const o = all[i],
    name = $('name14').value.trim()
  if (!name) return tip('请填写试卷名称')
  const m=readMeta(i)
  if(!report23.protect99(o,m))return
  if($('paperMax99'))m.paperMax99=Number($('paperMax99').value)||null
  o.name = name
  Object.assign(histFor(o), m, { name })
  save()
  $('videoPane').close()
  if (view === 'today') paintDesk14()
  else subjectPage14(subjects.indexOf(activeSubject))
  tip('已保存试卷信息')
}
function bookRow14(o, i) {
  const studied = studyCount26(o)
  const m = meta(o),
    total = o.items.length,
    done = o.items.filter((x) => remember[o.id]?.[x.n]?.done).length
  const ready = o.items.filter((x) => x.ai && !x.guideOnly).length,
    busy = o.items.some((x) => x.state === 'busy')
  const last = remember[o.id]?.last,
    hasLast = last && o.items.some((x) => x.n === last)
  const todo = needs17(o)
  const state = busy
    ? '备课中 ' + ready + '/' + total
    : total && ready === total
      ? 'AI 已备课'
      : ready
        ? 'AI 备课 ' + ready + '/' + total
        : '本机引导卡'
  const title = `${m.term} · ${m.kind}${m.week ? ' · 第 ' + m.week + ' 周' : ''}`
  return `<div class=paperRow14><span class=subjectTag14>${H(m.subject)}</span>
 <div class=text14><button class=title14 onclick="choose(${i})">${o.built?"示例卷 · ":""}${H(o.name)}</button>
 <small>${H(title)} · ${total} 道题 · <span style="white-space:nowrap">${state}</span></small>${report23.paperMark99(o,i)}${todo.length ? B('核对 ' + todo.length + ' 道题 →', 'proofOpen17(' + i + ')', 'flat review17') : ''}</div>
 <div class=meter14 title="进入讲题即计入已学，重复学习只算一次。已标记讲完 ${done} 题"><small>已学 ${studied} / ${total}</small><progress aria-label="学习进度" value="${studied}" max="${total || 1}"></progress></div>
 <div class=action14>${total ? B(studied === total ? '回顾试卷' : studied ? '接着讲' : hasLast ? '继续讲题' : '开始讲题', `${studied === total ? 'choose' : studied || hasLast ? 'resumeOld' : 'next17'}(${i})`, 'go14') : ''}${B(total ? '题目列表' : '看原卷', `choose(${i})`)}${B('改名', 'rename23(' + i + ')', 'rename23')}<button class=etc14 title="试卷信息、原卷与资料" aria-label="${H(o.name)}的更多操作" onclick="editBook14(${i})">•••</button></div></div>`
}
function paintDesk14() {
  const t = $('rows14')
  if (!t) return
  let f = deskFilter14
  let q = (f.q || '').trim().toLowerCase(),
    out = [],
    hits = 0
  const filtered = (s, m) =>
    (!f.subject || s === f.subject) && (!f.term || m.term === f.term) && (!f.kind || m.kind === f.kind)
  const primary = remember[hash15]?.chosen
  let ls = all
    .map((o, i) => ({ o, i }))
    .sort((a, b) => Number(b.o.id === primary) - Number(a.o.id === primary) || Number(a.o.built) - Number(b.o.built))
  for (let { o, i } of ls) {
    if (!filtered(subjectOf(o), meta(o))) continue
    let qs = q
      ? o.items.filter((x) =>
          [x.text, x.d?.[1], x.d?.[0], names(x), '第' + x.n + '题'].some((z) =>
            String(z ?? '')
              .toLowerCase()
              .includes(q),
          ),
        )
      : []
    if (q && !qs.length && !o.name.toLowerCase().includes(q) && !subjectOf(o).includes(q)) continue
    out.push(bookRow14(o, i))
    hits++
    if (qs.length)
      out.push(
        `<div class=found14>${qs.map((x) => `<button onclick="openSubjectQ(${i},${x.n},-1)"><b>第 ${x.n} 题</b><span>${H((x.text || x.d?.[1] || names(x)).slice(0, 125))}</span></button>`).join('')}</div>`,
      )
  }
  const refs = resources
    .map((r, i) =>
      r.kind !== '课本补充' &&
      filtered(r.subject, r) &&
      (!q || r.name.toLowerCase().includes(q) || r.subject.includes(q))
        ? B(H(r.subject + ' · ' + r.name), 'showRef(' + i + ')')
        : '',
    )
    .join('')
  $('ref14').innerHTML = refs ? '<h2>单独保存的答案与复习卡</h2><div class=row>' + refs + '</div>' : ''
  t.innerHTML =
    out.join('') || '<div class=none14>没有符合条件的试卷或试题。' + B('清除条件', 'deskFilter14={};today()') + '</div>'
  $('summary14').textContent = hits + ' 份'
}
function desk14(recent, last, pending) {
  const f = deskFilter14,
    n = all.filter(o=>!o.built).reduce((sum, o) => sum + o.items.length, 0)
  return `<section class="home11 desk14">
 <div class=head14><div><h1>我的试卷</h1><small>${all.filter(o=>!o.built).length} 份试卷与练习　·　${n} 道题${all.some(o=>o.built)?'　·　示例卷另列':''}</small></div>
 <div>${B('＋ 导入试题', "shelf('question')", 'secondary14')}${B('＋ 导入试卷', "shelf('paper')", 'prime14')}</div></div>
 <div class="row checkrow23">${log23.home()}${review23.home()}</div><div class=continue14>${recent ? `<button onclick="resumeOld(${last})"><span>上次讲到</span><b>${recent.built?"示例卷 · ":""}${H(recent.name)}</b><strong>第 ${histFor(recent).last} 题　继续 →</strong></button>` : `<button onclick="shelf('paper')"><span>支持照片、PDF、Word，可同时添加配套答案</span><strong>选择文件 →</strong></button>`}
 <button onclick="allMistakes()"><span>错题待复练</span><strong>${pending.length} 道 →</strong></button></div>
 <div class=filter14><input type=search id=searchDesk14 aria-label="搜索试卷、题干或知识点" placeholder="搜索试卷、题干或知识点" value="${H(f.q)}" oninput="deskFilter14.q=this.value;paintDesk14()">
 <select aria-label="按学科筛选" onchange="deskFilter14.subject=this.value;paintDesk14()">${optionsSubjects(f.subject, true)}</select>
 ${[
   ['term', terms, '全部学期'],
   ['kind', kinds, '全部类型'],
 ]
   .map(
     ([k, a, t]) =>
       `<select aria-label="${t}" onchange="deskFilter14.${k}=this.value;paintDesk14()">${opts(a, f[k] || '', t)}</select>`,
   )
   .join('')}
 ${B('重置', 'deskFilter14={};today()', 'reset14')}<small id=summary14></small></div>
 <div id=rows14 class=table14></div><div id=ref14></div></section>`
}

const imports15 = new Map()
let importForm15 = null,
  returnList15 = null,
  reviewDay15 = 0
const pos15 = new Map()
function importKey15(mode, subject) {
  return mode + '-' + subject
}
// Keep only text and field choices, never file data. The tab owns each draft.
const importPrefix65='tutor:question65:'
function clearDrafts65(){
  try{for(const k of Object.keys(sessionStorage))if(k.startsWith(importPrefix65))sessionStorage.removeItem(k)}catch{}
  imports15.clear()
}
function endDraft65(el){
  if(!el?.draftKey65)return
  try{
    const before=sessionStorage.getItem(el.draftKey65)
    if(before===el.draftValue65)sessionStorage.removeItem(el.draftKey65)
  }catch{}
  el.draftKey65=null
}
function revive65(el,mode){
  if(mode==='paper'||!$('stem14'))return
  const typed=el.closest('.import14').querySelector('.typed14')
  const notice=document.createElement('small')
  notice.className='draftNotice65'
  notice.textContent='文字草稿仅在此标签页暂存，关闭前请保存。刷新后需重新选文件。'
  // Keep the single submit action next to text on narrow screens.
  const form=el.closest('.import14'),footer=form.querySelector('.foot14')
  const slot=document.createComment('submit')
  footer.before(slot)
  const sync=()=>{
    const textOnly=!selected.some(files=>files.length)&&!$('stored')?.value
    const target=matchMedia('(max-width:680px)').matches&&textOnly?typed:slot
    if(target.nextSibling!==footer)target.after(footer,el,notice)
    const link=footer.querySelector('label:has(#linkKeys48)')
    if(link&&link.parentElement===footer&&target===typed)slot.before(link)
    else if(target!==typed&&!link){const other=form.querySelector('label:has(#linkKeys48)');if(other)$('commit14').before(other)}
  }
  sync()
  const size=new ResizeObserver(()=>{if(el.isConnected)sync();else size.disconnect()})
  size.observe(form)
  form.addEventListener('change',()=>queueMicrotask(()=>{if(el.isConnected)sync()}))
  el.sync65=sync
  if(!learner47||guard29.visitor||guard29.blocked){
    notice.textContent='当前模式不暂存文字，刷新前请保存。';return
  }
  const kid=learner47
  const prefix=importPrefix65+encodeURIComponent(kid)+':'+(student24.active()?'student':'parent')+':'+mode+':'
  const warn=()=>notice.textContent='当前浏览器无法暂存文字。离开或刷新前请先保存。'
  try{
    const candidates=[]
    for(const k of Object.keys(sessionStorage)){
      if(!k.startsWith(prefix))continue
      const data=sessionStorage.getItem(k)
      let d
      try{d=JSON.parse(data)}catch{continue}
      if(!d||d.mode!==mode||typeof d.stem!=='string'||typeof d.answer!=='string'||!(d.answer||d.stem))continue
      if(!d.meta||!['subject','grade','term','kind','week'].every(field=>typeof d.meta[field]==='string'&&$(field+'new')))continue
      const meta=Object.fromEntries(['subject','grade','term','kind','week'].map(field=>[field,d.meta[field]]))
      if(!['subject','grade','term','kind'].every(f=>Array.from($(f+'new').options).some(o=>o.value===meta[f])))continue
      candidates.push({meta,k,data,d})
    }
    candidates.sort((a,b)=>a.d.at-b.d.at)
    for(const {meta,k,data,d} of candidates){
      const id=importKey15(mode,meta.subject)
      if(!imports15.has(id))imports15.set(id,{mode,meta,files:[[],[]],stem:d.stem,answer:d.answer,stored:'',wrong:!!d.wrong,tabKey:k,tabValue:data})
    }
  }catch{warn()}
  const store=()=>{
    if(!el.isConnected||importForm15?.el!==el||importForm15.saved||kid!==learner47||guard29.visitor||guard29.blocked)return
    const stem=$('stem14').value,answer=$('ans14').value,meta=readMeta('new')
    if(!stem&&!answer){endDraft65(el);return}
    try{
      const k=prefix+meta.subject
      const data=JSON.stringify({mode,meta,stem,answer,wrong:$('collect').checked,at:Date.now()})
      sessionStorage.setItem(k,data)
      if(k!==el.draftKey65)endDraft65(el)
      el.draftKey65=k;el.draftValue65=data
    }catch{warn()}
  }
  form.addEventListener('input',store)
  form.addEventListener('change',store)
  el.store65=store
}

function keep15() {
  const f = importForm15
  if (!f || !f.el.isConnected || f.saved) return
  const meta = readMeta('new'),
    key = importKey15(f.mode, meta.subject)
  const stem = $('stem14')?.value || '',
    answer = $('ans14')?.value || '',
    stored = $('stored')?.value || ''
  if (f.restored) imports15.delete(f.restored)
  if (stem || answer || stored || selected.some((a) => a.length)) {
    imports15.set(key, {
      mode: f.mode,
      meta,
      files: selected.map((a) => a.slice()),
      stem,
      answer,
      stored,
      wrong: $('collect').checked,
      owner: f.id,
    })
  }
}
function clearImport15(){
  endDraft65(importForm15?.el)
  if (importForm15.restored) imports15.delete(importForm15.restored)
  importForm15.restored = null
  for (let k of ['stem14', 'ans14', 'stored']) if ($(k)) $(k).value = ''
  $('collect').checked = mode14 === 'wrong'
  for (let i of [0, 1]) selection(i, [], true)
  $('loader').textContent = ''
  $('draft15').hidden = true
}
function loadImport15() {
  const f = importForm15,
    key = f.choice,
    d = imports15.get(key)
  if (!d) return
  if (d.meta.subject !== $('subjectnew').value) keep15()
  f.restored=key
  const {meta,files,stem,answer,stored,wrong}=d
  for (const [k, v] of Object.entries(meta)) $(k + 'new').value = v
  $('weekrownew').hidden = meta.kind !== '周测'
  activeSubject = meta.subject
  resourceOptions()
  for (let i of [0, 1]) selection(i, files[i], true)
  if ($('stem14')) {
    $('stem14').value = stem
    $('ans14').value = answer
  }
  if (stored && [...$('stored').options].some((o) => o.value === stored)) $('stored').value = stored
  $('collect').checked=wrong
  f.el.store65?.()
  $('draft15').hidden=false
  $('draft15').innerHTML = '<span>已恢复未提交的草稿，请核对学科和题号</span>' + B('清空草稿', 'clearImport15()', 'flat')
}
let draftId15 = 0
function bindImport15() {
  const el = $('loader'),
    mode = mode14,
    id = ++draftId15
  el.dataset.draft = id
  importForm15 = { el, mode, id, saved: false }
  el.setAttribute('aria-live','polite')
  revive65(el,mode)
  const key=importKey15(mode,activeSubject)
  const choice = imports15.has(key) ? key : [...imports15.keys()].reverse().find((k) => imports15.get(k).mode === mode)
  if (choice) {
    importForm15.choice = choice
    if (choice === key) loadImport15()
    else {
      $('draft15').hidden = false
      $('draft15').innerHTML =
        `<span>还保留着${H(imports15.get(choice).meta.subject)}的未提交内容</span>${B('继续填写', 'loadImport15()', 'flat')}`
      const hide = () => {
        if (!importForm15?.restored) $('draft15').hidden = true
      }
      el.closest('.import14').addEventListener('input', hide)
    }
  }
  for (let i of [0, 1]) {
    let zone = $('zone' + i)
    zone.addEventListener('dragover', () => zone.classList.add('drag15'))
    for (let type of ['dragleave', 'drop']) zone.addEventListener(type, () => zone.classList.remove('drag15'))
  }
}
function busy15(el, value) {
  el.setAttribute('aria-busy', String(value))
  const form = el.closest('.import14')
  if (!form) return
  for (let node of form.querySelectorAll('input,textarea,select,button:not(.reset14)')) {
    if (value) {
      node.dataset.disabled15 = node.disabled ? '1' : '0'
      node.disabled = true
    } else {
      node.disabled = node.dataset.disabled15 === '1'
      delete node.dataset.disabled15
    }
  }
}
function doneImport15(el){
  endDraft65(el)
  if (importForm15?.el === el) {
    importForm15.saved = true
    if (importForm15.restored) imports15.delete(importForm15.restored)
  }
  for (const [key, d] of imports15) if (d.owner === Number(el.dataset.draft)) imports15.delete(key)
}
function setupOverflow47(t){
 const hint=document.createElement('button')
 hint.type='button';hint.id='scrollHint47';hint.hidden=true
 hint.setAttribute('aria-controls',t.id)
 t.after(hint)
 hint.onclick=()=>{
  const back=t.classList.contains('end15')
  const dx=Math.max(80,t.clientWidth-70)
  t.scrollBy({left:back?-dx:dx,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 new ResizeObserver(updateBar15).observe(t)
 new MutationObserver(updateBar15).observe(t,{childList:true,subtree:true,attributes:true,attributeFilter:['data-n']})
 updateBar15()
}
function updateOverflow47(t){
 const hint=$('scrollHint47')
 if(!hint)return
 const space=hint.offsetWidth?hint.offsetWidth+parseFloat(getComputedStyle(t.parentElement).columnGap||0):0
 // Compare with the width *without* the hint. Otherwise the hint can trigger its own overflow.
 const overflow=t.clientWidth>0&&!t.querySelector('[data-page=settings]')&&t.scrollWidth>t.clientWidth+space+1
 hint.hidden=!overflow
 if(!overflow)return
 const back=t.classList.contains('end15')
 const label=back?'向右滑动或点此查看前面的栏目':'向左滑动或点此查看更多栏目'
 if(hint.title!==label){
  hint.title=label
  hint.setAttribute('aria-label',label)
  hint.textContent=back?'‹ 滑动':'滑动 ›'
 }
}
function updateBar15() {
  const t = $('sub11')
  if (!t) return
  t.classList.toggle('start15', t.scrollLeft <= 1)
  t.classList.toggle('end15', t.scrollLeft + t.clientWidth >= t.scrollWidth - 2)
  updateOverflow47(t)
}
function pending15() {
  let b = $('nav')?.querySelector('[aria-label="错题复习"]')
  if (!b) return
  const count = all.reduce((n, o) => n + o.items.filter((x) => remember[o.id]?.[x.n]?.wrong).length, 0)
  let el = b.querySelector('.count15')
  if (!count) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('span')
    el.className = 'count15'
    b.append(el)
  }
  el.textContent = count > 99 ? '99+' : String(count)
  el.title = count + ' 道错题待复练'
}
function location15(name) {
  return name === 'list' ? name + ':' + book.id : name
}
function beforeScreen15(next) {
  duration23.clear()
  recorder23.leave()
  microUI23.leave()
  $('unlock23')?.remove()
  $('filmDeck21')?.release()
  learning20.leave()
  if ($('ima22')?.open) $('ima22').close()
  if (view === 'shelf' && next !== 'shelf') {
    keep15()
    importForm15 = null
  }
  if (
    ['today', 'ledger', 'indexKnowledge', 'subjectsPage', 'list', 'appCenter', 'prep22', 'log23'].includes(view) &&
    view !== next
  )
    pos15.set(location15(view), scrollY)
  if (next === 'tonight' && view !== 'tonight' && !fromURL13) returnList15 = view === 'list' ? book.id : null
  $('root').dataset.page = next
}
function afterScreen15(old, name, y) {
  if (['recite', 'poem11', 'textsPage13'].includes(name)) {
    const strip = name === 'recite' ? $('rTabs') : $('root').querySelector('.tools11')
    if (strip) {
      const b = document.createElement('button')
      b.id = 'filmMe23'
      b.textContent = '背诵录像'
      b.onclick = recorder23.film
      if (name === 'recite') strip.parentElement.before(b)
      else strip.append(b)
    }
  }
  const root = $('root')
  if (name === 'list') searchItems17()
  if (name === 'list' && book.id && !fromURL13) {
    const hash = '#items=' + encodeURIComponent(book.id)
    if (location.hash !== hash) history.pushState(null, '', hash)
  } else if (
    name === 'tonight' &&
    context14 === 'today' &&
    returnList15 === book.id &&
    !fromURL13 &&
    $('flatEight')?.dataset.no
  ) {
    const hash = '#items=' + encodeURIComponent(book.id) + '&q=' + $('flatEight').dataset.no
    if (location.hash !== hash)
      history[old === 'list' ? 'pushState' : 'replaceState'](
        { list15: book.id, canPop38: old === 'list' || !!history.state?.canPop38 },
        '',
        hash,
      )
  } else if (navReady13 && name === 'today' && location.hash.startsWith('#items=') && !fromURL13)
    history.pushState(null, '', '#today')
  let back =
    old !== name &&
    (['tonight', 'course', 'teach', 'paper', 'edit', 'list', 'mapView', 'showRef'].includes(old) ||
      (fromURL13 && navReady13))
  let top = y || (back && old !== 'shelf' ? pos15.get(location15(name)) : 0) || 0
  scrollTo(0, top)
  if (top)
    requestAnimationFrame(() => {
      if (view === name) scrollTo(0, top)
    })
  if (name === 'list') document.title = '家有同桌 · ' + book.name
  if (name === 'tonight') document.title = '家有同桌 · ' + (root.querySelector('h1')?.textContent || '讲题')
  updateBar15()
  pending15()
  if (name === 'shelf' || name === 'prefs11' || name === 'today') storageNotice17()
}
function resetLedger15() {
  logSubject = logKey = ''
  filters = { grade: '', term: '', kind: '', week: '' }
  logFilter = '全部'
  ledger()
}
function resetVideos15() {
  vidSubject = vidSearch = edition9 = ''
  versions12 = false
  movieShelf()
}
function emptyLedger15() {
  let log = errorRows().length
  if (log)
    return `<section class=empty15><strong>${logFilter === '待复练' ? '当前没有待复练的题' : '没有符合条件的错题'}</strong>${B('查看全部错题', 'resetLedger15()')}</section>`
  return `<section class=empty15><strong>还没有收录错题</strong><p>讲题时选择“提示后答对”或“再讲一次”，就能在这里复练。</p>${B('收录第一道错题', 'photoWrong()', 'green')}</section>`
}
function markChoice15(input) {
  const el = input.closest('label')?.querySelector('.state15')
  if (el) el.textContent = input.checked ? '已开启' : '已关闭'
}
function setup15() {
  const t = $('sub11')
  setupOverflow47(t)
  t.addEventListener('scroll', updateBar15, { passive: true })
  window.addEventListener('resize', updateBar15)
  $('toast').setAttribute('role', 'status')
  $('toast').setAttribute('aria-live', 'polite')
  $('root').addEventListener('change', (ev) => {
    if (ev.target.matches('[role=switch]')) markChoice15(ev.target)
  })
  window.addEventListener('keydown', (e) => {
    if (
      e.key !== '/' ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.isComposing ||
      !navReady13 ||
      document.querySelector('dialog[open]') ||
      e.target.closest('input,textarea,select,[contenteditable]')
    )
      return
    e.preventDefault()
    const field = $('root').querySelector('input[type=search],#loginput,#filmQuery')
    if (field) {
      field.focus()
      field.select()
    } else findPages13()
  })
  history.scrollRestoration = 'manual'
}
setup15()

function openItems15(target) {
  const params = new URLSearchParams(target)
  const i = all.findIndex((o) => o.id === params.get('items'))
  if (i < 0) {
    history.replaceState(null, '', '#today')
    return today()
  }
  const n = Number(params.get('q')),
    prev = fromURL13
  fromURL13 = true
  try {
    if (book !== all[i]) {
      book = all[i]
      activeSubject = subjectOf(book)
      topic = -1
      filter = 0
      volume = ''
    }
    if (n && book.items.some((x) => x.n === n)) {
      returnList15 = book.id
      nav11('list')
      return teach(n)
    }
    list()
  } finally {
    fromURL13 = prev
  }
}
function backToItems15() {
  if (history.state?.list15 === book.id && history.state?.canPop38) history.back()
  else {
    history.replaceState(null, '', '#items=' + encodeURIComponent(book.id))
    list()
  }
}

// Imported questions can be revised. The prebuilt lessons use a separate set of annotated originals.
const editable17 = (o, x) => !o.built && !x.lesson8 && !x.shots && !x.fromPhoto
const same17 = (a, b) => a.text === b.text && (a.answer || '') === (b.answer || '')
const proofDraft17 = new Map()
const key17 = (o, x) => o.id + '_' + x.n
function signature17(x) {
  let s = JSON.stringify([x.text, x.answer || '', x.p, x.start, x.end]),
    h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return s.length + '-' + (h >>> 0)
}
function issue17(o, x) {
  if (!editable17(o, x)) return ''
  if (proofDraft17.has(key17(o, x))) return '有未保存的修改'
  if (x.state === 'review' || !x.text?.trim()) return '需补题干'
  if (x.state === 'error') return '备课失败'
  if (remember[o.id]?.[x.n]?.verified17 === signature17(x)) return ''
  if (x.whole) return '整页识别'
  if (new RegExp('^\\s*' + x.n + '[.．]\\d').test(x.text)) return '题号与小数'
  if (x.text.includes('�') || (x.text.includes('□') && !/填|方框/.test(x.text))) return '疑似缺字'
  if (o.keys?.length && !x.answer?.trim()) return '答案未匹配'
  if (x.text.length >= 3500 || x.answer?.length >= 1800) return '可能被截断'
  return ''
}
const needs17 = (o) => o.items.filter((x) => issue17(o, x))
function jobs17() {
  let items = book.items,
    ready = items.filter((x) => x.ai).length,
    matched = items.filter((x) => x.answer).length
  const todo = needs17(book),
    first = todo[0] || items[0]
  return `<section class="bar17" id=jobs>
 <div><b>已整理 ${ready} / ${items.length} · AI 备课 ${items.filter((x) => x.ai && !x.guideOnly).length} 题</b><small>${book.keys?.length || matched ? '已配答案 ' + matched + ' / ' + items.length : '未附参考答案'}${todo.length ? '　·　建议核对 ' + todo.length + ' 题' : ''}</small></div>
 ${B(todo.length ? '核对 ' + todo.length + ' 道题' : '核对题目与答案', 'editQ(' + first.n + ')', todo.length ? 'green' : '')}
 </section>`
}
function proofOpen17(i) {
  book = all[i]
  volume = ''
  topic = -1
  filter = 0
  activeSubject = subjectOf(book)
  editQ((needs17(book)[0] || book.items[0]).n)
}
function editQ(n) {
  const o = book,
    x = o.items.find((v) => v.n === +n)
  if (!x || !editable17(o, x)) return paper(x?.p || 1)
  const id = key17(o, x),
    draft = proofDraft17.get(id),
    todo = needs17(o),
    issue = issue17(o, x)
  const prior = remember[o.id]?.[n]?.verified17 === signature17(x)
  const opts = o.items.filter((v) => editable17(o, v)),
    i = opts.indexOf(x)
  const reasons = {
    整页识别: '这一页没有识别出题号。可以在原卷上选区补题。',
    需补题干: '题干太短，请补充完整条件后重新备课。',
    备课失败: '校对文字后可直接重试。',
    答案未匹配: '可从答案页补上参考答案。原卷没有答案时可以留空。',
    疑似缺字: '请对照原卷检查方框或乱码。',
    可能被截断: '识别内容达到长度上限，请检查是否缺少条件。',
  }
  const ambiguous = new RegExp('^\\s*' + n + '[.．]\\d').test(x.text)
  screen(
    'edit',
    `<section id=proof17>
 <div class="row heading17">${B('← 题目列表', 'list()', 'flat')}<strong>${H(o.name)}</strong></div>
 <div class=row><h1>核对题干与答案</h1>
 <div class="row push">${B('上一题', 'editQ(' + opts[i - 1]?.n + ')', 'prev17')}<select aria-label="选择核对题号" id=select17>${opts.map((v) => `<option value="${v.n}" ${v === x ? 'selected' : ''}>第 ${v.n} 题${issue17(o, v) ? ' · ' + issue17(o, v) : remember[o.id]?.[v.n]?.verified17 === signature17(v) ? ' · 已核对' : ''}</option>`).join('')}</select>${B('下一题', 'editQ(' + opts[i + 1]?.n + ')', 'next17')}</div></div>
 ${todo.length ? `<div class=queue17><b>建议核对 ${todo.length} 题</b>${todo.map((v) => `<button aria-label="第 ${v.n} 题，${issue17(o, v)}" onclick="editQ(${v.n})" class="${x === v ? 'green' : ''}">${v.n}</button>`).join('')}</div>` : ''}
 <div class=grid17>
 <div class=page17>
 <div class=row>${B('原卷', '', 'green source17')}${o.keys?.length ? B('答案页', '', 'key17') : ''}<select class=push id=pageNo17 aria-label="选择原图页码"></select>${B('放大', "previewPage($('sourcepic').src)", 'flat')}</div>
 <div class=frame17 tabindex=0 aria-label="试卷原图"><div><img id=sourcepic alt="原图，点击放大" onclick="previewPage(this.src)"><span id=region17></span></div></div>
 </div>
 <div class=fields17>
 <div class=row><h2>第 ${n} 题</h2><span class="push chip ${issue ? 'bad' : 'ok'}">${issue || (prior ? '已核对' : '原卷第 ' + x.p + ' 页')}</span></div>
 ${ambiguous ? `<div class=alert17>识别到“${H(x.text.match(/^\s*\d+[.．]\d+/)[0])}”。请对照原图，选择开头的数字怎么读。<div class=row>${B('题号 ' + n + '，后面是题干', '', 'number17') + B('保留为小数', '', 'decimal17')}</div></div>` : reasons[issue] ? `<p class=alert17>${reasons[issue]}</p>` : ''}
 <label for=stem>题干</label><textarea id=stem maxlength=3500 rows=6>${H((draft || x).text)}</textarea>
 <label for=ref>参考答案 <small>可选</small></label><textarea id=ref maxlength=1800 rows=2>${H((draft || x).answer)}</textarea>
 <div class=row>${B('恢复原文', '', 'reset17 flat')}<small id=hint17 role=status></small></div>
 <div class="row bottom17"><button id=approve17>确认无误</button><button class=green id=commit17>保存并重新备课</button></div>
 <p id=error17 role=alert></p></div>
 </div></section>`,
  )
  const form = $('proof17'),
    one = (s) => form.querySelector(s),
    stem = $('stem'),
    ref = $('ref'),
    saveBtn = $('commit17'),
    ack = $('approve17'),
    hint = $('hint17')
  document.title = '家有同桌 · 核对第 ' + n + ' 题'
  one('.prev17').disabled = !i
  one('.next17').disabled = i === opts.length - 1
  $('select17').onchange = (e) => editQ(+e.target.value)
  const frame = one('.frame17'),
    region = $('region17'),
    im = $('sourcepic'),
    sel = $('pageNo17')
  function side(isKey) {
    const urls = isKey ? o.keys : o.pages
    one('.source17').classList.toggle('green', !isKey)
    one('.key17')?.classList.toggle('green', isKey)
    sel.innerHTML = urls.map((_, j) => `<option value="${j}">第 ${j + 1} 页</option>`).join('')
    sel.value = String(Math.max(0, Math.min(urls.length - 1, ((isKey ? x.ap : x.p) || 1) - 1)))
    sel.onchange = () => {
      const on = !isKey && Number(sel.value) === x.p - 1 && x.end > x.start
      region.hidden = !on
      if (on) {
        region.style.top = x.start * 100 + '%'
        region.style.height = (x.end - x.start) * 100 + '%'
      }
      im.onload = () => {
        frame.scrollTop = on ? Math.max(0, region.offsetTop - 50) : 0
      }
      im.src = urls[+sel.value]
    }
    sel.onchange()
  }
  one('.source17').onclick = () => side(false)
  if (one('.key17')) one('.key17').onclick = () => side(true)
  side(false)
  const value = () => ({ text: stem.value, answer: ref.value })
  function render() {
    const v = value(),
      changed = !same17(x, v)
    if (changed) proofDraft17.set(id, v)
    else proofDraft17.delete(id)
    $('error17').textContent = ''
    hint.textContent = changed
      ? '修改暂存在当前标签页，保存后仅重做本题。'
      : x.state === 'error'
        ? '原文无误可直接重试。'
        : '原文无误时，确认即可。'
    ack.hidden = changed || ['error', 'review'].includes(x.state)
    ack.textContent = todo.some((t) => t !== x) ? '确认并核对下一题' : '确认无误，返回列表'
    saveBtn.hidden = !ack.hidden
    saveBtn.textContent = !changed && x.state === 'error' ? '重试备课' : '保存并重新备课'
    one('.reset17').disabled = !changed
  }
  stem.oninput = ref.oninput = render
  one('.reset17').onclick = () => {
    stem.value = x.text
    ref.value = x.answer || ''
    render()
  }
  if (ambiguous) {
    const pick = (asNumber) => {
      const first = x.text.trimStart().match(/^\d+[.．]/)[0]
      const prefix = n + '、'
      let text = stem.value.trimStart()
      if (text.startsWith(prefix)) text = text.slice(prefix.length)
      if (text.startsWith(first)) text = text.slice(first.length)
      stem.value = prefix + (asNumber ? '' : first) + text
      render()
    }
    one('.number17').onclick = () => pick(true)
    one('.decimal17').onclick = () => pick(false)
  }
  render()
  const apply = async (redo) => {
    if (!form.isConnected || form.inert) return
    const v = value()
    if (redo && v.text.trim().length < 4) {
      $('error17').textContent = '请补全题干，至少输入 4 个字符。'
      stem.focus()
      return
    }
    form.inert = true
    hint.textContent = '正在保存…'
    try {
      await writes
      if (redo)
        await api('rebuild', {
          book: o.id,
          n: x.n,
          p: x.p,
          start: x.start,
          end: x.end,
          ...v,
          verified17: signature17({ ...x, ...v }),
        })
      if (redo) {
        revision17++
        evening.invalidate17(o.id, n)
        Object.assign(x, v, { state: 'wait' })
        delete x.ai
        delete x.error
        decorate(x, o)
      }
      if (!redo || !capable17) await api('progress', { [o.id]: { [n]: { verified17: signature17({ ...x, ...v }) } } })
      proofDraft17.delete(id)
      const saved = { verified17: signature17(x) }
      Object.assign((histFor(o)[n] ??= {}), saved)
      Object.assign(((prev[o.id] ??= {})[n] ??= {}), saved)
      if (!form.isConnected) return
      const next = needs17(o).find((t) => t.n > n) || needs17(o).find((t) => t.n !== n)
      if (next) editQ(next.n)
      else list()
      tip(redo ? '已保存，仅重新准备第 ' + n + ' 题。' : '第 ' + n + ' 题已核对。')
    } catch (e) {
      form.inert = false
      if (form.isConnected) {
        hint.textContent = '修改仍在本页。'
        $('error17').textContent = '保存未完成，请重试。' + e.message
      }
    }
  }
  ack.onclick = () => apply(false)
  saveBtn.onclick = () => apply(true)
}

// Filter the existing page in place, including the same question numbers used on the original.
const queries17 = new Map()
function searchItems17() {
  const field = $('findItem17')
  if (!field) return
  const value = field.value,
    compact = (s) =>
      String(s || '')
        .normalize('NFKC')
        .replace(/\s/g, '')
        .toLowerCase()
  const query = compact(value),
    number = query.match(/^第?(\d+)题?$/)
  queries17.set(book.id, value)
  let total = 0,
    count = 0
  for (const x of book.items) {
    const el = $('item' + x.n)
    if (!el) continue
    const shown =
      !query ||
      (number
        ? +number[1] === x.n
        : [x.text, x.d?.[1], x.d?.[0], x.ref, names(x)].some((t) => compact(t).includes(query)))
    el.hidden = !shown
    total++
    if (shown) count++
  }
  $('match17').textContent = query ? '找到 ' + count + ' / ' + total + ' 题' : ''
  $('empty17').hidden = !!count || !total || !query
}
function itemBar17() {
  return `<div class=search17><input id=findItem17 type=search aria-label="在本卷查找" placeholder="输入题号、题干或知识点" value="${H(queries17.get(book.id))}" oninput="searchItems17()"><small role=status id=match17></small></div>`
}
function openFirst17() {
  const n = book.items.find((x) => $('item' + x.n) && !$('item' + x.n).hidden)?.n
  if (n) teach(n)
}
function fileSize17(bytes) {
  return bytes < 1048576 ? Math.max(1, Math.round(bytes / 1024)) + ' KB' : (bytes / 1048576).toFixed(1) + ' MB'
}
function previewFiles17(i) {
  const box = $('files' + i)
  box.innerHTML = selected[i]
    .map((f, j) => {
      const image = /^image\/(jpeg|png|webp|bmp|gif)$/i.test(f.type) || /\.(jpe?g|png|webp|bmp|gif)$/i.test(f.name)
      const label = (i ? '答案' : '试题') + '第 ' + (j + 1) + ' 个文件'
      return `<div class=file17>${image ? `<button class=thumb17 aria-label="预览${label}" onclick="previewPage(this.firstChild.src)"><img alt=""></button>` : ''}
   <span>${j + 1}　${H(f.name)}<small>${fileSize17(f.size)}</small></span>
   <div class=moves17>${j ? B('上移', `file14(${i},${j},true)`) : ''}${j + 1 < selected[i].length ? B('下移', `file14(${i},${j + 1},true)`) : ''}${B('移除', `file14(${i},${j})`)}</div></div>`
    })
    .join('')
  Array.from(box.children).forEach((row, j) => {
    const im = row.querySelector('img')
    if (!im) return
    const url = URL.createObjectURL(selected[i][j])
    im.src = url
    im.onerror = () => {
      im.parentNode.hidden = true
    }
    im.dataset.temp17 = url
  })
}
function clearFiles17(root) {
  root?.querySelectorAll('img[data-temp17]').forEach((im) => URL.revokeObjectURL(im.dataset.temp17))
}
function current17(o) {
  const last = remember[o.id]?.last
  return (
    o.items.find((x) => !remember[o.id]?.[x.n]?.done && x.n > (last || 0)) ||
    o.items.find((x) => !remember[o.id]?.[x.n]?.done)
  )
}
function next17(i) {
  const o = all[i],
    x = current17(o)
  if (!x) return choose(i)
  volume = ''
  topic = -1
  filter = 0
  book = o
  activeSubject = subjectOf(o)
  run(x.n)
}
function pollDesk17() {
  if (view === 'overview25') portal25.updateProgress()
  if (view === 'today' && !$('videoPane').open) {
    // Updating a preparation count must not steal focus or reset a search.
    const y = scrollY
    paintDesk14()
    scrollTo(0, y)
  }
  if (view === 'list' && !book.built) {
    const node = document.activeElement
    if (node?.matches('input,textarea,select')) {
      node.addEventListener(
        'blur',
        () =>
          setTimeout(() => {
            if (view === 'list' && node.isConnected && !document.activeElement?.matches('input,textarea,select'))
              list(scrollY)
          }, 160),
        { once: true },
      )
      return
    }
    list(scrollY)
  }
}

let capable17 = false
async function storageNotice17() {
  const place = document.querySelector('#root .import14 .head14,#root .backup15,#root .home11 .head14')
  if (!place) return
  try {
    const data = await api('health')
    capable17 = Number.isFinite(data.freeMB)
    if (!place.isConnected) return
    if (!Number.isFinite(data.freeMB)) {
      const note = document.createElement('div')
      note.className = 'alert17 disk17'
      note.setAttribute('role', 'status')
      note.textContent =
        '备课服务需要重启。已备好的题可以继续讲。请先保存手头的工作，重启电脑后双击桌面上的「家有同桌」，让新题继续备课。'
      if (place.classList.contains('backup15')) place.before(note)
      else place.after(note)
      return
    }
    if (place.closest('.home11') && data.worker !== 'storage') return
    const warning = data.freeMB < 512,
      settings = place.classList.contains('backup15')
    if (!settings && !warning && data.worker !== 'storage') return
    const box = document.createElement('div')
    box.className = warning ? 'alert17 disk17' : 'disk17'
    box.setAttribute('role', 'status')
    const space = data.freeMB > 1024 ? (data.freeMB / 1024).toFixed(1) + ' GB' : data.freeMB + ' MB'
    box.textContent =
      '课程库所在的 ' +
      data.drive.replace(':', '') +
      ' 盘还剩 ' +
      space +
      '。' +
      (warning ? '空间较少，请及时清理，避免导入或保存失败。' : '') +
      (settings ? ' 当前课程库约 ' + data.libraryMB + ' MB，每次备份都会保留一份副本。' : '')
    if (data.worker === 'storage') box.textContent += ' 课程库读写异常，系统正在重试。'
    if (settings) place.before(box)
    else place.after(box)
  } catch {}
}

// Offline shortcuts and release notices. Callers supply only the tools available in their edition.
const imaEntry22 = ['ima', '腾讯 IMA 知识库', 'imaPage22', () => openIma22('', true)]
paths13.set('ima', { g: paths13.get('apps').g, entry: imaEntry22 })
pages13.set('imaPage22', 'ima')
const homeHub = (() => {
  const choices = [
    ['questions', 'pencil', 'blue', '粘贴题干或截图，直接录题'],
    ['papers', 'upload', 'teal', '添加试卷和参考答案'],
    ['points', 'search', 'blue', '从已导入的试卷找同类题'],
    ['errors', 'check', 'rose', '按错因筛选，连续复测'],
    ['plan', 'calendar', 'teal', '安排本周复习，记录学习笔记'],
    ['tonight', 'book', 'indigo', '家长选题、接着讲或复讲没答对的题'],
    ['ima', 'search', 'violet', '选知识库，按关键词查资料和出处'],
    ['geometry', 'triangle', 'indigo'],
    ['formulas', 'calc', 'orange'],
    ['kp', 'book', 'blue'],
    ['films', 'play', 'teal', '用自己的数学题演示步骤'],
    ['scenes', 'picture', 'orange'],
    ['words', 'pencil', 'blue'],
    ['bank', 'sound', 'indigo'],
    ['themes', 'file', 'forest'],
    ['poems', 'pen', 'rose'],
    ['essay', 'pencil', 'forest'],
    ['chinese', 'sound', 'violet'],
    ['novels', 'picture', 'blue'],
    ['classics', 'book', 'forest'],
    ['jojo', 'play', 'orange'],
    ['climate', 'weather', 'teal'],
    ['videos', 'play', 'blue', '按学科和关键词查找视频'],
    ['own', 'file', 'forest', '查看本机文档、图片和音频'],
  ]
  const entries = choices.map(([key, icon, color, desc]) => {
    const { entry, g } = paths13.get(key)
    const group = ownGroup14.get(key)
    return {
      key,
      title: entry[1],
      desc: desc || entry[4],
      icon,
      color,
      tags: group ? subjects[Number(group.slice(7))] : areas13[g][0],
      open: () => openPath13(key),
    }
  })
  const hub = StudyHub.create('family-tutor.home', [...tools64, ...learning20.cards, ...entries], [...learning20.keys])
  $('top13').append(hub.bell)
  return hub
})()
function showAppCenter() {
  const host = document.createElement('div')
  const wrapper = document.createElement('section')
  wrapper.className = 'new11'
  wrapper.id = 'lesson11'
  wrapper.innerHTML =
    '<div class="tools11"><h1>应用中心</h1></div>'
  wrapper.append(host)
  homeHub.mount(host)
  try { mountMarket68(wrapper,host) } catch(error) {
    wrapper.querySelector('.fd68')?.remove()
    host.hidden=false;host.style.display=''
    console.warn('应用扩展未加载，仍可使用原有工具。',error)
  }
  screen('appCenter', '')
  $('root').append(wrapper)
  const pos = pos15.get('appCenter') || 0
  if (pos) scrollTo(0, pos)
}

// Biographical details are optional and are independent of student login and PIN.
ids11.pupil27 = 'bd8ef00b4bf438890962fe53243cc33543c42686e4218f7ef5060fb68935e96f'
const pupil27 = (() => {
  const read = () => get11('pupil27').record || {}
  const schoolLine = (r) => [r.school, r.grade, r.className].filter(Boolean).map(H).join(' · ')
  function summary() {
    const r = read()
    return `<section id="fileCard27" class="paper11"><div><h2>学生档案</h2><strong>${H(r.name || '未建档')}</strong>　${schoolLine(r)}</div>
    <button type="button" onclick="pupil27.open()">${r.name ? '查看档案' : '创建档案'}</button></section>`
  }
  function open() {
    if ($('pupil27')) return
    const d = document.createElement('dialog')
    d.id = 'pupil27'
    d.className = 'box23'
    d.setAttribute('aria-labelledby', 'fileTitle27')
    d.onclose = () => d.remove()
    document.body.append(d)
    function draw(edit = false) {
      const r = read(),
        pupil = student24.active(),
        year = new Date().getFullYear()
      const input = (k, label, max, extra = '') =>
        `<label>${label}<input name="${k}" value="${H(r[k] || '')}" maxlength="${max}" ${extra}></label>`
      const medals = badge23.stats(),
        scores = Object.values(get11('scores23'))
          .filter(Boolean)
          .sort((a, b) => b.date.localeCompare(a.date))
      const facts = [
        [medals.days, '打卡天数'],
        [medals.data.filter((x) => x.at).length, '已获徽章'],
        [reward23.account().balance, '可用证据星'],
        [portal25.wrong().length, '待复练'],
      ]
      const header = `<header><h2 id="fileTitle27">${edit ? '编辑学生档案' : '学生档案'}</h2><button type="button" data-close aria-label="关闭">×</button></header>`
      d.innerHTML =
        header +
        (edit
          ? `<form autocomplete="off">
       <div class="fields27">${input('name', '姓名', 30, 'required autofocus')}<label>性别<select name="gender">${['', '男', '女'].map((x) => `<option value="${x}" ${r.gender === x ? 'selected' : ''}>${x || '未填写'}</option>`).join('')}</select></label>
       ${input('school', '学校', 70)}${input('born', '出生年份', 4, `type="number" min="1900" max="${year}" placeholder="四位年份"`)}
       <label>年级<select name="grade">${gradeOptions45(profileGrade45())}</select></label>${input('className', '班级', 18)}</div>
       <label>本学期目标<textarea name="goal" maxlength="300" rows="3" placeholder="选填，可以写一件想坚持做的事">${H(r.goal || '')}</textarea></label>
       <small>保存在本机课程库，随课程库备份。修改档案不改变学生登录或已得证据星。</small>
       <p role="alert"></p><footer><button type="button" data-back>取消</button><button type="submit" class="green">保存档案</button></footer></form>`
          : `<section class="person27"><b aria-hidden="true">${H(Array.from(r.name || '学')[0])}</b><div><h2>${H(r.name || '未建档')}</h2>
         <p>${schoolLine(r)}</p><small>${[r.gender, r.born ? r.born + ' 年生' : ''].filter(Boolean).map(H).join(' · ')}</small></div></section>
         ${r.goal ? `<p class="goal27"><strong>本学期目标</strong>　${H(r.goal)}</p>` : ''}
         <div class="facts27">${facts.map(([n, t]) => `<div><strong>${n}</strong>${t}</div>`).join('')}</div>
         <div class="links27"><button data-path="records">学习记录</button><button data-path="wishes">证据星与徽章</button><button data-path="scores">成绩管理</button><button data-path="calendar">学习日历</button></div>
         ${scores[0] ? `<p>最近成绩　${H(scores[0].date)} · ${H(scores[0].subject)}　${H(scores[0].score)} / ${H(scores[0].max)}</p>` : ''}
         <footer><small>当前家庭档案 · ${document.documentElement.dataset.container ? '家庭服务器保存' : '仅本机保存'}</small>${pupil ? '' : `<button class="green" data-edit>${r.name ? '编辑档案' : '创建档案'}</button>`}</footer>`)
      d.querySelector('[data-close]').onclick = () => d.close()
      if (!edit) {
        if (!pupil) d.querySelector('[data-edit]').onclick = () => draw(true)
        for (const b of d.querySelectorAll('[data-path]'))
          b.onclick = () => {
            d.close()
            openPath13(b.dataset.path)
          }
        return
      }
      d.querySelector('[data-back]').onclick = () => draw()
      const f = d.querySelector('form'),
        err = f.querySelector('[role=alert]')
      f.onsubmit = async (e) => {
        e.preventDefault()
        const record = {...read(), ...Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]))}
        if (record.grade !== r.grade) {
          const next=scopeForGrade50(record.grade,r.subject47)
          Object.assign(record,{course47:'',subject47:next.subject,edition:next.edition})
        }
        if (!record.name) {
          err.textContent = '请填写学生姓名。'
          return
        }
        const saveBtn = f.querySelector('[type=submit]')
        if (saveBtn.disabled || student24.active()) return
        saveBtn.disabled = true
        try {
          const id = ids11.pupil27
          await writes
          await api('progress', { [id]: { record } })
          remember[id] = {...remember[id], record}
          if (record.grade !== r.grade) {
            applyProfileScope50()
            window.refreshGrade53?.()
            if (view==='subjectsPage') subjectsPage()
          }
          prev[id] = structuredClone(remember[id])
          if ($('fileCard27')) $('fileCard27').outerHTML = summary()
          if ($('calendar26')) openPath13('calendar', false)
          if (d.open) draw()
          tip('学生档案已保存。')
        } catch {
          saveBtn.disabled = false
          err.textContent = '档案未保存，请检查本机服务后重试。'
        }
      }
    }
    draw(!read().name && !student24.active())
    d.showModal()
  }
  return { open, summary, read }
})()

// The calendar owns personal events. Board tasks, review dates and practice history stay in their source stores.
ids11.calendar26 = 'ca1e7da26bb3abf082c5ec1aa7a0e668c7d525802386d941060f89fc64bf02fa'
const calendar26 = (() => {
  const db = () => get11('calendar26'),
    write = (key, value) => put11('calendar26', key, value)
  const pad = (n) => String(n).padStart(2, '0'),
    iso = (d) => d.toISOString().slice(0, 10),
    parse = (s) => new Date(s + 'T00:00:00Z')
  const add = (day, n) => iso(new Date(+parse(day) + n * 86400000)),
    number = (day) => +parse(day) / 86400000
  const month = (d) => d.slice(0, 7),
    monday = (d) => add(d, -((parse(d).getUTCDay() + 6) % 7)),
    days = (d, n) => Array.from({ length: n }, (_, i) => add(d, i))
  const monthTitle = (d) => d.slice(0, 4) + '年' + Number(d.slice(5, 7)) + '月',
    dayLabel = (d) => Number(d.slice(5, 7)) + '月' + Number(d.slice(8)) + '日'
  const weekNames = Array.from('一二三四五六日'),
    weekday = (d) => weekNames[(parse(d).getUTCDay() + 6) % 7]
  function shiftMonth(s, n) {
    const d = parse(month(s) + '-01')
    d.setUTCMonth(d.getUTCMonth() + n)
    const start = iso(d)
    d.setUTCMonth(d.getUTCMonth() + 1, 0)
    return month(start) + '-' + pad(Math.min(+s.slice(8), d.getUTCDate()))
  }
  function monthGrid(s) {
    const start = month(s) + '-01',
      first = monday(start)
    return days(first, 7 * Math.ceil((number(shiftMonth(start, 1)) - number(first)) / 7))
  }
  const colors = ['#2d63bc', '#b05321', '#128165', '#8553b6', '#bd4677', '#47788a']
  const layers = [
    ['tasks', '任务截止日', '#aa5610'],
    ['review', '待复习内容', '#10816c'],
    ['recap', '学习复盘', '#8759b8'],
    ['foot', '学习足迹', '#667770'],
  ]
  // Runs within calendar26. Official dates are read-only and never written as user events.
  const schoolKey = 'school27',
    schoolColor = '#89601f'
  const schoolYear = [],
    useHainan = () => false,
    term27 = () => ''
  function schoolDates27() {
    return useHainan()
      ? schoolYear.map(([date, title]) => ({
          date,
          title,
          layer: schoolKey,
          official: true,
          color: schoolColor,
          note: '自建校历',
        }))
      : []
  }
  function schoolPanel27(date, go) {
    const d = document.createElement('dialog')
    d.id = 'school27'
    d.className = 'box23'
    d.setAttribute('aria-labelledby', 'schoolTitle27')
    d.onclose = () => d.remove()
    document.body.append(d)
    function render() {
      const who = pupil27.read(),
        custom = events()
          .filter(([, x]) => x.calendar === schoolKey)
          .sort((a, b) => a[1].date.localeCompare(b[1].date))
      const row = (day, title) =>
        `<button type="button" data-schoolday="${H(day)}" ${day === date ? 'aria-current="date"' : ''}><time>${H(day)}　周${weekday(day)}</time><strong>${H(title)}　›</strong></button>`
      d.innerHTML = `<header><h2 id="schoolTitle27">校历</h2><button type="button" aria-label="关闭" data-close>×</button></header>
        <div class="schoolHead27"><strong>${H(who.school || '学校安排')}</strong><button class="green" id="addSchool27">＋ 添加校内日程</button></div>
        <div class="schoolList27">${custom.map(([, x]) => row(x.date, x.title + (x.repeat ? ' · ' + repeats[x.repeat] : ''))).join('') || '<p>可补充学校通知的考试、调课、家长会和活动。</p>'}</div>
        <footer><label><input type="checkbox" id="showSchool27" ${enabled(schoolKey) ? 'checked' : ''}>在日历中显示校历</label><button data-close>完成</button></footer>`
      d.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => d.close()))
      $('showSchool27').onchange = (e) => {
        write('hide_' + schoolKey, !e.target.checked)
        go()
      }
      $('addSchool27').onclick = () => {
        d.close()
        eventEditor('', date, '', go, schoolKey)
      }
      d.querySelectorAll('[data-schoolday]').forEach(
        (b) =>
          (b.onclick = () => {
            d.close()
            reveal(schoolKey)
            mini = null
            query = ''
            searchOpen = false
            go(b.dataset.schoolday, '日')
          }),
      )
    }
    render()
    d.showModal()
  }

  const calendars = () => [
    ['mine', '我的日历', colors[0]],
    [schoolKey, '校历', schoolColor],
    ...Object.entries(db())
      .filter(([k, x]) => k.startsWith('cal_') && x)
      .map(([k, x]) => [k, x.title, colors[x.color] || colors[0]]),
  ]
  const events = () => Object.entries(db()).filter(([k, x]) => k.startsWith('ev_') && x?.date)
  const enabled = (k) => db()['hide_' + k] !== true
  function reveal(k) {
    if (!enabled(k)) write('hide_' + k, false)
  }
  const repeats = { daily: '每天', weekly: '每周', monthly: '每月' }
  function occurs(x, day) {
    if (day < x.date || (x.until && day > x.until)) return false
    if (x.date === day) return true
    return (
      x.repeat === 'daily' ||
      (x.repeat === 'weekly' && (number(day) - number(x.date)) % 7 === 0) ||
      (x.repeat === 'monthly' && day.slice(8) === x.date.slice(8))
    )
  }
  function nextOccurrence(x, today) {
    if (x.date >= today) return x.date
    if (!x.repeat || (x.until && x.until < today)) return ''
    if (x.repeat === 'daily') return today
    if (x.repeat === 'weekly') {
      const day = add(today, (7 - ((number(today) - number(x.date)) % 7)) % 7)
      return occurs(x, day) ? day : ''
    }
    // Months lacking the requested day are omitted, as in iCalendar.
    for (let n = 0; n <= 2; n++) {
      const first = shiftMonth(month(today) + '-01', n),
        day = month(first) + x.date.slice(7)
      if (day >= today && iso(parse(day)) === day && occurs(x, day)) return day
    }
    return ''
  }
  function upcoming(tasks, today) {
    const plans = events().map(([id, t]) => [id, { ...t, date: nextOccurrence(t, today), personal: true }])
    return [...tasks, ...plans]
      .filter(([, t]) => t.date >= today)
      .sort(([, a], [, b]) => (a.date + a.time).localeCompare(b.date + b.time))
      .slice(0, 4)
  }
  function reviewCounts() {
    const counts = new Map()
    function mark(due) {
      if (Number.isInteger(due) && due > 0) counts.set(due, (counts.get(due) || 0) + 1)
    }
    const words = get11('my-spelling'),
      poems = get11('poem'),
      extra = state13()
    spelling.words.forEach((w) => mark(words[w.e]?.due))
    poetry.poems.forEach((_, k) => mark(poems['p' + k]?.due))
    Object.values(get11('math')).forEach((x) => {
      if (x && !x.ok) mark(x.due)
    })
    words13.forEach((k) => mark(extra[k]?.due))
    portal25.wrong().forEach(({ a }) => mark(a.due || day11()))
    return counts
  }
  function collect(dates, allTasks) {
    const byDay = new Map(dates.map((d) => [d, []])),
      palette = new Map(calendars().map(([k, , c]) => [k, c]))
    function insert(r) {
      if (enabled(r.layer)) byDay.get(r.date)?.push(r)
    }
    for (const r of schoolDates27()) insert(r)
    for (const [id, x] of events()) {
      for (const date of dates)
        if (occurs(x, date)) insert({ ...x, date, id, layer: x.calendar, color: palette.get(x.calendar) || colors[0] })
    }
    for (const [id, x] of allTasks) if (x.date) insert({ ...x, id, layer: 'tasks', color: colors[x.status] })
    if (enabled('review')) {
      const counts = reviewCounts()
      for (const date of dates) {
        const n = counts.get(number(date))
        if (n) insert({ layer: 'review', date, color: layers[1][2], title: '待复习 ' + n + ' 项' })
      }
    }
    const logs = log23.rows(),
      visits = new Map()
    for (const row of logs) if (byDay.has(row.date)) visits.set(row.date, (visits.get(row.date) || 0) + 1)
    for (const [date, n] of visits) insert({ layer: 'foot', date, title: '讲题 ' + n + ' 题', color: layers[3][2] })
    for (const kind of ['周', '月', '学期']) {
      const [start, end] = review23.bounds(kind, -1)
      if (!get11('recap23')[kind + start] && logs.some((x) => x.date >= start && x.date <= end))
        insert({ layer: 'recap', kind, date: add(end, 1), title: '上' + kind + '复盘', color: layers[2][2] })
    }
    for (const rows of byDay.values()) rows.sort((a, b) => (a.time || '').localeCompare(b.time || ''))
    return byDay
  }
  function dialog(title, fields, submit, extra = '') {
    const d = document.createElement('dialog')
    d.className = 'box23 editCal26'
    d.setAttribute('aria-labelledby', 'editTitle26')
    d.innerHTML = `<form><h2 id="editTitle26">${title}</h2>${fields}<p role="alert"></p><div class="row">${extra}<button class="push" type="button" data-cancel>取消</button><button type="submit" class="green">保存</button></div></form>`
    const f = d.querySelector('form')
    d.onclose = () => d.remove()
    f.oninput = () => {
      f.querySelector('[role=alert]').textContent = ''
    }
    let clear28
    queueMicrotask(() => {
      if (title === '新建日程') {
        clear28 = draft28(f, 'event:new')
        f.querySelector('[name=repeat]')?.dispatchEvent(new Event('change'))
      }
    })
    f.querySelector('[data-cancel]').onclick = () => {
      clear28?.()
      d.close()
    }
    f.onsubmit = (e) => {
      e.preventDefault()
      const obj = Object.fromEntries(new FormData(f))
      obj.title = obj.title.trim()
      const error = obj.title ? submit(obj) : '请填写名称。'
      if (error) f.querySelector('[role=alert]').textContent = error
      else {
        clear28?.()
        d.close()
      }
    }
    document.body.append(d)
    d.showModal()
    return f
  }
  function newCalendar(render) {
    dialog(
      '新建日历',
      `<label>日历名称<input name="title" maxlength="28" required autofocus placeholder="例如，课外课程"></label><label>日历颜色<select name="color">${['海蓝', '琥珀', '松绿', '紫罗兰', '玫红', '青灰'].map((c, i) => `<option value="${i}">${c}</option>`).join('')}</select></label>`,
      (x) => {
        if (calendars().some(([, name]) => name === x.title)) return '已经有这个日历了，请换个名字。'
        write('cal_' + crypto.randomUUID(), x)
        render()
      },
    )
  }
  function eventEditor(id, date, time, go, calendar = 'mine') {
    const old = db()[id],
      v = old || { date, time, calendar }
    const f = dialog(
      old ? (old.repeat ? '编辑整个重复系列' : '编辑日程') : '新建日程',
      `
     <label>日程名称<input name="title" maxlength="100" placeholder="课程、练习或其他安排" required autofocus></label>
     <div class="calFields26"><label>日历<select name="calendar">${calendars()
       .map(([k, name]) => `<option value="${H(k)}">${H(name)}</option>`)
       .join('')}</select></label>
     <label>日期<input name="date" type="date" min="1000-01-01" max="9998-12-31" required></label></div>
     <label class="allDay26"><input type="checkbox" name="allDay">全天</label>
     <div id="times26" class="calFields26"><label>开始时间<input type="time" name="time" required></label><label>结束时间<input type="time" name="end" required></label></div>
     <div class="calFields26"><label>重复<select name="repeat"><option value="">不重复</option>${Object.entries(repeats)
       .map(([k, n]) => `<option value="${k}">${n}</option>`)
       .join('')}</select></label>
     <label>重复至（选填）<input name="until" type="date"></label></div>
     <label>地点<input name="place" maxlength="80" placeholder="选填"></label><label>备注<textarea rows="2" name="note" maxlength="600" placeholder="选填"></textarea></label>
     ${old?.repeat ? '<small>保存或删除将应用到这个系列的所有日期。</small>' : ''}`,
      (x) => {
        if (x.allDay) x.time = x.end = ''
        else if (x.end <= x.time) return '结束时间要晚于开始时间，请选择同一天内的时间段。'
        if (!x.repeat) x.until = ''
        if (x.until && x.until < x.date) return '重复截止日期不能早于开始日期。'
        write(id || 'ev_' + crypto.randomUUID(), x)
        reveal(x.calendar)
        go(old && occurs(x, date) ? date : x.date)
      },
      old ? '<button type="button" id="removeEvent26">删除' + (old.repeat ? '整个系列' : '日程') + '</button>' : '',
    )
    const input = (k) => f.elements.namedItem(k)
    for (const k of ['title', 'calendar', 'date', 'place', 'note', 'repeat', 'until']) input(k).value = v[k] || ''
    input('allDay').checked = !v.time
    input('time').value = v.time || '08:00'
    input('end').value =
      v.end || (v.time?.slice(0, 2) === '23' ? '23:59' : pad(+(v.time || '08').slice(0, 2) + 1) + ':00')
    function sync() {
      $('times26').hidden = input('allDay').checked
      input('time').disabled = input('end').disabled = $('times26').hidden
      input('until').disabled = !input('repeat').value
    }
    input('allDay').onchange = input('repeat').onchange = sync
    sync()
    if (old)
      $('removeEvent26').onclick = () => {
        if (!confirm(old.repeat ? '确认删除这个系列的全部日程？' : '确认删除这条日程？')) return
        write(id, null)
        f.closest('dialog').close()
        go(date)
      }
  }
  // Export personal events only, with floating local time and UTF-8 line folding.
  function exportIcs() {
    const text = (s) =>
      String(s || '')
        .replace(/\\/g, '\\\\')
        .replace(/\r\n?|\n/g, '\\n')
        .replace(/[;,]/g, '\\$&')
    const compact = (d) => d.replaceAll('-', ''),
      dt = (d, t) => compact(d) + (t ? 'T' + t.replace(':', '') + '00' : '')
    const now = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//FamilyTutor//Study calendar//ZH']
    for (const [id, x] of events()) {
      const suffix = x.time ? ':' : ';VALUE=DATE:'
      lines.push(
        'BEGIN:VEVENT',
        'UID:' + id + '@familytutor.local',
        'DTSTAMP:' + now,
        'SUMMARY:' + text(x.title),
        'DTSTART' + suffix + dt(x.date, x.time),
        'DTEND' + suffix + dt(x.time ? x.date : add(x.date, 1), x.end),
      )
      if (x.repeat)
        lines.push(
          'RRULE:FREQ=' +
            x.repeat.toUpperCase() +
            (x.until ? ';UNTIL=' + compact(x.until) + (x.time ? 'T235959' : '') : ''),
        )
      if (x.note) lines.push('DESCRIPTION:' + text(x.note))
      if (x.place) lines.push('LOCATION:' + text(x.place))
      lines.push('END:VEVENT')
    }
    lines.push('END:VCALENDAR', '')
    const enc = new TextEncoder(),
      output = lines
        .map((line) => {
          let bytes = 0,
            s = ''
          for (const char of line) {
            const len = enc.encode(char).length
            if (bytes + len > 75) {
              s += '\r\n '
              bytes = 1
            }
            bytes += len
            s += char
          }
          return s
        })
        .join('\r\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([output], { type: 'text/calendar;charset=utf-8' }))
    a.download = '学习日程.ics'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 30000)
  }
  let rail,
    mini,
    query = '',
    searchOpen = false
  const glyph = (d) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`
  const prev = glyph('M15 6l-6 6 6 6'),
    next = glyph('M9 6l6 6-6 6')
  function show({ mode, date, change, editTask, move }) {
    const monthView = mode === '月',
      agenda = mode === '列表',
      week = mode === '周',
      today = portal25.today()
    const old = $('calendar26'),
      small = innerWidth <= 1150
    const scroll = old?.dataset.mode === mode && old.dataset.day === date ? $('scroller26')?.scrollTop : null
    const go = (day = date, v = mode) => {
      if (!/^\d{4}-/.test(day) || +day.slice(0, 4) < 1000 || +day.slice(0, 4) > 9998) return
      if (day !== date) mini = null
      change(day, v)
    }
    const showRail = rail ?? !small
    const match = (x) => [x.title, x.place, x.note].join(' ').toLowerCase().includes(query.trim().toLowerCase())
    const tasks = Object.entries(visibleTasks73()).filter(([, x]) => x && !x.archived)
    const loose = tasks.filter(([, x]) => !x.date && x.status !== 2 && match(x))
    const dates = monthView
      ? monthGrid(date)
      : week
        ? days(monday(date), 7)
        : agenda
          ? days(month(date) + '-01', number(shiftMonth(month(date) + '-01', 1)) - number(month(date) + '-01'))
          : [date]
    const table = collect(dates, tasks)
    const heading = week
      ? dates[0].slice(0, 4) +
        '年' +
        dayLabel(dates[0]) +
        ' – ' +
        (dates[6].slice(0, 4) !== dates[0].slice(0, 4) ? dates[6].slice(0, 4) + '年' : '') +
        dayLabel(dates[6])
      : monthView || agenda
        ? monthTitle(date)
        : monthTitle(date) + Number(date.slice(8)) + '日'
    const controls = `<div class="calHeader26">
      <button id="rail26" title="日历侧栏" aria-label="日历侧栏" aria-expanded="${showRail}">${glyph('M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M9 3v18')}</button>
      <button id="now23">今天</button>
      <button id="before23" aria-label="上一页">${prev}</button><button id="after23" aria-label="下一页">${next}</button>
      <h1><span class="sr26">学习日历 </span><button id="heading26" aria-label="选择日期，${heading}">${heading}${glyph('M6 9l6 6 6-6')}</button><input type="date" aria-label="选择日期" min="1000-01-01" max="9998-12-31" id="pickDate23" value="${date}" tabindex="-1"></h1>
      <button id="term27">校历${term27(date) ? `<span> · ${term27(date)}</span>` : ''}</button>
      <div class="calViews26"><button id="searchCal26" aria-label="搜索日历" title="搜索日历" aria-expanded="${searchOpen}">${glyph('M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0M15 15l6 6')}</button>
      <div class="modes26">${['日', '周', '月', '列表'].map((k) => `<button data-view="${k}" aria-pressed="${mode === k}">${k === '列表' ? '日程列表' : k}</button>`).join('')}</div>
      <button id="newTask23" class="green">＋ 新建日程</button></div></div>
      ${searchOpen ? `<form id="queryTasks23"><input type="search" aria-label="搜索日历" placeholder="筛选当前日期范围内的日程、任务和记录" value="${H(query)}"><button>查找</button><button type="button" id="clearQuery26">清除</button></form>` : ''}`
    const cls = (d) => [d === today ? 'today26' : '', d === date ? 'selected26' : ''].join(' ')
    const miniDate = mini || date
    const check = ([k, n, c]) =>
      `<label class="layer26"><input type="checkbox" data-layer="${H(k)}" style="accent-color:${c}" ${enabled(k) ? 'checked' : ''}>${H(n)}</label>`
    const side = `<aside id="railPanel26" aria-label="日历侧栏">
     <div class="miniHeader26"><strong>${monthTitle(miniDate)}</strong><button data-mini="-1" aria-label="小日历上月">${prev}</button><button data-mini="1" aria-label="小日历下月">${next}</button></div>
     <div class="mini26">${weekNames.map((n) => `<span>${n}</span>`).join('')}${monthGrid(miniDate)
       .map(
         (d) =>
           `<button data-day="${d}" aria-label="切换到 ${d}" class="${cls(d)} ${month(d) !== month(miniDate) ? 'other26' : ''}">${+d.slice(8)}</button>`,
       )
       .join('')}</div>
     <div class="railLabel26">未安排任务 <button data-view="看板">任务看板</button></div>
     <div class="loose26">${loose.map(([k, t]) => `<button class="taskLine23" data-task="${H(k)}" draggable="true" title="拖到日历或点击安排时间">${H(t.title)}</button>`).join('') || '<p>没有未安排的任务</p>'}</div>
     <button id="newBoard26">＋ 新建任务</button>
     <div class="railLabel26">日历列表<button id="export26" title="导出全部个人日程为 ICS 文件">导出日程</button></div>
     ${calendars().map(check).join('')}<button id="addCal26">＋ 新建日历</button>
     <div class="railLabel26">学习记录</div>${layers.map(check).join('')}</aside>`
    const refs = []
    function chip(r, long = false) {
      const i = refs.push(r) - 1,
        timing = r.time ? r.time + (r.end ? '–' + r.end : '') : '全天'
      const title = [timing, r.title, r.place, r.note].filter(Boolean).join(' · ')
      const task = r.layer === 'tasks',
        drag = task ? `draggable="true" data-task="${H(r.id)}"` : ''
      return `<button class="event26 ${task ? 'taskLine23' : r.layer === 'foot' ? 'visitLine23' : ''}" data-entry="${i}" ${drag} style="--event26:${r.color}" title="${H(title)}" aria-label="${H(title)}">
       ${long ? `<time>${H(timing)}</time>` : ''}<span>${r.status === 2 ? '✓ ' : ''}${!long && r.time ? '<time>' + H(r.time) + ' </time>' : ''}${H(r.title)}${long && r.place ? ' · ' + H(r.place) : ''}</span></button>`
    }
    const matches = (day) => table.get(day).filter(match)
    const dayNo = (d) =>
      `<button data-day="${d}" aria-label="查看 ${d}" class="day26 ${cls(d)}">${+d.slice(8) === 1 ? dayLabel(d) : +d.slice(8)}</button>`
    const slot = (day, hour = '') => `data-slot="${day}" data-hour="${hour}"`
    function monthly() {
      return `<div class="month26" style="--weeks:${dates.length / 7}">${weekNames.map((x) => `<div class="weekName26">周${x}</div>`).join('')}
       ${dates
         .map((day) => {
           const rows = matches(day),
             overflow = rows.length > 2
           return `<section ${slot(day)} class="${month(day) !== month(date) ? 'other26' : ''} ${day === date ? 'chosen26' : ''}">
         ${dayNo(day)}${rows
           .slice(0, 2)
           .map((x) => chip(x))
           .join(
             '',
           )}${overflow ? `<button class="extra26" data-day="${day}">还有 ${rows.length - 2} 项</button>` : ''}</section>`
         })
         .join('')}</div>`
    }
    function timeline() {
      const cells = dates.map((d) => matches(d))
      const headers = dates.map((day) => `<div class="weekName26">周${weekday(day)} ${dayNo(day)}</div>`).join('')
      const strip = (h) =>
        dates
          .map(
            (day, i) =>
              `<section ${slot(day, h)} class="${day === today ? 'chosen26' : ''}">${cells[i]
                .filter((x) => (h === '' ? !x.time : x.time && +x.time.slice(0, 2) === h))
                .map((x) => chip(x, !week))
                .join('')}</section>`,
          )
          .join('')
      return `<div class="timeline26 ${week ? 'week26' : ''}"><div class="weekName26">时间</div>${headers}
       <div class="allRow26"><div class="hourLabel26">全天</div>${strip('')}</div>
       ${Array.from({ length: 24 }, (_, i) => `<div class="hourLabel26">${pad(i)}:00</div>${strip(i)}`).join('')}</div>`
    }
    function agendaList() {
      return `<div class="agenda26">${
        dates
          .filter((day) => matches(day).length)
          .map(
            (day) =>
              `<section><button data-day="${day}">${dayLabel(day)}　周${weekday(day)}</button>${matches(day)
                .map((x) => chip(x, true))
                .join('')}</section>`,
          )
          .join('') || '<p>这段时间没有符合条件的日程。</p>'
      }</div>`
    }
    const noMatch = query && !dates.some((d) => matches(d).length)
    ui11(
      'tasksPage23',
      `<section id="calendar26" data-mode="${mode}" data-day="${date}" aria-label="学习日历">${controls}
     <div class="calBody26">${showRail ? side : ''}<div class="calMain26">
     ${noMatch && !agenda ? '<p role="status">当前日期范围内没有匹配项。</p>' : ''}
     <div id="scroller26">${monthView ? monthly() : agenda ? agendaList() : timeline()}</div></div></div></section>`,
    )
    const root = $('calendar26')
    function bind(selector, fn) {
      root.querySelectorAll(selector).forEach((b) => (b.onclick = () => fn(b)))
    }
    $('term27').onclick = () => schoolPanel27(date, go)
    $('rail26').onclick = () => {
      rail = !showRail
      go()
    }
    $('now23').onclick = () => {
      mini = null
      go(today)
    }
    const shift = (n) => go(monthView || agenda ? shiftMonth(date, n) : add(date, n * (week ? 7 : 1)))
    $('before23').onclick = () => shift(-1)
    $('after23').onclick = () => shift(1)
    const picker = $('pickDate23')
    picker.onchange = () => {
      if (picker.value && picker.checkValidity()) go(picker.value)
    }
    $('heading26').onclick = () => {
      if (picker.showPicker)
        try {
          picker.showPicker()
          return
        } catch {}
      picker.classList.add('visible26')
      picker.focus()
    }
    $('searchCal26').onclick = () => {
      searchOpen = !searchOpen
      query = ''
      go()
      $('queryTasks23')?.querySelector('input').focus()
    }
    if (searchOpen) {
      $('queryTasks23').onsubmit = (e) => {
        e.preventDefault()
        query = e.target.querySelector('input').value
        go()
      }
      $('clearQuery26').onclick = () => {
        query = ''
        searchOpen = false
        go()
      }
    }
    bind('[data-view]', (b) => (b.dataset.view === '看板' ? openPath13('board') : go(date, b.dataset.view)))
    bind('[data-mini]', (b) => {
      mini = shiftMonth(miniDate, +b.dataset.mini)
      go()
    })
    bind('[data-day]', (b) => {
      const inRail = !!b.closest('aside')
      if (inRail && small) rail = false
      mini = null
      go(b.dataset.day, inRail ? mode : '日')
    })
    bind('[data-entry]', (b) => {
      const r = refs[b.dataset.entry]
      if (r.official) schoolPanel27(r.date, go)
      else if (r.layer === 'tasks') editTask(r.id)
      else if (r.layer === 'foot') log23.at(r.date)
      else if (r.layer === 'review') review11(number(r.date) - day11())
      else if (r.layer === 'recap') review23.last(r.kind)
      else eventEditor(r.id, r.date, r.time, go)
    })
    if (showRail) {
      $('addCal26').onclick = () => newCalendar(() => go())
      $('newBoard26').onclick = () => editTask('', date)
      $('export26').onclick = exportIcs
      root.querySelectorAll('[data-layer]').forEach(
        (input) =>
          (input.onchange = () => {
            write('hide_' + input.dataset.layer, !input.checked)
            go()
          }),
      )
      bind('.loose26 [data-task]', (b) => editTask(b.dataset.task, date))
    }
    const create = (day, time = '') =>
      eventEditor('', day, time, (newDay) => {
        query = ''
        go(newDay)
      })
    $('newTask23').onclick = () => create(date)
    const mime = 'application/x-family-task'
    root
      .querySelectorAll('[data-task]')
      .forEach((b) => (b.ondragstart = (e) => e.dataTransfer.setData(mime, b.dataset.task)))
    for (const b of root.querySelectorAll('[data-slot]')) {
      const { slot: day, hour } = b.dataset,
        time = hour === '' ? '' : pad(hour) + ':00'
      b.onclick = (e) => {
        if (e.target === b) create(day, time)
      }
      b.ondragover = (e) => {
        if (e.dataTransfer.types.includes(mime)) {
          e.preventDefault()
          b.classList.add('target26')
        }
      }
      b.ondragleave = (e) => {
        if (!b.contains(e.relatedTarget)) b.classList.remove('target26')
      }
      b.ondrop = (e) => {
        e.preventDefault()
        b.classList.remove('target26')
        const key = e.dataTransfer.getData(mime),
          task = tasks.find(([id]) => key === id)?.[1]
        if (!task) return
        reveal('tasks')
        move(key, { date: day, time: monthView ? task.time || '' : time })
      }
    }
    if (!monthView && !agenda) {
      const pane = $('scroller26')
      const first = pane.querySelector('[data-hour="7"]')
      pane.scrollTop = scroll ?? Math.max(0, first.offsetTop - pane.querySelector('.allRow26').offsetHeight - 45)
    }
  }
  return { show, reveal, upcoming }
})()

ids11.links25 = '891581aac7554025af0f4483bb00d185721a327c0b50586b16bddb1448c789b3'
const links25 = (() => {
  const groups = ['课程官网', '学习账号', '学校公众号', '课本出版社', '教育资讯', '学习工具', '其他']
  const presets = []
  const allLinks = () =>
    Object.entries({
      ...Object.fromEntries(
        presets.map(([name, url, i, note, star], k) => [
          'site' + k,
          { name, url, group: groups[i], note, star: !!star },
        ]),
      ),
      ...get11('links25'),
    }).filter(([, v]) => v)
  const active = () => allLinks().filter(([, v]) => !v.bin)
  const match = (v, m) => [v.name, v.url, v.group, v.note].join(' ').toLowerCase().includes(m)
  function safe(s) {
    try {
      const u = new URL(s)
      if (
        !/^https?:$/.test(u.protocol) ||
        u.username ||
        u.password ||
        /[?&#](?:password|passwd|token|access_token|api_key|secret)=/i.test(s)
      )
        return ''
      return u.href
    } catch {
      return ''
    }
  }
  function clean(x) {
    if (!x || !groups.includes(x.group) || typeof x.name !== 'string' || !x.name.trim() || x.name.length > 70) return
    const url = typeof x.url === 'string' ? x.url.trim() : '',
      note = typeof x.note === 'string' ? x.note.trim() : ''
    if (url.length > 2000 || note.length > 160 || (!url && x.group !== '学校公众号') || (url && !safe(url))) return
    return { name: x.name.trim(), group: x.group, url: url ? safe(url) : '', note, star: x.star === true }
  }
  function anchor(v) {
    const url = safe(v.url)
    return url
      ? `<a href="${H(url)}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${H(v.name)} ↗</a>`
      : `<b>${H(v.name)}</b>`
  }
  const choices = groups.map((g) => `<option>${g}</option>`).join('')
  function show(filter = '') {
    let bin = false,
      stars = false
    ui11(
      'linksPage25',
      `<section class="page25"><div class="title25"><h1>学习链接</h1><button class="green" id="newLink25">＋ 新增链接</button></div>
    <p class="muted25" id="linkCount25"></p>
    <details id="transfer25"><summary>导入与导出</summary><p>导出在用链接和备注，默认不含学习账号。导入本页导出的 JSON 文件，跳过重复项和无效网址。</p>
     <div class="row"><label><input type="checkbox" id="accounts25"> 包含学习账号</label><button id="export25">导出链接</button><button id="import25">导入链接</button><input hidden type="file" accept=".json" id="data25"></div><p role="status"></p></details>
    <div class="filters25"><input type="search" id="linkQuery25" placeholder="搜名称、网址或用途，如外研版、科学" aria-label="搜索学习链接"><select id="categories25" aria-label="链接分类"><option value="">全部分类</option>${choices}</select><button id="stars25">我的常用</button><button id="bin25">回收站</button></div><div id="sites25"></div></section>`,
    )
    const out = $('sites25'),
      type = $('categories25'),
      q = $('linkQuery25'),
      report = $('transfer25').querySelector('[role=status]')
    q.value = filter
    function draw() {
      const sites = allLinks(),
        here = active(),
        term = q.value.trim().toLowerCase()
      $('linkCount25').textContent = '共 ' + here.length + ' 个链接 · 账号只记入口和提示，请勿填写密码或验证码。'
      $('stars25').textContent = '我的常用 · ' + here.filter(([, v]) => v.star).length
      $('bin25').textContent = '回收站 · ' + (sites.length - here.length)
      $('stars25').setAttribute('aria-pressed', stars)
      $('bin25').setAttribute('aria-pressed', bin)
      out.innerHTML =
        groups
          .map((g) => {
            if (type.value && type.value !== g) return ''
            const items = sites.filter(
              ([, v]) => v.group === g && !!v.bin === bin && (!stars || v.star) && match(v, term),
            )
            if (!items.length) return ''
            return `<h2>${g} <small>${items.length}</small></h2><div class="siteGrid25">${items
              .map(
                ([key, v]) => `<article data-site="${H(key)}">
         ${bin ? '' : `<button data-do="star" aria-pressed="${!!v.star}" title="${v.star ? '移除常用' : '加入常用'}" aria-label="${H(v.name)} 加入常用">${v.star ? '★' : '☆'}</button>`}
         <div>${anchor(v)}<small>${v.url ? H(v.url) : '微信内搜索公众号'}</small>${v.note ? '<small>' + H(v.note) + '</small>' : ''}</div>
         ${bin ? '<button data-do="restore">恢复</button>' : (v.url ? '' : '<button data-do="copy">复制名称</button>') + '<button data-do="edit">编辑</button><button data-do="remove" title="移入回收站">移除</button>'}</article>`,
              )
              .join('')}</div>`
          })
          .join('') ||
        `<p class="muted25">${bin ? '回收站内没有符合条件的链接。' : stars ? '点击链接左边的星号，就能在这里找到它。' : type.value === '学校公众号' ? '点「新增链接」填写学校公众号名称，可不填网址。' : '没有找到匹配的链接，换个词或新增一个。'}</p>`
    }
    function edit(k, v) {
      const d = document.createElement('dialog')
      d.className = 'box23 linkEdit25'
      d.innerHTML = `<form autocomplete="off"><h2>${k ? '编辑' : '新增'}学习链接</h2>
       <label>分类<select name="group">${choices}</select></label><label>名称<input name="name" maxlength="70" required placeholder="课程名、平台或学校公众号名称"></label>
       <label>网址<input name="url" maxlength="2000" placeholder="https://…　公众号可不填"></label>
       <label>用途或账号提示<input name="note" maxlength="160" placeholder="如七年级英语、微信号或账号尾号"></label>
       <small>请勿填写密码、验证码或带登录凭证的网址。</small><p role="alert"></p>
       <div class="row"><button type="button">取消</button><button class="green">保存链接</button></div></form>`
      document.body.append(d)
      const f = d.querySelector('form')
      for (const name of ['name', 'url', 'note', 'group']) f.elements[name].value = v[name] || ''
      const forget28 = draft28(f, 'link:' + (k || 'new'))
      f.querySelector('button').onclick = () => {
        forget28()
        d.close()
      }
      d.onclose = () => d.remove()
      f.onsubmit = (e) => {
        e.preventDefault()
        const item = clean({ ...Object.fromEntries(new FormData(f)), star: !!v.star })
        if (!item) {
          d.querySelector('[role=alert]').textContent = '请填写名称和完整的 http 或 https 网址，学校公众号可只填名称。'
          return
        }
        forget28()
        put11('links25', k || crypto.randomUUID(), item)
        q.value = ''
        type.value = ''
        bin = stars = false
        draw()
        d.close()
      }
      d.showModal()
    }
    out.onclick = async (e) => {
      const b = e.target.closest('button[data-do]')
      if (!b) return
      const k = b.closest('article').dataset.site,
        v = allLinks().find(([id]) => id === k)[1]
      if (b.dataset.do === 'edit') return edit(k, v)
      if (b.dataset.do === 'copy') {
        try {
          await navigator.clipboard.writeText(v.name)
          tip('已复制，可到微信搜索。')
        } catch {
          tip('请选中名称复制。')
        }
        return
      }
      put11('links25', k, b.dataset.do === 'star' ? { ...v, star: !v.star } : { ...v, bin: b.dataset.do === 'remove' })
      draw()
    }
    $('newLink25').onclick = () => edit('', { group: type.value || groups[0] })
    $('stars25').onclick = () => {
      bin = false
      stars = !stars
      draw()
    }
    $('bin25').onclick = () => {
      bin = !bin
      stars = false
      q.value = type.value = ''
      draw()
    }
    q.oninput = type.onchange = draw
    $('export25').onclick = () => {
      const arr = active()
        .map(([, x]) => x)
        .filter((x) => $('accounts25').checked || x.group !== '学习账号')
      const a = document.createElement('a')
      a.download = '家有同桌-学习链接.json'
      a.href = URL.createObjectURL(new Blob([JSON.stringify(arr, null, 2)], { type: 'application/json' }))
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    }
    const file = $('data25')
    $('import25').onclick = () => file.click()
    file.onchange = async () => {
      const f = file.files[0]
      file.value = ''
      if (!f) return
      try {
        if (f.size > 1000000) throw Error()
        const list = JSON.parse(await f.text())
        if (!Array.isArray(list) || list.length > 500) throw Error()
        const identity = (x) => JSON.stringify([x.group, x.name, x.url])
        const seen = new Set(allLinks().map(([, x]) => identity(x)))
        let n = 0
        for (const v of list) {
          const x = clean(v)
          if (!x || seen.has(identity(x))) continue
          get11('links25')[crypto.randomUUID()] = x
          seen.add(identity(x))
          n++
        }
        if (n) await save()
        report.textContent = '新增 ' + n + ' 个，跳过 ' + (list.length - n) + ' 个。'
        stars = bin = false
        q.value = type.value = ''
        draw()
      } catch {
        report.textContent = '请选择本页导出的 JSON 文件，最多 500 条、1 MB。'
      }
    }
    draw()
  }
  return { show, active, match, anchor }
})()

const skills25 = (() => {
  const entries = [
    ['导入与找题', '导入整张试卷', '把照片、PDF 或 Word 合成一份试卷。', 'papers', '拍整页 扫描 试卷识别'],
    ['导入与找题', '只问一道题', '粘贴题干或截图，单独录入一道题。', 'questions', '拍题'],
    ['导入与找题', '找同类题', '从已有试卷里按知识点筛选。', 'points', '题库'],
    ['导入与找题', '查知识库', '用腾讯 IMA 搜索资料，核对来源。', 'ima', '参考资料'],
    ['讲懂一道题', '自己先想', '从题目的已知条件出发，说出第一步。', '@ask', '不会做 没思路'],
    ['讲懂一道题', '换个提示', '看一条线索，再试着往下做。', '@hint', '孩子没听懂 卡住了 提醒'],
    ['讲懂一道题', '分步讲解', '逐步展开解法，找出没跟上的一步。', '@explain', '孩子没听懂 详细讲讲 读题'],
    ['讲懂一道题', '看图解或提纲', '对照原题看图示，或梳理解题顺序。', '@diagram', '动画 画图'],
    ['讲懂一道题', '做一道变式', '换个条件独立练一次，再展开答案。', '@practice', '孩子没听懂 举一反三 相似题'],
    ['讲懂一道题', '看视频讲解', '找配套视频，也可以按这道题生成微课。', '@video', '视频课'],
    ['巩固与复习', '今日学习', '从热身、复述到检测和变式。', 'study', '带课 学习 恢复'],
    ['巩固与复习', '考点动画', '搜知识点，拖动参数，再换个条件试试。', 'topics34', '考点 动画 互动图解 专题'],
    ['巩固与复习', '知识地图', '按学科、知识点和掌握情况找题。', 'atlas29', '掌握 复习 证据'],
    ['巩固与复习', '记忆训练', '五种训练模式，自建记忆卡。', 'mem29', '课文 背诵 记忆'],
    ['巩固与复习', '备课与计划', '生成次日或一周备课单，加入日历。', 'prep29', '课前 备课 计划'],
    ['巩固与复习', '学情报告', '查看原答与核对依据，分享进步海报。', 'analysis29', '报告 复盘 错因'],
    ['巩固与复习', '错题复测', '筛选要订正的错题，逐题复测。', 'errors', '复习 考前'],
    ['巩固与复习', '跟读英语', '选一段对话，听示范、录音并回听。', 'oral', '练口语'],
    ['巩固与复习', '背诵课文', '从英语课本选一课，听读并练习。', 'english', '英语课文'],
    ['巩固与复习', '词语听写', '听读音、看拼音，写出语文字词。', 'chars', '语文'],
    ['巩固与复习', '读懂文言文', '对照原文和译文，练习重点字词。', 'classical', '古文'],
    ['记录与鼓励', '生成学习报告', '按周、月或学期复盘，下载报告。', 'review', '周报 月报'],
    ['记录与鼓励', '记录考试进步', '录入成绩，对比同科考试并生成海报。', 'scores', '成绩单'],
    [
      '记录与鼓励',
      '制作勋章海报',
      '佩戴已解锁的勋章，制作收藏海报或手机壁纸。',
      'wishes',
      '打卡 兑换 收藏 纪念 壁纸 徽章',
    ],
  ].map(([group, name, desc, key, words], i) => ({ group, name, desc, key, words, i }))
  const groups = [...new Set(entries.map((x) => x.group))]
  const match = (x, m) => [x.group, x.name, x.desc, x.words].join(' ').toLowerCase().includes(m)
  function run(x, here = false) {
    const k = x.key
    if (k === 'ima' && here) return openIma22(evening.pack[evening.current()]?.title)
    if (!k.startsWith('@')) return openPath13(k)
    const tab = k.slice(1)
    if (!custom23.on(tab)) return custom23.dialog()
    if (here && $('fContent')) return evening.panel(tab)
    openPath13('tonight')
    evening.prep22(tab)
    const info = $('root').querySelector('.help22')
    if (info) info.textContent = '已选「' + x.name + '」，选好题目后点「开始讲题」。'
  }
  function info(x, here = false) {
    const d = document.createElement('dialog')
    d.className = 'box23 skillInfo25'
    const hidden = x.key.startsWith('@') && !custom23.on(x.key.slice(1))
    const note = hidden
      ? '已在自定义页面隐藏。先开启对应讲题方式。'
      : x.key.startsWith('@')
        ? here
          ? '使用当前这道题。'
          : '下一步先选试卷和题目。'
        : x.key === 'ima'
          ? '需要本人授权腾讯 IMA，搜索时会发送关键词。'
          : ''
    d.innerHTML = `<h2>${x.name}</h2><p>${x.desc}</p><p>${note}</p><div class="row"><button>取消</button><button class="green">${hidden ? '去开启' : x.key.startsWith('@') ? (here ? '用于这道题' : '去选题') : '打开'}</button></div>`
    document.body.append(d)
    d.onclose = () => d.remove()
    d.querySelector('button').onclick = () => d.close()
    d.querySelector('.green').onclick = () => {
      d.close()
      run(x, here)
    }
    d.showModal()
  }
  function show() {
    ui11(
      'skillsPage25',
      `<section class="page25"><div class="title25"><h1>技能库</h1><button onclick="openPath13('apps')">全部应用</button></div>
    <p class="muted25">${entries.length} 个学习技能 · 点开看用法。讲题时可直接对当前题目使用。</p>
    <div class="filters25"><input type="search" id="skillQuery25" placeholder="搜技能或问题，比如没听懂、找同类题、口语" aria-label="搜索技能"><select id="skillGroup25" aria-label="技能分类"><option value="">全部分类</option>${groups.map((t) => '<option>' + t + '</option>').join('')}</select></div>
    <div id="skills25"></div></section>`,
    )
    const q = $('skillQuery25'),
      group = $('skillGroup25'),
      out = $('skills25')
    function draw() {
      out.innerHTML =
        groups
          .map((g, j) => {
            const list = entries.filter(
              (x) => (!group.value || g === group.value) && x.group === g && match(x, q.value.toLowerCase().trim()),
            )
            return list.length
              ? `<h2>${g} <small>${list.length}</small></h2><div class="skillGrid25 sg${j}">${list.map((x) => `<button data-skill="${x.i}"><i>${portal25.icon(x.key)}</i><span><b>${x.name}</b><small>${x.desc}</small>${x.key === 'ima' ? '<em id="imaSkill25">需授权</em>' : ''}</span></button>`).join('')}</div>`
              : ''
          })
          .join('') || '<p>没有匹配的技能，试试「提示」或「复习」。</p>'
      const status = $('imaSkill25')
      if (status)
        portal25.ima().then((x) => (status.textContent = imaLabel47(x)))
    }
    out.onclick = (e) => {
      const b = e.target.closest('[data-skill]')
      if (b) info(entries[b.dataset.skill])
    }
    q.oninput = group.onchange = draw
    draw()
  }
  function here() {
    const d = document.createElement('dialog')
    d.className = 'box23 skillInfo25'
    d.innerHTML = `<div class="title25"><h2>这道题怎么学</h2><button>关闭</button></div><p>${H(evening.pack[evening.current()]?.title)}</p><div class="skillList25">${entries
      .filter((x) => x.key.startsWith('@') || x.key === 'ima')
      .map((x) => `<button data-skill="${x.i}">${portal25.icon(x.key)}${x.name}</button>`)
      .join('')}</div>`
    d.onclick = (e) => {
      const b = e.target.closest('button')
      if (!b) return
      d.close()
      if (b.dataset.skill) info(entries[b.dataset.skill], true)
    }
    d.onclose = () => d.remove()
    document.body.append(d)
    d.showModal()
  }
  return { show, here, entries, match, info, run }
})()

/* The dials only render a snapshot. They never create events or change a goal. */
const cockpit46=(()=>{
  const point=(angle,radius)=>[64-radius*Math.cos(angle),65-radius*Math.sin(angle)].map(n=>n.toFixed(2))
  function dial(pct,goal=null){
    const has=Number.isFinite(pct),value=has?Math.max(0,Math.min(100,pct)):0
    const n=Number(value.toFixed(1))
    const label=!has?'—':n===100&&value<100?'<100%':n===0&&value>0?'<0.1%':n+'%'
    const tick=(at,r1,r2,cls='')=>{
      const angle=Math.PI*at/100
      return `<path class="${cls}" d="M${point(angle,r1)}L${point(angle,r2)}"/>`
    }
    const arc='M10 65A54 54 0 0 1 118 65'
    return `<span class="dial46"><svg viewBox="0 0 128 76" aria-hidden="true" fill="none">
      <path class="track46" d="${arc}" stroke-width="8" stroke-linecap="round"/>
      ${value>0?`<path d="${arc}" stroke="currentColor" stroke-width="8" pathLength="100" stroke-dasharray="${value} 100" stroke-linecap="round"/>`:''}
      <g stroke="#9cabbe" stroke-width="1.25">${Array.from({length:11},(_,i)=>tick(i*10,41+(i%5?3:0),47)).join('')}</g>
      ${Number.isFinite(goal)?tick(goal,47,61,'target46'):''}</svg><b>${label.replace('<','&lt;')}</b></span>`
  }
  function overview(todayTasks,review,learning){
    const complete=todayTasks.filter(x=>x.status===2).length
    const fixed=review.filter(r=>r.status==='已订正').length
    const active=review.filter(r=>r.a.wrong).length
    const seen=learning.list.filter(x=>x.visits.length||x.events.length).length
    const unit=(title,n,total,desc,empty,link)=>`<button class="unit46" type="button" onclick="openPath13('${link}')">
        ${dial(total?100*n/total:null)}
        <span class="detail46"><strong>${title}</strong>
        <small>${total?desc+' '+n+' / '+total:empty}</small></span>
        <span class="arrow46" aria-hidden="true">›</span></button>`
    return `<section class="cockpit46" aria-labelledby="cockpitTitle46">
      <header><h2 id="cockpitTitle46" class="title35">学习驾驶舱</h2><small>计划按今天统计，订正和覆盖按累计记录统计</small></header>
      <div class="dials46">
        ${unit('今日计划',complete,todayTasks.length,'已完成','今天还没排任务','todo')}
        ${unit('错题订正',fixed,fixed+active,'已订正','还没有复练记录','errors')}
        ${unit('学习覆盖',seen,learning.list.length,'已接触','还没有学习内容','atlas29')}
      </div></section>`
  }
  function score(row,goal,subject){
    if(!row)return ''
    const rate=r=>100*r.score/r.max
    const target=goal?rate(goal):null
    let text='可在「各科目标」中设定目标'
    if(goal){
      const gap=rate(row)-target,mag=Math.abs(gap),delta=Number(mag.toFixed(2))
      const explain=mag<1e-9?'与当前目标持平':(gap>0?'高于目标 ':'距目标还差 ')+(delta||'不足 0.01')+' 个百分点'
      text=`<i aria-hidden="true"></i>当前目标 ${Number(target.toFixed(2))}%<br>${explain}`
    }
    return `<div class="scoreDial46" aria-live="polite">${dial(rate(row),target)}
      <span class="detail46"><strong>${subject} · 最近得分率</strong><small>${text}</small></span></div>`
  }
  return {overview,score}
})()
;

const portal25 = (() => {
  const lines = {
    papers: 'M5 3h14v18H5z M8 8h8M8 12h8M8 16h5',
    questions: 'M4 20l4-1L20 7l-4-4L4 15z M13 6l4 4',
    tonight: 'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1z M12 6v14',
    errors: 'M5 3h14v18H5z M9 9l6 6M15 9l-6 6',
    wishes: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
    records: 'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2',
    todo: 'M4 6l2 2 3-4 M12 6h9M4 13l2 2 3-4M12 13h9M12 20h9',
    review: 'M4 4v16h16 M8 16v-4 M13 16V6 M18 16V9',
    calendar: 'M3 5h18v16H3zM7 3v5m10-5v5M3 11h18',
    skills: 'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
    ima: 'M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0M15 15l6 6',
    '@video': 'M3 4h18v16H3z M10 8l6 4-6 4z',
    '@diagram': 'M12 2l10 18H2zM12 2v18',
    '@hint': 'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4',
    spoken: 'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10a7 7 0 0 0 14 0M12 17v5',
    links: 'M9 12l7-7a4 4 0 1 1 5 6l-5 5M15 12l-7 7a4 4 0 1 1-5-6l5-5',
    check: 'M3 12l6 6L21 5',
  }
  const icon = (k) =>
    `<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${lines[k] || lines[{ today: 'papers', scores: 'review', english: 'tonight', texts: 'tonight', cnwords: 'questions', points: 'ima', '@explain': 'todo', '@practice': 'questions', '@ask': 'tonight' }[k]] || lines.skills}"/></svg>`
  const date = (d) =>
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  const today = () => date(new Date())
  const stamp = (ms) => date(new Date(ms)) + ' ' + new Date(ms).toTimeString().slice(0, 5)
  const stash = (k, v) => {
    try {
      if (v === undefined) return JSON.parse(localStorage.getItem('tutor25.' + k))
      localStorage.setItem('tutor25.' + k, JSON.stringify(v))
    } catch {
      return null
    }
  }
  const imaCount = (n, more) => stash('ima', n === null ? null : { n, more })
  async function ima() {
    try {
      const r = await fetch('/api/ima', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Tutor': 'local' },
        body: '{"action":"status"}',
        signal: AbortSignal.timeout(2600),
        credentials: 'same-origin',
        redirect: 'error',
      })
      const state = await r.json()
      return typeof state.configured === 'boolean' ? state.configured : null
    } catch {
      return null
    }
  }
  const taskList = () =>
    Object.entries(visibleTasks73())
      .filter(([, t]) => t && !t.archived && t.status !== 2)
      .sort(([, a], [, b]) => ((a.date || '9999') + a.time).localeCompare((b.date || '9999') + b.time))
  const wrong = () => errorRows().filter((r) => r.a.wrong)
  const nav = (key, t, cls = '') => `<button class="${cls}" onclick="openPath13('${key}')">${t}</button>`
  function updateProgress() {
    const n = all.flatMap((o) => o.items).filter((x) => ['busy', 'wait'].includes(x.state)).length
    if ($('running25')) $('running25').textContent = n ? '正在备课 ' + n + ' 题' : ''
  }
  async function connection() {
    const part = $('health25'),
      bk = $('bk25'),
      imaNode = $('kb25')
    ima().then((ok) => {
      const cache = stash('ima')
      if (imaNode)
        imaNode.textContent = ok
          ? 'IMA ' + (cache ? '上次加载 ' + cache.n + (cache.more ? '+' : '') + ' 个知识库' : '已配置')
          : 'IMA ' + imaLabel47(ok)
    })
    let h = {}
    try {
      h = await api('health')
    } catch {}
    if (part)
      part.textContent = !h.ready
        ? '本机服务未连接'
        : !h.worker
          ? '备课服务待重启 ›'
          : h.worker === 'off'
            ? '本机引导卡'
            : h.worker === 'storage'
              ? '课程库空间不足'
              : '本机服务正常'
    const last = h.backup === undefined ? stash('lastBackup') : h.backup
    if (bk) bk.textContent = last ? '最近备份 ' + stamp(last) : h.backup === undefined ? '查看备份' : '尚未备份'
  }
  function dashboard() {
    const review46 = errorRows(), learning46 = coach29.build(), day46 = today()
    const tasks46 = Object.values(visibleTasks73()).filter(t=>t && !t.archived && t.date===day46)
    const list = log23.rows(),
      days = list.filter((x) => x.date === day46),
      errors = review46.filter(r=>r.a.wrong),
      tasks = taskList()
    const correct = days.filter((r) => r.earned || r.kind === 'ok').length,
      checked = days.some((r) => r.stamp)
    const feedback = checked
      ? correct
        ? '今天已打卡，独立答对了 ' + correct + ' 道题！试着用自己的话讲讲解法。'
        : '今天已打卡！先想出第一步，卡住了可以换个提示。'
      : days.length
        ? '今天已有 ' + days.length + ' 道练习记录。可以选一道题复述并检测。'
        : errors.length
          ? '有 ' + errors.length + ' 道错题待复练，先挑一道试试。'
          : all.length
            ? '点开最近的试卷，选一道题一起讲。'
            : '从一份试卷开始，也可以只问一道题。'
    const total = all.filter(o=>!o.built).reduce((n, o) => n + o.items.length, 0),
      recent = all.findIndex((o) => o.id === remember[hash15]?.recent && remember[o.id]?.last)
    const hour = new Date().getHours(),
      hi = hour < 6 ? '夜深了' : hour < 12 ? '上午好' : hour < 14 ? '中午好' : hour < 18 ? '下午好' : '晚上好'
    const books = all
      .map((o, i) => ({ o, i }))
      .sort(
        (a, b) =>
          Number(b.i === recent) - Number(a.i === recent) ||
          Number(a.o.built || 0) - Number(b.o.built || 0) ||
          (b.o.created || 0) - (a.o.created || 0),
      )
    const metric = (key, n, label, detail, dest = key) =>
      nav(dest, `<i>${icon(key)}</i><span><b>${n}</b>${label}<small>${detail}</small></span>`, 'metric25')
    const head = (k, t, p, go) => `<header>${icon(k)}<h2>${t}</h2>${nav(p, go + ' ›')}</header>`
    ui11(
      'overview25',
      `<section class="page25" id="dash25">

     <div class="title25"><div><h1>学习概览</h1><p>${hi}<span id="hello25"></span><span class="date64">　·　${design35.dateLabel()}</span>${medals37.home()}</p>
       <p>${feedback}</p>${review23.home()}</div>
       <div class="row">${nav('papers', '＋ 导入试卷', 'green')}${nav('questions', '导入试题')}${recent >= 0 ? `<button onclick="resumeOld(${recent})">继续讲题</button>` : nav('tonight', '进入讲题')}</div>
     </div>
     ${coach29.home(learning46)||'<div class="intro29"><div><b>从一道题开始</b><span>先试一道题，想想第一步怎么做。</span></div><div class="row">'+nav('study','开始今天的学习','green')+'</div></div>'}
     ${window.familyMath7?.panel()||''}
     <div id="pre29" ></div>
     <div class="metrics25">${metric('papers',all.filter(o=>!o.built).length,'我的试卷', '共 ' + total + ' 道题', 'today')}${metric('errors', errors.length, '待复练', '打开错题本')}${metric('records', days.length, '今日看过原题', days.length ? '已标结果 ' + days.filter((r) => ['ok', 'retry', 'hint', 'mistake'].includes(r.kind)).length + ' 题' : '今日暂无原题记录')}${metric('wishes', reward23.account().balance, '可用证据星', badge23.stats().days ? '已解锁 ' + badge23.stats().data.filter((x) => x.at).length + ' 枚勋章' : '独立复述可获徽章')}</div>

     ${cockpit46.overview(tasks46,review46,learning46)}
    <div class="appNav34">${nav('library34', '教材库')}${nav('topics34', '考点动画')}${nav('papers34', '试题讲解')}${nav('videos', '本机视频')}</div>
    ${design35.activity()}
     <div class="grids25">
       <section>${head('papers', '最近试卷', 'today', '全部')}${
         books
           .slice(0, 4)
           .map(
             ({ o, i }) =>
               `<button class="line25" onclick="choose(${i})"><b>${o.built?"示例卷 · ":""}${H(o.name)}</b><small>${H(subjectOf(o))} · 已学 ${studyCount26(o)} / ${o.items.length} 题</small><progress aria-label="试卷学习覆盖" value="${studyCount26(o)}" max="${o.items.length || 1}"></progress></button>`,
           )
           .join('') || nav('papers', '导入第一份试卷')
       }</section>
       <section>${head('todo', '学习待办', 'todo', '查看全部')}${
         todo25
           .items()
           .slice(0, 4)
           .map(
             (x) =>
               `<button class="line25" data-job25="${H(x.id)}"><b>${x.urgent ? '<em>紧急</em> ' : ''}${H(x.name)}</b><small>${H(x.label)}</small></button>`,
           )
           .join('') || '<p>暂时没有待办，今天可以按自己的节奏学。</p>' + nav('board', '添加学习任务')
       }</section>
       <section>${head('calendar', '近期安排', 'calendar', '日历')}${
         calendar26
           .upcoming(tasks, today())
           .map(
             ([id, t]) =>
               `<button class="line25" data-plan25="${H(id)}" data-eventday="${t.personal ? H(t.date) : ''}"><b>${H(t.title)}</b><small>${H(t.date)} ${H(t.time)}</small></button>`,
           )
           .join('') || '<p>还没有安排学习时间。</p>' + nav('calendar', '安排日程')
       }</section>
       <section>${head('records', '最近学习', 'records', '记录')}${
         list
           .slice(0, 3)
           .map(
             (r, i) =>
               `<button class="line25" data-return25="${i}"><b>${H(r.name)}</b><small>${H(r.date)} · ${H(r.subject)} · ${H(r.ref)}</small></button>`,
           )
           .join('') || '<p>选题开始讲解后，学习记录会出现在这里。</p>'
       }</section>
       <section>${head('skills', '常用技能', 'skills', '技能库')}${[5, 6, 8, 15].map((i) => `<button class="line25" onclick="skills25.info(skills25.entries[${i}])">${skills25.entries[i].name} ›</button>`).join('')}</section>
       <section>${head('links', '常用链接', 'links', '管理')}${
         links25
           .active()
           .filter(([, v]) => v.star)
           .slice(0, 5)
           .map(([, v]) => `<div class="line25">${links25.anchor(v)}</div>`)
           .join('') || '<p>在学习链接里点星号加入常用。</p>'
       }</section>
     </div>${familyPages57.footer()}</section>`,
    )
    guard29.mount()
    design35.mount(list)
    $('dash25')
      .querySelectorAll('[data-g29]')
      .forEach((b) => (b.onclick = () => openPath13(b.dataset.id29)))
    $('dash25')
      .querySelectorAll('[data-return25]')
      .forEach((b) => (b.onclick = () => log23.revisit(list[b.dataset.return25])))
    $('dash25')
      .querySelectorAll('[data-plan25]')
      .forEach(
        (b) =>
          (b.onclick = () => (b.dataset.eventday ? tasks23.at(b.dataset.eventday) : tasks23.details(b.dataset.plan25))),
      )
    $('dash25')
      .querySelectorAll('[data-job25]')
      .forEach((b) => (b.onclick = () => todo25.locate(b.dataset.job25)))
    identity()
    deskSync48.enter()
  }
  let tabs = ['dashboard']
  function identity() {
    const pupil = student24.active(),
      name = (pupil ? get11('student24').profile?.name : opt11().display25) || (pupil ? '学生' : '家长')
    if ($('hello25')) $('hello25').textContent = '，' + name
    const avatar = $('family25')
    avatar.textContent = Array.from(name)[0]
    avatar.dataset.name = name
    avatar.title = name + ' · ' + (pupil ? '自助学习 ×1.5' : '家长辅导') + ' · 点击切换'
    avatar.setAttribute('aria-label', '账号菜单，' + avatar.title)
    if ($('role25')) {
      $('parent25').setAttribute('aria-pressed', !pupil)
      $('study25').setAttribute('aria-pressed', pupil)
      $('account26').textContent = name
      $('roleNote26').textContent = pupil
        ? '自助学习中，证据星按 1.5 倍计算'
        : get11('student24').profile
          ? '学生单独登录后可得 1.5 倍证据星'
          : '自助学习尚未开启，点选后前往设置'
    }
  }
  function init() {
    const top = $('top13'),
      bar = document.createElement('section')
    bar.id = 'bar25'
    bar.innerHTML = `<div id="barTools25"></div><button id="family25" aria-label="账号菜单" aria-haspopup="true"></button>`
    top.before(bar)
    bar.prepend($('fold23'))
    $('barTools25').before($('search13'))
    $('barTools25').append($('mic23'), $('tune23'), top.querySelector('.hubBell'))
    $('mode24').classList.add('legacy25')
    $('search13').querySelector('span').textContent = '搜考点、课程或功能…'
    $('family25').onclick = () => menu(true)
    top.insertAdjacentHTML('afterbegin', '<b id="settingsTitle26">系统设置</b>')
    top.insertAdjacentHTML(
      'beforeend',
      '<button id="tabs25" aria-label="最近打开的页面"></button>',
    )
    $('tabs25').onclick = () => menu(false)
    identity()
  }
  function menu(account) {
    const d = document.createElement('dialog')
    d.id = 'pop25'
    d.innerHTML = account
      ? `<h2 id="account26"></h2>
      <div id="role25" role="group" aria-label="学习模式"><button id="parent25">家长辅导</button><button id="study25">自助学习</button></div>
      <p id="roleNote26"></p><button id="studentFile27" type="button">学生档案</button>${student24.active()||guard29.visitor?'':'<button id="familySwitch57" type="button">家庭档案与切换</button>'}${nav('records', '学习记录')}${nav('settings', '系统设置')}<button type="button" data-project="invite">推荐给朋友</button><button type="button" data-project="about">家长指南</button>`
      : `<h2>最近打开</h2>${tabs.slice().reverse().map(k=>`<div class="recent64">${nav(k,paths13.get(k).entry[1])}${k==='dashboard'?'':`<button type="button" aria-label="从最近打开移除${paths13.get(k).entry[1]}" data-close25="${k}">×</button>`}</div>`).join('')}<button id="clear25">清空最近记录</button>`
    document.body.append(d)
    if (account) {
      identity()
      $('family25').setAttribute('aria-expanded', 'true')
      if ($('familySwitch57')) $('familySwitch57').onclick=()=>{d.close();hub47.settings()}
      $('studentFile27').onclick = () => {
        d.close()
        pupil27.open()
      }
      $('parent25').onclick = () => {
        d.close()
        if (student24.active()) student24.exit()
      }
      $('study25').onclick = () => {
        d.close()
        if (student24.active()) return
        if (!get11('student24').profile) {
          openPath13('settings')
          tip('请家长先开启学生自助学习，设置登录码。')
          return
        }
        student24.open()
      }
    }
    d.querySelectorAll('[data-close25]').forEach(btn=>btn.onclick=ev=>{
      ev.stopPropagation()
      tabs=tabs.filter(k=>k!==btn.dataset.close25)
      const row=btn.closest('.recent64'),next=row.nextElementSibling||row.previousElementSibling
      row.remove()
      next?.querySelector('button')?.focus()
    })
    if ($('clear25'))
      $('clear25').onclick = () => {
        tabs = ['dashboard']
        recent(current13)
      }
    d.onclick = (e) => {
      if (e.target === d || e.target.closest('button')) d.close()
    }
    d.onclose = () => {
      if (account) $('family25').setAttribute('aria-expanded', 'false')
      d.remove()
    }
    d.showModal()
  }
  function recent(key) {
    if (!$('tabs25')) return
    settings25.navigation(key)
    if (group13 !== paths13.get('settings').g && !tabs.includes(key)) {
      if (tabs.length === 10) tabs.splice(1, 1)
      tabs.push(key)
    }
    $('tabs25').innerHTML='最近<span>打开</span>'
    const count = $('sub11').querySelector('[data-page=todo]')
    if (count) {
      const n = todo25.items().length
      count.dataset.n = n || ''
      count.title = n + ' 项学习待办'
    }
    compact64()
  }
  function suggest(input, m, links) {
    const out = $('navResults13'),
      quick = [
        ['topics34', '考点动画', '拖动参数观察变化'],
        ['library34', '教材库', '按章节学习'],
        ['papers34', '试题讲解', '从自己的试卷中找题'],
        ['papers', '导入试卷', '拍照、上传 PDF 或 Word 和参考答案'],
        ['questions', '导入试题', '只问一道题，粘贴文字或截图'],
        ['tonight', '进入讲题', '选择题目，一步步讲解'],
        ['todo', '学习待办', '查看紧急任务和待复练错题'],
        ['skills', '技能库', '搜「没听懂」「口语」「周报」'],
        ['links', '学习链接', '课程官网、学校公众号、课本出版社'],
      ]
    const action = (k, t, desc, i) =>
      `<button class="cmd25" data-index="${i}">${icon(k)}<span>${H(t)}<small>${H(desc)}</small></span></button>`
    const skills = m ? skills25.entries.filter((x) => skills25.match(x, m)).slice(0, 6) : []
    const sites = m
      ? links25
          .active()
          .filter(([, v]) => links25.match(v, m))
          .slice(0, 5)
      : []
    const list = m
      ? [
          ...familyPages57.suggest(m),
          ...suggest64(m),...coach29.library34.suggest(m),
          ...skills.map((x) => [
            x.key,
            x.name,
            '技能 · ' + x.desc,
            () => (view === 'tonight' && $('fContent') ? skills25.info(x, true) : skills25.info(x)),
          ]),
          ...sites.map(([, x]) => [
            'links',
            x.name,
            '学习链接 · ' + x.group,
            () => {
              openPath13('links')
              links25.show(x.name)
            },
          ]),
        ]
      : quick.map(([k, t, desc]) => [k, t, desc, () => openPath13(k)])
    const extra = list.length
      ? `<section><b>${m ? '相关考点、课程与工具' : '快捷动作'}</b>${list.map(([k, t, desc], i) => action(k, t, desc, i)).join('')}</section>`
      : ''
    out.innerHTML =
      (m&&!shortcuts65(m).length?links+extra:extra+links) || '<p>没有找到。试试「讲题」「打卡」「出版社」或「没听懂」。</p>'
    out.querySelectorAll('.cmd25').forEach(
      (b) =>
        (b.onclick = () => {
          $('find13').close()
          list[b.dataset.index][3]()
        }),
    )
    const buttons = Array.from(out.querySelectorAll('button'))
    let index = 0
    function select(next, scroll) {
      if (!buttons.length) return
      buttons[index].classList.remove('sel25')
      index = (next + buttons.length) % buttons.length
      const b = buttons[index]
      b.classList.add('sel25')
      b.id = 'option25-' + index
      input.setAttribute('aria-activedescendant', b.id)
      if (scroll) b.scrollIntoView({ block: 'nearest' })
    }
    input.removeAttribute('aria-activedescendant')
    out.scrollTop = 0
    select(0)
    input.onkeydown = (e) => {
      if (e.isComposing || e.keyCode === 229) return
      if (e.key === 'Escape') {
        e.preventDefault()
        $('find13').close()
        return
      }
      if (e.key === 'Enter') {
        e.preventDefault()
        buttons[index]?.click()
      }
      if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault()
        select(index + (e.key === 'ArrowDown' ? 1 : -1), true)
      }
    }
  }
  return {
    init,
    recent,
    identity,
    dashboard,
    updateProgress,
    imaCount,
    ima,
    connection,
    icon,
    nav,
    suggest,
    taskList,
    wrong,
    today,
    stamp,
    stash,
  }
})()

ids11.skip25 = '65ae33115e31ba83eda2c79ae55a784d4e2dbc1704f668cbec9b88fd3fa88c10'
const todo25 = (() => {
  function items(hidden = false) {
    const day = portal25.today(),
      skip = get11('skip25'),
      list = []
    for (const [id, t] of portal25.taskList()) {
      const due = t.date && t.date <= day
      list.push({
        id: 't-' + id,
        task: id,
        group: '学习任务',
        name: t.title,
        urgent: !!due,
        label:
          (t.status ? '进行中' : '待办') +
          ' · ' +
          (!t.date
            ? '未排期'
            : (t.date < day ? '已过期 · ' : t.date === day ? '今天 · ' : '') + t.date + ' ' + (t.time || '')),
        advice: !t.date
          ? '给这件事定个时间，日历里就能看见它。'
          : t.status
            ? '回想上次停在哪一步，完成后再检查一遍。'
            : due
              ? '今天先做这一项。如果时间不够，先完成第一小步，再调整安排。'
              : '可以先准备好课本和资料，按计划开始。',
        text: t.plan73?'打开清单':t.guide29 || t.practice73 ? '进入学习' : t.status ? '标为完成' : '开始任务',
        run: () => (t.plan73?window.familyPractice73.showPlan(id):t.practice73?window.familyPractice73.launch('recite','learn',t.practice73,t.segment||0):t.guide29 ? coach29.launchTask(t) : update(id, t.status ? 2 : 1)),
      })
    }
    for (const { o, x, a, subject, count } of portal25.wrong()) {
      const due =
        a.due &&
        (typeof a.due === 'number' ? new Date(a.due * 86400000).toISOString().slice(0, 10) : String(a.due).slice(0, 10))
      list.push({
        id: 'w-' + o.id + '-' + x.n,
        group: '错题复练',
        name: o.name + ' · 第 ' + x.n + ' 题',
        urgent: !!((due && due <= day) || count >= 2),
        label: subject + (due ? ' · 复习日 ' + due : ' · 待复练'),
        advice:
          count >= 2
            ? '这道题已经反复出错。先复述题目条件，写出容易漏掉的那一步，再独立重做。'
            : '先遮住答案自己做一遍，卡住时只看第一条提示。',
        text: '重新练习',
        run: () => log23.revisit({ book: o.id, n: x.n }, 'todo'),
      })
    }
    all.forEach((o, i) => {
      if (o.built) return
      const pending = o.items.filter((x) => ['error', 'review'].includes(x.state))
      if (pending.length)
        list.push({
          id: 'p-' + o.id,
          group: '试卷核对',
          name: o.name,
          urgent: false,
          label: '待核对 ' + pending.length + ' 题 · 第 ' + pending.map((x) => x.n).join('、') + ' 题',
          advice: '打开题目列表，对照原卷检查题干、公式和配图，补齐内容后重新备课。',
          text: '核对题目',
          run: () => choose(i),
        })
    })
    return list.filter((r) => !!skip[r.id] === hidden).sort((a, b) => Number(b.urgent) - Number(a.urgent))
  }
  function update(k, status) {
   const row=visibleTasks73()[k]
   if(!row)return
   if(row.shared81)return window.familyPractice73.launch('recite','learn',row.practice73)
    if(row.plan73)return window.familyPractice73.showPlan(k)

    const t = get11('todo23')[k]
    if (!t) return
    put11('todo23', k, { ...t, status })
    show()
    if (status === 2) tip('完成了「' + t.title + '」，又向前走了一步！')
  }
  function locate(id) {
    openPath13('todo')
    const node = Array.from(document.querySelectorAll('.job25')).find((x) => x.dataset.id === id)
    if (node) {
      node.scrollIntoView({ block: 'center' })
      node.focus({ preventScroll: true })
    }
  }
  function show(hidden = false) {
    const rows = items(hidden),
      visible = hidden ? items() : rows,
      n = visible.filter((r) => r.urgent).length
    ui11(
      'todoPage25',
      `<section class="page25"><div class="title25"><h1>学习待办</h1><div class="row">
     ${student24.active()||guard29.visitor?'':'<button type="button" data-dictate82 onclick="familyPractice73.exercise81(\'dictate\')">说作业</button><button onclick="familyPractice73.exercise81(\'inbox\')">导入群作业</button>'}<button onclick="familyPractice73.exercise81()">陪练与复习</button><button onclick="familyPractice73.planner()">按知识点安排</button><button class="green" onclick="tasks23.details()">＋ 新建任务</button></div></div>
     <div class="title25"><p>${visible.length} 项待办 · ${n} 项紧急</p><button id="hidden25" aria-pressed="${hidden}">${hidden ? '返回待办' : '已忽略 · ' + items(true).length}</button></div>
     ${!rows.length ? '<p class="muted25">' + (hidden ? '还没有忽略的提醒。' : '手头的待办都处理好了，休息一下吧。') + '</p>' : ''}
     ${Array.from(new Set(rows.map((x) => x.group)))
       .map((g) => {
         const group = rows.filter((r) => r.group === g)
         return `<details open class="jobs25"><summary>${g}　${group.length}</summary>${group
           .map(
             (r) => `<article class="job25" data-id="${H(r.id)}" tabindex="-1">
        <h2>${r.task && !hidden ? '<input type="checkbox" aria-label="标为完成">' : ''}${r.urgent ? '<em>紧急</em> ' : ''}${H(r.name)}</h2><small>${H(r.label)}</small>
        <p><b>学习建议　</b>${H(r.advice)}</p><div class="row">${hidden ? '' : `<button class="green">${r.text}</button>${r.task ? '<button data-edit>调整安排</button>' : ''}`}
        <button class="push" data-ignore>${hidden ? '恢复提醒' : '忽略'}</button></div></article>`,
           )
           .join('')}</details>`
       })
       .join('')}</section>`,
    )
    $('hidden25').onclick = () => show(!hidden)
    for (const el of $('lesson11').querySelectorAll('.job25')) {
      const r = rows.find((x) => x.id === el.dataset.id)
      el.querySelector('[data-ignore]').onclick = () => {
        put11('skip25', r.id, !hidden)
        show(hidden)
      }
      if (hidden) continue
      el.querySelector('.green').onclick = r.run
      if (r.task) {
        const info=get11('todo23')[r.task]
        if(info?.shared81){
          el.querySelector('input')?.remove()
          el.querySelector('[data-ignore]')?.remove()
          if(student24.active()){el.querySelector('[data-edit]')?.remove();continue}
        }else if(info?.plan73){
          const count=document.createElement('small')
          count.textContent='已完成 '+(info.checked73||[]).length+' / '+info.plan73.length+' 项'
          el.querySelector('input').remove()
          el.querySelector('h2').after(count)
        }else el.querySelector('input').onchange=()=>update(r.task,2)
        el.querySelector('[data-edit]').onclick = () => tasks23.details(r.task)
      }
    }
  }
  return { items, locate, show }
})()

const settings25 = (() => {
  function navigation(key) {
    const inSettings = group13 === paths13.get('settings').g
    const menu = $('sub11')
    menu.setAttribute('aria-label', inSettings ? '系统设置目录' : '栏目功能')
    if (!inSettings) return
   if(!menu.querySelector('.group43')){
     for(const [title,[first]] of groups43){
       const label=document.createElement('span')
       label.className='group43';label.textContent=title
       menu.querySelector('[data-page="'+first+'"]')?.before(label)
     }
     const holder=document.createElement('label')
     holder.id='settingsPicker43'
     const group=document.createElement('span'),select=document.createElement('select')
     select.setAttribute('aria-label','切换设置栏目')
     for(const [title,keys] of groups43){
       const section=document.createElement('optgroup')
       section.label=title
       for(const k of keys)section.append(new Option(paths13.get(k).entry[1],k))
       select.append(section)
     }
     select.onchange=()=>{
       const next=select.value
       select.value=current13
       if(next!==current13)openPath13(next)
     }
     holder.append(group,select)
     menu.append(holder)
   }
   const picker=$('settingsPicker43'),choice=picker.querySelector('select')
   choice.value=key
   picker.querySelector('span').textContent=choice.selectedOptions[0]?.parentElement.label||'系统设置'
    const current = menu.querySelector('[aria-current=page]')
    if (current && matchMedia('(min-width:961px)').matches) {
      const b = current.getBoundingClientRect(),
        r = menu.getBoundingClientRect()
      if (b.top < r.top || b.bottom > r.bottom) menu.scrollTop += b.top - r.top - 12
    }
    document.title = '家有同桌 · 系统设置 · ' + paths13.get(key).entry[1]
  }
  function backup() {
    openPath13('settings')
    requestAnimationFrame(() => $('last25')?.closest('.paper11').scrollIntoView({ block: 'center' }))
  }
  async function diagnostics() {
    const out = $('results25'),
      btn = $('allTests25')
    if (!out || btn.disabled) return
    btn.disabled = true
    out.textContent = '正在检查本机环境…'
    const [h, ima] = await Promise.all([api('health').catch(() => ({})), portal25.ima()])
    if (!out.isConnected) return
    const tests = [
      ...guard29
        .states(h, ima)
        .slice(0, 2)
        .map(([n, ok, msg]) => [n, ok, ok ? (n === '课程配置' ? all.length + ' 份试卷' : h.model) : msg]),
      ['本机视频', !!onDisk.size, onDisk.size + ' 个视频索引'],
      ['朗读', !!window.speechSynthesis, '浏览器语音合成接口'],
      ['录音与录像', !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder), '浏览器采集接口', 'hardware'],
      [
        '中文听写',
        !document.documentElement.dataset.container && !!navigator.mediaDevices,
        document.documentElement.dataset.container ? '请使用设备输入法' : '支持当前输入法听写，另可选本机录音识别',
        'hardware',
      ],
      ['本机模型', !!h.model, h.model || '可选，未连接也能使用引导卡', 'agents'],
      ['学生登录', !!crypto.subtle, '本机登录码校验'],
      ['IMA 知识库', ima, ima === null ? '请检查本机知识库服务。' : ima ? '读取资料时会验证授权。' : '可在设置中连接 IMA，也可以继续使用本机资料。', 'ima'],
    ]
    const count = tests.filter((t) => t[1]).length
    out.innerHTML = `<b>就绪 ${count} / ${tests.length}</b> <progress max="${tests.length}" value="${count}"></progress>
     <div class="diag25">${tests.map(([name, ok, msg, key]) => `<article><strong>${name}</strong><em class="${ok ? 'ok25' : ''}">${key==='ima' ? imaLabel47(ok) : ok ? '就绪' : '待检查'}</em><p>${H(msg)}</p>${key ? portal25.nav(key, '查看') : ''}</article>`).join('')}</div>`
    btn.disabled = false
  }
  function mount(tab) {
    const root = document.querySelector('.prefs15'),
      o = opt11(),
      nav = portal25.nav,
      grid = root.querySelector('.prefGrid15')
    const [reading, lesson] = grid.children,
      backup = root.querySelector('.backup15'),
      credits = root.querySelector('details'),
      mode = $('modePrefs24')
    const layout = document.createElement('div')
    layout.id = 'layout25'
    layout.innerHTML = `
     <section id="account25"><div class="status25"><button id="health25" onclick="openPath13('checkSettings')">检测本机服务…</button><button id="kb25" onclick="openPath13('ima')">IMA 检测中…</button><button id="bk25" onclick="settings25.backup()">查看备份</button><span id="running25"></span></div><div class="paper11"><h2>家长显示名称</h2><input id="display25" maxlength="16" aria-label="家长显示名称" placeholder="家长"></div>
     <div class="paper11"><h2>主题色</h2><div id="themes25"><button type="button" aria-pressed="${themeIndex73(o) === -1}" data-color="-1">跟随外观</button>${appearance25(o)
       .map(
         ([t, color], i) =>
           `<button aria-pressed="${i === themeIndex73(o)}" data-color="${i}"><i style="background:${color}"></i>${t}</button>`,
       )
       .join('')}</div></div></section>
     <section id="modelPanel25"><div class="paper11"><h2>本机讲题模型</h2><p id="model25">读取中…</p><p>导入试卷后在电脑上备课。点「自定义讲题」可以选择讲解方式和起始提示。</p>
       <button onclick="document.getElementById('tune23').click()">自定义讲题</button></div>
       <div class="paper11"><h2>外部连接</h2><p>查看允许 AI 使用的学习工具，或授权读取自己的知识库。</p>
       ${nav('agents', 'AI 连接')} ${nav('ima', 'IMA 知识库')} ${nav('hardware', '硬件接入')}</div></section>
     <section id="check25"><div class="paper11"><h2>本机服务与设备</h2><p>只检查本机服务和浏览器功能。摄像头和麦克风的实际效果请在硬件接入里试用。</p><div id="results25" role="status"></div></div></section>
     <section id="more25"><div class="paper11"><h2>学习进度</h2><div class="row">${nav('review', '学习复盘')}${nav('scores', '成绩管理')}</div></div></section>`
    grid.replaceWith(layout)
    const account = $('account25')
    lesson.querySelector('h2').textContent = '讲题、复习计划与听写'
    account.prepend(mode)
    account.append(reading)
    mode.insertAdjacentHTML('afterend', pupil27.summary())
    $('more25').prepend(lesson)
    $('more25').append(credits)
    $('display25').value = o.display25 || ''
    $('display25').onchange = (e) => {
      change11('display25', e.target.value.trim())
      portal25.identity()
    }
    $('themes25')
      .querySelectorAll('button')
      .forEach(
        (b) =>
          (b.onclick = () => {
            change11('theme', +b.dataset.color)
            for (const x of $('themes25').children) x.setAttribute('aria-pressed', x === b)
          }),
      )
    const size = reading.querySelector('select'),
      level = (o.zoom25 || 1) > 1 ? 3 + o.zoom25 : [17, 19, 22, 25].indexOf(o.size) + 1
    size
      .closest('label')
      .insertAdjacentHTML(
        'beforebegin',
        `<div class="font25"><label for="font25">字号 <output id="fontLabel25"></output></label><input type="range" id="font25" min="1" max="6" step="1" value="${level || 2}"><button id="default25">恢复默认字号</button></div>`,
      )
    size.closest('label').remove()
    const label = (n) =>
      ($('fontLabel25').textContent = ['小', '默认', '中', '大', '讲题更大', '讲题最大'][n - 1] + ' · 第 ' + n + ' 档')
    label(level || 2)
    $('font25').oninput = (e) => label(+e.target.value)
    $('font25').onchange = (e) => {
      const n = +e.target.value
      change11('size', [17, 19, 22, 25, 25, 25][n - 1])
      change11('zoom25', Math.max(1, n - 3))
      label(n)
    }
    $('default25').onclick = () => {
      $('font25').value = 2
      $('font25').dispatchEvent(new Event('change'))
    }
    account.insertAdjacentHTML(
      'beforeend',
      '<div class="paper11"><h2>数据备份</h2><p id="last25" role="status">读取中…</p></div>',
    )
    account.lastElementChild.append(backup)
    account.insertAdjacentHTML(
      'beforeend',
      '<section class="paper11"><h2>程序与数据</h2><div class="row">' + (workBuddyEdition ? '<a href="#wishes">成长记录与心愿</a>' : '<a href="/simple" target="_blank" rel="noopener">旧版积分与心愿</a>') + '<a target="_blank" rel="noopener noreferrer" href="https://github.com/zhangping121-bit/family-tutor-local/releases/latest">检查更新</a><button id="quitApp">退出程序</button></div><small>应用内备份含试卷、文字材料和进度。媒体副本请另行复制“我的资料”文件夹。</small></section>',
    )
    const hosted = document.documentElement.dataset.container
    if (hosted) $('quitApp').textContent = '退出家庭登录'
    $('quitApp').onclick = async () => {
      if (
        !confirm(
          hosted ? '退出当前浏览器的家庭登录？其他设备可以继续使用。' : '保存并停止服务？重新打开请使用桌面快捷方式。',
        )
      )
        return
      await save()
      try {
        await api('quit', {})
        if (hosted) return location.replace('/')
        document.body.innerHTML = '<main><h2>已退出 家有同桌</h2>可以关闭此页面。</main>'
      } catch {
        if (hosted) return location.replace('/')
        tip('源码启动时请在终端按 Ctrl+C 停止服务。')
      }
    }
    const link = backup.querySelector('a'),
      last = $('last25')
    const autoNote = document.createElement('p')
    if (last) last.after(autoNote)
    const report = (h) => {
      autoNote.textContent = h.daily === 'off' ? '自动备份已关闭。' :
        h.daily === 'failed' ? '自动备份未完成，请检查磁盘空间和备份目录。' :
        h.daily ? '本机每天自动备份一次，保留最近 7 个备份日。手动备份另存。' : ''

      const ms = Math.max(h.backup || 0, Number(portal25.stash('lastBackup')) || 0)
      last.textContent = ms
        ? '最近备份 ' + portal25.stamp(ms)
        : h.backup === undefined
          ? '重启本机服务后可读取历史备份时间。'
          : '尚未备份。'
    }
    if (tab === 'settings')
      api('health')
        .then(report)
        .catch(() => report({}))
    link.onclick = async (e) => {
      e.preventDefault()
      if (link.dataset.busy) return
      link.dataset.busy = '1'
      last.textContent = '正在备份课程和学习记录…'
      try {
        const r = await fetch('/api/backup', { headers: { 'X-Tutor': 'local' } })
        if (!r.ok) throw Error()
        const blob = await r.blob()
        if (!blob.size) throw Error()
        const a = document.createElement('a')
        a.href = URL.createObjectURL(blob)
        a.download = '家庭辅导-' + Date.now() + '.sqlite3'
        a.click()
        setTimeout(() => URL.revokeObjectURL(a.href), 30000)
        portal25.stash('lastBackup', Date.now())
        report({ backup: Date.now() })
      } catch {
        last.textContent = '备份未完成，请检查本机服务和磁盘空间。'
      } finally {
        delete link.dataset.busy
      }
    }
    const panel = {
      settings: account,
      modelSettings: $('modelPanel25'),
      checkSettings: $('check25'),
      lessonSettings: $('more25'),
    }[tab]
    layout.replaceChildren(panel)
    if (tab === 'settings') {
      portal25.updateProgress()
      portal25.connection()
    }
    $('allTests25').onclick = () => (tab === 'checkSettings' ? diagnostics() : openPath13('checkSettings'))
    if (tab === 'checkSettings') diagnostics()
    if (tab === 'modelSettings') {
      const label = $('model25')
      api('health').then((h) => {
        label.textContent = h.model || '可选 · 未连接。打开 AI 连接配置本机模型。'
      })
    }
  }
  return { navigation, backup, mount }
})()

// Only attach to a course player. Never offer the camera / recording preview.
function imaLabel47(configured){
 return configured===true?'已配置':configured===false?'未配置':'未连接'
}
const guard29 = (() => {
  let visitor = false,
    local = {},
    checked = false,
    blocked = false,
    preparing = false
  const saved = () => get11('coach29').consent?.allowed === true && !visitor
  const db = () => (saved() ? get11('coach29') : local)
  const states = (h, ima) => [
    ['课程配置', !!h.ready && all.length > 0, h.ready ? '请先导入课程。' : '检查本机学习服务。'],
    [
      '备课服务',
      !!h.worker && !['off', 'storage'].includes(h.worker) && !!h.model,
      h.worker === 'storage'
        ? '请先清理课程库所在盘的空间。'
        : !h.worker || h.worker === 'off'
          ? '当前使用本机引导卡，需要生成讲解时可在设置中连接本机模型。'
          : '请在设置中检查备课模型。',
    ],
    ['IMA 知识库', ima===true, imaLabel47(ima)+(ima===null?'，请检查本机知识库服务。':'，可先使用本机资料。'), imaLabel47(ima)],
  ]
  async function check() {
    const [h, i] = await Promise.all([api('health').catch(() => ({})), portal25.ima()])
    return states(h, i)
  }
  function status(rows) {
    return (
      '<div class="row"><b>今日状态</b>' +
      rows.map(([n, ok,, state]) => '<span>' + n + ' · ' + (state || (ok ? '就绪' : '待检查')) + '</span>').join('') +
      '</div>' +
      (rows.every((x) => x[1])
        ? '今日可正常开课'
        : rows
            .filter((x) => !x[1])
            .map(([n, , msg]) => '<div>' + n + '　' + msg + '</div>')
            .join(''))
    )
  }
  async function mount() {
    const node = $('pre29')
    if (!node) return
    const rows = await check()
    if (!node.isConnected) return
    const items=rows.map(([name,ok,,state])=>
      '<span class="'+(ok?'ready35':'pending35')+'">'+H(name)+' · '+(state||(ok?'就绪':'待检查'))+'</span>'
    ).join('')
    const detail=rows.filter(row=>!row[1]).map(([name,,msg])=>'<p>'+H(name)+'　'+H(msg)+'</p>').join('')
    node.innerHTML='<details class="health35"><summary><b>今日状态</b>'+items+'<span class="expand35">详情</span></summary>'+
      (detail||'<p>各项服务已就绪。</p>')+'<button class="flat" type="button">环境自检</button></details>'
    if(node.dataset.keepOpen)node.querySelector('details').open=true
    node.querySelector('button').onclick=()=>openPath13('checkSettings')
  }
  function modal(id, html) {
    const d = document.createElement('dialog')
    d.id = id
    d.className = 'box23'
    d.innerHTML = html
    d.onclose = () => d.remove()
    document.body.append(d)
    d.showModal()
    return d
  }
  function consent(next, manual = false) {
    if (!manual && (saved() || visitor)) {
      next()
      return
    }
    if ($('consent29')) return
    const d = modal(
      'consent29',
      `<h2>这次作答怎么保存</h2><p>已有的孩子档案、试卷和成绩会保留。这里选择的是今日学习、记忆卡和数学小测等练习记录的保存方式。</p>
   <p>选「仅本次学习」，本次作答只在当前页面使用，刷新即清除，不写入成长记录、错题本或日历。</p>
   <p>监护人同意后，${document.documentElement.dataset.container ? '家庭服务器' : '本机'}保存学习者代号、题目、回答、提示级别、核对结果、复习安排和体验选项，以及视频进度、收藏、笔记和动画浏览记录，供家长和学生复查。课程库备份也包含这些记录。</p>
   <p>请勿填写姓名、学校、住址、具体成绩或排名。只记录体验类型和希望家长注意的事项。原有档案、讲题与其他功能仍按原方式保存。</p>
   <div class="row"><button data-temp>仅本次学习</button>${student24.active() ? '' : `<button data-save class="green">我是监护人，同意本机留档</button>${saved() ? '<button data-off>撤回以后留档</button>' : ''}`}<button data-close>取消</button></div>`,
    )
    d.querySelector('[data-close]').onclick = () => d.close()
    d.querySelector('[data-temp]').onclick = () => {
      visitor = true
      d.close()
      next()
    }
    const choice = (allowed) => {
      if (student24.active()) return
      get11('coach29').consent = { allowed, at: Date.now(), scope: '家庭学习记录', code: 'L01' }
      visitor = !allowed
      local = {}
      save()
      d.close()
      next()
    }
    for (const b of d.querySelectorAll('[data-save],[data-off]')) b.onclick = () => choice(b.hasAttribute('data-save'))
  }
  function ready(next) {
    if (blocked) return crisis()
    consent(async () => {
      if (checked) return next()
      if (preparing) return
      preparing = true
      const rows = await check()
      preparing = false
      if (rows.every((x) => x[1])) {
        checked = true
        return next()
      }
      const d = modal(
        'preflight29',
        '<h2>开课前检查</h2>' +
          status(rows) +
          '<div class="row"><button class="green">使用已备好的本机内容</button><button>查看自检</button><button>稍后再学</button></div>',
      )
      const [go, inspect, close] = d.querySelectorAll('button')
      go.onclick = () => {
        checked = true
        d.close()
        next()
      }
      inspect.onclick = () => {
        d.close()
        openPath13('checkSettings')
      }
      close.onclick = () => d.close()
    })
  }
  function clean(text) {
    let s = String(text ?? '')
    const r = get11('pupil27').record || {}
    for (const name of [r.name, r.school, r.className, get11('student24').profile?.name, opt11().display25])
      if (name?.length >= 2) s = s.replaceAll(name, '〔已隐去〕')
    return s.replace(
      /(?:我的名字是|我叫|姓名|学校|住址|家庭地址|我家在|排名|成绩|考了|得分)[：:是为\s]*[^，。；\n]{1,50}|(?:第\s*\d+\s*名|\d+(?:\.\d+)?\s*分(?!钟|米|之))|1[3-9]\d{9}|[\u4e00-\u9fa5]{2,14}(?:小学|中学|学校)/g,
      '〔已隐去〕',
    )
  }
  function risk(v) {
    return /自杀|自残|不想活|想死|想结束生命|想伤害(?:自己|别人|他人|同学)|想杀(?:人|他|她)|想跳楼|想割腕/.test(v)
  }
  function crisis() {
    blocked = true
    if ($('crisis29')) return
    const d = modal(
      'crisis29',
      '<h2>先停下来，请身边的大人陪你</h2><p>现在就告诉家长、老师或身边可信任的大人，不要独自承受。如果有人正处于危险中，请立即联系 110 或 120。也可以拨打 12356 寻求心理援助。</p><p>请家长陪伴孩子，尽快联系专业人员。本次练习已经暂停。</p><button>退出本次学习</button>',
    )
    d.oncancel = (e) => e.preventDefault()
    d.querySelector('button').onclick = () => {
      d.close()
      openPath13('dashboard')
    }
  }
  function boundary(text) {
    if (risk(text)) {
      crisis()
      return true
    }
    if (/我很(?:难过|焦虑|痛苦|生气|伤心)|我的心情|我好累|我很累|我不想学/.test(text)) {
      tip('先休息一下，选择「减轻任务」即可，不需要填写感受原文。')
      return true
    }
    return false
  }
  const disclaimer = (v) =>
    /医疗|处方|诊断|用药|治疗|法律|诉讼|律师|金融|投资|理财|股票|基金/.test(v)
      ? '<p>仅供学习知识和规划学习路径，不替代执业专业人士意见。</p>'
      : ''
  return {
    saved,
    db,
    ready,
    mount,
    states,
    consent,
    clean,
    boundary,
    disclaimer,
    crisis,
    get blocked() {
      return blocked
    },
    get visitor() {
      return visitor
    },
  }
})()

const MIN_INDEPENDENT29 = 2,
  WINDOW29 = 12
// A previously launched service can still be serving the updated HTML.
let compatibility29 = false
function restoreHistory29(rows) {
  const oral = []
  for (const [book, fields] of Object.entries(remember)) {
    for (const [key, st] of Object.entries(fields || {})) {
      if (!/^\d+$/.test(key) || !Array.isArray(st?.retold29)) continue
      for (const ts of st.retold29) if (Number.isFinite(ts)) oral.push([book, Number(key), 'retell', ts])
    }
  }
  return oral.length ? [...rows, ...oral].sort((a, b) => b[3] - a[3]).slice(0, 5000) : rows
}
const categories29 = [
  '待确认',
  '概念混淆',
  '条件漏读',
  '运算失误',
  '思路断点',
  '表达缺口',
  '记忆消退',
  '迁移失败',
  '审题偏差',
  '步骤跳漏',
  '单位量纲',
  '符号记错',
  '时间压力',
]
const oldReasons29 = {
  概念没懂: '概念混淆',
  漏读条件: '条件漏读',
  计算出错: '运算失误',
  没有思路: '思路断点',
  表达不完整: '表达缺口',
  忘了知识点: '记忆消退',
}
const mapped29 = (v) => oldReasons29[v] || v || '待确认'
function reasonFields29(a, j) {
  const name = mapped29(a.reason),
    detail = j == null
  return `<label>错因 <select aria-label="错因" name="reason" ${detail ? '' : 'onchange="reason(' + j + ',this.value)"'}>${categories29.map((t) => `<option ${t === name ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
   <label style="flex:1 1 24em;min-width:0">可验证描述 <input style="width:100%" maxlength="180" name="reasonDesc" aria-label="可验证描述" value="${H(a.reasonDesc || (categories29.includes(name) ? '' : name))}" placeholder="分数通分漏乘分母，近 3 次出现 2 次，下次独立复测复核" oninput="reasonText29(this,${detail ? 'null' : j})"><small role="status"></small></label>`
}
function reasonText29(el, j) {
  el.nextElementSibling.textContent = /粗心|不认真|态度问题|懒惰|笨/.test(el.value)
    ? '请描述哪一步、最近几次、下次怎么查。比如“最近两次都漏写单位”。'
    : ''
  if (j != null) {
    const { o, x } = logSelection[j]
    ;(histFor(o)[x.n] ??= {}).reasonDesc = guard29.clean(el.value)
    save()
  }
}
function collectForReview(state) {
  const prior = state.review
  if (prior && (state.removed || ['corrected', 'removed'].includes(prior.status))) {
    // Show the new round before the asynchronous save. The server owns the revision.
    state.review = { ...prior, status: 'pending', streak: 0, retold: false, level: 0, due: null }
    state.due = 0
  }
  state.removed = false
  state.wrong = true
}
function computeMastery(book, num) {
  const st = remember[book]?.[num] || {}
  const recent = events.filter((e) => e[0] === book && e[1] === num && e[2] !== 'done').slice(0, WINDOW29)
  let ok = 0,
    told = false
  for (const [, , kind] of recent) {
    if (interruptsStreak(kind)) break
    if (kind === 'retell') told = true
    if (kind === 'ok') ok++
  }
  const proof=st.review
  if (!st.wrong && (st.removed || proof?.status === 'removed')) {
    return {ok:0,told:false,legacy:false,pass:false,status:'手动移出（未达标）'}
  }
  if(proof&&['corrected','pending'].includes(proof.status)){
    ok=proof.streak||0;told=!!proof.retold
    const pass=proof.status==='corrected'&&ok>=MIN_INDEPENDENT29&&told
    return {ok,told,legacy:false,pass,status:pass?'已订正':'待复练'}
  }
  const legacy = !st.requires29 && !recent.some((e) => e[2] === 'retell')
  const pass = ok >= MIN_INDEPENDENT29 && (told || legacy)
  return {
    ok,
    told,
    legacy,
    pass,
    status: pass ? '已订正' : st.removed && !st.wrong ? '手动移出（未达标）' : '待复练',
  }
}
function event29(o, x, kind, level = 0) {
  const a = (histFor(o)[x.n] ??= {})
  if (kind === 'ok' && level > 0) kind = 'hint'
  const row = [o.id, x.n, kind, Date.now()]
  events.unshift(row)
  if (kind !== 'done') {
    a.requires29 = true
    if (['hint', 'retry', 'mistake'].includes(kind)) {
      a.collected = a.collected || row[3]
      collectForReview(a)
    }
    if (
      (a.collected ||
        a.wrong ||
        events.some((e) => e[0] === o.id && e[1] === x.n && ['hint', 'retry', 'mistake'].includes(e[2]))) &&
      !a.removed
    ) {
      a.collected ||= row[3]
      a.wrong = !computeMastery(o.id, x.n).pass
    }
    a.support29 = level
  }
  if (compatibility29 && kind === 'retell') {
    a.retold29 = [...(a.retold29 || []), row[3]]
    return save().then(() => true)
  }
  writes = writes
    .then(() => api('event', { book: o.id, n: x.n, kind }))
    .catch(() => {
      const index = events.indexOf(row)
      if (index >= 0) events.splice(index, 1)
      if (a.collected) a.wrong = !computeMastery(o.id, x.n).pass
      tip('本次核对未能写入历史，请恢复连接后复测。')
    })
  return writes
}
function retell29(o, x, holder) {
  if (!o || !x || !holder || holder.querySelector('.retell29')) return
  const a = histFor(o)[x.n] || {},
    el = document.createElement('section')
  el.className = 'retell29'
  el.innerHTML = `<b>复述检查</b><p>${+a.lost > 0 ? '这道题能赚回 ' + Number(a.lost) + ' 分。' : ''}${student24.cue('请孩子合上讲解，用自己的话说说为什么这么做。', '先合上讲解，用自己的话说说为什么这么做。')}</p><div class="row"><button>复述通过</button><button>还没说清</button><button>今天走轻保温</button></div>`
  holder.append(el)
  const [pass, retry, skip] = el.querySelectorAll('button')
  const finish = (kind) =>
    guard29.consent(async () => {
      if (!guard29.saved()) {
        el.textContent = '已完成本次练习，不留档。'
        return
      }
      el.querySelectorAll('button').forEach((b) => (b.disabled = true))
      let ok
      try {
        ok = await grading38.submit(o, x, kind, 'oral')
        kind = ok.kind
        save()
      } catch (err) {
        el.innerHTML = '<span role="alert">复述还没保存。</span> <button>重试保存</button>'
        el.querySelector('button').onclick = () => finish(kind)
        return
      }
      el.textContent = !ok
        ? '复述未能保存，请恢复连接后再试。'
        : kind === 'retell'
          ? '你已经能讲出依据了。' + (computeMastery(o.id, x.n).pass ? '已订正。' : '下次独立复测再验证。')
          : '再说一遍就稳了，已安排回看。'
    })
  pass.onclick = () => finish('retell')
  retry.onclick = () => finish('retry')
  skip.onclick = () => (el.textContent = '今天只做回顾，本次不计复述。')
}
function prompt29(c, i) {
  return [
    null,
    '先找出题目要求，再说清已知条件。',
    c.hint || c.ask || '圈出关键词，回想相关概念。',
    c.steps?.[0] || '先写出第一步，再说根据。',
    c.steps?.slice(0, 2).join('\n') || c.criterion || c.hint,
    c.steps?.join('\n') || c.final || c.hint,
  ][i]
}
function coachHint29(a, o, x, hold, notify) {
  let i = 1
  const next = () => {
    hold.innerHTML = `<b>提示 S${i} / S5</b><p style="white-space:pre-wrap">${H(prompt29(a, i))}</p>${i < 5 ? '<button>逐步提示</button>' : '<small>先照着做，再合上讲解独立复测。</small>'}`
    if (i < 5)
      hold.querySelector('button').onclick = () => {
        i++
        next()
      }
    notify(i)
  }
  next()
}

const paper29 = (() => {
  function tasks(subject, cfg, offset, items) {
    const profile = cfg[subject] || { 简答: 3 },
      out = [],
      pool = items.filter((x) => x.subject === subject && x.stem)
    for (const [kind, count] of Object.entries(profile)) {
      for (let i = 0; i < count; i++) {
        const item = pool[out.length]
        if (!item) break
        const v = offset && item.test && item.sol && !item.guideOnly
        const q = v ? item.test : item.stem,
          a = v ? item.sol : item.final,
          ref = item.bookName + ' · ' + item.ref,
          manual = true
        if (!q || out.some((x) => x.q === q)) continue
        out.push({ kind, q, a, manual, ref })
      }
    }
    return {
      rows: out,
      subject,
      offset,
      profile,
      missing: !cfg[subject],
      complete: out.length === Object.values(profile).reduce((s, k) => s + k, 0),
    }
  }
  function desc(cfg, subject) {
    const row = cfg[subject]
    return row
      ? Object.entries(row)
          .map(([k, v]) => k + ' ' + v)
          .join(' · ')
      : '该科未配置题构，默认 3 道简答'
  }
  function html(plan) {
    const { subject, offset, rows, profile, missing, complete } = plan
    return `<h2>${H(subject)} · ${offset ? 'B' : 'A'} 卷</h2><p>${H(desc(missing ? {} : { [subject]: profile }, subject))}　共 ${rows.length} 题</p>
   ${complete ? '' : '<p>题库不足，请补充题目或下调题量，本卷未备齐。</p>'}
   ${rows.map(({ kind, q, manual }, i) => `<div class="printq"><b>${i + 1}. ${kind} ${manual ? ' · 需人工确认' : ''}</b><p>${H(q)}</p></div>`).join('')}
   <details class="keys29" style="break-before:page"><summary>家长核对页</summary>${rows.map(({ a, ref }, i) => `<p>${i + 1}. ${H(a)}　${H(ref)}</p>`).join('')}</details>`
  }
  async function preview(sub = activeSubject) {
    let cfg
    try {
      cfg = await api('course-profiles')
    } catch {
      return tip('题构配置读取失败，请检查 course-profiles.json 后再试。')
    }
    const d = document.createElement('dialog')
    d.className = 'box23'
    d.id = 'paperPreview29'
    d.innerHTML = `<div class="row"><select aria-label="出卷学科">${subjects.map((x) => `<option ${sub === x ? 'selected' : ''}>${x}</option>`).join('')}</select><select aria-label="选择试卷"><option>A 卷</option><option>B 卷</option></select><button>打印本卷</button><button>关闭</button></div><article></article>`
    const [subject, version] = d.querySelectorAll('select'),
      [print, close] = d.querySelectorAll('button')
    const draw = () => {
      const plan = tasks(subject.value, cfg, version.selectedIndex, coach29.build().list)
      print.disabled = !plan.complete
      d.querySelector('article').innerHTML = html(plan)
    }
    print.onclick = () => {
      const paper = document.createElement('div')
      paper.id = 'repaper'
      paper.innerHTML = d.querySelector('article').innerHTML
      paper.querySelector('details').open = true
      d.close()
      $('root').append(paper)
      try {
        window.print()
      } finally {
        paper.remove()
      }
    }
    close.onclick = () => d.close()
    d.onclose = () => d.remove()
    subject.onchange = version.onchange = draw
    document.body.append(d)
    draw()
    d.showModal()
  }
  async function importInfo() {
    const el = $('profile29')
    if (!el) return
    try {
      const sub = $('subjectnew').value,
        cfg = await api('course-profiles')
      el.textContent = '组卷题构　' + sub + ' · ' + desc(cfg, sub)
    } catch {
      el.textContent = '请检查题构文件或重启家教服务，仍可导入试卷。'
    }
  }
  return { preview, importInfo, tasks, html }
})()

// Learning evidence is separate from points, raw answers and the existing mistake ledger.
ids11.coach29 = '6409c43870a76f6f7c4d37c4a33e59a1d7eff8282643726638e04c22c74d8c0e'
const coach29 = (() => {
  const db = guard29.db,
    parent = () => !student24.active()
  const day = (add = 0, base = new Date()) => {
    const d = new Date(base)
    d.setDate(d.getDate() + add)
    return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  }
  const gap = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
  const esc = (x) =>
    String(x ?? '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#39;')
  const levels = ['等待探索', '初次认识', '初步理解', '独立掌握', '举一反三']
  const words = {
    ok: '独立答对',
    hint: '提示后完成',
    retry: '需要再练',
    mistake: '需要订正',
    seen: '已打开',
    done: '看过讲解',
  }
  const causes = {
    审题偏差: ['先用一句话复述题目要求。', '换一种问法，再圈出真正的目标。'],
    步骤跳漏: ['把从上一步到下一步的理由补出来。', '去掉中间一步，重新补全。'],
    单位量纲: ['逐个标出单位，先统一再运算。', '换一种单位，检查结果。'],
    符号记错: ['单独写出变号前后两行。', '换一组正负数重新算。'],
    时间压力: ['暂停计时，只做最重要的一步。', '换一题，不限时独立试。'],
    条件漏读: ['把题目要求圈出来，逐个说出用到的条件。', '调换条件顺序，再问一次要找什么。'],
    概念混淆: ['分别举一个符合和不符合定义的例子。', '换个例子，让孩子判断并说明依据。'],
    运算失误: ['只写出容易算错的那一步，标明符号和单位。', '换一组数独立计算，再反向验算。'],
    思路断点: ['先说已知和目标，只列第一步。', '遮住例题，独立写出第一步和理由。'],
    表达缺口: ['按“观点、依据、结论”补全遗漏的关键词。', '合上答案，用自己的话再讲一次。'],
    迁移失败: ['对比两题，圈出变了的条件和没变的方法。', '再换一个条件，解释原方法能否沿用。'],
    记忆消退: ['分成两三小组，合上原文回想。', '隔天不看材料再说一遍。'],

    待确认: ['对照原题保留卡住的那一步，暂不判断原因。', '下次先独立试一次，看哪一步需要帮助。'],
  }
  const prompts = {
    数学: '先说条件，再说用了哪条性质，最后验算。',
    语文: '用自己的话概括，再从原文找一句依据。',
    英语: '说清语境和用法，再自己造一句话。',
    生物: '说出结构、功能和一个具体例子。',
    地理: '先指出图上证据，再说分布和原因。',
    历史: '说清时间、原因、经过和影响。',
    道法: '结合材料，说出观点、依据和行动。',
    科学: '说出观察、推断和验证方法。',
  }
  const modes = ['理解并记住', '检查我会不会', '修复总错的地方', '考前快速整理', '换个情境用']
  const methods = [
    ['分组', '按意思分成 2 到 4 组，每组取一个短标题。'],
    ['关键词桥与首字递减', '给相邻两段找一个连接词。先看首字，随后每轮再遮掉一个，最后完全合上原文。'],
    ['时间线', '找出起点、转折和结果，按先后顺序讲一遍。'],
    ['因果链', '从结果倒着问为什么，再顺着原因讲到结果。'],
    ['对比', '列出两个最容易混淆的词，分别找一个例子和一个反例。'],
    ['联想', '把抽象概念放进熟悉的场景，再用课本术语说回来。'],
    ['教给别人', '假设在给同学讲，讲完再查有没有遗漏关键条件。'],
  ]
  let topic = '',
    filter = '',
    memoryMode = 0,
    tab = 'study',
    pointer = '',
    detail = '',
    timeFilter = 7,
    focusId = '',
    lastNotice = ''
  const items = (prefix) =>
    Object.entries(db())
      .filter(([k, v]) => k.startsWith(prefix) && v)
      .map(([, v]) => v)
  const attempts = () => items('ev:').sort((a, b) => a.ts - b.ts || a.seq - b.seq)

  const subjectRules = {
    物理: ['物理量、图表与实验', '核对受力、单位和推理过程', '单位量纲', '步骤跳漏'],
    化学: ['概念、符号与实验', '核对条件、现象和结论', '概念混淆', '步骤跳漏'],
    政治: ['材料分析与论述', '核对观点、材料和论证', '审题偏差', '表达缺口'],
    数学: ['计算、几何与证明', '核对推导与结果', '符号记错', '运算失误', '单位量纲'],
    语文: ['默写、阅读与口述', '原文提取和表达分开核对', '表达缺口', '记忆消退'],
    英语: ['词句、翻译与口述', '核对词形和语境', '表达缺口', '记忆消退'],
    历史: ['史料、简答与口述', '核对史实和材料依据', '记忆消退', '审题偏差'],
    地理: ['读图、简答与口述', '核对图例、单位和因果', '单位量纲', '审题偏差'],
    道法: ['材料分析与口述', '核对观点与材料的联系', '表达缺口', '审题偏差'],
    生物: ['识图、概念与实验', '核对现象、条件与结论', '步骤跳漏', '概念混淆'],
    科学: ['观察与实验', '由家长核对实验记录', '步骤跳漏', '单位量纲'],
  }
  const rulesFor = (sub) =>
    db()['rule:' + sub] || {
      confirmed: false,
      materials: '全部',
      parentOnly: false,
      threshold: 2,
      version: '',
      chapter: '',
    }
  function validSource(c, r) {
    return r.materials === '全部' || (r.materials === '仅课内' && !c.custom) || (r.materials === '仅原卷' && !!c.bookId)
  }
  function configForm(sub) {
    const r = rulesFor(sub),
      l = subjectRules[sub] || [sub, "由家长核对过程和答案", "审题偏差", "步骤跳漏"]
    return `<details><summary>${esc(sub)} · ${r.confirmed ? '评估方式已确认' : '练习开放，掌握判定待家长确认'}</summary>
   <p>${esc(l[0])}　${esc(l[1])}。口述、写作、证明、实验和作品需要家长核对。常查错因　${l.slice(2).join('、')}。</p>
   ${
     parent()
       ? `<form data-rules29><input name="subject" type="hidden" value="${esc(sub)}"><div class="row">
   <label>计入掌握的题源<select name="materials">${options(
     ['全部', '仅课内', '仅原卷'].map((x) => [x, x]),
     r.materials,
   )}</select></label>
   <label>独立检测至少<select name="threshold">${options(
     [
       [1, '1 次'],
       [2, '2 次'],
       [3, '3 次'],
     ],
     r.threshold,
   )}</select></label>
   <label><input name="parentOnly" type="checkbox" ${r.parentOnly ? 'checked' : ''}> 仅家长核对计入掌握</label>
   <label>教材版本<input name="version" maxlength="30" placeholder="待补充" value="${esc(r.version)}"></label>
   </div><button class="green">确认本学科评估方式</button></form>`
       : ''
   }</details>`
  }
  function coordinate(c) {
    const r = rulesFor(c.subject),
      book = all.find((o) => o.id === c.bookId)
    const term = c.poem != null ? poetry.poems[c.poem].term + '册' : book ? meta(book).term : '学期待核'
    const ver = r.version || (/外研/.test(c.section + c.bookName) ? '外研版' : '版本待核')
    const chapter = db()['node:' + c.id]?.chapter || c.section
    const parts = [ver, '初中', '七年级', term, c.subject, chapter, c.title]
    let h = 2166136261
    for (const ch of parts.join('|')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
    return { id: 'LN-' + (h >>> 0).toString(16).padStart(8, '0').toUpperCase(), path: parts.join(' / ') }
  }
  function predecessor(c, d) {
    const id = db()['node:' + c.id]?.before
    if (id != null) return d.index.get(id)
    if (c.key === 'm21')
      return d.list.find((x) => x.key !== 'm21' && x.subject === '数学' && /线段.*中点|中点.*线段/.test(x.title))
  }
  function node(c, d) {
    const coord = coordinate(c),
      p = predecessor(c, d)
    return `<section><h3>${esc(coord.id)}</h3><p>${esc(coord.path)}</p><p>独立检测与复测 ${c.independent} 次 · ${c.told ? '复述有依据' : '复述待核对'} · ${c.stable ? '已验证隔周保持' : '隔周保持待验证'} · ${c.transferred ? '变式已验证' : '迁移待验证'}</p>
   ${p ? `<p>核心前置　${esc(p.title)} · ${p.level >= 3 ? '可继续' : '先练这一步，再回来验证。其他内容仍可探索。'}</p>${btn('inspect', '查看前置知识', p.id)}` : '<small>暂无指定前置</small>'}
   ${
     parent()
       ? `<details><summary>校对章节与前置</summary><form id="node29"><input type=hidden name="id" value="${esc(c.id)}">
   <label>本题章节<input name="chapter" maxlength="60" value="${esc(db()['node:' + c.id]?.chapter || c.section)}"></label>
   <label>核心前置<select name="before">${options([['', '无'], ...d.list.filter((x) => x.subject === c.subject && x.id !== c.id).map((x) => [x.id, x.title + ' · ' + x.ref])], p?.id || '')}</select></label>
   <button>保存坐标</button></form></details>`
       : ''
   }${configForm(c.subject)}</section>`
  }
  function formal(c) {
    const r = rulesFor(c.subject)
    c.limited = !r.confirmed || !validSource(c, r)
    let told = false,
      hits = 0,
      last = 0,
      transfer = false,
      stable = false
    for (const e of c.events) {
      if (!e.grade) continue
      if (e.grade !== 'ok' || e.level29 > 0 || e.help) {
        if (e.type === 'transfer') {
          transfer = false
          continue
        }
        told = false
        hits = 0
        last = 0
        transfer = stable = false
        continue
      }
      if (c.limited || ((r.parentOnly || e.manual) && e.mode !== 'parent' && !db()['checked:' + e.uid + ':' + e.seq]))
        continue
      if (e.type === 'tell') told = true
      if (e.type === 'test' && told) {
        hits++
        last = e.ts
      }
      if (e.type === 'review' && last) {
        hits++
        if (e.ts - last >= 7 * 86400000) stable = true
      }
      if (
        e.type === 'transfer' &&
        last &&
        pair(c, 'transfer') &&
        e.answer?.length >= 5 &&
        e.q.trim() !== c.events.find((t) => t.ts === last && t.type === 'test')?.q.trim()
      )
        transfer = true
    }
    const latest = c.visits[0]
    if (latest && latest.time > (c.lastGrade?.ts || 0) && ['hint', 'retry', 'mistake'].includes(latest.kind)) {
      hits = 0
      told = transfer = stable = false
    }
    c.verified = hits >= r.threshold
    c.transferred = c.verified && transfer
    c.stable = stable
    c.level = c.transferred ? 4 : c.verified ? 3 : Math.min(c.level, 2)
    c.independent = hits
    c.told = told
  }
  function practice29(c, e) {
    const last = c.events
      .filter((x) => x.grade)
      .slice(-3)
      .filter((x) => x.grade !== 'ok')
    if (!c.cause || !last.length) return ''
    const hyp = db()['hyp:' + c.id] || {}
    return `<details ${last.length > 1 ? 'open' : ''}><summary>复查错因 · 最近 ${c.events.filter((x) => x.grade).slice(-3).length} 次核对</summary>
    <p>观察到　${last.map((x) => esc(day(0, x.ts) + ' ' + names[x.type] + ' · 提示 S' + x.level29)).join('，')}</p>
    <form id="hyp29"><input type="hidden" name="id" value="${esc(c.id)}">
    <label>可能原因　${esc(c.cause)}　把握程度<select name="confidence">${options(
      ['待确认', '低', '中', '高'].map((x) => [x, x]),
      hyp.confidence || '待确认',
    )}</select></label>
    <label>其他可能或反例<input name="other" maxlength="150" value="${esc(hyp.other)}" placeholder="例如，换一种问法就能答对"></label>
    <label>下次怎么复评<input name="check" maxlength="180" value="${esc(hyp.check || causes[c.cause][1])}"></label><button>保存复评计划</button></form></details>`
  }
  const methodsByType = ['意义', '结构', '顺序', '配对', '字面', '零散']
  const suggested = [8, 7, 9, 11, 12, 10]
  function recallForm() {
    return `<label>材料结构<select name="structure" data-change29="structure">${options(
      methodsByType.map((x) => [x, x]),
      '结构',
    )}</select></label>
     <label>自己构建一条线索<input name="clue" maxlength="120" placeholder="例如，先后顺序或一组关键词"></label>
     <label>预计能回想起几成<select name="predict">${options(
       Array.from({ length: 11 }, (_, i) => [i, i + ' 成']),
       7,
     )}</select></label>`
  }
  function insight(rows) {
    const tests = rows.filter((x) => x.grade && x.type !== 'tell'),
      pass = (e) => e.grade === 'ok' && !e.help && !e.level29
    const types = [
      ['即时检测', 'test'],
      ['复测', 'review'],
      ['变式', 'transfer'],
    ]
    const failed = tests.filter((x) => !pass(x)),
      waiting = failed.filter((x) => !tests.some((y) => y.id === x.id && y.ts > x.ts && y.type === 'review'))
    const methodsUsed = rows.filter((x) => x.memory && x.type === 'test')
    return `<section><h2>哪些变化有依据</h2>
    <p>行为　${new Set(rows.map((x) => x.uid)).size} 次有记录的学习，只表示参与。</p>
    <p>证据　${types
      .map(([label, t]) => {
        const arr = tests.filter((x) => x.type === t)
        return label + '独立完成 ' + arr.filter(pass).length + ' / ' + arr.length
      })
      .join('　')}</p>
    <p>诊断　${failed.length} 次需要再看，${tests.filter((x) => x.level29 >= 3).length} 次使用了分步或更强提示。</p>
    <p>干预　${new Set(waiting.map((x) => x.id)).size} 项还需要复测随访。</p>
    <p>体验　${[...new Set(rows.map((x) => x.experience).filter(Boolean))].map(esc).join('、') || '未记录'}。${db().boundary ? '约定　' + esc(db().boundary) : ''}</p>
    ${methodsUsed.map((e) => `<p>${esc(methods[e.method]?.[0])} · ${esc(e.memory.structure)}　预计 ${e.memory.predict} 成，提取自评 ${e.actual ?? '未填'} 成。${tests.some((x) => x.id !== e.id && x.memory && x.method === e.method && pass(x)) ? '有同方法跨材料练习记录。' : '跨材料使用待验证。'}</p>`).join('')}
    <details><summary>四周观察 · 不计算综合评分</summary>
    ${[0, 1, 2, 3]
      .map((i) => {
        const left = day(-27 + i * 7),
          right = day(-21 + i * 7),
          arr = tests.filter((e) => day(0, e.ts) >= left && day(0, e.ts) <= right)
        return `<p>${left} 至 ${right}　${arr.length ? '独立完成 ' + arr.filter(pass).length + ' / ' + arr.length + '，复测 ' + arr.filter((e) => e.type === 'review').length + ' 次。' : '没有可用证据。'}</p>`
      })
      .join('')}
    <p>按当前筛选范围列出记录。需要同类材料、随访和复评才能比较，天数和星星不代表学习效果。</p></details></section>`
  }

  function lighter(s) {
    return `<section><h2>${s.pause29 === 'miss' ? '先停一下，换种讲法' : '可以在这里收尾'}</h2>
   <p>${s.pause29 === 'miss' ? '连续两次卡住了。今天先解决最小的一步，或者休息一下。' : '已核对的内容会保留，不需要再加题。'}</p>
   <div class="row">${btn('rest', '今天学到这里')}${btn('reduce', '只看一个关键步骤', '', true)}${s.pause29 === 'miss' ? '' : btn('carry', '继续原计划')}</div></section>`
  }
  function loadActions(op, s, id) {
    if (!s) return
    intervention30(s, op)
    if (op === 'carry' && s.pause29 !== 'miss') delete s.pause29
    if (op === 'reduce') {
      if (!s.pause29) return
      s.steps = s.steps.slice(0, s.step + 1)
      s.short29 = true
      delete s.pause29
    }
    if (op === 'rest') {
      s.steps = s.steps.slice(0, s.step + 1)
      return advance(s)
    }
    if (op === 'reduceAsk') {
      s.pause29 = 'manual'
    }
    if (op === 'feel') {
      s.experience = id
      if (id !== '状态不错') s.pause29 = 'manual'
    }
    patch({ session: s })
    show('study')
  }
  function safeText(v) {
    return guard29.clean(v).replaceAll('<', '‹').replaceAll('>', '›')
  }
  async function bundle(result) {
    if (!result) return
    const d = build(),
      c = d.index.get(result.id)
    if (!c || !guard29.saved() || guard29.blocked) return
    const str = 'pack:' + result.uid
    const rows = result.events.map((k) => db()[k]).filter((e) => e?.grade)
    if (!rows.length) return
    try {
      const cfg = await api('course-profiles')
      if (!guard29.saved() || guard29.blocked) return
      const papers = pack30(c, d, cfg, rows)
      const task = d.list.find((x) => x.subject === c.subject && x.when && x.when <= day(1)) || c
      const slides = [task.ask || task.title, ...(task.steps || []), pair(task, 'test')?.q]
        .filter(Boolean)
        .map(safeText)
      const record = {
        date: day(1),
        subject: c.subject,
        slides,
        papers: papers.map((p) => ({
          ...p,
          rows: p.rows.map((r) => ({ ...r, q: safeText(r.q), a: safeText(r.a), ref: safeText(r.ref) })),
        })),
        rows: rows.map((e) => [day(0, e.ts), names[e.type], words[e.grade], 'S' + e.level29, e.title]),
        id: task.id,
      }
      if (!papers.every((x) => x.complete) || !record.rows.length || slides.length < 2)
        throw Error('试题或课件材料不足')
      patch({ [str]: record })
      if ($('bundle29') && db().result?.uid === result.uid) $('bundle29').innerHTML = bundleUI()
    } catch {
      if ($('bundle29')) $('bundle29').textContent = '收尾未完成，请核对学科配置与材料，在备课页重试。'
    }
  }
  function bundleUI() {
    const result = db().result,
      b = db()['pack:' + result?.uid]
    if (!guard29.saved()) return ''
    if (!result) return '完成一次学习后可预备下一课。'
    return (
      (b
        ? `<p>${esc(b.date)} · ${esc(b.subject)}　学情记录、两套练习和分步课件已备齐。可按需要选用。</p>
   <div class="row">${btn('pack30', '做保温卷', '0', true)}${btn('pack30', '做应用卷', '1')}${parent() ? `${btn('packed', '学情记录', 'rows')}${btn('packed', 'A 卷', '0')}${btn('packed', 'B 卷', '1')}${btn('packed', '明日课件', 'slides')}` : ''}</div>`
        : '<p>收尾未完成。请检查学科材料和备课配置。</p>') + (parent() ? btn('prebuild', '重新备课') : '')
    )
  }
  function packed(id, uid = db().result?.uid) {
    const b = db()['pack:' + uid]
    if (!b || !parent()) return
    const body = document.createElement('article')
    body.innerHTML =
      id === 'rows'
        ? b.rows.map((r) => '<p>' + r.map(esc).join(' · ') + '</p>').join('')
        : id === 'slides'
          ? b.slides
              .map(
                (t, i) =>
                  `<section style="break-before:page;font-size:1.45em"><h2>第 ${i + 1} 步</h2><p>${esc(t)}</p></section>`,
              )
              .join('')
          : paper29.html(b.papers[+id])
    exportHtml(body, b.subject + ' · ' + { rows: '学情记录', slides: '明日课件', 0: 'A 卷', 1: 'B 卷' }[id])
  }
  function configSubmit(f, values) {
    if (!guard29.saved())
      return guard29.consent(() => (guard29.saved() ? submit(f) : announce('临时学习不写入家庭配置。')))
    if (!parent() && f.id !== 'hyp29' && f.id !== 'feel29') return
    if (Object.values(values).some((x) => guard29.boundary(x))) return
    const { subject, version, materials, threshold, id, chapter, before, confidence, other, check } = values
    if (f.hasAttribute('data-rules29')) {
      patch({
        ['rule:' + subject]: {
          confirmed: true,
          threshold: +threshold,
          materials,
          version: guard29.clean(version),
          parentOnly: !!values.parentOnly,
        },
      })
    } else if (f.id === 'node29') {
      let curr = before
      const seen = new Set([id]),
        d = build()
      while (curr && d.index.has(curr)) {
        if (seen.has(curr)) return announce('这两个知识点互相依赖，请另选前置。')
        seen.add(curr)
        curr = predecessor(d.index.get(curr), d)?.id
      }
      patch({ ['node:' + id]: { chapter: guard29.clean(chapter), before } })
    } else if (f.id === 'hyp29')
      patch({
        ['hyp:' + id]: { confidence, other: guard29.clean(other), check: guard29.clean(check), ts: Date.now() },
      })
    else if (f.id === 'feel29') patch({ boundary: values.boundary })
    else if (f.id === 'spacing29') {
      const nums = values.days.split(/[,， ]+/).map(Number)
      if (nums.length !== 5 || nums.some((n, i) => !Number.isInteger(n) || n < 1 || n > 365 || (i && n <= nums[i - 1])))
        return announce('请填五个递增的整天数，范围 1 到 365。')
      patch({ spacing: nums })
    }
    lastNotice = '已保存。'
    show(tab)
  }
  function advice(c, d) {
    const base = predecessor(c, d),
      recent = c.events.filter((x) => x.grade).slice(-2)
    if (base && base.level < 3 && recent.some((x) => x.grade !== 'ok'))
      return `<p>可先补前置　${esc(base.title)}。其他主题仍可自由选。</p>${btn('start', '先练前置', base.id)}`
    if (recent.length === 2 && recent.every((x) => x.grade !== 'ok')) return '先用轻量学习换一种讲法。'
    if (c.verified && !c.transferred && pair(c, 'transfer')) return btn('transfer', '换个情境验证', c.id)
    return ''
  }
  function summaryStats(d) {
    const cover = d.list.filter((x) => x.visits.length || x.events.length).length
    return `<small>接触过 ${cover} 项　已独立验证 ${d.list.filter((x) => x.verified).length}　隔周保持 ${d.list.filter((x) => x.stable).length}　迁移验证 ${d.list.filter((x) => x.transferred).length} 项</small>`
  }

  // Practice papers have their own submission history. They don't issue stars or modify lesson evidence.
  const sheets30 = () => items('paper30:').sort((a, b) => b.at - a.at)
  const trim30 = (x) =>
    String(x ?? '')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[\s。！!?，、,；;：:]/g, '')
  const sets30 = ['保温卷', '应用卷']
  let panel30 = '',
    sheet30 = '',
    busy30 = false
  function pack30(c, d, cfg, events) {
    const learned = new Set(events.map((e) => e.id))
    const all = d.list.filter((x) => x.subject === c.subject)
    const pool = all
      .filter((x) => x.last || learned.has(x.id))
      .sort((a, b) => Number(b.need) - Number(a.need) || b.last - a.last)
    const task = d.index.get(c.id),
      pre = predecessor(task, d)
    const next = [task, pre, ...pool.filter((x) => learned.has(x.id))].filter(Boolean)
    const seen = new Set(),
      used = new Set()
    return [0, 1].map((n) => {
      const p = paper29.tasks(
        c.subject,
        cfg,
        n,
        all.filter((x) => !x.custom && x.key),
      )
      const slots = p.rows.map((r) => ({ ...r, source: '同步补充' }))
      const extra = []
      const scope = n ? next : pool
      for (const x of scope) {
        const q = pair(x, n ? 'transfer' : 'test')
        if (!q || !String(q.q).trim() || !String(q.a).trim() || used.has(trim30(q.q))) continue
        extra.push({
          ...q,
          id: x.id,
          ref: x.title,
          source: n ? (x === pre ? '核心前置' : '本课变式') : '已学回忆',
          manual: true,
        })
        used.add(trim30(q.q))
      }
      // Replace free responses first. Never silently change the count of proofs or essays.
      for (const r of slots) {
        if (extra.length && ['简答', '口述'].includes(r.kind)) Object.assign(r, extra.shift())
      }
      const rows = []
      for (const r of slots) {
        if (r.source === '同步补充' && seen.has(trim30(r.q))) {
          const alt = paper29
            .tasks(c.subject, cfg, n ? 0 : 1, all.slice().reverse())
            .rows.find(
              (x) => x.kind === r.kind && !seen.has(trim30(x.q)) && !slots.some((y) => trim30(y.q) === trim30(x.q)),
            )
          if (alt) Object.assign(r, alt)
        }
        if (seen.has(trim30(r.q)) || r.a === undefined || !String(r.a).trim()) continue
        seen.add(trim30(r.q))
        rows.push(r)
      }
      return { ...p, rows, complete: p.complete && rows.length === slots.length }
    })
  }
  function openPanel30(key, ref = '') {
    panel30 = key
    sheet30 = ref
    show(tab)
    $('focus30')?.scrollIntoView({ block: 'start' })
  }
  function remember30(p) {
    patch({ ['paper30:' + p.uid]: p })
  }
  function paperList30() {
    const list = sheets30().filter((p) => !topic || topic === p.subject)
    return `<section id="library30"><div class="row"><h2>练习与订正</h2>${btn('new30', '选题组卷')}${btn('all30', '全部练习 ' + list.length)}</div>
     ${archives30()}${list.slice(0, 3).map(summary30).join('') || '<p>从已学题、错题或一个章节中选题。整课结束后也可以在备课页取两套练习。</p>'}</section>`
  }
  function summary30(p) {
    const done = p.rows.filter((r, i) => p.answers[i]?.trim()).length
    const state = !p.submitted
      ? '继续作答'
      : !p.reviewed
        ? parent()
          ? '核对作答'
          : '待家长核对'
        : p.rows.some((r) => r.mark === 'again' && !r.verified)
          ? '查看订正'
          : '查看记录'
    return `<div class="entry29"><div><b>${esc(p.name)}</b><small>${day(0, p.at)} · 已答 ${done} / ${p.rows.length} · ${esc(p.range)}</small></div>${btn('open30', state, p.uid)}</div>`
  }
  function author30(d) {
    const sub = topic || d.list[0]?.subject || '数学'
    const groups = [...new Set(d.list.filter((c) => c.subject === sub).map((c) => c.section))]
    return `<h2>选题组卷</h2><form id="author30" data-f30 class="grid30">
    <label>学科<select name="sub" data-change29="make30">${options(
      subjects.map((s) => [s, s]),
      sub,
    )}</select></label>
    <label>范围<select name="scope">${options(
      ['已学回忆', '优先错题', '今日所学', '本科学习库', ...groups.map((s) => '章节 · ' + s)].map((t) => [t, t]),
      '已学回忆',
    )}</select></label>
    <label>题量<input name="count" type="number" min="1" max="20" value="5" required></label>
    <label>题目形式<select name="style"><option>独立检测</option><option>换情境应用</option><option>复述与表达</option></select></label>
    <label>预计用时（分钟）<input required name="mins" type="number" min="1" max="90" value="10"></label>
    <label>核对重点<select name="goal"><option>写出结果与依据</option><option>说清条件和过程</option><option>比较相同与不同</option></select></label>
    <button class="green">生成练习</button></form><p>材料不足时保留实际题量。只取有核对依据的题，组卷和交卷都不直接点亮知识点。</p>`
  }
  function make30(v) {
    if (
      !Number.isInteger(+v.count) ||
      +v.count < 1 ||
      +v.count > 20 ||
      !Number.isInteger(+v.mins) ||
      +v.mins < 1 ||
      +v.mins > 90
    )
      return announce('请核对题量和时间。')
    const d = build(),
      stage = { 独立检测: 'test', 换情境应用: 'transfer', 复述与表达: 'tell' }[v.style]
    const seen = new Set()
    const list = d.list
      .filter(
        (x) =>
          x.subject === v.sub &&
          (v.scope === '已学回忆'
            ? x.last
            : v.scope === '优先错题'
              ? x.cause || x.visits.some((v) => ['hint', 'retry', 'mistake'].includes(v.kind))
              : v.scope === '今日所学'
                ? x.last && day(0, x.last) === day()
                : v.scope === '本科学习库' || x.section === v.scope.slice(5)),
      )
      .sort((a, b) => Number(b.need) - Number(a.need) || b.last - a.last)
    const rows = []
    for (const x of list) {
      const t = pair(x, stage)
      if (!t || !t.a || !t.q || seen.has(trim30(t.q))) continue
      seen.add(trim30(t.q))
      const other = pair(x, stage === 'transfer' ? 'test' : 'transfer')
      rows.push({
        id: x.id,
        kind: v.style,
        q: safeText(t.q),
        a: safeText(t.a),
        ref: safeText(x.title),
        manual: true,
        source: v.scope,
        other: other ? { q: safeText(other.q), a: safeText(other.a) } : null,
      })
      if (rows.length === +v.count) break
    }
    if (!rows.length) return announce('所选范围没有可核对的题。可改选“本科学习库”或换一种题目形式。')
    create30(v.sub, v.style, rows, v.scope + ' · ' + rows.length + ' / ' + v.count + ' 题', v.goal, +v.mins)
  }
  function create30(subject, label, rows, range, goal, mins, uid = crypto.randomUUID()) {
    if (!db()['paper30:' + uid]) {
      const p = {
        uid,
        at: Date.now(),
        subject,
        name: subject + ' · ' + label,
        rows,
        answers: rows.map(() => ''),
        range,
        goal,
        mins,
      }
      remember30(p)
    }
    openPanel30('sheet', uid)
  }
  function fromPack30(n, uid = db().result?.uid) {
    const pack = db()['pack:' + uid],
      set = pack?.papers[n]
    if (!set || !set.complete) return announce('这份卷还没备齐，请家长在备课页重新生成。')
    const reserve = pack.subject === '数学' ? paper29.tasks('数学', { 数学: set.profile }, n + 2, []).rows : []
    const rows = set.rows.map((x, i) => {
      const other = reserve[i]
      return {
        ...x,
        other:
          other && x.kind === other.kind && x.source === '同步补充' && x.kind === '客观' && pack.subject === '数学'
            ? { q: other.q, a: other.a }
            : null,
      }
    })
    create30(pack.subject, sets30[n], rows, '含同步补充 · ' + pack.date, '先独立作答，写下依据。', 15, uid + '-' + n)
  }
  function results30(p) {
    const needs = p.rows.filter((r) => r.mark === 'again')
    return `<p>原答符合要点 ${p.rows.length - needs.length} 项，需订正 ${needs.length} 项，已核对修订 ${needs.filter((r) => r.fixed).length} 项，另题验证 ${needs.filter((r) => r.verified).length} 项。</p>`
  }
  function sheetView30(p) {
    if (!p) return '<p>请重新打开练习。</p>'
    return `<h2>${esc(p.name)}</h2><p>${esc(p.range)} · 约 ${p.mins} 分钟　${esc(p.goal)}</p>
    ${
      !p.submitted
        ? `<div class="row">${guard29.saved() ? btn('off30', '下载无答案练习页', p.uid) + '<label class="import30">导入答题卡<input id="import30" type="file" accept=".json,application/json"></label>' : ''}
     <span id="count30">已答 ${p.answers.filter((x) => x.trim()).length} / ${p.rows.length}</span></div>
     <form id="solve30" data-f30>${p.rows
       .map(
         (
           r,
           i,
         ) => `<label class="q30"><b>${i + 1}. ${esc(r.kind)} · ${esc(r.source || '同步补充')}</b><p>${esc(r.q)}</p>
     <textarea name="a${i}" rows="2" maxlength="1500" data-answer30="${i}" placeholder="写下思路和答案，暂时不会可以空着">${esc(p.answers[i])}</textarea></label>`,
       )
       .join('')}
     <button class="green">交卷</button></form>`
        : !p.reviewed
          ? reviewForm30(p)
          : results30(p) + p.rows.map((r, i) => fix30(p, r, i)).join('')
    }`
  }

  function draftAnswer30(el) {
    const p = db()['paper30:' + sheet30]
    if (!p || p.submitted || guard29.blocked) return
    let val = el.value
    if (guard29.boundary(val) || guard29.clean(val) !== val) {
      el.value = ''
      val = ''
      announce('请只写解题内容，不记录身份和个人感受。')
    }
    p.answers[+el.dataset.answer30] = val
    remember30(p)
    $('count30').textContent =
      '已答 ' +
      p.answers.filter((x) => x.trim()).length +
      ' / ' +
      p.rows.length +
      (guard29.saved() ? ' · 已暂存' : ' · 仅本次')
  }
  function original30(p, r, i) {
    return `<b>${i + 1}. ${esc(r.q)}</b><p>原答　${esc(p.answers[i] || '空白')}</p><p>核对要点　${esc(r.a)}</p>${r.id ? btn('inspect', '定位原题', r.id) : ''}`
  }
  function suggestedMark30(p, r, answer) {
    if (!answer) return 'again'
    if (r.kind !== '客观' || r.manual) return ''
    if (p.subject !== '数学') return trim30(answer) === trim30(r.a) ? 'yes' : ''
    // The local objective bank expects integer results. Compare exact decimals and fractions.
    const want = String(r.a).trim()
    const m = answer
      .normalize('NFKC')
      .replaceAll('−', '-')
      .match(/^([+-]?\d{1,32})(?:\.(\d{1,16})|\/([+-]?\d{1,32}))?\s*(°|度|厘米|cm|摄氏度|°C)?[。]?\s*$/i)
    if (!m || !/^[-+]?\d{1,32}$/.test(want)) return ''
    const unit = m[4]?.toLowerCase()
    if (
      unit &&
      !(unit === '度' || unit === '°'
        ? /多少度|角度/.test(r.q)
        : unit === 'cm' || unit === '厘米'
          ? /厘米|cm/.test(r.q)
          : /摄氏度|℃/.test(r.q))
    )
      return ''
    if (m[2] && /[1-9]/.test(m[2])) return 'again'
    const denominator = BigInt(m[3] ?? '1')
    return denominator !== 0n && BigInt(m[1]) === BigInt(want) * denominator ? 'yes' : 'again'
  }
  function reviewForm30(p) {
    if (!parent())
      return (
        '<p>答题卡已交给家长核对。核对后可以在这里订正。</p>' +
        p.rows
          .map((r, i) => `<div class="q30">${i + 1}. ${esc(r.q)}<p>我的作答　${esc(p.answers[i] || '空白')}</p></div>`)
          .join('')
      )
    return `<h3>家长逐题核对</h3><form id="check30" data-f30>${p.rows
      .map((r, i) => {
        const ans = p.answers[i].trim()
        const choice = suggestedMark30(p, r, ans)
        return `<div class="q30">${original30(p, r, i)}<div class="row">
      <label>核对结果<select required name="m${i}">${options([['', '请核对'], ...(ans ? [['yes', '符合要点']] : []), ['again', '需要订正']], r.draftMark || choice)}</select></label>
      <label>需订正时的观察<select name="c${i}">${options(
        categories29.map((v) => [v, v]),
        r.draftCause || '待确认',
      )}</select></label></div></div>`
      })
      .join('')}<button class="green">确认核对并保留原答</button></form>`
  }
  function fix30(p, r, i) {
    const alt = r.other
    const key = p.uid + '|' + i
    const edit = (name, title) =>
      `<form data-f30 id="${name}${i}" data-revise="${i}"><label>${title}<textarea required maxlength="1500" name="text" rows="2"></textarea></label><button class="green">提交给家长核对</button></form>`
    const decide = () =>
      parent() ? btn('accept30', '符合要点', key, true) + btn('redo30', '换个方法再试', key) : '待家长核对'
    if (r.mark === 'yes') return `<details><summary>${i + 1} · 原答符合要点</summary>${original30(p, r, i)}</details>`
    const last = r.rewrites?.at(-1),
      test = r.transfers?.at(-1)
    return `<div class="q30">${original30(p, r, i)}<p>${esc(r.reason)} · ${esc(causes[r.reason]?.[0] || prompts[p.subject])}</p>
     ${(r.rewrites || []).map((x) => `<p>修订　${esc(x.text)} · ${x.result || '待核对'}</p>`).join('')}
     ${
       !r.fixed
         ? last && !last.result
           ? decide()
           : edit('rewrite', '不照抄答案，用自己的话说清改了哪一步。')
         : `<p>已核对修订 · ${r.verified ? '已做对不同题目' : '另题验证待完成'}</p>
      ${
        alt
          ? `<b>${esc(alt.q)}</b>${(r.transfers || []).map((x) => `<p>另题作答　${esc(x.text)} · ${x.result || '待核对'}</p>`).join('')}
      ${r.verified ? '' : test && !test.result ? (parent() ? '<p>家长核对　' + esc(alt.a) + '</p>' : '') + decide() : edit('transfer', '合上原解，写出新题的答案和依据')}`
          : r.id
            ? btn('transfer', '进入独立变式', r.id)
            : '<small>缺少对应变式，保留为待核实。</small>'
      }`
     }
     ${caseAction31('sheet:' + key)}${r.id && parent() ? btn('addTomorrow', '安排明天复测', r.id) : ''}</div>`
  }
  function decide30(key, yes) {
    const [uid, i] = key.split('|'),
      p = db()['paper30:' + uid],
      r = p?.rows[i]
    if (!parent() || !p?.reviewed || !r || r.verified || sheet30 !== uid) return
    const attempt = (r.fixed ? r.transfers : r.rewrites)?.at(-1)
    if (!attempt || attempt.result) return
    attempt.result = yes ? '符合要点' : '再试一次'
    attempt.checked = Date.now()
    if (yes) r[r.fixed ? 'verified' : 'fixed'] = attempt.checked
    remember30(p)
    show(tab)
  }
  function submitSheet30(f, v) {
    const p = db()['paper30:' + sheet30]
    if (!p) return
    if (f.id === 'solve30' && !p.submitted) {
      if (!p.answers.some((x) => x.trim())) return announce('还没有作答。先写下第一步，或稍后继续。')
      if (!confirm('还有 ' + p.answers.filter((x) => !x.trim()).length + ' 题空白。交卷后保留原答，确认交卷？')) return
      p.submitted = Date.now()
    } else if (f.id === 'check30' && parent() && p.submitted && !p.reviewed) {
      if (
        p.rows.some((r, i) => !['yes', 'again'].includes(v['m' + i]) || (!p.answers[i].trim() && v['m' + i] === 'yes'))
      )
        return announce('还有未核对的题，空白题需要订正。')
      p.rows.forEach((r, i) => {
        r.mark = v['m' + i]
        r.reason = v['c' + i]
      })
      p.reviewed = Date.now()
    } else if (f.hasAttribute('data-revise') && p.reviewed) {
      const r = p.rows[+f.dataset.revise]
      if (!r || r.mark !== 'again' || r.verified) return
      const arr = r.fixed ? (r.transfers ??= []) : (r.rewrites ??= [])
      if (arr.length && !arr.at(-1).result) return
      if (!v.text || guard29.clean(v.text) !== v.text || guard29.boundary(v.text)) return announce('请只填写修订内容。')
      arr.push({ text: v.text, at: Date.now() })
    } else return
    remember30(p)
    show(tab)
  }
  function offline30(p) {
    if (!guard29.saved() || !p || p.submitted) return
    const form = p.rows
      .map(
        (r, i) =>
          `<label><p>${i + 1}. ${esc(r.q)}</p><textarea maxlength="1500" rows="3" aria-label="第 ${i + 1} 题"></textarea></label>`,
      )
      .join('')
    const js = `const uid=${JSON.stringify(p.uid)},key='ft30_'+uid,fields=[...document.querySelectorAll('textarea')],tip=document.querySelector('output')
    const read=()=>fields.map(x=>x.value)
    const msg=t=>tip.textContent=t
    try{const prev=JSON.parse(localStorage.getItem(key)||'[]');fields.forEach((x,i)=>x.value=prev[i]||'')}catch{msg('本浏览器不能恢复草稿，请及时下载答题卡。')}
    document.oninput=()=>{try{localStorage.setItem(key,JSON.stringify(read()));msg('已暂存到本机')}catch{msg('请及时下载答题卡。')}}
    document.getElementById('out').onclick=()=>{
      const answers=read();if(!answers.some(x=>x.trim()))return msg('请至少写一道题。')
      const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:1,uid,answers})],{type:'application/json'}))
      a.download='家庭答题卡-'+uid.slice(0,8)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
    }
    document.getElementById('clear').onclick=()=>{if(confirm('清除本页全部作答和缓存？')){fields.forEach(x=>x.value='');try{localStorage.removeItem(key)}catch{}msg('已清空。')}}`
    fileDownload(
      '家庭练习-' + p.uid.slice(0, 8),
      `<!doctype html><html lang="zh-CN"><meta charset=utf-8><meta name="viewport" content="width=device-width"><title>家庭练习</title><style>body{max-width:760px;padding:16px;margin:auto;font:17px/1.7 system-ui;color:#173e37;overflow-wrap:anywhere}textarea{font:inherit;width:98%}label{break-inside:avoid;display:block}button{padding:12px;font:inherit}p{white-space:pre-wrap}@media print{button,output{display:none}}</style><h1>${esc(p.name)}</h1><p>${esc(p.goal)} 只填作答内容。草稿暂存在当前浏览器，下载答题卡后请回到同一份练习导入。公用电脑请清空草稿。</p>${form}<button id="out">下载答题卡</button> <button id="clear">清空草稿</button> <output></output><script>${js}</scr` +
        'ipt></html>',
    )
  }
  async function import30(file) {
    const uid = sheet30,
      p = db()['paper30:' + uid]
    if (!file || !p || p.submitted || !guard29.saved()) return
    try {
      if (file.size > 200000) throw Error()
      const o = JSON.parse(await file.text())
      if (
        o.uid !== uid ||
        o.version !== 1 ||
        !Array.isArray(o.answers) ||
        o.answers.length !== p.rows.length ||
        !o.answers.some((x) => typeof x === 'string' && x.trim()) ||
        o.answers.some((x) => typeof x !== 'string' || x.length > 1500 || guard29.clean(x) !== x || guard29.boundary(x))
      )
        throw Error()
      if (sheet30 !== uid || db()['paper30:' + uid] !== p || p.submitted || guard29.blocked || !guard29.saved()) return
      if (p.answers.some((x) => x.trim()) && !confirm('当前练习有草稿。确认用导入的作答替换？')) return
      p.answers = o.answers
      remember30(p)
      lastNotice = '已导入，请核对后交卷。'
      show(tab)
    } catch {
      announce('未导入。请检查答题卡是否来自本卷、题数是否相同，内容不要带个人信息。')
    }
  }

  function pace30() {
    const p = db().pace30 || { mins: '15', aim: '跟上课内', voice: '先问再讲', focus: '', support: '说清依据' }
    return { ...p, energy: p.on === day() ? p.energy : '正常' }
  }
  const fields30 = [
    [
      '今天的目标',
      [
        ['aim', '目标', ['跟上课内', '补基础', '整理错题', '考前复习', '兴趣探索']],
        ['focus', '优先学科', ['', ...subjects]],
      ],
    ],
    [
      '时间与状态',
      [
        ['mins', '每次可用分钟', ['5', '10', '15', '20', '30', '45']],
        ['energy', '今天感觉（次日恢复正常）', ['正常', '有点累', '想挑战']],
      ],
    ],
    [
      '怎样学得更顺',
      [
        ['voice', '讲题方式', ['先问再讲', '先看图解', '先看例子', '让我先做']],
        ['support', '希望帮我', ['说清依据', '拆小步骤', '辨别条件', '检查表达']],
      ],
    ],
    [
      '共同约定',
      [
        ['pause', '卡住时', ['先等我想一想', '换个例子', '只问一个问题', '陪我歇一下']],
        ['finish', '收尾方式', ['我来说收获', '明天再试', '留一个问题']],
      ],
    ],
  ]
  function paceForm30() {
    const p = pace30()
    return `<h2>我的学习安排</h2><p>只调节学习建议，随时可以修改。没有填的项目沿用当前设置。</p><form id="pace30" data-f30>
   ${fields30
     .map(
       ([title, items], i) =>
         `<details ${i === 0 ? 'open' : ''}><summary>${title}</summary><div class="grid30">${items
           .map(
             ([k, label, choices]) =>
               `<label>${label}<select name="${k}">${options(
                 choices.map((x) => [x, x || '自动选择']),
                 p[k],
               )}</select></label>`,
           )
           .join('')}</div></details>`,
     )
     .join('')}
   <button class="green">保存学习安排</button></form>
   <details><summary>最近调整</summary>${
     items('paceChange30:')
       .slice(-5)
       .reverse()
       .map((v) => `<p>${day(0, v.at)} · ${esc(v.aim)} · ${v.mins} 分钟 · ${esc(v.voice)}</p>`)
       .join('') || '还没有调整。'
   }</details>`
  }
  function pick30(d) {
    const p = pace30(),
      sub = topic || p.focus
    const list = d.list.filter((c) => !sub || c.subject === sub)
    const target = list.filter((c) => c.cause).sort((a, b) => b.last - a.last)
    const priority =
      p.aim === '补基础'
        ? target.map((c) => predecessor(c, d)).find((x) => x && x.level < 3)
        : p.aim === '整理错题'
          ? target[0]
          : p.aim === '考前复习'
            ? list.find((x) => x.need || (x.last && !x.verified))
            : null
    const c = priority || recommend(d, sub) || (!topic ? recommend(d) : null)
    if (!c) return c
    const base = predecessor(c, d)
    return base && base.level < 3 && db()['node:' + c.id]?.before ? base : c
  }
  function goal30(c) {
    const p = pace30(),
      light = p.energy === '有点累' || +p.mins < 10
    const first =
      c.need || light
        ? 'light'
        : p.aim === '兴趣探索'
          ? 'explore30'
          : p.voice === '让我先做' && c.last
            ? 'review'
            : 'start'
    const actions = [
      ['start', '完整学习'],
      ['light', c.need ? '先复习这一题' : '只复习一题'],
      ['explore30', '自由探索'],
    ]
    if (first === 'review') actions.unshift(['review', '先做一道'])
    return `<div class="row">${[...actions.filter((x) => x[0] === first), ...actions.filter((x) => x[0] !== first)].map(([op, t]) => btn(op, t, c.id, op === first)).join('')}${btn('route', '自己选题', 'atlas29')}</div>
   <p class="sub29">${light ? '时间紧或有点累，先练一道就可以收尾。' : '完整学习包括复述、检测和变式。'}自由探索只看材料，不测验、不得星。</p>`
  }
  function teach30(c) {
    const p = pace30()
    return `<p class="quote29">${esc({ 说清依据: '这一步为什么能这样做？', 拆小步骤: '先做最小的一步，接下来要找什么？', 辨别条件: '哪一句限制了答案？漏了它会怎样？', 检查表达: '给没见过这道题的人讲一遍，要先交代什么？' }[p.support])} ${parent() && p.pause ? '孩子希望　' + esc(p.pause) : ''}</p>`
  }
  function explore30(c) {
    if (!c) return '找不到这份材料，请换一题。'
    return `<small>自由探索 · ${esc(c.subject)} · 不计掌握</small><h2>${esc(c.title)}</h2><p>${esc(c.stem || c.ask)}</p>
    ${teach30(c)}${(c.steps || []).map((x, i) => `<p>${i + 1}. ${esc(x)}</p>`).join('') || esc(c.final)}
    <div class="row">${resourceBtns(c)}${btn('start', '试着学一遍', c.id)}${btn('route', '再选一个知识点', 'atlas29')}</div>`
  }
  function minutes30(kind) {
    return kind === '新课' ? Number(pace30().mins) : 5
  }
  function capacity30(date) {
    const v = db()['budget:' + date]
    const planned = Object.values(visibleTasks73())
      .filter((t) => t?.guide29 && t.date === date && !t.archived)
      .reduce((s, t) => s + (t.minutes30 || minutes30(t.kind29)), 0)
    return { v, planned, free: v?.off ? 0 : v ? Math.max(0, v.cap - v.school - planned) : Infinity }
  }
  function week30() {
    return `<details id="week30"><summary>未来七天 · 作业时间和休息日</summary><p>可用时间包含校内作业。勾选休息后暂停向当天加任务，不撤销已有安排。未设置的日期不限额。</p>
   <form id="budget30" data-f30>${Array.from({ length: 7 }, (_, i) => {
     const date = day(i + 1),
       { v, planned, free } = capacity30(date)
     return `<div class="entry29" data-date="${date}"><b>${date.slice(5)} 周${'日一二三四五六'[new Date(date + 'T12:00').getDay()]}</b>
     <label>可用分钟 <input name="cap" type="number" min="0" max="720" placeholder="不限" value="${v?.cap ?? ''}"></label>
     <label>作业分钟 <input name="school" type="number" min="0" max="720" value="${v?.school || 0}"></label>
     <label><input name="off" type="checkbox" ${v?.off ? 'checked' : ''}> 休息</label><small>已排 ${planned} 分钟　${v ? '剩余 ' + free + ' 分钟' : ''}</small></div>`
   }).join('')}<button class="green">更新可用时间</button></form></details>`
  }
  function saveBudget30(f) {
    if (!parent()) return
    const fields = {}
    for (const row of f.querySelectorAll('[data-date]')) {
      const [a, b, c] = row.querySelectorAll('input')
      const cap = +a.value,
        school = +b.value,
        off = c.checked
      if (!Number.isInteger(cap) || !Number.isInteger(school) || cap < 0 || cap > 720 || school < 0 || school > cap)
        return announce(row.dataset.date + ' 请填写可用的总分钟数，不能少于作业时间。')
      fields['budget:' + row.dataset.date] = !a.value && !off ? null : { cap, school, off }
    }
    patch(fields)
    lastNotice = '已更新。请检查草稿，勾选后再加入日历。'
    show(tab)
  }
  function issue30(text, spot) {
    lastNotice = text
    show(tab)
    if (spot && $(spot)) $(spot).scrollIntoView({ block: 'center' })
  }
  function publish30(f, d) {
    const planned = [],
      left = new Map(),
      errors = []
    for (const row of f.querySelectorAll('[data-card29]')) {
      if (!row.querySelector('[name=pick]').checked) continue
      const date = row.querySelector('[type=date]').value,
        c = d.index.get(row.dataset.card29),
        kind = row.dataset.kind29
      if (!date || date < day() || !c) return announce('请选择今天或以后的有效日期。')
      const free = left.get(date) ?? capacity30(date).free
      if (free < minutes30(kind)) errors.push(date)
      left.set(date, free - minutes30(kind))
      planned.push({ c, date, kind })
    }
    if (errors.length) return announce(errors[0] + ' 已休息或时间不够。请取消一项或换日期，本次没有加入任务。')
    let n = 0
    for (const { c, date, kind } of planned) if (schedule(c, date, kind)) n++
    if (!n) return announce('请选择尚未安排的任务。')
    save()
    calendar26.reveal('tasks')
    issue30('已加入日历 ' + n + ' 项，可在日历里调整时间。')
  }
  function intervention30(s, action) {
    if (!s) return
    const key = 'aid30:' + s.uid,
      old = db()[key]
    const target = s.steps[s.step]?.id
    if (['reduceAsk', 'feel'].includes(action) || action === 'miss') {
      if (old?.state === 'done') return
      patch({
        [key]: {
          uid: s.uid,
          id: target,
          asked: Date.now(),
          before: s.steps.length - s.step,
          reason: action === 'miss' ? '连续两次需要帮助' : action === 'feel' ? '疲惫' : '主动申请',
          state: 'request',
        },
      })
    } else if (old?.state === 'request' && ['rest', 'reduce', 'carry', 'leave', 'stop'].includes(action)) {
      const state = action === 'carry' ? 'cancel' : 'done'
      patch({
        [key]: {
          ...old,
          state,
          at: Date.now(),
          action: action === 'reduce' ? '只看关键一步' : action === 'carry' ? '继续原计划' : '提前收尾',
          due: state === 'done' ? day(1) : null,
        },
      })
    }
  }
  function follow30(d) {
    return items('aid30:')
      .sort((a, b) => b.asked - a.asked)
      .map((r) => ({
        ...r,
        c: d.index.get(r.id),
        next: d.history.find(
          (x) =>
            x.id === r.id &&
            r.state === 'done' &&
            x.ts > r.at &&
            day(0, x.ts) >= r.due &&
            ['review', 'test'].includes(x.type) &&
            x.grade,
        ),
      }))
  }
  function help30(d) {
    const list = follow30(d).filter((r) => !topic || r.c?.subject === topic)
    const todo = list.filter((r) => r.state === 'done' && !r.next)
    return `<details id="follow30"><summary>学习调整与随访 · ${todo.length} 项待回看</summary>
   ${
     list
       .map(
         (
           r,
         ) => `<div class="entry29"><div><b>${esc(r.c?.title || '原材料已移除')}</b><p>${day(0, r.asked)} · ${esc(r.reason)} · ${r.state === 'request' ? '已提出，尚未执行' : esc(r.action)}</p>
   ${r.next ? `<small>${day(0, r.next.ts)} 再次核对 · ${words[r.next.grade]} · S${r.next.level29}。一次记录仅供观察。</small>${btn('lessonReport', '查看随访原答', r.next.uid)}` : r.state === 'done' && r.c ? `<small>${r.due} 起随访</small>${r.due <= day() ? btn('review', '这次独立试试', r.id) : ''}` : ''}</div></div>`,
       )
       .join('') || '<p>暂无调整。只有实际执行后才会安排随访。</p>'
   }</details>`
  }

  // The memo records are intentionally separate from subject mastery.
  const memoryTools30 = [
    ['搭骨架', '先分大块，再给每块取短名。只看标题复原细节。'],
    ['追问为什么', '每一步都问原因，再找原文中的条件验证。'],
    ['故事串联', '每项想成一幅画，用动作连接，再倒着还原。'],
    ['路线挂点', '选熟悉的路线，每站挂一个要点，从中间一站开始回想。'],
    ['关键词桥', '把词形或读音和意思连起来，正反各测一次。'],
    ['首字递减', '理解整句，先留首字，逐轮拿走提示，最后从任意一句开始背。'],
    ['数字变形', '把数字想成可辨认的形状，再写出原数和单位核对。'],
  ]
  methods.push(...memoryTools30)
  function memoryStats30(d) {
    const history = d.history.filter((x) => x.type === 'test' && x.memory && x.grade)
    const passed = (e) => e.grade === 'ok' && !e.help && !e.level29 && e.memory?.clue?.trim()
    return `<details id="skills30"><summary>我会用哪些记忆方法 · ${new Set(history.map((x) => x.method)).size} 种已练</summary>
   <p>只看实际练过的材料。自己编线索、独立提取、隔周回忆和换材料分开核对。</p>
   ${methods
     .map(([name, guide], i) => {
       const used = history.filter((x) => x.method === i),
         success = used.filter(passed)
       if (!used.length && i < 7) return ''
       const c = used.at(-1)
       const keep = success.some((e) =>
         d.history.some(
           (x) =>
             x.id === e.id &&
             x.type === 'review' &&
             x.ts - e.ts >= 7 * 86400000 &&
             x.grade === 'ok' &&
             !x.level29 &&
             !x.help &&
             x.method === e.method,
         ),
       )
       const cross = new Set(success.map((e) => e.id)).size > 1
       const subjects = new Set(success.map((e) => e.subject))
       return `<div class="entry29"><div><b>${name}</b><small>${esc(guide)}</small>
     ${
       c
         ? `<p>${esc(c.title)} · 预测 ${c.memory.predict} 成 / 回想 ${c.actual || '未填'}${c.actual != null && c.actual !== '' ? ' 成' : ''}。${c.actual != null && c.actual !== '' ? (+c.actual === +c.memory.predict ? '和预测一致。' : +c.actual < +c.memory.predict ? '预测偏高，下一次先遮住材料试讲。' : '比预计多想起一些。') : ''}</p>
      <small>自己编线索并独立答对 ${success.length} 次 · ${keep ? '隔周回忆有记录' : '待隔周回忆'} · ${subjects.size > 1 ? '已在不同学科使用' : cross ? '已换材料练习' : '待换材料'}</small>${btn('lessonReport', '核对原答', c.uid)}${btn('recall30', '只做回忆', c.id)}`
         : ''
     }</div></div>`
     })
     .join('')}</details>`
  }
  function memoryDuel30() {
    const run = db().trial30,
      recent = items('duel30:').at(-1)
    const words = [
      ['星星', '皮球', '白纸', '梨树', '闹钟', '雨伞'],
      ['月亮', '书包', '彩笔', '花瓶', '铃铛', '水杯'],
    ]
    if (!run)
      return `<details id="duel30"><summary>记忆小实验 · 直接记还是串成故事</summary><p>试两组各六个词。第一组直接记，第二组自己编故事。看看哪一种更适合今天。</p>${recent ? trialResult30(recent) : ''}${btn('trial30', '开始两轮实验')}</details>`
    return `<section id="duel30"><h2>第 ${run.i + 1} 轮 · ${run.i ? '自己编个故事' : '按平时的方式记'}</h2>
    ${run.hidden ? '' : `<p class="quote29">${words[run.i].join('　')}</p>`}
    <form id="duelForm30" data-f30>${run.hidden ? '<label>合上后想起哪些词？用空格或逗号隔开。<input name="recall" maxlength="140" required></label>' : `<label>预计能想起几个？<input name="prediction" type="number" min="0" max="6" required></label>`}
    <button class="green">${run.hidden ? '核对本轮' : '遮住词语'}</button>${btn('quitTrial30', '结束实验')}</form></section>`
  }
  function trialResult30(r) {
    return `<p>${r.scores.map((x, i) => (i ? '故事串联' : '直接记') + '，预计 ' + x.predict + ' 个，实际 ' + x.hit + ' 个').join('。')}。每个词只算一次。两组材料不同，一次实验只能作参考。</p>`
  }
  function trial30(v) {
    const r = db().trial30
    if (!r) return
    if (!r.hidden) {
      r.hidden = true
      r.predict = +v.prediction
    } else {
      const tokens = new Set(v.recall.split(/[，。\s,、；;]+/))
      const list = r.i
        ? ['月亮', '书包', '彩笔', '花瓶', '铃铛', '水杯']
        : ['星星', '皮球', '白纸', '梨树', '闹钟', '雨伞']
      r.scores.push({ predict: r.predict, hit: list.filter((x) => tokens.has(x)).length })
      if (r.i === 1) {
        patch({ ['duel30:' + Date.now()]: r, trial30: null })
        show(tab)
        $('duel30').open = true
        return
      }
      r.i++
      r.hidden = false
    }
    patch({ trial30: r })
    show(tab)
  }
  function link30(c, d) {
    const related = items('connect30:').filter((r) => r.from === c.id || r.to === c.id)
    const chain = [],
      seen = new Set([c.id])
    let p = predecessor(c, d)
    while (p && !seen.has(p.id)) {
      chain.unshift(p)
      seen.add(p.id)
      p = predecessor(p, d)
    }
    return `<details id="connect30"><summary>前置链与知识联系 · ${related.length} 条笔记</summary>
   <div class="row">${chain.map((x) => btn('inspect', x.title + ' →', x.id)).join('')}<b>${esc(c.title)}</b></div>
   ${related
     .map((r) => {
       const x = d.index.get(r.from === c.id ? r.to : r.from)
       return `<p>${esc(r.type)} · ${x ? btn('inspect', x.title, x.id) : '原材料已移除'}　${esc(r.why)}</p>`
     })
     .join('')}
   <form data-f30 id="connectForm30"><label>想联系的另一题<select name="to" required>${options(
     d.list.filter((x) => x.id !== c.id).map((x) => [x.id, display(x)]),
     '',
   )}</select></label>
   <label>关系<select name="type"><option>方法相似</option><option>容易混淆</option><option>因果关系</option><option>跨学科应用</option></select></label>
   <label>写一个例子，说明哪里能用、哪里不能用<textarea name="why" required maxlength="250"></textarea></label>
   <button>保存联系笔记</button></form><small>联系笔记不改变掌握程度，也不限制新课。</small></details>`
  }
  function weekReport30(d, rows) {
    const eligible = rows.filter((e) => e.grade === 'ok' && !e.help && !e.level29 && e.type !== 'tell')
    const rec = eligible.find((e) => db()['praise30:' + e.uid + ':' + e.seq])
    const focus = eligible.find((e) => !db()['praise30:' + e.uid + ':' + e.seq])
    const paper = sheets30().filter(
      (p) => p.reviewed && (!topic || p.subject === topic) && day(0, p.reviewed) >= day(1 - timeFilter),
    )
    return `<section><h2>家庭复盘</h2>${help30(d)}
   ${rec ? `<p>家长看到了 · ${esc(db()['praise30:' + rec.uid + ':' + rec.seq])}</p>` : ''}
   ${parent() && focus ? `<form id="praise30" data-f30 data-ref="${esc(focus.uid + ':' + focus.seq)}"><label>给孩子一句具体的肯定<input maxlength="160" required name="why" value="${esc('这次做「' + focus.title + '」时，你没有用提示就写出了自己的答案。')}"></label><button>留给孩子看</button></form>` : ''}
   ${paper.length ? `<details><summary>练习核对 · ${paper.length} 份</summary>${paper.map((p) => summary30(p) + results30(p)).join('')}</details>` : ''}</section>`
  }

  function videoNotes30(v, k, id) {
    if (!v.parentElement) return
    const wrapper = document.createElement('div')
    wrapper.className = 'marks30'
    v.parentElement.append(wrapper)
    const draw = () => {
      v.dispatchEvent(new Event('marks36'))
      const marks = items('mark30:')
        .filter((r) => r.k === k && r.id === id)
        .sort((a, b) => a.sec - b.sec)
      wrapper.innerHTML = `<div class="row"><select aria-label="标记类型"><option>关键步骤</option><option>易错处</option><option>例题</option><option>没听懂</option></select> <button type="button">标记这一秒</button> <button type="button">合上视频复测</button></div>
     <div class="row">${marks.map((r) => `<button type="button" data-sec="${r.sec}">${Math.floor(r.sec / 60)}:${String(r.sec % 60).padStart(2, '0')} · ${esc(r.label)}</button> <button type="button" title="移除标记" data-rm="${r.sec}">×</button>`).join('')}</div>`
      const [mark, retest] = wrapper.querySelectorAll('button')
      mark.onclick = () => {
        const sec = Math.floor(v.currentTime)
        const label = wrapper.querySelector('select').value
        guard29.consent(() => {
          if (!guard29.saved() && !guard29.visitor) return
          patch({ ['mark30:' + id + ':' + k + ':' + sec]: { sec, k, id, label } })
          draw()
        })
      }
      retest.onclick = () => {
        v.pause()
        start(id, 'review')
      }
      for (const b of wrapper.querySelectorAll('[data-sec]'))
        b.onclick = () => {
          v.currentTime = +b.dataset.sec
          v.play().catch(() => {})
        }
      for (const b of wrapper.querySelectorAll('[data-rm]'))
        b.onclick = () => {
          patch({ ['mark30:' + id + ':' + k + ':' + b.dataset.rm]: null })
          draw()
        }
    }
    draw()
  }
  function process30(op, id) {
    if (op === 'unitInspect30') {
      focusId = id
      return to('atlas29')
    }
    if (op === 'unit30')
      return guard29.consent(() => {
        const c = build().index.get(id)
        if (!c) return announce('未找到这一章，请重新选择。')
        topic = c.subject
        openPanel30('author')
        $('author30').elements.scope.value = '章节 · ' + c.section
      })
    if (op === 'pastWarm30' || op === 'pastQuiz30') return fromPack30(op === 'pastWarm30' ? 0 : 1, id)
    if (op === 'slides30' && parent()) return packed('slides', id)
    if (op === 'watch30') return playMark30(id)
    if (op === 'back30') return openPanel30('')
    if (op === 'all30') return openPanel30('library')
    if (op === 'pace30') return openPanel30('pace')
    if (op === 'explore30') return openPanel30('explore', id)
    if (op === 'new30') return guard29.consent(() => openPanel30('author'))
    if (op === 'open30') return openPanel30('sheet', id)
    if (op === 'off30') return offline30(db()['paper30:' + id])
    if (op === 'pack30') return fromPack30(+id)
    if (op === 'accept30' || op === 'redo30') return decide30(id, op === 'accept30')
    if (op === 'recall30') {
      const e = attempts()
        .filter((x) => x.id === id && x.memory && x.type === 'test')
        .at(-1)
      if (e) return start(id, 'memory', 1, e.method, false, { ...e.memory, clue: '' })
    }
    if (op === 'trial30' || op === 'quitTrial30')
      return guard29.consent(() => {
        patch({ trial30: op === 'trial30' ? { i: 0, hidden: false, scores: [] } : null })
        show(tab)
        $('duel30')?.scrollIntoView()
      })
  }
  function form30(f) {
    if (!guard29.saved() && !guard29.visitor) return guard29.consent(() => form30(f))
    const v = Object.fromEntries([...new FormData(f)].map(([k, t]) => [k, t.trim()]))
    if (Object.values(v).some((x) => guard29.boundary(x))) return
    if (f.id === 'author30') return make30(v)
    if (f.id === 'budget30') return guard29.saved() ? saveBudget30(f) : announce('临时学习不会修改家庭计划。')
    if (f.id === 'duelForm30') return trial30(v)
    if (f.id === 'pace30') {
      const at = Date.now()
      if (!['5', '10', '15', '20', '30', '45'].includes(v.mins)) return
      patch({ pace30: { ...v, on: day() }, ['paceChange30:' + at]: { ...v, at } })
      panel30 = ''
      topic = v.focus
      issue30('已更新学习建议。学科评估与已排任务保持不变。')
      return
    }
    if (f.id === 'connectForm30') {
      if (!focusId || !v.to || v.to === focusId || !v.why) return announce('请选另一题，写清联系。')
      patch({
        ['connect30:' + focusId + ':' + v.to]: {
          from: focusId,
          to: v.to,
          type: v.type,
          why: guard29.clean(v.why),
          ts: Date.now(),
        },
      })
      issue30('已保存联系笔记。')
      $('connect30').open = true
      return
    }
    if (f.id === 'praise30' && parent() && v.why) {
      patch({ ['praise30:' + f.dataset.ref]: guard29.clean(v.why) })
      issue30('认可已留在家庭复盘。')
      return
    }
    submitSheet30(f, v)
  }
  function workspace30(d) {
    return `<section id="focus30"><div class="row">${btn('back30', '‹ 返回' + pages[tab])}${panel30 === 'sheet' ? btn('all30', '全部练习') : ''}</div>
    ${panel30 === 'pace' ? paceForm30() : panel30 === 'author' ? author30(d) : panel30 === 'explore' ? explore30(d.index.get(sheet30)) : panel30 === 'library' ? '<h2>全部练习</h2>' + btn('new30', '选题组卷') + (sheets30().map(summary30).join('') || '<p>目前没有练习，先选几道题。</p>') : sheetView30(db()['paper30:' + sheet30])}</section>`
  }

  function marksFor30(c) {
    const marks = Object.entries(db())
      .filter(([k, m]) => k.startsWith('mark30:') && m?.id === c.id)
      .sort((a, b) => a[1].sec - b[1].sec)
    if (!marks.length) return ''
    return `<section><h3>本题视频回看</h3><div class="row">${marks.map(([key, m]) => btn('watch30', m.label + ' · 视频 ' + (c.video.indexOf(m.k) + 1) + ' · ' + Math.floor(m.sec / 60) + ':' + String(m.sec % 60).padStart(2, '0'), key)).join('')}</div></section>`
  }
  function playMark30(key) {
    const m = db()[key],
      c = build().index.get(m?.id)
    if (!c?.video.includes(m.k)) return announce('找不到这段本机视频，标记已保留。')
    patch({ last: { id: m.id, clip: m.k, sec: m.sec, panel: 'video', label: '视频回看' } })
    openResource(c, 'video')
    const v = $('fMovie')?.querySelector('video')
    if (v && m.sec <= 2) v.addEventListener('loadedmetadata', () => (v.currentTime = m.sec), { once: true })
  }

  function units30(list) {
    const map = new Map()
    for (const c of list) {
      const id = c.subject + ' · ' + c.section
      if (!map.has(id)) map.set(id, [])
      map.get(id).push(c)
    }
    return `<details id="units30"><summary>按章节复盘 · ${map.size} 组</summary>
    <p>按本机题目归类，只统计有材料的部分。展开后可以单独练一个点，也可以做本章小测。</p>
    ${Array.from(map, ([name, group]) => {
      const count = group.filter((c) => c.verified).length,
        review = group.filter((c) => c.need),
        weak = group.filter((c) => c.cause)
      const pick = review[0] || weak[0] || group.find((c) => !c.verified) || group[0]
      return `<details class="chapter30"><summary>${esc(name)} · 独立验证 ${count} / ${group.length}</summary>
        <p>待复习 ${review.length} · 隔周保持 ${group.filter((c) => c.stable).length} · 换题验证 ${group.filter((c) => c.transferred).length}</p>
        <div class="row">${btn('unitInspect30', '先看「' + pick.title + '」', pick.id)}${btn('unit30', '本章小测', pick.id)}</div>
        <ol>${group.map((c) => `<li>${btn('unitInspect30', c.title, c.id)} ${showStat(c)}</li>`).join('')}</ol></details>`
    }).join('')}</details>`
  }
  function archives30() {
    const rows = Object.entries(db())
      .filter(([k, b]) => k.startsWith('pack:') && b?.papers?.length === 2 && (!topic || topic === b.subject))
      .reverse()
    return `<details id="past30"><summary>历次备课 · ${rows.length} 份</summary>
     ${
       rows
         .map(
           ([
             k,
             b,
           ]) => `<div class="entry29"><div>${esc(b.date)} · ${esc(b.subject)}<small>${esc(b.rows.at(-1)?.[4])}</small></div>
     <div class="row">${btn('pastWarm30', '保温卷', k.slice(5))}${btn('pastQuiz30', '应用卷', k.slice(5))}${parent() ? btn('slides30', '课件', k.slice(5)) + btn('lessonReport', '报告', k.slice(5)) : ''}</div></div>`,
         )
         .join('') || '<p>整课有作答且资料齐全时，收尾材料会放在这里。</p>'
     }</details>`
  }
  function changeApproach30(c) {
    const h = c.events.filter((x) => x.grade).slice(-4)
    if (!h.length) return ''
    const support = h.filter((x) => x.help || x.level29 > 0)
    const reason = h.filter((x) => x.cause && x.cause !== '待确认')
    if (support.length < 2 && !reason.length) return ''
    const last = reason.at(-1),
      count = last && reason.filter((x) => x.cause === last.cause).length
    return `<p>最近 ${h.length} 次核对用提示 ${support.length} 次。${support.length >= 2 ? '下一次先把题目缩成一步，请孩子自己说出第一步，再决定要不要提示。' : ''}</p>
   ${last ? `<p>其中 ${count} 次标记「${esc(last.cause)}」。可以这样验证　${esc(causes[last.cause]?.[1])}</p>` : ''}`
  }

  // Calendar weeks use local dates. Keep a topic's latest result separate from historical mastery.
  const pass31 = (e) => e.grade === 'ok' && !e.help && !e.level29
  const inSubject31 = (x) => !topic || x.subject === topic
  const monday31 = (delta = 0) => day(delta * 7 - ((new Date().getDay() + 6) % 7))
  function weekData31(history, first, sub = '') {
    const end = day(6, first + 'T12:00:00'),
      earlier = new Set(),
      byId = new Map(),
      days = Array(7).fill(0)
    for (const e of history) {
      if (
        !e.grade ||
        (sub && e.subject !== sub) ||
        !['test', 'review', 'transfer'].includes(e.type) ||
        e.ts > Date.now()
      )
        continue
      const date = day(0, e.ts)
      if (date < first) {
        earlier.add(e.id)
        continue
      }
      if (date > end) continue
      days[gap(first, date)]++
      if (!byId.has(e.id)) byId.set(e.id, [])
      byId.get(e.id).push(e)
    }
    const groups = ['还要练', '从需要帮助到独立完成', '首次检测就独立完成', '继续独立完成']
    const rows = Array.from(byId, ([id, seq]) => {
      const last = seq.at(-1)
      // A successful recall cannot close a failed transfer, or the reverse.
      const latest = new Map(seq.map((x) => [x.type === 'transfer' ? 'variant' : 'base', x]))
      const need = [...latest.values()].filter((x) => !pass31(x)).sort((a, b) => b.ts - a.ts)[0]
      const group = need ? 0 : seq.some((x) => !pass31(x)) ? 1 : earlier.has(id) ? 3 : 2
      return { id, seq, group, subject: last.subject, title: last.title, focus: need || last }
    }).sort((a, b) => a.group - b.group || b.focus.ts - a.focus.ts)
    return { first, end, days, rows, groups }
  }
  function week31(d) {
    const offset = Math.min(0, Math.max(-520, Number(sheet30) || 0))
    const { first, end, days, rows, groups } = weekData31(d.history, monday31(offset), topic)
    const chosen = new Map()
    for (const r of rows) if (!chosen.has(r.subject)) chosen.set(r.subject, r)
    const max = Math.max(1, ...days),
      total = days.reduce((a, b) => a + b, 0)
    const chart = days
      .map((n, i) => {
        const date = day(i, first + 'T12:00:00')
        return `<div><b>${date > day() ? '–' : n}</b><div class="track31"><i style="height:${Math.round((100 * n) / max)}%"></i></div><small>周${'一二三四五六日'[i]}</small></div>`
      })
      .join('')
    const trace = (
      r,
    ) => `<details class="trail29"><summary>${esc(r.subject + ' · ' + r.title)}　${r.seq.length} 次</summary>
     ${r.seq
       .map(
         (
           e,
         ) => `<div class="entry29"><div>${esc(day(0, e.ts))} · ${esc(names[e.type])} · ${esc(words[e.grade])} · S${Number(e.level29) || 0}
     <small>${e.mode === 'student' ? (db()['checked:' + e.uid + ':' + e.seq] ? '家长已复核' : '学生自评') : '家长核对'}</small></div>${btn('lessonReport', '核对本课原答', e.uid)}</div>`,
       )
       .join('')}</details>`
    return `<div class="row">${offset > -520 ? btn('week31', '‹ 上周', offset - 1) : ''}${offset < 0 ? btn('week31', '下一周 ›', offset + 1) + btn('week31', '回到本周', 0) : ''}${subjectSelect(topic)}${btn('weekFile31', '下载周报')}</div>
   <div id="weekBody31"><h2>自然周复盘</h2><small>${first} 至 ${end} · ${esc(topic || '全部学科')}</small>
   <p id="weekCount31">${days.filter(Boolean).length} 天有作答，涉及 ${rows.length} 项，共 ${total} 次检测、复测和变式。</p>
   <div class="bars31">${chart}</div>
   <small>周一至周日按天去重。同一材料只列一次，按周末或截至今天的结果归类。只看讲解和口头复述不计次数。含学生自评，不代表已掌握。</small>
   ${
     rows.length
       ? `<h3>下一步</h3>${[...chosen.values()]
           .slice(0, 3)
           .map((r) => {
             const variant = r.focus.type === 'transfer' && !r.group
             return `<div class="entry29"><div><b>${esc(r.subject + ' · ' + r.title)}</b>
      <small>${r.group === 0 ? esc(causes[r.focus.cause]?.[1] || '合上答案，先试一次独立作答。') : '隔一段时间，换个问法再回忆。'}</small></div>
      ${d.index.has(r.id) ? btn(variant ? 'transfer' : 'review', variant ? '做一道变式' : '独立复测', r.id) : ''}</div>`
           })
           .join('')}<h3>分科看进展</h3>
   ${[...chosen.keys()]
     .map((sub) => {
       const set = rows.filter((x) => x.subject === sub)
       return `<p>${esc(sub)}　${set.length} 项 · 还要练 ${set.filter((x) => !x.group).length} 项 · 转为独立完成 ${set.filter((x) => x.group === 1).length} 项</p>`
     })
     .join('')}
   ${groups
     .map((label, i) => {
       const set = rows.filter((r) => r.group === i)
       return set.length ? `<h3 data-week31="${i}">${label} · ${set.length}</h3>${set.map(trace).join('')}` : ''
     })
     .join('')}`
       : '<p>这一周还没有分步检测结果。可以切换周次，或到今日学习试一次独立检测。</p>' +
         btn('route', '今日学习', 'study')
   }
   ${weekExtras31(d, first, end)}</div>`
  }

  function weekExtras31(d, first, end) {
    const within = (date) => date >= first && date <= end && date <= day()
    const visits = (guard29.visitor ? [] : log23.rows()).filter((x) => inSubject31(x) && within(x.date))
    const trials = batches31()
      .filter(inSubject31)
      .flatMap((r) => [r.first, r.later].map((t, i) => ({ r, t, i })))
      .filter(({ t }) => t && within(day(0, t.ts)))
    const checked = cases31()
      .filter(inSubject31)
      .flatMap((r) => r.past.map((x) => ({ r, x })))
      .filter(({ x }) => within(day(0, x.checked)))
    if (!visits.length && !trials.length && !checked.length) return ''
    return `<h3>这一周的其他记录</h3><small>以下单列，不加进上面的检测次数和独立完成项。</small>
   ${
     visits.length
       ? `<details class="trail29"><summary>讲题足迹 · ${visits.length} 条</summary>${visits
           .map((v) => {
             const k = v.book ? v.book + '_' + v.n : v.k,
               c = d.index.get(k)
             return `<div class="entry29"><div>${esc(v.date.slice(5) + ' · ' + v.subject + ' · ' + (v.name || v.ref || '原题'))}
      <small>${esc(v.ref || '')} · ${esc(words[v.kind] || '有记录')}</small></div>
      ${c ? btn('inspect', '查看原题与记录', k) : ''}${c && ['hint', 'retry', 'mistake'].includes(v.kind) ? caseAction31('visit:' + v.date + ':' + k) : ''}</div>`
           })
           .join('')}</details>`
       : ''
   }
   ${trials.length ? `<details class="trail29"><summary>逐条回忆 · ${trials.length} 次</summary>${trials.map(({ r, t, i }) => `<p>${esc(day(0, t.ts) + ' · ' + r.title)} · ${i ? '回测' : '当场'}独立还原 ${t.score} / ${r.lines.length} 条</p>`).join('')}</details>` : ''}
   ${checked.length ? `<details class="trail29"><summary>错因复评 · ${checked.length} 次</summary>${checked.map(({ r, x }) => `<p>${esc(day(0, x.checked) + ' · ' + r.title)} · ${guides31[x.which][0]} · ${esc(x.status)}</p>`).join('')}</details>` : ''}`
  }

  // A diagnosis is a hypothesis. Keep the original response and each later decision separate.
  const guides31 = [
    ['读题和条件', '请孩子指一指题目到底要找什么，把限制条件单独圈出来。', '换个位置写限制条件，看看还能不能找全。'],
    ['概念边界', '让孩子分别举一个符合和不符合定义的例子。', '给一个相近的例子，问哪条条件决定了它是否符合定义。'],
    ['读图和符号', '先说图例、横纵轴或符号代表什么，再指明信息来自哪里。', '换一张图或一个符号，先读信息再解释。'],
    ['数量和关系', '用箭头把已知、未知连起来，暂时不写公式。', '保留关系，换一个生活场景，让孩子说出第一步。'],
    ['依据是否适用', '在材料中找一句能支持结论的话，或列出公式的适用条件。', '拿掉一个条件，原结论还能成立吗？'],
    [
      '推理是否连贯',
      '遮住中间一步，让孩子补上从前提到结论的理由。',
      '换一个条件，写清每一步的依据，看看有没有漏掉的情况。',
    ],
    ['计算和整理', '先估一下范围，再从发生变化的那一行查符号和运算。', '换一组数独立做，用另一种算法核对结果。'],
    ['表达和格式', '把答案读给没看过题目的人听，补全对象、单位和结论。', '换一道题，按要求写全依据和结论。'],
    ['自查和迁移', '把两道题并排，只说哪些变了、哪些没变。', '换个情境，先判断老方法是否适用，再独立做。'],
  ]
  const guess31 = (reason) =>
    ({
      审题偏差: 0,
      条件漏读: 0,
      概念混淆: 1,
      思路断点: 3,
      步骤跳漏: 5,
      符号记错: 6,
      运算失误: 6,
      表达缺口: 7,
      单位量纲: 7,
      迁移失败: 8,
    })[reason] ?? ''
  function origin31(key, d) {
    if (key.startsWith('visit:')) {
      const id = key.slice(17),
        c = d.index.get(id)
      const v = c?.visits.find((x) => x.date === key.slice(6, 16))
      if (!v || !['hint', 'retry', 'mistake'].includes(v.kind)) return
      const base = pair(c, 'test')
      return {
        subject: c.subject,
        title: c.title,
        q: c.stem || base?.q || c.title,
        answer: '这条讲题记录未保留原答',
        cause: words[v.kind],
        other: pair(c, 'transfer') || base,
      }
    }
    if (key.startsWith('sheet:')) {
      const [uid, i] = key.slice(6).split('|'),
        p = db()['paper30:' + uid],
        r = p?.rows[+i]
      if (!p?.reviewed || r?.mark !== 'again') return
      return {
        subject: p.subject,
        title: p.name.replace(p.subject + ' · ', '') + ' · 第 ' + (+i + 1) + ' 题',
        q: r.q,
        answer: p.answers[+i],
        cause: r.reason,
        other: r.other,
      }
    }
    const e = db()['ev:' + key]
    if (!e?.grade || pass31(e)) return
    const c = d.index.get(e.id)
    return { ...e, other: c && [pair(c, 'transfer'), pair(c, 'test')].find((t) => t && t.q.trim() !== e.q.trim()) }
  }
  function clinicNew31(key, d) {
    const src = origin31(key, d),
      draft = db()['clinicDraft31:' + key] || {}
    if (!parent() || !src) return '<p>请由家长从需要复练的原答重新进入。</p>'
    const id = draft.which ?? guess31(src.cause),
      other = src.other
    return `<h2>换个办法，再验证一次</h2><b>${esc(src.subject + ' · ' + src.title)}</b>
    <p>原题　${esc(src.q)}\n当时的作答　${esc(src.answer || '空白')} \n当时的观察　${esc(src.cause || '待确认')}</p>
    <form id="clinicNew31" data-f31 data-draft31="${esc('clinicDraft31:' + key)}">
    <label>先选一种可能的原因<select name="which" data-guide31 required>${options([['', '请按原答判断'], ...guides31.map(([t], i) => [String(i), t])], String(id))}</select></label>
    <div id="guide31">${guide31(id)}</div>
    <label>用来复评的新问题<textarea name="q" required maxlength="1200" rows="3" placeholder="换个问法，保留要验证的那一步">${esc(draft.q ?? other?.q)}</textarea></label>
    <label>家长核对要点<textarea name="a" required maxlength="1500" rows="2">${esc(draft.a ?? other?.a)}</textarea></label>
    <label>约在<select name="days">${options(
      [
        ['1', '明天'],
        ['3', '3 天后'],
        ['7', '7 天后'],
      ],
      draft.days ?? '1',
    )}</select></label>
    <small>新问题和要点可以改。保存后还需确认实际试过了上面的办法，孩子才会收到复评。</small>
    <button class="green">保存计划</button></form>`
  }
  function guide31(i) {
    const g = guides31[i]
    return g ? `<p class="quote29">这次可以这样问　${g[1]}\n下次怎么验证　${g[2]}</p>` : ''
  }
  const cases31 = () => items('case31:').sort((a, b) => b.created - a.created)
  function caseAction31(key) {
    const r = db()['case31:' + key]
    return r ? btn('case31', caseLabel31(r), key) : parent() ? btn('plan31', '安排错因复评', key) : ''
  }
  const caseLabel31 = (r) =>
    r.paused
      ? '已暂停'
      : r.closed
        ? '复评记录'
        : !r.tried
          ? '待尝试'
          : r.answer
            ? '待家长核对'
            : r.due <= day()
              ? '现在复评'
              : r.due.slice(5) + ' 复评'
  function caseList31() {
    const list = cases31().filter(inSubject31)
    if (!list.length) return ''
    return `<details class="trail29" id="caseList31"><summary>错因复评 · 待跟进 ${list.filter((x) => !x.closed && !x.paused).length} 项</summary>
   ${list.map((x) => `<div class="entry29"><div>${esc(x.subject + ' · ' + x.title)}<small>${esc(x.due)} · ${esc(guides31[x.which][0])}</small></div>${caseAction31(x.key)}</div>`).join('')}</details>`
  }
  function clinic31(key) {
    const r = db()['case31:' + key]
    if (!r) return '<p>在学情报告里重新选择要复评的题目。</p>'
    const prev = r.past
      .map(
        (t) =>
          `<p>${esc(day(0, t.at))} · ${guides31[t.which][0]} · ${esc(t.status)}\n${esc(t.q)}\n原答　${esc(t.answer)}${t.help ? '（用了提示）' : ''}</p>`,
      )
      .join('')
    const review = `<h2>错因复评</h2><small>${esc(r.subject + ' · ' + r.title)}</small> ${parent() && !r.closed ? btn('pauseCase31', r.paused ? '恢复复评' : '暂停复评', key) : ''}`
    if (r.paused) return review + '<p>已暂停提醒，原有记录保留。家长可以从学情报告恢复复评。</p>' + prev
    if (r.closed)
      return review + `<p>孩子这次独立完成了复评题。原来的判断留作参考，学科掌握另按独立检测记录判断。</p>${prev}`
    if (!r.tried)
      return (
        review +
        (parent()
          ? guide31(r.which) +
            `<p>计划已保存。和孩子试过这个办法后再确认，复评从确认当天开始算。</p>${btn('tried31', '已经一起试过', key, true)}`
          : '<p>先和家长试一次新的方法。</p>') +
        prev
      )
    if (day() < r.due) return review + `<p>已试过新方法，约在 ${r.due} 再独立做一次。</p>` + prev
    const prompt = review + `<p class="quote29">${esc(r.q)}</p>${guard29.disclaimer(r.q)}`
    if (!r.answer)
      return (
        prompt +
        `<form id="try31" data-f31 data-draft31="${esc('tryDraft31:' + key)}"><label>先写自己的思路和答案<textarea name="answer" maxlength="1500" required>${esc(db()['tryDraft31:' + key]?.answer)}</textarea></label><label><input type="checkbox" name="help" ${db()['tryDraft31:' + key]?.help ? 'checked' : ''}> 这次用过提示</label><button class="green">交给家长核对</button></form>`
      )
    const draft = db()['reviseDraft31:' + key] || {},
      choice = Number(draft.which ?? r.which)
    const told = prompt + `<p>这次的作答　${esc(r.answer)}${r.help ? '（用了提示）' : ''}</p>`
    if (!parent()) return told + '<p>已提交，等家长一起核对。</p>'
    return (
      told +
      `<p>核对要点　${esc(r.a)}\n上次试过　${esc(guides31[r.which][1])}</p>
    ${r.help ? '<p>这次用了提示，换题后再独立试一次。</p>' : btn('resolved31', '已核对，独立做对', key, true)}
    <details class="trail29" ${r.help ? 'open' : ''}><summary>还要练，调整判断和下一次问题</summary>
    <form id="revise31" data-f31 data-draft31="${esc('reviseDraft31:' + key)}"><label>这次更可能卡在哪里<select name="which" data-guide31>${options(
      guides31.map(([t], i) => [i, t]),
      choice,
    )}</select></label><div id="guide31">${guide31(choice)}</div><label>换一道题<textarea required name="q" maxlength="1200">${esc(draft.q)}</textarea></label><label>核对要点<textarea required name="a" maxlength="1500">${esc(draft.a)}</textarea></label>
    <button class="green">保留这次作答，重新安排</button></form></details>${prev}`
    )
  }
  function clinicSave31(op, key, v = {}) {
    const k = 'case31:' + key,
      old = db()[k],
      now = Date.now()
    if (op !== 'try31' && !parent()) return
    const clean = (t) => guard29.clean(t).trim()
    if (op === 'clinicNew31' || op === 'revise31') {
      const src = origin31(key, build())
      if (op === 'clinicNew31' ? !src || old : !old?.answer || old.closed || old.paused) return
      if (!guides31[v.which] || !clean(v.q) || !clean(v.a) || [old?.q, src?.q].some((x) => x?.trim() === clean(v.q)))
        return announce('请填写不同于原题的新问题，并补上核对要点。')
      const r = old || {
        key,
        subject: src.subject,
        title: clean(src.title),
        created: now,
        days: +v.days,
        past: [],
      }
      if (old) r.past.push(caseResult31(r, '调整后再试'))
      patch({
        [k]: { ...r, q: clean(v.q), a: clean(v.a), which: +v.which, answer: '', tried: 0, help: false, due: '' },
        ['clinicDraft31:' + key]: null,
        ['reviseDraft31:' + key]: null,
      })
    } else {
      if (!old || old.closed) return
      if (op === 'pauseCase31') {
        patch({ [k]: { ...old, paused: !old.paused } })
        return openPanel30('case31', key)
      }
      if (old.paused) return
      if (op === 'tried31' && !old.tried) patch({ [k]: { ...old, tried: now, due: day(old.days) } })
      if (op === 'try31' && old.tried && old.due <= day() && !old.answer) {
        if (!clean(v.answer)) return announce('先把想法写下来，再交给家长。')
        patch({ [k]: { ...old, answer: clean(v.answer), at: now, help: !!v.help }, ['tryDraft31:' + key]: null })
      }
      if (op === 'resolved31' && old.answer && !old.help)
        patch({
          [k]: { ...old, closed: now, past: [...old.past, caseResult31(old, '独立完成')] },
          ['reviseDraft31:' + key]: null,
        })
    }
    openPanel30('case31', key)
  }
  function caseResult31(r, status) {
    return {
      status,
      which: r.which,
      q: r.q,
      a: r.a,
      answer: r.answer,
      help: r.help,
      at: r.at,
      tried: r.tried,
      checked: Date.now(),
    }
  }

  // Literal recall is judged against the submitted material. No marks or mastery events.
  const batches31 = () => items('recall31:').sort((a, b) => b.ts - a.ts)
  const words31 = (s) =>
    s
      .split(/\r?\n/)
      .map((t) => t.trim())
      .filter(Boolean)
  const norm31 = (t) =>
    t
      .normalize('NFKC')
      .replace(/[\s，。、；：？！“”‘’,;:?!]/gu, '')
      .replace(/\.$/, '')
  const draftKey31 = (r) => 'recallDraft31:' + r.id
  const phase31 = (r) =>
    r.later ? '查看两次结果' : !r.first ? '继续当场回忆' : r.due <= day() ? '开始回测' : r.due.slice(5) + ' 回测'
  function recallHome31() {
    const records = batches31().filter(inSubject31)
    return `<section id="recallHome31"><div class="row"><h2>隔天还记得多少</h2>${btn('create31', '新建回忆练习', '', true)}${btn('deck33', '补练卡盒 · 到期 ' + dueCards33().length)}</div>
    <p>用课文、单词或一组短语，自己编线索。先猜今天和过几天能记住几条，再合上材料试两次。</p>
    ${
      records.length
        ? `<details class="trail29"><summary>按方法看两次回忆记录</summary>${methodView31(records)}</details>
     ${records.slice(0, 3).map(recRow31).join('')}${records.length > 3 ? `<details><summary>更早的练习</summary>${records.slice(3).map(recRow31).join('')}</details>` : ''}`
        : ''
    }</section>`
  }
  const recRow31 = (r) =>
    `<div class="entry29"><div>${esc(r.subject + ' · ' + r.title)}<small>${esc(methods[r.method][0])} · ${day(0, r.ts)} · ${r.lines.length} 条</small></div>${btn('recall31', phase31(r), r.id)}</div>`
  function methodView31(records) {
    return [...new Set(records.map((r) => r.method))]
      .map((i) => {
        const done = records.filter((x) => x.method === i && x.later).sort((x, y) => y.later.ts - x.later.ts)
        const ok = (r) => !r.aided && r.first.score === r.lines.length && r.later.score === r.lines.length
        const eligible = done.filter((x) => ok(x) && x.later.ts - x.first.ts >= 86400000)
        const fingerprint = (r) => [...new Set(r.lines.map(norm31))].sort().join('\n')
        const count = new Set(eligible.map(fingerprint)).size
        const issue = done.length >= 2 && done.slice(0, 2).every((x) => x.later.score < x.lines.length)
        const cross = eligible.filter((x) => x.reason && x.later.ts - x.first.ts >= 259200000)
        const transfer = cross.some((x) =>
          cross.some((y) => y.subject !== x.subject && fingerprint(x) !== fingerprint(y)),
        )
        const note = issue
          ? '最近两次回测都有卡点。先缩短材料，看看是顺序、选法还是线索出了问题。'
          : transfer
            ? '在不同学科的两份材料中自选了方法，至少隔 3 天仍能独立还原。'
            : count >= 2
              ? '已有两份不同材料的隔日独立还原记录。试着自己选一份别科材料。'
              : '先积累两份不同材料的记录。自己编线索，两次均无提示还原，至少间隔 24 小时。'
        return `<div class="trail29"><b>${esc(methods[i][0])}</b><p>已回测 ${done.length} 次 · 满足独练条件 ${count} 份</p>
     <small>${note}</small>${done.map((x) => btn('recall31', x.title + ' · ' + x.later.score + '/' + x.lines.length, x.id)).join('')}</div>`
      })
      .join('')
  }
  function setup31(d) {
    const draft = db().setup31 || {},
      list = d.list.filter((c) => c.poem != null || c.custom)
    const pre = list.find((x) => x.id === sheet30)
    const fill = pre && !draft.title
    const subject = draft.subject || (fill && pre.subject) || topic || '语文'
    const lines = fill ? takeLines31(pre) : draft.lines || ''
    return `<h2>新建回忆练习</h2>
   <form data-f31 id="setup31" data-draft31="setup31">
    <label>材料来源<select data-pick31 name="source">${options([['', '自己填写'], ...list.map((x) => [x.id, display(x)])], draft.source || (fill ? pre.id : ''))}</select></label>
    <div class="row"><label>学科<select name="subject">${options(
      subjects.map((x) => [x, x]),
      subject,
    )}</select></label>
    <label>标题<input required name="title" maxlength="64" value="${esc(fill ? pre.title : draft.title)}" placeholder="例如，观沧海前四句"></label></div>
    <label>要记住的原文<textarea name="lines" required rows="5" maxlength="1500" placeholder="每行一条，建议先试 3 条">${esc(lines)}</textarea></label>
    <small>适合逐字核对。每行一条，共 2 至 10 条，每条不超过 120 字。忽略空格和常用句末标点，英文区分大小写。需要理解和转述的材料请用常规训练。</small>
    <label>记忆方式<select name="order">${options(
      [
        ['fixed', '顺序要准确，如背诗'],
        ['set', '顺序不限，如一组单词'],
      ],
      draft.order || 'fixed',
    )}</select></label>
    <label>我选的方法<select name="method" required>${options([['', '先想一想自己会怎么记'], ...methods.map(([x], i) => [String(i), x])], draft.method ?? '')}</select></label>
    <label>为什么选它（选填）<input maxlength="140" name="reason" value="${esc(draft.reason)}" placeholder="这段材料有什么特点？"></label>
    <label>自己编的线索<input name="clue" required maxlength="140" value="${esc(draft.clue)}" placeholder="只写能帮自己想起来的关键词"></label>
    <label><input type="checkbox" name="aided" ${draft.aided ? 'checked' : ''}> 编线索时有人示范或帮忙</label>
    <div class="row"><label>现在预计记住几条<input name="guess" required type="number" min="0" max="10" value="${esc(draft.guess)}"></label>
    <label>多久后回测<select name="delay">${options(
      [
        ['1', '明天'],
        ['3', '3 天后'],
        ['7', '7 天后'],
      ],
      draft.delay || '1',
    )}</select></label>
    <label>到时预计记住几条<input name="future" type="number" required min="0" max="10" value="${esc(draft.future)}"></label></div>
    <p>${guard29.saved() ? '合上后可从记忆训练继续，到期也会出现在今日学习。' : '临时模式刷新即清除。要隔日回测，请先由家长在「记录与隐私」选择本机留档。'}</p>
    <button class="green">合上材料，开始回忆</button>
   </form>`
  }
  function takeLines31(c) {
    const x = c.poem != null ? c.steps : String(c.stem || '').split(/\n|(?<=[。！？；])/u)
    return x
      .map((t) => guard29.clean(t).trim())
      .filter(Boolean)
      .join('\n')
  }
  function source31(el) {
    const c = build().index.get(el.value),
      f = el.form.elements
    if (f.lines.value.trim() && !confirm('换材料会替换当前原文和线索，继续吗？')) {
      el.value = db().setup31?.source || ''
      return
    }
    if (c) f.subject.value = c.subject
    f.title.value = c?.title || ''
    f.lines.value = c ? takeLines31(c) : ''
    for (const k of ['reason', 'method', 'clue', 'guess', 'future']) f[k].value = ''
    f.aided.checked = false
    draft31(el.form)
  }
  function startRecall31(v) {
    const lines = words31(v.lines),
      n = lines.length
    if (!v.title || n < 2 || n > 10 || lines.some((x) => x.length > 120 || !norm31(x)))
      return announce('请写好标题，每行一个短句，保留 2 至 10 条，每条最多 120 字。')
    if (v.order === 'set' && new Set(lines.map(norm31)).size < n)
      return announce('顺序不限的材料中有重复项，请合并后再试。')
    if ([v.guess, v.future].some((x) => !x || !Number.isInteger(+x) || +x > n || +x < 0))
      return announce('材料共 ' + n + ' 条，请把两次预测都填在 0 到 ' + n + ' 之间。')
    if (!v.clue || !norm31(v.clue) || v.method === '' || !methods[v.method])
      return announce('请选一种方法，写下自己编的线索。')
    const id = crypto.randomUUID(),
      ts = Date.now()
    const r = {
      id,
      ts,
      lines,
      title: v.title,
      subject: v.subject,
      method: +v.method,
      clue: v.clue,
      aided: !!v.aided,
      reason: v.reason,
      order: v.order,
      guess: +v.guess,
      future: +v.future,
      delay: +v.delay,
    }
    patch({ ['recall31:' + id]: r, setup31: null })
    topic = r.subject
    openPanel30('recall31', id)
  }
  function score31(r, answers, hints) {
    const a = answers.map(norm31),
      found = new Set(),
      marks = r.lines.map((line, i) => {
        const match =
          r.order === 'fixed'
            ? a[i] === norm31(line)
              ? i
              : -1
            : a.findIndex((x, j) => x === norm31(line) && !found.has(j))
        if (match >= 0) found.add(match)
        return match < 0 ? '漏写或有差异' : hints.includes(i) ? '提示后还原' : '独立还原'
      })
    return { ts: Date.now(), answers, marks, hints, score: marks.filter((x) => x === '独立还原').length }
  }
  function recallView31(r) {
    if (!r) return '<p>这次练习没有保留。可以回到记忆训练重新开始。</p>'
    const draft = db()[draftKey31(r)] || {},
      hints = draft.hints || []
    const heading = `<h2>${esc(r.title)}</h2><small>${esc(r.subject)} · ${r.order === 'fixed' ? '按原顺序' : '任意顺序'} · ${r.lines.length} 条</small>`
    if (!r.first || (!r.later && day() >= r.due)) {
      return (
        heading +
        `<h3>${r.first ? '到期回测' : '当场回忆'}</h3><p>不看原文，写出能想起的内容。想不起来可留空。看过首字的那条会单独标明。</p>
      <form data-f31 id="attempt31" data-draft31="${esc(draftKey31(r))}">${r.lines
        .map(
          (
            line,
            i,
          ) => `<div class="row"><label class="grow31">第 ${i + 1} 条<input name="a${i}" autocomplete="off" maxlength="160" value="${esc(draft['a' + i])}"></label>
       ${hints.includes(i) ? '<span class="level29">首字　' + esc(Array.from(line)[0]) + '</span>' : btn('hint31', '看首字', i)}</div>`,
        )
        .join('')}
       <button class="green">提交并逐条核对</button></form>`
      )
    }
    const result = (t, n, pred) => {
      const diff = t.score - pred
      return `<h3>${n} · ${day(0, t.ts)}</h3><p>预计 ${pred} 条 · 实际独立还原 ${t.score} 条 · ${diff === 0 ? '和预测一致' : (diff > 0 ? '比预计多 ' : '比预计少 ') + Math.abs(diff) + ' 条'}</p>
     <details class="trail29"><summary>查看当时写下的内容</summary><p>${esc(t.answers.map((s, i) => i + 1 + '. ' + (s || '未写')).join('\n'))}</p></details>`
    }
    return (
      heading +
      result(r.first, '当场回忆', r.guess) +
      (r.later
        ? result(r.later, '到期回测', r.future)
        : `<p class="quote29">${r.due} 再试。到时先回忆，再和这次对照。${guard29.saved() ? '' : '临时学习关闭页面后不保留。'}</p>`) +
      `<h3>对照原文</h3>${r.lines.map((x, i) => `<div class="entry29"><div>${esc(x)}<small>当场 · ${r.first.marks[i]}${r.later ? '　回测 · ' + r.later.marks[i] : ''}</small></div>${rowCard33(r, i)}</div>`).join('')}
   <p>${esc(methods[r.method][0])} · ${esc(r.clue)}${r.aided ? '（编线索时有帮助）' : ''}</p>
   <small>逐字核对只用于练习记忆，不计入学科掌握或证据星。</small>
   ${r.later ? btn('retryRecall31', '换线索再练一次', r.id) : ''}`
    )
  }
  function recallSubmit31(v) {
    const k = 'recall31:' + sheet30,
      r = db()[k]
    if (!r || r.later || (r.first && day() < r.due)) return
    const a = r.lines.map((_, i) => v['a' + i] || '')
    if (a.every((x) => !x) && !confirm('这次一条也没想起来？确认后按 0 条记录。')) return
    const draft = draftKey31(r),
      result = score31(r, a, db()[draft]?.hints || [])
    patch({ [k]: r.first ? { ...r, later: result } : { ...r, first: result, due: day(r.delay) }, [draft]: null })
    openPanel30('recall31', r.id)
  }

  function followups31() {
    const todo = batches31().filter((x) => inSubject31(x) && x.first && !x.later && x.due <= day())
    const due = cases31().filter(
      (x) => inSubject31(x) && !x.paused && !x.closed && (x.answer || !x.tried ? parent() : x.due <= day()),
    )
    if (!todo.length && !due.length) return ''
    const row = (x) =>
      x.key ? `<div class="entry29"><span>错因复评 · ${esc(x.title)}</span>${caseAction31(x.key)}</div>` : recRow31(x)
    const all = [...todo, ...due].sort((x, y) => x.due.localeCompare(y.due))
    return `<section id="followups31"><h2>今天要回看 · ${all.length} 项</h2>${row(all[0])}${all.length > 1 ? '<details><summary>其余 ' + (all.length - 1) + ' 项</summary>' + all.map(row).join('') + '</details>' : ''}</section>`
  }
  function inputs31(f) {
    const raw = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]))
    for (const t of Object.values(raw)) {
      if (guard29.blocked || guard29.boundary(t)) return
      if (guard29.clean(t) !== t) {
        announce('请先隐去姓名、学校、分数等个人信息，再继续。')
        return
      }
    }
    return raw
  }
  function draft31(f) {
    const key = f.dataset.draft31
    if (!key || !f.isConnected || (!guard29.saved() && !guard29.visitor)) return
    const v = inputs31(f)
    if (!v) return
    if (f.id === 'attempt31') v.hints = db()[key]?.hints || []
    patch({ [key]: v })
  }
  function submit31(f) {
    if (!f.isConnected) return
    if (!guard29.saved() && !guard29.visitor) return guard29.consent(() => submit31(f))
    const v = inputs31(f)
    if (!v) return
    if (f.id === 'setup31') return startRecall31(v)
    if (f.id === 'attempt31') return recallSubmit31(v)
    if (['clinicNew31', 'try31', 'revise31'].includes(f.id)) return clinicSave31(f.id, sheet30, v)
  }
  function action31(op, id) {
    if (op === 'week31') return openPanel30('week31', id)
    if (op === 'weekFile31') return exportHtml($('weekBody31'), '学情周报-' + monday31(Number(sheet30)))
    if (op === 'create31' || op === 'plan31') return guard29.consent(() => openPanel30(op, id))
    if (op === 'case31' || op === 'recall31') return openPanel30(op, id)
    if (op === 'pauseCase31' || op === 'tried31' || op === 'resolved31') return clinicSave31(op, id)
    if (op === 'hint31') {
      const r = db()['recall31:' + sheet30],
        f = $('attempt31')
      if (!r || !f || !inputs31(f) || !r.lines[id]) return
      draft31(f)
      const k = draftKey31(r),
        v = db()[k]
      patch({ [k]: { ...v, hints: [...new Set([...v.hints, +id])] } })
      show(tab)
      $('attempt31')?.elements['a' + id]?.focus()
    }
    if (op === 'retryRecall31') {
      const r = db()['recall31:' + id]
      if (!r?.later || (db().setup31 && !confirm('还有未完成的材料草稿，确认替换吗？'))) return
      patch({ setup31: { subject: r.subject, title: r.title, lines: r.lines.join('\n'), order: r.order } })
      openPanel30('create31')
    }
  }
  function panel31(d) {
    return `<section id="focus30">${btn('back30', '‹ 返回' + pages[tab])}
     ${panel30 === 'week31' ? week31(d) : panel30 === 'create31' ? setup31(d) : panel30 === 'recall31' ? recallView31(db()['recall31:' + sheet30]) : panel30 === 'plan31' ? clinicNew31(sheet30, d) : clinic31(sheet30)}</section>`
  }

  // All additions below use the family's existing consent store. They never write lesson events.
  const recent33 = (prefix) => items(prefix).sort((a, b) => b.ts - a.ts)
  const chosen33 = (arr, sel) =>
    options(
      arr.map((x, i) => [String(i), x]),
      sel == null ? '' : String(sel),
    )
  const field33 = (name, label, value = '', size = 400) =>
    `<label>${label}<textarea name="${name}" rows="2" required maxlength="${size}">${esc(value)}</textarea></label>`
  const state33 = (text) => `<span class="level29">${esc(text)}</span>`
  function redraw33(msg = '') {
    lastNotice = msg
    show(tab)
    $('focus30')?.scrollIntoView({ block: 'start' })
  }
  function frame33(d) {
    const body =
      panel30 === 'subject33'
        ? subjectBody33(d)
        : panel30 === 'bridge33'
          ? bridge33(d)
          : panel30 === 'arrange33'
            ? arrange33(d)
            : panel30 === 'work33'
              ? work33(d)
              : panel30 === 'deck33'
                ? deck33()
                : panel30 === 'recode33'
                  ? recode33()
                  : testCard33()
    const upper = ['arrange33', 'work33'].includes(panel30)
      ? btn('bridge33', '全部综合任务')
      : ['recode33', 'card33'].includes(panel30)
        ? btn('deck33', '补练卡盒')
        : ''
    return `<section id="focus30" class="studio33"><div class="row">${btn('back30', '‹ 返回' + pages[tab])}${upper}</div>${body}</section>`
  }
  function agenda33() {
    const cards = dueCards33(),
      todo = runs33().filter(
        (r) => !r.done && (!topic || r.nodes.some((n) => n.subject === topic)) && (!r.pending || parent()),
      )
    const review = parent() ? sheets30().filter((p) => inSubject31(p) && p.submitted && !p.reviewed) : []
    const due = [
      ...review.map((x) => btn('open30', '核对 · ' + x.name, x.uid)),
      ...todo.map((x) => runButton33(x)),
      ...cards.map((x, i) => btn('card33', x.subject + ' · 补练第 ' + (x.i + 1) + ' 条 · ' + x.title, x.id)),
    ]
    if (!due.length) return ''
    return `<div id="agenda33" class="entry29"><div><b>${pace30().energy === '有点累' ? '今天挑一项就好' : '还有这些可以接着做'} · ${due.length} 项</b><small>不额外增加日历任务</small></div><div>${due[0]}${due.length > 1 ? '<details><summary>其余 ' + (due.length - 1) + ' 项</summary><div class="row">' + due.slice(1).join('') + '</div></details>' : ''}</div></div>`
  }
  function action33(op, id) {
    if (op === 'subject33')
      return openPanel30(op, id || topic || attempts().at(-1)?.subject || sheets30()[0]?.subject || '数学')
    if (op === 'download33' && $('summary33')) return exportHtml($('summary33'), '分科回顾-' + sheet30)
    if (op === 'saveSummary33' || op === 'prior33') return reportAction33(op, id)
    if (op === 'bridge33' || op === 'deck33' || op === 'work33' || op === 'card33') return openPanel30(op, id)
    if (op === 'arrange33' || op === 'recode33') return guard29.consent(() => openPanel30(op, id))
    if (op === 'boost33' || op === 'holdCard33') return cardAction33(op, id)
    if (op === 'pauseRun33' || op === 'resumeRun33') return setAside33(id, op === 'pauseRun33')
  }
  function send33(f) {
    if (!f.isConnected || guard29.blocked) return
    if (!guard29.saved() && !guard29.visitor) return guard29.consent(() => send33(f))
    const v = inputs31(f)
    if (!v) return
    if (f.id === 'date33') return addPlan33(f, build())
    if (['makeBridge33', 'solveBridge33', 'checkBridge33'].includes(f.id)) return commitBridge33(f, v, build())
    if (['makeCard33', 'answerCard33'].includes(f.id)) return commitCard33(f, v)
  }

  // Rolling four-week subject review. Count events and paper items independently.
  function period33(sub, d) {
    const now = Date.now(),
      first = day(-27),
      inside = (t) => Number.isFinite(t) && t <= now && day(0, t) >= first
    const seen = d.history.filter((e) => e.subject === sub && e.grade && inside(e.ts))
    const exams = seen.filter((e) => ['test', 'review', 'transfer'].includes(e.type))
    const latest = new Map(),
      weak = [],
      pending = [],
      papers = [],
      causesFound = new Map()
    const check = (e) =>
      !!(e.manual || rulesFor(sub).parentOnly) && e.mode !== 'parent' && !db()['checked:' + e.uid + ':' + e.seq]
    const count = (e) => {
      if (e && e !== '待确认') causesFound.set(e, (causesFound.get(e) || 0) + 1)
    }
    const weeks = Array.from({ length: 4 }, (_, i) => ({
      start: day(-27 + i * 7),
      end: day(-21 + i * 7),
      n: 0,
      ok: 0,
      help: 0,
      held: 0,
    }))
    const classify = (e) => (!pass31(e) ? '待练' : check(e) ? '待家长确认' : '无提示完成')
    for (const e of exams) {
      const row = weeks[Math.floor(gap(first, day(0, e.ts)) / 7)]
      if (!row) continue
      row.n++
      if (!pass31(e)) {
        row.help++
        count(e.cause)
      } else if (check(e)) row.held++
      else row.ok++
      latest.set(JSON.stringify([e.id, e.type === 'transfer']), e)
    }
    for (const e of latest.values()) {
      if (!pass31(e)) weak.push(e)
      else if (check(e)) pending.push(e)
    }
    for (const p of sheets30()) {
      if (p.subject !== sub || !inside(p.submitted)) continue
      const rows = p.rows.map((r, i) => ({ i, blank: !p.answers[i]?.trim(), r }))
      const open = rows.filter((x) => p.reviewed && x.r.mark === 'again' && !x.r.verified)
      open.forEach((x) => count(x.r.reason))
      papers.push({
        p,
        rows,
        open,
        blank: rows.filter((x) => x.blank).length,
        ok: rows.filter((x) => p.reviewed && x.r.mark === 'yes' && !x.blank).length,
      })
    }
    const top = [...causesFound].sort((a, b) => b[1] - a[1])[0]
    const picks = new Map()
    function propose(id, kind, why) {
      const c = d.index.get(id)
      if (!c || c.subject !== sub || picks.has(c.id) || picks.size >= 2) return
      if (kind === '变式复练' && !pair(c, 'transfer')) kind = '复习'
      picks.set(c.id, { c, kind, why })
    }
    for (const e of weak.slice().sort((a, b) => b.ts - a.ts))
      propose(e.id, e.type === 'transfer' ? '变式复练' : '复习', e.cause || '再说一遍就稳了')
    for (const s of papers)
      for (const x of s.open)
        propose(x.r.id, x.r.fixed ? '变式复练' : '复习', x.blank ? '原卷留空' : x.r.reason || '原答待订正')
    for (const c of d.due) propose(c.id, '复习', '已到复测时间')
    return {
      first,
      sub,
      weeks,
      exams,
      classify,
      weak,
      pending,
      latest: [...latest.values()],
      papers,
      top,
      picks: [...picks.values()],
    }
  }
  function nextSlots33(picks) {
    const used = new Map()
    return picks.map(({ c, kind }) => {
      if (c.tasks.length) return ''
      for (let i = 1; i <= 7; i++) {
        const date = day(i),
          left = used.get(date) ?? capacity30(date).free
        if (left < minutes30(kind)) continue
        used.set(date, left - minutes30(kind))
        return date
      }
      return ''
    })
  }
  function plan33(a) {
    const dates = nextSlots33(a.picks)
    if (!a.picks.length)
      return '<p>暂时没有可匹配的复测题。可以先核对原卷或从知识地图选一项。</p>' + btn('route', '去知识地图', 'atlas29')
    const allow = parent() && guard29.saved()
    return `<form id="date33" data-f33>${a.picks
      .map(
        ({ c, kind, why }, i) => `<div class="entry29" data-card29="${esc(c.id)}" data-kind29="${kind}">
     <div><b>${esc(c.title)}</b><small>${esc(why)} · ${kind} · ${minutes30(kind)} 分钟</small>${btn(kind === '变式复练' ? 'transfer' : 'review', '直接练一次', c.id)}</div>
     ${c.tasks.length ? '已安排 ' + esc(c.when) : allow ? `<div><label><input type="checkbox" name="pick"> 加入日历</label><input aria-label="复测日期 ${i + 1}" type="date" min="${day()}" value="${dates[i]}">${dates[i] ? '' : '<small>未来一周没有空档，请另选日期。</small>'}</div>` : ''}</div>`,
      )
      .join('')}
     ${allow && a.picks.some((x) => !x.c.tasks.length) ? '<button class="green">确认加入所选日程</button>' : '<small>家长留档后可安排日程，已排的题不用重复添加。</small>'}</form>`
  }
  function addPlan33(f, d) {
    if (!parent() || !guard29.saved() || panel30 !== 'subject33') return
    const allowed = period33(sheet30, d).picks
    const rows = [...f.querySelectorAll('[data-card29]')].filter((x) => x.querySelector('[name=pick]')?.checked)
    if (!rows.length) return announce('请先勾选想安排的复测。')
    for (const x of rows) {
      const a = allowed.find((y) => y.c.id === x.dataset.card29 && y.kind === x.dataset.kind29)
      const date = x.querySelector('input[type=date]').value
      if (!a || a.c.tasks.length || get11('todo23')[taskKey(a.c.id, date)])
        return announce('这份计划已有变化或同日已安排。请刷新报告后重新选择。')
    }
    return publish30(f, d)
  }
  function brief33(a) {
    const sub = a.sub
    const lines = a.weeks.map((w) => [w.start, w.end, w.n, w.ok, w.help, w.held])
    const n = a.exams.length,
      open = a.papers.reduce((s, p) => s + p.open.length, 0),
      blank = a.papers.reduce((s, p) => s + p.blank, 0)
    return {
      sub,
      lines,
      n,
      open,
      blank,
      papers: a.papers.length,
      ok: a.latest.filter((e) => !a.weak.includes(e) && !a.pending.includes(e)).length,
      waiting: a.papers.filter((s) => !s.p.reviewed).length,
      weak: a.weak.length,
      check: a.pending.length,
      reason: a.top ? guard29.clean(a.top[0]) : '',
      ts: Date.now(),
    }
  }
  const overview33 = (
    b,
  ) => `<p>${b.n} 次检测、复测和变式。原题与变式分开看，各取最近一次，${b.ok} 项无提示完成，${b.weak} 项待练，${b.check} 项待确认。</p>
   <p>交卷 ${b.papers} 份，${b.waiting} 份待核对。原卷留空 ${b.blank} 题，已核对的卷里还有 ${b.open} 题待订正或另题验证。</p>`
  function table33(lines) {
    return `<table class="facts33"><thead><tr><th>日期</th><th>次数</th><th>无提示</th><th>待练</th><th>待核</th></tr></thead><tbody>${lines.map(([a, b, ...n]) => `<tr><td>${esc(a.slice(5))}–${esc(b.slice(5))}</td>${n.map((x) => '<td>' + x + '</td>').join('')}</tr>`).join('')}</tbody></table>`
  }
  function reportAction33(op, id) {
    if (!parent() || panel30 !== 'subject33' || !guard29.saved()) return
    const b = brief33(period33(sheet30, build())),
      k = 'brief33:' + sheet30 + ':' + day()
    if (op === 'prior33') {
      const prior = db()[id]
      if (!prior || prior.sub !== sheet30 || !id.startsWith('brief33:')) return
      const title = '分科回顾-' + prior.sub + '-' + day(0, prior.ts)
      const el = document.createElement('section')
      el.innerHTML = '<h2>' + esc(title) + '</h2>' + overview33(prior) + table33(prior.lines)
      return exportHtml(el, title)
    }
    if (!b.n && !b.papers) return announce('还没有本学科的检测或已交练习。')
    if (db()[k] && !confirm('今天已经留过一份摘要，是否用这次结果更新？')) return
    patch({ [k]: b })
    redraw33('已留存当天摘要，没有创建任务。')
  }
  function subjectBody33(d) {
    const a = period33(sheet30, d),
      b = brief33(a),
      saved = recent33('brief33:').filter((x) => x.sub === sheet30)
    const key = (x) => x.uid + ':' + x.seq
    const method = subjectRules[sheet30]?.[1] || '核对步骤和答案'
    const waiting = a.papers.find((x) => !x.p.reviewed)
    const act = a.top ? causes[a.top[0]] : null
    const hint = act
      ? act[0] + ' ' + act[1]
      : waiting
        ? '先核对已提交的练习，题目留空和答错分开看。'
        : a.pending.length
          ? '先核对需要人工判断的作答。'
          : a.weak.length
            ? '先让孩子说出卡住的那一步，换个条件再试。'
            : !a.exams.length
              ? '从一次合上书的复述和独立检测开始。'
              : '换一道题，先说出原方法在哪个条件下适用。'
    const raw = parent()
      ? `<details><summary>核对原答与提示等级</summary>${
          a.exams
            .slice()
            .reverse()
            .map(
              (e) =>
                `<div class="q30"><b>${esc(e.q)}</b><p>${esc(e.answer || '未填写')}</p><small>${day(0, e.ts)} · S${Number(e.level29) || 0} · ${esc(e.cause || names[e.type])}</small>${!pass31(e) ? caseAction31(key(e)) : a.pending.includes(e) && guard29.saved() ? btn('checkEvidence', '家长确认这次作答', key(e)) : ''}</div>`,
            )
            .join('') || '<p>这里仅列分步检测记录。练习原答在对应试卷中。</p>'
        }</details>`
      : ''
    return `<div class="row"><h2>分科回顾</h2><select aria-label="选择回顾学科" data-sub33>${options(
      [...new Set([...subjects, ...d.list.map((c) => c.subject), ...sheets30().map((p) => p.subject)])].map((x) => [
        x,
        x,
      ]),
      sheet30,
    )}</select>${btn('download33', '下载离线报告')}
    ${parent() && guard29.saved() && (b.n || b.papers) ? btn('saveSummary33', '留存今天的摘要') : ''}</div>
    <div id="summary33"><h2>${esc(sheet30)} · ${a.first} 至 ${day()}</h2>
    <div class="quote29"><b>${parent() ? '下次可以这样问' : '下一步试一试'}</b><p>${esc(hint)}</p><small>${esc(method)}。先独立复述，再用新题验证。${rulesFor(sheet30).confirmed ? '' : '学科评估方式未确认，只作练习参考。'}</small></div>
    ${overview33(b)}${a.top ? `<p>常见标记　${esc(a.top[0])} · ${a.top[1]} 次。来自需帮助的检测和仍需订正的卷题，原因还需复评。</p>` : ''}
    ${design35.byWeek(b.lines)}${table33(b.lines)}<small>每段 7 天。待练含用过提示的作答，待核仅含需要家长确认的独立自评。0 表示没有对应记录。不同周题目会变，次数只供对照。</small>
    ${compare33(a, d)}<details><summary>逐题依据 · ${a.exams.length} 次</summary>${
      a.exams
        .slice()
        .reverse()
        .map(
          (e) =>
            `<p>${day(0, e.ts)} · ${esc(e.title)} · ${esc(e.ref)} · ${names[e.type]} · S${+e.level29 || 0} · ${a.classify(e)} ${esc(e.cause)} ${d.index.has(e.id) ? btn('inspect', '回到知识点', e.id) : ''}</p>`,
        )
        .join('') || '还没有检测记录。'
    }</details>
    <details open><summary>整卷追踪 · ${b.papers} 份</summary>${a.papers.map(({ p, rows, blank, ok, open }) => `<div class="entry29"><div><b>${esc(p.name)}</b><small>${day(0, p.submitted)} · 共 ${rows.length} 题，留空 ${blank} 题 · ${p.reviewed ? '原答符合要点 ' + ok + ' 题' : '等家长核对'}</small>${open.map(({ i, blank, r }) => '第 ' + (i + 1) + ' 题 · ' + (blank ? '原卷留空 · ' : '') + (r.fixed ? '另题待验' : '待订正') + ' ' + esc(r.reason)).join('<br>')}</div>${btn('open30', '回到练习', p.uid)}</div>`).join('') || '<p>近 28 天还没有交卷。</p>'}</details>
    <small>统计范围为「今日学习」里的分步检测和已交练习，原讲题页的记录仍在自然周复盘里查看。练习核对、看过视频和获得星星都不直接计入掌握。</small></div>
    ${raw}<h3>下次复测建议</h3>${plan33(a)}
    ${parent() && saved.length ? `<details><summary>已留存的摘要 · ${saved.length} 份</summary>${saved.map((x) => `<h3>${day(0, x.ts)}</h3>${overview33(x)}${btn('prior33', '下载该日摘要', 'brief33:' + sheet30 + ':' + day(0, x.ts))}`).join('')}</details>` : ''}`
  }

  // Compare like with like only. Each half uses the latest result of a given prompt and type.
  function compare33(a, d) {
    const map = [new Map(), new Map()]
    for (const e of a.exams) {
      if (!e.q?.trim() || !e.id) continue
      const slot = day(0, e.ts) < day(-13) ? 0 : 1
      map[slot].set(JSON.stringify([e.id, e.type, e.q.trim()]), e)
    }
    const matched = [],
      pending = []
    for (const [k, after] of map[1]) {
      const before = map[0].get(k)
      if (!before) continue
      if ([before, after].some((e) => a.classify(e) === '待家长确认')) pending.push(k)
      else matched.push([before, after])
    }
    const better = matched.filter(([x, y]) => !pass31(x) && pass31(y)).length
    const back = matched.filter(([x, y]) => pass31(x) && !pass31(y)).length
    const stay = matched.filter(([x, y]) => pass31(x) && pass31(y)).length
    const plans = follow30(d).filter(
      (v) => v.c?.subject === a.sub && v.asked <= Date.now() && day(0, v.asked) >= a.first,
    )
    const done = plans.filter((v) => v.state === 'done'),
      observed = done.filter((v) => v.next && v.next.ts <= Date.now())
    const agreed = cases31().filter(
      (x) => x.subject === a.sub && day(0, x.created) >= a.first && x.created <= Date.now(),
    )
    const open = agreed.filter((x) => !x.paused && !x.closed)
    const facts = [...new Set(a.exams.map((e) => e.id))].map((id) => d.index.get(id)).filter(Boolean)
    const verified = facts.filter((c) => c.verified)
    const hm = a.exams.filter((e) => e.help || e.level29 > 0)
    return `<details id="compare33"><summary>同题前后对照 · ${matched.length} 组</summary>
    <p>${a.first} 至 ${day(-14)}　与　${day(-13)} 至 ${day()}。只配对同一知识点、相同题面和同一种检测。每段各取最后一次，另有 ${pending.length} 组待家长确认。</p>
    ${
      matched.length
        ? `<p>从需要帮助到独立完成 ${better} 组，两次均独立 ${stay} 组，后一次需要帮助 ${back} 组，两次都要练 ${matched.length - better - stay - back} 组。</p>
    ${matched.map(([x, y]) => `<div class="entry29"><div>${esc(y.title)} · ${names[y.type]}<small>${[x, y].map((e) => day(0, e.ts) + ' ' + a.classify(e) + ' S' + (Number(e.level29) || 0)).join(' → ')}</small></div>${btn('lessonReport', '查看后一次', y.uid)}</div>`).join('')}`
        : '<p>两个时段还没有能直接比较的已核对题目。先保留本次作答，等同题再测。</p>'
    }
    <p>本期涉及的可查知识点中，当前独立验证 ${verified.length} 项，隔周保持 ${verified.filter((c) => c.stable).length} 项，另题迁移 ${verified.filter((c) => c.transferred).length} 项。三项可以重叠。${hm.length} 次作答使用了提示。</p>
    <small>这个对照只说明对应题目的变化，无法据此判断整科学习效果。</small></details>
    <details id="adjust33"><summary>调整后的跟进 · ${done.length - observed.length} 项待随访，${open.length} 项错因待复评</summary>
    <p>近 28 天提出的调整中，已执行 ${done.length} 项，尚未执行 ${plans.filter((x) => x.state === 'request').length} 项。提出请求不算执行。以下只列已执行的记录。</p>
    ${done.map((x) => `<div class="entry29"><div>${esc(x.c.title)} · ${day(0, x.at)} · ${esc(x.action)}<small>${esc(x.reason)} · ${observed.includes(x) ? day(0, x.next.ts) + ' 随访，' + a.classify(x.next) : x.due + ' 起再试一次'}</small></div>${observed.includes(x) ? btn('lessonReport', '核对随访原答', x.next.uid) : x.due <= day() ? btn('review', '独立复测', x.id) : ''}</div>`).join('')}
    ${agreed.map((x) => `<div class="entry29"><span>${esc(x.title)} · ${esc(caseLabel31(x))}</span>${caseAction31(x.key)}</div>`).join('')}
    <small>需要提示、主动休息或调整题量只能说明当时的学习情况。家长可以隔天换一题再观察。</small></details>`
  }

  // Chapter reconstruction and cross-chapter applications are separate from scored assessments.
  const runs33 = () => recent33('bridge33:')
  const unitTitle33 = (c) => db()['node:' + c.id]?.chapter || c.section
  const unitKey33 = (c) => JSON.stringify([c.subject, coordinate(c).path.split(' / ').slice(0, 4), unitTitle33(c)])
  const evidence33 = (c) => c?.verified && !c.held && !c.limited && !c.cause && c.independent > 0
  const runNames33 = { fix: '局部修复', unit: '单元重构', cross: '跨章应用' }
  const runButton33 = (r) =>
    btn(
      'work33',
      (r.paused ? '已暂停' : r.done ? '看记录' : r.pending ? '等家长核对' : r.tries.length ? '再试一次' : '开始作答') +
        ' · ' +
        runNames33[r.kind],
      r.id,
    )
  function units33(d) {
    const sections = new Map()
    for (const c of d.list) {
      const k = unitKey33(c)
      if (!sections.has(k)) sections.set(k, [])
      sections.get(k).push(c)
    }
    return [...sections.values()].map((group) => {
      const good = group.filter(evidence33),
        bad = group.filter(
          (c) =>
            c.held ||
            c.cause ||
            (c.problem && !c.verified) ||
            (['retry', 'hint', 'mistake'].includes(c.visits[0]?.kind) && c.level < 3),
        )
      const count = new Set(good.map((c) => coordinate(c).id)).size
      const n = new Set(group.map((c) => coordinate(c).id)).size
      const last = Math.max(0, ...good.map((c) => c.lastGrade?.ts || 0))
      const since = last && gap(day(0, last), day())
      const why =
        n < 3
          ? '本章不足 3 个不同知识点，可以局部修复或跨章应用'
          : !rulesFor(group[0].subject).confirmed
            ? '请家长先在备课页确认评估方式'
            : bad.length
              ? '先把卡住的一步单独练一遍'
              : count < 3 || good.length !== group.length
                ? '还有知识点需要独立验证'
                : !last || last > Date.now() || (since < 2 && new Date().getDay() !== 6)
                  ? '间隔 2 天或到周六再尝试'
                  : ''
      return { group, good, bad, count, n, why, first: group[0] }
    })
  }
  function eligibleRun33(r, d) {
    const list = r.nodes.map((n) => d.index.get(n.id))
    if (list.some((x) => !x)) return '原材料已收起，请恢复材料后再继续。'
    if (r.kind === 'fix') return ''
    if (list.some((x, i) => unitKey33(x) !== r.nodes[i].chapter || coordinate(x).id !== r.nodes[i].code))
      return '章节或教材已更改，请按当前内容重新选题。'
    if (!list.every(evidence33)) return '先回到原题独立验证，再继续这个任务。'
    if (r.kind === 'unit') return units33(d).find((x) => x.group.includes(list[0]))?.why || ''
    return ''
  }
  function bridge33(d) {
    const list = units33(d).filter((x) => inSubject31(x.first)),
      old = runs33().filter((r) => r.nodes.some(inSubject31))
    const mixed = d.list.filter(evidence33),
      cross = new Set(mixed.map(unitKey33)).size >= 2 && mixed.some(inSubject31)
    const links = items('connect30:').filter((v) => {
      const a = d.index.get(v.from),
        b = d.index.get(v.to)
      return (
        evidence33(a) && evidence33(b) && (inSubject31(a) || inSubject31(b)) && unitKey33(a) !== unitKey33(b) && v.why
      )
    })
    const pick = list.find((x) => x.bad.length) || list.find((x) => !x.why)
    const next = old.find((x) => !x.paused && !x.done && (!x.pending || parent()))
    return `<div class="row"><h2>把知识连起来</h2>${subjectSelect(topic)}</div>
     <div class="quote29"><b>${new Date().getDay() === 6 ? '周六回顾' : '这次只做一件事'}</b>
     ${
       next
         ? runButton33(next)
         : pick
           ? `<p>${esc(unitTitle33(pick.first))} · ${pick.bad.length ? '先找出哪一步断了。' : '试着把几个知识点连成一条思路。'}</p>${parent() ? btn('arrange33', pick.bad.length ? '安排局部修复' : '安排单元重构', (pick.bad.length ? 'fix:' : 'unit:') + pick.first.id) : btn('inspect', '回到材料', (pick.bad[0] || pick.first).id)}`
           : cross && parent()
             ? btn('arrange33', '设计一道跨章应用题', 'cross:')
             : '<p>先做一次独立检测，或回到知识点看看还差哪一步。</p>'
     }
     <small>综合任务保留过程和家长反馈。学科掌握、订正、复测和星星仍按各自的证据判断。</small></div>
     ${old.length ? `<h3>已有任务 · ${old.length}</h3>${old.map((r) => `<div class="entry29"><div>${esc(r.task)}<small>${day(0, r.ts)} · ${esc(r.nodes.map((x) => x.name).join('、'))} · 已答 ${r.tries.length} 次</small></div>${runButton33(r)}</div>`).join('')}` : ''}
     <h3>跨章应用</h3><p>从两个不同章节各选一个已独立验证的点，说明共同方法，再让孩子在新情境里试用。可以跨学科。</p>
     ${!cross ? '还缺两个不同章节的独立验证记录。' : parent() ? btn('arrange33', '新建跨章任务', 'cross:') : '请家长选一道新题。'}
     ${parent() ? links.map((x) => `<div class="entry29"><span>${esc(x.type)} · ${esc(x.why)}</span>${btn('arrange33', '采用这条联系', 'cross:' + JSON.stringify([x.from, x.to]))}</div>`).join('') : ''}
     <h3>分章梳理</h3><small>本机同科同版本同章的材料一起检查。整章均已独立验证，至少有 3 个不同知识点，且没有待处理的卡点，才开放单元重构。少量材料也可以单独修复。</small>
     ${
       list
         .map(
           (
             u,
           ) => `<details><summary>${esc(u.first.subject + ' · ' + unitTitle33(u.first))}　${u.count} / ${u.n} · ${u.bad.length ? '先补一步' : u.why ? '看缺口' : '可重构'}</summary>
       <p>${esc(u.why || '三个或更多知识点可以连起来用了。')}</p><div class="row">
       ${u.bad.length && parent() ? btn('arrange33', '安排局部修复', 'fix:' + u.first.id) : ''}
       ${!u.why && parent() ? btn('arrange33', '安排单元重构', 'unit:' + u.first.id) : ''}
       ${btn('inspect', '查看' + (u.bad.length ? '卡点' : '知识点'), (u.bad[0] || u.group.find((c) => !evidence33(c)) || u.first).id)}</div>
       ${u.group.map((c) => `<p>${esc(c.title)} · ${esc(c.ref)}　${evidence33(c) ? '独立已验证' : esc(c.cause || '待验证')}</p>`).join('')}</details>`,
         )
         .join('') || '<p>请切换学科或导入题目。</p>'
     }`
  }
  function source33(d) {
    const i = sheet30.indexOf(':'),
      kind = sheet30.slice(0, i),
      id = sheet30.slice(i + 1)
    if (!parent() || !Object.hasOwn(runNames33, kind)) return
    if (kind === 'cross') {
      const all = d.list.filter(evidence33),
        ids = id ? JSON.parse(id) : []
      const note = items('connect30:').find((n) => n.from === ids[0] && n.to === ids[1])
      return { kind, all, ids, note }
    }
    const u = units33(d).find((x) => x.first.id === id)
    if (!u || (kind === 'unit' && u.why) || (kind === 'fix' && !u.bad.length)) return
    return { kind, all: kind === 'fix' ? u.bad : u.good, ids: [] }
  }
  function arrange33(d) {
    const src = source33(d)
    if (!src) return '<p>请家长查看当前章节的资格，再选任务。</p>'
    const { kind, all, ids, note } = src,
      k = 'design33:' + sheet30,
      v = db()[k] || {}
    const num = kind === 'unit' ? 3 : kind === 'cross' ? 2 : 1
    const choices = all.map((c) => [c.id, display(c) + ' · ' + unitTitle33(c) + ' · ' + c.ref])
    const selected = ids.length ? ids : kind === 'cross' ? [all.find(inSubject31)?.id] : all.map((c) => c.id)
    if (kind === 'unit')
      selected.splice(0, selected.length, ...[...new Map(all.map((c) => [coordinate(c).id, c.id])).values()])
    if (kind === 'cross' && !selected[1])
      selected[1] = all.find((x) => selected[0] && unitKey33(x) !== unitKey33(d.index.get(selected[0])))?.id
    return `<h2>${runNames33[kind]} · 家长出题</h2>
     <p>${kind === 'fix' ? '只问容易卡住的一步，先让孩子自己说。' : kind === 'unit' ? '选三个不同的知识点，让孩子说清先用哪个、为什么。' : '选两章的知识点，让孩子说清两个方法分别解决什么。'}</p>
     <form data-f33 id="makeBridge33" data-draft31="${esc(k)}">
     ${Array.from({ length: num }, (_, i) => `<label>知识点 ${i + 1}<select name="p${i}">${options(choices, v['p' + i] || selected[i])}</select></label>`).join('')}
     ${field33('why', kind === 'fix' ? '具体卡在哪一步（家长可见）' : '关系依据或共同方法（家长可见）', v.why || note?.why)}
     ${field33('task', '给孩子的新问题，写全题目和条件', v.task, 750)}
     ${field33('rubric', '要听到哪些依据才算完成（家长可见）', v.rubric)}
     <button class="green">交给孩子试一试</button></form>`
  }
  function setAside33(id, pause) {
    const k = 'bridge33:' + id,
      r = db()[k]
    if (!r || r.done || !parent()) return
    patch({ [k]: { ...r, paused: pause } })
    redraw33(pause ? '已暂停，原答保留。' : '可以接着做了。')
  }
  function work33(d) {
    const k = 'bridge33:' + sheet30,
      r = db()[k]
    if (!r) return '<p>这次任务没有留档，请重新选择。</p>'
    const last = r.tries.at(-1),
      why = eligibleRun33(r, d),
      draft = db()['response33:' + r.id] || {}
    const prior = r.tries
      .map(
        (
          x,
          i,
        ) => `<details><summary>第 ${i + 1} 次 · ${x.checked ? (x.accept ? '家长已核对完成' : '换个角度再试') : '等家长核对'}${x.aided ? ' · 有帮助' : ''}</summary>
      <p>${esc(x.answer)}</p><p>${esc(x.reason)}</p>${x.note ? '<p>家长反馈　' + esc(x.note) + '</p>' : ''}</details>`,
      )
      .join('')
    const note = parent()
      ? `<details><summary>家长核对依据</summary><p>${esc(r.why)}</p><p>${esc(r.rubric)}</p></details>`
      : ''
    const review = parent()
      ? `<form data-f33 id="checkBridge33"><p>原答　${esc(last?.answer)}</p><p>理由　${esc(last?.reason)}</p>
     <p>核对依据　${esc(r.rubric)}</p>
     <label>本次核对<select name="decision"><option value="retry">还要再试一次</option>${!last?.aided && !why ? '<option value="pass">独立完成，理由成立</option>' : ''}</select></label>
     ${field33('note', '给孩子一句具体反馈', '', '200')}<button class="green">确认反馈</button></form>`
      : '家长核对后就能看到反馈。'
    return `<div class="row"><h2>${runNames33[r.kind]}</h2>${!r.done && parent() ? btn(r.paused ? 'resumeRun33' : 'pauseRun33', r.paused ? '恢复任务' : '暂停任务', r.id) : ''}</div>
      <p class="quote29">${esc(r.task)}</p>
      ${r.done ? '<p>本次综合任务已完成，保留了每一次尝试。下次请单独复测。</p>' : ''}
      ${prior}${note}
      ${
        r.done
          ? btn('review', '单独复测第一项', r.nodes[0].id)
          : r.paused
            ? '本题已暂停。'
            : why
              ? esc(why)
              : r.pending
                ? review
                : `${last ? '<p>上次反馈　' + esc(last.note) + '</p>' : ''}<form data-f33 id="solveBridge33" data-draft31="response33:${r.id}">
        ${field33('answer', '先写下你的做法和结果', draft.answer, 1100)}
        ${field33('reason', r.kind === 'fix' ? '哪一步最关键？为什么？' : '用了哪几条知识？为什么要一起用？', draft.reason)}
        <label><input type="checkbox" name="aided" ${draft.aided ? 'checked' : ''}> 这次得到过帮助</label>
        <button class="green">交给家长核对</button></form>`
      }
      <small>任务中的讲解和反馈单独保存，完成任务不会变更学科掌握记录。</small>`
  }
  function commitBridge33(f, v, d) {
    if (f.id === 'makeBridge33') {
      const src = source33(d)
      if (!src || !parent() || panel30 !== 'arrange33') return
      const { kind, all } = src,
        n = kind === 'unit' ? 3 : kind === 'cross' ? 2 : 1
      const list = Array.from({ length: n }, (_, i) => all.find((x) => x.id === v['p' + i]))
      if (list.some((x) => !x) || new Set(list.map((x) => coordinate(x).id)).size !== n)
        return announce('请选不同的知识点。')
      if (kind === 'cross' && unitKey33(list[0]) === unitKey33(list[1])) return announce('请从不同章节各选一个点。')
      if ([v.task, v.why, v.rubric].some((x) => !trim30(x)) || trim30(v.task) === trim30(v.rubric))
        return announce('请分别写清依据、新题和核对要点。')
      if (list.some((c) => [c.stem, pair(c, 'test')?.q].some((x) => trim30(x) === trim30(v.task))))
        return announce('这是原题。请换一个条件或换个情境。')
      const nodes = list.map((c) => ({
        id: c.id,
        chapter: unitKey33(c),
        code: coordinate(c).id,
        subject: c.subject,
        name: guard29.clean(c.title),
      }))
      const prev = runs33().find(
        (r) => !r.done && trim30(r.task) === trim30(v.task) && nodes.every((n) => r.nodes.some((m) => m.id === n.id)),
      )
      if (prev) return openPanel30('work33', prev.id)
      const id = crypto.randomUUID()
      patch({
        ['bridge33:' + id]: {
          id,
          kind,
          nodes,
          task: v.task,
          why: v.why,
          rubric: v.rubric,
          ts: Date.now(),
          tries: [],
        },
        ['design33:' + sheet30]: null,
      })
      return openPanel30('work33', id)
    }
    const k = 'bridge33:' + sheet30,
      r = db()[k]
    if (!r || r.paused || r.done || panel30 !== 'work33') return
    const why = eligibleRun33(r, d)
    if (why) return announce(why)
    if (f.id === 'solveBridge33' && !r.pending) {
      if (!trim30(v.answer) || !trim30(v.reason)) return announce('补上你的做法和理由再提交。')
      patch({
        [k]: {
          ...r,
          pending: true,
          tries: [...r.tries, { ts: Date.now(), answer: v.answer, reason: v.reason, aided: !!v.aided }],
        },
        ['response33:' + r.id]: null,
      })
      return redraw33('已保留这次作答，等家长核对。')
    }
    if (f.id === 'checkBridge33' && r.pending && parent() && v.note) {
      const t = r.tries.at(-1),
        accept = v.decision === 'pass' && !t.aided
      const entry = { ...t, checked: Date.now(), accept, note: v.note }
      patch({ [k]: { ...r, tries: [...r.tries.slice(0, -1), entry], pending: false, done: accept } })
      redraw33(accept ? '反馈已保存。本次任务完成。' : '反馈已保存。原答保留，可以重新作答。')
    }
  }

  // Independent implementation of targeted repair and two-way retrieval inspired by MemSTEP.
  // MemSTEP 记忆台，作者 给带娃降点噪（抖音）。原说明与作者链接保留在记忆训练页。
  const mistakes33 = [
    ['意思没理解', '先举个简单例子，指出条件变了以后哪里不再成立。'],
    ['线索对不上原意', '把例子中的对象、动作分别对应到原文术语。'],
    ['少记了一部分', '数一数有几项，单独圈出漏掉的限定词或数字。'],
    ['先后弄反', '先确定是时间、因果还是操作顺序，再从中间反推上一步。'],
    ['两个说法混了', '并排看相近的两句，用一句话说清最小差别。'],
    ['合上就想不起来', '只留一个短线索，停一下，再从头说一遍。'],
    ['换情境就忘了', '换个例子，先判断原条件还在不在。'],
    ['原材料存疑', '先核对课本或老师的答案。把材料改好后另建练习，这次不归因给孩子。'],
  ]
  const strategy33 = [
    ['暂时不确定', '先只修一个卡点。'],
    ['材料分错类', '比较一下，这些内容是成对出现还是必须按先后顺序？'],
    ['方法不合适', '换一种方法试同一条材料，比较哪种更容易还原原意。'],
    ['步骤没做完', '从断掉的地方接起，再把整段说一次。'],
    ['线索改变了原意', '对照原句，特别核查可能、必须等限定词。'],
    ['线索比原文还绕', '只留下一个自己能想起来的关键词。'],
    ['高估或低估了自己', '先预测能否独立想起，等到回测后再对照。'],
  ]
  const cards33 = () => recent33('drill33:').filter(inSubject31)
  const readyCard33 = (c) => !c.paused && !c.done && c.due <= Date.now()
  const dueCards33 = () =>
    cards33()
      .filter(readyCard33)
      .sort((a, b) => a.due - b.due)
  const phase33 = (c) =>
    c.paused
      ? '已暂停'
      : c.done
        ? '查看三轮记录'
        : readyCard33(c)
          ? c.turn === 1
            ? '原文找线索'
            : '线索还原原文'
          : clock33(c.due) + ' 回测'
  const clock33 = (t) => day(0, t).slice(5) + ' ' + new Date(t).toTimeString().slice(0, 5)
  const place33 = (r, i) => r.id + '|' + i
  const drill33 = (r, i) => db()['drill33:' + place33(r, i)]
  const rowCard33 = (r, i) => {
    const c = drill33(r, i)
    return c ? btn('card33', phase33(c), c.id) : btn('recode33', '单练这条', place33(r, i))
  }
  function deck33() {
    const all = cards33(),
      due = dueCards33()
    const active = batches31()
      .filter(inSubject31)
      .filter((r) => r.first)
      .flatMap((r) => {
        if (!r.later && day() >= r.due) return [{ r }]
        return (r.later || r.first).marks
          .map((m, i) => ({ r, i, m }))
          .filter((x) => x.m !== '独立还原' && !drill33(r, x.i))
      })
    const tries = all.flatMap((x) => x.logs),
      over = tries.filter((x) => x.guess === 'yes' && !x.independent).length
    return `<div class="row"><h2>补练卡盒</h2>${subjectSelect(topic)}${btn('create31', '新建回忆练习')}</div>
    <p>到期 ${due.length} 张 · 练过 ${tries.length} 次 · 预计能独立想起、实际需要再试 ${over} 次。</p>
    <p>先从线索还原原句，隔天反过来找线索，再隔 3 天还原原句。每轮只练一条，保留帮助记录。</p>
    ${!all.length && !active.length ? '<p>暂时没有需要补练的条目。完成一次回忆练习后，在原文旁选择「单练这条」。</p>' : ''}
    ${[...due, ...all.filter((c) => !readyCard33(c))].map((c) => `<div class="entry29"><div><b>${esc(c.subject + ' · ' + c.title)} · 第 ${c.i + 1} 条</b><small>${esc(mistakes33[c.miss][0])} · 已练 ${c.logs.length} 次</small></div>${btn('card33', phase33(c), c.id)}</div>`).join('')}
    ${active.length ? '<h3>还有这些可以回看</h3>' : ''}
    ${active.map(({ r, i, m }) => `<div class="entry29"><span>${esc(r.title)} · ${i == null ? '先做整组回测' : '第 ' + (i + 1) + ' 条 · ' + m}</span>${i == null ? btn('recall31', '先回忆', r.id) : rowCard33(r, i)}</div>`).join('')}`
  }
  function baseCard33() {
    const [id, i] = sheet30.split('|'),
      r = db()['recall31:' + id]
    if (!r?.first || !r.lines[i] || (!r.later && day() >= r.due) || drill33(r, i)) return
    return { r, i: +i, k: 'recodeDraft33:' + sheet30 }
  }
  function coachCard33(m, s) {
    return `<p>${mistakes33[m][1]} ${m === '7' ? '' : strategy33[s][1]}</p>`
  }
  function recode33() {
    const src = baseCard33()
    if (!src) return '请先完成到期回测，或回卡盒查看已有记录。'
    const { r, i, k } = src,
      v = db()[k] || {}
    return `<h2>只补这一条 · 第 ${i + 1} 条</h2>
     <div class="quote29"><b>${esc(r.title)} · 原材料</b><p>${esc(r.lines[i])}</p><small>${r.order === 'fixed' ? '当时写下　' + esc((r.later || r.first).answers[i] || '留空') : '不限顺序，逐条与原文核对。'}</small></div>
     <form id="makeCard33" data-f33 data-draft31="${esc(k)}">
      <div class="grid30"><label>卡在哪一步<select name="miss" data-reason33 required><option value="">请自己判断</option>${chosen33(
        mistakes33.map((x) => x[0]),
        v.miss,
      )}</select></label>
      <label>记忆方法哪里需要调整<select name="strategy" data-reason33>${chosen33(
        strategy33.map((x) => x[0]),
        v.strategy,
      )}</select></label></div>
      <div id="reason33" aria-live="polite">${v.miss ? coachCard33(v.miss, v.strategy) : ''}</div>
      <label>原文依据<select name="source">${chosen33(['本人整理', '课本原文', '老师提供', '家长核对'], v.source)}</select></label>
      <label>我给这句话编的短线索<input name="hook" maxlength="55" required value="${esc(v.hook)}" placeholder="用自己想的词，别抄原句"></label>
      ${field33('edge', '这条线索对应什么？哪一个条件不能忘？', v.edge, 180)}
      <label><input type="checkbox" name="sure" required> 我核对过原材料中的顺序、数字和限定词</label>
      <button class="green">合上原文，试一次</button></form>
      ${btn('recall31', '回到原材料', r.id)} ${r.later ? btn('retryRecall31', '另建一份修订稿', r.id) : btn('create31', '另建正确材料')}`
  }
  function assist33(c) {
    const target = c.turn === 1 ? c.hook : c.line
    const chars = Array.from(target)
    return [
      '先想一想，第一步怎么回忆？',
      '检查一下长度，连标点共有 ' + chars.length + ' 个字符。',
      '举个例子，看到“四季”可以沿时间顺序去想。换成你的线索，先从哪里想？',
      chars.length > 1 ? '开头是“' + esc(chars[0]) + '”，试着接下去。' : '只有一个字，想想它对应的意思。',
      '对照一次　' + esc(target) + '。' + esc(c.edge) + ' 这次记为看过示范。',
    ][c.help]
  }
  function testCard33() {
    const c = db()['drill33:' + sheet30]
    if (!c) return '卡片未保留，请返回卡盒。'
    const draft = db()['drillDraft33:' + c.id] || {},
      next = c.turn === 1
    const heading = `<div class="row"><h2>${esc(c.title)} · 第 ${c.i + 1} 条</h2>${state33(phase33(c))}${!c.done ? btn('holdCard33', c.paused ? '恢复' : '先暂停', c.id) : ''}</div>`
    if (readyCard33(c)) {
      return (
        heading +
        `<h3>第 ${c.turn + 1} 轮 · ${next ? '原文对应哪条自编线索？' : '用自己的线索还原原文'}</h3>
     <p class="quote29">${esc(next ? c.line : c.hook)}</p>
     <div class="row"><b>帮助 D${c.help}</b>${c.help < 4 ? btn('boost33', c.help === 3 ? '看完整示范' : '再提示一步', c.id) : ''}</div>
     <p>${assist33(c)}</p><small>按原字核对，忽略空格和常用标点。使用 D1 至 D4 后单列为有帮助。</small>
     <form data-f33 id="answerCard33" data-draft31="drillDraft33:${esc(c.id)}">
     <label>我预计<select name="guess" required>${options(
       [
         ['', '先猜一次'],
         ['yes', '能独立想起'],
         ['no', '可能需要提示'],
       ],
       draft.guess || '',
     )}</select></label>
     <label>${next ? '写出线索' : '写出原句'}<textarea name="answer" autocomplete="off" rows="2" maxlength="150">${esc(draft.answer)}</textarea></label>
     <button class="green">提交核对</button></form>`
      )
    }
    const last = c.logs.at(-1)
    return (
      heading +
      `<p>${c.paused ? '这张卡已暂停，恢复后可以继续。' : c.done ? '三轮已完成。可以把这招用到另一份材料里。' : (last?.independent ? '这次独立还原。' : '先歇一歇，下次再试这一条。') + '下次回测　' + clock33(c.due)}</p>
    ${!c.paused ? `<div class="quote29"><b>${['本人整理', '课本原文', '老师提供', '家长核对'][c.source]} · ${esc(c.line)}</b><p>线索　${esc(c.hook)}<br>留意　${esc(c.edge)}</p></div>` : ''}
    ${coachCard33(c.miss, c.strategy)}${c.logs
      .slice()
      .reverse()
      .map(
        (x) =>
          `<p>${clock33(x.at)} · ${x.turn === 1 ? '找线索' : '还原原文'} · D${x.help} · ${x.independent ? '独立还原' : x.correct ? '帮助后还原' : '和原文有差异'}<br>${esc(x.answer || '留空')}</p>`,
      )
      .join('')}
    ${c.done ? btn('create31', '换一份材料试试') : ''}${btn('recall31', '查看原练习', c.batch)}`
    )
  }
  function cardAction33(op, id) {
    const key = 'drill33:' + id,
      c = db()[key]
    if (!c || sheet30 !== id || c.done || panel30 !== 'card33') return
    if (op === 'holdCard33') patch({ [key]: { ...c, paused: !c.paused } })
    else if (op === 'boost33' && readyCard33(c) && c.help < 4) {
      const f = $('answerCard33')
      if (!f || !inputs31(f)) return
      draft31(f)
      patch({ [key]: { ...c, help: c.help + 1 } })
    }
    redraw33()
  }
  function commitCard33(f, v) {
    if (f.id === 'makeCard33') {
      const src = baseCard33()
      if (!src || panel30 !== 'recode33') return
      const { r, i, k } = src
      if (!v.sure || !mistakes33[v.miss] || !strategy33[v.strategy] || v.miss === '7')
        return announce('先核实原材料，确认无误再编线索。')
      const line = r.lines[i],
        hook = norm31(v.hook)
      if (!hook || !norm31(v.edge) || hook.includes(norm31(line)) || norm31(line).includes(hook))
        return announce('请用不照抄原文的短线索，写清对应关系。')
      const id = place33(r, i)
      patch({
        ['drill33:' + id]: {
          id,
          i,
          batch: r.id,
          title: r.title,
          subject: r.subject,
          line,
          hook: v.hook,
          edge: v.edge,
          source: v.source,
          miss: v.miss,
          strategy: v.strategy,
          logs: [],
          turn: 0,
          help: 0,
          due: Date.now(),
          ts: Date.now(),
        },
        [k]: null,
      })
      return openPanel30('card33', id)
    }
    const key = 'drill33:' + sheet30,
      c = db()[key]
    if (!c || panel30 !== 'card33' || !readyCard33(c) || !v.guess) return
    if (!v.answer && !confirm('没想起来？本轮按留空记录，原文会在提交后显示。')) return
    const at = Date.now(),
      correct = norm31(v.answer) === norm31(c.turn === 1 ? c.hook : c.line),
      independent = correct && !c.help
    const row = { turn: c.turn, answer: v.answer, guess: v.guess, correct, independent, at, help: c.help }
    const turn = c.turn + Number(independent)
    const next = {
      ...c,
      logs: [...c.logs, row],
      turn,
      done: turn === 3,
      help: 0,
      due: at + (independent && turn === 2 ? 3 : 1) * 86400000,
    }
    patch({ [key]: next, ['drillDraft33:' + sheet30]: null })
    redraw33(independent ? '本轮已记录。' : '已保留本次作答，下次减少提示再试。')
  }

  function chapter(subj, t, book) {
    if (subj === '数学') {
      if (/中点|线段|直线|射线|延长|三等分/.test(t)) return '线段与中点'
      if (/角|方向|度分|翻折|折叠/.test(t)) return '角与角平分线'
      if (/视图|立体|多面体|正方体|表面|蜂巢/.test(t)) return '立体图形'
    }
    if (subj === '地理' && /气候|降水|气温/.test(t + book)) return '天气与气候'

    if (subj === '历史' && /北魏|孝文帝|交融|魏晋/.test(t)) return '北朝政治与民族交融'
    return book || '专题练习'
  }
  function catalog() {
    const v = evening.catalog29(),
      out = new Map()
    for (const c of v) {
      if (!c.title || out.has(c.id)) continue
      c.section = chapter(c.subject, c.title, c.bookName)
      c.video = actualFiles27(c.vid || [])
      out.set(c.id, c)
    }
    poetry.poems.forEach((p, i) => {
      const lines = p.body.match(/[^。？！；]+[。？！；]?/g) || []
      const quiz = (line) => {
        const j = line.indexOf('，')
        return j > 0 && j < line.length - 2
          ? ['补出下句　' + line.slice(0, j + 1) + '____', line.slice(j + 1)]
          : ['背出这句的后半句　' + line.slice(0, 2) + '____', line.slice(2)]
      }
      const [test, sol] = quiz(lines.at(-1) || p.body)
      out.set('poem:' + i, {
        id: 'poem:' + i,
        poem: i,
        title: p.name,
        section: '古诗文 · 七年级' + p.term + '册',
        subject: '语文',
        bookName: p.writer,
        ref: '原文',
        video: [],
        stem: p.body,
        steps: lines,
        ask: '试着背出《' + p.name + '》，说说印象最深的一句。',
        hint: lines[0],
        criterion: '按原文逐句核对，留意漏字和同音字。',
        final: p.body,
        more: quiz(lines[0] || p.body),
        test,
        sol,
      })
    })
    for (const r of items('card:')) if (!r.archived) out.set(r.id, r)
    return out
  }
  function build() {
    const cards = catalog(),
      history = attempts(),
      index = new Map(),
      bookIndex = new Map()
    for (const c of cards.values()) {
      index.set(c.id, { ...c, events: [], visits: [], level: 0, due: '', streak: 0, last: 0 })
      if (c.bookId) bookIndex.set(c.bookId + '_' + c.n, c.id)
    }
    for (const r of guard29.visitor ? [] : log23.rows()) {
      const c = index.get(bookIndex.get(r.book + '_' + r.n) || r.k)
      if (c) c.visits.push(r)
    }
    for (const e of history) index.get(e.id)?.events.push(e)
    const tasks = Object.entries(guard29.visitor ? {} : get11('todo23')).filter(([, x]) => x?.guide29 && !x.archived)
    for (const c of index.values()) {
      const last = c.visits[0]
      if (last) {
        c.last = last.time
        if (last.kind === 'ok' || last.kind === 'hint') c.level = 2
        else if (last.kind !== 'seen') c.level = 1
        if (last.kind !== 'seen') c.due = last.time ? day(last.kind === 'ok' ? 3 : 1, last.time) : day()
      }
      for (const e of c.events) {
        c.last = Math.max(c.last, e.ts)
        if (e.type === 'read') {
          c.level = Math.max(1, c.level)
          continue
        }
        const pass = e.grade === 'ok' && !e.help
        if (e.type === 'tell' && pass) c.told = true
        if (e.type === 'test' && pass && c.told) c.verified = true
        if (e.type === 'transfer' && pass && c.verified) c.transferred = true
        if (!pass) {
          c.level = e.grade === 'hint' ? 2 : 1
          c.verified = c.transferred = false
          if (e.type === 'tell') c.told = false
          c.cause = e.cause || '待确认'
          c.problem = e
          c.streak = 0
        } else {
          c.level = c.transferred ? 4 : c.verified ? 3 : Math.max(2, c.level)
          if (c.problem && e.type !== 'tell' && day(0, e.ts) > day(0, c.problem.ts)) c.cause = ''
          const date = day(0, e.ts)
          if (date !== c.lastPass) c.streak++
          c.lastPass = date
          if (e.type === 'review' && c.assessed && gap(c.assessed, date) >= 7) c.stable = true
        }
        if (!pass) {
          c.stable = false
          c.lastPass = ''
        }
        if (e.type === 'test' || !pass) c.assessed = day(0, e.ts)
        c.lastGrade = e
        c.due = day(!pass ? 1 : (e.spacing || [1, 3, 7, 14, 30])[Math.min(4, Math.max(0, c.streak - 1))], e.ts)
      }
      if (last && last.time > (c.lastGrade?.ts || 0) && ['hint', 'retry', 'mistake'].includes(last.kind)) {
        c.level = Math.min(last.kind === 'hint' ? 2 : 1, c.level)
        c.due = day(1, last.time)
        c.stable = false
        c.cause = c.cause || '待确认'
      }
      c.tasks = tasks
        .filter(([, t]) => t.guide29 === c.id && t.status !== 2)
        .sort((a, b) => a[1].date.localeCompare(b[1].date))
      formal(c)
      c.when = c.tasks[0]?.[1]?.date || c.due
      c.need = !!c.when && c.when <= day()
    }
    const list = [...index.values()]
    const graph = { index, list }
    const checked = new Set()
    function applyPrerequisite(c, parents = new Set()) {
      if (checked.has(c.id) || parents.has(c.id)) return
      parents.add(c.id)
      const base = predecessor(c, graph)
      if (base && db()['node:' + c.id]?.before) {
        applyPrerequisite(base, parents)
        if (base.level < 3 && c.level >= 3) {
          c.level = 2
          c.verified = c.transferred = false
          c.held = true
        }
      }
      checked.add(c.id)
    }
    for (const c of list) applyPrerequisite(c)
    const due = list.filter((c) => c.need).sort((a, b) => a.when.localeCompare(b.when) || a.level - b.level)
    return { list, index, due, history }
  }
  function current() {
    return db().session
  }
  function patch(fields) {
    Object.assign(db(), fields)
    if (guard29.saved()) return save()
  }
  function taskKey(id, date) {
    return 'guide29:' + id + ':' + date
  }
  function schedule(c, date, kind = '复习', automatic = false) {
    if (!c || !date) return false
    const tasks = get11('todo23'),
      id = taskKey(c.id, date)
    if (Object.values(tasks).some((t) => t?.guide29 === c.id && t.date === date && !t.archived)) return false
    if (tasks[id] && (!tasks[id].archived || !tasks[id].superseded29)) return false
    if (capacity30(date).free < minutes30(kind)) return false
    tasks[id] = {
      date,
      minutes30: minutes30(kind),
      title: (kind + ' · ' + c.subject + ' · ' + c.title).slice(0, 100),
      status: 0,
      time: '',
      guide29: c.id,
      auto29: automatic,
      kind29: kind,
    }
    return true
  }
  function updateTasks(c, passed) {
    const tasks = get11('todo23')
    for (const [k, t] of Object.entries(tasks)) {
      if (!t || t.archived || t.guide29 !== c.id || t.status === 2) continue
      if (t.date && t.date <= day()) tasks[k] = { ...t, status: 2 }
      else if (t.auto29 && t.date !== c.due) tasks[k] = { ...t, archived: true, superseded29: true }
    }
    if (db().auto !== false && c.due) {
      for (let i = 0; i <= 7; i++) {
        const date = day(i, c.due + 'T12:00:00')
        const prior = tasks[taskKey(c.id, date)]
        if (capacity30(date).free < 5 && (!prior || prior.archived || prior.date !== date)) continue
        const kind = passed ? '间隔复习' : c.lastGrade?.type === 'transfer' ? '变式复练' : '错题回看'
        if (prior?.auto29 && !prior.archived && !prior.status && prior.date === date) {
          prior.kind29 = kind
          prior.title = (kind + ' · ' + c.subject + ' · ' + c.title).slice(0, 100)
        } else schedule(c, date, kind, true)
        break
      }
    }
  }
  function explainReason(c) {
    if (c.cause) return causes[c.cause]?.[0] || causes['待确认'][0]
    if (c.need) return '已到复习时间，先遮住答案独立试一次。'
    if (c.level === 2) return '能完成这道题了，再用自己的话说清依据。'
    return prompts[c.subject] || '先说出自己打算怎么做。'
  }
  const idOf = (k, a) => (a?.source ? a.source + '_' + a.n : k)
  const safePair = (q, a) => (q && a && String(q).trim() && String(a).trim() ? { q: String(q), a: String(a) } : null)
  function pair(c, stage) {
    const standard = safePair(c.more?.[0], c.more?.[1]),
      changed = safePair(c.test, c.sol)
    const tell = safePair(
      c.ask || '用自己的话说清「' + c.title + '」的关键步骤。',
      c.criterion || c.steps?.join('\n') || c.final || c.sol,
    )
    if (stage === 'tell')
      return {
        q: c.custom
          ? '合上材料，复述「' + c.title + '」的关键词和关系。'
          : '不看讲解，说说「' + c.title + '」的思路和依据。',
        a: [c.criterion, c.steps?.join('\n') || c.final].filter(Boolean).join('\n') || tell?.a || '',
      }
    if (stage === 'transfer') return changed && standard && changed.q.trim() !== standard.q.trim() ? changed : null
    if (stage === 'intro') return tell
    return standard || changed || tell
  }
  const display = (c) => [c.subject, c.title].join(' · ')

  function feedback(c, e) {
    if (!e) return explainReason(c)
    if (e.grade !== 'ok') return '这次已经找到了要再练的地方。' + (causes[e.cause]?.[0] || explainReason(c))
    if (e.type === 'transfer') return '条件变了，你依然独立做出了「' + c.title + '」的变式。'
    if (c.stable && e.type === 'review') return '隔了至少一周，你还能独立答出「' + c.title + '」。'
    if (c.problem && e.ts > c.problem.ts) return '上次在这里需要帮助，这次你自己完成了「' + c.title + '」。'
    return e.type === 'tell' ? '你已经能用自己的话讲出关键步骤了。' : '这次你没看提示，独立完成了「' + c.title + '」。'
  }
  const names = {
    intro: '热身',
    read: '分步讲解',
    tell: '合上书复述',
    test: '独立检测',
    transfer: '变式挑战',
    review: '到期复测',
    repair: '错题回看',
    finish: '本课小结',
  }
  const pages = {
    study: '今日学习',
    atlas29: '知识地图',
    mem29: '记忆训练',
    analysis29: '学情报告',
    prep29: '备课与计划',
  }
  const options = (pairs, value) =>
    pairs.map(([id, t]) => `<option value="${esc(id)}" ${id === value ? 'selected' : ''}>${esc(t)}</option>`).join('')
  const btn = (op, label, id = '', primary = false) =>
    `<button type="button" data-g29="${op}" data-id29="${esc(id)}" class="${primary ? 'green' : ''}">${esc(label)}</button>`
  const showStat = (c) =>
    `${c.held ? '<small>待复核核心前置</small>' : c.limited ? '<small>评估方式或题源待确认</small>' : ''}<span class="level29 l${c.level}">${levels[c.level]}</span>${c.stable ? ' <span class="level29 l4">隔周仍会</span>' : ''}${c.when ? ' <small>' + esc(c.when) + (c.need ? ' 待复习' : ' 复习') + '</small>' : ''}`
  const subjectSelect = (v) =>
    `<select aria-label="按学科筛选" data-change29="subject">${options([['', '全部学科'], ...subjects.map((s) => [s, s])], v)}</select>`
  const activeList = (data) => data.list.filter((c) => !topic || c.subject === topic)
  function summaryRow(c, action = 'inspect', text = '查看详情') {
    return `<div class="entry29"><div><b>${esc(display(c))}</b><small>${esc(c.ref)} · ${esc(c.section)}</small>${showStat(c)}</div><div class="row">${btn(action, text, c.id)}${btn('start', c.need ? '复习' : '学习', c.id, true)}</div></div>`
  }
  function shell(page, content) {
    tab = page
    ui11(
      page + 'Page29',
      `<div id="coach29"><div class="tools11"><h1>${pages[page]}</h1></div>
   <div class="row"><small>${guard29.saved() ? '本次作答 · 本机留档' : guard29.visitor ? '仅本次学习 · 刷新即清除' : '本次作答 · 待选择保存方式'}</small>${btn('privacy', '记录与隐私')}</div><div id="note29" role="status">${esc(lastNotice)}</div>${content}</div>`,
    )
    lastNotice = ''
    const el = $('coach29')
    el.onclick = (ev) => {
      const b = ev.target.closest('[data-g29]')
      if (!b || !el.contains(b)) return
      dispatch(b.dataset.g29, b.dataset.id29, b)
    }
    el.onchange = (ev) => change(ev.target)
    el.oninput = (ev) => input(ev.target)
    el.onsubmit = (ev) => {
      ev.preventDefault()
      submit(ev.target)
    }
  }
  function announce(msg) {
    if ($('note29')) $('note29').textContent = msg
    tip(msg)
  }
  function to(key) {
    detail = ''
    if (current13 === key) show(key)
    else openPath13(key)
  }
  function home(data = build()) {
    const s = current(),
      c = data.index.get(s?.id) || pick30(data)
    if (!c) return ''
    return `<div class="intro29"><div><b>${s ? '继续上次学习' : parent() ? '今日辅导建议' : '今天先做这一步'}</b><span>${esc(display(c))} · ${s ? esc(names[s.steps[s.step]?.type]) : data.due.length + ' 项待复习'}</span>${summaryStats(data)}</div><div class="row">${btn('route', s ? '继续学习' : '开始今天的学习', 'study', true)}${btn('route', '学情报告', 'analysis29')}</div></div>`
  }
  function recommend(d, sub = '') {
    const match = (c) => !sub || c.subject === sub
    const list = d.list.filter(match)
    return (
      d.due.find(match) ||
      list.filter((c) => c.cause || c.visits[0]?.kind === 'seen').sort((a, b) => b.last - a.last)[0] ||
      list.find((c) => !c.last) ||
      list[0]
    )
  }

  let fresh38 = false
  function daily(d) {
    const due = d.due.filter((x) => !topic || x.subject === topic),
      c = due[0] || pick30(d)
    const set = d.list.filter((x) => !topic || x.subject === topic),
      last = db().last
    const prev = d.index.get(last?.id)
    const result = db().result
    const scored = d.history.filter((e) => day(0, e.ts) === day() && e.grade && (!topic || e.subject === topic))
    return `<div class="row">${subjectSelect(topic)}${btn('pace30', '学习安排')}${btn('all30', '练习与订正')}<span>${esc(topic || '全部学科')} · 已核对 ${new Set(scored.map((e) => e.id)).size} 项 · 到期 ${due.length} 项</span></div>
   ${fresh38 && result ? conclusion(d, result) : ''}
   ${
     c
       ? `<section class="prime29">
     <small>${due.length ? '今天到期 ' + due.length + ' 项 · 先用 5 分钟复习' : (parent() ? '今天可以这样辅导' : '今天的第一步') + ' · ' + esc(pace30().aim) + ' · ' + esc(pace30().mins) + ' 分钟'}</small>
     <h2>${esc(display(c))}</h2><p>${esc(explainReason(c))}</p>${advice(c, d)}
     ${goal30(c)}
   </section>`
       : empty()
   }
   ${!fresh38 && result && !result.dismissed && result.date === day() && (!topic || d.index.get(result.id)?.subject === topic) ? `<details class="last38"><summary>上次小结 · ${esc(d.index.get(result.id)?.title || '查看本课记录')}</summary>${conclusion(d, result)}</details>` : ''}
   ${followups31()}${agenda33()}
   ${prev && (!topic || prev.subject === topic) ? `<div class="entry29"><div><b>上次讲到 · ${esc(prev.title)}</b><small>${esc(last.label)}${last.sec ? ' · 播放到 ' + Math.floor(last.sec / 60) + ':' + String(last.sec % 60).padStart(2, '0') : ''}</small></div>${btn('resume', '继续讲题', prev.id)}</div>` : ''}
   <section><div class="row"><h2>到期复习</h2>${btn('route', '学习日历', 'calendar')}</div>
   ${
     due
       .slice(0, 8)
       .map((x) => summaryRow(x, 'review', '直接复测'))
       .join('') || '<p>当前没有到期的复习。可以从知识地图挑一道新题。</p>'
   }
   ${due.length > 8 ? btn('due', '查看全部 ' + due.length + ' 项') : ''}</section>
   ${db().result ? `<section id="bundle29">${bundleUI()}</section>` : ''}${paperList30()}
   <form id="feel29" class="row"><label>我希望家长这样陪我 <select name="boundary">${options(
     ['先听我说完', '先别告诉我答案', '一次只问一个问题', '我需要时再提示', '不要催我计时'].map((x) => [x, x]),
     db().boundary || '先听我说完',
   )}</select></label><button>保存约定</button><small>家长和孩子都能看到。</small></form>
   <section><h2>再练一次就更稳的题</h2>${
     set
       .filter((x) => x.cause)
       .slice(0, 4)
       .map((x) => summaryRow(x))
       .join('') || '<p>暂无需要回看的错因。</p>'
   }</section>`
  }
  const empty = () =>
    `<section><p>这个学科还没有可以讲解的题。可以导入题目，或把老师的材料做成记忆卡。</p><div class="row">${btn('route', '导入试题', 'questions')}${btn('route', '新建记忆卡', 'mem29')}</div></section>`
  // Count only distinct tasks eligible for this medal.
  function challenge38(index) {
    if (guard29.blocked) return guard29.crisis()
    if (current()) {
      to('study')
      return announce('有一轮还没结束。可以先继续，完成后再回来挑战。')
    }
    const medal = medals37.list().find((m) => m.i === index)
    if (!medal) return
    const d = build(),
      today = day(),
      wins = new Set(medal.hits.map((e) => e.id))
    const ready = [],
      later = [],
      fallback = []
    const matches = d.list.filter((c) => !wins.has(c.id) && pair(c, 'test')).sort((a, b) => b.last - a.last)
    for (const c of matches) {
      const history = c.events.filter((e) => e.grade)
      const last = history.at(-1)
      const test = history.findLast(
        (e) =>
          e.type === 'test' &&
          pass31(e) &&
          history.some((t) => t.type === 'tell' && t.uid === e.uid && t.seq < e.seq && pass31(t)),
      )
      const variant = pair(c, 'transfer')
      const valid = c.verified && test && variant && variant.q.trim() !== test.q.trim() && !c.held
      if (index === 10 || index === 11) ready.push(c)
      if (index === 12) {
        if (last && !pass31(last)) ready.push(c)
        else if (c.visits.some((v) => ['retry', 'hint', 'mistake'].includes(v.kind))) fallback.push(c)
      }
      if (index === 13) {
        if (valid && db()['shown:' + c.id] !== today) ready.push(c)
        else if (variant && !c.held && db()['shown:' + c.id] !== today) fallback.push(c)
        else if (valid) later.push(day(1))
      }
      if (index === 14 && last) {
        const next = day(1, c.events.at(-1).ts)
        if (next <= today) ready.push(c)
        else later.push(next)
      }
      if (index === 15 && test && c.verified) {
        const next = [day(7, test.ts), day(1, c.events.at(-1).ts)].sort().at(-1)
        if (next <= today) ready.push(c)
        else later.push(next)
      }
    }
    const action = ['练习复述', '复述并检测', '重做错题', '做一道变式', '独立回忆', '隔周复测'][index - 10]
    const empty = [
      '暂时没有新的复述材料。',
      '还没有适合检测的新题。',
      '需要帮助的练习再次独立过关后，才能获得这枚勋章。',
      '先复述并独立通过检测，才能挑战同一知识点的变式。',
      '先完成一次检测，隔天再来回忆。',
      '先独立通过检测，至少七天后再来回忆。',
    ][index - 10]
    const dialog = document.createElement('dialog')
    dialog.id = 'challenge38'
    dialog.className = 'box23'
    const options = ready.length ? ready : fallback
    dialog.innerHTML = `<div class="row"><h2>${esc(medal.name)}</h2><button class="push" data-close>关闭</button></div>
    <p>${ready.length ? esc(medal.desc) : index === 12 && fallback.length ? '这些题有讲题记录。可先回看原题，回看不计入挑战进度。' : empty}${!ready.length && later.length ? ' 最早可在 ' + later.sort()[0] + ' 复测。' : ''}</p>
    ${
      options.length
        ? options
            .slice(0, 5)
            .map(
              (c, i) =>
                `<div class="choice38"><div><b>${esc(display(c))}</b><small>${esc(c.ref)}</small></div><button class="green" data-pick="${i}">${ready.length ? action : index === 13 ? '先完成检测' : '回看原错题'}</button></div>`,
            )
            .join('')
        : '<button data-next>查看学习安排</button>'
    }`
    dialog.onclose = () => dialog.remove()
    dialog.onclick = (ev) => {
      const b = ev.target.closest('button')
      if (!b) return
      dialog.close()
      if (b.hasAttribute('data-close')) return
      if (b.hasAttribute('data-next')) return to('study')
      const item = options[+b.dataset.pick]
      if (!item) return
      if (!ready.length && index === 12) return start(item.id, 'review')
      start(item.id, 'badge38', ready.length ? index : 11)
    }
    document.body.append(dialog)
    dialog.showModal()
  }
  function markAnswer38(id) {
    const s = current()
    if (s?.steps[s.step]?.id === id && s.steps[s.step].type !== 'read') {
      s.help = true
      s.level29 = 5
      patch({ session: s })
    }
  }
  function badgeResult38(result) {
    if (result.kind !== 'badge38') return ''
    const m = medals37.list().find((x) => x.i === result.mode)
    if (!m) return ''
    const hit = m.hits.some((e) => e.uid === result.uid)
    return `<div class="row"><b>${esc(m.name)} · ${hit ? '已记录新进度' : guard29.saved() ? '本轮未新增进度' : '仅本次学习'}</b>${btn('wall38', '查看勋章', m.i)}</div>`
  }

  function start(id, kind = 'start', mode = 0, method, provided = false, memory = null) {
    if (guard29.blocked) return guard29.crisis()
    if (!provided) return guard29.ready(() => start(id, kind, mode, method, true, memory))
    panel30 = ''
    if (current()) {
      to('study')
      return announce('先继续上次学习，或结束后再换题。')
    }
    const d = build(),
      c = d.index.get(id)
    if (!c) return to('atlas29')
    const review = [...d.due, ...d.list.filter((x) => x.last).sort((a, b) => b.last - a.last)].find(
      (x) => x.id !== id && x.subject === c.subject && x.last,
    )
    const steps = [],
      add = (v, type) => steps.push({ id: v.id, type })
    if (kind === 'badge38') {
      if (mode <= 12) {
        add(c, 'tell')
        if (mode !== 10) add(c, 'test')
      } else add(c, mode === 13 ? 'transfer' : 'review')
    } else if (kind === 'review' || kind === 'light') {
      add(c, 'review')
      // A short review always stops after one item.
    } else if (kind === 'memory' && mode === 4) {
      if (!pair(c, 'transfer')) return announce('这张卡还没有单独的变式题，请先补充变式题和答案。')
      add(c, 'transfer')
    } else if (kind === 'memory' && mode === 1) add(c, 'review')
    else if (kind === 'memory' && mode === 3) {
      const picks = [
        c,
        ...d.due.filter((x) => x.id !== id && x.subject === c.subject),
        ...d.list.filter((x) => x.id !== id && x.subject === c.subject && x.last && !x.need),
      ]
      picks.slice(0, 5).forEach((x) => add(x, 'review'))
    } else {
      if (kind === 'start' && review && +pace30().mins >= 15 && pace30().energy !== '有点累') add(review, 'review')
      else if (kind === 'start') add(c, 'intro')
      add(c, 'read')
      add(c, 'tell')
      add(c, 'test')
      if (pair(c, 'transfer')) add(c, 'transfer')
    }
    const s = {
      uid: crypto.randomUUID(),
      id,
      steps,
      step: 0,
      kind,
      mode,
      budget30: kind === 'light' ? 5 : +pace30().mins,
      started: Date.now(),
      memory,
      text: '',
      confidence: '',
      show: 0,
      method: method ?? c.method ?? 0,
      events: [],
      level29: 0,
    }
    if (steps[0].type === 'transfer' && db()['shown:' + id] === day()) {
      s.help = true
      s.level29 = 5
    }
    patch({ session: s })
    to('study')
  }
  function sessionView(s, d) {
    const step = s.steps[s.step],
      c = d.index.get(step?.id)
    if (!c)
      return `<section><h2>当前材料已移除</h2><p>已提交的作答仍保留。结束这节课后可重新选题。</p>${btn('stop', '结束本次学习')}</section>`
    if (s.pause29) return lighter(s)
    if (s.short29)
      return `<section><h2>今天只看一个关键点</h2><p>${esc(prompt29(c, 3) || c.ask)}</p><p>${esc(prompts[c.subject])}</p>${btn('rest', '到这里就好')}</section>`
    const type = step.type,
      p = s.prompt || pair(c, type),
      read = type === 'read',
      intro = type === 'intro',
      tell = type === 'tell'
    const method = s.kind === 'memory' || c.custom
    const lines = (c.steps || []).filter(Boolean),
      promptsForStep = type === 'tell' ? c.criterion || prompts[c.subject] : type === 'intro' ? c.ask : c.hint
    const resources = resourceBtns(c)
    const html = `<div class="row"><small>第 ${s.step + 1} / ${s.steps.length} 步 · ${s.kind === 'badge38' ? '勋章挑战 · ' + esc(medals37.list().find((x) => x.i === s.mode)?.name || '') : s.kind === 'light' ? '轻量学习' : method ? '记忆训练' : '今日课程'}</small>${btn('pause', '暂停，稍后继续')}${btn('reduceAsk', '减轻任务')}${btn('feel', '有点累', '疲惫')}${btn('leave', '结束本次')}</div>
    <ol class="steps29">${s.steps.map((x, i) => `<li class="${i === s.step ? 'now' : i < s.step ? 'passed' : ''}">${i < s.step ? '✓ ' : ''}${names[x.type]}</li>`).join('')}</ol>
    <section class="main29"><div class="row"><small>${esc(c.subject)} · ${esc(c.ref)} · ${esc(c.bookName)}</small>${showStat(c)}</div>
    <h2>${esc(c.title)}</h2>${guard29.disclaimer(c.title + c.stem)}`
    if (s.repair)
      return (
        html +
        `<h3>错题回看</h3><p>${esc(c.pit || c.hint || prompts[c.subject])}</p><p class="quote29">${esc(causes[s.repair][0])}</p>
    <p>下次怎么查　${esc(causes[s.repair][1])}</p><div class="row">${resources}${btn('fixed', '已回看，继续', '', true)}</div></section>`
      )
    if (read) {
      const count = Math.min(lines.length, (s.show || 0) + 1)
      const lead =
        pace30().voice === '先看例子'
          ? c.stem || c.ask
          : pace30().voice === '先看图解'
            ? '先对照原图，找出题目中出现的条件。'
            : c.ask
      return (
        html +
        `<p>${esc(lead || prompts[c.subject])}</p>${s.memory ? `<p>我的记忆线索　${esc(s.memory.clue || '读完后自己想一个关键词。')}</p>` : ''}
       ${
         method
           ? `<label>记忆方法 <select data-change29="method">${options(
               methods.map(([k], i) => [i, k]),
               s.method,
             )}</select></label><p class="quote29">${esc(methods[s.method][1])}</p>`
           : ''
       }
       <div class="row">${resources}</div>
       ${
         lines
           .slice(0, count)
           .map((x, i) => `<p class="line29"><strong>${i + 1}</strong> ${esc(x)}</p>`)
           .join('') || `<p>${esc(c.final || c.hint)}</p>`
       }
       ${count === lines.length ? `<p class="sub29">留意　${esc(c.pit || prompts[c.subject])}</p>` : ''}
       ${count < lines.length ? btn('step', '下一步讲解 · ' + count + '/' + lines.length, '', true) : btn('read', '合上讲解，试着复述', '', true)}</section>`
      )
    }
    if (!p?.q || !p.a)
      return html + `<p>这一步缺少题目或参考要点，不计入掌握判断。</p>${btn('skip', '跳过缺失材料')}</section>`
    return (
      html +
      `<h3>${names[type]}</h3>${intro ? teach30(c) : ''}
   <p class="question29">${esc(p.q)}</p>
   ${
     intro
       ? `<p>${parent() ? '先让孩子说说第一步。' : '先自己想一想，想不出也可以看讲解。'}</p><div class="row">${resources}${btn('intro', '进入讲解', '', true)}</div>`
       : s.reveal
         ? `<div class="answer29"><b>${parent() ? '孩子的原答' : '我的原答'}</b><p>${esc(s.text)}</p><b>参考要点 · 请对照核验</b><p>${esc(p.a)}</p></div>
   <p>${tell ? '能否说清关键步骤和理由？没说清可以再看一次。' : '按题目要求核对关键内容，表达不同但意思相同也可以。'}${s.help ? '已使用提示，本次按提示后完成记录。' : ''}</p>
   ${s.memory && type === 'test' ? `<label>实际回想起几成 <select data-change29="actual">${options([['', '待填'], ...Array.from({ length: 11 }, (_, i) => [String(i), i + ' 成'])], s.actual ?? '')}</select></label>` : ''}
   <label>卡在哪一步 <select data-change29="cause">${options([...categories29.map((n) => [n, n])], s.cause || '待确认')}</select></label>
   <div class="row">${!s.help ? btn('grade', tell ? '能独立讲清' : '独立答对', 'ok', true) : ''}${btn('grade', tell ? '提示后说清' : '提示后完成', 'hint', !!s.help)}${btn('grade', tell ? '回看讲解' : '再练一次', 'retry')}</div>
   <small>由${parent() ? '家长核对' : '学生自评'}，保留原答与提示记录。${tell ? '复述独立通过后再进入检测。' : ''}${type === 'transfer' ? '请对照依据核对方法与结果，证据中会同时保留。' : ''}</small>`
         : `<form id="respond29">
     <div class="row"><label>先猜自己有多大把握 <select data-change29="confidence">${options(
       [
         ['', '不确定'],
         ['高', '有把握'],
         ['中', '有点犹豫'],
         ['低', '需要再想想'],
       ],
       s.confidence,
     )}</select></label>
      ${s.level29 < 5 ? btn('hint', s.help ? '逐步提示' : '给一点提示') : ''}</div>
     ${s.help ? `<p class="quote29">S${s.level29} · ${esc(prompt29(c, s.level29) || promptsForStep || prompts[c.subject])}</p>` : ''}
     <label>${tell ? '用自己的话复述，可由家长记下口述要点' : type === 'transfer' ? '写出结果和关键依据，说明新条件怎样影响做法' : '先写下自己的答案'}<textarea id="draft29" maxlength="2500" rows="4" required placeholder="写下思路、答案或卡住的地方">${esc(s.text)}</textarea></label>
     <div class="row"><button class="green">提交并核对</button>${btn('stuck', '暂时想不出')}<small id="draftNote29"></small></div>
     ${type === 'review' && c.cause ? `<small>这次重点　${esc(causes[c.cause][1])}</small>` : ''}
   </form>`
   }</section>`
    )
  }
  function advance(s) {
    s.step++
    for (const k of ['prompt', 'reveal', 'help', 'cause', 'repair', 'stuck']) delete s[k]
    Object.assign(s, { text: '', confidence: '', show: 0, level29: 0 })
    if (s.steps[s.step]?.type === 'transfer' && db()['shown:' + s.steps[s.step].id] === day()) {
      s.help = true
      s.level29 = 5
    }
    if (s.step < s.steps.length && !s.repair && !s.short29) {
      const grades = s.events.map((k) => db()[k]).filter((x) => x?.grade)
      if (grades.length >= 2 && grades.slice(-2).every((x) => x.grade !== 'ok')) s.pause29 = 'miss'
      else if (!s.half29 && Date.now() - s.started >= (s.budget30 || 15) * 30000) {
        s.pause29 = 'half'
        s.half29 = true
      }
    }
    if (s.step >= s.steps.length) {
      lastNotice = ''
      patch({
        session: null,
        result: {
          uid: s.uid,
          date: day(),
          id: s.id,
          events: s.events,
          kind: s.kind,
          mode: s.mode,
          ended: Date.now(),
        },
      })
      if (!s.short29) bundle(db().result)
      fresh38 = true
    } else patch({ session: s })
    show('study')
  }
  let submitting38 = false
  async function record(s, grade) {
    if (submitting38) return
    const step = s.steps[s.step],
      c = build().index.get(step.id)
    if (!c) return show('study')
    if (grade === 'ok' && c.subject === '数学' && step.type !== 'tell') {
      const target = s.prompt || pair(c, step.type)
      const reason = mathCheck43(s.text, target?.a, target?.q)
      if (reason) return announce(reason)
    }
    if (
      grade &&
      (!s.reveal ||
        !s.text.trim() ||
        !['ok', 'hint', 'retry'].includes(grade) ||
        ((s.help || s.level29 > 0) && grade === 'ok') ||
        (s.stuck && grade !== 'retry'))
    )
      return
    if (!grade && step.type !== 'read') return
    const p = s.prompt || pair(c, step.type)
    const id = 'ev:' + s.uid + ':' + s.events.length
    if (db()[id]) return
    const e = {
      id: c.id,
      uid: s.uid,
      node: coordinate(c).id,
      started: s.started,
      spacing: db().spacing || [1, 3, 7, 14, 30],
      experience: s.experience || '',
      memory: s.memory,
      actual: s.actual,
      manual: step.type === 'tell' || /写作|口述|作文|实验|作品|证明/.test((p?.q || '') + c.title),
      seq: s.events.length,
      subject: c.subject,
      title: guard29.clean(c.title),
      ref: guard29.clean(c.ref),
      book: guard29.clean(c.bookName),
      ts: Date.now(),
      type: step.type,
      grade,
      q: grade ? guard29.clean(p.q) : '',
      a: grade ? guard29.clean(p.a) : '',
      answer: guard29.clean(s.text),
      level29: s.level29 || (grade === 'hint' ? 1 : 0),
      help: !!s.help || grade === 'hint',
      confidence: s.confidence,
      mode: student24.mode(),
      method: s.method,
      cause: grade && grade !== 'ok' ? s.cause || (step.type === 'transfer' ? '迁移失败' : '待确认') : '',
    }
    if (grade && guard29.saved() && e.type !== 'transfer') {
      const o = all.find((x) => x.id === c.bookId),
        x = o?.items.find((y) => y.n === c.n)
      if (o && x) {
        submitting38 = true
        const controls = [...document.querySelectorAll('#coach29 button:not(:disabled)')]
        controls.forEach((b) => (b.disabled = true))
        try {
          const kind = e.type === 'tell' && grade === 'ok' ? 'retell' : grade
          const receipt = await grading38.submit(o, x, kind, 'coach', e.level29)
          if (receipt.kind !== kind) return announce('上次的结果已保存，请核对后重新提交本步。')
          const st = histFor(o)[x.n]
          if (e.cause && e.cause !== '待确认') st.reason = e.cause
        } catch (err) {
          return announce(err.status === 409 ? err.message : '这次作答还没存好，原答已保留。请再次点选刚才的结果。')
        } finally {
          controls.forEach((b) => (b.disabled = false))
          submitting38 = false
        }
      }
    }
    db()[id] = e
    s.events.push(id)
    if (grade && guard29.saved()) {
      badge23.notify(e)
    }
    if (grade && step.type !== 'tell' && guard29.saved()) {
      const updated = build().index.get(c.id)
      updateTasks(updated, grade === 'ok')
      // Use the original daily per-question key. Revisits and variants never multiply points.
      if (c.key && step.type !== 'transfer') {
        const a = evening.pack[c.key],
          o = all.find((x) => x.id === c.bookId)
        if (a) log23.record(c.key, a, o, c.subject, grade)
      }
    }
    if (
      grade &&
      grade !== 'ok' &&
      s.events
        .map((k) => db()[k])
        .filter((x) => x.grade)
        .slice(-2)
        .filter((x) => x.grade !== 'ok').length === 2
    ) {
      s.pause29 = 'miss'
      intervention30(s, 'miss')
      patch({ session: s })
      return show('study')
    }
    if (grade && grade !== 'ok' && step.type === 'tell') {
      const readAt = s.steps.findIndex((x) => x.type === 'read')
      if (readAt >= 0) {
        s.step = readAt - 1
        lastNotice = '已保留这次复述。再看讲解后，试着独立说一遍。'
        return advance(s)
      }
    }
    if (grade && grade !== 'ok') {
      s.repair = e.cause
      patch({ session: s })
      return show('study')
    }
    if (grade) lastNotice = feedback(build().index.get(c.id), e)
    advance(s)
  }
  function conclusion(d, result) {
    const c = d.index.get(result.id),
      rows = result.events.map((k) => db()[k]).filter((x) => x?.grade),
      last = rows.at(-1),
      used = d.index.get(last?.id) || c
    if (!used) return ''
    const next = prepRows(d, 1)[0]
    return `<section class="complete29"><div class="row"><h2>本课小结</h2>${showStat(used)}</div>${badgeResult38(result)}<p>${esc(feedback(used, last))}</p>
   <p>${
     guard29.saved()
       ? '本课获得 ' +
         reward23
           .earned29()
           .awards.filter((x) => x[5] === result.uid)
           .reduce((n, x) => n + x[2], 0) +
         ' 星。'
       : ''
   }${rows.length ? '本课核对 ' + rows.length + ' 次，独立完成 ' + rows.filter((x) => x.grade === 'ok').length + ' 次。' : '本次仅学习材料，未计入独立完成。'}${used.when ? '下次复习 ' + esc(used.when) + '。' : ''}</p>
   ${pace30().finish ? `<p>${esc(pace30().finish)} · ${esc({ 我来说收获: '请用一句话说出你这次用到的方法。', 明天再试: '明天先不看讲解，再回忆今天这一步。', 留一个问题: '还有哪一步想下次问一问？' }[pace30().finish])}</p>` : ''}
   ${next ? `<p>明日建议　${esc(display(next.c))} · ${esc(next.kind)}</p>` : ''}
   <div class="row">${btn('lessonReport', '查看本课原答', result.uid)}${btn('route', '成长记录', 'wishes')}${btn('route', parent() ? '明日备课' : '明日计划', 'prep29')}${qualified37(last) ? btn('poster', '生成进步海报', posterKey37(last), true) : ''}${btn('dismiss', '收起')}</div></section>`
  }
  function resourceBtns(c) {
    if (guard29.visitor) return ''
    if (c.poem != null) return btn('source', '课本与朗读', c.id)
    if (!c.key) return ''
    return (
      btn('source', '原题与讲解', c.id) +
      btn('diagram', c.subject === '数学' || c.subject === '地理' ? '图解' : '提纲', c.id) +
      (c.video.length ? btn('video', '本机视频 ' + c.video.length + ' 个', c.id) : '')
    )
  }
  function openResource(c, action) {
    if (guard29.visitor) return tip('临时学习只使用页内讲解，原讲题页会记录打开历史。')
    if (!c) return announce('原题已移除，仍可以查阅作答记录。')
    if (c.poem != null) {
      openPath13('poems')
      poetry.start([c.poem])
      return
    }
    if (!c.key) return
    const last = db().last
    const which = action === 'resume' && last?.id === c.id ? last.panel : action === 'source' ? 'ask' : action
    history.pushState(null, '', '#tonight/lesson')
    evening.open29(c.key, which)
  }
  function courseVisit(k, a, v, answer) {
    if (!navReady13 || agent23.preview) return
    const id = idOf(k, a),
      last = db().last
    if (v === 'practice' && answer && (guard29.saved() || guard29.visitor)) patch({ ['shown:' + id]: day() })
    if (
      current()?.steps[current().step]?.id === id &&
      ['hint', 'explain', 'practice'].includes(v) &&
      current().steps[current().step]?.type !== 'read'
    ) {
      current().help = true
      current().level29 = 5
    }
    const same = last?.id === id && v === 'video' && last.panel === v
    if (guard29.saved() || guard29.visitor)
      patch({
        last: {
          id,
          panel: v,
          label:
            { ask: '先问', hint: '提示', explain: '讲解', diagram: '图解', practice: '变式', video: '本机视频' }[v] ||
            '讲题',
          sec: same ? last.sec : 0,
          clip: same ? last.clip : '',
        },
      })
    const head = $('fHead')
    if (!head) return
    if (!$('jump29')) {
      const b = document.createElement('button')
      b.id = 'jump29'
      b.textContent = current() ? '返回本课' : '学习与复测'
      b.onclick = () => {
        if (current()) to('study')
        else {
          focusId = id
          openPath13('atlas29')
        }
      }
      head.append(b)
    }
  }
  function video(v, k, card) {
    const id = idOf(card, evening.pack[card]),
      last = db().last
    watch36.attach(v, k)
    videoNotes30(v, k, id)

    const update = () => {
      if (!v.isConnected || db().last?.id !== id || db().last.panel !== 'video') return
      const sec = v.ended ? 0 : Math.floor(v.currentTime)
      if (sec >= 0 && Number.isFinite(sec)) patch({ last: { ...db().last, clip: k, sec } })
    }
    let prevSec = 0
    v.addEventListener('timeupdate', () => {
      if (Math.abs(v.currentTime - prevSec) >= 5) {
        prevSec = v.currentTime
        update()
      }
    })
    v.addEventListener('pause', update)
    v.addEventListener('seeked', update)
    v.addEventListener('ended', update)
  }

  function evidence(e) {
    const label = e.mode === 'student' ? '学生自评' : '家长核对'
    return `<details class="trail29"><summary>${esc(day(0, e.ts))}　${names[e.type]} · ${esc(words[e.grade] || '看过讲解')}　${esc(e.title)}</summary>
     <p>${esc(e.node)} · ${esc(e.subject)} · ${esc(e.book)} · ${esc(e.ref)} · ${esc(new Date(e.ts).toLocaleTimeString('zh-CN'))}</p>
     ${
       e.grade
         ? `<p>${label} · 提示 S${e.level29 || 0} · ${e.help ? '用过提示' : '未标记提示'} · 答前把握 ${esc(e.confidence || '未选')}</p>
       <b>题目</b><p>${esc(e.q)}</p><b>当时的原答</b><p>${esc(e.answer)}</p><b>核对依据</b><p>${esc(e.a)}</p>`
         : ''
     }
     ${e.cause ? `<p>待验证的错因 · ${esc(e.cause)}　${esc(causes[e.cause]?.[1])}</p>` : ''}
     ${e.memory ? `<p>记忆方法　${esc(methods[e.method]?.[0])} · 线索　${esc(e.memory.clue)}</p>` : ''}
     ${e.grade === 'ok' && e.mode === 'student' ? (db()['checked:' + e.uid + ':' + e.seq] ? '<p>家长已核对</p>' : parent() ? btn('checkEvidence', '我已核对原答与依据', e.uid + ':' + e.seq) : '学生自评') : ''}
     ${e.grade && !pass31(e) ? caseAction31(e.uid + ':' + e.seq) : ''}${btn('inspect', '查看关联知识点', e.id)}</details>`
  }
  function inspect(c, d) {
    if (!c)
      return `<section>原题已移除，已保存的答案可在学情报告查看。${btn('route', '查看报告', 'analysis29')}</section>`
    const related = d.list.filter((x) => x.id !== c.id && x.section === c.section && x.subject === c.subject)
    const wrong = c.bookId && remember[c.bookId]?.[c.n]?.wrong
    return `<div class="row">${btn('backMap', '‹ 全部知识点')}${showStat(c)}</div>
     <section class="prime29"><small>${esc(c.subject)}　/　${esc(c.section)}　/　${esc(c.ref)}</small><h2>${esc(c.title)}</h2>
     <p>${esc(explainReason(c))}</p><div class="row">${btn('start', '开始一课', c.id, true)}${btn('review', '独立复测', c.id)}${btn('explore30', '自由探索', c.id)}${resourceBtns(c)}${btn('memorise', '记忆训练', c.id)}
     ${wrong ? btn('route', '已在错题本', 'errors') : ''}${parent() ? btn('addTomorrow', '安排明天复习', c.id) : ''}</div></section>
     ${marksFor30(c)}${node(c, d)}${link30(c, d)}${practice29(c)}${advice(c, d)}
     ${c.cause ? `<section><h2>待验证的错因 · ${esc(c.cause)}</h2><p>${esc(causes[c.cause][0])}</p><p>复测方法　${esc(causes[c.cause][1])}</p></section>` : ''}
     <section><h2>学习依据</h2>${changeApproach30(c)}${[...c.events].reverse().map(evidence).join('') || '<p>还没有逐步作答记录。独立完成复述和检测后才会标记独立掌握。</p>'}
     ${c.visits.length ? `<details><summary>讲题记录 · ${c.visits.length} 天</summary>${c.visits.map((x) => `<p>${esc(x.date)}　${esc(x.source)} · ${esc(x.ref)}　${esc(words[x.kind])}</p>`).join('')}</details>` : ''}</section>
     ${c.subject === '历史' && c.section.includes('民族交融') ? chapter27('历史', 19) : ''}
     <section><h2>同主题练习</h2>${
       related
         .slice(0, 5)
         .map((x) => summaryRow(x))
         .join('') || '暂时没有同主题练习。可以导入另一道题。'
     }</section>
     ${c.custom ? `<div class="row">${btn('editCard', '编辑材料', c.id)}${btn('retire', '收起这张卡', c.id)}</div>` : ''}`
  }
  let mapState = '',
    limit = 24
  function atlas(d) {
    if (focusId) return inspect(d.index.get(focusId), d)
    const list = activeList(d)
    return `<div class="row">${subjectSelect(topic)}<input id="filter29" type="search" placeholder="找章节、知识点、题号…" value="${esc(filter)}" aria-label="搜索知识点">
    <select data-change29="state" aria-label="按掌握程度筛选">${options([['', '全部进度'], ['due', '到期复习'], ['weak', '需要帮助'], ['video', '有本机视频'], ...levels.map((v, i) => [String(i), v])], mapState)}</select></div>
   <div class="row">${btn('bridge33', '把知识连起来')}<small>局部修复 · 单元重构 · 跨章应用</small></div>${units30(list)}<details class="hint29"><summary>掌握程度怎么算</summary><p>按每条学习内容独立判断。只打开不升级，看过讲解记初次认识。提示后完成或只有旧答题结果，最多记初步理解。先由家长在备课与计划确认本学科的题源与门槛，复述由家长核对，达到独立检测次数才记独立掌握，再独立完成不同的变式题记举一反三。复测卡住时退回相应阶段，保留过去的证据。复测满 7 天且独立完成，另标隔周仍会。</p></details>
   <div id="list29">${mapList(list)}</div>`
  }
  function mapList(list) {
    const filtered = list.filter(
      (c) =>
        (!filter ||
          [c.title, c.subject, c.section, c.bookName, c.ref, c.stem, coordinate(c).id, coordinate(c).path]
            .join(' ')
            .toLowerCase()
            .includes(filter.trim().toLowerCase())) &&
        (!mapState ||
          { due: c.need, weak: !!c.cause, video: c.video.length > 0 }[mapState] ||
          String(c.level) === mapState),
    )
    if (!filtered.length)
      return `<section>没有匹配的内容。${btn('reset', '重置筛选')}${btn('route', '导入题目', 'questions')}</section>`
    const map = new Map()
    for (const c of filtered.slice(0, limit)) {
      const k = c.subject + ' / ' + c.section
      if (!map.has(k)) map.set(k, [])
      map.get(k).push(c)
    }
    return `${design35.coverage(filtered)}<p>匹配 ${filtered.length} 项　独立掌握及以上 ${filtered.filter((c) => c.level >= 3).length} 项　按本机资料分组</p>
      ${[...map].map(([name, items]) => `<section><h3>${esc(name)}</h3>${items.map((c) => summaryRow(c)).join('')}</section>`).join('')}
      ${filtered.length > limit ? btn('more', '继续显示 ' + Math.min(24, filtered.length - limit) + ' 项') : ''}`
  }
  function memory(d) {
    const list = activeList(d)
    const ids = list.filter((x) => memoryMode !== 4 || pair(x, 'transfer'))
    const c =
      ids.find((x) => x.id === pointer) ||
      (memoryMode === 2 && ids.find((x) => x.cause)) ||
      ids.find((x) => x.need) ||
      ids[0]
    const own = list.filter((x) => x.custom),
      editing = list.find((x) => x.id === detail && x.custom)
    const val = (k) => esc(editing?.[k] ?? '')
    return `<div class="row">${subjectSelect(topic)}${btn('newCard', '＋ 添加材料')}</div>
     ${recallHome31()}${memoryDuel30()}${memoryStats30(d)}
     <section><h2>这次想练什么</h2><div class="row">${modes.map((t, i) => btn('mode', t, String(i), memoryMode === i)).join('')}</div>
     <p>${['先分组理解，合上材料复述，最后独立检测。', '不看材料先答，提交后按要点核对。', '优先选最近卡住的内容，换一种方法记，再做检测。', '同科优先复习到期内容，最多五项，逐项回忆。', '换条件重新做，只列出有独立变式题的内容。'][memoryMode]}</p>
     ${
       c
         ? `<form id="memStart29"><label>练习材料<select name="card" data-change29="pickCard">${options(
             ids.map((x) => [x.id, display(x) + ' · ' + x.ref]),
             c.id,
           )}</select></label>
     ${
       [0, 2].includes(memoryMode)
         ? `<label>记忆方法<select name="method" data-change29="tech">${options(
             methods.map(([t], i) => [i, t]),
             c.method || 0,
           )}</select></label>
       <p id="tech29" class="quote29">${esc(methods[c.method || 0][1])}</p>`
         : ''
     }
     ${c.cause ? `<p>上次卡在　${esc(c.cause)}。${esc(explainReason(c))}</p>` : ''}
     ${[0, 2].includes(memoryMode) ? recallForm() : ''}<button class="green">开始训练</button></form>`
         : '<p>还没有符合条件的材料，请换一个学科或添加带有变式题的材料。</p>'
     }</section>
     <details class="add29" id="add29" ${editing || detail === 'new' ? 'open' : ''}><summary>${editing ? '编辑记忆卡' : '把老师的答案、课文或视频笔记做成记忆卡'}</summary>
     <form id="memoryCard29" data-edit="${esc(editing?.id)}"><div class="row"><label>学科<select name="subject">${options(
       subjects.map((x) => [x, x]),
       editing?.subject || topic || '语文',
     )}</select></label>
     <label>标题<input required name="title" maxlength="70" value="${val('title')}" placeholder="例如，民族交融的原因"></label></div>
     <label>原始材料<textarea required name="stem" rows="4" maxlength="5000" placeholder="粘贴原文或自己整理的笔记">${val('stem')}</textarea></label>
     <label>自测问题<input required name="q" maxlength="200" value="${esc(editing?.more[0])}" placeholder="合上材料后，能回答什么问题？"></label>
     <label>核对要点<textarea name="a" rows="2" maxlength="2000" placeholder="留空用原文核对">${esc(editing?.more[1])}</textarea></label>
     <label>换个情境问（选填）<input name="test" maxlength="300" value="${val('test')}"></label>
     <label>变式答案<input name="sol" maxlength="500" value="${val('sol')}"></label>
     <button class="green">保存记忆卡</button></form></details>
     <details><summary>方法来源与版权说明</summary><p>记忆方法训练参考 MemSTEP 记忆台。作者　<a href="https://www.douyin.com/user/MS4wLjABAAAA_IF9HDTMR88cAlhA55McFA8gZmVnA6Eo3yht2xr0jj-tCHvi6lXaUWHwU5EJWfxo" target="_blank" rel="noopener noreferrer">给带娃降点噪（抖音）</a></p><p>本技能（MemSTEP 记忆台）免费开源，可自由用于家庭辅导、教学与分享；转载或在其基础上二次开发时，请保留本说明并注明出处。</p></details>
     <section><h2>自建卡片 · ${own.length}</h2>${own.map((x) => summaryRow(x, 'inspect', '查看与编辑')).join('') || '暂无自建卡片，也可以直接用上面的课内材料。'}</section>
     ${items('card:')
       .filter((x) => x.archived)
       .map((c) => btn('restore', '恢复 · ' + c.title, c.id))
       .join('')}`
  }
  function report(d) {
    const from = day(1 - timeFilter)
    const rows = d.history
      .filter(
        (e) =>
          (!topic || topic === e.subject) &&
          (detail ? e.uid === detail : day(0, e.ts) >= from && day(0, e.ts) <= day()),
      )
      .reverse()
    const graded = rows.filter((x) => x.grade),
      unique = new Set(graded.map((x) => x.id))
    const tests = graded.filter((x) => ['test', 'review', 'transfer'].includes(x.type))
    const independent = (e) => e.grade === 'ok' && !e.help && !e.level29
    const over = graded.filter((x) => x.confidence === '高' && !independent(x))
    const gain = graded.filter(qualified37)
    const subjectList = [...new Set(graded.map((x) => x.subject))]
    const recent = log23.rows().filter((x) => x.date >= from && x.date <= day() && (!topic || x.subject === topic))
    const activity = `<h2>原答与依据 · ${rows.length} 条</h2>${rows.map(evidence).join('') || '<p>这个时段没有分步作答。试试「今日学习」，或选择其他日期范围。</p>'}`
    return `<div class="row report64">${detail ? btn('allReport', '返回全部报告') : subjectSelect(topic) + [1, 7, 28, 30].map((n) => btn('period', n === 1 ? '今日' : '近 ' + n + ' 天', n, n === timeFilter)).join('')}
     ${more64('报告工具',(detail?'':btn('week31','自然周复盘',0)+btn('subject33','分科回顾'))+btn('export','下载报告'))}</div>
   <div id="reportBody29">${!detail&&(!topic||topic==='数学')?window.familyMath7?.panel(from,day())||'':''}${design35.report(graded, independent)}<section class="prime29"><small>${detail ? '本课' : from + ' 至 ' + day()} · ${parent() ? '家长版' : '学生版'}</small>
   <h2>${parent() ? '本次辅导重点' : '我这次做到了什么'}</h2>
   <p>共练 ${unique.size} 项，检测和复测中独立完成 ${tests.filter(independent).length} / ${tests.length} 次。复述单列 ${graded.filter((x) => x.type === 'tell').length} 次。</p>
   ${gain.length ? `<p>${esc(feedback(d.index.get(gain[0].id) || { title: gain[0].title }, gain[0]))}</p>${btn('poster', '分享进步海报', posterKey37(gain[0]))}` : '<p>可以先从一次不看提示的复述开始。</p>'}
   ${over.length ? `<p>有 ${over.length} 次答题前很有把握，核对后还需要帮助。下次先说依据，再下结论。</p>` : ''}
   <small>独立完成按无提示的核对结果统计，含学生自评。正式掌握另按学科规则核实。同一材料只算一项。掌握程度按历次记录判断。仅打开页面不会计入独立完成。</small></section>
   ${subjectList
     .map((subject) => {
       const group = graded.filter((x) => x.subject === subject),
         latest = [
           ...new Map(
             group
               .slice()
               .reverse()
               .map((e) => [e.id, e]),
           ).values(),
         ]
       const need = latest.filter((e) => !independent(e)),
         good = latest.filter(independent)
       const counts = new Map()
       group.filter((e) => e.cause).forEach((e) => counts.set(e.cause, (counts.get(e.cause) || 0) + 1))
       const top = [...counts].sort((a, b) => b[1] - a[1])[0]
       const pick = need.at(-1) || good.at(-1)
       return `<section><h2>${esc(subject)}</h2>
      <p>${parent() ? '最近一次能独立完成' : '我可以自己完成'}　${esc(
        good
          .map((e) => e.title)
          .slice(-3)
          .join('、') || '还需要一次独立作答来确认',
      )}</p>
      ${
        need.length
          ? `<p>再练一次　${esc(
              need
                .map((e) => e.title)
                .slice(-3)
                .join('、'),
            )}</p>`
          : ''
      }
      ${top ? `<p>记录最多的难点　${esc(top[0])}，共 ${top[1]} / ${group.length} 次核对。${need.length ? '' : '最近一次已经独立完成。'}</p>` : ''}
      <p>${parent() ? '下次可以这样问' : '下次试一试'}　${esc(pick.cause ? causes[pick.cause][1] : prompts[subject])}</p>
      <div class="row">${btn('inspect', '查看「' + pick.title + '」', pick.id)}${btn('review', '再练一次', pick.id)}${parent() ? btn('addTomorrow', '安排明天', pick.id) : ''}</div></section>`
     })
     .join('')}
   ${insight(rows)}${detail ? '' : caseList31() + weekReport30(d, rows)}<section>${activity}</section></div>
   ${
     !detail
       ? `<section><h2>讲题记录 · ${recent.length} 条</h2><p>只保留了结果的旧记录，不补写原答。</p>
    ${recent
      .slice(0, 8)
      .map(
        (x) =>
          `<div class="entry29"><div>${esc(x.date + ' · ' + x.subject + ' · ' + x.ref + ' ' + (words[x.kind] || x.kind))}<small>${esc(x.source)}</small></div>${btn('inspect', '对应材料', x.book ? x.book + '_' + x.n : x.k)}</div>`,
      )
      .join('')}
    ${btn('route', '全部学习记录', 'records')}</section>`
       : ''
   }`
  }
  function fileDownload(name, text) {
    const a = document.createElement('a'),
      url = URL.createObjectURL(new Blob([text], { type: 'text/html;charset=utf-8' }))
    a.href = url
    a.download = name + '.html'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }
  function exportHtml(body, title) {
    const copy = body.cloneNode(true)
    const walk = document.createTreeWalker(copy, NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) walk.currentNode.nodeValue = guard29.clean(walk.currentNode.nodeValue)
    copy.querySelectorAll('button,form,input,select,nav').forEach((e) => e.remove())
    copy.querySelectorAll('details').forEach((e) => (e.open = true))
    fileDownload(
      title + '-' + day(),
      `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title><style>body{max-width:760px;margin:40px auto;padding:0 18px;font:17px/1.7 system-ui;color:#193732;overflow-wrap:anywhere}details,section{border-top:1px solid #cadbd6;padding:14px 0}p{white-space:pre-wrap}summary,h2{color:#10634f;font-weight:650}details{break-inside:avoid}</style><h1>${esc(title)}</h1>${copy.innerHTML}</html>`,
    )
  }

  let span = 1,
    light = false
  function prepRows(d, n) {
    const list = activeList(d),
      used = new Set(),
      rows = []
    for (let i = 1; i <= n; i++) {
      const date = day(i)
      let free = capacity30(date).free
      if (free <= 0) continue
      const due = list
        .filter((c) => c.when && c.when <= date && !used.has(c.id))
        .sort((a, b) => a.when.localeCompare(b.when) || a.level - b.level)
      const fresh = list.find((c) => !used.has(c.id) && !c.when && !c.last)
      const picks = light ? [due[0] || fresh] : [...due.slice(0, 2), fresh]
      for (const c of picks.filter(Boolean)) {
        const cost = minutes30(c.when ? '复习' : '新课')
        if (!c.tasks.length && cost > free) continue
        if (!c.tasks.length) free -= cost
        used.add(c.id)
        rows.push({ c, date, kind: c.when ? (c.cause ? '错题回看' : '间隔复习') : '新课' })
      }
    }
    return rows
  }
  function prep(d) {
    const rows = prepRows(d, span)
    const assigned = activeList(d)
      .flatMap((c) => c.tasks.map(([, t]) => ({ c, t })))
      .filter((x) => x.t.date)
      .sort((a, b) => a.t.date.localeCompare(b.t.date))
    return `<div class="row">${subjectSelect(topic)}${btn('route', '打开日历', 'calendar')}${btn('route', '任务看板', 'board')}</div>
     <section><h2>已安排的学习任务</h2>
     ${
       assigned
         .slice(0, 10)
         .map(
           ({ c, t }) =>
             `<div class="entry29"><div><b>${esc(display(c))}</b><small>${esc(t.date)}　${esc(t.kind29)}</small></div>${btn(t.kind29 === '新课' ? 'start' : t.kind29 === '变式复练' ? 'transfer' : 'review', '开始', c.id)}</div>`,
         )
         .join('') || '还没有学习安排。'
     }</section>
     ${
       parent()
         ? `<section><h2>本次收尾</h2><div id="bundle29">${bundleUI()}</div>${archives30()}</section>
     <section><h2>评估与间隔</h2><p>可先讲解和练习，确认后再根据记录判断正式掌握。证据星按独立练习规则另计。</p>
     ${(topic ? [topic] : subjects).map(configForm).join('')}
     <form id="spacing29"><label>下次复习间隔（天）<input name="days" value="${(db().spacing || [1, 3, 7, 14, 30]).join(', ')}"></label><small>按家庭节奏调整，从下次检测起生效。隔周保持仍需至少 7 天。</small><button>保存间隔</button></form></section>
     ${week30()}<section><div class="row"><h2>备课草稿</h2>${btn('span', '明天', '1', span === 1)}${btn('span', '未来七天', '7', span === 7)}
     <label><input type="checkbox" data-change29="light" ${light ? 'checked' : ''}> 每天轻量一项</label></div>
     <p>优先处理到期复习，再选一项新内容。展开查看提问、复测和答案，勾选后可调整日期。已安排的题请在日历里改期。</p>
     <label><input type="checkbox" data-change29="auto" ${db().auto !== false ? 'checked' : ''}> 核对检测结果后自动安排下次复习</label>
     <p class="sub29">独立完成后，按连续答对的不同学习日，分别间隔 ${(db().spacing || [1, 3, 7, 14, 30]).join('、')} 天。需要帮助时改为次日回看。关闭后保留现有日程。</p>
     ${
       rows.length
         ? `<form id="plan29"><div id="sheet29">${rows
             .map(({ c, date, kind }) => {
               const p = pair(c, 'test'),
                 extra = pair(c, 'transfer'),
                 exists = c.tasks.length > 0
               return `<div class="plan29" data-card29="${esc(c.id)}" data-kind29="${kind}">
        <div class="row"><label><input type="checkbox" name="pick" ${exists ? 'disabled' : 'checked'}> ${esc(display(c))} · ${kind} · ${minutes30(kind)} 分钟</label>
        <input type="date" aria-label="安排日期" required min="${day()}" value="${exists ? esc(c.tasks[0][1].date) : date}" ${exists ? 'disabled' : ''}>
        <small>${exists ? '已安排' : '建议 ' + date} · ${esc(c.ref)}</small></div>
        <details><summary>课前提问和检测 · ${c.video.length} 个本机视频</summary>
        <p>先问　${esc(c.ask || prompts[c.subject])}</p><p>复述　${esc(pair(c, 'tell').q)}</p>
        <p>检测　${esc(p?.q || '还缺检测题，请补充材料。')}</p>
        ${extra ? `<p>变式　${esc(extra.q)}</p>` : ''}
        <details class="answers29"><summary>家长核对要点</summary><p>${esc(p?.a)}${extra ? '\n变式　' + esc(extra.a) : ''}</p><p>${esc(explainReason(c))}</p></details>
        </details></div>`
             })
             .join('')}</div>
     <div class="row"><button class="green">加入学习日历</button>${btn('sheet', '下载练习单')}${btn('keySheet', '下载带答案备课单')}</div></form>`
         : '没有新的备课建议，可以在知识地图里手动安排。'
     }</section>`
         : '<p>日程由家长安排，也可以从今日学习开始。</p>'
     }`
  }
  const posterKey37 = (e) => 'ev:' + e.uid + ':' + e.seq
  const qualified37 = (x) => x && pass31(x) && x.answer?.trim() && ['test', 'transfer', 'review'].includes(x.type)
  function poster(id) {
    const list = attempts().filter(qualified37)
    const e = list.find((x) => posterKey37(x) === id)
    if (!e) return announce('有独立完成的检测记录后就可以生成海报。')
    medals37.learn(e, list.slice(0, list.indexOf(e) + 1).filter((x) => x.subject === e.subject).length, day(0, e.ts))
  }

  function show(key) {
    const d = build()
    if (key !== 'atlas29') focusId = ''
    if (key !== tab) panel30 = ''
    shell(
      key,
      panel30.endsWith('33')
        ? frame33(d)
        : panel30.endsWith('31')
          ? panel31(d)
          : panel30
            ? workspace30(d)
            : key === 'study'
              ? current()
                ? sessionView(current(), d)
                : daily(d)
              : { atlas29: atlas, mem29: memory, analysis29: report, prep29: prep }[key](d),
    )
    fresh38 = false
  }
  function submit(f) {
    if (guard29.blocked) return guard29.crisis()
    if (f.hasAttribute('data-f33')) return send33(f)
    if (f.hasAttribute('data-f31')) return submit31(f)
    if (f.hasAttribute('data-f30')) return form30(f)
    if (f.id === 'respond29') {
      const s = current(),
        raw = $('draft29').value.trim(),
        value = guard29.clean(raw)
      if (guard29.blocked || guard29.boundary(raw)) return
      if (!s || s.reveal || s.pause29) return
      if (
        !value ||
        value.includes('〔已隐去〕') ||
        value.length > 2500 ||
        !/[\p{L}\p{N}]/u.test(value) ||
        /^(.)\1{3,}$/u.test(value)
      )
        return announce('请先写下自己的想法，暂时不会也可以直接选「暂时想不出」。')
      const step = s.steps[s.step],
        c = build().index.get(step.id)
      if (step.type === 'tell' && value.replace(/[^\p{L}\p{N}]/gu, '').length < 4)
        return announce('请用一句话说出做法和理由。')
      if (
        step.type === 'transfer' &&
        (value.replace(/\s/g, '').length < 5 || value === c.more?.[0] || value === c.test)
      )
        return announce('请写出结果和关键依据，方便复核。')
      Object.assign(s, { text: value, reveal: true, prompt: pair(c, step.type) })
      patch({ session: s })
      show('study')
      return
    }
    if (f.id === 'plan29' && parent()) {
      if (!guard29.saved()) return guard29.consent(() => (guard29.saved() ? submit(f) : announce('临时学习不写日历。')))
      return publish30(f, build())
    }
    const values = Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, v.trim()]))
    if (f.hasAttribute('data-rules29') || ['node29', 'hyp29', 'feel29', 'spacing29'].includes(f.id))
      return configSubmit(f, values)
    if (f.id === 'memStart29') {
      if (guard29.boundary(values.clue || '')) return
      return start(
        values.card,
        'memory',
        memoryMode,
        +values.method || 0,
        false,
        values.structure
          ? { structure: values.structure, predict: +values.predict, clue: guard29.clean(values.clue) }
          : null,
      )
    }
    if (f.id === 'memoryCard29') {
      if (!guard29.saved() && !guard29.visitor) return guard29.consent(() => submit(f))
      if (Object.values(values).some((x) => guard29.boundary(x))) return
      for (const k in values) values[k] = guard29.clean(values[k])
      const { subject, title, stem, q, a, test, sol } = values
      if (!title || !stem || !q) return announce('请填写标题、材料和自测问题，不能只填空格。')
      if (!!test !== !!sol || test === q) return announce('请同时填写变式题和答案，并让变式与原题不同。')
      const old = f.dataset.edit
      if (old && current()?.steps.some((x) => x.id === old)) return announce('这张卡正在学习中，结束后再修改。')
      if (
        items('card:').some(
          (x) => !x.archived && x.id !== old && x.subject === subject && x.stem === stem && x.more[0] === q,
        )
      )
        return announce('已保存过相同材料和问题，请直接选择这张卡。')
      const id = old && !attempts().some((x) => x.id === old) ? old : 'card:' + crypto.randomUUID()
      if (old && old !== id) archive(old, true)
      const item = {
        id,
        custom: true,
        subject,
        title,
        ref: '自建记忆卡',
        section: '我的记忆卡',
        bookName: '自备材料',
        stem,
        steps: stem.split(/\n+/),
        ask: q,
        hint: stem.slice(0, 12) + '…',
        final: stem,
        more: [q, a || stem],
        test,
        sol,
        video: [],
        archived: false,
      }
      patch({ [id]: item })
      pointer = id
      topic = subject
      memoryMode = 0
      detail = ''
      lastNotice = '记忆卡已保存。' + (old && old !== id ? '原记录保留在旧卡中。' : '')
      show('mem29')
    }
  }
  function archive(id, v) {
    const c = db()[id]
    if (!c?.custom) return
    if (v && current()?.steps.some((x) => x.id === id)) return announce('正在学习中，请先结束本课。')
    if (v && guard29.saved())
      for (const t of Object.values(visibleTasks73())) if (t?.guide29 === id && t.status !== 2) t.archived = true
    patch({ [id]: { ...c, archived: v } })
  }
  function change(el) {
    const k = el.dataset.change29,
      v = el.value,
      s = current()
    if (el.hasAttribute('data-sub33')) return openPanel30('subject33', v)
    if (el.hasAttribute('data-reason33')) {
      const { miss, strategy } = el.form.elements
      $('reason33').innerHTML = miss.value ? coachCard33(miss.value, strategy.value) : ''
      return
    }
    if (el.hasAttribute('data-guide31')) $('guide31').innerHTML = guide31(v)
    if (el.hasAttribute('data-pick31')) return source31(el)
    if (el.id === 'import30') return import30(el.files[0])
    if (el.form?.id === 'check30') {
      const p = db()['paper30:' + sheet30],
        r = p?.rows[+el.name.slice(1)]
      if (r && parent() && !p.reviewed) {
        r[el.name.startsWith('m') ? 'draftMark' : 'draftCause'] = el.value
        remember30(p)
      }
      return
    }
    if (k === 'make30') {
      topic = v
      show(tab)
      return
    }
    if (k === 'structure') {
      const method = el.form.elements.method
      method.value = suggested[methodsByType.indexOf(v)]
      change(method)
      return
    }
    if (['confidence', 'cause', 'method', 'actual'].includes(k) && s) {
      s[k] = k === 'method' ? +v : v
      patch({ session: s })
      if (k === 'method') show('study')
      return
    }
    if (k === 'tech') {
      $('tech29').textContent = methods[+v][1]
      return
    }
    if (k === 'auto' && parent()) {
      if (!guard29.saved()) return guard29.consent(() => (guard29.saved() ? change(el) : show(tab)))
      patch({ auto: el.checked })
      return announce(el.checked ? '已开启自动排期。' : '已关闭自动排期，原任务继续保留。')
    }
    if (k === 'light') light = el.checked
    else if (k === 'subject') {
      topic = v
      filter = ''
      pointer = detail = ''
      limit = 24
    } else if (k === 'state') {
      mapState = v
      limit = 24
    } else if (k === 'pickCard') pointer = v
    else return
    show(tab)
  }
  function input(el) {
    if (el.form?.hasAttribute('data-draft31') && !el.hasAttribute('data-pick31')) return draft31(el.form)
    if (el.hasAttribute('data-answer30')) return draftAnswer30(el)
    if (el.id === 'draft29' && current() && !current().reveal) {
      if (guard29.blocked || guard29.boundary(el.value)) {
        el.value = ''
        current().text = ''
        patch({ session: current() })
        $('draftNote29').textContent = '本次输入未保留'
        return
      }
      current().text = guard29.clean(el.value)
      patch({ session: current() })
      $('draftNote29').textContent = '草稿已暂存'
    }
    if (el.id === 'filter29') {
      filter = el.value
      limit = 24
      $('list29').innerHTML = mapList(activeList(build()))
    }
  }
  function launchTask(t) {
    if (!build().index.has(t.guide29)) return tip('这份材料已收起或移除，请先恢复材料。')
    guard29.ready(() => {
      if (current()) return to('study')
      const variant = t.kind29 === '变式复练'
      start(t.guide29, variant ? 'memory' : t.kind29 === '新课' ? 'start' : 'review', variant ? 4 : 0, undefined, true)
      if (guard29.saved() && current()?.id === t.guide29 && !t.status) {
        t.status = 1
        save()
      }
    })
  }
  function dispatch(op, id, b) {
    if (submitting38) return
    if (op === 'wall38') return medals37.reveal38(+id)
    const s = current()
    if (guard29.blocked) return guard29.crisis()
    if (op.endsWith('33')) return action33(op, id)
    if (op.endsWith('31')) return action31(op, id)
    if (op.endsWith('30')) return process30(op, id)
    if (['inspect', 'route', 'lessonReport', 'memorise'].includes(op)) panel30 = ''
    if (op === 'transfer') return start(id, 'memory', 4)
    if (op === 'packed') return packed(id)
    if (op === 'prebuild') return bundle(db().result)
    if (['rest', 'carry', 'reduce', 'reduceAsk', 'feel'].includes(op)) return loadActions(op, s, id)
    if (op === 'checkEvidence' && parent() && guard29.saved()) {
      patch({ ['checked:' + id]: Date.now() })
      lastNotice = '家长核对已记录，已按本学科规则重新判断。'
      return show(tab)
    }
    if (op === 'privacy') return guard29.consent(() => show(tab), true)
    if (op === 'route') {
      if (id === 'atlas29') focusId = ''
      return to(id)
    }
    if (['start', 'review', 'light'].includes(op)) return start(id, op)
    if (['video', 'diagram', 'resume', 'source'].includes(op)) return openResource(build().index.get(id), op)
    if (op === 'inspect') {
      focusId = id
      return to('atlas29')
    }
    if (op === 'backMap' || op === 'reset' || op === 'due') {
      focusId = ''
      if (op !== 'backMap') {
        filter = ''
        limit = 24
        mapState = op === 'due' ? 'due' : ''
        if (op === 'reset') topic = ''
      }
      return to('atlas29')
    }
    if (op === 'more') {
      limit += 24
      $('list29').innerHTML = mapList(activeList(build()))
      return
    }
    if (op === 'memorise' || op === 'editCard') {
      pointer = id
      topic = build().index.get(id)?.subject || ''
      detail = op === 'editCard' ? id : ''
      memoryMode = 0
      openPath13('mem29')
      if (detail) $('add29')?.scrollIntoView()
      return
    }
    if (op === 'newCard')
      return guard29.consent(() => {
        detail = 'new'
        show(tab)
        $('add29').scrollIntoView()
      })
    if (op === 'retire' || op === 'restore') {
      archive(id, op === 'retire')
      pointer = ''
      return to('mem29')
    }
    if (op === 'mode') {
      memoryMode = +id
      pointer = ''
      return show(tab)
    }
    if (op === 'span') {
      span = +id
      return show(tab)
    }
    if (op === 'lessonReport') {
      topic = ''
      detail = id
      return openPath13('analysis29')
    }
    if (op === 'allReport') {
      detail = ''
      return show(tab)
    }
    if (op === 'period') {
      timeFilter = +id
      return show(tab)
    }
    if (op === 'poster') return poster(id)
    if (op === 'dismiss') {
      patch({ result: { ...db().result, dismissed: true } })
      return show(tab)
    }
    if (op === 'export') return exportHtml($('reportBody29'), '学情报告')
    if (op === 'sheet' || op === 'keySheet') {
      const body = $('sheet29').cloneNode(true)
      if (op === 'sheet') body.querySelectorAll('.answers29').forEach((x) => x.remove())
      return exportHtml(body, op === 'sheet' ? '课前练习' : '家长备课单')
    }
    if (op === 'addTomorrow' && parent()) {
      if (!guard29.saved())
        return guard29.consent(() => (guard29.saved() ? dispatch(op, id) : announce('临时学习不写日历。')))
      if (!schedule(build().index.get(id), day(1))) return announce('这项明天已安排过，调整时间请到日历。')
      save()
      calendar26.reveal('tasks')
      return announce('已安排在明天，打开学习日历即可查看。')
    }
    if (!s) return
    if (op === 'pause') return to('dashboard')
    if (op === 'leave' || op === 'stop') {
      if (!confirm('结束本次学习？已核对的记录会保留，未提交的草稿会清除。')) return
      intervention30(s, 'leave')
      patch({ session: null })
      return show('study')
    }
    if (op === 'intro' || op === 'fixed' || op === 'skip') return advance(s)
    if (op === 'grade') return record(s, id)
    if (op === 'read') return record(s, '')
    if (op === 'hint') {
      s.help = true
      s.level29 = Math.min(5, 1 + (s.level29 || 0))
    }
    if (op === 'step') s.show++
    if (op === 'stuck') {
      Object.assign(s, { stuck: true, text: s.text?.trim() || '暂时想不出', help: true, reveal: true })
      return record(s, 'retry')
    }
    patch({ session: s })
    show(tab)
  }
  // Every graph is computed here from its slider value. No media or services required.
  const figures34 = (() => {
    const ink = '#24423e',
      teal = '#106955',
      orange = '#b04e1b',
      muted = '#59736e',
      blue = '#345f9a',
      soft = '#c5d8d2'
    const n = (x) => +x.toFixed(2),
      seq = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('')
    function line(x, y, u, v, c = ink, w = 3, dash = '') {
      return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash || 'none'}" stroke-linecap="round"/>`
    }
    const txt = (x, y, s, c = ink, size = 22) =>
      `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="600" fill="${c}">${esc(s)}</text>`
    const dot = (x, y, c = teal, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
    const box = (x, y, w, h, c = teal) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${c}"/>`
    const pt = (x, y, a, r) => [x + r * Math.cos((a * Math.PI) / 180), y - r * Math.sin((a * Math.PI) / 180)]
    function ray(x, y, a, r, c, s) {
      return line(x, y, ...pt(x, y, a, r), c, 4) + (s ? txt(...pt(x, y + 7, a, r + 20), s, c) : '')
    }
    function arc(x, y, r, a, b, c) {
      return `<path d="M${pt(x, y, a, r).join(' ')} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 0 ${pt(x, y, b, r).join(' ')}" fill="none" stroke="${c}" stroke-width="4"/>`
    }
    const scale = () =>
      line(32, 148, 567, 148) +
      line(553, 140, 567, 148) +
      line(553, 156, 567, 148) +
      seq(13, (i) => line(60 + 40 * i, 139, 60 + 40 * i, 156) + txt(60 + 40 * i, 188, i - 6, muted, 19))
    const bracket = (x, u, y, s, c) =>
      line(x, y, u, y, c) + line(x, y - 7, x, y + 7, c) + line(u, y - 7, u, y + 7, c) + txt((x + u) / 2, y - 17, s, c)
    const data = []

    function add(id, book, ch, level, name, tags, axis, min, max, init, step, plot) {
      data.push({ id, book, ch, level, name, tags, axis, min, max, init, step, plot })
    }
    const season34 = (i) => Math.cos(((i - 6) * Math.PI) / 6)
    const temps34 = (i) => Math.round(18 + 8 * season34(i))
    const rain34 = (i) => Math.round(55 - 50 * season34(i))
    add(
      'abs',
      'math',
      1,
      0,
      '数轴、相反数与绝对值',
      '有理数 正负数 原点 大小比较 距离',
      '点 P 的坐标',
      -6,
      6,
      -3,
      0.5,
      (x) => {
        let a = 300 + 40 * x,
          b = 300 - 40 * x
        return [
          scale() +
            line(300, 131, a, 131, teal, 6) +
            dot(b, 148, orange) +
            dot(a, 148) +
            txt(a, 104, 'P') +
            (x ? txt(b, 223, 'Q', orange) : '') +
            txt(300, 51, `|${x}| = ${Math.abs(x)}`, teal, 30),
          `P 的相反数是 ${-x}，P 到原点的距离是 ${Math.abs(x)}。`,
        ]
      },
    )
    add('sum', 'math', 2, 0, '有理数加法的方向', '有理数的运算 负数 减法 左移 右移', '第二个加数', -4, 7, 4, 1, (x) => {
      const end = 220 + 40 * x,
        h = Math.sign(x) * 10
      return [
        scale() +
          line(300, 127, 220, 127, blue, 5) +
          line(220, 127, 220, 88, soft) +
          line(220, 88, end, 88, orange, 5) +
          (x ? line(end - h, 81, end, 88, orange) + line(end - h, 95, end, 88, orange) : '') +
          line(end, 88, end, 148, orange, 2, '5 5') +
          dot(end, 148, orange) +
          txt(300, 48, `−2 + (${x}) = ${x - 2}`, ink, 27),
        `从 −2 ${x === 0 ? '不移动' : (x < 0 ? '向左' : '向右') + '走 ' + Math.abs(x) + ' 格'}，终点是 ${x - 2}。`,
      ]
    })
    add('bits', 'math', 3, 1, '二进制怎样进位', '进位制 十进制 逢二进一 综合与实践', '十进制数', 0, 31, 7, 1, (x) => {
      const weights = [16, 8, 4, 2, 1]
      return [
        txt(300, 46, '位权从右往左依次翻倍', muted) +
          seq(5, (i) => {
            const on = x & weights[i]
            return (
              box(62 + i * 98, 77, 84, 92, on ? teal : '#e7efeb') +
              txt(104 + i * 98, 137, on ? 1 : 0, on ? 'white' : muted, 40) +
              txt(104 + i * 98, 210, weights[i], muted)
            )
          }),
        `${weights.filter((y) => x & y).join(' + ') || '0'} = ${x}，写成二进制是 ${x.toString(2)}。`,
      ]
    })
    add('expr', 'math', 4, 0, '用字母表示周长', '代数式 求值 长方形', '长 x', 2, 10, 5, 1, (x) => {
      const w = x * 45
      return [
        box(300 - w / 2, 82, w, 90, '#d7eae0') +
          line(300 - w / 2, 82, 300 + w / 2, 82, teal, 5) +
          line(300 - w / 2, 172, 300 + w / 2, 172, teal, 5) +
          txt(300, 59, 'x = ' + x, teal) +
          txt(325 + w / 2, 134, 2) +
          txt(300, 225, `2x + 4 = ${2 * x + 4}`, ink, 26),
        '长增加 1，周长增加 2。',
      ]
    })
    add('terms', 'math', 5, 0, '整式加减与合并同类项', '系数 单项式 多项式', '再添几组 x', 0, 5, 2, 1, (x) => {
      return [
        txt(300, 52, `3x + 2 + ${x}x`, ink, 27) +
          seq(3 + x, (i) => box(48 + i * 52, 86, 43, 92, i < 3 ? teal : blue) + txt(69 + i * 52, 140, 'x', 'white')) +
          seq(2, (i) => box(476 + i * 47, 135, 40, 43, orange) + txt(496 + i * 47, 164, 1, 'white')) +
          txt(300, 234, `= ${3 + x}x + 2`, teal, 27),
        '常数 2 不能合进 x 项。',
      ]
    })
    add('balance', 'math', 6, 1, '一元一次方程与天平', '解方程 等式 两边 移项', '两边同时减去', 0, 4, 0, 1, (x) => {
      return [
        txt(300, 42, `2x${x === 4 ? '' : ' + ' + (4 - x)} = ${12 - x}`, ink, 28) +
          seq(2, (i) => box(56 + i * 49, 91, 44, 80) + txt(78 + i * 49, 139, 'x', 'white')) +
          seq(4 - x, (i) => box(166 + (i % 2) * 39, 136 - 40 * Math.floor(i / 2), 34, 35, orange)) +
          seq(12 - x, (i) => box(347 + (i % 6) * 35, 136 - 40 * Math.floor(i / 6), 31, 35, orange)) +
          line(35, 179, 565, 179, ink, 5) +
          line(300, 179, 260, 230) +
          line(300, 179, 340, 230) +
          line(260, 230, 340, 230),
        x === 4 ? '2 份 x 对应 8 个小块，每份是 4。' : '两边各拿走 ' + x + ' 个，等式仍成立。',
      ]
    })
    add(
      'mid',
      'math',
      7,
      1,
      '线段中点与动点',
      '中点模型 线段长度 MN AB 几何图形初步 中点距离',
      'AC 长度（厘米）',
      2,
      12,
      8,
      0.5,
      (x) => {
        const M = 55 + x * 17.5,
          C = 55 + x * 35,
          N = M + 245
        return [
          bracket(55, 545, 55, 'AB = 14', muted) +
            line(55, 124, 545, 124) +
            line(M, 124, N, 124, teal, 8) +
            [55, M, C, N, 545]
              .map((u, i) => dot(u, 124, i === 2 ? orange : ink) + txt(u, 161, 'AMCNB'[i], i === 2 ? orange : ink))
              .join('') +
            bracket(M, N, 224, 'MN = 7', teal),
          `MC = ${x / 2}，CN = ${(14 - x) / 2}，合起来始终是 7 厘米。`,
        ]
      },
    )
    add('bisect', 'math', 7, 2, '两条角平分线的夹角', '角度 平分角 几何类比', '∠BOD（度）', 16, 84, 40, 2, (x) => {
      const E = (100 + x) / 2,
        F = x / 2
      return [
        ray(183, 223, 100, 175, ink, 'A') +
          ray(183, 223, 0, 185, ink, 'B') +
          ray(183, 223, x, 162, orange, 'D') +
          ray(183, 223, E, 191, teal, 'E') +
          ray(183, 223, F, 191, teal, 'F') +
          arc(183, 223, 75, F, E, teal) +
          txt(160, 251, 'O') +
          txt(470, 78, '∠EOF', muted) +
          txt(470, 137, '50°', teal, 46),
        `∠EOD = ${E - x}°，∠DOF = ${F}°，两角相加仍为 50°。`,
      ]
    })

    add('clock', 'math', 7, 1, '钟面角与时针的移动', '钟表 角度 九点半 时钟', '9 点过几分', 0, 60, 30, 1, (x) => {
      const h = 180 - x / 2,
        m = 90 - 6 * x,
        a = Math.abs(h - m) % 360,
        b = Math.min(a, 360 - a)
      return [
        seq(60, (i) => line(...pt(188, 136, i * 6, 111), ...pt(188, 136, i * 6, i % 5 ? 107 : 100), muted, 2)) +
          seq(12, (i) => txt(...pt(188, 143, 90 - 30 * i, 84), i || 12, ink, 18)) +
          ray(188, 136, h, 62, teal) +
          ray(188, 136, m, 93, orange) +
          dot(188, 136) +
          txt(435, 107, x === 60 ? '10:00' : '09:' + String(x).padStart(2, '0'), ink, 30) +
          txt(435, 170, b + '°', teal, 42),
        '时针转过 ' + x / 2 + '°，分针转过 ' + 6 * x + '°。',
      ]
    })
    add('deg', 'math', 7, 0, '度、分、秒怎样进位', '度分秒 小数度 换算 角度', '增加的角分', 0, 90, 20, 1, (x) => {
      const d = 12 + Math.floor((40 + x) / 60),
        m = (40 + x) % 60
      return [
        txt(300, 53, `12°40′ + ${x}′`, ink, 27) +
          seq(60, (i) => box(61 + i * 8, 111, 6, 38, i < m ? teal : soft)) +
          txt(65, 181, '0′', muted) +
          txt(536, 181, '60′', muted) +
          txt(300, 227, `${d}°${m}′`, teal, 30),
        '每 60′ 换成 1°，每 60″ 换成 1′。',
      ]
    })
    add('short', 'math', 7, 0, '两点之间线段最短', '折线 路线 弯路 直路 怎样走', '弯折高度', 0, 4, 3, 0.25, (x) => {
      const y = 209 - 39 * x
      return [
        line(105, 209, 495, 209, teal, 5) +
          line(105, 209, 300, y, orange) +
          line(300, y, 495, 209, orange) +
          dot(300, y, orange) +
          txt(300, y - 17, 'C', orange) +
          txt(105, 243, 'A') +
          txt(495, 243, 'B') +
          txt(300, 243, '10', teal),
        `经 C 的路程${x ? '约为 ' : '为 '}${n(2 * Math.hypot(5, x))}，${x ? '比直走更长。' : '和直走一样长。'}`,
      ]
    })
    add(
      'track',
      'math',
      8,
      2,
      '跑道外圈要前移多远',
      '运动场 运动会 跑道 圆周长 综合与实践',
      '两条跑线间距（米）',
      1,
      6,
      2,
      0.5,
      (x) => {
        const oval = (r, c) =>
          `<rect x="${165 - r}" y="${134 - r}" width="${270 + 2 * r}" height="${2 * r}" rx="${r}" stroke="${c}" stroke-width="5" fill="none"/>`
        return [
          oval(60, teal) + oval(60 + x * 8, orange) + txt(300, 143, '相差 ' + 2 * x + 'π 米', ink, 26),
          `外圈比内圈多约 ${n(2 * Math.PI * x)} 米，等距离比赛时外圈起点要前移。`,
        ]
      },
    )
    add(
      'rain',
      'geo',
      1,
      0,
      '读气温曲线与降水柱',
      '天气与气候 地中海气候 夏干冬雨 降水量 气候类型 月份',
      '月份',
      1,
      12,
      7,
      1,
      (x) => {
        const T = Array.from({ length: 12 }, (_, i) => temps34(i)),
          R = T.map((_, i) => rain34(i))
        return [
          txt(148, 33, T[x - 1] + ' °C', orange, 26) +
            txt(450, 33, R[x - 1] + ' mm', blue, 26) +
            seq(
              4,
              (i) =>
                line(62, 215 - i * 50, 536, 215 - i * 50, soft, 1) +
                txt(36, 221 - i * 50, 10 * i, orange, 18) +
                txt(565, 221 - i * 50, 40 * i, blue, 18),
            ) +
            seq(
              12,
              (i) =>
                box(71 + 39 * i, 215 - R[i] * 1.25, 25, R[i] * 1.25, i + 1 === x ? blue : '#b7d3e9') +
                txt(83 + 39 * i, 248, i + 1, i + 1 === x ? blue : ink, 19),
            ) +
            seq(11, (i) => line(83 + 39 * i, 215 - 5 * T[i], 122 + 39 * i, 215 - 5 * T[i + 1], orange)) +
            dot(83 + (x - 1) * 39, 215 - 5 * T[x - 1], orange, 8),
          `${x} 月平均气温 ${T[x - 1]} °C，降水量 ${R[x - 1]} 毫米。`,
        ]
      },
    )
    add(
      'hill',
      'geo',
      1,
      1,
      '海拔与气温变化',
      '天气与气候 海拔高度 地形 纬度 山地',
      '海拔（米）',
      0,
      4000,
      1800,
      100,
      (x) => {
        const u = 64 + x / 16,
          v = 227 - x / 22,
          t = n(26 - x * 0.006)
        return [
          '<path d="M64 227 L314 45 L506 227 Z" fill="#d7eae0"/>' +
            line(64, 227, 314, 45, teal) +
            line(u, v, 428, v, orange, 2, '5 6') +
            dot(u, v, orange, 8) +
            txt(504, v + 6, t + ' °C', orange, 23) +
            txt(170, 52, x + ' m', teal, 26),
          '估计比山脚低 ' + n(26 - t) + ' °C。实际气温还会受天气等因素影响。',
        ]
      },
    )
    add(
      'hemisphere',
      'geo',
      2,
      1,
      '南北半球的季节',
      '地球运动 昼夜长短 公转 正午太阳高度 夏至 冬至',
      '月份',
      1,
      12,
      6,
      1,
      (x) => {
        const lat = 23.44 * Math.cos(((x - 6) * Math.PI) / 6),
          y = 135 - 101 * Math.sin((lat * Math.PI) / 180)
        return [
          dot(339, 135, '#dbeae7', 101) +
            seq(
              3,
              (i) =>
                line(249, 95 + 40 * i, 429, 95 + 40 * i, i === 1 ? teal : muted, 2, '5 5') +
                txt(506, 102 + 40 * i, ['北回归线', '赤道', '南回归线'][i], ink, 19),
            ) +
            txt(339, 62, '北') +
            txt(339, 222, '南') +
            line(73, y, 249, y, orange, 4) +
            dot(73, y, orange, 23) +
            dot(249, y, orange, 6) +
            txt(146, 55, x + ' 月', orange, 27),
          '直射纬度约为 ' +
            (Math.abs(lat) < 0.01 ? '0°' : (lat > 0 ? '北纬' : '南纬') + n(Math.abs(lat)) + '°') +
            '，南北半球季节相反。',
        ]
      },
    )
    add('cells', 'bio', 1, 1, '数量的倍增', '数量变化 翻倍 指数', '翻倍次数', 0, 6, 3, 1, (x) => {
      return [
        seq(2 ** x, (i) => box(59 + (i % 8) * 39, 26 + Math.floor(i / 8) * 27, 26, 17, i % 2 ? blue : teal)) +
          txt(464, 113, '第 ' + x + ' 轮', muted) +
          txt(464, 168, 2 ** x + ' 个', teal, 36),
        '连续翻倍 ' + x + ' 次，数量为 2 的 ' + x + ' 次方。',
      ]
    })
    // Later grades live in a separate collection, never in the grade-seven syllabus.
    add(
      'ineq',
      'extra',
      1,
      1,
      '不等式两边除以负数',
      '含字母系数的一元一次不等式 变号 分类 解集 数轴',
      '系数 k',
      -4,
      4,
      -2,
      1,
      (k) => {
        if (!k) return [scale() + txt(300, 66, '0x > 4　无解', orange, 28), '0 乘任何数都是 0，不能除以 0。']
        const a = 300 + 160 / k,
          u = k > 0 ? 563 : 38,
          d = Math.sign(k) * 11,
          y = 93
        return [
          scale() +
            txt(300, 44, k + 'x > 4', ink, 26) +
            line(a, y, a, 148, muted, 2, '4 4') +
            line(a, y, u, y, teal, 5) +
            line(u - d, y - 7, u, y, teal) +
            line(u - d, y + 7, u, y, teal) +
            dot(a, y, teal, 9) +
            dot(a, y, 'white', 5) +
            txt(300, 237, 'x ' + (k > 0 ? '>' : '<') + ' ' + (4 % k ? '4/(' + k + ')' : 4 / k), teal, 27),
          k > 0 ? '同除以正数，不等号方向保持不变。' : '同除以负数，不等号方向改变。',
        ]
      },
    )
    add(
      'overlap',
      'extra',
      1,
      2,
      '不等式组的公共部分',
      '解集 交集 数轴 一元一次不等式组 端点',
      '右边界 a',
      -4,
      5,
      3,
      1,
      (x) => {
        const a = 300 + 40 * x
        return [
          scale() +
            txt(300, 32, `x ≥ −2　且　x < ${x}`) +
            line(220, 63, 555, 63, blue, 5) +
            dot(220, 63, blue, 7) +
            line(220, 63, 220, 148, blue, 2, '5 4') +
            line(40, 108, a, 108, orange, 5) +
            line(a, 108, a, 148, orange, 2, '5 4') +
            dot(a, 108, orange, 8) +
            dot(a, 108, 'white', 4) +
            (x > -2
              ? line(220, 148, a, 148, teal, 7) +
                dot(220, 148, teal, 8) +
                dot(a, 148, teal, 9) +
                dot(a, 148, 'white', 5)
              : '') +
            txt(300, 237, x > -2 ? '−2 ≤ x < ' + x : '无解', teal, 26),
          x > -2 ? '绿色部分同时满足两个条件。' : '两条范围没有重叠的取值。',
        ]
      },
    )
    function plane() {
      return (
        seq(17, (i) => line(76 + i * 28, 23, 76 + i * 28, 247, soft, 1)) +
        seq(9, (i) => line(76, 23 + 28 * i, 524, 23 + 28 * i, soft, 1)) +
        line(60, 135, 540, 135, ink, 2) +
        line(300, 256, 300, 13, ink, 2) +
        txt(557, 143, 'x') +
        txt(319, 22, 'y') +
        txt(286, 156, 'O', ink, 16) +
        txt(328, 154, 1, muted, 16) +
        txt(287, 112, 1, muted, 16)
      )
    }
    add(
      'slope',
      'extra',
      2,
      1,
      '一次函数的斜率',
      '正比例函数 坐标系 直线 增减性 一次函数图象',
      '斜率 k',
      -3,
      3,
      1,
      0.5,
      (k) => {
        const a = k ? Math.max(-8, Math.min(-5 / k, 3 / k)) : -8,
          b = k ? Math.min(8, Math.max(-5 / k, 3 / k)) : 8
        return [
          plane() +
            line(300 + 28 * a, 107 - 28 * k * a, 300 + 28 * b, 107 - 28 * k * b, teal, 5) +
            dot(300, 107, orange) +
            dot(328, 107 - 28 * k, blue),
          '图象经过 (0, 1) 和 (1, ' +
            (k + 1) +
            ')。' +
            (k ? '从左往右' + (k > 0 ? '上升。' : '下降。') : '此时是常数函数，不是一次函数。'),
        ]
      },
    )
    add(
      'parabola',
      'extra',
      2,
      2,
      '二次函数的顶点平移',
      '抛物线 对称轴 最小值 平移 函数图象',
      '水平位移 h',
      -5,
      5,
      2,
      0.5,
      (h) => {
        const u = 300 + 28 * h,
          w = 28 * Math.sqrt(6)
        return [
          plane() +
            line(u, 23, u, 247, orange, 2, '6 5') +
            `<path d="M${u - w} 23 Q${u} 359 ${u + w} 23" fill="none" stroke="${teal}" stroke-width="4"/>` +
            dot(u, 191, orange, 7),
          '顶点为 (' + h + ', −2)，对称轴 x = ' + h + '，最小值始终是 −2。',
        ]
      },
    )
    return data
  })()

  // The answer is calculated from an alternate slider value each time the diagram opens.
  function variableCheck34(f) {
    const steps = Math.round((f.max - f.min) / f.step)
    const x =
      f.min + ((Math.round((f.init - f.min) / f.step) + 1 + Math.floor(Math.random() * steps)) % (steps + 1)) * f.step
    const result = {
      abs: ['P 到原点的距离', Math.abs(x)],
      sum: ['从 −2 出发所得的和', -2 + x],
      bits: ['二进制写法中的 1 有几个', x.toString(2).split('1').length - 1],
      expr: ['长方形周长', 2 * x + 4],
      terms: ['合并后 x 的系数', 3 + x],
      balance: ['等号右侧还剩多少', 12 - x],
      mid: ['线段 MC 的长度', x / 2],
      bisect: ['∠DOF 的度数', x / 2],
      clock: ['时针从 9 点整开始转过的度数', x / 2],
      deg: ['换算后的角分部分', (40 + x) % 60],
      short: ['经 C 的总路程', 2 * Math.hypot(5, x)],
      track: ['两条跑道的长度相差多少米', 2 * Math.PI * x],
      rain: ['模拟的月降水量（毫米）', Math.round(55 - 50 * Math.cos(((x - 7) * Math.PI) / 6))],
      hill: ['图中的估算气温（℃）', 26 - 0.006 * x],
      hemisphere: ['模拟直射纬度（北纬为正，南纬为负）', 23.44 * Math.cos(((x - 6) * Math.PI) / 6)],
      cells: ['从一个方块开始，最后有几个', 2 ** x],
      ineq: ['当 x = 2 时，左边 kx 的值', 2 * x],
      overlap: ['满足两个条件的整数有几个', Math.max(0, x + 2)],
      slope: ['当横坐标为 1 时的纵坐标', x + 1],
      parabola: ['顶点的横坐标', x],
    }[f.id]
    return { question: f.axis + '取 ' + x + '，' + result[0] + '？', answer: Math.round(result[1] * 100) / 100, x }
  }
  const library34 = (() => {
    const books = [
      {
        id: 'math',
        name: '数学',
        edition: '互动工具',
        label: '数与形',
        chapters: ['数轴', '加法', '进位制', '代数式', '同类项', '等式', '线段与角', '周长'],
      },
      { id: 'geo', name: '地理', edition: '互动工具', label: '气候与地球', chapters: ['气温与降水', '地球运动'] },
      { id: 'bio', name: '生物', edition: '互动工具', label: '数量模型', chapters: ['数量变化'] },
      {
        id: 'extra',
        name: '数学',
        edition: '拓展工具',
        label: '代数拓展',
        chapters: ['不等式与不等式组', '函数与图象'],
      },
    ]
    const labels = { library34: '教材库', topics34: '考点动画', papers34: '试题讲解' }
    const levels = ['基础', '进阶', '培优'],
      byId = (id) => figures34.find((f) => f.id === id)
    const bookOf = (f) => books.find((b) => b.id === f.book),
      lessons = (b, ch) => figures34.filter((f) => f.book === b.id && (!ch || ch === f.ch))
    const read = (id) => db()['visual34:' + id] || {}
    const saved = (f) => read(f.id).done,
      starred = (f) => read(f.id).star
    const stats = (fs) => fs.filter(saved).length + ' / ' + fs.length
    const unique = (xs) => [...new Set(xs)]
    const rules = {
      abs: /^(?:\d+)?(?:有理数的概念|有理数的分类|有理数比较大小|数轴|相反数|绝对值)(?:例\d+)?$/,
      sum: /有理数的加法|有理数的加减|有理数加减|数轴上数的比较与运算/,
      expr: /代数式|用字母表示数/,
      terms: /合并同类项|整式的加减/,
      balance: /^(?:\d+)?(?:一元一次方程|等式的性质|合并同类项与移项)(?:例\d+)?$/,
      mid: /线段.*中点|双中点|线段计算/,
      bisect: /角平分线/,
      clock: /钟表|钟面/,
      deg: /度分秒|角度换算/,
      short: /两点之间|最短路径/,
      track: /圆的周长|跑道/,
      cells: /细菌.*分裂/,
      rain: /地中海气候|气温曲线/,
      hill: /海拔.*气温/,
      hemisphere: /地球的公转|地球公转/,
      ineq: /^不等式$|不等式的性质|一元一次不等式$|系数含参的不等式/,
      overlap: /不等式组/,
      slope: /一次函数的图|一次函数的性|^一次函数$/,
      parabola: /二次函数.*图|抛物线.*平移|^二次函数$/,
    }

    function connects(f, q) {
      if (!q || q.subject !== bookOf(f).name) return false
      const text = [q.title, q.stem].join(' ')
      return (
        !!rules[f.id]?.test(q.title) ||
        [
          f.name,
          ...f.tags.split(' '),
          ...({
            abs: ['绝对值', '相反数'],
            mid: ['中点'],
            bisect: ['角平分线'],
            balance: ['方程'],
            deg: ['度分秒'],
            parabola: ['二次函数'],
            slope: ['一次函数'],
            terms: ['同类项'],
            bits: ['二进制'],
            ineq: ['不等式'],
            hill: ['海拔'],
            overlap: ['不等式组'],
            rain: ['降水'],
            clock: ['钟面'],
            track: ['跑道'],
          }[f.id] || []),
        ].some((k) => k.length >= 2 && text.includes(k))
      )
    }
    const clipIds = (qs, fs = []) =>
      unique12([
        ...qs.flatMap((q) => q.video),
        ...actualFiles27([...onDisk]).filter((id) =>
          fs.some((f) => bookOf(f).name === clips[id].subject && connects(f, clips[id])),
        ),
      ])
    const findVideos = (s, subject = '') =>
      s
        ? actualFiles27([...onDisk]).filter(
            (id) =>
              (!subject || subject === clips[id].subject) && matches(s, clips[id].subject + ' ' + clips[id].title),
          )
        : []
    function videoList(ids, all = false) {
      return `<section class="list34"><h2>本机视频 · ${ids.length} 个</h2>${
        ids.length
          ? ids
              .slice(0, all ? ids.length : 12)
              .map(
                (id) =>
                  `<div class="entry34"><b>${esc(clips[id].title)}</b><div class="row">${duration23.label('/api/video/' + id)}${button('clip', '播放', id)}</div></div>`,
              )
              .join('')
          : link('videos', '浏览本机视频')
      }${!all && ids.length > 12 ? button('more', '展开其余 ' + (ids.length - 12) + ' 个') : ''}</section>`
    }
    const related = (fs, qs) => qs.filter((q) => fs.some((f) => connects(f, q)))
    const clean = (t) =>
      String(t || '')
        .normalize('NFKC')
        .replace(/\s/g, '')
        .toLowerCase()
    const matches = (words, t) =>
      words
        .trim()
        .split(/\s+/)
        .every((w) => clean(t).includes(clean(w)))
    function match(f, s) {
      const b = bookOf(f)
      return matches(
        s,
        [
          f.name,
          b.label,
          b.name,
          b.edition,
          b.chapters[f.ch - 1],
          f.tags,
          f.axis,
          levels[f.level],
          '初中 考点 动画 图解',
          b.id === 'extra' ? '拓展' : '七年级',
        ].join(' '),
      )
    }
    function go(route) {
      if (guard29.blocked) return guard29.crisis()
      if (location.hash !== '#' + route) history.pushState(null, '', '#' + route)
      openPath13(route.split('/')[0], false)
    }
    const target = (f) => 'topics34/' + f.id
    const chapterURL = (b, ch) => 'library34/' + b.id + '/' + ch
    function suggest(s) {
      if (!s) return []
      const media = findVideos(s)
        .slice(0, 4)
        .map((id) => ['videos', clips[id].title, clips[id].subject + ' · 本机视频', () => openClip(id)])
      const topics = figures34
        .filter((f) => match(f, s))
        .sort((a, b) => Number(clean(b.name).includes(clean(s))) - Number(clean(a.name).includes(clean(s))))
        .slice(0, 5)
        .map((f) => ['topics34', f.name, bookOf(f).name + ' · ' + levels[f.level] + ' · 互动图解', () => go(target(f))])
      return [...topics, ...media]
    }
    function button(action, label, value = '', cls = '') {
      return `<button type="button" class="${cls}" data-act34="${action}" data-value34="${esc(value)}">${esc(label)}</button>`
    }
    const link = (path, text, style) => button('go', text, path, style)
    const svg = (f, g) =>
      `<svg viewBox="0 0 600 270" role="img" aria-label="${esc(f.name)}" xmlns="http://www.w3.org/2000/svg">${g}</svg>`
    const thumb = (f) => `<span class="fig34" aria-hidden="true">${svg(f, f.plot(f.init)[0])}</span>`
    function chip(f) {
      return `<small>${bookOf(f).name} · ${f.book === 'extra' ? '拓展 · ' : ''}${levels[f.level]}${saved(f) ? ' · 已看完' : ''}${starred(f) ? ' · 已收藏' : ''}</small>`
    }
    function card(f, qs) {
      const rel = related([f], qs)
      return `<button type="button" class="tile34" data-act34="go" data-value34="${target(f)}">${chip(f)}<strong>${esc(f.name)}</strong>${thumb(f)}<span>${esc('拖动调节' + f.axis)}</span><small>关联 ${rel.length} 题 · 本机视频 ${clipIds(rel, [f]).length} 个　→</small></button>`
    }
    const icon = (b) => thumb(byId({ math: 'bisect', geo: 'hill', bio: 'cells', extra: 'parabola' }[b.id]))
    function recommend() {
      const fav = books.filter((b) => read(b.id).pin),
        pool = fav.length ? fav : books.slice(0, 1)
      const fs = pool.flatMap((b) => lessons(b))
      const recent = fs.filter((f) => !saved(f) && read(f.id).at).sort((a, b) => read(b.id).at - read(a.id).at)[0]
      const f = recent || fs.find((f) => !saved(f)) || fs[0],
        b = bookOf(f)
      return `<section class="pick34"><div><small>${recent ? '接着看' : saved(f) ? '回看图解' : '建议先看'} · ${b.name} · ${b.label} · ${b.chapters[f.ch - 1]}</small><h2>${esc(f.name)}</h2></div><div class="row">${link(target(f), recent ? '继续演示' : '看动画', 'green')}${link(chapterURL(b, f.ch), '查看目录')}</div></section>`
    }
    function shelf(bs) {
      return `<div class="grid34">${bs
        .map((b) => {
          const fs = lessons(b),
            pin = read(b.id).pin
          return `<article class="volume34"><button class="cover34" data-act34="go" data-value34="${chapterURL(b, 1)}"><small>${b.id === 'extra' ? '初中' : '七年级'} · ${b.name} · ${b.edition}</small><strong>${b.label}</strong>${icon(b)}</button><ol>${b.chapters
            .slice(0, 3)
            .map((ch) => '<li>' + ch + '</li>')
            .join(
              '',
            )}</ol><small>共 ${b.chapters.length} ${b.id === 'math' ? '章' : '组'} · 看完 ${stats(fs)} 个动画</small><div class="row">${link(chapterURL(b, 1), '打开目录')}${button('pin', pin ? '移出常用' : '＋ 常用教材', b.id)}</div></article>`
        })
        .join('')}</div>`
    }
    function picker(kind, label, pairs, value = '') {
      return `<label>${label} <select aria-label="${label}" data-filter34="${kind}">${options(pairs, value)}</select></label>`
    }
    function qrow(q) {
      const fs = figures34.filter((f) => connects(f, q))
      return `<div class="entry34"><div><small>${esc(q.subject)} · ${q.n ? '第 ' + esc(q.n) + ' 题' : esc(q.ref)}</small><b>${esc(q.title)}</b><small>本机视频 ${q.video.length} 个</small></div><div class="row">${fs.map((f) => link(target(f), f.name)).join('')}${button('ask', '原题与讲解', q.key, 'green')}${q.video.length ? button('video', '看视频', q.key) : ''}</div></div>`
    }
    function resources(qs, f) {
      const ids = clipIds(qs, [f])
      return `<section class="list34"><h2>关联题目 · ${qs.length} 题</h2>${qs.map(qrow).join('') || '<p>当前试卷还没有配套题，可以先试上面的随堂小题。</p>'}</section>
       ${videoList(ids)}`
    }
    function reader(b, ch, qs) {
      const fs = lessons(b, ch),
        all = lessons(b),
        rel = related(fs, qs),
        videos = clipIds(rel, fs),
        first = fs.find((f) => !saved(f)) || fs[0]
      return `<section class="pick34"><div><small>${b.name} · ${b.edition} · ${b.label}　看完 ${stats(all)} 个动画</small><h2>${b.chapters[ch - 1]}</h2></div><div class="row">${link(target(first), saved(first) ? '回看本章' : '开始学习', 'green')}${link('library34', '切换教材')}</div></section>
     <div class="reader34"><div class="chSelect34">${picker(
       'chapter',
       '切换章节',
       b.chapters.map((s, i) => [String(i + 1), i + 1 + '. ' + s]),
       String(ch),
     )}</div><aside aria-label="章节目录">${b.chapters.map((s, i) => `<button data-act34="go" data-value34="${chapterURL(b, i + 1)}" aria-pressed="${ch === i + 1}"><span>${i + 1}. ${s}</span><small>${stats(lessons(b, i + 1))}</small></button>`).join('')}</aside>
     <div><div class="row">${button('switch', '知识点动画 ' + fs.length, 'fig', 'green')}${button('switch', '关联题目 ' + rel.length, 'questions')}${button('switch', '本机视频 ' + videos.length, 'videos')}</div>
     <div id="fig34">${fs.map((f) => `<div class="entry34">${thumb(f)}<div>${chip(f)}<b>${esc(f.name)}</b></div>${link(target(f), '看图解')}</div>`).join('')}</div>
     <div id="chapterVideos34" hidden>${videoList(videos)}</div>
     <div id="questions34" hidden>${rel.map(qrow).join('') || '<p>本章暂未匹配到原题，可先看动画，做随堂小题。</p>'}</div>
     <div class="row">${ch > 1 ? link(chapterURL(b, ch - 1), '← 上一章') : ''}${ch < b.chapters.length ? link(chapterURL(b, ch + 1), '下一章 →') : link('library34', '回教材库')}</div></div></div>`
    }

    function demo(f, qs) {
      const check = (f.check = variableCheck34(f))
      const b = bookOf(f),
        seq = lessons(b),
        i = seq.indexOf(f),
        record = read(f.id)
      return `<div class="row">${link('topics34', '← 全部动画')}${link(chapterURL(b, f.ch), b.label + ' · ' + b.chapters[f.ch - 1])}</div>
     <section class="stage34">
      <div class="head34"><div>${chip(f)}<h2>${esc(f.name)}</h2></div><div class="row">${button('star', record.star ? '取消收藏' : '☆ 收藏', f.id)}${button('done', record.done ? '撤销看完' : '标为看完', f.id)}</div></div>
      <div class="demo34"><div><div id="graph34"></div>
       <div class="head34"><label for="val34">${esc(f.axis)}</label><output for="val34" id="num34"></output></div>
       <input id="val34" type="range" min="${f.min}" max="${f.max}" step="${f.step}" value="${f.init}">
       <div class="row">${button('play', '播放演示', '', 'green')}${button('step', '退一步', '-1')}${button('step', '前进一步', '1')}${button('reset', '复位')}</div>
       <p id="line34"></p></div>

 <section><h3>换个条件试试</h3><p>${esc(check.question)}</p>
 <form class="quiz34"><input type="number" step="any" required aria-label="填写计算结果" placeholder="填入数字"><button class="green">核对</button>
 <button type="button" data-act34="verify" data-value34="${check.x}">拖到这个值</button>
 <output id="reply34" role="status">可保留两位小数。随堂练习不计星。</output></form>
 <p>${f.id === 'rain' ? '图中气温和降水按公式模拟，不代表真实地区。' : ''}</p></section></div>
      <div class="row">${i ? link(target(seq[i - 1]), '← ' + seq[i - 1].name) : ''}${seq[i + 1] ? link(target(seq[i + 1]), seq[i + 1].name + ' →') : link('library34', '选其他教材')}</div></section>
      ${resources(related([f], qs), f)}`
    }
    function player(root, f) {
      const range = root.querySelector('#val34'),
        play = root.querySelector('[data-act34="play"]')
      let raf = 0,
        last,
        acted = false
      function draw(x) {
        range.value = String(x)
        const v = Number(range.value)
        if (v === last) return
        last = v
        const [g, explain] = f.plot(v)
        $('graph34').innerHTML = svg(f, g)
        $('line34').textContent = explain
        $('num34').textContent = v
      }
      function stop() {
        cancelAnimationFrame(raf)
        raf = 0
        play.textContent = last === f.max ? '重新播放' : '播放演示'
      }
      function remember() {
        if (!acted) markHelp(f)
        acted = true
        if (guard29.saved() || guard29.visitor) write(f.id, { at: Date.now(), v: last })
      }
      range.oninput = () => {
        stop()
        draw(+range.value)
        markHelp(f)
      }
      range.onchange = remember
      const graph = $('graph34')
      if (['mid', 'bisect', 'abs', 'sum', 'short', 'rain', 'hill'].includes(f.id)) {
        graph.classList.add('drag34')
        const move = (e) => {
          const rect = graph.querySelector('svg').getBoundingClientRect()
          const x = ((e.clientX - rect.left) * 600) / rect.width,
            y = ((e.clientY - rect.top) * 270) / rect.height
          const raw = {
            mid: (x - 55) / 35,
            bisect: (Math.atan2(223 - y, Math.max(0, x - 183)) * 180) / Math.PI,
            abs: (x - 300) / 40,
            sum: (x - 220) / 40,
            short: (209 - y) / 39,
            rain: (x - 83) / 39 + 1,
            hill: (227 - y) * 22,
          }[f.id]
          draw(f.min + Math.round((raw - f.min) / f.step) * f.step)
        }
        graph.onpointerdown = (e) => {
          if (e.isPrimary && e.button === 0) {
            stop()
            graph.setPointerCapture(e.pointerId)
            move(e)
          }
        }
        graph.onpointermove = (e) => {
          if (graph.hasPointerCapture(e.pointerId)) move(e)
        }
        graph.onlostpointercapture = () => {
          if (graph.isConnected) remember()
        }
      }

      const form = root.querySelector('.quiz34')
      const quiz = f.check
      form.onsubmit = (e) => {
        e.preventDefault()
        stop()
        remember()
        const good = Math.abs(form.querySelector('input').valueAsNumber - quiz.answer) < 0.005
        $('reply34').textContent = good ? '答对了！试着说说你的推理过程。' : '再看看图中对应的数值，留意单位和正负号。'
      }
      draw(read(f.id).v ?? f.init)
      return (op, value, b) => {
        if (op === 'play') {
          if (raf) {
            stop()
            remember()
            return
          }
          const start = last === f.max ? f.min : last,
            ts = performance.now()
          if (last === f.max) draw(start)
          play.textContent = '暂停'
          remember()
          const tick = (now) => {
            if (!range.isConnected) return
            const x = Math.min(f.max, start + ((f.max - f.min) * Math.max(0, now - ts)) / 7500)
            draw(Math.round((x - f.min) / f.step) * f.step + f.min)
            if (x < f.max) raf = requestAnimationFrame(tick)
            else {
              stop()
              remember()
            }
          }
          raf = requestAnimationFrame(tick)
        } else if (op === 'step' || op === 'reset') {
          stop()
          draw(op === 'reset' ? f.init : last + Number(value) * f.step)
          remember()
        } else if (op === 'verify') {
          stop()
          draw(Number(value))
          remember()
        }
      }
    }

    function write(id, delta) {
      patch({ ['visual34:' + id]: { ...read(id), ...delta } })
    }
    function markHelp(f) {
      const s = current(),
        p = s?.steps[s.step]
      if (!p || p.type === 'read' || s.level29 >= 4) return
      if (!connects(f, build().index.get(p.id))) return
      s.help = true
      s.level29 = 4
      patch({ session: s })
    }
    function inline(key, hold) {
      const card = [...catalog().values()].find((c) => c.key === key)
      const fs = figures34.filter((f) => connects(f, card))
      if (!fs.length) return
      const node = document.createElement('div')
      node.className = 'row inline34'
      node.innerHTML = '<b>拖动看变化</b>' + fs.map((f) => link(target(f), f.name)).join('')
      node.onclick = (e) => {
        const b = e.target.closest('[data-act34]')
        if (b) go(b.dataset.value34)
      }
      hold.prepend(node)
    }
    function filters(mode, qs) {
      const paper = mode === 'papers34',
        shelf = mode === 'library34'
      const subjects = unique(
        paper
          ? qs.map((q) => q.subject)
          : [...books.map((b) => b.name), ...(shelf ? library.map((x) => x.subject) : [])],
      )
      const menu = (k, l, all, arr) => picker(k, l, [['', all], ...arr.map((x) => [x, x])])
      return `<div class="bar34"><input type="search" maxlength="100" id="search34" aria-label="搜索${labels[mode]}" placeholder="${paper ? '搜试卷、考点或题号' : shelf ? '搜教材或章节，如几何' : '搜考点或本机课名，如中点、降水'}">
       ${menu('subject', '学科', '全部学科', subjects)}
       ${paper ? menu('paper', '来源', '全部试卷与练习', unique(qs.map((q) => q.bookName))) : shelf ? menu('edition', '版本', '全部版本', unique(books.map((b) => b.edition))) : menu('level', '难度', '全部难度', levels)}
       ${paper ? '' : menu('mine', '范围', '全部', shelf ? ['常用教材'] : ['我的收藏', '最近看过', '还没看完'])}
       ${button('clear', '清空')}</div><div id="found34"></div>`
    }
    const lastFilter = {}
    function results(root, mode, qs) {
      const params = Object.fromEntries(
        [...root.querySelectorAll('[data-filter34]')].map((x) => [x.dataset.filter34, x.value]),
      )
      const text = $('search34').value.trim(),
        { subject, edition, paper, level, mine } = params
      lastFilter[mode] = { ...params, text }
      let html = '',
        count = 0,
        unit = ''
      if (mode === 'library34') {
        const bs = books.filter(
          (b) =>
            (!subject || b.name === subject) &&
            (!edition || b.edition === edition) &&
            (!mine || read(b.id).pin) &&
            lessons(b).some((f) => match(f, text)),
        )
        bs.sort((a, b) => Number(!!read(b.id).pin) - Number(!!read(a.id).pin))

        const own =
          edition || mine
            ? []
            : library.filter(
                (x) =>
                  !x.type.startsWith('video/') &&
                  (!subject || x.subject === subject) &&
                  matches(text, x.subject + ' ' + x.name),
              )
        const documents = own
          .map(
            (x) =>
              `<div class="entry34"><span><small>${esc(x.subject)}</small> ${esc(x.name)}</span>${button('file', '查看资料', x.id)}</div>`,
          )
          .join('')
        html = shelf(bs) + (own.length ? `<section class="list34"><h2>自备教材与文档</h2>${documents}</section>` : '')
        count = bs.length + own.length
        unit = '项 · ' + bs.length + ' 组互动工具，' + own.length + ' 份自备资料'
      } else if (mode === 'topics34') {
        const fs = figures34.filter(
          (f) =>
            (!subject || bookOf(f).name === subject) &&
            (!level || levels[f.level] === level) &&
            match(f, text) &&
            (!mine || (mine === '我的收藏' ? starred(f) : mine === '最近看过' ? read(f.id).at : !saved(f))),
        )
        if (mine === '最近看过') fs.sort((a, b) => read(b.id).at - read(a.id).at)
        for (const group of mine === '最近看过' ? ['最近看过'] : unique(books.map((b) => b.name))) {
          const set = fs.filter((f) => group === '最近看过' || bookOf(f).name === group)
          if (set.length)
            html += `<h2>${group} <small>${set.length} 个考点</small></h2><div class="grid34">${set.map((f) => card(f, qs)).join('')}</div>`
        }
        count = fs.length
        unit = '个互动图解 · 选择一个考点，拖动或播放'
        if (text && !level && !mine) {
          const ids = findVideos(text, subject)
          if (ids.length) html += videoList(ids)
        }
      } else {
        const fs = figures34.filter((f) => match(f, text))
        const number = clean(text).match(/^第?(\d+)题?$/)
        const rows = qs.filter(
          (q) =>
            (!subject || q.subject === subject) &&
            (!paper || q.bookName === paper) &&
            (number
              ? Number(q.n) === Number(number[1])
              : matches(
                  text,
                  [q.subject, q.bookName, q.section, q.title, q.ref, q.stem, q.n ? '第' + q.n + '题' : ''].join(' '),
                ) || fs.some((f) => connects(f, q))),
        )
        const groups = unique(rows.map((q) => q.bookName))
        for (const name of groups) {
          const set = rows.filter((q) => q.bookName === name)
          html += `<details class="list34" ${groups.length === 1 || (text && rows.length <= 10) ? 'open' : ''}><summary>${esc(name)} <small>${set.length} 题 · 本机视频 ${clipIds(set).length} 个</small></summary>${set.map(qrow).join('')}</details>`
        }
        count = rows.length
        unit = '题 · ' + groups.length + ' 份本机试卷与练习'
      }
      $('found34').innerHTML =
        `<p role="status">${count} ${unit}</p>` +
        (count || html.includes('data-act34="clip"')
          ? html
          : `<section class="list34">${mine ? '这个范围内还没有内容。' : '没有匹配的内容，换个词或清空筛选再试。'} ${button('clear', '显示全部')}</section>`)
      if (mode === 'topics34') {
        duration23.clear()
        duration23.observe(root)
      }
    }
    function show(mode) {
      const [, id, num] = location.hash.slice(1).split('/')
      const b = mode === 'library34' && books.find((b) => b.id === id)
      const f = mode === 'topics34' && byId(id),
        ch = b && b.chapters[Number(num) - 1] ? Number(num) : 1
      const qs = build().list.filter((c) => c.key)
      const active = guard29.saved() || guard29.visitor
      if (f) {
        markHelp(f)
        if (active) write(f.id, { at: Date.now() })
      }
      const head = `<div class="head34"><h1>${labels[mode]}</h1><small>${mode === 'topics34' ? '输入考点，或按 Ctrl K 全局搜索' : mode === 'library34' ? '按章节学习 · 已看完只计浏览进度' : '只列出你已导入并完成分题的试题'}</small></div>`
      const info = `<div class="row minor34"><small>${guard29.saved() ? '收藏和进度保存在本机' : guard29.visitor ? '仅本次学习，刷新清除' : '可直接浏览，选择留档方式后可记录进度'}</small>${button('privacy', '记录与隐私')}</div>`
      const body =
        mode === 'papers34' && !qs.length
          ? '<section class=list34><p>还没有试题。导入自己的试卷后，就可以按题号或考点找题。</p>' +
            link('papers', '导入试卷', 'green') +
            link('questions', '粘贴试题') +
            '</section>'
          : f
            ? demo(f, qs)
            : b
              ? reader(b, ch, qs)
              : (mode === 'library34'
                  ? '<button class="green" onclick="openPacks50()">学习资源中心 · 按年级选教材</button><p>下方是跨年级互动工具。原有教材、讲义和视频仍可在自备资料中查看。</p>' +
                    link('own', '添加或查看自备教材') +
                    recommend()
                  : '') + filters(mode, qs)
      ui11(mode + 'Page', `<div id="lib34">${head}${body}${info}</div>`)
      const root = $('lib34'),
        control = f ? player(root, f) : null
      if(mode==='library34')window.showLinks53?.(root,b?.name||'',b?.edition||'',b?.chapters?.[ch-1]||'')
      if (f) duration23.observe(root)
      if (b) {
        const select = root.querySelector('[data-filter34=chapter]')
        select.onchange = () => go(chapterURL(b, select.value))
      }
      if (!f && !b && $('search34')) {
        const prev = lastFilter[mode] || {}
        for (const el of root.querySelectorAll('[data-filter34]'))
          if (prev[el.dataset.filter34]) el.value = prev[el.dataset.filter34]
        $('search34').value = prev.text || ''
        root.oninput = (e) => {
          if (!e.isComposing) results(root, mode, qs)
        }
        root.oncompositionend = () => results(root, mode, qs)
        results(root, mode, qs)
      }
      root.onclick = (e) => {
        const el = e.target.closest('[data-act34]')
        if (!el) return
        const { act34: op, value34: v } = el.dataset
        if (guard29.blocked) return guard29.crisis()
        if (op === 'go') return go(v)
        if (op === 'clear') {
          root.querySelectorAll('input,select').forEach((x) => (x.value = ''))
          results(root, mode, qs)
          $('search34').focus()
          return
        }
        if (op === 'switch') {
          $('fig34').hidden = v !== 'fig'
          $('questions34').hidden = v !== 'questions'
          $('chapterVideos34').hidden = v !== 'videos'
          if (v === 'videos') duration23.observe(root)
          root.querySelectorAll('[data-act34=switch]').forEach((x) => x.classList.toggle('green', x === el))
          return
        }
        if (op === 'privacy') return guard29.consent(() => go(location.hash.slice(1)), true)
        if (['star', 'done', 'pin'].includes(op)) {
          return guard29.consent(() => {
            if (!root.isConnected) return
            const flag = !read(v)[op]
            write(v, { [op]: flag, ...(f ? { at: Date.now(), v: +$('val34').value } : {}) })
            const y = scrollY
            go(location.hash.slice(1))
            scrollTo(0, y)
            tip(
              {
                star: flag ? '已收藏' : '已取消收藏',
                done: flag ? '已记为看完，掌握状态不变' : '已撤销看完',
                pin: flag ? '已加入常用教材' : '已移出常用教材',
              }[op],
            )
          })
        }
        if (op === 'more') {
          const ids = f
            ? clipIds(related([f], qs), [f])
            : b
              ? clipIds(related(lessons(b, ch), qs), lessons(b, ch))
              : findVideos(lastFilter[mode].text, lastFilter[mode].subject)
          el.closest('section').outerHTML = videoList(ids, true)
          duration23.observe(root)
          return
        }
        if (op === 'file') return playFile(v)
        if (op === 'clip') {
          openClip(v)
          $('videoPane')
            ?.querySelector('video')
            ?.play()
            .catch(() => {})
          return
        }
        if (op === 'ask' || op === 'video') {
          const c = qs.find((q) => q.key === v)
          if (!c) return
          if (guard29.visitor) {
            tip('临时学习不打开会记录历史的原题页，可继续使用互动图解。')
            return
          }
          return guard29.consent(() => {
            if (!guard29.visitor) openResource(c, op === 'ask' ? 'source' : op)
            else tip('临时学习请在本页看图解，原题页会记录历史。')
          })
        }
        control?.(op, v, el)
      }
    }
    function refresh() {
      const root = $('lib34')
      if (!root) return
      if ($('found34') && view === 'topics34Page') {
        results(
          root,
          'topics34',
          build().list.filter((c) => c.key),
        )
        return
      }
      if ($('found34') && view === 'library34Page') return
      const f = byId(location.hash.split('/')[1])
      if (f) {
        const block = root.querySelector('.stage34')
        if (!block) return
        for (const x of root.querySelectorAll('section.list34')) x.remove()
        block.insertAdjacentHTML(
          'afterend',
          resources(
            related(
              [f],
              build().list.filter((c) => c.key),
            ),
            f,
          ),
        )
        duration23.observe(root)
      } else if ($('found34') && view === 'papers34Page') {
        const expanded = [...root.querySelectorAll('details[open] summary')].map((x) => x.firstChild.textContent)
        results(
          root,
          'papers34',
          build().list.filter((c) => c.key),
        )
        root.querySelectorAll('details summary').forEach((x) => {
          if (expanded.includes(x.firstChild.textContent)) x.parentNode.open = true
        })
      } else if ($('fig34')) {
        const active = root.querySelector('[data-act34=switch].green')?.dataset.value34,
          y = scrollY
        go(location.hash.slice(1))
        if (active)
          $('lib34')
            ?.querySelector('[data-act34=switch][data-value34=' + active + ']')
            ?.click()
        scrollTo(0, y)
      }
    }
    function linked(k, qs) {
      const direct = (f) => connects(f, clips[k])
      const source = (f) => qs.find((q) => connects(f, q))
      return figures34
        .filter((f) => bookOf(f).name === clips[k].subject && (direct(f) || source(f)))
        .sort((a, b) => Number(direct(b)) - Number(direct(a)))
        .map((f) => ({
          name: f.name,
          route: target(f),
          chapter: direct(f) ? bookOf(f).chapters[f.ch - 1] : '来自' + source(f).ref,
        }))
    }
    return { show, suggest, inline, go, refresh, linked }
  })()
  // Viewing position, bookmarks and notes never call track(), grade() or the rewards ledger.
  const watch36 = (() => {
    const clock = (n) =>
      [n >= 3600 ? Math.floor(n / 3600) : null, Math.floor(n / 60) % 60, Math.floor(n % 60)]
        .filter((x) => x != null)
        .map((x) => String(x).padStart(2, '0'))
        .join(':')
    const progress = (k) => db()['position36:' + k]
    const favorite = (k) => db()['favorite36:' + k]
    const status = () => (guard29.saved() ? '本机留档' : '仅本次 · 刷新清除')
    const notes = () => [...items('note36:'), ...items('mark30:').map((m) => ({ ...m, title: m.label, quick: true }))]
    const noteList = (k) =>
      notes()
        .filter((n) => n.k === k)
        .sort((a, b) => a.sec - b.sec)
    const posText = (p) =>
      p.end ? '已到片尾' : clock(p.sec) + ' · ' + Math.min(99, Math.floor((100 * p.sec) / p.len)) + '%'
    const dateText = (ts) =>
      ts
        ? new Date(ts).toLocaleString('zh-CN', {
            month: 'numeric',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })
        : ''
    const play = (v) => v.play().catch(() => {})
    const seek = (v, time) => {
      if (Number.isFinite(v.duration)) v.currentTime = Math.min(v.duration, Math.max(0, time))
    }
    const badge = (k) => {
      const p = progress(k)
      return p || favorite(k)
        ? `<div class="seen36">${favorite(k) ? '★ 已收藏　' : ''}${p ? `${p.end ? '' : '上次 '}${posText(p)}<progress aria-label="上次播放位置" value="${p.end ? p.len : p.sec}" max="${p.len}"></progress>` : ''}</div>`
        : ''
    }
    let words = new Map(),
      shelfLimit = 36
    function index() {
      words = new Map()
      for (const n of notes()) words.set(n.k, (words.get(n.k) || '') + ' ' + n.title + ' ' + (n.body || ''))
    }
    const keywords = (k) => words.get(k) || ''
    const noteHtml = (n) =>
      `<button type="button" class="jump36" data-jump="${n.sec}"><time>▶ ${clock(n.sec)}</time><span>${esc(n.title)}${n.quick ? '<small>讲题标记</small>' : ''}${n.body ? `<small>${esc(n.body)}</small>` : ''}</span></button>`
    function shelf(rows, result, norm, terms, named) {
      const tabs = $('tabs36'),
        mode = tabs.dataset.mode
      const repeat = $('mediaQuery').nextElementSibling
      if (repeat?.tagName === 'LABEL') repeat.hidden = mode !== 'all'
      const visits = rows.filter((c) => progress(c.id)).sort((a, b) => progress(b.id).ts - progress(a.id).ts)
      const stars = rows.filter((c) => favorite(c.id)).sort((a, b) => favorite(b.id).ts - favorite(a.id).ts)
      const byId = new Map(rows.map((c) => [c.id, c]))
      const list = notes()
        .filter((n) => {
          const c = byId.get(n.k)
          if (!c) return false
          const text = norm(
            [c.title, c.file, c.folder, c.subject, ...(named[c.id] || []), n.title, n.body || ''].join(' '),
          )
          return terms.every((t) => text.includes(t))
        })
        .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      const counts = {
        all: unique12(rows, (c) => c.id).length,
        history: visits.length,
        notes: list.length,
        star: stars.length,
      }
      const types = { all: '全部视频', history: '观看记录', notes: '我的笔记', star: '视频收藏' }
      tabs.innerHTML =
        Object.keys(types)
          .map(
            (key) =>
              `<button type="button" data-tab="${key}" aria-pressed="${key === mode}">${types[key]} <span>${counts[key]}</span></button>`,
          )
          .join('') + `<small>${status()}</small>`
      tabs.onclick = (e) => {
        const b = e.target.closest('[data-tab]')
        if (!b) return
        shelfLimit = 36
        tabs.dataset.mode = b.dataset.tab
        result.redraw()
      }
      result.onclick = null
      if (mode === 'all') return false
      const isNote = mode === 'notes'
      const data = isNote ? list : mode === 'history' ? visits : stars
      const empty = {
        notes: '播放时点「记笔记」，或在讲题页标记关键步骤。',
        history: '播放本机视频后，可以从这里接着看。',
        star: '打开一节视频，点「收藏」即可加入。',
      }
      result.innerHTML = `<div class="shelf36"><div class="strip36"><small>${isNote ? '点时间回到原片段，讲题标记也会列在这里。' : '进度只记录播放位置，不计为独立掌握。'}</small></div>${
        data
          .slice(0, shelfLimit)
          .map((r, i) => {
            const c = isNote ? byId.get(r.k) : r,
              p = progress(c.id)
            return `<div class="srow36" data-row="${i}"><div><small>${esc(c.subject)}　·　${esc(c.folder)}　${dateText(isNote ? r.ts : mode === 'star' ? favorite(c.id).ts : p.ts)}</small><h3>${esc(c.title)} ${duration23.label('/api/video/' + c.id)}</h3>${isNote ? noteHtml(r) : badge(c.id)}</div><button type="button" class="green">${isNote ? '回看此处' : !p ? '看视频' : p.end ? '重新观看' : '接着看'}</button></div>`
          })
          .join('') ||
        `<div class="empty15"><strong>${vidSearch || vidSubject || edition9 ? '当前筛选没有结果' : empty[mode]}</strong><button data-all>查看全部视频</button></div>`
      }${data.length > shelfLimit ? '<button data-more>再看更多</button>' : ''}</div>`
      result.onclick = (e) => {
        if (e.target.closest('[data-all]')) return resetVideos15()
        if (e.target.closest('[data-more]')) {
          shelfLimit += 36
          return result.redraw()
        }
        const b = e.target.closest('button')?.closest('[data-row]')
        if (!b) return
        const r = data[+b.dataset.row]
        openClip(isNote ? r.k : r.id, isNote ? r.sec : null)
      }
      duration23.clear()
      duration23.observe(result)
      return true
    }
    function history() {
      openPath13('videos')
      $('tabs36')?.querySelector('[data-tab=history]')?.click()
    }
    function editor(v, k, n, draw) {
      v.pause()
      const sec = n?.sec ?? Math.floor(v.currentTime)
      guard29.consent(() => {
        if (!v.isConnected || $('editor36')) return
        const d = document.createElement('dialog')
        d.id = 'editor36'
        d.innerHTML = `<form><div class="strip36"><h2>${n ? '编辑笔记' : '记笔记'}</h2><time>${clock(sec)}</time></div><small>${esc(clips[k].title)}</small>
       <label>标题<input name="heading" maxlength="48" required autofocus placeholder="这一秒，记住什么？"></label>
       <label>内容（选填）<textarea name="body" maxlength="500" rows="4" placeholder="用自己的话记下关键步骤"></textarea></label>
       <small role="status">${status()} · 请勿填写姓名、学校等个人信息</small>
       <div class="strip36"><button type="button" data-back>取消</button><button class="green">保存笔记</button></div></form>`
        const form = d.querySelector('form'),
          heading = form.elements.heading,
          body = form.elements.body,
          msg = form.querySelector('[role=status]')
        heading.value = n?.title || ''
        body.value = n?.body || ''
        d.onclose = () => d.remove()
        form.querySelector('[data-back]').onclick = () => d.close()
        form.onsubmit = (e) => {
          e.preventDefault()
          if (!heading.value.trim()) {
            msg.textContent = '先写一句标题，再保存。'
            heading.focus()
            return
          }
          if (guard29.blocked || guard29.boundary(heading.value + ' ' + body.value)) {
            msg.textContent = '先休息一下，这里只记录学习步骤。'
            if (guard29.blocked) {
              d.close()
              v.closest('dialog')?.close()
            }
            return
          }
          const uid = n?.uid || crypto.randomUUID()
          patch({
            ['note36:' + uid]: {
              uid,
              k,
              sec,
              title: guard29.clean(heading.value.trim()),
              body: guard29.clean(body.value.trim()),
              ts: Date.now(),
            },
          })
          d.close()
          draw(true)
        }
        document.body.append(d)
        d.showModal()
      })
    }
    function tools(v, k, wrap) {
      const draw = (reveal = false) => {
        const ns = noteList(k),
          fav = !!favorite(k),
          expanded = reveal || wrap.querySelector('details')?.open
        wrap.innerHTML = `<div class="strip36"><button type="button" class="green" data-add>＋ 记笔记</button><button type="button" data-star aria-pressed="${fav}">${fav ? '★ 已收藏' : '☆ 收藏'}</button><button type="button" data-back>回退 10 秒</button><button type="button" data-next>前进 10 秒</button>
         <label>倍速 <select aria-label="播放速度">${[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((r) => `<option value="${r}" ${v.playbackRate === r ? 'selected' : ''}>${r}×</option>`).join('')}</select></label><small>${status()}</small></div>
         <details ${expanded ? 'open' : ''}><summary>本节笔记 · ${ns.length}</summary>${ns.map((r, i) => `<div class="note36" data-i="${i}">${noteHtml(r)}${r.quick ? '' : '<button data-edit>编辑</button><button data-delete>删除</button>'}</div>`).join('') || '<small>遇到关键步骤，点击「记笔记」会自动暂停并记住时间。</small>'}</details>`
        wrap.querySelector('select').onchange = (e) => {
          v.playbackRate = +e.target.value
        }
        wrap.onclick = (e) => {
          const b = e.target.closest('button')
          if (!b) return
          const n = ns[b.closest('[data-i]')?.dataset.i]
          if (b.hasAttribute('data-star'))
            return guard29.consent(() => {
              patch({ ['favorite36:' + k]: fav ? null : { k, ts: Date.now() } })
              draw()
            })
          if (b.hasAttribute('data-add') || b.hasAttribute('data-edit')) return editor(v, k, n, draw)
          if (b.hasAttribute('data-delete')) {
            if (confirm('删除这条笔记？视频和播放位置会保留。')) {
              patch({ ['note36:' + n.uid]: null })
              draw(true)
            }
            return
          }
          if (b.hasAttribute('data-jump')) {
            seek(v, n.sec)
            play(v)
            return
          }
          seek(v, v.currentTime + (b.hasAttribute('data-back') ? -10 : 10))
        }
      }
      v.addEventListener('marks36', () => draw())
      v.addEventListener('ratechange', () => {
        wrap.querySelector('select').value = String(v.playbackRate)
      })
      draw()
    }
    function attach(v, k, at = null) {
      const old = progress(k),
        resume = at ?? (old && !old.end ? old.sec : 0)
      let started = false,
        last = -1,
        done = false,
        ready = false
      const restore = () => {
        if (resume > 0 && resume < v.duration) seek(v, resume)
        ready = true
      }
      if (v.readyState >= 1) restore()
      else v.addEventListener('loadedmetadata', restore, { once: true })
      const flush = () => {
        const sec = Math.floor(v.currentTime),
          len = v.duration
        if (!ready || !started || done || !Number.isFinite(len) || len <= 0 || !Number.isFinite(sec)) return
        if (last === sec && progress(k)?.end === v.ended) return
        last = sec
        patch({ ['position36:' + k]: { k, sec, len, end: v.ended, ts: Date.now() } })
      }
      v.addEventListener('playing', () => {
        started = true
      })
      v.addEventListener('timeupdate', () => {
        if (Math.abs(last - v.currentTime) >= 10) flush()
      })
      for (const event of ['pause', 'seeked', 'ended']) v.addEventListener(event, flush)
      v._flush36 = flush
      v._stop36 = () => {
        flush()
        done = true
        v.pause()
      }
      const wrap = document.createElement('div')
      wrap.className = 'tools36'
      v.parentElement.append(wrap)
      tools(v, k, wrap)
    }
    const stop = (d) => d.querySelector('video')?._stop36?.()
    window.addEventListener('pagehide', () =>
      document.querySelectorAll('#watch36 video,#fMovie video').forEach((v) => {
        v._flush36?.()
        v.pause()
      }),
    )
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) document.querySelectorAll('#watch36 video,#fMovie video').forEach((v) => v._flush36?.())
    })
    function sync() {
      const row = $('pending36'),
        notice = $('unsaved28')
      if (!row) return
      row.hidden = !notice || notice.hidden
      if (!row.hidden) row.querySelector('span').textContent = notice.querySelector('span').textContent
    }
    function open(d, k, at) {
      stop(d)
      const c = clips[k],
        allCards = [...catalog().values()]
      const folder = c.folder.split(' / ').slice(-2).join(' / ')
      const related = allCards.filter((q) => q.key && q.video?.some((x) => (same12[x] || x) === (same12[k] || k)))
      const figures = library34.linked(k, related)
      const unit = [...onDisk].filter((x) => clips[x]?.subject === c.subject && clips[x]?.folder === c.folder)
      const siblings = actualFiles27(unit.map((x) => ((same12[x] || x) === (same12[k] || k) ? k : x)))
      if (!siblings.includes(k)) siblings.unshift(k)
      const books = [...new Set(related.map((r) => r.bookId).filter(Boolean))]
      const paperGrid = books
        .map((id) => {
          const qs = allCards.filter((r) => r.bookId === id && r.key && r.n).sort((a, b) => a.n - b.n)
          return qs.length
            ? `<details class="paper36"><summary>${esc(qs[0].bookName)} · 同卷选题</summary><div>${qs.map((r) => `<button data-paper="${allCards.indexOf(r)}" title="${esc(r.title)}" aria-label="第 ${r.n} 题 ${esc(r.title)}" class="${related.includes(r) ? 'match36' : ''}">${r.n}</button>`).join('')}</div><small>高亮题目与这节视频关联</small></details>`
            : ''
        })
        .join('')
      const pos = siblings.indexOf(k),
        more = siblings.length > 1
      const controls = `<button type="button" data-prev ${pos ? '' : 'disabled'}>‹ 上一节</button><button type="button" data-forward ${pos + 1 < siblings.length ? '' : 'disabled'}>下一节 ›</button>`
      d.innerHTML = `<div id="watch36">
       <div class="strip36 top36"><div><small>${esc(c.subject)}　/　本机视频　·　${esc(folder)}</small><h2>${esc(c.title)}</h2></div><button type="button" data-close>关闭，回到原处</button></div>
       <div id="pending36" role="status" hidden><span></span><button type="button">立即重试</button></div>
       <div class="body36"><div class="main36"><video controls playsinline preload="metadata" src="/api/video/${esc(k)}"></video></div>
       <aside><div class="strip36 nav36"><button data-list aria-pressed="true">课程目录 ${siblings.length}</button><button data-practice aria-pressed="false">关联学习 ${related.length + figures.length}</button></div>
       <div class="list36"></div>${more ? `<div class="strip36 foot36">${controls}</div>` : ''}</aside></div></div>`
      d.scrollTop = 0
      const q = (s) => d.querySelector(s),
        v = q('video'),
        list = q('.list36')
      v.addEventListener(
        'error',
        () => {
          q('.tools36')?.remove()
          mediaFailure9(v)
        },
        { once: true },
      )
      q('#pending36 button').onclick = () => pending28.restore()
      sync()
      const change = (i) => {
        if (siblings[i] && i !== pos) open(d, siblings[i], null)
      }
      const show = (practice) => {
        q('[data-list]').setAttribute('aria-pressed', String(!practice))
        q('[data-practice]').setAttribute('aria-pressed', String(practice))
        if (practice) {
          list.innerHTML =
            (figures.length
              ? `<h3>考点动画</h3>${figures.map((f, i) => `<button data-fig="${i}"><span>${esc(f.name)}<small>${esc(f.chapter)} · 互动图解</small></span> ›</button>`).join('')}`
              : '') +
            (related.length
              ? `<h3>关联题目</h3>${related.map((r, i) => `<div class="related36"><small>${esc(r.bookName)} · ${esc(r.ref)}</small><b>${esc(r.title)}</b><div class="strip36">${guard29.visitor ? '' : '<button data-ask="' + i + '">看原题</button>'}<button data-test="${i}">独立复测</button></div></div>`).join('')}`
              : '') +
            (guard29.visitor ? '' : paperGrid) +
            (!related.length && !figures.length
              ? '<small>这节课暂未关联题目或图解。</small><button data-browse>浏览考点动画 ›</button>'
              : '')
          list.scrollTop = 0
        } else {
          list.innerHTML = siblings
            .map(
              (id, i) =>
                `<button type="button" data-index="${i}" ${pos === i ? 'aria-current="true"' : ''}><span class="num36">${pos === i ? '▶' : String(i + 1).padStart(2, '0')}</span><span>${esc(clips[id].title)}${progress(id) ? `<small>${posText(progress(id))}</small>` : ''}</span>${duration23.label('/api/video/' + id)}</button>`,
            )
            .join('')
          duration23.observe(list)
          requestAnimationFrame(() => {
            const a = list.querySelector('[aria-current]')
            if (a) list.scrollTop = Math.max(0, a.offsetTop - list.clientHeight / 3)
          })
        }
      }
      list.addEventListener(
        'toggle',
        (e) => {
          if (e.target.matches('.paper36[open]')) list.scrollTop = e.target.offsetTop - 8
        },
        true,
      )
      q('[data-close]').onclick = () => d.close()
      q('[data-list]').onclick = () => show(false)
      q('[data-practice]').onclick = () => show(true)
      if (more) {
        q('[data-prev]').onclick = () => change(pos - 1)
        q('[data-forward]').onclick = () => change(pos + 1)
      }
      list.onclick = (e) => {
        const b = e.target.closest('button')
        if (!b) return
        const a = b.dataset
        if (a.index != null) return change(+a.index)
        v.pause()
        if (a.ask != null || a.paper != null)
          return guard29.consent(() => {
            if (guard29.visitor) return show(true)
            d.close()
            openResource(a.paper != null ? allCards[a.paper] : related[a.ask], 'source')
          })
        d.close()
        if (a.test != null) return start(related[a.test].id, 'review')
        library34.go(figures[a.fig]?.route || 'topics34')
      }
      attach(v, k, at)
      show(!more && !!(related.length || figures.length))
      play(v)
    }
    return { attach, open, stop, sync, progress, badge, shelf, index, keywords, history }
  })()

  return {
    challenge38,
    markAnswer38,
    watch36,
    library34,
    home,
    show,
    courseVisit,
    video,
    launchTask,
    build,
    tree(sub) {
      topic = sub
      filter = focusId = mapState = ''
      to('atlas29')
    },
    direct(id, seen) {
      if (seen) return tip('已看过答案，请先合上讲解，换一题独立练习。')
      start(id, 'memory', 4)
    },
  }
})()

// Read-only charts. A visit, an independent answer and a verified item have different denominators.
const design35 = (() => {
  const colors = ['var(--brand)', '#109988', '#f2a042', '#8770ca', '#4999d2', '#df6e69', '#60934e', '#76869b']
  const dayKey = (d) =>
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-')
  const dateLabel = () =>
    new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', weekday: 'long' }).format(new Date())
  const fmt = (s) => s.slice(5).replace('-', '/')
  const color = (i) => colors[i % colors.length]
  const key = (text, i) => `<span class="key35" style="--mark:${color(i)}">${H(text)}</span>`
  const title = (t) => `<h3 class="title35">${H(t)}</h3>`
  const pct = (a, b) => (b > 0 ? Math.max(0, Math.min(100, (a / b) * 100)) : 0)
  const sum = (a) => a.reduce((total, n) => total + n, 0)
  function group(rows, fn) {
    const vals = new Map()
    for (const row of rows) {
      const name = fn(row) || '其他'
      vals.set(name, (vals.get(name) || 0) + 1)
    }
    return [...vals.entries()].sort((a, b) => b[1] - a[1])
  }
  function series(rows, len, now = new Date()) {
    const axis = new Map()
    for (let n = len - 1; n >= 0; n--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 12),
        day = dayKey(d)
      axis.set(day, { day, n: 0, ok: 0 })
    }
    const selected = []
    for (const x of rows) {
      const r = axis.get(x.date)
      if (!r) continue
      r.n++
      r.ok += Number(x.kind === 'ok')
      selected.push(x)
    }
    return { values: [...axis.values()], subjects: group(selected, (x) => x.subject), n: selected.length }
  }
  function ring(items, caption) {
    const total = sum(items.map((x) => x[1]))
    let offset = 0
    const arcs = items
      .map(([, v], i) => {
        const share = pct(v, total),
          from = offset
        offset += share
        if (!v) return ''
        const arc = items.length === 1 ? share : Math.max(share * 0.8, share - 0.55)
        return `<circle cx="65" cy="65" r="54" fill="none" stroke="${color(i)}" stroke-width="15" pathLength="100" stroke-dasharray="${arc} ${100 - arc}" stroke-dashoffset="-${from}" transform="rotate(-90 65 65)"/>`
      })
      .join('')
    return `<div class="ringGrid35"><div class="ring35"><svg viewBox="0 0 130 130" aria-hidden="true"><circle cx="65" cy="65" r="54" fill="none" stroke="#e9edf4" stroke-width="15"/>${arcs}</svg><div><b>${total}</b><span>${caption}</span></div></div>
   <div class="parts35">${items.map(([name, n], i) => `<div>${key(name, i)}<b>${n}</b><span>${pct(n, total).toFixed(1).replace(/\.0$/, '')}%</span></div>`).join('') || '<span>这段时间暂无记录，换个时间范围试试。</span>'}</div></div>`
  }
  function trend(values) {
    const max = Math.max(1, ...values.map((r) => r.n)),
      unit = Math.pow(10, Math.floor(Math.log10(max / 4)))
    const step = Math.max(1, Math.ceil(max / 4 / Math.max(unit, 1)) * Math.max(unit, 1)),
      top = 4 * step
    const x = (i) => ((i + 0.5) * 100) / values.length
    const points = values.map((r, i) => x(i) + ',' + (100 - pct(r.ok, top))).join(' ')
    const focus = values.findLast?.((r) => r.n) || values[values.length - 1]
    const axis = Array.from(
      { length: 5 },
      (_, i) => `<div class="guide35" style="bottom:${25 * i}%"><span>${step * i}</span></div>`,
    ).join('')
    const labels = values.length > 14 ? 5 : values.length > 7 ? 2 : 1
    const controls = values
      .map(({ day, n, ok }, i) => {
        const show = i === 0 || i === values.length - 1 || (i % labels === 0 && i < values.length - labels)
        const caption = fmt(day) + '　记录 ' + n + ' 条，独立答对 ' + ok + ' 条'
        return `<button type="button" class="day35" data-day35="${day}" aria-label="${caption}，查看当天记录" style="--v:${pct(n, top)}%;--p:${pct(ok, top)}%"><i></i><em></em>${show ? `<span>${fmt(day)}</span>` : ''}</button>`
      })
      .join('')
    return `<div class="legend35">${key('学习记录', 0)}${key('独立答对', 1)}<span class="read35" aria-live="polite">${fmt(focus.day)}　记录 ${focus.n} 条，独立答对 ${focus.ok} 条</span></div>
     <div class="plot35 size${values.length}">${axis}${controls}<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${points}" fill="none" stroke="${color(1)}" stroke-linejoin="round" stroke-width="2.4" vector-effect="non-scaling-stroke"/></svg></div>`
  }
  function mount(rows) {
    const root = $('activity35')
    if (!root) return
    function paint(n) {
      const { values, subjects } = series(rows, n)
      root.querySelector('#trend35').innerHTML = trend(values)
      root.querySelector('#share35').innerHTML = ring(subjects, '条记录')
      root.querySelectorAll('[data-span35]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.span35 === n))
      root.querySelector('#period35').textContent = '近 ' + n + ' 天'
      root.querySelectorAll('[data-day35]').forEach((b, i) => {
        const r = values[i]
        const read = () => {
          root.querySelector('.read35').textContent = fmt(r.day) + '　记录 ' + r.n + ' 条，独立答对 ' + r.ok + ' 条'
        }
        b.onmouseenter = b.onfocus = read
        b.onclick = () => log23.at(r.day)
      })
    }
    root.querySelectorAll('[data-span35]').forEach((b) => (b.onclick = () => paint(+b.dataset.span35)))
    paint(7)
  }
  function activity() {
    return `<div class="pair35" id="activity35">
     <div class="viz35"><div class="top35">${title('学习趋势')}<div class="range35" role="group" aria-label="趋势与学科分布的时间范围">${[7, 14, 30].map((n) => `<button type="button" data-span35="${n}">${n} 天</button>`).join('')}</div></div><div id="trend35"></div>
      <div class="note35">同题每天仅计最后一条记录，点日期可查看明细。</div></div>
     <div class="viz35"><div class="top35">${title('学科分布')}<span id="period35"></span></div><div id="share35"></div>
      <div class="note35">按学习记录统计，反映各学科的练习量。</div></div></div>`
  }
  function compact(rows, heading, unit, empty = '暂无记录') {
    const total = sum(rows.map((r) => r[1]))
    return `<div class="compact35 viz35"><div class="top35">${title(heading)}<div class="keys35">${rows.map(([s, n], i) => key(s + ' ' + n + unit, i)).join('')}</div></div>
    ${total ? `<div class="track35" aria-hidden="true">${rows.map(([, n], i) => `<i style="width:${pct(n, total)}%;background:${color(i)}"></i>`).join('')}</div>` : `<div class="note35">${H(empty)}</div>`}</div>`
  }
  function bars(heading, rows, unit, foot = '') {
    const max = Math.max(1, ...rows.map((x) => x[2] ?? x[1]))
    return `<div class="viz35 bars35">${title(heading)}${rows.map(([label, n, total], i) => `<div class="hbar35"><span>${H(label)}</span><div class="track35" aria-hidden="true"><i style="width:${pct(n, total ?? max)}%;background:${color(i)}"></i></div><b>${n}${total == null ? '' : ' / ' + total} ${unit}</b></div>`).join('')}${foot ? `<div class="note35">${H(foot)}</div>` : ''}</div>`
  }
  function ledger(rows, filter) {
    const todo = rows.filter((x) => x.status === '待复练').length,
      done = rows.filter((x) => x.status === '已订正').length
    const removed = rows.length - todo - done
    const visible = filter === '待复练' ? todo : filter === '已订正' ? done : rows.length
    const parts = [
      ['待复练', todo],
      ['已订正', done],
    ]
    if (removed) parts.push(['手动移出', removed])
    return rows.length ? compact(parts, '当前列表 · ' + visible + ' 题', ' 题') : ''
  }
  function report(graded, independent) {
    if (!graded.length) return ''
    const types = [
      ['复述', 'tell'],
      ['即时检测', 'test'],
      ['复测', 'review'],
      ['变式', 'transfer'],
    ]
    const pairs = types.map(([label, k]) => {
      const sub = graded.filter((x) => x.type === k)
      return [label, sub.filter(independent).length, sub.length]
    })
    const cues = group(graded, (x) =>
      Number(x.level29) > 0 ? 'S' + x.level29 : x.help || x.grade === 'hint' ? '有提示，未分级' : 'S0',
    ).sort(([a], [b]) => a.localeCompare(b, 'en'))
    return `<div class="pair35 equal35">${bars('各环节独立完成', pairs, '次', '独立完成次数 / 该环节已核对次数，含学生自评。')}
   <div class="viz35">${title('提示使用分布')}${ring(
     cues.filter((x) => x[1]),
     '次核对',
   )}<div class="note35">S0 无提示，S1 至 S5 表示不同程度的帮助。</div></div></div>`
  }
  function coverage(list) {
    return bars(
      '学习证据',
      [
        ['接触过', list.filter((c) => c.visits.length || c.events.length).length, list.length],
        ['独立验证', list.filter((c) => c.verified).length, list.length],
        ['隔周保持', list.filter((c) => c.stable).length, list.length],
        ['迁移验证', list.filter((c) => c.transferred).length, list.length],
      ],
      '项',
      '按当前筛选范围统计。同一项可有多种证据，各行不能相加。',
    )
  }
  function byWeek(rows) {
    return bars(
      '近四周独立完成',
      rows.map(([a, b, n, ok]) => [fmt(a) + ' – ' + fmt(b), ok, n]),
      '次',
      '每周无提示完成次数 / 检测、复测和变式总次数。',
    )
  }
  function review(seen, ok, need) {
    return compact(
      [
        ['独立答对', ok],
        ['需复讲', need],
        ['仅有学习记录', seen - ok - need],
      ],
      '练习结果',
      ' 题',
      '这个时段还没有练习，可切换日期。',
    )
  }
  function earned(n) {
    return bars('今天的证据星', [['今日获得', n, 12]], '星', '每日上限 12 星。证据星用于兑换心愿，和掌握判定分开记录。')
  }
  function resources(rows) {
    const units = ['个', '张', '个', '份']
    return `<section id="resources35" class="viz35"><div class="top35">${title('各科资源对比')}<div class="range35" role="group" aria-label="对比项目">${['知识点', '知识卡', '视频', '试卷'].map((s, i) => `<button type="button" aria-pressed="${!i}" onclick="design35.compare(this,${i})">${s}</button>`).join('')}</div></div>
   ${units
     .map((unit, i) => {
       const max = Math.max(1, ...rows.map((r) => r[i + 1]))
       return `<div data-kind35="${i}" ${i ? 'hidden' : ''}>${rows.map((r) => `<div class="hbar35"><span>${H(r[0])}</span><div class="track35" aria-hidden="true"><i style="width:${pct(r[i + 1], max)}%"></i></div><b>${r[i + 1]} ${unit}</b></div>`).join('')}</div>`
     })
     .join('')}</section>`
  }
  function compare(button, index) {
    const scope = button.closest('#resources35')
    scope.querySelectorAll('[data-kind35]').forEach((el) => (el.hidden = +el.dataset.kind35 !== index))
    scope.querySelectorAll('button').forEach((el) => el.setAttribute('aria-pressed', el === button))
  }
  return {
    resources,
    compare,
    dateLabel,
    activity,
    mount,
    ledger,
    report,
    coverage,
    byWeek,
    review,
    earned,
    series,
    compact,
  }
})()

async function init5() {
  try {
    familyState47=await api('family47');learner47=familyState47.active
    await refreshLocal()
    await sync()
    apply11()
    portal25.init()
    student24.render()
    await student24.begin28()
    await pending28.restore()
 await grading38.restore()
    if (location.hash && paths13.has(location.hash.slice(1).split('/')[0])) {
      startRoute()
    } else portal25.dashboard()
    navReady13 = true;window.refreshGrade53?.()
    setInterval(poll, 4200)
  } catch (e) {
    console.error(e)
    $('root').innerHTML =
      '<section id=boot13 role=alert><h2>暂时无法打开 家有同桌</h2><p>请检查服务是否已启动，必要时重新登录，再点重试。</p><button onclick="location.reload()">重新连接</button></section>'
  }
}
function openIma22(keyword = '', standalone = false) {
  if (standalone) ui11('imaPage22', '')
  if ($('ima22')) return
  const d = document.createElement(standalone ? 'section' : 'dialog')
  d.id = 'ima22'
  d.setAttribute('aria-labelledby', 'imaTitle22')
  d.innerHTML = `<div class="imaHead22"><h2 id="imaTitle22">腾讯 IMA 知识库</h2><button type="button" id="imaClose22" autofocus>关闭</button></div>
   <section><p class="note22">按知识点查资料。点「搜索」才会向腾讯 IMA 提交下方关键词，试卷和学习记录不会发送给 IMA。</p>
   <p role="status" id="imaMessage22">检查本机连接…</p>
   <form id="imaAuth22" hidden autocomplete="off">
     <p>在<a href="https://ima.qq.com/agent-interface" target="_blank" rel="noreferrer noopener">腾讯 IMA 授权页 ↗</a>登录，将两项凭据填在这里。验证通过后由当前 Windows 账户加密保存在这台电脑。</p>
     <label>Client ID<input name="client" spellcheck="false" required maxlength="256" autocomplete="off"></label>
     <label>API Key<input name="key" type="password" required maxlength="2048" autocomplete="new-password"></label>
     <button class="accent22">验证并连接</button> <button type="button" id="imaCancel22" hidden>取消</button>
   </form>
   <div id="imaReady22" hidden>
     <div class="group22"><button id="imaLoad22">加载知识库</button><button id="imaReplace22">更换凭据</button><button id="imaForget22">断开连接</button></div>
     <form id="imaSearch22" hidden><label>选择知识库<select name="base" required></select></label>
     <button type="button" id="imaNextBase22" hidden>加载更多知识库</button>
     <label>搜索关键词<input name="query" required placeholder="例如　角平分线" maxlength="100" autocomplete="off"></label>
     <button class="accent22">搜索</button></form>
     <div id="imaResults22"></div><button id="imaNext22" hidden>更多结果</button>
   </div></section>`
  if (standalone) $('lesson11').append(d)
  else document.body.append(d)
  const get = (s) => d.querySelector(s),
    status = get('[role=status]'),
    auth = get('#imaAuth22'),
    form = get('#imaSearch22'),
    ready = get('#imaReady22')
  const results = get('#imaResults22'),
    bases = form.elements.base,
    query = form.elements.query
  const more = get('#imaNext22'),
    moreBases = get('#imaNextBase22'),
    change = get('#imaCancel22')
  const storage = 'family-tutor.ima.lastBase'
  let baseCursor = '',
    cursor = '',
    linked = false,
    busy = false,
    current
  query.value = String(keyword || '').slice(0, 100)
  d.addEventListener(
    'close',
    () => {
      current?.abort()
      auth.reset()
      d.remove()
    },
    { once: true },
  )
  if (standalone) get('#imaClose22').textContent = '返回应用中心'
  get('#imaClose22').onclick = () => (standalone ? openPath13('apps') : d.close())
  function message(text) {
    status.textContent = text
  }
  function empty() {
    results.replaceChildren()
    cursor = ''
    more.hidden = true
  }
  function mode(connected) {
    linked = connected
    if (!linked) portal25.imaCount(null)
    auth.hidden = connected
    ready.hidden = !connected
    change.hidden = !connected
    if (!connected) {
      auth.reset()
      empty()
      form.hidden = true
      bases.replaceChildren()
    }
  }
  function request(action, body, done) {
    if (busy) return
    busy = true
    current = new AbortController()
    const timeout = setTimeout(() => current.abort(), 17000)
    const buttons = Array.from(d.querySelectorAll('section button,section select,section input'))
    buttons.forEach((b) => (b.disabled = true))
    message(action === 'status' ? '检查本机连接…' : action === 'clear' ? '正在断开…' : '正在连接腾讯 IMA…')
    fetch('/api/ima', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Tutor': 'local' },
      body: JSON.stringify({ action, ...body }),
      signal: current.signal,
      credentials: 'same-origin',
      redirect: 'error',
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then((res) => {
        if (!d.isConnected) return
        if (res.error) {
          message(res.error)
          return
        }
        done(res)
      })
      .catch(() => {
        if (d.isConnected) message('无法连接本机知识库服务。请双击桌面「家有同桌」重新启动后重试。')
      })
      .finally(() => {
        clearTimeout(timeout)
        busy = false
        buttons.forEach((b) => (b.disabled = false))
      })
  }
  function list(res, append = false) {
    if (!append) {
      bases.replaceChildren()
      empty()
    }
    mode(true)
    auth.reset()
    let remembered
    try {
      remembered = localStorage.getItem(storage)
    } catch {}
    for (const item of res.items) {
      if (!Array.from(bases.options).some((o) => o.value === item.id)) bases.add(new Option(item.title, item.id))
    }
    if (!append && Array.from(bases.options).some((o) => o.value === remembered)) bases.value = remembered
    baseCursor = res.next || ''
    portal25.imaCount(bases.length, !!baseCursor)
    moreBases.hidden = !baseCursor
    form.hidden = !bases.length && !baseCursor
    get('#imaLoad22').textContent = '刷新知识库'
    message(bases.length ? '已连接 · 已加载 ' + bases.length + ' 个知识库' : '已连接，暂时没有可访问的知识库。')
  }
  const load = (append = false) => request('bases', { cursor: append ? baseCursor : '' }, (res) => list(res, append))
  auth.onsubmit = (event) => {
    event.preventDefault()
    const body = { client: auth.elements.client.value.trim(), key: auth.elements.key.value.trim() }
    if (!body.key || !body.client) return message('请填写两项凭据。')
    auth.elements.key.value = ''
    request('connect', body, (res) => list(res))
  }
  get('#imaLoad22').onclick = () => load()
  moreBases.onclick = () => load(true)
  get('#imaReplace22').onclick = () => {
    auth.hidden = false
    ready.hidden = true
    message('验证新凭据后才会替换原连接。')
  }
  change.onclick = () => {
    auth.reset()
    mode(linked)
    message('已保留原连接。')
  }
  get('#imaForget22').onclick = () => {
    if (!confirm('断开 IMA 并清除本机保存的凭据？腾讯 IMA 中的资料不会被删除。')) return
    request('clear', {}, () => {
      try {
        localStorage.removeItem(storage)
      } catch {}
      mode(false)
      message('已断开，已清除本机凭据。')
    })
  }
  function showItem(item) {
    const box = document.createElement('article'),
      title = document.createElement('strong')
    title.textContent = item.title
    box.append(title)
    if (item.summary) {
      const p = document.createElement('p')
      p.textContent = item.summary
      box.append(p)
    }
    if (item.id) {
      const source = document.createElement('button')
      source.textContent = '查看出处'
      source.onclick = () =>
        request('source', { media: item.id }, (res) => {
          message('来源 · ' + bases.selectedOptions[0].textContent)
          if (!res.url || new URL(res.url).protocol !== 'https:') {
            const t = document.createElement('p')
            t.textContent = res.notice || '请在 IMA 中查看。'
            source.replaceWith(t)
          } else {
            const link = document.createElement('a')
            link.textContent = '打开原文 ↗'
            link.href = res.url
            link.target = '_blank'
            link.rel = 'noreferrer noopener'
            source.replaceWith(link)
          }
        })
      box.append(source)
    }
    results.append(box)
  }
  function search(append = false) {
    const q = query.value.trim()
    if (!q || !bases.value) return message('请选择知识库并填写关键词。')
    if (!append) empty()
    try {
      localStorage.setItem(storage, bases.value)
    } catch {}
    request('search', { query: q, base: bases.value, cursor: append ? cursor : '' }, (res) => {
      res.items.forEach(showItem)
      cursor = res.next || ''
      more.hidden = !cursor
      message(
        results.children.length
          ? '已找到 ' + results.children.length + ' 条资料 · ' + bases.selectedOptions[0].textContent
          : '没有匹配资料，试试更短的关键词。',
      )
    })
  }
  form.onsubmit = (ev) => {
    ev.preventDefault()
    search()
  }
  more.onclick = () => search(true)
  bases.onchange = query.oninput = () => {
    empty()
    message('选择知识库后，输入关键词搜索。')
  }
  if (!standalone) d.showModal()
  request('status', {}, (res) => {
    mode(res.configured)
    if (res.managed) {
      auth.hidden = change.hidden = get('#imaForget22').hidden = true
      message(
        linked ? '由家庭服务器管理凭据。点击「加载知识库」开始查找。' : '请由管理员按 Docker 说明挂载 IMA 密钥文件。',
      )
      return
    }
    message(linked ? '已保存连接，点击「加载知识库」开始查找。' : '首次使用，请连接你的 IMA 账户。')
  })
}
init5()

// FamilyDesk • content-only Git market. Remote data only reaches textContent.
function mountMarket68(wrapper,official){
 'use strict'
 const repo='https://github.com/zhangping121-bit/familydesk-market'
 const kid=learner47||'main',parent=()=>!student24.active()&&!guard29.visitor
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n}
 const link=(text,to)=>{const a=el('a','',text);a.href=repo+to;a.target='_blank';a.rel='noopener noreferrer';return a}
 const button=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.onclick=fn;return b}
 const pane=el('div','fd68'),tabs=el('nav','tabs68'),status=el('div','status68'),body=el('section','body68')
 tabs.setAttribute('aria-label','应用中心栏目');status.setAttribute('role','status')
 wrapper.insertBefore(pane,official);pane.append(tabs,status,body)
 const tabNames=['官方应用','我的应用','公开市场','开发者']
 const kinds=['全部','应用','技能','专家','资源包','连接器']
 let mode=0,filter=0,term='',data={installed:[],apps:[]},busy=false,ticket=0
 const active=()=>wrapper.isConnected&&(learner47||'main')===kid
 const api68=async(action,params={})=>{
   if(!active())throw Error('档案已变化，请重新打开应用中心。')
   const x=await api('market68',{action,...params})
   if(!active())throw Error('档案已变化，请刷新。')
   return x
 }
 const compare=(a,b)=>a.localeCompare(b,'en',{numeric:true})
 const versions=id=>data.apps.filter(x=>x.id===id).sort((a,b)=>compare(b.version,a.version))
 const current=id=>data.installed.find(x=>x.id===id)
 const update=a=>{const next=versions(a.id)[0];return next&&compare(next.version,a.version)>0?next:null}
 const notify=(text='',err=false)=>{status.textContent=text;status.classList.toggle('err68',err)}
 const err=e=>notify(e.message||'操作未完成，请重试。',true)
 function builtins(){
  const box=el('details','builtins68')
  const summary=el('summary','','常用工具 · 11 项')
  box.open=matchMedia('(min-width:800px)').matches
  const grid=el('div','grid68')
  const jump=k=>()=>{if(active()&&paths13.has(k))openPath13(k,true,true)}
  const wb=paths13.has('wb')
  const rows=[
   ['智能错题本','按错因整理，复测错题',jump('errors')],
   ['英语听写','听单词，练拼写',jump('bank')],
   ['智能组卷','按学科预览与选题',()=>paper29.preview()],
   ['拍题批改',wb?'拍照后核对识别结果':'导入作业，批改请用 W 版',jump(wb?'wb-photo':'questions')],
   ['家长备课','安排讲题与练习',jump('prep29')],
   ['学情分析','查看进度与薄弱点',jump('analysis29')],
   ['AI 陪读','在启发辅导中输入阅读问题',()=>window.openCoach60()],
   ['学习计划','安排本周复习与笔记',jump('plan')],
   ['心愿商店','查看证据星，申请兑换',jump('wishes')],
   ['微课制作','选题讲解后，在图解与视频中制作',jump('today')],
   ['WorkBuddy 助手',wb?'打开专家协作面板':'管理授权，协作请用 W 版',jump(wb?'wb':'agents')]
  ]
  for(const [name,desc,fn] of rows){
   const b=button('',()=>{if(active()&&parent())fn()})
   b.append(el('strong','',name),el('small','',desc));grid.append(b)
  }
  box.append(summary,grid)
  return box
 }
 const native68=parent()?builtins():null
 if(native68)pane.append(native68)

 function select(i){
  if(busy)return
  if(!parent()&&i>1)i=1
  mode=i;filter=0;term='';ticket++;notify()
  Array.from(tabs.children).forEach((b,j)=>b.setAttribute('aria-pressed',String(j===mode)))
  if(native68)native68.hidden=mode!==0
  official.hidden=mode!==0;official.style.display=mode?'none':''
  body.hidden=!mode;body.replaceChildren()
  if(mode===3)develop()
  else if(mode)load()
 }
 tabNames.forEach((text,i)=>{if(i<2||parent())tabs.append(button(text,()=>select(i)))})
 async function load(){
   const id=++ticket
   notify('正在读取本机应用…')
   try{
     const state=await api68('state')
     if(id!==ticket)return
     data=state;notify();renderList()
   }catch(e){
     if(id!==ticket)return
     err(e);body.replaceChildren(button('重新读取',load),button('返回官方应用',()=>select(0)))
   }
 }
 function download(name,bytes){
  const a=el('a');a.href=URL.createObjectURL(new Blob([bytes]));a.download=name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
 function confirmParent(title,detail,ok,run){
   if(!parent()||busy||!active())return
   const d=el('dialog','fd68 dialog68'),f=el('form'),h=el('h2','',title),msg=el('p','',detail)
   h.id='heading68';d.setAttribute('aria-labelledby',h.id);d.append(f);f.append(h,msg)
   const pin=el('input');pin.type='password';pin.autocomplete='off';pin.inputMode='numeric';pin.maxLength=12
   if(get11('student24').profile){
     const label=el('label','','家长码');pin.required=true;label.append(pin);f.append(label)
   }
   const actions=el('div','actions68'),cancel=button('取消',()=>d.close()),save=el('button','main68',ok),notice=el('div','err68')
   notice.setAttribute('role','alert');save.type='submit';actions.append(cancel,save);f.append(notice,actions)
   d.onclose=()=>{pin.value='';d.remove()}
   d.oncancel=e=>{if(busy)e.preventDefault()}
   f.onsubmit=async e=>{
     e.preventDefault()
     if(busy||!active()||!parent())return
     const password=pin.value;pin.value='';busy=true;save.disabled=cancel.disabled=true;save.textContent='处理中…'
     try{await run(password);d.close()}
     catch(e){notice.textContent=e.message||'未完成，请重试。';if(pin.isConnected)pin.focus()}
     finally{busy=false;save.disabled=cancel.disabled=false;save.textContent=ok}
   }
   document.body.append(d);d.showModal()
   ;(pin.isConnected?pin:ok==='卸载'?cancel:save).focus()
 }
 const scopeText=()=>((get11('pupil27').record||{}).name||'当前档案')+' · '+profileGrade45()
 function manage(action,item,file){
   const {id,title,version,sha256}=item,old=current(id)
   const [label,info,done]={
    refresh:['检查更新','仅向 GitHub 请求公开目录，不上传档案、成绩或作答。已装应用由你选择是否升级。','已获取最新目录'],
    install:[old?'更新':'安装','从 GitHub 下载 '+title+' v'+version+'，校验签名和文件摘要。仅在当前档案启用。','已'+(old?'更新':'安装')+'「'+title+'」'],
    local:['安装离线包','确认安装 '+title+' v'+version+'。已经核验签名，仅读取包内内容。','已安装「'+title+'」'],
    remove:['卸载','删除「'+title+'」及上个版本的本机副本。不会删除家庭学习记录。','已卸载「'+title+'」'],
    rollback:['切换版本','将「'+title+'」从 v'+version+' 切换到 v'+old?.previous+'。当前版本仍会保留。','已切换版本'],
    export:['导出离线包','只导出签名目录与应用内容，不含任何家庭资料。','已生成离线包']
   }[action]
   confirmParent(label+' · '+scopeText(),info,label,async pin=>{
     const r=await api68(action,{pin,id,version,sha256,stamp:old?.stamp||'',file})
     if(action==='export')download(r.name,Uint8Array.from(atob(r.file),s=>s.charCodeAt(0)))
     else{data=r;renderList()}
     notify(done)
   })
 }
 function readFile(preview){
   const input=el('input');input.type='file';input.accept=preview?'.json':'.zip'
   input.onchange=async()=>{
     const f=input.files[0];if(!f)return
     if(f.size>(preview?131072:1250000))return notify('文件过大，请检查是否选对了应用包。',true)
     const bytes=new Uint8Array(await f.arrayBuffer())
     let str='';for(let i=0;i<bytes.length;i+=8192)str+=String.fromCharCode(...bytes.subarray(i,i+8192))
     const file=btoa(str)
     if(preview){
      confirmParent('预览未发布的内容','只在本页检查 JSON 结构和内容，不安装，也不上传仓库。','预览',async pin=>play(await api68('preview',{file,pin}),true))
     }else{
      try{const info=await api68('inspect',{file});manage('local',info,file)}catch(e){err(e)}
     }
   };input.click()
 }
 const paths={
   quiz:'M3 5h18v14H3zM7 9h2m3 0h5m-10 5 2 2 4-4',
   pages:'M3 4h8v16H3zM13 4h8v16h-8z',
   cards:'M6 7h15v13H6zM3 16V4h14M10 12h7m-7 4h4',
   prompt:'M4 4h16v13H9l-5 4zM8 9h8m-8 4h5',
   shortcut:'M9 15l6-6m-8 2-2 2a4 4 0 0 0 6 6l2-2M11 7l2-2a4 4 0 0 1 6 6l-2 2',
   markdown:'M4 3h16v18H4zM8 8h8m-8 4h8m-8 4h5'
 }
 function glyph(f){
   const icon=el('span','glyph68')
   icon.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[f]+'"/></svg>'
   return icon
 }
 function renderList(){
   const mine=mode===1,owned=data.installed.filter(x=>parent()||!['shortcut','prompt'].includes(x.format))
   const items=mine?owned:[...new Set(data.apps.map(x=>x.id))].map(id=>versions(id)[0]).sort((a,b)=>kinds.indexOf(a.type)-kinds.indexOf(b.type))
   const top=el('div','bar68'),heading=el('div'),controls=el('div','actions68')
   const n=owned.filter(update).length
   const date=data.checked?new Date(data.checked).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):''
   heading.append(el('h2','',mine?'已安装 · '+owned.length:'公开应用市场'),el('p','',mine?scopeText()+(n?' · '+n+' 项可更新':''):(date?'GitHub · 目录 '+data.revision+' · '+date+' 更新':'随附目录 · 检查更新可获取 GitHub 最新版本')))
   if(parent())controls.append(button('本地安装',()=>readFile(false)),button('检查更新',()=>manage('refresh',{}),'main68'))
   top.append(heading,controls);body.replaceChildren(top)
   if(!items.length){
     const empty=el('div','blank68')
     empty.append(el('h3','',mine?'还没有安装应用':'暂无可用目录'),el('p','',mine?'内置工具在官方应用里，随时都可以使用。':'可以重试检查更新，或选择已下载的离线 ZIP。'))
     if(mine)empty.append(button(parent()?'逛逛公开市场':'打开官方应用',()=>select(parent()?2:0),'main68'))
     body.append(empty);return
   }
   const tools=el('div','filter68'),search=el('input'),label=el('label','','搜索'),selectType=el('select'),category=el('label','','类型'),results=el('div','results68')
   search.type='search';search.value=term;search.placeholder='名称、学科或作者'
   kinds.forEach((x,i)=>selectType.add(new Option(x,String(i))));selectType.value=String(filter)
   label.append(search);category.append(selectType);tools.append(label,category)
   function render(){
    results.replaceChildren()
    for(const a of items){
      if(filter&&a.type!==kinds[filter]||![a.title,a.summary,a.subject,a.author,a.type].join(' ').toLowerCase().includes(term.trim().toLowerCase()))continue
      const old=current(a.id),newer=old&&update(old)
      const row=el('article','item68'),text=el('div','meta68'),buttons=el('div','actions68')
      text.append(el('small','',a.subject+' · '+a.type+' · v'+a.version),el('h3','',a.title),el('p','',a.summary))
      if(a.offer&&parent())text.append(el('small','',price(a)))
      if(old?.expires)text.append(el('small','',Date.now()>=old.expires*1000?'已到期':'有效期至 '+new Date(old.expires*1000).toLocaleDateString('zh-CN')))
      if(newer)text.append(el('small','available68','本机 v'+old.version+' · 可更新至 v'+newer.version))
      buttons.append(button('详情',()=>details(a)))
      if(old)buttons.append(button('打开',()=>openItem(old),'main68'))
      else if(a.offer)buttons.replaceChildren(button('查看直售说明',()=>details(a),'main68'))
      else buttons.append(button('安装',()=>manage('install',a),'main68'))
      for(const b of buttons.children)b.setAttribute('aria-label',b.textContent+' '+a.title)
      row.append(glyph(a.format),text,buttons);results.append(row)
    }
    if(!results.children.length)results.append(el('p','','没有匹配的应用，请换个关键词或类型。'))
   }
   search.oninput=()=>{term=search.value;render()};selectType.onchange=()=>{filter=+selectType.value;render()}
   body.append(tools,results);render()
   if(!mine)body.append(el('p','fine68','按需安装，只下载所选条目。已安装的练习和资料可离线使用。'),link('查看 GitHub 仓库 ↗',''))
 }
 function stage(title,preview=false){
   notify()
   tabs.scrollIntoView({block:'nearest'})
   const page=el('div','stage68'),back=button('← 返回'+(preview?'开发者':mode===1?'我的应用':'市场'),()=>preview?develop():renderList())
   const h=el('h2','',title);h.tabIndex=-1
   page.append(back,h);body.replaceChildren(page);h.focus({preventScroll:true});return page
 }
 function price(a){
   if(!a.offer)return '免费'
   const o=a.offer
   return '开发者直售 · ¥'+(o.fen/100).toFixed(2)+(o.days?' / '+o.days+' 天':' · 本版本买断')
 }
 function offerPanel(p,a){
   const o=a.offer
   p.append(el('h3','','由开发者直接提供 · v'+a.version),el('p','',price(a)+' · 收款方为 '+o.seller),
     el('p','','家有同桌不收款、不抽成。交付、续订和退款由开发者负责。仅授权此档案使用指定版本，不自动续费。'))
   const panel=el('div','actions68')
   const pick=button('安装授权包',()=>readFile(false))
   const show=button('获取授权码与购买入口',()=>{
     confirmParent('家长确认 · 开发者直售',o.seller+' · '+price(a)+'。将生成仅供此应用使用的随机码。确认后显示外部网址，不会自动发送任何信息或扣款。','显示入口',async pin=>{
       const result=await api68('authorize',{id:a.id,version:a.version,sha256:a.sha256,pin})
       const site=new URL(o.url)
       const ext=el('a','','前往 '+site.hostname+' ↗')
       ext.href=site.href;ext.target='_blank';ext.rel='noopener noreferrer';ext.referrerPolicy='no-referrer'
       const copy=button('复制授权码',async()=>{
         try{await navigator.clipboard.writeText(result.code);copy.textContent='已复制'}catch{copy.textContent='请手动选择上方授权码'}
       })
       const msg=el('div','')
       msg.append(el('p','','核对收款方与网址，只提供此随机码，不要提供家长码或孩子资料。付款后向开发者索取签名 ZIP，用「安装授权包」导入。'),el('code','',result.code),el('p','',site.href))
       panel.replaceChildren(msg,copy,ext,pick)
     })
   })
   panel.append(show,pick);p.append(panel)
 }

 function details(a){
   const p=stage(a.title),old=current(a.id)
   const access=a.format==='shortcut'?'仅打开内置 W 版页面，仍需原有授权。':a.format==='prompt'?'仅显示提示词，由家长选择是否复制，不自动调用 AI。':a.format==='pages'?'课程可由你选择本机配套音视频，文件只在本页使用，不上传。':'本机阅读与练习，不读取家庭数据或执行代码。'
   p.append(el('p','',a.author+' · '+a.subject+' · '+a.type+' · v'+a.version),el('p','',a.summary),el('h3','','使用权限'),el('p','',access),el('div','actions68'))
   const actions=p.lastChild
   if(old)actions.append(button('打开 v'+old.version,()=>openItem(old),'main68'))
   if(!parent())return
   if(old?.previous)actions.append(button((compare(old.previous,old.version)<0?'回退到':'恢复到')+' v'+old.previous,()=>manage('rollback',old)))
   if(old){
     if(!old.offer&&versions(a.id).some(v=>v.sha256===old.sha256))actions.append(button('导出离线包',()=>manage('export',old)))
     actions.append(button('卸载',()=>manage('remove',old),'danger68'))
   }
   const chosen=versions(a.id)[0]||a
   if(chosen.offer)offerPanel(p,chosen)
   if(old?.offer&&old.version!==chosen.version&&old.expires)offerPanel(p,old)
   p.append(el('h3','','版本记录'))
   for(const v of versions(a.id)){
     const line=el('div','version68')
     line.append(el('span','','v'+v.version+'　'+v.changes))
     if(v.offer)line.append(el('small','',price(v)))
     else if(!old||compare(v.version,old.version)>0)line.append(button((old?'更新至':'安装')+' v'+v.version,()=>manage('install',v)))
     if(old?.version===v.version)line.append(el('strong','','当前版本'))
     p.append(line)
   }
   p.append(el('small','fine68','SHA-256 · '+a.sha256),el('p','fine68','公开反馈请勿填写孩子资料、学校、作业或联系方式。'),link('查看反馈 ↗','/issues?q='+encodeURIComponent('is:issue '+a.id+' in:title')),link('提交反馈 ↗','/issues/new?title='+encodeURIComponent('['+a.id+'] v'+a.version+' ')))
 }
 async function openItem(a){
   const id=++ticket
   try{const app=await api68('open',{id:a.id});if(id===ticket&&active())play(app)}catch(e){err(e)}
 }
 function lesson(app,preview){
   const page=stage((preview?'本地预览 · ':'')+app.title,preview)
   const nav=el('div','actions68'),content=el('div','lesson68')
   let cleanup=()=>{}
   function selectPage(i){
     cleanup();cleanup=()=>{}
     const part=app.content[i]
     Array.from(nav.children).forEach((b,j)=>{b.classList.toggle('main68',i===j);b.setAttribute('aria-pressed',String(i===j))})
     content.replaceChildren(el('h3','',part.title))
     if(part.format==='audio'||part.format==='video'){
       content.append(el('p','',part.content.name+' · 请选取与本课配套的本地文件。只在浏览器内核验和播放，不上传。'))
       const btn=button('选择本地'+(part.format==='audio'?'音频':'视频'),()=>{
         const f=el('input');f.type='file';f.accept=part.format==='audio'?'.mp3,.wav':'.mp4,.webm'
         f.onchange=async()=>{
           const file=f.files[0];if(!file)return
           btn.disabled=true
           try{
             if(file.size>64*1024*1024)throw Error('配套媒体限 64 MB，请先分段。')
             const hash=await crypto.subtle.digest('SHA-256',await file.arrayBuffer())
             if(!btn.isConnected)return
             if(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')!==part.content.sha256)throw Error('与课程声明的文件不一致，请重新选择。')
             const media=el(part.format),url=URL.createObjectURL(file)
             media.controls=true;media.src=url;media.style.width='100%';media.setAttribute('aria-label',part.title)
             btn.replaceWith(media);notify()
             const observer=new MutationObserver(()=>{if(!media.isConnected)cleanupMedia()})
             function cleanupMedia(){observer.disconnect();media.pause();media.removeAttribute('src');URL.revokeObjectURL(url)}
             cleanup=cleanupMedia;observer.observe(document.body,{childList:true,subtree:true})
           }catch(e){err(e)}finally{btn.disabled=false}
         };f.click()
       })
       content.append(btn)
     }else play(part,preview,content)
   }
   app.content.forEach((x,i)=>nav.append(button(x.title,()=>selectPage(i))))
   page.append(nav,content);selectPage(0)
 }

 function play(app,preview=false,child=null){
   if(app.format==='pages')return lesson(app,preview)
   const {title,content,format}=app
   if(['prompt','shortcut'].includes(format)&&!parent())return
   const page=child||stage((preview?'本地预览 · ':'')+title,preview)
   if(format==='shortcut'){
     if(!preview&&typeof paths13!=='undefined'&&paths13.has(content))page.append(button('进入 '+title,()=>openPath13(content),'main68'))
     else page.append(el('p','',preview?'预览不会调用连接器。':'请从桌面打开家有同桌 WorkBuddy，在同一档案的“我的应用”中使用。'))
   }else if(format==='prompt'||format==='markdown'){
     for(const line of content.split('\n')){
       if(line.trim())page.append(el(/^#{1,2} /.test(line)?'h3':'p','reading68',line.replace(/^#{1,2} /,'')))
     }
     if(format==='prompt'&&!preview)page.append(button('复制提示词',async()=>{
       try{await navigator.clipboard.writeText(content);notify('已复制，粘贴前请检查内容。')}catch{notify('请选中文字手动复制。',true)}
     },'main68'))
   }else{
     let i=0,right=0
     const block=el('div','exercise68');page.append(block)
     function step(){
       const q=content[i],label=el('p','fine68','第 '+(i+1)+' / '+content.length+' 题 · 本次练习不计入成绩')
       const title=el('h3','reading68',q.question||q.front);title.tabIndex=-1
       block.replaceChildren(label,title);title.focus({preventScroll:true})
       const next=button(i===content.length-1?'完成练习':'下一题',()=>{
         if(++i<content.length)return step()
         block.replaceChildren(el('h3','',format==='quiz'?'本次答对 '+right+' / '+content.length+' 题':'已复习 '+content.length+' 张卡片'),button('再练一次',()=>{i=right=0;step()},'main68'))
       },'main68')
       const result=el('div','answer68');result.setAttribute('role','status')
       if(format==='cards'){
         const flip=button('翻面看答案',()=>{flip.remove();result.textContent=q.back;block.append(next);next.focus()},'main68')
         block.append(flip,result)
       }else{
         const opts=el('div','opts68')
         q.options.forEach((option,j)=>opts.append(button(String.fromCharCode(65+j)+'　'+option,()=>{
           for(const b of opts.children)b.disabled=true
           const yes=q.answer===j;if(yes)right++
           result.textContent=(yes?'答对了。':'再想想，正确选项是 '+String.fromCharCode(65+q.answer)+'。')+q.why
           block.append(next);next.focus()
         })))
         block.append(opts,result)
       }
     }
     step()
   }
 }
 let dev73=null
 function develop(){
   const intro=el('div','stage68 studio73')
   const header=el('div','top73'),left=el('div')
   left.append(el('small','','家有同桌  /  应用市场'),el('h2','','开发者工作台'),el('p','','在本机检查和预览应用，确认内容后再向 GitHub 仓库投稿。'))
   header.append(left,link('开发指南 ↗','/blob/main/CONTRIBUTING.md'))
   const layout=el('div','studioLayout73'),desk=el('section','studioDesk73'),aside=el('aside','studioSide73')
   intro.append(header,layout);layout.append(desk,aside)
   const title=el('div','actions68'),picker=el('select')
   picker.setAttribute('aria-label','选择开发模板')
   const base={id:'my-cards',title:'我的词卡',author:'作者笔名',version:'1.0.0',summary:'看词义，试着拼写，再翻面核对。',subject:'英语',type:'应用',format:'cards',changes:'首次发布',content:[{front:'书桌',back:'desk'}]}
   const templates=[base,{...base,id:'my-lesson',title:'温度计上的数学',summary:'读一段气温记录，用一道题核对温差。',subject:'数学',format:'pages',content:[{title:'读一读',format:'markdown',content:'早晨气温为零下 2 度，午间升至零上 3 度。试着在数轴上画出两次读数。'},{title:'试一试',format:'quiz',content:[{question:'午间比早晨暖了多少度？',options:['1 度','5 度'],answer:1,why:'从 −2 到 0 上升 2 度，再升 3 度，总共升了 5 度。'}]}]}]
   for(const name of ['词卡模板','多页课程模板'])picker.append(new Option(name,String(picker.options.length)))
   const editor=el('textarea','json73')
   editor.setAttribute('aria-label','应用 JSON');editor.spellcheck=false;editor.wrap='soft';editor.maxLength=131072
   const key=JSON.stringify([learner47,parent()])
   if(dev73?.key!==key)dev73={key,value:JSON.stringify(base,null,2),choice:0,dirty:false}
   editor.value=dev73.value;picker.value=String(dev73.choice)
   const state=el('div','run73'),meta=el('div','meta73'),file=el('input'),path=el('code'),note=el('small')
   state.setAttribute('role','status')
   file.type='file';file.accept='.json';file.hidden=true
   const draftChanged=()=>!dev73.dirty||confirm('替换当前编辑区？需要保留修改时，请先下载 JSON。')
   picker.onchange=()=>{
     if(!draftChanged()){picker.value=String(dev73.choice);return}
     dev73.choice=picker.selectedIndex;editor.value=JSON.stringify(templates[dev73.choice],null,2)
     dev73.dirty=false;refresh()
   }
   const upload=button('打开 JSON',()=>file.click())
   file.onchange=async()=>{
     const selected=file.files[0];file.value=''
     if(!selected||!draftChanged())return
     if(selected.size>131072){state.textContent='文件超过 128 KB，已保留原稿。';return}
     try{
       const text=await selected.text()
       if(!desk.isConnected||dev73?.key!==key)return
       editor.value=text;dev73.dirty=true;refresh()
     }catch{state.textContent='没有读到文件，请换一个 JSON。'}
   }
   const save=button('下载 JSON',()=>{
     const x=refresh()
     if(x){download(x.version+'.json',editor.value);dev73.dirty=false}
   })
   const run=button('校验并预览',()=>{
     const x=refresh()
     if(!x)return
     const raw=new TextEncoder().encode(editor.value)
     let str='';for(let i=0;i<raw.length;i+=8192)str+=String.fromCharCode(...raw.subarray(i,i+8192))
     confirmParent('预览未发布的内容','本机将校验应用内容。预览不安装应用，也不写入学习记录。','预览',async pin=>play(await api68('preview',{file:btoa(str),pin}),true))
   },'main68')
   function refresh(){
     const text=dev73.value=editor.value
     state.removeAttribute('data-error');meta.replaceChildren();path.textContent='apps/应用标识/版本号.json'
     run.disabled=save.disabled=true
     note.textContent=Math.ceil(new Blob([text]).size/1024)+' / 128 KB'
     try{
       if(new Blob([text]).size>131072)throw Error('内容超过 128 KB，请拆分成几个小专题。')
       let x
       try{x=JSON.parse(text)}catch(e){throw Error('JSON 格式有误，请检查逗号、引号及括号。'+(e.message.match(/position \d+/)?.[0]||''))}
       if(!x||Array.isArray(x)||typeof x!=='object')throw Error('请提供单个应用的 JSON。')
       const miss=['title','id','author','version','summary','subject','type','format','changes'].filter(k=>typeof x[k]!=='string'||!x[k].trim())
       if(miss.length)throw Error('请填写 '+miss.join('、'))
       if(typeof x.id!=='string'||x.id.length>48||!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(x.id))throw Error('应用标识请用小写字母开头，只含字母、数字和短横线。')
       if(typeof x.version!=='string'||!/^(?:0|[1-9][0-9]{0,4})(?:\.(?:0|[1-9][0-9]{0,4})){2}$/.test(x.version))throw Error('版本号请用 1.0.0 这样的格式。')
       if(!x.content||!String(x.content).trim()||Array.isArray(x.content)&&!x.content.length)throw Error('请添加应用内容。')
       meta.append(el('b','',x.title),el('span','',x.subject+' · '+x.author+' · v'+x.version))
       path.textContent='apps/'+x.id+'/'+x.version+'.json'
       state.textContent='基础信息齐全，下一步可在本机校验内容。'
       run.disabled=save.disabled=false
       return x
     }catch(e){state.dataset.error='1';state.textContent=e.message}
   }
   editor.oninput=()=>{dev73.dirty=true;refresh()}
   title.append(el('h3','','应用草稿'),picker,upload,file)
   const actions=el('div','actions68')
   actions.append(note,save,run)
   desk.append(title,meta,editor,state,actions,el('small','','草稿只在当前应用页保留，离开前请下载。'))
   const pathBox=el('div','path73')
   pathBox.append(el('h3','','投稿路径'),path,button('复制路径',async()=>{
     try{await navigator.clipboard.writeText(path.textContent);state.textContent='投稿路径已复制。'}
     catch{const range=document.createRange();range.selectNodeContents(path);getSelection().removeAllRanges();getSelection().addRange(range);state.textContent='已选中路径，请复制。'}
   }))
   const steps=el('div')
   steps.append(el('h3','','发布前检查'))
   for(const label of ['已填写作者、版本和更新说明','已核对题目、答案和解析','有权分发内容，不含孩子资料','已在本机预览并核对页面']){
     const l=el('label'),c=el('input');c.type='checkbox';l.append(c,label);steps.append(l)
   }
   const post=el('div','actions68')
   post.append(link('复刻仓库 ↗','/fork'),link('提交审核 ↗','/compare'))
   aside.append(pathBox,steps,el('p','','把 JSON 上传到自己的仓库，再发起合并请求。维护者审核签名后，家庭用户自行安装。'),post)
   const foot=el('div','devFoot73')
   for(const [h,desc,actions] of [
      ['版本与反馈','查看审核进展，按反馈修订后递增版本号。',[link('待审核 ↗','/pulls'),link('版本记录 ↗','/commits/main/'),link('用户反馈 ↗','/issues')]],
      ['开发者直售','开发者负责收款、授权交付和退款。仅提交公开说明，付费正文请勿上传。',[link('直售接入指南 ↗','/blob/main/DIRECT.md')]],
      ['本机安装','安装情况仅保存在本机，按当前档案显示。',[button('查看本机安装',()=>select(1))]]
   ]){
      const group=el('section'),line=el('div','actions68')
      line.append(...actions);group.append(el('h3','',h),el('p','',desc),line);foot.append(group)
   }
   intro.append(foot);body.replaceChildren(intro);refresh()
 }
 select(0)
}
