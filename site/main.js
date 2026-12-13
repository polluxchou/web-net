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
