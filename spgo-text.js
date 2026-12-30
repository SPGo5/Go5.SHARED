/* ==========================================================================================================
   spgo-text.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : text helpers: keycap emoji, language flags, Jiazi borders, warning hints.
   ORDER      : after kit   (the list and the order are in spgo-extras.js)
   TO CHANGE  : looks -> spgo-core.css; behaviour -> this file.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  function mkEl() { return KIT.mkEl.apply(this, arguments); }
  function appLogoClone() { return KIT.appLogoClone.apply(this, arguments); }
  function uiLoad() { return KIT.uiLoad.apply(this, arguments); }
  function say() { return KIT.say.apply(this, arguments); }

  // ── Keycap emoji (1️⃣ 6️⃣ #️⃣ …): the Chinese fonts have no glyph for the combining keycap (U+20E3), so a phone shows "6" + an empty square. Every keycap is swapped for its twemoji picture (same source as the flags). ──
  window.SPGo.keycaps = function (root) {
    if (!root || !document.createTreeWalker) return root;
    var re = /([0-9#*])\uFE0F?\u20E3/g, TW = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/', list = [], n, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    while ((n = w.nextNode())) { re.lastIndex = 0; if (re.test(n.nodeValue)) list.push(n); }
    list.forEach(function (t) {
      var txt = t.nodeValue, frag = document.createDocumentFragment(), last = 0, m; re.lastIndex = 0;
      while ((m = re.exec(txt))) {
        if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        var im = document.createElement('img'); im.className = 'sp-keycap'; im.alt = m[0]; im.src = TW + m[1].codePointAt(0).toString(16) + '-20e3.svg';
        frag.appendChild(im); last = m.index + m[0].length;
      }
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      t.parentNode.replaceChild(frag, t);
    });
    return root;
  };
  window.SPGo.info = function (o) {
    var pop = mkEl('div', 'sp-pop sp-info-pop'), card = mkEl('div', 'sp-pop-card light-box sp-info-card'); pop.appendChild(card);
    function close() { if (pop.parentNode) pop.parentNode.removeChild(pop); if (o && o.onClose) o.onClose(); }
    card.appendChild(mkEl('span', 'sp-info-i', 'ℹ️'));
    var x = mkEl('button', 'sp-pop-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close; card.appendChild(x);
    if (o && o.title) card.appendChild(mkEl('div', 'sp-info-title', o.title));
    if (o && o.node) card.appendChild(o.node);                    // any ready-made content (e.g. a legend)
    var first = true; String((o && o.text) || '').split('\n').forEach(function (p) { if (!p) return; if (!first) card.appendChild(mkEl('div', 'sp-info-sep')); first = false; card.appendChild(mkEl('div', 'sp-info-text', p)); });
    ((o && o.links) || []).forEach(function (l) { if (!l || !l.url) return; var a = mkEl('a', 'sp-btn sp-info-link', l.text || l.url); a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; card.appendChild(a); });
    var lg = appLogoClone('sp-info-logo'); if (lg) { card.appendChild(lg); card.classList.add('has-logo'); }
    pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    SPGo.keycaps(card);
    document.body.appendChild(pop); pop.style.display = 'flex'; return close;
  };
  window.SPGo.infoKey = function (key) { return uiLoad().then(function () { return window.SPGo.info({ title: say(key + '.title'), text: say(key + '.text') }); }); };

  // ── Language flags (🇺🇸 🇨🇳 🇻🇳) above a comment box: SPGo.langFlags(function (k) {…}) -> element; k = 'en' | 'zh' | 'vn' (| 'ai' = the Claude button, when opt.ai). el.set(k) shows the flag as chosen. ──
  // ONE look everywhere (class sp-lang-flags / sp-flag in spgo-core.css): emoji-icon buttons like the randomness row, aligned left, directly on top of the box. The box = .result-box.sp-comment.
  window.SPGo.langFlags = function (onPick, opt) {
    var el = mkEl('div', 'sp-lang-flags sp-noshot'), TW = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/';
    [['en', '1f1fa-1f1f8', '\uD83C\uDDFA\uD83C\uDDF8', 'English'], ['zh', '1f1e8-1f1f3', '\uD83C\uDDE8\uD83C\uDDF3', '\u4E2D\u6587'], ['vn', '1f1fb-1f1f3', '\uD83C\uDDFB\uD83C\uDDF3', 'Ti\u1EBFng Vi\u1EC7t']].forEach(function (f, i) {
      var b = mkEl('button', 'sp-rng-cur sp-flag' + (i ? '' : ' is-on')), im = document.createElement('img');
      b.type = 'button'; b.setAttribute('data-k', f[0]); b.setAttribute('aria-label', f[3]);
      im.src = TW + f[1] + '.svg'; im.alt = f[2]; b.appendChild(im);
      b.addEventListener('click', function () { el.set(f[0]); if (onPick) onPick(f[0]); });
      el.appendChild(b);
    });
    if (opt && opt.ai) {                                          // + the Claude button (translation by Claude): picture from links.txt (logo-claude); no link yet = the emoji
      var ab = mkEl('button', 'sp-rng-cur sp-flag sp-flag--ai'), ai = document.createElement('img');
      ab.type = 'button'; ab.setAttribute('data-k', 'ai'); ab.setAttribute('aria-label', 'Translation by Claude');
      ai.setAttribute('data-link', 'logo-claude'); ai.setAttribute('data-alt-emoji', '\u2733\uFE0F'); ai.alt = ''; ab.appendChild(ai);
      ab.addEventListener('click', function () { el.set('ai'); if (onPick) onPick('ai'); });
      el.appendChild(ab); window.SPGo.applyLinks(ab);
    }
    el.set = function (k) { Array.prototype.forEach.call(el.children, function (b) { b.classList.toggle('is-on', b.getAttribute('data-k') === k); }); };
    return el;
  };
  // ── 60 Jiazi names in running text (丙午, Bính Ngọ …): every one gets a character border (class sp-jiazi). Looks: spgo-core.css ──
  // SPGo.markJiazi(element, dict, day): dict = the Han Viet dictionary of the app, { term: { hv } } read from Go5.SHARED/hanviet.txt (the ONE source of the names
  // and of their spelling). A term made of one stem + one branch is a Jiazi. day = { zh, hv } (optional): that day's name gets the extra class is-day.
  window.SPGo.markJiazi = function (root, dict, day) {
    if (!root || !dict) return;
    var zh = [], hv = [], map = {}, esc = function (x) { return x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
    Object.keys(dict).forEach(function (k) {
      if (!/^[甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥]$/.test(k)) return;
      zh.push(k); map[k] = k;
      var v = (dict[k].hv || '').normalize('NFC').trim(); if (v) { hv.push(esc(v).replace(/\s+/g, '[ \\u00A0]+')); map[v.toLowerCase()] = k; }
    });
    if (!zh.length) return;
    var re = new RegExp('(' + zh.join('|') + ')|(?<![\\p{L}])(' + hv.join('|') + ')(?![\\p{L}])', 'giu');
    var isDay = function (t) { return day && (t === day.zh || (day.hv && t.toLowerCase().replace(/\s+/g, ' ') === String(day.hv).toLowerCase())); };
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), list = [], n;
    while ((n = w.nextNode())) { if (!(n.parentNode && n.parentNode.classList && n.parentNode.classList.contains('sp-jiazi'))) list.push(n); }
    list.forEach(function (t) {
      var txt = t.nodeValue.normalize('NFC'), last = 0, m, frag = document.createDocumentFragment(), hit = false;
      re.lastIndex = 0;
      while ((m = re.exec(txt))) {
        hit = true; if (m.index > last) frag.appendChild(document.createTextNode(txt.slice(last, m.index)));
        frag.appendChild(mkEl('span', isDay(m[0].replace(/\u00A0/g, ' ')) ? 'sp-jiazi is-day' : 'sp-jiazi', m[0])); last = m.index + m[0].length;
      }
      if (!hit) return;
      if (last < txt.length) frag.appendChild(document.createTextNode(txt.slice(last)));
      t.parentNode.replaceChild(frag, t);
    });
  };
  // ── 15. Warning hints: an instruction text that starts with the warning sign is shown in red (class sp-warn) ──
  (function () {
    function mark(root) {
      var els = (root.querySelectorAll ? root.querySelectorAll('.sp-hint') : []);
      for (var i = 0; i < els.length; i++) { var t = (els[i].textContent || '').replace(/^\s+/, ''); if (t.charAt(0) === '\u26A0') els[i].classList.add('sp-warn'); }
    }
    function start() { mark(document); try { new MutationObserver(function () { mark(document); }).observe(document.body, { childList: true, subtree: true, characterData: true }); } catch (e) {} }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();
})();
