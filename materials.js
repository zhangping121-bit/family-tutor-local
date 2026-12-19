// Everything displayed in a subject comes from the current user's imports.
let library = [],
  clips = {},
  edition9 = '',
  versions12 = false,
  learning20
const same12 = {},
  clipVersion = 'local',
  cache11 = {}
const catalogApps = {
  英语: [
    ['english', '英语课文背诵', '听读、慢速、提示背诵和录像', 'book', 'blue'],
    ['songs', '听英文歌', '导入歌曲和歌词，分句练习', 'music', 'violet'],
    ['oral', '口语练习', '听示范、跟读和录制回放', 'sound', 'teal'],
    ['grammar', '语法顺口溜', '整理口诀、听读和默写', 'check', 'indigo'],
    ['phonics', '音标练习', '听音、跟读和回放', 'play', 'blue'],
    ['scenes', '看图记词', '添加自己的场景图片和单词'],
    ['words', '每日拼写', '听音默写，优先复练错词'],
    ['bank', '词库听写', '导入自己的词表，按词听写'],
    ['themes', '课本单元', '按单元整理词句并跟读'],
  ],
  语文: [
    ['chars', '语文字词', '添加自己的字词和读音，练习听写', 'pencil', 'rose'],
    ['classical', '文言文', '慢速跟读，提示背诵和录像', 'file', 'forest'],
    ['sample', '作文范文', '整理范文和写作笔记', 'pen', 'orange'],
    ['poems', '古诗背诵', '逐句听读、遮字练习和录像'],
    ['essay', '作文批改', '分段批注、修改与本机模型建议'],
    ['chinese', '顺口溜', '记口诀，练习复述'],
    ['novels', '名著图读', '添加人物图和情节笔记'],
    ['classics', '原著精读', '原文、插图与复述'],
    ['jojo', '语文阅读课', '导入自己的阅读课程和笔记'],
  ],
  数学: [
    ['geometry', '动态几何', '拖动顶点，观察角度与边长'],
    ['formulas', '公式与真题', '对照原卷整理公式'],
    ['kp', '数学知识', '从自己的试卷查看知识点和练习'],
  ],
  道法: [['civic', '道法背诵', '用自己的笔记分句背诵，核对默写差异']],
  地理: [['climate', '气候图解', '输入各月气温与降水，生成气候图']],
}
const dictKeys = ['bank', 'words', 'chars', 'scenes', 'songs', 'themes']
const allApps = Object.values(catalogApps).flat()
const materialSubject = (k) => Object.keys(catalogApps).find((s) => catalogApps[s].some((a) => a[0] === k))
const records = (k) => Object.entries(get11('material')).filter(([id, x]) => x?.app === k)
const spelling = {
  get words() {
    return records('words').flatMap(([id, x]) => x.text.split('\n').map((w, i) => ({ e: id + '_' + i })))
  },
  stop() {
    window.speechSynthesis?.cancel()
  },
  menu() {
    openPath13('words')
  },
}
const poetry = {
  get poems() {
    return records('poems').map(([id, x]) => ({ id, name: x.title, writer: '自备资料', term: '', body: x.text }))
  },
  open(i) {
    studyText('poems', this.poems[i]?.id)
  },
  menu() {
    openPath13('poems')
  },
  stop27: spelling.stop,
}
const words13 = [],
  state13 = () => get11('my-spelling')
function buildMaterials() {
  ids11.material = '0000000000000000000000000000000000000000000000000000000000000022'
  const routes = allApps.map(([k, title, desc]) => [k, title, 'own_' + k, () => openMaterial(k), desc])
  const cards = allApps
    .filter((a) => a[3])
    .map(([key, title, desc, icon, color]) => ({ key, title, desc, icon, color, open: () => openPath13(key) }))
  learning20 = {
    routes: [],
    keys: ['english'],
    cards,
    aliases: {},
    isApp: (k) => cards.some((a) => a.key === k),
    leave: spelling.stop,
  }
  return Object.fromEntries(
    Object.keys(catalogApps).map((s) => [s, routes.filter(([k]) => materialSubject(k) === s)]),
  )
}

function promptCard(q, o) {
  const text = (q.text || '').trim(),
    sub = subjectOf(o)
  const tag = histFor(o)[q.n]?.topicLabel || text.slice(0, 22) || '对照原卷'
  const a = {
    知识点: tag,
    概念: '先明确问题和条件，找出两者的联系。',
    生活实例: '换个熟悉的场景说明这个关系。',
    开场问题: '这道题要你回答什么？你能先用自己的话说一次吗？',
    递进提示: '圈出一个能用上的条件。你准备先用哪一个？',
    推导: '标出题目要求和限制条件；说出判断的依据；把结果放回原题检查',
    结论: q.answer || '请对照原卷或由家长核对。',
    易错: '有没有漏看范围、单位或否定词？',
    变式: '如果改变一个条件，你原来的方法还能用吗？请举例说明。',
    变式答案: '核对新条件、推理过程和结论是否一致。',
    检测: '盖住答案，自己完成这道题并说出理由。',
    检测答案: q.answer || '请家长看解题过程并核对原卷。',
    探究: '去掉一个已知条件，还能得出结论吗？',
    探究解释: '说清这个条件在哪一步用到。',
  }
  if (sub === '数学') {
    const m = text
      .normalize('NFKC')
      .replace(/\s/g, '')
      .match(/(?:^|[^\d.-])([1-9]\d{0,2})[xX]([+-]\d{1,3})=(-?\d{1,4})(?![\d.])/)
    if (m && text.split(/[=＝]/).length === 2) {
      const k = +m[1],
        b = +m[2],
        y = +m[3],
        z = y - b,
        ans = z % k ? z + '/' + k : String(z / k)
      Object.assign(a, {
        知识点: '一元一次方程',
        开场问题: '想把 x 单独留在左边，先要去掉哪一项？',
        递进提示: '等式左右两边要做相同的运算。',
        推导:
          '两边同时' +
          (b > 0 ? '减去' : '加上') +
          Math.abs(b) +
          '，得到 ' +
          k +
          'x = ' +
          z +
          '；同除以 ' +
          k +
          '，得到 x = ' +
          ans +
          '；代回原式核对',
        结论: 'x = ' + ans,
        易错: '移项要注意正负号。',
        变式: '解方程 ' + k + 'x' + m[2] + ' = ' + (k * 3 + b),
        变式答案: 'x = 3',
      })
    }
  }
  if (sub === '英语' || sub === '语文') a.递进提示 = '在原文中指出支持你判断的词或句子，联系前后文再读一遍。'
  return a
}
async function refreshLocal() {
  library = await api('library')
  clips = Object.fromEntries(
    library
      .filter((x) => x.type.startsWith('video/'))
      .map((x) => [
        x.id,
        { ...x, title: x.name.replace(/\.[^.]+$/, ''), file: x.name, folder: x.subject + ' / 自备视频' },
      ]),
  )
  onDisk = new Set(Object.keys(clips))
  const sources = new Map(all.map((o) => [o.id, o]))
  for (const a of Object.values(evening.pack)) {
    const o = sources.get(a.source),
      x = o?.items.find((item) => item.n === a.n)
    if (x) a.vid = questionClips(o, x)
  }
}
const actualFiles27 = (ids) => (ids || []).filter((k) => onDisk.has(k))
function topicClips(sub, t) {
  return Object.values(clips)
    .filter(
      (c) =>
        c.subject === sub &&
        [c.name.replace(/\.[^.]+$/, ''), t].every(Boolean) &&
        (c.name.includes(t) || t.includes(c.name.replace(/\.[^.]+$/, ''))),
    )
    .map((c) => c.id)
}
const questionClips = (o, x) => [
  ...new Set(
    [
      get11('material')['lesson_x' + o.id + '_' + x.n]?.video,
      ...topicClips(subjectOf(o), x.ai?.知识点 || x.text),
    ].filter(Boolean),
  ),
]
const refClips = (r, i) => topicClips(r.subject, r.cards?.[i]?.[0] || '')
const lessonVideos = (ids) =>
  actualFiles27(ids)
    .map((id) => B('▷ ' + H(clips[id].title), "playFile('" + id + "')"))
    .join('')
