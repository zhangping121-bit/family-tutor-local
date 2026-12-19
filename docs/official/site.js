'use strict';

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => root.querySelectorAll(selector);
const onPhone = matchMedia('(max-width:760px)');
const nav = one('#menu');
const toggle = one('.nav-toggle');
function showMenu(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
}
function layout() {
  showMenu(false);
  toggle.hidden = !onPhone.matches;
  one('.phone-copy').hidden = !onPhone.matches;
}
layout();
document.documentElement.classList.add('js');
onPhone.addEventListener('change', layout);
toggle.onclick = () => showMenu(!nav.classList.contains('open'));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) showMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    showMenu(false);
    toggle.focus();
  }
});
function openHelp() {
  if (location.hash === '#verify') one('#verify').open = true;
}
openHelp();
window.addEventListener('hashchange', openHelp);
one('a[href="#verify"]').addEventListener('click', () => { one('#verify').open = true; });

const photo = one('#photo');
const full = one('img', photo);
function preview(link) {
  if (!photo.showModal) return;
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    full.classList.remove('large');
    full.src = one('#original').href = link.href;
    full.alt = one('img', link)?.alt || link.textContent;
    photo.showModal();
    one('.pan').scrollTo(0, 0);
  });
}
one('button', photo).onclick = () => photo.close();
photo.onclick = e => { if (e.target === photo) photo.close(); };
full.onclick = e => {
  const x = e.offsetX / full.clientWidth, y = e.offsetY / full.clientHeight;
  const large = full.classList.toggle('large');
  const box = one('.pan');
  if (large) box.scrollTo(full.clientWidth*x - box.clientWidth/2, full.clientHeight*y - box.clientHeight/2);
  else box.scrollTo(0, 0);
};
preview(one('[data-preview]'));
for (const gallery of all('[data-gallery]')) {
  const link = one('.screen', gallery);
  const image = one('img', link);
  preview(link);
  one('.expand', gallery).onclick = () => link.click();
  for (const btn of all('[data-src]', gallery)) {
    btn.onclick = () => {
      const title = (one('strong', btn) || btn).textContent;
      for (const item of all('[data-src]', gallery)) item.setAttribute('aria-pressed', String(item === btn));
      image.src = link.href = btn.dataset.src;
      image.alt = title + ' · 家有同桌操作界面，示例数据';
      link.setAttribute('aria-label', '放大截图，' + title);
      one('.sr', gallery).textContent = '已切换到' + title;
    };
  }
}

