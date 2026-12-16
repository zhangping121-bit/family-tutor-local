// Review state lives with the question, including hints opened before a refresh.
window.Review = (() => {
  const prompts = {
    数学: '先写出已知量和要求的量，用哪条性质能把它们连起来？',
    语文: '用自己的话概括，再找一句原文作依据。',
    英语: '读前后两句，谁在什么时候做了什么？',
    生物: '先指认结构，说一说它的功能，再举个例子。',
    地理: '先找出图上或材料里的证据，再说分布和原因。',
    历史: '按时间、原因、经过和影响整理线索。',
    道法: '从材料里找事实，再说观点和做法。',
    物理: '画出情境，标好已知量和单位，再列关系式。',
    化学: '先分清现象和推论，再说依据。'
  }
  function node(parent, cls, text = '', tag = 'div') {
    const el = add(parent, tag, text)
    el.className = cls
    return el
  }
  function button(parent, name, onClick, cls = '') {
    const btn = node(parent, cls, name, 'button')
    btn.type = 'button'
    btn.onclick = onClick
    return btn
  }
  function select(parent, label, options) {
    const el = node(parent, '', '', 'select')
    el.setAttribute('aria-label', label)
    for (const [name,value] of options) el.add(new Option(name,value))
    return el
  }
  function panel(name) {
    const {d,body} = StudyHub.dialog(name)
    body.classList.add('reviewUI')
    d.showModal()
    return {d,body}
  }
  const row = (b,q) => state.progress[b.id]?.[q.n] || {}
  const review = (b,q) => row(b,q).review || {}
  const reason = r => Object.hasOwn(state.causes,r.reason) ? r.reason : '待确认'
  const category = (b,q) => q.subject || state.progress[b.id]?.subject || '未分类'
  const title = (b,q) => b.name + ' · 第 ' + q.n + ' 题'
  const due = r => !r.due || r.due <= state.today
  const when = r => due(r) ? '今天可练' : r.due + ' 复练'
  const progress = r => '独立答对 ' + (r.streak || 0) + ' / 2 · ' + (r.retold ? '复述通过' : '待复述')
  const questionKey = (b,q) => b.id + ':' + q.n
  const questions = () => state.books.flatMap(b => b.items.map(q => ({b,q,r:review(b,q)})))
  const pending = () => questions().filter(({b,q}) => row(b,q).wrong)
    .sort((a,b) => (a.r.due || '').localeCompare(b.r.due || ''))
  function bar() {
    const host = $('reviewBar')
    host.replaceChildren()
    if (!state.books.length) return
    const count = pending().filter(x => due(x.r)).length
    node(host,'', '全部试卷 · 今日待复练 ' + count + ' 题','strong')
    button(host,'复习计划',plan)
    button(host,'学情报告',report)
  }

  // The server checks the revision before recording an attempt or awarding points.
  async function save(b,q,result,fields = {}) {
    const data = await api('study/answer',JSON.stringify({
      book:b.id,n:q.n,result,revision:review(b,q).rev || 0,...fields
    }))
    state.progress[b.id] ??= {}
    state.progress[b.id][q.n] = data.record
    return data.added
  }
  async function run(host,action) {
    if (host.getAttribute('aria-busy') === 'true') return
    const buttons = [...host.querySelectorAll('button:not(:disabled)')]
    host.setAttribute('aria-busy','true')
    buttons.forEach(el => el.disabled = true)
    host.querySelector('.reviewError')?.remove()
    try { await action() }
    catch (e) {
      const alert = node(host,'reviewError',e.message)
      alert.setAttribute('role','alert')
      button(alert,'刷新记录',async () => {
        await load()
        host.closest('dialog')?.close()
        $('round').replaceChildren()
      },'light')
    } finally {
      host.removeAttribute('aria-busy')
      buttons.forEach(el => el.disabled = false)
    }
  }
  function editReason(b,q,after) {
    const {d,body} = panel('记录错因')
    const r = review(b,q)
    node(body,'eyebrow',title(b,q))
    node(body,'question',q.text || '请对照原卷','p')
    const causes = Object.keys(state.causes).map(name => [name,name])
    const choice = select(body,'错因',causes)
    choice.value = reason(r)
    const tip = node(body,'advice')
    const guide = () => tip.textContent = state.causes[choice.value].join(' ')
    choice.onchange = guide
    guide()
    const label = node(body,'','孩子卡在哪一步？（选填）','label')
    const note = node(label,'',r.note || '','textarea')
    note.maxLength = 180
    note.placeholder = '例如，两次都把长方形的周长算成了面积。'
    const message = node(body,'','', 'small')
    note.oninput = () => message.textContent = /粗心|不认真|懒惰|笨/.test(note.value)
      ? '试着记下具体漏了什么，下次就知道从哪一步问了。' : ''
    note.oninput()
    button(body,'保存错因',() => run(body,async () => {
      await save(b,q,'note',{reason:choice.value,note:note.value})
      d.close()
      draw()
      after?.()
    }))
  }
  function controls(article,b,q) {
    const record = row(b,q), r = review(b,q)
    const host = node(article,'reviewUI reviewControls')
    const actions = node(host,'reviewActions')
    function rate(result) {
      return run(host,async () => {
        const points = await save(b,q,result)
        draw()
        if (points) $('msg').textContent += ' · 今天打卡 +' + points + ' 分'
      })
    }
    if (!record.wrong) {
      if (r.status === 'corrected') node(actions,'verified','已订正 · 两次独立答对，复述通过')
      else if (r.status === 'removed') node(actions,'muted','已手动移出，未计入订正')
      else if (record.wrong === false) node(actions,'verified','已掌握')
      else button(actions,'已掌握',() => rate('mastered'))
      if (r.note || r.reason) button(actions,'查看错因',() => editReason(b,q),'light')
      button(actions,'加入错题',() => rate('mistake'),'warm')
      return
    }
    button(actions,'复练这道题',() => start([{b,q}]))
    button(actions,'记错因',() => editReason(b,q),'light')
    button(actions,'手动移出',() => {
      if (confirm('移出错题本后，这道题不计入已订正。确定移出吗？')) rate('remove')
    },'quiet')
    node(host,'meta',reason(r) + ' · ' + progress(r) + ' · ' + when(r))
    if (r.note) node(host,'muted',r.note)
  }

  function hints(q,b,r) {
    const ai = q.ai || {}
    const steps = String(ai.推导 || '').split(/[；;\n]/).map(x => x.trim()).filter(Boolean)
    return [
      ai.开场问题 || '先不看答案，用一句话说出题目要你求什么。再找出已知条件。',
      ai.递进提示 || state.causes[reason(r)][0],
      ai.技巧 || prompts[category(b,q)] || '请写出第一步，说说为什么能这样做。',
      steps.length > 1 ? steps.slice(0,Math.min(2,steps.length-1)).join('\n')
        : ai.概念 || '把刚才的步骤倒过来检查一遍。题目里的每个条件都用到了吗？',
      [...steps, q.answer || ai.结论 || '没有配套答案。请对照原卷和教材，和家长一起核对。'].join('\n')
    ]
  }
  function start(items) {
    const host = $('round')
    let i = 0, points = 0, passed = 0, independent = 0
    host.className = 'reviewUI'
    function step() {
      host.replaceChildren()
      const top = node(host,'reviewActions')
      const label = node(top,'eyebrow','','strong')
      button(top,'结束复练',() => host.replaceChildren(),'quiet')
      if (i === items.length) {
        label.textContent = i ? '本轮小结' : '当前范围没有待复练的错题'
        if (i) {
          node(host,'question','本轮共 ' + i + ' 题 · 独立答对 ' + independent + ' 题 · 订正 ' + passed + ' 题 · 本轮 +' + points + ' 分','p')
          node(host,'muted','还在错题本中的题目，可以到复习计划里看下次练习日期。')
          if (items.length === 1) {
            const {b,q} = items[0]
            const r = review(b,q)
            if (row(b,q).wrong && r.streak && !r.retold) {
              button(host,'现在检查复述',() => start([{b,q}]))
            } else if (row(b,q).wrong) {
              node(host,'meta',progress(r) + ' · ' + when(r))
            }
          }
          button(host,'查看复习计划',plan,'light')
        }
        return
      }
      const {b,q} = items[i]
      const r = review(b,q)
      label.textContent = '本轮 ' + (i+1) + ' / ' + items.length + '　' + title(b,q)
      node(host,'question',q.text || '请展开原卷看题。','p')
      const paper = add(host,'details','')
      add(paper,'summary','对照原卷')
      add(paper,'img','').src = b.pages[q.p-1]
      const meta = node(host,'reviewActions')
      node(meta,'meta',progress(r) + ' · ' + reason(r))
      button(meta,'记错因',() => editReason(b,q,step),'quiet')
      if (r.note) {
        const previous = add(host,'details','')
        add(previous,'summary','上次卡在哪一步')
        node(previous,'muted',r.note)
      }
      const help = node(host,'guide')
      const level = r.level || 0
      if (level) {
        node(help,'eyebrow','第 ' + level + ' / 5 级提示' + (level === 5 ? ' · 参考讲解' : ''))
        node(help,'',hints(q,b,r)[level-1],'p')
      }
      if (level < 5) button(help,level === 4 ? '查看最后提示与答案' : level ? '下一条提示' : '给个提示',
        () => run(host, async () => { await save(b,q,'hint'); step() }),'light')
      if (!level) node(help,'muted','用过提示后，这一轮不计独立答对。','small')
      const check = add(host,'details','')
      add(check,'summary','写完后核对答案')
      add(check,'p',q.answer || q.ai?.结论 || '未匹配答案，请家长核对。')
      const result = node(host,'reviewActions')
      function mark(action) {
        run(host,async () => {
          points += await save(b,q,action)
          if (review(b,q).status === 'corrected') passed++
          if (action === 'independent') independent++
          i++
          draw()
          step()
          host.scrollIntoView({block:'nearest'})
        })
      }
      if (!level && r.streak && !r.retold) {
        const oral = node(host,'advice')
        node(oral,'','合上答案，请孩子讲一遍做法和依据。','strong')
        node(oral,'',state.causes[reason(r)][1])
        const assessment = node(oral,'reviewActions')
        button(assessment,'复述通过',() => mark('retell'))
        button(assessment,'还没说清',() => mark('unclear'),'light')
      }
      if (!level && !(r.streak >= 2)) button(result,'独立答对',() => mark('independent'))
      button(result,'提示后完成',() => mark('assisted'),'light')
      button(result,'还需复习',() => mark('retry'),'warm')
      node(host,'meta','连续两次独立答对，并通过一次复述，自动标为已订正。')
    }
    step()
    focusOn(host)
  }
  function plan() {
    const {d,body} = panel('复习计划')
    const all = pending()
    const today = all.filter(x => due(x.r))
    node(body,'eyebrow',state.today + ' · 全部试卷')
    node(body,'lead','今日待复练 ' + today.length + ' 题，稍后再练 ' + (all.length - today.length) + ' 题','h3')
    if (!all.length) {
      node(body,'muted','在题目下点击「加入错题」，这里就能安排复练。')
      return
    }
    const filters = node(body,'reviewActions')
    const period = select(filters,'复习范围',[['今天到期','due'],['全部待复练','all']])
    if (!today.length) period.value = 'all'
    const reasons = [...new Set(all.map(x => reason(x.r)))]
    const cause = select(filters,'筛选错因',[['全部错因',''], ...reasons.map(t => [t,t])])
    const subjects = [...new Set(all.map(({b,q}) => category(b,q)))]
    const subject = select(filters,'筛选学科',[['全部学科',''], ...subjects.map(t => [t,t])])
    const limit = select(filters,'可用时间',[['15 分钟','3'],['5 分钟','1'],['10 分钟','2'],['30 分钟','6'],['不限时','0']])
    const area = node(body,'')
    function render() {
      area.replaceChildren()
      const pool = (period.value === 'all' ? all : today).filter(({b,q,r}) =>
        (!cause.value || reason(r) === cause.value) && (!subject.value || category(b,q) === subject.value))
      if (!pool.length) {
        node(area,'muted','这个范围没有待复练的题，换个筛选条件试试。')
        return
      }
      const chosen = pool.slice(0, Number(limit.value) || pool.length)
      const actions = node(area,'reviewActions')
      button(actions,'开始复练 ' + chosen.length + ' 题',() => { d.close(); start(chosen) })
      button(actions,'打印练习单',() => sheet(chosen),'light')
      node(area,'meta','共 ' + pool.length + ' 题。按每题约 5 分钟估算，优先练到期较早的题。')
      chosen.forEach(({b,q,r}) => {
        const item = node(area,'reviewLine')
        const info = node(item,'')
        node(info,'meta',title(b,q) + ' · ' + when(r))
        node(info,'',q.text || '请对照原卷','strong')
        node(info,'meta',reason(r) + ' · ' + progress(r))
        if (r.note) node(info,'muted',r.note)
        button(item,'单独练',() => { d.close(); start([{b,q}]) },'light')
      })
    }
    filters.onchange = render
    render()
  }

  // The print view contains only the selected text. No personal notes or original pages.
  function sheet(items) {
    const {d,body} = panel('打印练习单')
    d.classList.add('reviewPrint')
    const intro = node(body,'noPrint')
    node(intro,'meta','仅打印所选题目的文字。图表请对照原卷，参考答案另起一页。打印前请核对内容。')
    const checkbox = add(intro,'label','附参考答案 ')
    const include = add(checkbox,'input','')
    include.type = 'checkbox'
    button(intro,'打印或保存为 PDF',() => window.print())
    function part(key) {
      const section = node(body,key ? 'sheetKey' : '')
      node(section,'',key ? '参考答案' : '错题练习单','h3')
      items.forEach(({b,q},i) => {
        const field = node(section,'sheetItem')
        node(field,'meta',(i+1) + '　' + title(b,q))
        node(field,'',key ? q.answer || q.ai?.结论 || '请对照原卷核对' : q.text || '请对照原卷作答','p')
      })
      return section
    }
    part(false)
    const answers = part(true)
    answers.hidden = true
    include.onchange = () => answers.hidden = !include.checked
  }

  function report() {
    const {d,body} = panel('学情报告')
    const filters = node(body,'reviewActions')
    const period = select(filters,'报告周期',[['近 7 天','7'],['今天','1'],['近 30 天','30']])
    const all = questions()
    const subjects = [...new Set(all.map(({b,q}) => category(b,q)))]
    const subject = select(filters,'报告学科',[['全部学科',''], ...subjects.map(t => [t,t])])
    const area = node(body,'')
    let request = 0
    async function render() {
      const id = ++request
      area.textContent = '正在读取本机记录…'
      let data
      try { data = await api('study/report?days=' + period.value) }
      catch (e) { if (id === request) area.textContent = e.message; return }
      if (id !== request) return
      const selected = all.filter(({b,q}) => !subject.value || category(b,q) === subject.value)
      const ids = new Set(selected.map(({b,q}) => questionKey(b,q)))
      const counts = {ok:0,hint:0,retry:0,retell:0,unclear:0,corrected:0}
      for (const event of data.counts) {
        if (ids.has(event.book + ':' + event.num)) counts[event.kind] += event.count
      }
      const total = counts.ok + counts.hint + counts.retry
      area.replaceChildren()
      node(area,'eyebrow',data.start + ' 至 ' + data.end)
      node(area,'lead',total ? '复练 ' + total + ' 次，独立答对 ' + counts.ok + ' 次' : '这段时间还没有复练记录','h3')
      if (total) {
        const chart = node(area,'reviewChart')
        for (const [text,count,cls] of [['独立答对',counts.ok,'ok'],['提示后完成',counts.hint,'hint'],['还需复习',counts.retry,'retry']]) {
          const part = node(chart,cls)
          part.style.width = (100 * count / total) + '%'
          part.title = text + ' ' + count + ' 次'
        }
        node(area,'meta','独立答对 ' + counts.ok + ' 次　提示后完成 ' + counts.hint + ' 次　还需复习 ' + counts.retry + ' 次')
      }
      node(area,'advice','复述通过 ' + counts.retell + ' 次 · 还没说清 ' + counts.unclear + ' 次 · 完成订正 ' + counts.corrected + ' 次')
      node(area,'meta','复述单独统计。只有连续两次独立答对并复述通过才计入订正。')
      const groups = new Map()
      for (const {b,q,r} of selected) {
        if (!row(b,q).wrong) continue
        const name = reason(r)
        if (!groups.has(name)) groups.set(name,[])
        groups.get(name).push({b,q})
      }
      node(area,'lead','现在还要练什么','h3')
      if (!groups.size) node(area,'muted','所选学科目前没有待复练的错题。')
      for (const [name,items] of [...groups].sort((a,b) => b[1].length - a[1].length)) {
        const line = node(area,'reviewLine')
        const info = node(line,'')
        node(info,'',name + ' · ' + items.length + ' 题','strong')
        node(info,'meta',state.causes[name][0])
        button(line,'练这组',() => { d.close(); start(items) },'light')
      }
    }
    filters.onchange = render
    render()
  }
  return {bar, controls, start, plan, report}
})()