const qVideos = (o, x) => lessonVideos(questionClips(o, x))
const mediaFailure9 = (el) => el.replaceWith('当前浏览器无法播放该格式，请换用其他文件。')
function mediaTag(x) {
  const url = '/api/video/' + x.id,
    kind = x.type.split('/')[0]
  if (kind === 'image') return `<img style="max-width:100%;max-height:60vh" src="${url}" alt="${H(x.name)}">`
  if (['audio', 'video'].includes(kind))
    return `<${kind} controls playsinline style="width:100%;max-height:60vh" src="${url}"></${kind}>`
  return `<a href="${url}" download>下载副本</a>`
}
function openClip(k, at = null) {
  const d = $('videoPane')
  if (!clips[k] || !onDisk.has(k)) return tip('找不到这节课，请检查本机资料。')
  if (guard29.blocked) return guard29.crisis()
  halt()
  d.onclose = () => {
    if (d.open) return
    coach29.watch36.stop(d)
    d.replaceChildren()
    $('mediaItems')?.redraw?.()
  }
  coach29.watch36.open(d, k, at)
  if (!d.open) d.showModal()
}
function playFile(id) {
  if (clips[id]) return openClip(id)
  const x = library.find((y) => y.id === id)
  if (!x) return
  const d = $('videoPane')
  d.innerHTML = `<div class=row><b>${H(x.name)}</b><button class=push onclick="this.closest('dialog').close()">关闭</button></div>${mediaTag(x)}`
  d.onclose = () => d.replaceChildren()
  d.showModal()
}
function movieShelf() {
  showFiles(true)
}
function own13() {
  showFiles(false)
}
function showFiles(video) {
  const page = video ? 'movieShelf' : 'ownPage13'
  ui11(
    page,
    `<div class=tools11><h1>${video ? '本机视频' : '自备资料'}</h1><button onclick="openPath13('apps')">应用中心</button></div>
 ${video?'':`<section class="paper11 own81"><h2>添加学习资料</h2><div class="row">${window.received97?.count()?'<button onclick="received97.open()">收到的原文与附件</button>':''}
 ${student24.active()||guard29.visitor?'':'<button class="green" onclick="openPacks50(\'mount\')">挂载文件夹</button><button onclick="openPacks50(\'file\')">导入文件</button>'}
 <button onclick="openPacks50(\'shelf\')">查看已添加的资料</button><button onclick="familyPractice73.launch('recite','add')">拍照或粘贴课文</button>
 </div>${student24.active()||guard29.visitor?'<p>挂载或导入资料请切换到家长模式。</p>':'<p>可按试卷、资料、字帖、音视频整理。挂载后核对教材和章节，再确认激活。只读原件，换入口可能需要重新授权。</p><div class="drop97"><b>把图片、资料或文件夹拖到这里</b><br>也可按 Ctrl + V 粘贴截图。图片、PDF 和音视频可保存原件，Word、PPT 和纯文本会转到「笔记与资料」核对文字。</div>'}</section>`}
 <section class=paper11><div class=row><select id=mediaSub>${optionsSubjects(vidSubject || activeSubject)}</select>
 <label>添加${video ? '视频' : '文件'} <input type=file multiple id=adding accept="${video ? 'video/*' : '.mp4,.webm,.mp3,.wav,.m4a,.ogg,.png,.jpg,.jpeg,.webp,.txt,.docx,.pdf'}"></label></div>
 <p>文件复制到这台电脑。视频名称包含知识点时，可在对应讲题页打开。请自行备份“我的资料”文件夹。</p><div role=status id=mediaStatus></div></section>
 ${video ? '<div id="tabs36" data-mode="all"></div>' : ''}<div class=row>${video ? '<select aria-label="筛选视频学科" id="videoSubject57">'+optionsSubjects(vidSubject,true)+'</select>' : ''}<input type=search id=mediaQuery placeholder="${video ? '搜课程、学科或笔记' : '按名称或学科搜索'}" value="${H(vidSearch)}"></div><section id=mediaItems></section>`,
  )
  const familyOnly81=()=>student24.active()||guard29.visitor
  if(familyOnly81())$('adding').closest('section').hidden=true
  function drawFiles() {
    const result = $('mediaItems'),
      watch = coach29.watch36
    const norm = (x) =>
      String(x || '')
        .normalize('NFKC')
        .toLowerCase()
    const terms = norm($('mediaQuery').value).trim().split(/\s+/)
    if (video) watch.index()
    const visible = library.filter(
      (x) =>
        (!video || (clips[x.id] && (!$('videoSubject57').value || $('videoSubject57').value === x.subject))) &&
        terms.every((t) => norm(x.name + ' ' + x.subject + ' ' + (video ? watch.keywords(x.id) : '')).includes(t)),
    )
    if (
      video &&
      watch.shelf(
        visible.map((x) => clips[x.id]),
        result,
        norm,
        terms,
        {},
      )
    )
      return
    $('mediaItems').innerHTML =
      visible

        .map(
          (x) =>
            `<div class="row sheet"><small>${H(x.subject)}</small><strong class=flex>${H(x.name)}${video ? watch.badge(x.id) : ''}</strong>${B('打开', "playFile('" + x.id + "')")}${familyOnly81()?'':B('移除副本', "removeFile('" + x.id + "'," + video + ')', 'flat')}</div>`,
        )
        .join('') || '<p class=sheet>暂无匹配的资料。请在上方选择自己的文件。</p>'
  }
  $('mediaItems').redraw = drawFiles
  $('mediaQuery').oninput = drawFiles
  if (video) $('videoSubject57').onchange = e => {
    vidSubject = e.target.value
    if (vidSubject) $('mediaSub').value = vidSubject
    drawFiles()
  }
  $('adding').onchange = async (e) => {
    if(familyOnly81())return
    const status = $('mediaStatus'),
      subject = $('mediaSub').value
    try {
      for (const file of e.target.files) {
        status.textContent = '正在导入 ' + file.name
        await addFile(file, subject, 'own')
      }
      status.textContent = '导入完成。'
    } catch (err) {
      status.textContent = err.message
    } finally {
      await refreshLocal()
      if (status.isConnected) drawFiles()
    }
  }
  drawFiles()
}
async function addFile(file, subject, category) {
  const f = new FormData()
  f.append('file', file)
  f.append('subject', subject)
  f.append('category', category)
  return api('library', f)
}
async function removeFile(id, video) {
  if(student24.active()||guard29.visitor)return
  if (!confirm('移除应用中的副本？原始文件仍保留。')) return
  await api('library/remove', { id })
  await refreshLocal()
  showFiles(video)
}
// A recall round uses imported questions. Looking at a hint never awards a correct answer.
function subjectCards57(subjectIndex = subjects.indexOf(activeSubject)) {
  const subject = subjects[subjectIndex]
  if (!subject || document.getElementById('recall57')) return
  const cards = []
  for (const paper of all) {
    if (subjectOf(paper) !== subject || !fits(paper)) continue
    for (const item of paper.items) cards.push({paper, item})
  }
  const d = document.createElement('dialog')
  d.id = 'recall57'
  d.className = 'fdLinkDialog56'
  d.setAttribute('aria-label', subject + '知识卡')
  d.innerHTML = '<header><h2>' + H(subject) + ' · 知识卡</h2><button type="button">关闭</button></header><section aria-live="polite"></section>'
  const area = d.querySelector('section')
  d.querySelector('button').onclick = () => d.close()
  d.onclose = () => d.remove()
  document.body.append(d)
  d.showModal()
  let deck = cards, again = [], at = 0
  function draw() {
    d.scrollTop = 0
    if (!deck.length) {
      area.innerHTML = '<h3>当前筛选范围还没有知识卡</h3><p>试试放宽年级、学期或考试类型。导入试题后，每道题都会有一张卡。</p>'
      if (!student24.active() && !guard29.visitor) {
        const add = document.createElement('button')
        add.textContent = '导入' + subject + '试题'
        add.onclick = () => { d.close(); activeSubject = subject; openPath13('questions') }
        area.append(add)
      }
      return
    }
    if (at === deck.length) {
      area.innerHTML = '<h3>这一轮看完了 ' + deck.length + ' 张卡</h3><p>' +
        (again.length ? '再试试刚才标记的 ' + again.length + ' 张，这次先自己说出第一步。' : '合上提示，把刚才的思路讲给家人听听。') +
        '</p><button class="green">' + (again.length ? '只练标记的卡' : '完成') + '</button>'
      const next = area.querySelector('button')
      next.onclick = () => {
        if (!again.length) return d.close()
        deck = again; again = []; at = 0; draw()
      }
      next.focus()
      return
    }
    const {paper, item} = deck[at]
    const a = item.ai || {}
    const stem = item.text || item.d?.[1] || '请打开原题，对照题图回忆。'
    area.innerHTML = `<small class="source57"><span>第 ${at+1} / ${deck.length} 张　·　第 ${H(item.n)} 题</span>
        <span>${paper.name === stem ? '' : H(paper.name)}</span></small>
      <progress max="${deck.length}" value="${at+1}" aria-label="本轮位置"></progress>
      <h3 tabindex="-1">${H(stem)}</h3><p>${H(a.开场问题 || item.d?.[2] || '你准备从哪个条件入手？')}</p>
      <details><summary>翻看思路</summary><strong>${H(labelTopic(paper,item))}</strong>
        <p>${H(a.递进提示 || item.d?.[3] || '找出题目要求和已知条件。')}</p>
        ${a.易错 ? '<p>留心　' + H(a.易错) + '</p>' : ''}</details>
      <div class="row"><button data-original>回到原题</button><button data-repeat>再练一次</button>
        <button class="green" data-next>${at+1 === deck.length ? '结束本轮' : '下一张'}</button></div>
      <small>本轮只做回忆练习，不计入答题成绩。</small>`
    area.querySelector('h3').focus({preventScroll:true})
    area.querySelector('[data-original]').onclick = () => {
      const i = all.findIndex(o => o.id === paper.id)
      if (i < 0 || !all[i].items.some(x => x.n === item.n)) {
        d.close(); tip('原题已变动，请重新打开知识卡。'); return
      }
      d.close(); activeSubject = subject; openSubjectQ(i, item.n, -1)
    }
    area.querySelector('[data-repeat]').onclick = () => { again.push(deck[at++]); draw() }
    area.querySelector('[data-next]').onclick = () => { at++; draw() }
  }
  draw()
}

