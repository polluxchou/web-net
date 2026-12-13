/* Viraloom 中英切換（全站共用；後台由 admin/build.py 內嵌同一份）
 *
 * 做法：頁面原文是繁中，英文字典以「中文原句」為 key（gettext / Lingui 的 message-as-ID）。
 * 載入後走一遍 DOM 把中文換成英文；之後由 JS 產生的內容由 MutationObserver 接著翻。
 * 中文原句一改，對應英文就對不上、會留下中文，用 site/i18n-check.mjs 掃得出來。
 *
 * 字典寫法（I18N.add({...})）：
 *   - 純文字節點：'加入': 'Join'
 *   - 帶內層標籤的整句：內層元素依出現順序編號，'出處見 <0>SOURCES.md</0>。': 'Sources: <0>SOURCES.md</0>.'
 *     空元素寫 <0/>。翻譯時沿用原本的元素（屬性、事件都保留），只換文字與順序。
 *   - 帶變數：'{n} 個任務': '{n} tasks'，{名稱} 對應任意文字（不跨「 · 」，也不跨標籤）。
 *   - 「A · B」組合字串整句查不到時，會逐段查再組回去。
 *   - 同一個 key 也用在屬性：alt、title、aria-label、placeholder、meta description。
 *
 * 語言決定順序：網址 ?lang=en|zh → localStorage（viraloom.lang）→ 預設英文。
 * 切換按鈕：頁面放 <span data-lang-switch></span>，這裡填入 EN / 繁中 兩顆按鈕。
 */
