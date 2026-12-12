/* ============================================================
   spgo-extras.js — shared by all SPGo apps (lives in Go5.SHARED, next to spgo-core.js/css)
   Self-contained: nothing to add to the pages except the <script> tag. Looks come from spgo-core.css.
   1. Floating "more below" arrow   (automatic on every page that is longer than the screen)
   2. Installed app: back to the splash / login every time the app is reopened
   3. SPGo.splash(): random splash image from a txt file (+ dimmed copy behind inner screens)
   4. SPGo.config(): header.txt / footer.txt -> CSS variables, fonts, footer texts   5. SPGo.footer(): shared footer   6. SPGo.datePicker(): [📅] [D] [M] [Y]   7. Right-hand menu: exit / profile / screenshot, full-screen button   8. SPGo.screenshot()   9. SPGo.header()
   ============================================================ */
(function () {
  'use strict';

  var RESUME_MS = 3000;     // installed app: reopening after more than 3 seconds away restarts the app
  var PAN_THRESHOLD = 0.2;  // splash: the screen must hide more than 20% of the image before it pans
  var PAN_SPEED = 29;       // splash: panning speed in pixels per second

  // Installed app? NOTE: while a browser tab is in full-screen mode (the full-screen button) the display-mode query also says "fullscreen",
  // so a real full-screen element means "browser tab, not installed app".
  function isApp() {
    if (document.fullscreenElement || document.webkitFullscreenElement) return false;
    return !!((window.matchMedia && window.matchMedia('(display-mode: fullscreen), (display-mode: standalone), (display-mode: minimal-ui)').matches) || navigator.standalone);
  }
  window.SPGo = window.SPGo || {};
  window.SPGo.isApp = isApp;

  // ── 1. Floating arrow (look: .sp-more in spgo-core.css) ──
  function initArrow() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sp-more'; b.setAttribute('aria-label', 'Scroll down');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/></svg>';
    b.addEventListener('click', function () { window.scrollBy({ top: Math.round(window.innerHeight * 0.7), behavior: 'smooth' }); });
    document.body.appendChild(b);
    function update() {
      var left = document.documentElement.scrollHeight - window.scrollY - window.innerHeight;
      b.style.display = left > 60 ? 'flex' : 'none';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    setInterval(update, 700);
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initArrow); else initArrow();

  // ── 2. Installed app: every reopen starts again from the splash / login ──
  var hiddenAt = 0;
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (hiddenAt && isApp() && Date.now() - hiddenAt > RESUME_MS) location.reload();
    hiddenAt = 0;
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted && isApp()) location.reload(); });

  // ── 3. Splash pool ──
  // SPGo.splash({ list: 'splashes.txt', fallback: ['https://…'], key: 'gyo_last_splash', splash: 'element-id' })
  //   - list: txt file next to the page, one direct image link per line (# = comment)
  //   - splash: id of the splash background element (class "sp-splash-bg"); it pans if the image is wider / taller than the screen
  //   - every element with class "sp-page-bg" (behind inner screens) gets the same image
  function clean(u) { return String(u).trim().replace(/[^\x21-\x7E]/g, function (c) { return encodeURIComponent(c); }); }

  window.SPGo = window.SPGo || {};
  window.SPGo.splash = function (opt) {
    var order = [], idx = 0, cur = null, token = 0, lastVw = 0, resizeT = null, anims = [];
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var SWIRL_IN_MS = 1600, SWIRL_OUT_MS = 1300, HOLD_MS = 8000, TURNS = -540;   // turns: degrees of spin while it opens (negative = anticlockwise)
    var bg = function () { return document.getElementById(opt.splash); };

    function loadList() {
      return fetch(opt.list, { cache: 'no-cache' })
        .then(function (r) { return r.ok ? r.text() : ''; })
        .catch(function () { return ''; })
        .then(function (txt) {
          var list = txt.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; });
          return list.length ? list : (opt.fallback || []).slice();
        });
    }
    function shuffle(list, avoid) {                                      // random order, never the same image twice in a row
      var pool = list.filter(function (u) { return u !== avoid; });
      var arr = (pool.length ? pool : list).slice();
      for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
      return arr;
    }
    // the next image that really loads (resolves null if none does)
    function nextImage(tries) {
      tries = tries || 0;
      if (!order.length || tries >= order.length) return Promise.resolve(null);
      if (idx >= order.length) { order = shuffle(order, cur ? cur.raw : ''); idx = 0; }
      var raw = order[idx++], u = clean(raw);
      return new Promise(function (res) {
        var img = new Image();
        img.onload = function () { res({ raw: raw, u: u, w: img.naturalWidth, h: img.naturalHeight }); };
        img.onerror = function () { res(nextImage(tries + 1)); };
        img.src = u;
      });
    }
    function cancelAnims() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; }
    function swirlFrames() {
      return [{ transform: 'rotate(' + TURNS + 'deg) scale(0.12)', clipPath: 'circle(0% at 50% 50%)' },
              { transform: 'rotate(0deg) scale(1)',                 clipPath: 'circle(75% at 50% 50%)' }];
    }
    function run(a, ms, dir) {                                           // one animation, resolves when finished
      var el = bg();
      if (!el.animate) return Promise.resolve();
      el.style.clipPath = '';
      var an = el.animate(swirlFrames(), { duration: ms, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'both', direction: dir });
      anims.push(an);
      return an.finished.catch(function () {});
    }
    function wait(ms, t) { return new Promise(function (res) { setTimeout(res, ms); }).then(function () { return t === token; }); }
    function whenVisible(t) {                                            // only animate while the splash screen is on show
      return new Promise(function (res) {
        (function chk() { if (t !== token) return res(false); var el = bg(); if (el && el.getClientRects().length) return res(true); setTimeout(chk, 700); })();
      });
    }
    function setImage(img) {
      cur = img;
      try { localStorage.setItem(opt.key, img.raw); } catch (e) {}
      var el = bg();
      var pages = document.querySelectorAll('.sp-page-bg');
      for (var k = 0; k < pages.length; k++) if (!pages[k].style.backgroundImage) pages[k].style.backgroundImage = 'url("' + img.u + '")';
      el.style.backgroundImage = 'url("' + img.u + '")';
    }
    // pan geometry for the current image: from / to / distance
    function panInfo() {
      var vw = window.innerWidth, vh = window.innerHeight;
      var scale = Math.max(vw / cur.w, vh / cur.h), rw = cur.w * scale, rh = cur.h * scale;
      var cropX = (rw - vw) / rw, cropY = (rh - vh) / rh;
      lastVw = vw;
      if (cropX > PAN_THRESHOLD && cropX >= cropY) return { from: '0% 50%', to: '100% 50%', dist: rw - vw };
      if (cropY > PAN_THRESHOLD)                   return { from: '50% 0%', to: '50% 100%', dist: rh - vh };
      return null;
    }
    // One full life of one splash image: swirl out of the centre → pan once (or hold) → swirl back into the centre → next image
    function play(skipIn) {
      var el = bg(); if (!el || !cur) return;
      var t = ++token;
      cancelAnims();
      el.classList.remove('sp-pan');
      var pan = panInfo();
      el.style.backgroundPosition = pan ? pan.from : '50% 50%';
      el.style.clipPath = (reduce || skipIn) ? '' : 'circle(0% at 50% 50%)';   // hidden until the swirl starts (no flash)
      el.classList.add('sp-ready');
      var nextP = null;
      whenVisible(t).then(function (ok) {
        if (!ok) return;
        return (reduce || skipIn ? Promise.resolve() : run(0, SWIRL_IN_MS, 'normal'))
          .then(function () {
            if (t !== token) return false;
            if (reduce) return false;                                    // reduced motion: static picture, no cycle
            nextP = nextImage();                                         // load the next one while this one is shown
            if (pan && el.animate) {
              var ms = Math.max(8, Math.min(90, pan.dist / PAN_SPEED)) * 1000;
              var an = el.animate([{ backgroundPosition: pan.from }, { backgroundPosition: pan.to }], { duration: ms, easing: 'linear', fill: 'forwards' });
              anims.push(an);
              return an.finished.then(function () { return t === token; }, function () { return false; });
            }
            return wait(HOLD_MS, t);
          });
      }).then(function (go) {
        if (!go || t !== token) return;
        return whenVisible(t).then(function (ok) {
          if (!ok) return;
          return run(0, SWIRL_OUT_MS, 'reverse').then(function () { return nextP; }).then(function (img) {
            if (t !== token) return;
            if (img) setImage(img);
            play(false);
          });
        });
      });
    }
    window.addEventListener('resize', function () {                      // rotated / resized (ignore phone address-bar height changes)
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { if (cur && Math.abs(window.innerWidth - lastVw) > 40) play(true); }, 300);
    });
    loadList().then(function (list) {
      var last = ''; try { last = localStorage.getItem(opt.key) || ''; } catch (e) {}
      order = shuffle(list, last);
      return nextImage();
    }).then(function (img) {
      if (!img) { var solid = bg(); if (solid) solid.classList.add('sp-ready'); return; }   // no image: solid colour background (#00004a, set in spgo-core.css)
      setImage(img); play(false);
    });
  };

  // ── 3b. No navy band above the on-screen keyboard ──
  // When the keyboard opens, some phone browsers show a strip of the page's own background where the fixed picture layer does not reach.
  // Fix: the same picture + dimming is also painted on the whole page canvas (html/body) whenever the active screen uses the picture background,
  // so the strip (if the browser makes one) shows the picture, not bright navy.
  (function () {
    var last = '';
    function sync() {
      var de = document.documentElement, b = document.body;
      if (!b) return;
      var act = document.querySelector('.screen.active.sp-has-bg'), bgEl = act && act.querySelector('.sp-page-bg'), dimEl = act && act.querySelector('.sp-page-bg-dim');
      var img = bgEl ? bgEl.style.backgroundImage : '';
      var key = act ? (img + '|' + act.id) : '';
      if (key === last) return;
      last = key;
      if (!act || !img) { de.style.background = ''; b.style.background = ''; return; }
      var dim = dimEl ? getComputedStyle(dimEl).backgroundColor : 'rgba(0,0,40,0.78)';
      de.style.background = 'linear-gradient(' + dim + ',' + dim + '), ' + img + ' center / cover no-repeat fixed #00004a';
      b.style.background = 'transparent';
    }
    function start() {
      sync();
      new MutationObserver(sync).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();

  // ── 4. Header / footer settings from txt files (Go5.SHARED/header.txt, footer.txt) ──
  // Line types ( | separates the parts, # = comment ):
  //   --css-variable | value          sets a CSS variable on the page   (e.g.  --hdr-name-size | 24px)
  //   google-font | Family+Name:wght@400   loads a Google font
  //   font-face | Family Name | https://link/to/font.ttf   loads a font from a file link
  //   any other word | text           a text, read by the page / footer (e.g.  credit | Developed by ...)
  var CFG = {};
  function readTxt(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; });
  }
  function applyConfig(txt) {
    txt.split(/\r?\n/).forEach(function (l) {
      l = l.replace(/^﻿/, '').trim();
      if (!l || l.charAt(0) === '#') return;
      var p = l.split('|').map(function (x) { return x.trim(); });
      var k = p[0], v = p[1] || '';
      if (!k || !v) return;
      if (k.indexOf('--') === 0) { document.documentElement.style.setProperty(k, v); return; }
      if (k === 'google-font') {
        var a = document.createElement('link'); a.rel = 'stylesheet';
        a.href = 'https://fonts.googleapis.com/css2?family=' + v + '&display=swap'; document.head.appendChild(a); return;
      }
      if (k === 'font-face') {
        var st = document.createElement('style');
        st.textContent = "@font-face { font-family: '" + v.replace(/'/g, '') + "'; src: url('" + (p[2] || '').replace(/'/g, '') + "'); font-display: swap; }";
        document.head.appendChild(st); return;
      }
      CFG[k] = v;
    });
  }
  var cfgPromise = null;
  window.SPGo = window.SPGo || {};
  window.SPGo.config = function () {
    if (!cfgPromise) cfgPromise = Promise.all([readTxt('/Go5.SHARED/header.txt'), readTxt('/Go5.SHARED/footer.txt')]).then(function (t) { applyConfig(t[0]); applyConfig(t[1]); });
    return cfgPromise;
  };

  // ── 5. Footer: every  <div class="sp-footer" data-stat="visits_kami">  is filled in ──
  var countP = null;
  // data-count="read": the page already counts its own visit, the footer only reads the number. Otherwise the footer counts the visit.
  function visitCount(stat, mode) {
    if (!countP) countP = new Promise(function (res) {
      if (!stat || typeof window.gasJsonp !== 'function') { res(null); return; }
      if (mode === 'read') {
        window.gasJsonp('action=stats&stat=' + encodeURIComponent(stat), function (d) { res(d && d.value !== undefined ? d.value : null); }, function () { res(null); }, 15000);
      } else {
        window.gasJsonp('action=ping&stat=' + encodeURIComponent(stat), function (d) { res(d && d.count !== undefined ? d.count : null); }, function () { res(null); }, 15000);
      }
    });
    return countP;
  }
  function lastUpdated() {
    var d = new Date(document.lastModified);
    if (isNaN(d)) return '';
    var m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][d.getMonth()];
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };
    return 'Last Updated: ' + m + ' ' + d.getDate() + ', ' + d.getFullYear() + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }
  window.SPGo.footer = function () {
    var foots = document.querySelectorAll('.sp-footer');
    if (!foots.length) return Promise.resolve();
    return Promise.all([window.SPGo.config(), readTxt('/Go5.SHARED/footer-logos.txt')]).then(function (r) {
      var pool = r[1].split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; });
      var logo = pool.length ? clean(pool[Math.floor(Math.random() * pool.length)]) : '';     // one random logo per page load
      var label = CFG['visits-label'] || 'Visits';
      var credit = CFG.credit || 'Developed by Claude · Conceived & directed by SPGo';
      var copy = CFG.copy || '© 2026 · SPGo · All rights reserved';
      var upd = lastUpdated();
      for (var i = 0; i < foots.length; i++) {
        var f = foots[i], stat = f.getAttribute('data-stat') || '';
        f.innerHTML = '';
        var add = function (cls, txt) { var d = document.createElement('div'); d.className = cls; d.textContent = txt; f.appendChild(d); return d; };
        var cnt = add('sp-footer-count', stat ? label + ': —' : '');
        if (!stat) cnt.style.display = 'none';
        add('sp-footer-divider', '');
        if (logo) { var im = document.createElement('img'); im.className = 'sp-footer-logo'; im.alt = ''; im.src = logo; im.onerror = function () { this.style.display = 'none'; }; f.appendChild(im); }
        add('sp-footer-credit', credit);
        add('sp-footer-copy', copy);
        if (upd) add('sp-footer-updated', upd);
        (function (el, s, mode) { visitCount(s, mode).then(function (n) { if (n !== null) el.textContent = label + ': ' + Number(n).toLocaleString(); }); })(cnt, stat, f.getAttribute('data-count') || '');
      }
    });
  };

  // ── 6. Date picker: [📅] [Day] [Month] [Year]  (+ monthly calendar pop-up). Look: .sp-dp / .sp-cal in spgo-core.css ──
  // var dp = SPGo.datePicker({ mount: element, label: 'Or pick another date:', onPick: function (y, m, d) {…},
  //                            selected: function () { return {y, m, d} or null }, weekStart: 1, yearsBack: 1, yearsAhead: 3 })
  //   onPick   = a day chosen in the calendar.     dp.get() = {y,m,d} from the three fields.     dp.set(y,m,d)     dp.refresh() = today's date changed
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var ARROWS = {
    yy_l: '<path d="m11 17-5-5 5-5"/><path d="m18 17-5-5 5-5"/>', m_l: '<path d="m15 18-6-6 6-6"/>',
    m_r: '<path d="m9 18 6-6-6-6"/>', yy_r: '<path d="m6 17 5-5-5-5"/><path d="m13 17 5-5-5-5"/>'
  };
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ARROWS[k] + '</svg>'; }
  window.SPGo.datePicker = function (opt) {
    var weekStart = opt.weekStart === undefined ? 1 : opt.weekStart;
    var back = opt.yearsBack === undefined ? 1 : opt.yearsBack, ahead = opt.yearsAhead === undefined ? 3 : opt.yearsAhead;
    var root = document.createElement('div'); root.className = 'sp-dp';
    root.innerHTML = (opt.label ? '<label class="sp-dp-label"></label>' : '') +
      '<div class="sp-dp-row"><button class="sp-dp-icon" type="button" aria-label="Open calendar"><img alt="" data-link="calendar-icon"></button>' +
      '<select class="sp-dp-day" aria-label="Day"></select><select class="sp-dp-month" aria-label="Month"></select><select class="sp-dp-year" aria-label="Year"></select></div>';
    if (opt.label) root.querySelector('.sp-dp-label').textContent = opt.label;
    SPGo.applyLinks(root);   // the calendar picture comes from links.txt (name: calendar-icon)
    opt.mount.appendChild(root);
    var dEl = root.querySelector('.sp-dp-day'), mEl = root.querySelector('.sp-dp-month'), yEl = root.querySelector('.sp-dp-year');

    var now = new Date(), thisYear = now.getFullYear(), html = '';
    for (var y = thisYear + ahead; y >= thisYear - back; y--) html += '<option value="' + y + '">' + y + '</option>';
    yEl.innerHTML = html;
    mEl.innerHTML = MONTHS.map(function (n, i) { return '<option value="' + (i + 1) + '">' + n + '</option>'; }).join('');
    function fillDays(keep) {
      var y = parseInt(yEl.value, 10), m = parseInt(mEl.value, 10), n = new Date(y, m, 0).getDate(), h = '';
      keep = keep || parseInt(dEl.value, 10) || 1;
      for (var d = 1; d <= n; d++) h += '<option value="' + d + '">' + d + '</option>';
      dEl.innerHTML = h; dEl.value = String(Math.min(keep, n));
    }
    function set(y, m, d) { yEl.value = String(y); mEl.value = String(m); fillDays(d); }
    mEl.addEventListener('change', function () { fillDays(); });
    yEl.addEventListener('change', function () { fillDays(); });
    set(now.getFullYear(), now.getMonth() + 1, now.getDate());

    // calendar pop-up (built once; no onclick attributes on the overlay, so touching it never shrinks it)
    var pop = document.createElement('div'); pop.className = 'sp-pop';
    pop.innerHTML = '<div class="sp-cal-card light-box"><button class="sp-pop-x" type="button" aria-label="Close">✕</button>' +
      '<div class="sp-cal-head"><button class="sp-cal-nav" data-mv="-12" type="button" aria-label="Previous year">' + svg('yy_l') + '</button>' +
      '<button class="sp-cal-nav" data-mv="-1" type="button" aria-label="Previous month">' + svg('m_l') + '</button><div class="sp-cal-title"></div>' +
      '<button class="sp-cal-nav" data-mv="1" type="button" aria-label="Next month">' + svg('m_r') + '</button>' +
      '<button class="sp-cal-nav" data-mv="12" type="button" aria-label="Next year">' + svg('yy_r') + '</button></div>' +
      '<div class="sp-cal-grid sp-cal-wds"></div><div class="sp-cal-grid sp-cal-days"></div>' +
      '<div class="sp-cal-foot"><button class="sp-cal-today" type="button">Today</button></div></div>';
    document.body.appendChild(pop);
    var calY = 0, calM = 0;
    function close() { pop.style.display = 'none'; }
    function render() {
      pop.querySelector('.sp-cal-title').textContent = MONTHS[calM] + ' ' + calY;
      var names = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], wd = '';
      for (var i = 0; i < 7; i++) wd += '<div class="sp-cal-wd">' + names[(i + weekStart) % 7] + '</div>';
      pop.querySelector('.sp-cal-wds').innerHTML = wd;
      var lead = (new Date(calY, calM, 1).getDay() - weekStart + 7) % 7, n = new Date(calY, calM + 1, 0).getDate(), t = new Date();
      var sel = opt.selected ? opt.selected() : null, h = '';
      for (i = 0; i < lead; i++) h += '<div class="sp-cal-empty"></div>';
      for (var d = 1; d <= n; d++) {
        var cls = 'sp-cal-day';
        if (t.getFullYear() === calY && t.getMonth() === calM && t.getDate() === d) cls += ' today';
        if (sel && sel.y === calY && sel.m === calM + 1 && sel.d === d) cls += ' sel';
        h += '<button type="button" class="' + cls + '" data-d="' + d + '">' + d + '</button>';
      }
      for (i = lead + n; i < 42; i++) h += '<div class="sp-cal-empty"></div>';   // always 6 rows: the pop-up never changes height
      pop.querySelector('.sp-cal-days').innerHTML = h;
    }
    pop.addEventListener('click', function (e) {
      var t = e.target;
      if (t === pop || t.closest('.sp-pop-x')) { close(); return; }
      var mv = t.closest('.sp-cal-nav');
      if (mv) { var x = new Date(calY, calM + parseInt(mv.getAttribute('data-mv'), 10), 1); calY = x.getFullYear(); calM = x.getMonth(); render(); return; }
      if (t.closest('.sp-cal-today')) { var n2 = new Date(); calY = n2.getFullYear(); calM = n2.getMonth(); render(); return; }
      var dd = t.closest('.sp-cal-day');
      if (dd) { close(); set(calY, calM + 1, parseInt(dd.getAttribute('data-d'), 10)); if (opt.onPick) opt.onPick(calY, calM + 1, parseInt(dd.getAttribute('data-d'), 10)); }
    });
    root.querySelector('.sp-dp-icon').addEventListener('click', function () {
      var s = opt.selected ? opt.selected() : null, b = s ? new Date(s.y, s.m - 1, 1) : new Date();
      calY = b.getFullYear(); calM = b.getMonth(); render(); pop.style.display = 'flex';
    });
    return {
      get: function () { return { y: parseInt(yEl.value, 10), m: parseInt(mEl.value, 10), d: parseInt(dEl.value, 10) }; },
      set: set,
      close: close
    };
  };


  // ── 7. Right-hand menu: ✕ exit (red), profile, 📷 screenshot — equal gaps — and the full-screen toggle (browser only) ──
  var GAP = 14;
  function doExit() {
    try { if (document.fullscreenElement) document.exitFullscreen(); else if (document.webkitFullscreenElement) document.webkitExitFullscreen(); } catch (e) {}
    try { window.close(); } catch (e) {}                                   // installed app: closes the window -> phone home screen
    setTimeout(function () {
      if (/Android/i.test(navigator.userAgent)) {                           // Android browser: ask the phone to show its home screen
        try { location.href = 'intent:#Intent;action=android.intent.action.MAIN;category=android.intent.category.HOME;end'; } catch (e) {}
      }
      setTimeout(function () { if (document.visibilityState === 'visible') location.replace('about:blank'); }, 1200);   // last resort: a web page cannot close a browser
    }, 300);
  }
  var ICON_CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.6"/></svg>';
  var ICON_FS_ON  = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3v3a2 2 0 0 1-2 2H3"/><path d="M21 8h-3a2 2 0 0 1-2-2V3"/><path d="M3 16h3a2 2 0 0 1 2 2v3"/><path d="M16 21v-3a2 2 0 0 1 2-2h3"/></svg>';
  var ICON_FS_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3"/><path d="M21 8V5a2 2 0 0 0-2-2h-3"/><path d="M3 16v3a2 2 0 0 0 2 2h3"/><path d="M16 21h3a2 2 0 0 0 2-2v-3"/></svg>';
  var exitB, camB, fsB;
  function fsOn() { return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function fsOK() { return !isApp() && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled); }
  function fsToggle() {
    var d = document, e = d.documentElement;
    try { var p = fsOn() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (e.requestFullscreen || e.webkitRequestFullscreen).call(e); if (p && p.catch) p.catch(function () {}); } catch (x) {}
  }
  function fsIcon() { if (!fsB) return; fsB.style.display = fsOK() ? 'flex' : 'none'; fsB.innerHTML = fsOn() ? ICON_FS_ON : ICON_FS_OFF; }
  // exit sits above the profile picture, the camera below it; all three are centred on the same line
  function placeRail() {
    var pc = document.getElementById('profile-corner'), vis = pc && getComputedStyle(pc).display !== 'none';
    if (!vis && document.body && document.body.hasAttribute('data-rail-solo')) {    // page without a profile (public page, e.g. Structure): exit on top, camera right below it
      exitB.style.right = '15px'; camB.style.right = '15px'; exitB.style.top = '10px'; camB.style.top = (10 + 34 + GAP) + 'px'; camB.style.display = 'flex'; return;
    }
    if (!vis) { exitB.style.right = '22px'; camB.style.display = 'none'; return; }
    var r = pc.getBoundingClientRect(), img = pc.querySelector('img'), ir = img ? img.getBoundingClientRect() : r;
    var cx = ir.left + ir.width / 2, right = Math.round(window.innerWidth - cx - 17);
    exitB.style.right = right + 'px'; camB.style.right = right + 'px';
    exitB.style.top = Math.max(6, Math.round(r.top - GAP - 34)) + 'px';
    camB.style.top = Math.round(r.bottom + GAP) + 'px'; camB.style.display = 'flex';
  }
  function initRail() {
    exitB = document.createElement('button'); exitB.type = 'button'; exitB.className = 'sp-exit'; exitB.setAttribute('aria-label', 'Exit the app');
    exitB.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12"/><path d="M18 6L6 18"/></svg>';
    camB = document.createElement('button'); camB.type = 'button'; camB.className = 'sp-cam'; camB.setAttribute('aria-label', 'Save screenshot'); camB.innerHTML = ICON_CAM;
    fsB = document.createElement('button'); fsB.type = 'button'; fsB.className = 'sp-fs'; fsB.setAttribute('aria-label', 'Full screen');
    var pop = document.createElement('div'); pop.className = 'sp-pop'; pop.style.zIndex = '99999';
    pop.innerHTML = '<div class="sp-pop-card light-box" style="max-width:320px"><div class="sp-exit-text">Close the app?</div>' +
      '<div class="sp-exit-btns"><button type="button" class="btn-light" data-act="no">Stay</button><button type="button" class="btn-light" data-act="yes">Exit</button></div></div>';
    pop.addEventListener('click', function (e) {
      var a = e.target.closest('button');
      if (e.target === pop || (a && a.getAttribute('data-act') === 'no')) pop.style.display = 'none';
      else if (a && a.getAttribute('data-act') === 'yes') doExit();
    });
    exitB.addEventListener('click', function () { pop.style.display = 'flex'; });
    camB.addEventListener('click', function () { window.SPGo.screenshot(); });
    fsB.addEventListener('click', fsToggle);
    document.body.appendChild(exitB); document.body.appendChild(camB); document.body.appendChild(fsB); document.body.appendChild(pop);
    document.addEventListener('fullscreenchange', fsIcon); document.addEventListener('webkitfullscreenchange', fsIcon);
    fsIcon(); placeRail(); setInterval(placeRail, 400); window.addEventListener('resize', placeRail);
  }

  // ── 8. Screenshot of the screen on show (top to bottom): no back button, no menu buttons, profile kept; downloaded straight away ──
  // A page may define  window.spShotOverride(screenId) (own picture for a screen, return true) or  window.spShotPrepare(clone, screenId)  to remove / change things in the copy, and  window.spShotName(screenId)  for the file name.
  var shotBusy = false;
  function loadH2C() {
    return new Promise(function (res) {
      if (typeof window.html2canvas === 'function') { res(true); return; }
      var s = document.createElement('script'); SPGo.link('html2canvas', 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js').then(function (u) {
        s.src = u; s.onload = function () { res(true); }; s.onerror = function () { res(false); }; document.head.appendChild(s);
      });
    });
  }
  function shotBusyUI(on) {
    var b = document.getElementById('sp-busy-shot');
    if (!b) { b = document.createElement('div'); b.id = 'sp-busy-shot'; b.className = 'sp-busy'; b.innerHTML = '<div class="sp-busy-text">Saving</div>'; document.body.appendChild(b); }
    b.classList.toggle('show', !!on);
  }
  window.SPGo.screenshot = function () {
    if (shotBusy) return;
    var src = document.querySelector('.screen.active');
    if (!src) return;
    // an app may have its own special picture for a screen (GYO: the result card): window.spShotOverride(screenId) returns true when it handled it
    try { if (typeof window.spShotOverride === 'function' && window.spShotOverride(src.id)) { shotBusy = true; shotBusyUI(true); setTimeout(function () { shotBusy = false; shotBusyUI(false); }, 1200); return; } } catch (e) {}
    shotBusy = true; shotBusyUI(true);
    var wrap = null;
    var done = function (msg) { if (wrap) wrap.remove(); shotBusy = false; shotBusyUI(false); if (msg) alert(msg); };
    loadH2C().then(function (ok) {
      if (!ok) { done('The screenshot tool could not be loaded. Please check your connection and try again.'); return; }
      wrap = document.createElement('div');
      wrap.style.cssText = 'position:fixed;left:-10000px;top:0;width:' + src.offsetWidth + 'px;';
      var clone = src.cloneNode(true);
      clone.classList.add('active');
      clone.style.cssText = 'display:flex;animation:none;position:relative;overflow:hidden;isolation:isolate;min-height:0;';
      clone.querySelectorAll('.back-btn, .sp-more, [data-nocap]').forEach(function (e) { e.remove(); });
      clone.querySelectorAll('.sp-page-bg, .sp-page-bg-dim, .sp-splash-bg').forEach(function (e) { e.style.position = 'absolute'; e.style.inset = '0'; });
      var pc = document.getElementById('profile-corner');
      if (pc && getComputedStyle(pc).display !== 'none') {                       // the profile stays in the picture
        var p = pc.cloneNode(true); p.removeAttribute('id');
        p.style.cssText = 'position:absolute;top:12px;right:14px;display:flex;flex-direction:column;align-items:center;z-index:5;';
        // the copy has no id, so the page's size rules (#profile-corner img ...) no longer reach it: copy the real sizes in
        var li = pc.querySelector('img'), ci = p.querySelector('img');
        if (li && ci) {
          var ls = getComputedStyle(li);
          ci.style.cssText = 'width:' + ls.width + ';height:' + ls.height + ';max-width:' + ls.width + ';max-height:' + ls.height + ';border-radius:' + ls.borderRadius + ';border:' + ls.border + ';object-fit:' + ls.objectFit + ';filter:' + ls.filter + ';box-shadow:' + ls.boxShadow + ';display:block;';
        }
        var lc = pc.querySelector('#profile-corner-code'), cc = p.querySelector('#profile-corner-code');
        if (lc && cc) {
          var cs2 = getComputedStyle(lc);
          cc.removeAttribute('id');
          cc.style.cssText = 'font-family:' + cs2.fontFamily + ';font-size:' + cs2.fontSize + ';letter-spacing:' + cs2.letterSpacing + ';color:' + cs2.color + ';margin-top:3px;max-width:50px;text-align:center;overflow:hidden;white-space:nowrap;';
        }
        clone.appendChild(p);
      }
      try { if (typeof window.spShotPrepare === 'function') window.spShotPrepare(clone, src.id); } catch (e) {}
      // the picture tool draws diagonal gradients badly: pressable buttons are photographed with a flat colour (the average of the gradient)
      var live = src.querySelectorAll('.sp-btn'), copy = clone.querySelectorAll('.sp-btn');
      for (var bi = 0; bi < live.length && bi < copy.length; bi++) {
        copy[bi].style.boxShadow = 'none';                                        // glows / bevels are also drawn badly by the picture tool
        var cs = getComputedStyle(live[bi]), bgi = cs.backgroundImage;
        if (bgi && bgi.indexOf('gradient') !== -1) {
          var cols = bgi.match(/rgba?\([^)]+\)/g) || [];
          if (cols.length) {
            var n = cols.map(function (c) { return c.match(/[\d.]+/g).map(Number); }), avg = [0, 1, 2].map(function (k) { return Math.round(n.reduce(function (a, c) { return a + c[k]; }, 0) / n.length); });
            copy[bi].style.backgroundImage = 'none'; copy[bi].style.backgroundColor = 'rgb(' + avg.join(',') + ')';
          }
        }
      }
      // the picture tool cannot blur a box-shadow (it paints a hard grey rectangle instead), so box-shadows are dropped in the photo; text glows are kept
      clone.querySelectorAll('*').forEach(function (e) { e.style.animation = 'none'; e.style.transition = 'none'; if (getComputedStyle(e).boxShadow !== 'none') e.style.boxShadow = 'none'; });
      wrap.appendChild(clone); document.body.appendChild(wrap);
      var t = new Date(), p2 = function (n) { return (n < 10 ? '0' : '') + n; };
      var base = (typeof window.spShotName === 'function' && window.spShotName(src.id)) ||
                 ((document.title || 'SPGo').replace(/[^\w一-鿿]+/g, '-').replace(/^-+|-+$/g, '') + '-' + (src.getAttribute('data-screen-name') || 'screen').replace(/[^\w]+/g, '-'));
      var name = base + '-' + t.getFullYear() + p2(t.getMonth() + 1) + p2(t.getDate()) + '-' + p2(t.getHours()) + p2(t.getMinutes()) + '.png';
      window.html2canvas(clone, { scale: 2, useCORS: true, backgroundColor: '#00004a', logging: false }).then(function (canvas) {
        canvas.toBlob(function (blob) {
          if (!blob) { done('The picture could not be created. Please try again.'); return; }
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = name;                 // straight into the Downloads folder
          document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
          done();
        }, 'image/png');
      }).catch(function () { done('The picture could not be created. Please try again.'); });
    });
  };

  // ── 9. Standard header filled from the app's own txt:  <div class="sp-header" data-header="app-header.txt" data-name=".." data-logo=".." data-sub=".."> ──
  // app-header.txt lines:  name | …    logo | https://…png    sub | …      (data-* attributes are the fallback if the txt is missing)
  window.SPGo.header = function () {
    var els = document.querySelectorAll('.sp-header[data-header]');
    if (!els.length) return Promise.resolve();
    return window.SPGo.config().then(function () {
      var cache = {};
      var get = function (u) { return cache[u] || (cache[u] = readTxt(u)); };
      return Promise.all(Array.prototype.map.call(els, function (el) {
        return get(el.getAttribute('data-header')).then(function (t) {
          var v = { name: el.getAttribute('data-name') || '', logo: el.getAttribute('data-logo') || '', sub: el.getAttribute('data-sub') || '', scale: 1 };
          t.split(/\r?\n/).forEach(function (l) {
            l = l.replace(/^﻿/, '').trim();
            if (!l || l.charAt(0) === '#') return;
            var i = l.indexOf('|'); if (i < 0) return;
            var k = l.slice(0, i).trim(), val = l.slice(i + 1).trim();
            if (k === 'name' || k === 'logo' || k === 'sub') v[k] = val;
            if (k === 'logo-scale') v.scale = parseFloat(val);
          });
          el.innerHTML = '';
          var okScale = v.scale > 0 && v.scale <= 1.5;
          if (okScale) el.style.setProperty('--hdr-logo-scale', String(v.scale)); else el.style.removeProperty('--hdr-logo-scale');
          el.classList.toggle('sp-header--scaled', okScale && v.scale < 1);
          el.classList.toggle('sp-header--nosub', !v.sub);
          var n = document.createElement('div'); n.className = 'sp-header-name'; n.textContent = v.name; el.appendChild(n);
          if (v.logo) { var im = document.createElement('img'); im.className = 'sp-header-logo'; im.alt = ''; im.src = clean(v.logo); el.appendChild(im); }
          var s = document.createElement('div'); s.className = 'sp-header-sub'; s.textContent = v.sub; el.appendChild(s);
          watchGlow(el);
        });
      }));
    });
  };
  // ── 10. Header glow guard (automatic) ──
  // The logo glow (drop-shadow in .sp-header-logo) is a fixed shared spec. This guard measures it on every screen and gives it room:
  //  • BELOW: the free space under the logo (section line + gap + header margin) must be >= the glow radius, else the header margin-bottom grows.
  //  • ABOVE: if a clipping ancestor would cut the top of the glow, the header's top padding grows (the logo shrinks, but never by more than 20%).
  //  • SIDES: only reported (console.warn) — the glow spec is never changed.
  function glowExtent(lg) {
    var f = getComputedStyle(lg).filter || '', re = /(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/g, m, r = 0;
    while ((m = re.exec(f))) r = Math.max(r, Math.abs(+m[1]) + Math.abs(+m[2]) + (+m[3]));
    return r;
  }
  // Layout position in the page (offset chain): NOT affected by the screen's slide/fade animation, unlike getBoundingClientRect
  function pbox(e) {
    var t = 0, l = 0, n = e;
    while (n) { t += n.offsetTop || 0; l += n.offsetLeft || 0; n = n.offsetParent; }
    return { top: t, left: l, right: l + e.offsetWidth, bottom: t + e.offsetHeight, height: e.offsetHeight };
  }
  function fitGlow(el) {
    var lg = el.querySelector('.sp-header-logo');
    if (!lg || !lg.complete || !el.offsetParent) return;
    el.style.removeProperty('--hdr-pad-top'); el.style.marginBottom = '';
    var R = glowExtent(lg); if (!R) return;
    var cs = getComputedStyle(el), baseMb = parseFloat(cs.marginBottom) || 0, basePad = parseFloat(cs.paddingTop) || 0;
    var lr = pbox(lg), hr = pbox(el);
    var nx = el.nextElementSibling, nxPad = (nx && nx.classList.contains('sp-blocks')) ? (parseFloat(getComputedStyle(nx).paddingTop) || 0) : 0;   // the empty standard space of the first block is room for the glow too
    var below = (hr.bottom - lr.bottom) + baseMb + nxPad;
    if (below < R) el.style.marginBottom = (baseMb + Math.ceil(R - below)) + 'px';
    var dTop = 0, dSide = 0;
    for (var a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) {
      var c = getComputedStyle(a);
      if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
      var ar = (a === document.body) ? { top: 0, left: 0, right: document.documentElement.clientWidth } : pbox(a);
      if (c.overflowY !== 'visible') dTop = Math.max(dTop, ar.top - (lr.top - R));
      if (c.overflowX !== 'visible') dSide = Math.max(dSide, ar.left - (lr.left - R), (lr.right + R) - ar.right);
    }
    if (dTop > 0) {
      var allow = Math.floor(lr.height * 0.2), add = Math.min(Math.ceil(dTop), allow);
      el.style.setProperty('--hdr-pad-top', (basePad + add) + 'px');
      if (dTop > allow) console.warn('[SPGo] logo glow still cut at the top by ' + Math.ceil(dTop - allow) + 'px (logo already reduced by 20%)');
    }
    if (dSide > 0) console.warn('[SPGo] logo glow is cut at the side by ' + Math.ceil(dSide) + 'px');
  }
  function watchGlow(el) {
    var key = '', run = function (force) {
      var k = el.clientWidth + 'x' + window.innerHeight + 'x' + (el.offsetParent ? 1 : 0);
      if (!force && k === key) return; key = k; fitGlow(el);
    };
    var im = el.querySelector('.sp-header-logo');
    if (im) { im.addEventListener('load', function () { run(true); }); if (im.complete) run(true); }
    if (window.ResizeObserver) new ResizeObserver(function () { run(false); }).observe(el);
    if (!window.__spgoGlowMO && window.MutationObserver) {      // a screen becoming active (class change) = re-measure every visible header
      window.__spgoGlowMO = true; var tm = 0;
      new MutationObserver(function () { clearTimeout(tm); tm = setTimeout(window.SPGo.fitHeaderGlow, 60); }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] });
    }
    window.addEventListener('resize', function () { run(false); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { run(true); });
  }
  window.SPGo.fitHeaderGlow = function () { Array.prototype.forEach.call(document.querySelectorAll('.sp-header'), fitGlow); };
  // ── 11. Back-button floor (system for EVERY app) ──
  // Launched INSIDE SPGo (from the launcher Go5, or with ?from= / ?resume=)  -> the back button may leave the app (back to SPGo / the app that opened it).
  // Launched on its own (installed app, bookmark, typed address)           -> the app's own home is the LAST back destination: back never leaves it.
  // In both cases back never returns to a splash / login / verify screen once you are in the app.
  // Use in an app, right after its goTo / popstate code:   SPGo.homeGuard({ home: 'screen-xxx-home' })
  // and the app's own popstate handler must start with:    if (e.state && e.state.spgoGuard) return;
  window.SPGo.launchedInside = function () {
    if (/[?&](from|resume)=/.test(location.search)) return true;
    if (document.referrer) {
      try { var u = new URL(document.referrer); if (u.origin === location.origin && /^\/Go5\/(index\.html)?$/.test(u.pathname)) return true; } catch (e) {}
    }
    return false;
  };
  // This listener is registered when spgo-extras.js loads, i.e. BEFORE the app's own popstate handler, so it sees the screen that was showing before the back press.
  var guardCfg = null;
  window.addEventListener('popstate', function (e) {
    if (!guardCfg) return;
    var sc = e.state && e.state.spgoScreen, active = (document.querySelector('.screen.active') || {}).id;
    var bounce = sc && sc !== guardCfg.home && /-(splash|login|verify)$/.test(sc);      // never go back to splash / login
    if (guardCfg.inside && (bounce || (sc && sc === active))) {                        // inside SPGo: skip entries that change nothing, keep going back (to SPGo)
      e.stopImmediatePropagation(); history.back(); return;
    }
    if (bounce) {                                                                      // on its own: land on home instead
      e.stopImmediatePropagation();
      try { history.replaceState({ spgoScreen: guardCfg.home }, '', guardCfg.cur()); } catch (x) {}
      if (typeof window.goTo === 'function') window.goTo(guardCfg.home, true);
    }
  }, true);
  window.SPGo.homeGuard = function (opts) {
    var cur = function () { return location.pathname + location.search + location.hash; };
    var base = { spgoScreen: opts.home, spgoBase: 1 };
    var inside = window.SPGo.launchedInside();
    guardCfg = { home: opts.home, inside: inside, cur: cur };
    if (inside) return false;
    try {
      history.replaceState({ spgoGuard: 1 }, '', cur());
      history.pushState(base, '', cur());
    } catch (e) { return false; }
    window.addEventListener('popstate', function (e) {
      if (e.state && e.state.spgoGuard) { try { history.pushState(base, '', cur()); } catch (x) {} }
    });
    return true;
  };
  // ── 12. Hour buttons (shared design) ──
  // SPGo.hourList()   -> Promise of the 12 hours: [branch, time, extra, animal emoji, Han Viet, English]
  //                      from Go5.SHARED/hours.txt  (branch | time | animal emoji | extra line — the last column is optional)
  //                      and Han Viet / English from Go5.SHARED/hanviet.txt  (term | Han Viet | English).
  // SPGo.hourButton(row) -> the button element (class sp-btn sp-hour, see spgo-core.css). Apps only colour it.
  var HOURS_BUILTIN = [
    ['子', '23:00 (-1) - 01:00', '🌌 midnight', '🐭', 'Tí'], ['丑', '01:00 - 03:00', '', '🐂', 'Sửu'], ['寅', '03:00 - 05:00', '', '🐅', 'Dần'],
    ['卯', '05:00 - 07:00', '🌅 sunrise', '🐇', 'Mão'], ['辰', '07:00 - 09:00', '', '🐉', 'Thìn'], ['巳', '09:00 - 11:00', '', '🐍', 'Tị'],
    ['午', '11:00 - 13:00', '☀️ noon', '🐴', 'Ngọ'], ['未', '13:00 - 15:00', '', '🐏', 'Mùi'], ['申', '15:00 - 17:00', '', '🐒', 'Thân'],
    ['酉', '17:00 - 19:00', '🌄 sunset', '🐓', 'Dậu'], ['戌', '19:00 - 21:00', '', '🐕', 'Tuất'], ['亥', '21:00 - 23:00', '', '🐖', 'Hợi']
  ];
  var hourBuiltinMap = {};
  HOURS_BUILTIN.forEach(function (r) { hourBuiltinMap[r[0]] = r; });
  window.SPGo.hourBuiltin = function () { return HOURS_BUILTIN.map(function (r) { return [r[0], r[1], r[2], r[3], r[4], '']; }); };
  function txtLines(txt) {
    return String(txt || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(function (l) { return l && l.charAt(0) !== '#'; })
      .map(function (l) { return l.split('|').map(function (x) { return x.trim(); }); });
  }
  window.SPGo.hourList = function () {
    var get = function (u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; }); };
    return Promise.all([get('/Go5.SHARED/hours.txt'), get('/Go5.SHARED/hanviet.txt')]).then(function (t) {
      var dict = {};
      txtLines(t[1]).forEach(function (p) { if (p[0]) dict[p[0]] = { hv: p[1] || '', en: p[2] || '' }; });
      var rows = txtLines(t[0]).filter(function (p) { return p[0] && p[1]; }).map(function (p) { return [p[0], p[1], p[3] || '', p[2] || '']; });   // file columns: branch | time | animal emoji | extra line  ->  row = [branch, time, extra, animal]
      if (!rows.length) rows = HOURS_BUILTIN.map(function (r) { return [r[0], r[1], r[2], r[3]]; });
      return rows.map(function (r) {
        var b = hourBuiltinMap[r[0]] || [], g = dict[r[0]] || {};
        return [r[0], r[1], r[2], r[3] || b[3] || '', g.hv || b[4] || '', g.en || ''];
      });
    });
  };
  window.SPGo.hourButton = function (row) {
    var mk = function (tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
    var b = mk('button', 'sp-btn sp-hour'); b.type = 'button'; b.setAttribute('data-branch', row[0]);
    var top = mk('div', 'sp-hour-top');
    if (row[3]) top.appendChild(mk('span', 'sp-hour-animal', row[3]));
    top.appendChild(mk('div', 'sp-hour-han', row[0]));
    b.appendChild(top);
    var gl = mk('div', 'sp-hour-gloss');
    if (row[4]) gl.appendChild(mk('span', 'hv', row[4]));
    if (row[4] && row[5]) gl.appendChild(document.createTextNode(' · '));
    if (row[5]) gl.appendChild(mk('span', 'en', row[5]));
    b.appendChild(gl);
    b.appendChild(mk('div', 'sp-hour-time', row[1] || ''));
    var ex = mk('div', 'sp-hour-extra'), m = /^(\p{Extended_Pictographic}️?)\s*(.*)$/u.exec(row[2] || '');
    if (m) {
      ex.appendChild(mk('span', 'sp-hour-emo', m[1]));
      if (m[2]) { ex.appendChild(document.createTextNode(' ')); ex.appendChild(mk('span', 'sp-hour-emo-txt', m[2])); }
    } else ex.textContent = row[2] || '';
    b.appendChild(ex);
    return b;
  };
  function initAll() { initRail(); window.SPGo.header(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initAll); else initAll();

  // ── 13. External links (pictures, scripts) live in ONE txt:  Go5.SHARED/links.txt   (name | link) ──
  // Built-in addresses below are only the safety net when links.txt cannot be read. An EMPTY link in the txt = "no picture" (the emoji is shown instead).
  var LINKS_BUILTIN = {
    'calendar-icon': 'https://i.postimg.cc/zDsXP3LX/Monthly-calendar-search-192x192.png',
    'html2canvas': 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
    'font-clock': 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700&display=swap'
  };
  var linksP = null;
  window.SPGo.links = function () {            // Promise -> { name: link }   (builtin, overridden by links.txt)
    if (!linksP) linksP = fetch('/Go5.SHARED/links.txt', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; })
      .then(function (t) {
        var m = {}; Object.keys(LINKS_BUILTIN).forEach(function (k) { m[k] = LINKS_BUILTIN[k]; });
        txtLines(t).forEach(function (p) { if (p[0] && p.length > 1) m[p[0]] = p[1]; });
        return m;
      });
    return linksP;
  };
  window.SPGo.link = function (name, fallback) {   // Promise -> the link for this name
    return SPGo.links().then(function (m) { return (name in m) ? m[name] : (fallback || ''); });
  };
  // every element with data-link="name" gets its picture from links.txt (img -> src); no link -> the emoji/alt text stays
  window.SPGo.applyLinks = function (root) {
    var els = (root || document).querySelectorAll('[data-link]');
    if (!els.length) return;
    SPGo.links().then(function (m) {
      Array.prototype.forEach.call(els, function (el) {
        var u = m[el.getAttribute('data-link')];
        if (el.tagName === 'IMG') {
          if (u) { el.onerror = function () { el.replaceWith(document.createTextNode(el.getAttribute('data-alt-emoji') || '\uD83D\uDCC5')); }; el.src = u; }
          else el.replaceWith(document.createTextNode(el.getAttribute('data-alt-emoji') || '\uD83D\uDCC5'));
        } else if (u) el.style.backgroundImage = 'url("' + u + '")';
      });
    });
  };

  // ── 14. Digital clock (real time of the device, colon blinks): var c = SPGo.clock(); parent.appendChild(c); — looks: .sp-clock in spgo-core.css ──
  var clocks = [], clockTimer = null, clockFont = false;
  function two(n) { return (n < 10 ? '0' : '') + n; }
  function clockTick() {
    var n = new Date(), hh = two(n.getHours()), mm = two(n.getMinutes());
    clocks = clocks.filter(function (c) { return document.body.contains(c); });
    clocks.forEach(function (c) { c.firstChild.textContent = hh; c.lastChild.textContent = mm; c.setAttribute('aria-label', hh + ':' + mm); });
    if (!clocks.length && clockTimer) { clearInterval(clockTimer); clockTimer = null; }
  }
  window.SPGo.clock = function () {
    var c = document.createElement('div'); c.className = 'sp-clock'; c.setAttribute('role', 'timer');
    c.innerHTML = '<span></span><span class="sp-clock-colon">:</span><span></span>';
    clocks.push(c);
    if (!clockFont) { clockFont = true; SPGo.link('font-clock', LINKS_BUILTIN['font-clock']).then(function (u) { if (!u) return; var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = u; document.head.appendChild(l); }); }
    var n = new Date(); c.firstChild.textContent = two(n.getHours()); c.lastChild.textContent = two(n.getMinutes());
    if (!clockTimer) clockTimer = setInterval(clockTick, 1000);
    return c;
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