function subjectsPage() {
  const stats35 = []
  ui11(
    'subjectsPage',
    `<div class="tools11 subjectTools65"><h1>${H(profileGrade45())}学科</h1>${B('导入试卷', "openPath13('papers')", 'green')}</div>
 ${facetBox()}<div class=grid role="group" aria-label="各科资源，同一视频跨版本只计一次">${subjects
   .map((s, i) => {
     const books = all.filter((o) => subjectOf(o) === s && fits(o)),
       items = books.flatMap((o) => o.items)
     const counts = [
       new Set(items.flatMap(x => x.ts.map(t => topics[t]?.[0] || '待核对'))).size,
       items.length,
       new Set(Object.entries(clips).filter(([, c]) => c.subject === s).map(([id, c]) => c.id || id)).size,
     ]
     stats35.push([s, ...counts, books.length])
     return `<article><div class=row><h2>${B(s + ' ›', 'subjectPage14(' + i + ')', 'flat')}</h2>${B('试卷 ' + books.length, "deskSubject14('" + s + "')", 'push')}</div>
   <div class=row>${['知识点', '知识卡', '视频'].map((n, j) => B('<strong>' + counts[j] + '</strong><br>' + n, j === 2 ? "videos11('" + s + "')" : j === 1 ? "subjectCards57(" + i + ")" : "activeSubject='" + s + "';indexKnowledge()", 'flex')).join('')}</div></article>`
   })
   .join('')}</div>${design35.resources(stats35)}`,
  )
}
function subjectPage14(i) {
  const s = (activeSubject = subjects[i])
  const links = material14[s] || []
  ui11(
    'subjectDesk' + i,
    `<div class=tools11><h1>${s}</h1>${B('＋ 导入试卷', "shelf('paper')", 'green')}</div>
 <div class=row>${B('我的试卷', 'deskSubject14(activeSubject)')}${B('知识点', 'indexKnowledge()')}${B('知识卡', 'subjectCards57()')}${B('本学科错题', 'logSubject=activeSubject;ledger()')}${B('自备资料', 'own13()')}</div>
 <div class=grid>${links.map(([k, t, , , desc]) => `<article><h2>${B(t, "openPath13('" + k + "')", 'flat')}</h2><small>${desc}</small></article>`).join('')}</div>`,
  )
  window.showLinks53?.($('root'),s)
}
function bookCards() {
  today()
}
function kbPage11(s) {
  activeSubject = s
  indexKnowledge()
}
function openMaterial(k) {
  if (k === 'geometry') return geometry()
  if (k === 'climate') return climate()
  if (k === 'kp') return indexKnowledge()
  const [, title, desc] = allApps.find((a) => a[0] === k)
  const list = records(k)
  ui11(
    'own_' + k,
    `<div class=tools11><h1>${title}</h1>${B('应用中心', "openPath13('apps')")}</div><p>${desc}</p>
 ${k === 'formulas' ? B('对照原卷', 'indexKnowledge()') : ''}
 ${['english','oral','poems','classical','civic'].includes(k)?`<div class="quick73"><button class=green onclick="familyPractice73.launch('${k==='oral'?'oral':'recite'}','add')">${k==='oral'?'添加口语材料':'添加背诵材料'}</button><button onclick="familyPractice73.launch('${k==='oral'?'oral':'recite'}')">我的课文</button><button onclick="familyPractice73.launch('recite','history')">练习记录</button></div>`:''}
 <details class=paper11 ${list.length ? '' : 'open'}><summary>添加自己的材料</summary>
 <form id=textForm><p><input name=title maxlength=80 placeholder="标题或单元名称" required> <label>导入文本 <input type=file accept=".txt,.csv" id=loadText></label></p>
 <textarea name=body rows=7 maxlength=36000 required style="width:100%" placeholder="${dictKeys.includes(k) ? '每行一个单词或句子，释义可用制表符分隔' : '在这里粘贴课文、笔记或习题'}"></textarea>
 <p><label>附上自己的音频、视频或图片 <input name=media type=file accept="audio/*,video/*,image/*"></label></p>
 <button class=green>保存并学习</button> <span role=status></span></form></details>
 ${list.map(([id, r]) => `<div class="sheet row"><b class=flex>${H(r.title)}</b>${B('学习', "studyText('" + k + "','" + id + "')")}${B('删除', "removeText('" + k + "','" + id + "')", 'flat')}</div>`).join('')}`,
  )
  $('loadText').onchange = async (e) => {
    if (e.target.files.length) {
      const file = e.target.files[0]
      $('textForm').elements.body.value = (await file.text()).slice(0, 36000)
      $('textForm').elements.title.value = file.name.slice(0, 80)
    }
  }
  $('textForm').onsubmit = async (e) => {
    e.preventDefault()
    const f = e.target,
      fields = f.elements,
      media = fields.media.files[0],
      id = crypto.randomUUID()
    if (!fields.body.value.trim() || !fields.title.value.trim()) return tip('请填写材料标题和正文。')
    f.querySelector('button').disabled = true
    try {
      const attachment = media ? await addFile(media, materialSubject(k), k) : null
      if (attachment) await refreshLocal()
      await put11('material', id, {
        app: k,
        title: fields.title.value.trim(),
        text: fields.body.value.trim().slice(0, 36000),
        media: attachment?.id,
      })
      if (f.isConnected) studyText(k, id)
    } catch (err) {
      f.querySelector('[role=status]').textContent = err.message
    } finally {
      f.querySelector('button').disabled = false
    }
  }
}
async function removeText(k, id) {
  if (!confirm('删除此学习文本？媒体副本可在自备资料中另行移除。')) return
  await put11('material', id, null)
  openMaterial(k)
}

