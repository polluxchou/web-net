// 首屏遮罩標題
requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('loaded')));

// ---------- 四頁：進場動畫 + 目前頁標示 ----------
const pages = [...document.querySelectorAll('.page')];
const markers = [...document.querySelectorAll('.pager a, .top nav a')];
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) e.target.classList.add('in');
}, { threshold: 0.2 });
const current = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const id = `#${e.target.id}`;
    markers.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === id)));
  }
}, { rootMargin: '-45% 0px -45% 0px' });
pages.forEach((p) => { seen.observe(p); current.observe(p); });

// ---------- 任務大廳篩選 ----------
const rows = [...document.querySelectorAll('.board-table tbody tr')];
const count = document.getElementById('board-count');
document.querySelectorAll('[data-filter]').forEach((b) => b.addEventListener('click', () => {
  const f = b.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  let n = 0;
  rows.forEach((r) => { const show = f === 'all' || r.dataset.src === f; r.classList.toggle('is-hidden', !show); n += show; });
  count.textContent = `${n} 個任務`;
}));

// ---------- 排放分配 ----------
// 與後台口徑一致：礦工分數 = w1 × 選片分 + w2 × 執行分（建議初始 0.4／0.6）；三位驗證者取中位數（Yuma 共識的簡化）
// 礦工分到的份額平均分到每條帖子；只有真實外部結算的帖子（過審、結算播放 ≥ 2,000、不是刷量）那份可發放，其餘燒掉
const state = { w: 40, outlier: false, fraud: false, model: false };
const median = (a) => [...a].sort((x, y) => x - y)[1];

function minersNow() {
  const { outlier, fraud, model } = state;
  return [
    { who: '工會 A', pick: 80, exec: fraud ? 0 : 76, jitter: [0, -3, 2], posts: 4, settled: fraud ? 2 : 3 },
    { who: '工會 B', pick: 66, exec: 70, jitter: [0, 3, -2], forced: outlier ? 100 : null, posts: 4, settled: 3 },
    { who: '工會 C', pick: 58, exec: 62, jitter: [0, -2, 3], posts: 3, settled: 2 },
    { who: '工會 D', pick: 72, exec: 68, jitter: [0, 2, -3], zero: model, posts: 4, settled: 4 },
  ];
}

const box = document.getElementById('clips');
const foot = document.getElementById('pool-foot');

function render() {
  const w1 = state.w / 100, w2 = 1 - w1;
  const miners = minersNow().map((m) => {
    const base = w1 * m.pick + w2 * m.exec;
    const votes = m.jitter.map((j) => Math.max(0, Math.min(100, Math.round(base + j))));
    if (m.forced != null) votes[2] = m.forced;
    const score = m.zero ? 0 : median(votes);
    return { ...m, votes, score };
  });
  const sum = miners.reduce((t, m) => t + m.score, 0);
  miners.forEach((m) => {
    m.share = sum ? (m.score / sum) * 100 : 0;
    m.paid = m.share * m.settled / m.posts;
    m.burn = m.share - m.paid;
  });

  box.innerHTML = miners.map((m) => `<div class="clip${m.score ? '' : ' out'}">
      <span class="who">${m.who}</span>
      <span class="track"><span class="bar" style="width:${m.score}%"></span><span class="bar bar--share" style="width:${m.paid}%"></span><span class="bar bar--burn" style="left:${m.paid}%;width:${m.burn}%"></span></span>
      <span class="val num">${m.score} <em>分</em> · ${m.paid.toFixed(1)} <em>份</em></span>
    </div>`).join('');

  const burned = miners.reduce((t, m) => t + m.burn, 0);
  const b = miners[1];
  const notes = [];
  if (state.outlier) notes.push(`三位驗證者給 B 打了 ${b.votes.join('／')}，系統取中間的 ${b.score}，亂打的滿分不算數。`);
  if (state.fraud) notes.push('A 那條刷量帖子的獎勵作廢，這一輪的帖子表現分也歸零。');
  if (state.model) notes.push('抽查重跑對不上，D 這一輪全部作廢。');
  if (!notes.length) notes.push('深藍是成績，淺藍是實際拿到的獎勵，灰色是因帖子沒達標而作廢的部分。');
  foot.textContent = `${notes.join(' ')} 這一輪共作廢 ${burned.toFixed(1)} 份。「份」只是比例單位，不代表任何金額或收益。`;
}

const wIn = document.getElementById('w');
wIn.addEventListener('input', () => { state.w = +wIn.value; document.getElementById('w-out').value = `${wIn.value}%`; render(); });
for (const id of ['outlier', 'fraud', 'model']) {
  document.getElementById(id).addEventListener('change', (e) => { state[id] = e.target.checked; render(); });
}
render();

// ---------- 加入：身份分頁 ----------
const join = document.getElementById('join');
function openTab(name) {
  join.dataset.tab = name;
  for (const t of ['publisher', 'miner', 'brand']) {
    const on = t === name;
    document.getElementById(`tab-${t}`).setAttribute('aria-selected', String(on));
    document.getElementById(`panel-${t}`).hidden = !on;
  }
}
for (const t of ['publisher', 'miner', 'brand']) document.getElementById(`tab-${t}`).addEventListener('click', () => openTab(t));
document.querySelectorAll('[data-open]').forEach((a) => a.addEventListener('click', () => openTab(a.dataset.open)));

// 表單只做前端外觀：不送出、不保存
document.querySelectorAll('.demo-form').forEach((f) => f.addEventListener('submit', (e) => {
  e.preventDefault();
  f.querySelector('.form-msg').hidden = false;
  f.reset();
}));