(function () {
  'use strict';
  var KEY = 'viraloom.lang';
  var ATTRS = ['title', 'alt', 'aria-label', 'placeholder', 'data-l'];
  var SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CODE: 1 };
  var VOID = { BR: 1, IMG: 1, INPUT: 1, HR: 1, WBR: 1 };
  var CJK = /[　-〿㐀-鿿＀-￯]/;

  function store(v) { try { if (v) localStorage.setItem(KEY, v); return localStorage.getItem(KEY); } catch (e) { return null; } }
  var q = null;
  try { q = new URLSearchParams(location.search).get('lang'); } catch (e) {}
  if (q !== 'en' && q !== 'zh') q = null;
  var lang = q || store() || 'en';
  if (lang !== 'en' && lang !== 'zh') lang = 'en';
  if (q) store(q);

  var exact = Object.create(null);
  var patterns = [];
  var undo = [];          // 套用英文時記下原文，切回中文時還原
  var observer = null;
  var busy = false;

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }

  function add(dict) {
    for (var k in dict) {
      var nk = norm(k);
      if (/\{[\w$]+\}/.test(nk)) {
        var names = [];
        var src = nk.split(/(\{[\w$]+\})/).map(function (part) {
          var m = /^\{([\w$]+)\}$/.exec(part);
          if (m) { names.push(m[1]); return '((?:(?! · )[^<>])+?)'; }
          return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        }).join('');
        patterns.push({ re: new RegExp('^' + src + '$'), names: names, to: dict[k], markup: /<\d+\/?>/.test(nk) });
      } else exact[nk] = dict[k];
    }
  }

  // markup：整句含內層元素（<0>…）時只比對同樣含標籤的 pattern，避免通用 pattern 吞掉整棵子樹
  function lookup(s, markup) {
    var k = norm(s);
    if (!k || !CJK.test(k)) return null;
    if (k in exact) return exact[k];
    for (var i = 0; i < patterns.length; i++) {
      var p = patterns[i];
      if (!!p.markup !== !!markup) continue;
      var m = p.re.exec(k);
      if (!m) continue;
      var vars = {};
      p.names.forEach(function (n, j) { vars[n] = m[j + 1]; });
      var nested = null;
      return p.to.replace(/\{([\w$]+)\}/g, function (_, n) {
        if (!(n in vars)) return _;
        // 變數本身若也是中文（例如角色名），再查一次字典
        nested = lookup(vars[n]);
        return nested != null ? nested : vars[n];
      });
    }
    // 「A · B · C」這類組合字串：逐段查，查到至少一段就組回去
    if (!markup && k.indexOf(' · ') > 0) {
      var hit = false;
      var parts = k.split(' · ').map(function (seg) { var o = lookup(seg); if (o != null) { hit = true; return o; } return seg; });
      if (hit) return parts.join(' · ');
    }
    return null;
  }

  function t(s, vars) {
    var out = lang === 'en' ? lookup(s) : null;
    if (out == null) out = s;
    if (vars) out = out.replace(/\{([\w$]+)\}/g, function (_, n) { return n in vars ? vars[n] : _; });
    return out;
  }

  // ---------- 元素整句：內層元素編號成 <0>…</0> ----------
  function ser(el, list) {
    var out = '';
    for (var c = el.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 3) out += c.nodeValue;
      else if (c.nodeType === 1) {
        var i = list.length; list.push(c);
        out += (VOID[c.tagName] || !c.firstChild) ? '<' + i + '/>' : '<' + i + '>' + ser(c, list) + '</' + i + '>';
      }
    }
    return out;
  }

  function rebuild(el, value, list) {
    // 記下原本的整棵子樹（每層的 childNodes），以便還原
    var saved = [];
    function keep(node) {
      saved.push([node, Array.prototype.slice.call(node.childNodes)]);
      for (var c = node.firstChild; c; c = c.nextSibling) if (c.nodeType === 1 && list.indexOf(c) >= 0) keep(c);
    }
    keep(el);
    list.forEach(function (n) { if (!VOID[n.tagName]) while (n.firstChild) n.removeChild(n.firstChild); });
    while (el.firstChild) el.removeChild(el.firstChild);
    var stack = [el];
    var re = /<(\d+)\/>|<(\d+)>|<\/(\d+)>|[^<]+|</g, m;
    while ((m = re.exec(value))) {
      var top = stack[stack.length - 1];
      if (m[1] != null) { var v = list[+m[1]]; if (v) top.appendChild(v); }
      else if (m[2] != null) { var o = list[+m[2]]; if (o) { top.appendChild(o); stack.push(o); } }
      else if (m[3] != null) { if (stack.length > 1) stack.pop(); }
      else top.appendChild(document.createTextNode(m[0]));
    }
    undo.push(function () {
      for (var i = saved.length - 1; i >= 0; i--) {
        var node = saved[i][0];
        while (node.firstChild) node.removeChild(node.firstChild);
        saved[i][1].forEach(function (c) { node.appendChild(c); });
      }
    });
  }

  function doText(node) {
    var v = node.nodeValue;
    if (!v || !CJK.test(v)) return;
    var out = lookup(v);
    if (out == null) return;
    var lead = /^\s*/.exec(v)[0], trail = /\s*$/.exec(v)[0];
    node.nodeValue = lead + out + trail;
    undo.push(function () { node.nodeValue = v; });
  }

  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i], v = el.getAttribute(a);
      if (v == null || !CJK.test(v)) continue;
      var out = lookup(v);
      if (out == null) continue;
      el.setAttribute(a, out);
      (function (a, v) { undo.push(function () { el.setAttribute(a, v); }); })(a, v);
    }
    if (el.tagName === 'META' && el.getAttribute('name') === 'description') {
      var d = el.getAttribute('content'), o = d && lookup(d);
      if (o != null) { el.setAttribute('content', o); undo.push(function () { el.setAttribute('content', d); }); }
    }
  }

  function walk(el) {
    if (SKIP[el.tagName] || el.hasAttribute('data-lang-switch') || el.getAttribute('translate') === 'no') return;
    doAttrs(el);
    var hasEl = false;
    for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 1) { hasEl = true; break; }
    if (hasEl && CJK.test(el.textContent)) {
      var list = [], key = ser(el, list), out = lookup(key, true);
      if (out != null) {
        list.forEach(function (n) { doAttrs(n); });
        rebuild(el, out, list);
        return;
      }
    }
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) doText(n);
      else if (n.nodeType === 1) walk(n);
    }
  }

  function apply(root) {
    if (lang !== 'en') return;
    busy = true;
    try { walk(root || document.documentElement); } finally { if (observer) observer.takeRecords(); busy = false; }
  }

  function restore() {
    for (var i = undo.length - 1; i >= 0; i--) undo[i]();
    undo = [];
  }

  function watch() {
    if (observer || !window.MutationObserver) return;
    observer = new MutationObserver(function (records) {
      if (busy || lang !== 'en') return;
      busy = true;
      try {
        records.forEach(function (r) {
          if (r.type === 'characterData') { if (r.target.parentNode && r.target.isConnected) doText(r.target); return; }
          if (r.type === 'attributes') { if (r.target.isConnected) doAttrs(r.target); return; }
          r.addedNodes.forEach(function (n) {
            if (!n.isConnected) return;
            if (n.nodeType === 1) walk(n);
            else if (n.nodeType === 3 && n.parentNode) {
              // 父元素整句可能剛好在字典裡（例如 textContent 改寫後的單一文字節點）
              doText(n);
            }
          });
        });
      } finally { observer.takeRecords(); busy = false; }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }

  function paintSwitches() {
    var els = document.querySelectorAll('[data-lang-switch]');
    for (var i = 0; i < els.length; i++) {
      var box = els[i];
      if (!box.firstChild) {
        box.setAttribute('role', 'group');
        box.setAttribute('aria-label', 'Language / 語言');
        box.setAttribute('translate', 'no');
        box.classList.add('lang-switch');
        box.innerHTML = '<button type="button" data-lang="en" lang="en">EN</button><button type="button" data-lang="zh" lang="zh-Hant">繁中</button>';
        box.addEventListener('click', function (e) {
          var b = e.target.closest('[data-lang]');
          if (b) set(b.getAttribute('data-lang'));
        });
      }
      var bs = box.querySelectorAll('[data-lang]');
      for (var j = 0; j < bs.length; j++) bs[j].setAttribute('aria-pressed', String(bs[j].getAttribute('data-lang') === lang));
    }
  }

  function setHtmlLang() { document.documentElement.lang = lang === 'en' ? 'en' : 'zh-Hant'; }

  // 頁面可在 <html data-i18n-reload> 宣告切換時整頁重載（後台這類全由 JS 渲染、狀態多的頁面）
  function set(next) {
    if (next !== 'en' && next !== 'zh') return;
    store(next);
    if (next === lang) return;
    if (document.documentElement.hasAttribute('data-i18n-reload')) {
      try {
        var u = new URL(location.href);
        if (u.searchParams.has('lang')) { u.searchParams.set('lang', next); location.replace(u.href); return; }
      } catch (e) {}
      location.reload();
      return;
    }
    if (next === 'zh') { lang = 'zh'; restore(); if (observer) observer.takeRecords(); }
    else { lang = 'en'; apply(); }
    // 網址帶 ?lang 時一起改，免得重新整理又切回去
    try {
      var url = new URL(location.href);
      if (url.searchParams.has('lang')) { url.searchParams.set('lang', next); history.replaceState(history.state, '', url.href); }
    } catch (e) {}
    setHtmlLang();
    paintSwitches();
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: lang } }));
  }

  // 英文模式先把畫面藏起來，翻完再顯示，避免先閃一下中文
  var css = document.createElement('style');
  css.textContent =
    'html.i18n-wait body{visibility:hidden}' +
    '.lang-switch{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:rgba(127,127,127,.14);flex:none;white-space:nowrap}' +
    '.lang-switch button{min-height:32px;min-width:44px;padding:0 10px;border:0;border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:700;letter-spacing:.02em;cursor:pointer;opacity:.62}' +
    '.lang-switch button[aria-pressed="true"]{background:var(--lang-on-bg,#191919);color:var(--lang-on-fg,#fff);opacity:1}' +
    '.lang-switch button:hover{opacity:1}';
  document.head.appendChild(css);
  setHtmlLang();
  if (lang === 'en') {
    document.documentElement.classList.add('i18n-wait');
    setTimeout(function () { document.documentElement.classList.remove('i18n-wait'); }, 2000);
  }

  function boot() {
    apply();
    paintSwitches();
    watch();
    document.documentElement.classList.remove('i18n-wait');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.I18N = { add: add, t: t, set: set, apply: apply, get lang() { return lang; } };
})();