function sayText(text, lang, rate = 1) {
  if (!window.speechSynthesis) return tip('此浏览器不支持朗读。')
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang
  u.rate = rate
  const local = speechSynthesis
    .getVoices()
    .find((v) => v.localService && v.lang.toLowerCase().startsWith(lang.slice(0, 2)))
  if (!local) return tip('暂未找到本机对应语音，请安装 Windows 语音包。')
  u.voice = local
  speechSynthesis.speak(u)
}
const normalize40 = (s) => s.normalize('NFKC').toLowerCase().replace(/[\s，。,.!！?？、；;：:“”「」]/gu, '')
function compare40(reference,heard){
   const clean = (text) => Array.from(normalize40(text))
   const a=clean(reference),b=clean(heard)
   // Bound the quadratic comparison for pasted passages. Still check the whole answer.
   if (a.length > 700 || b.length > 700) return {parts:['请对照原文，分成短句可标出差异。'],result:H(reference)}
   const d=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1))
   for(let i=a.length-1;i>=0;i--)for(let j=b.length-1;j>=0;j--)d[i][j]=a[i]===b[j]?1+d[i+1][j+1]:Math.max(d[i+1][j],d[i][j+1])
   let i=0,j=0,missing='',extra='',result='',parts=[]
   function flush(){
    if(!missing&&!extra)return
    parts.push(missing?(extra?'“'+H(extra)+'” → “'+H(missing)+'”':'可能漏背“'+H(missing)+'”'):'多出了“'+H(extra)+'”')
    if(missing)result+='<mark>'+H(missing)+'</mark>'
    missing='';extra=''
   }
   while(i<a.length||j<b.length){
    if(i<a.length&&a[i]===b[j]){flush();result+=H(a[i]);i++;j++}
    else if(j===b.length||i<a.length&&d[i+1][j]>=d[i][j+1])missing+=a[i++]
    else extra+=b[j++]
   }
   flush()
   return {parts,result}
 }