const questions = [
  {
    condition: one('#condition').textContent,
    answer: 20,
    prompts: [
      'AO 垂直于 BC。∠AOE 和 ∠EOC 拼在一起是多少度？',
      '∠EOC = 90° − 50° = 40°。沿着两条直线找，哪个角与它是对顶角？',
      '∠BOD 与 ∠EOC 相等。OM 平分 ∠BOD，要求的角占其中几份？'
    ],
    proof: '∠EOC = 90° − 50° = 40°。对顶角相等，所以 ∠BOD = 40°。OM 平分 ∠BOD，得到 ∠BOM = 20°。'
  },
  {
    condition: '去掉 50° 这个条件。如果 ∠AOM 比 ∠BOM 的四倍大 12°，求 ∠AOE 的度数。',
    answer: 38,
    prompts: [
      '设 ∠BOM = x°。从 OA 转到 OM 会先经过 OB，∠AOM 应比直角大还是小？',
      '从图形看，∠AOM = (90 + x)°。从题意看，它又等于 (4x + 12)°。两式相等，能求出 x 吗？',
      '解得 x = 26。用角平分线把 ∠BOM 还原成 ∠BOD，再找对顶角。最后从直角里减去哪一部分？'
    ],
    proof: '设 ∠BOM = x°，则 90 + x = 4x + 12，解得 x = 26。∠EOC = ∠BOD = 2 × 26° = 52°，所以 ∠AOE = 90° − 52° = 38°。'
  }
];
const answer = one('#answer'), feedback = one('#feedback'), hints = one('#hints');
const hint = one('#hint'), nextProblem = one('#nextProblem');
let current = 0;
function diagram(reverse) {
  const degree = reverse ? 52 : 40;
  const point = (angle, radius) => {
    const t = angle * Math.PI / 180;
    return [220 + radius*Math.cos(t), 166 - radius*Math.sin(t)];
  };
  function label(selector, a, r) {
    const [x,y] = point(a,r);
    one(selector).setAttribute('x', x);
    one(selector).setAttribute('y', y+7);
  }
  const radius = reverse ? 161 : 184;
  one('#lineDE').setAttribute('d', 'M'+point(180+degree,radius)+'L'+point(degree,radius));
  one('#lineOM').setAttribute('d', 'M220 166L'+point(180+degree/2,182));
  label('#pointE',degree,radius+18);
  label('#pointD',180+degree,radius+18);
  label('#pointM',180+degree/2,200);
  const arc = 'M220 105A61 61 0 0 1 '+point(degree,61);
  const sector = 'M220 166H163A57 57 0 0 0 '+point(180+degree/2,57)+'Z';
  one('#target').setAttribute('d', reverse ? 'M220 166L'+arc.slice(1)+'Z' : sector);
  one('#given').setAttribute('d', reverse ? sector : arc);
  one('#angle').textContent = reverse ? 'x°' : '50°';
  label(reverse ? '#angle' : '#unknown',180+degree/4,83);
  label(reverse ? '#unknown' : '#angle',(90+degree)/2,87);
}
function choose(index) {
  current = index;
  for (const btn of all('[data-problem]')) btn.setAttribute('aria-pressed', String(+btn.dataset.problem === index));
  diagram(index === 1);
  one('#condition').textContent = questions[index].condition;
  hints.replaceChildren();
  answer.value = feedback.textContent = '';
  nextProblem.hidden = true;
  hint.hidden = false;
  hint.textContent = '给个提示';
}
for (const btn of all('[data-problem]')) btn.onclick = () => choose(+btn.dataset.problem);
nextProblem.onclick = () => {
  choose(1);
  one('[data-problem="1"]').focus();
};
hint.onclick = () => {
  const q = questions[current];
  const i = hints.childElementCount;
  if (i >= q.prompts.length) {
    feedback.className = '';
    feedback.textContent = '解题过程　' + q.proof;
    hint.hidden = true;
    nextProblem.hidden = current === 1;
    return;
  }
  const li = document.createElement('li');
  li.textContent = q.prompts[i];
  hints.appendChild(li);
  hint.textContent = hints.childElementCount === q.prompts.length ? '看完整解法' : '再提示一步';
};
one('#answerForm').onsubmit = e => {
  e.preventDefault();
  const value = answer.value.normalize('NFKC').trim().replace(/\s*[度°]$/, '');
  const n = Number(value);
  const q = questions[current];
  feedback.className = 'retry';
  if (!/^\d+(\.\d+)?$/.test(value) || n <= 0 || n >= 180) {
    feedback.textContent = '填入一个大于 0、小于 180 的角度。';
  } else if (n === q.answer) {
    feedback.className = '';
    feedback.textContent = '答对了！' + q.proof;
    hints.replaceChildren();
    hint.hidden = true;
    nextProblem.hidden = current === 1;
    return;
  } else if (current === 0 && n === 40) {
    feedback.textContent = '你算出了 ∠BOD。再看 OM 把它分成了几份？';
  } else if (current === 1 && [26,52].includes(n)) {
    feedback.textContent = n === 26 ? '你求出的是 ∠BOM。还要经过角平分线、对顶角和直角，才能得到 ∠AOE。' : '52° 是 ∠EOC。想想它与 ∠AOE 的和是多少度。';
  } else {
    feedback.textContent = '再想一步。' + q.prompts[Math.min(hints.childElementCount, q.prompts.length-1)];
  }
  answer.focus();
  answer.select();
};
answer.oninput = () => {
  feedback.textContent = '';
  hint.hidden = false;
  nextProblem.hidden = true;
  if (!hints.childElementCount) hint.textContent = '给个提示';
};
let copyTimer;
for (const btn of all('[data-copy]')) {
  btn.onclick = async () => {
    const url = one('.download').href;
    try {
      await navigator.clipboard.writeText(url);
      one('#copyStatus').textContent = '下载链接已复制，可发到电脑打开。';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { one('#copyStatus').textContent = ''; }, 3500);
    } catch {
      window.prompt('请复制下方的下载链接', url);
    }
  };
}

// The stable download always works independently of the optional version lookup.
async function latest() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const response = await fetch('https://api.github.com/repos/zhangping121-bit/family-tutor-local/releases/latest', {
      signal:controller.signal, referrerPolicy:'no-referrer', credentials:'omit'
    });
    if (!response.ok) return;
    const release = await response.json();
    const installer = release.assets.find(item => item.name === 'FamilyTutor-Setup-x64.exe');
    if (!installer || !/^desktop-v\d+\.\d+\.\d+$/.test(release.tag_name)) return;
    for (const node of all('.version')) node.textContent = '· ' + release.tag_name.slice(9) + ' · ' + (installer.size/1048576).toFixed(1) + ' MiB';
  } catch {
    // GitHub API offline or rate limited. Keep the static link and label.
  } finally {
    clearTimeout(timeout);
  }
}
latest();
