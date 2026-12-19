// Both tools operate on local data. No transcript, audio or video is posted.
window.StudyApps = (() => {
  function button(parent, label, click) {
    const node = add(parent, 'button', label)
    node.type = 'button'
    node.onclick = click
    return node
  }

  function panel(title) {
    const {d, body} = StudyHub.dialog(title)
    body.classList.add('studyApp')
    const status = add(body, 'p', '')
    status.setAttribute('role', 'status')
    const content = add(body, 'div', '')
    d.showModal()
    return {d, content, status}
  }

  function poster(name, caption) {
    const canvas = document.createElement('canvas')
    canvas.width = 1000
    canvas.height = 1100
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff8e9'
    ctx.fillRect(0, 0, 1000, 1100)
    ctx.textAlign = 'center'
    function line(text, y, size, color = '#103c36') {
      ctx.fillStyle = color
      ctx.font = 'bold ' + size + 'px system-ui'
      ctx.fillText(text, 500, y, 880)
    }
    line('家有同桌   /   成长勋章', 150, 44)
    for (const [radius, color] of [[197, '#eba942'], [177, '#ffedc8'], [163, '#12614f']]) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(500, 435, radius, 0, 2 * Math.PI)
      ctx.fill()
    }
    line('★', 510, 222, '#ffda87')
    line(name, 790, 102)
    line(caption, 915, 52)
    const link = document.createElement('a')
    link.href = canvas.toDataURL('image/png')
    link.download = '成长勋章-' + name + '.png'
    link.click()
  }

  async function rewards() {
    const {d, content, status} = panel('积分与心愿')
    async function refresh() {
      const data = await api('study')
      if (!d.open) return
      content.replaceChildren()
      add(content, 'h3', '可用 ' + data.available + ' 分 · 累计 ' + data.earned + ' 分')
      add(content, 'small', '每天打卡 +1 分，同一道错题每天首次复练选「独立答对」+2 分。')
      const row = add(content, 'div', '')
      const check = button(row, data.checked ? '今天已打卡' : '学习打卡', () =>
        save(check, 'checkin', {}, '今天已打卡'))
      check.disabled = data.checked
      add(content, 'h3', '成长勋章')
      for (const [name, caption, unlocked] of [
        ['启程', '完成第一次学习打卡', data.days >= 1],
        ['三日练习', '累计打卡三天', data.days >= 3],
        ['独立解题', '第一次独立完成错题复练', data.correct >= 1],
        ['迎难而上', '把之前复练还不会的题独立做对', data.reviews >= 1],
        ['坚持一周', '累计打卡七天', data.days >= 7],
        ['日积月累', '累计获得二十分', data.earned >= 20]
      ]) {
        const card = add(content, 'div', '')
        card.className = 'studyLine'
        const info = add(card, 'div', '')
        add(info, 'strong', (unlocked ? '★ ' : '') + name)
        add(info, 'small', caption)
        if (unlocked) button(card, '生成海报', () => poster(name, caption))
        else add(card, 'small', '未解锁')
      }
      add(content, 'h3', '我的心愿')
      add(content, 'small', '和家长商量好再兑换。只在本机记账，兑换后保留勋章。')
      const fields = add(content, 'form', '')
      const title = add(fields, 'input', '')
      title.placeholder = '比如周末去科技馆'
      title.setAttribute('aria-label', '心愿')
      title.maxLength = 50
      title.required = true
      const cost = add(add(fields, 'label', '所需积分'), 'input', '')
      Object.assign(cost, {type: 'number', min: 1, max: 9999, value: 20, required: true})
      const submit = add(fields, 'button', '添加心愿')
      fields.onsubmit = e => {
        e.preventDefault()
        if (title.value.trim()) save(submit, 'wishes', {title: title.value.trim(), cost: Number(cost.value)}, '心愿已保存')
        else title.focus()
      }
      for (const wish of data.wishes) {
        const line = add(content, 'div', '')
        line.className = 'studyLine'
        add(line, 'span', wish.title + ' · ' + wish.cost + ' 分')
        if (wish.redeemed) {
          add(line, 'small', wish.redeemed + ' 已兑换')
          continue
        }
        const path = 'wishes/' + wish.id + '/'
        button(line, '兑换', e => {
          if (confirm('用 ' + wish.cost + ' 积分兑换「' + wish.title + '」？')) {
            save(e.currentTarget, path + 'redeem', {}, '已兑换，记得兑现约定。')
          }
        }).disabled = wish.cost > data.available
        button(line, '移除', e => {
          if (confirm('移除「' + wish.title + '」？')) save(e.currentTarget, path + 'remove', {}, '已移除')
        })
      }
    }
    async function save(target, path, payload, message) {
      target.disabled = true
      try {
        await api('study/' + path, JSON.stringify(payload))
        status.textContent = message
        await refresh()
      } catch (err) {
        status.textContent = err.message
        target.disabled = false
      }
      status.scrollIntoView({block:'nearest'})
    }
    try { await refresh() } catch (err) { status.textContent = err.message }
  }

  const examples = {en:'',zh:''}
  function recite() {
    const {d, content, status} = panel('课文背诵')
    add(content, 'small', '请输入自己的课文，每行一句。关掉窗口后，课文和未下载的录像都会清除。')
    const language = add(content, 'select', '')
    language.setAttribute('aria-label', '课文类型')
    language.add(new Option('英语课文', 'en'))
    language.add(new Option('文言文', 'zh'))
    const drafts = {...examples}
    const area = add(content, 'textarea', '')
    area.setAttribute('aria-label', '课文原文')
    area.maxLength = 5000
    area.rows = 4
    area.value = drafts.en
    const controls = add(content, 'div', '')
    const prompt = add(content, 'p', '')
    prompt.className = 'reciteHint'
    const synth = window.speechSynthesis
    let utterance
    function stopSpeech() {
      if (utterance) {
        utterance = null
        synth.cancel()
      }
    }
    function reset() {
      stopSpeech()
      status.textContent = ''
      area.hidden = false
      prompt.replaceChildren()
    }
    language.onchange = () => { reset(); area.value = drafts[language.value] }
    area.oninput = () => { reset(); drafts[language.value] = area.value }
    function speak(rate) {
      stopSpeech()
      const voice = synth?.getVoices().find(v => v.localService && v.lang.toLowerCase().startsWith(language.value))
      if (!voice) {
        status.textContent = '暂未找到本机对应语音，请安装离线语音包后重试。仍可看提示和录像。'
        return
      }
      const lines = area.value.split(/\n|(?<=[。！？.!?])\s*/u).map(s => s.trim()).filter(Boolean)
      if (!lines.length) { status.textContent = '请先输入课文。'; return }
      function next() {
        const line = new SpeechSynthesisUtterance(lines.shift())
        utterance = line
        line.voice = voice
        line.lang = voice.lang
        line.rate = rate
        status.textContent = rate === 1 ? '正在朗读' : '慢速跟读中'
        line.onend = () => {
          if (utterance !== line) return
          if (lines.length) next()
          else { utterance = null; status.textContent = '朗读结束，试着自己背一遍。' }
        }
        line.onerror = () => {
          if (utterance === line) { utterance = null; status.textContent = '朗读失败，请检查本机语音。' }
        }
        synth.speak(line)
      }
      next()
    }
    synth?.getVoices()
    button(controls, '朗读', () => speak(1))
    button(controls, '慢速 0.8×', () => speak(0.8))
    button(controls, '停止朗读', () => { stopSpeech(); status.textContent = '' })
    button(controls, '提示背诵', () => {
      reset()
      area.hidden = true
      const pattern = language.value === 'en' ? /[A-Za-z]+(?:['’-][A-Za-z]+)*/ : /[\u3400-\u9fff]/
      let i = 0
      for (const word of area.value.split(new RegExp('(' + pattern.source + ')'))) {
        if (pattern.test(word)) {
          if (i++ % 3 !== 0) {
            const gap = button(prompt, '___', () => gap.replaceWith(document.createTextNode(word)))
            gap.setAttribute('aria-label', '显示提示')
            continue
          }
        }
        prompt.append(word)
        if (/[。！？.!?\n]/.test(word)) i = 0
      }
      status.textContent = '点空格显示单词或汉字。'
    })
    button(controls, '完全遮住', () => { reset(); area.hidden = true })
    button(controls, '核对原文', reset)
    function prepareScore(){
      content.querySelector('.recite68')?.remove()
      const panel=window.familyRecite68.mount(content,()=>area.value,{scope:'本篇',before:stopSpeech})
      controls.after(panel)
    }
    prepareScore()
    area.addEventListener('input',prepareScore)
    language.addEventListener('change',prepareScore)
    add(content, 'small', '背诵录像最长 3 分钟，录像不会上传。')
    const record = button(content, '背诵录像', capture)
    const video = add(content, 'video', '')
    video.playsInline = true
    video.hidden = true
    const download = add(content, 'a', '下载录像')
    download.hidden = true
    let recorder, stream, timer, clip
    function release() {
      clearTimeout(timer)
      stream?.getTracks().forEach(track => track.stop())
      stream = null
      video.srcObject = null
    }
    function clearClip() {
      video.pause()
      video.removeAttribute('src')
      download.removeAttribute('href')
      download.hidden = true
      if (clip) URL.revokeObjectURL(clip)
      clip = null
    }
    function finish() {
      if (recorder?.state === 'recording') {
        record.disabled = true
        recorder.stop()
      }
      release()
    }
    async function capture() {
      if (recorder) { finish(); return }
      if (clip && !confirm('重新录像会清除本次预览，确定继续？')) return
      if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
        status.textContent = '此浏览器不支持录像。'
        return
      }
      stopSpeech()
      record.disabled = true
      try {
        stream = await navigator.mediaDevices.getUserMedia({video:true, audio:true})
        if (!d.open) { release(); return }
        const chunks = []
        recorder = new MediaRecorder(stream)
        recorder.ondataavailable = e => {
          if (!e.data.size) return
          chunks.push(e.data)
          if (chunks.length === 1 && recorder.state === 'recording') {
            record.disabled = false
            record.textContent = '停止录像'
            status.textContent = '正在录像，最长 3 分钟。'
          }
        }
        recorder.onstop = () => {
          const type = recorder.mimeType
          recorder = null
          release()
          if (!d.open) return
          record.textContent = '背诵录像'
          record.disabled = false
          if (!chunks.length) { video.hidden = true; status.textContent = '未录到内容，请重试。'; return }
          clip = URL.createObjectURL(new Blob(chunks, {type}))
          video.muted = false
          video.controls = true
          video.src = download.href = clip
          download.download = '背诵练习.' + (type.includes('mp4') ? 'mp4' : 'webm')
          download.hidden = false
          status.textContent = '可回放或下载，关闭后清除预览。'
        }
        recorder.start(500)
        clearClip()
        video.controls = false
        video.hidden = false
        video.muted = true
        video.srcObject = stream
        video.play().catch(() => {})
        record.textContent = '录像启动中…'
        status.textContent = '正在等待第一段画面，关闭窗口可立即退出。'
        timer = setTimeout(finish, 180000)
      } catch {
        release()
        recorder = null
        status.textContent = '无法录像，请检查相机、麦克风和浏览器权限。'
        record.disabled = false
      }
    }
    button(content, '背诵完成，打卡', async e => {
      const target = e.currentTarget
      target.disabled = true
      try {
        const result = await api('study/checkin', '{}')
        status.textContent = result.added ? '今天打卡 +1 分' : '今天已经打过卡了。'
        status.scrollIntoView({block:'nearest'})
      } catch (err) { status.textContent = err.message; target.disabled = false }
    })
    const cleanup = () => { stopSpeech(); finish(); clearClip() }
    window.addEventListener('pagehide', cleanup)
    d.addEventListener('close', () => {
      window.removeEventListener('pagehide', cleanup)
      cleanup()
    }, {once:true})
  }
  return {recite, rewards}
})()