function studyText(k, id) {
  const x = get11('material')[id]
  if (!x) return openMaterial(k)
  const lang = materialSubject(k) === '英语' ? 'en-US' : 'zh-CN',
    file = library.find((a) => a.id === x.media)
  const lines = x.text
    .split(dictKeys.includes(k) ? /\n/ : /\n|(?<=[。！？.!?])/)
    .map((s) => s.trim())
    .filter(Boolean)
  let i = 0,
    hidden = false
  ui11(
    'own_' + k,
    `<div class=tools11><h1>${H(x.title)}</h1>${B('返回目录', "openMaterial('" + k + "')")}</div>
 <article>${file ? mediaTag(file) : ''}<div class=row><button id=readText>朗读</button><button id=slowText>慢速</button><button id=cueText>提示背诵</button><button id=coverText>遮住原文</button><button onclick="recorder23.film()">录制背诵视频</button></div>
 <p id=original style="white-space:pre-wrap"></p><div class=row><button id=prevLine>上一句</button><span id=nLine></span><button id=nextLine>下一句</button><button id=hear>听这一句</button></div>
 <p id=lineText></p><form id=repeatLine><input autocomplete=off placeholder="听写或凭记忆输入" required><button class=green>核对</button> <span role=status></span></form></article>
 <section class=paper11><h2>${k === 'essay' ? '作文批注与修改' : '学习笔记'}</h2><textarea id=editNote rows=4 style="width:100%">${H(x.note || '')}</textarea><button id=saveNote>保存笔记</button>
 <button id=askModel>${k === 'essay' ? '用本机模型逐段批改' : '请本机模型出题'}</button><p id=aiResult style="white-space:pre-wrap"></p></section>`,
  )
  const original = $('original'),
    form = $('repeatLine'),
    msg = form.querySelector('span')
  msg.setAttribute('role', 'status')
  msg.style.overflowWrap = 'anywhere'
  form.oninput = () => { msg.textContent = '' }
  const current = () => lines[i].split('\t')[0].trim()
  const speak = () => sayText(current(), lang, opt11().speed)
  function draw() {
    $('nLine').textContent = i + 1 + ' / ' + lines.length
    $('lineText').textContent = hidden ? '' : lines[i]
    $('prevLine').disabled = i === 0
    $('nextLine').disabled = i === lines.length - 1
    form.reset()
    msg.textContent = ''
    form.parentElement.querySelector('.entry73,.recite68')?.remove()
    if(!dictKeys.includes(k)){
      const panel=window.familyRecite68.mount(form.parentElement,lines.length>1 && x.text.length<=1300?x.text:current(),{
        practice:k==='oral'?{kind:'oral',origin:'oral',subject:'英语',title:x.title}:undefined,scope:lines.length>1 && x.text.length<=1300?'本篇':'本句',before:()=>window.speechSynthesis?.cancel()
      })
      form.after(panel.closest('.entry73')||panel)
    }
  }
  original.textContent = x.text
  $('readText').onclick = () => sayText(x.text, lang, opt11().speed)
  $('slowText').onclick = () => sayText(x.text, lang, 0.65)
  $('cueText').onclick = () => {
    hidden = true
    original.textContent = lines.map((s) => s.slice(0, Math.max(1, Math.floor(s.length / 5))) + ' ……').join('\n')
    draw()
  }
  $('coverText').onclick = () => {
    hidden = !hidden
    original.textContent = hidden ? '' : x.text
    $('coverText').textContent = hidden ? '显示原文' : '遮住原文'
    draw()
    if (hidden) speak()
  }
  $('hear').onclick = speak
  $('prevLine').onclick = () => {
    if (i) i--
    draw()
  }
  $('nextLine').onclick = () => {
    i = Math.min(lines.length - 1, i + 1)
    draw()
    if (opt11().autoplay) speak()
  }
  form.onsubmit = (e) => {
    e.preventDefault()
    const answer = form.querySelector('input').value
    const ok = !!normalize40(current()) && normalize40(answer) === normalize40(current())
    if (ok) msg.textContent = '答对了'
    else {
      const diff = compare40(current(),answer)
      msg.innerHTML = diff.parts.join(' · ') + '<br>对照原文　' + diff.result
    }
    const score=window.familyRecite68.compare(current(),answer)
    if(!score.error)msg.append('　背诵正确率 '+score.rate+'%')
    const field = id + '_' + i
    put11('my-spelling', field, { last: day11(), due: day11() + (ok ? 3 : 1), ok })
  }
  $('saveNote').onclick = async () => {
    await put11('material', id, { ...x, note: $('editNote').value.slice(0, 6000) })
    tip('笔记已保存。')
  }
  $('askModel').onclick = () =>
    askLocal(
      x.text,
      k === 'essay' ? '逐段批注，说明修改理由。' : '根据材料给出三道练习题，将答案统一列在最后。',
      $('aiResult'),
    )
  draw()
  if (dictKeys.includes(k)) $('coverText').click()
}
async function askLocal(text, request, node) {
  node.textContent = '正在请本机模型处理…'
  try {
    node.textContent = (await api('ask', { 材料: text, 任务: request })).reply
  } catch (e) {
    node.textContent = e.message
  }
}
function geometry() {
  ui11(
    'own_geometry',
    `<h1>动态几何</h1><article><p>拖动任意顶点，观察边长和内角如何改变。</p>
 <svg id=triangle viewBox="0 0 640 350" style="width:100%;max-height:55vh;touch-action:none"></svg><p id=angles></p><button onclick="geometry()">重置</button></article>`,
  )
  const svg = $('triangle'),
    vertices = [
      [160, 270],
      [485, 270],
      [255, 63],
    ]
  let drag = -1
  function draw() {
    const distance = (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1])
    svg.innerHTML =
      `<polygon points="${vertices.join(' ')}" stroke="var(--brand)" fill="var(--tint)" stroke-width="2"/>` +
      vertices
        .map(
          ([x, y], i) =>
            `<circle data-id="${i}" cx="${x}" cy="${y}" r="10" fill="var(--brand)"/><text x="${x + 13}" y="${y + 6}">${'ABC'[i]}</text>`,
        )
        .join('')
    $('angles').textContent = vertices
      .map((u, i) => {
        const v = vertices[(i + 1) % 3],
          w = vertices[(i + 2) % 3],
          a = distance(u, v),
          b = distance(u, w),
          c = distance(v, w)
        const deg = (Math.acos(Math.max(-1, Math.min(1, (a * a + b * b - c * c) / (2 * a * b)))) * 180) / Math.PI
        return '∠' + 'ABC'[i] + ' ' + (a * b ? deg.toFixed(1) + '°' : '未定义') + '　对边 ' + c.toFixed(1)
      })
      .join('　　 ')
  }
  svg.onpointerdown = (e) => {
    if (e.target.dataset.id != null) {
      drag = +e.target.dataset.id
      svg.setPointerCapture(e.pointerId)
    }
  }
  svg.onpointermove = (e) => {
    if (drag >= 0) {
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse())
      vertices[drag] = [Math.max(15, Math.min(600, p.x)), Math.max(15, Math.min(335, p.y))]
      draw()
    }
  }
  svg.onpointerup = svg.onlostpointercapture = () => (drag = -1)
  draw()
}
function climate() {
  ids11.climate38 = '256bbb156e1e0e108f2a3bd54a3bb3ddade4457f9113de9220bbc2ef9fde5e4f'
  const state = get11('climate38')
  ui11(
    'own_climate',
    `<h1>气候图解</h1><article><p>按 1 至 12 月依次填入数据，数字之间用空格隔开。</p>
  <label>气温 ℃ <input style="width:80%" id=temperatures></label><p><label>降水 mm <input style="width:80%" id=rainfall></label></p>
  <button class=green id=plot>绘制气候图</button><div id=plotArea></div></article>
  <article class=climateRecall38><h2>气候特征背诵</h2><div class="quick73"><button class="green" onclick="familyPractice73.launch('recite','add')">添加背诵材料</button><button onclick="familyPractice73.launch()">我的课文</button><button onclick="familyPractice73.launch('recite','history')">背诵记录</button></div>
  <p>每行写一种气候，名称和特征用空格隔开。先看名称，写完再展开核对。</p>
  <textarea id=traits38 rows=3 maxlength=5000 aria-label="气候与特征" placeholder="气候名称 特征"></textarea>
  <div class=row><label>每轮 <select id=size38><option>2</option><option>3</option><option>4</option></select> 种</label>
  <button class=green id=recite38>开始背诵</button><button hidden id=nextGroup38>下一组</button></div><div id=cards38></div></article>`,
  )
  const plot = $('plotArea'),
    notes = $('traits38'),
    size = $('size38'),
    cards = $('cards38'),
    next = $('nextGroup38')
  notes.value = state.notes || ''
  size.value = state.size || '2'
  let offset = 0
  function recall(saveChanges) {
    const rows = [
      ...new Set(
        notes.value
          .trim()
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter(Boolean),
      ),
    ].map((s) => s.match(/^(\S+)\s+(.+)$/))
    if (rows.some((x) => !x)) return tip('每行都要填写名称和特征，中间用空格隔开。')
    if (saveChanges) {
      put11('climate38', 'notes', notes.value)
      put11('climate38', 'size', size.value)
    }
    const batch = Number(size.value)
    cards.replaceChildren()
    next.hidden = rows.length <= batch
    if (offset >= rows.length) offset = 0
    const date = day11(),
      checks = state.checks?.date === date ? state.checks : { date, done: {} }
    for (const [, name, text] of rows.slice(offset, offset + batch)) {
      const el = document.createElement('section')
      el.innerHTML =
        '<details><summary></summary><p></p></details><label><input type=checkbox> 今天已抄写</label><label><input type=checkbox> 第一次默写</label><label><input type=checkbox> 第二次默写</label>'
      el.querySelector('summary').textContent = name + ' · 展开核对'
      el.querySelector('p').textContent = text
      el.querySelectorAll('input').forEach((input, i) => {
        const k = JSON.stringify([name, text, i])
        input.checked = !!checks.done[k]
        input.onchange = () => {
          if (date !== day11()) {
            recall(false)
            return tip('已切换到今天，请重新勾选。')
          }
          if (input.checked) checks.done[k] = true
          else delete checks.done[k]
          put11('climate38', 'checks', checks)
        }
      })
      cards.append(el)
    }
    if(rows.length)window.familyRecite68.mount(cards,rows.slice(offset,offset+batch).map(r=>r[2]).join('。'),{scope:'依次背本组特征'})
  }
  $('recite38').onclick = () => {
    offset = 0
    recall(true)
  }
  next.onclick = () => {
    offset += Number(size.value)
    recall(true)
  }
  size.onchange = $('recite38').onclick
  notes.oninput = () => {
    cards.replaceChildren()
    next.hidden = true
  }
  recall(false)
  let timer
  $('plot').onclick = () => {
    const [t, r] = ['temperatures', 'rainfall'].map((k) =>
      $(k)
        .value.trim()
        .split(/[\s,，]+/)
        .map(Number),
    )
    if (
      [t, r].some((a) => a.length !== 12 || a.some((v) => !Number.isFinite(v) || Math.abs(v) > 10000)) ||
      r.some((v) => v < 0)
    )
      return tip('请核对每行 12 个数字，降水不能是负数。')
    clearInterval(timer)
    const y = (v) => 250 - ((v - Math.min(...t)) * 210) / (Math.max(...t) - Math.min(...t) || 1)
    plot.innerHTML = `<div class=row><button id=playMonth38>逐月播放</button><input type=range id=month38 min=1 max=12 value=1 aria-label="选择月份"><output id=monthText38></output></div><p>橙线为气温（℃），蓝柱为降水量（mm）。</p><svg viewBox="0 0 740 330" width="100%">${r.map((v, i) => `<rect x="${24 + 60 * i}" y="${265 - (v * 215) / Math.max(1, ...r)}" width="32" height="${(v * 215) / Math.max(1, ...r)}" fill="#8ac7ec"/><text x="${23 + 60 * i}" y="286">${v}</text><text x="${23 + 60 * i}" y="315">${i + 1}月</text><text fill="#a34d13" x="${23 + 60 * i}" y="${y(t[i]) - 10}">${t[i]}</text>`).join('')}<polyline fill="none" stroke="#d86416" stroke-width="3" points="${t.map((v, i) => [40 + i * 60, y(v)]).join(' ')}"/><circle r="6" fill="#b13d0b"/></svg>`
    const play = $('playMonth38'),
      slider = $('month38'),
      out = $('monthText38')
    const draw = () => {
      const i = +slider.value - 1
      out.textContent = i + 1 + ' 月 · ' + t[i] + ' ℃ · ' + r[i] + ' mm'
      plot.querySelectorAll('rect').forEach((rect, j) => rect.setAttribute('fill', i === j ? '#185889' : '#8ac7ec'))
      const mark = plot.querySelector('circle')
      mark.setAttribute('cx', 40 + i * 60)
      mark.setAttribute('cy', y(t[i]))
    }
    const stop = () => {
      clearInterval(timer)
      timer = null
      play.textContent = +slider.value === 12 ? '重新播放' : '逐月播放'
    }
    slider.oninput = () => {
      stop()
      draw()
    }
    play.onclick = () => {
      if (timer) return stop()
      if (+slider.value === 12) slider.value = 1
      draw()
      play.textContent = '暂停'
      timer = setInterval(() => {
        if (!slider.isConnected) return stop()
        slider.stepUp()
        draw()
        if (+slider.value === 12) stop()
      }, 1000)
    }
    draw()
  }
}

const agent23 = {
  preview: false,
  async show() {
    ui11(
      'agentPage23',
      `<h1>AI 连接</h1><section class=paper11><h2>本机模型</h2><p>可选。先在本机启动兼容 OpenAI 的模型服务。连接后会把待备课的题目和参考答案交给该服务，请使用可信的本地离线模型。</p>
 <p id=modelTarget>127.0.0.1 · /v1/chat/completions</p>
 <form id=connectModel><div class=row><label>端口 <input type=number required min=1024 max=65535 id=localPort></label>
 <label>模型名称 <input id=localName required maxlength=160></label><button class=green>测试并连接</button>
 <button type=button id=disconnect>断开</button></div><p role=status id=modelStatus></p></form></section>`,
    )
    const config = await api('model')
    if (!$('connectModel')) return
    if (document.documentElement.dataset.container) {
      $('modelTarget').previousElementSibling.textContent =
        '可选。管理员指定模型服务地址后，填写模型名再连接。连接后会将待备课的题干和答案交给该服务。'
      $('modelTarget').textContent = config.host
        ? config.host + ':' + config.port + ' · /v1/chat/completions'
        : '暂未启用。请在 Docker 配置中设置 TUTOR_MODEL_HOST 和 TUTOR_MODEL_PORT。'
      $('localPort').readOnly = true
      $('connectModel').querySelector('button.green').disabled = !config.host
    }
    $('localPort').value = config.port
    $('localName').value = config.name
    const save = async (name) => {
      const out = $('modelStatus')
      out.textContent = '正在处理…'
      try {
        const r = await api('model', { name, port: +$('localPort').value })
        out.textContent = r.name ? '已连接，正在处理待备课的题目。' : '已断开。'
        if (!name) $('localName').value = ''
      } catch (e) {
        out.textContent = e.message
      }
    }
    $('disconnect').onclick = () => save('')
    $('connectModel').onsubmit = (e) => {
      e.preventDefault()
      save($('localName').value.trim())
    }
  },
}
function memory23() {
  const editable = !student24.active() && !guard29.visitor
  const saved = Object.entries(get11('memo23')).filter(([, v]) => v?.text).reverse()
  const subjects = ['全部学科', ...schoolSubjects45()]
  const editor = `<form id="memForm23">
    <select aria-label="记忆学科">` + subjects.map(s => `<option>${H(s)}</option>`).join('') + `</select>
    <textarea required rows="3" maxlength="250" aria-label="讲题提醒" placeholder="例如，先让孩子说一遍已知条件"></textarea>
    <div class="row"><button type="submit" class="green">保存记忆</button><button type="button" data-cancel hidden>取消编辑</button></div>
  </form>`
  ui11('memoPage23', `<div class="tools11"><h1>学习记忆</h1></div>
    ${editable ? `<section class="book23"><p>写下孩子容易卡住的地方或喜欢的讲法。讲题时，「先问」会显示当前孩子对应学科的提醒。</p>
    ${editor}<div id="memoryList57"></div></section>` : ''}
    <article><div class="row">${B('记忆训练', "openPath13('mem29')")}${B('学习记录', "openPath13('records')")}${B('学习复盘', "openPath13('review')")}</div></article>`)
  if (!editable) return
  const f = $('memForm23'), list = $('memoryList57'), sub = f.querySelector('select'), text = f.querySelector('textarea')
  const submit = f.querySelector('[type=submit]'), cancel = f.querySelector('[data-cancel]')
  let editing = null, page = 0
  function render() {
    list.innerHTML = saved.slice(page*8,page*8+8).map(([key,v]) => `<div class="row wish23">
      <b>${H(v.s)}</b><span style="flex:1;min-width:100px;white-space:pre-wrap;overflow-wrap:anywhere">${H(v.text)}</span>
      <button type="button" data-edit="${H(key)}">编辑</button><button type="button" data-remove="${H(key)}">删除</button>
    </div>`).join('')
    pages45(list,saved.length,page,8,n=>{page=n;render()})
  }
  render()
  cancel.onclick=()=>{editing=null;f.reset();cancel.hidden=true;submit.textContent='保存记忆'}
  list.onclick=event=>{
    const b = event.target.closest('button[data-remove],button[data-edit]')
    if (!b || student24.active() || guard29.visitor) return
    if (b.dataset.remove) {
      if (confirm('删除这条讲题提醒？')) {
        put11('memo23',b.dataset.remove,null)
        if (editing===b.dataset.remove) cancel.click()
        saved.splice(saved.findIndex(([id])=>id===b.dataset.remove),1)
        page=Math.min(page,Math.max(0,Math.ceil(saved.length/8)-1));render()
      }
      return
    }
    if (text.value.trim() && editing!==b.dataset.edit && !confirm('切换到这条提醒？当前草稿将被替换。')) return
    editing=b.dataset.edit
    const value=get11('memo23')[editing]
    sub.value=value.s;text.value=value.text;submit.textContent='保存修改';cancel.hidden=false;text.focus()
  }
  f.onsubmit=e=>{
    e.preventDefault()
    if (!text.value.trim()) {text.focus();return}
    if (student24.active() || guard29.visitor) return
    put11('memo23',editing||crypto.randomUUID(),{s:sub.value,text:text.value.trim()})
    memory23()
  }
}
function reminder23(subject) {
  if (student24.active() || guard29.visitor) return ''
  const match=Object.values(get11('memo23')).filter(m=>m?.text && (m.s==='全部学科'||m.s===subject))
  if (!match.length) return ''
  return `<details class="memory23"><summary>讲题提醒 · ${match.length} 条</summary>${match.reverse().map(m=>'<p>'+H(m.text)+'</p>').join('')}</details>`
}

async function showUpdates() {
  const d = await api('updates')
  ui11(
    'updatesPage',
    '<h1>更新日志</h1>' +
      d.releases
        .map(
          (x) =>
            `<article><small>${x.date}</small><h2>${x.version} · ${H(x.title)}</h2><ul>${x.changes.map((t) => '<li>' + H(t) + '</li>').join('')}</ul></article>`,
        )
        .join(''),
  )
  window.fdTimeline73.mount()
}
function progress11() {
  ui11(
    'statusPage13',
    `<h1>功能与资料清单</h1><button type="button" onclick="fdTimeline73.open()">系统思维导图</button><p>共 ${areas13.length} 个栏目、${allApps.length} 项学科工具。本机共有 ${all.length} 份卷子、${all.reduce((a, o) => a + o.items.length, 0)} 道题、${library.length} 个自备文件。</p>
 <p>学习驾驶舱可查看今日计划、错题订正和学习覆盖。成绩管理支持按年级与学科设目标、导入表格和查看进步。数学独立复测可以核对角度和长度单位。导入自备课文或道法笔记后，可逐句核对默写。${workBuddyEdition ? '在应用中心打开 WorkBuddy，按需授权本机技能和 MCP。' : '自动备份状态见「账号与显示」。'}</p>
 ${areas13.map(([title, , , children]) => `<h2>${title}</h2><div class=row>${children.map(([k, t]) => B(t, "openPath13('" + k + "')")).join('')}</div>`).join('')}
 <h2>学科工具 · ${allApps.length} 项</h2>${allApps.map(([k, title, desc]) => `<div class=row>${B(title, "openPath13('" + k + "')")}<span>${desc}</span><small>${records(k).length} 份自备文本</small></div>`).join('')}`,
  )
}
function films() {
  activeSubject = '数学'
  const rows = all.flatMap((o, i) => (subjectOf(o) === '数学' ? o.items.map((x) => [o, i, x]) : []))
  ui11(
    'films',
    '<div class=tools11><h1>数学动画</h1>' +
      B('动态几何', 'geometry()') +
      B('导入数学题', "shelf(\'question\')", 'green') +
      '</div><p>选择自己的题目，打开四步推断。可播放分步微课或导出无声视频。</p>' +
      (rows
        .map(
          ([o, i, x]) =>
            '<article><small>' +
            H(o.name) +
            ' · 第 ' +
            x.n +
            ' 题</small><p>' +
            H(x.text) +
            '</p>' +
            B('分步演示', 'book=all[' + i + '];teach(' + x.n + ',2)') +
            '</article>',
        )
        .join('') || '<p class=sheet>请先导入数学题，也可以先打开动态几何。</p>'),
  )
}

const microUI23 = (() => {
  let timer, recording, objectUrl
  function leave() {
    clearInterval(timer)
    if (recording?.state === 'recording') recording.stop()
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    objectUrl = null
  }
  function mount(host, key, a, stem, answer, view) {
    host.innerHTML = `<div class=row><button id=startSlides>播放分步微课</button>
    <button id=exportSlides>生成视频</button><button id=attachClip>关联本机视频</button></div>
    <div id=lessonCanvas></div><div class=row><input placeholder="针对这道题追问" id=followUp>
    <button id=askFollow>问本机模型</button></div><p id=replyFollow style="white-space:pre-wrap"></p>`
    $('askFollow').onclick = () => askLocal(stem, $('followUp').value, $('replyFollow'))
    $('attachClip').onclick = () => {
      const input = document.createElement('input')
      input.type = 'file'
      input.accept = 'video/*'
      input.onchange = async () => {
        const file = input.files[0]
        if (!file) return
        try {
          const added = await addFile(file, subjectOf(originalBook()), 'videos')
          await refreshLocal()
          await put11('material', 'lesson_' + key, { video: added.id })
          a.vid = [added.id, ...a.vid]
          if (host.isConnected) evening.panel('video')
        } catch (e) {
          tip(e.message)
        }
      }
      input.click()
    }
    function originalBook() {
      return all.find((o) => o.id === a.source) || book
    }
    function play(render) {
      leave()
      const slot = $('lessonCanvas'),
        canvas = document.createElement('canvas')
      canvas.width = 1280
      canvas.height = 720
      canvas.style.width = '100%'
      slot.replaceChildren(canvas)
      const ctx = canvas.getContext('2d')
      const cards = [
        ['读题', stem || a.ask],
        ['先想一想', a.ask],
        ['找条件', a.hint],
        ...a.steps.map((s) => ['推断', s]),
        ['验证', answer || a.final],
        ['易错点', a.pit],
      ]
      if (render) {
        if (!window.MediaRecorder || !canvas.captureStream) return tip('当前浏览器不支持视频导出。')
        const rec = (recording = new MediaRecorder(canvas.captureStream(20))),
          parts = []
        rec.ondataavailable = (e) => parts.push(e.data)
        rec.onstop = () => {
          rec.stream.getTracks().forEach((t) => t.stop())
          if (!slot.isConnected || !slot.contains(canvas)) return
          const link = document.createElement('a')
          link.href = objectUrl = URL.createObjectURL(new Blob(parts, { type: rec.mimeType }))
          link.download = '讲题微课.' + (rec.mimeType.includes('mp4') ? 'mp4' : 'webm')
          link.textContent = '下载无声讲解视频'
          slot.append(link)
        }
        rec.start()
      }
      const start = performance.now()
      function tick() {
        const elapsed = performance.now() - start,
          i = Math.floor(elapsed / 4200)
        if (i >= cards.length) {
          clearInterval(timer)
          if (recording?.state === 'recording') recording.stop()
          return
        }
        const [label, text] = cards[i]
        ctx.fillStyle = '#f3f8f6'
        ctx.fillRect(0, 0, 1280, 720)
        ctx.fillStyle = '#11654e'
        ctx.font = 'bold 42px Microsoft YaHei'
        ctx.fillText(i + 1 + ' / ' + cards.length + '    ' + label, 84, 110)
        ctx.fillStyle = '#132f2c'
        ctx.font = 'bold 47px Microsoft YaHei'
        let line = '',
          y = 222
        for (const ch of String(text)) {
          if (ctx.measureText(line + ch).width > 1100 || ch === '\n') {
            if (y > 540) {
              line += '…'
              break
            }
            ctx.fillText(line, 84, y)
            y += 69
            line = ''
          }
          line += ch
        }
        ctx.fillText(line, 84, y)
        ctx.fillStyle = '#168468'
        ctx.fillRect(0, 706, (1280 * elapsed) / (cards.length * 4200), 14)
      }
      tick()
      timer = setInterval(tick, 50)
    }
    $('startSlides').onclick = () => play(false)
    $('exportSlides').onclick = () => play(true)
  }
  return { mount, leave }
})()
