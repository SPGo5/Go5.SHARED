/* ==========================================================================================================
   spgo-splash.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : SPGo.splash(): the random splash picture, the dimmed copy behind inner screens, no navy band above the keyboard.
   ORDER      : after kit   (the list and the order are in spgo-extras.js)
   TO CHANGE  : pictures -> splashes.txt / Fuki-Splashes.txt; behaviour -> this file.
   ADMIN      : ONLY for the e-mail in ADMIN_EMAIL below (read from the saved sign-in): a small note on the splash shows the link of the picture on screen, its size and the links that failed to load (tap = copy). Nobody else sees or gets it.
   USED BY    : every app that calls SPGo.splash.   IF DELETED: no splash pictures.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  var PAN_THRESHOLD = KIT.PAN_THRESHOLD;
  var PAN_SPEED = KIT.PAN_SPEED;
  // ── lent to other modules ──
  KIT.clean = clean;

  // ── ADMIN NOTE (only for ADMIN_EMAIL) ──
  var ADMIN_EMAIL = 'superportalgo@gmail.com';
  var adminBox = null, adminBroken = [];
  function isAdmin() { try { var s = JSON.parse(localStorage.getItem('go_saved_user') || 'null'); return !!(s && String(s.email || '').toLowerCase() === ADMIN_EMAIL); } catch (e) { return false; } }
  function adminCopy(t) { try { navigator.clipboard.writeText(t); } catch (e) { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); } catch (e2) {} a.remove(); } }
  function adminShow(screen, cur, info) {                                 // info = the picture on screen {raw,w,h,n,total}; adminBroken = links that failed
    if (!isAdmin()) { if (adminBox) adminBox.style.display = 'none'; return; }
    if (!adminBox) {
      if (!document.getElementById('sp-splash-admin-css')) { var st = document.createElement('style'); st.id = 'sp-splash-admin-css'; st.textContent = '.sp-splash-admin{position:absolute;left:8px;right:8px;bottom:calc(var(--space-edge,16px) + 44px + env(safe-area-inset-bottom,0px));z-index:7;max-height:30%;overflow:auto;padding:6px 8px;border-radius:8px;background:rgba(0,0,0,.65);color:#fff;font-size:11px;line-height:1.3;word-break:break-all;text-align:left;cursor:pointer}.sp-splash-admin b{color:#ffd24d}.sp-splash-admin .bad{color:#ff8a80}'; document.head.appendChild(st); }
      adminBox = document.createElement('div'); adminBox.className = 'sp-splash-admin sp-noshot'; adminBox.setAttribute('data-nocap', '1');
      adminBox.addEventListener('click', function (e) { e.stopPropagation(); var t = adminBox.getAttribute('data-copy') || ''; adminCopy(t); adminBox.firstChild.textContent = 'Copied. '; });
      screen.appendChild(adminBox);
    }
    adminBox.style.display = '';
    var small = info && info.w && info.h && (info.w < 300 || info.h < 300);
    var h = '<span>ADMIN </span><b>' + (info ? info.n + '/' + info.total + ' · ' + info.w + '×' + info.h + (small ? ' · SMALL: maybe a "removed" picture' : '') : '') + '</b><br>' + (info ? info.raw.replace(/</g, '&lt;') : '') + '<br>tap = copy this link';
    if (adminBroken.length) h += '<br><span class="bad">Failed to load (' + adminBroken.length + '):</span><br>' + adminBroken.map(function (u) { return u.replace(/</g, '&lt;'); }).join('<br>');
    adminBox.innerHTML = h; adminBox.setAttribute('data-copy', info ? info.raw + (adminBroken.length ? '\n\nFAILED:\n' + adminBroken.join('\n') : '') : adminBroken.join('\n'));
  }

  // ── 3. Splash pool ──
  // SPGo.splash({ list: 'splashes.txt', fallback: ['https://…'], key: 'gyo_last_splash', splash: 'element-id' })
  //   - list: txt file next to the page, one direct image link per line (# = comment)
  //   - splash: id of the splash background element (class "sp-splash-bg"); it pans if the image is wider / taller than the screen
  //   - every element with class "sp-page-bg" (behind inner screens) gets the same image
  function clean(u) { return String(u).trim().replace(/[^\x21-\x7E]/g, function (c) { return encodeURIComponent(c); }); }

  window.SPGo = window.SPGo || {};
  // BACKGROUND RULE (one rule for every app that has a splash): every screen EXCEPT splash / login / verify / loading shows the splash picture, dimmed, behind its content.
  // The layers are added here automatically, so no screen can be forgotten.
  function pageBgs() {
    if (!document.querySelector('.screen[id$="-splash"]')) return;
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (sc) {
      if (/-(splash|login|verify|loading)$/.test(sc.id) || sc.querySelector(':scope > .sp-page-bg')) return;
      var a = document.createElement('div'); a.className = 'sp-page-bg'; var b = document.createElement('div'); b.className = 'sp-page-bg-dim';
      sc.insertBefore(b, sc.firstChild); sc.insertBefore(a, sc.firstChild); sc.classList.add('sp-has-bg');
      var cur = document.querySelector('.sp-page-bg[style*="background-image"]'); if (cur) a.style.backgroundImage = cur.style.backgroundImage;
    });
  }
  window.SPGo.pageBgs = pageBgs;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pageBgs); else pageBgs();
  window.SPGo.splash = function (opt) {
    pageBgs();
    // List of pictures (txt) → one picture at a time: BLOOM (like a star forming from a speck of dust, slow, dim → bright) → PAN once (or HOLD) → DIM OUT → next picture.
    // A small player at the bottom right: ⏮ (once = replay this picture from the start, twice quickly = the previous picture), ⏯ pause / play, ⏭ next.
    var list = [], order = [], pos = -1, cur = null, token = 0, paused = false, anims = [], lastVw = 0, resizeT = null, ctl = null, credits = {}, creditEl = null;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var BLOOM_MS = 6000, DIM_MS = 2600, HOLD_MS = 9000, TURN = -160;   // TURN: degrees the dust swirls while it blooms (negative = anticlockwise)
    var bg = function () { return document.getElementById(opt.splash); };

    function loadList() {
      var urls = [].concat(opt.list);                                      // one link, or several: the first file that has pictures wins (e.g. a shared list, then the app's own)
      var tryUrl = function (i) {
        if (i >= urls.length) return Promise.resolve('');
        return fetch(urls[i], { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).catch(function () { return ''; })
          .then(function (t) { return /^[^#\s]/m.test(t) ? t : tryUrl(i + 1); });
      };
      return tryUrl(0)
        .then(function (txt) {
          // one picture per line:  image link | credit text (optional; shown centre-bottom while that picture is on)
          var l = txt.split(/\r?\n/).map(function (x) { return x.trim(); }).filter(function (x) { return x && x.charAt(0) !== '#'; }).map(function (x) {
            var k = x.indexOf('|'); if (k < 0) return x;
            var link = x.slice(0, k).trim(), info = x.slice(k + 1).trim(); if (info) credits[link] = info; return link;
          }).filter(Boolean);
          return l.length ? l : (opt.fallback || []).slice();
        });
    }
    function shuffle(arr, avoid) {                                       // random order, never the same picture twice in a row
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
      if (a.length > 1 && a[0] === avoid) { var k = 1 + Math.floor(Math.random() * (a.length - 1)); var tt = a[0]; a[0] = a[k]; a[k] = tt; }
      return a;
    }
    function loadImg(raw) {
      return new Promise(function (res) {
        var u = clean(raw), img = new Image();
        var done = function () { res({ raw: raw, u: u, w: img.naturalWidth, h: img.naturalHeight }); };
        img.onload = function () { if (img.decode) img.decode().then(done, done); else done(); };      // fully downloaded AND decoded before the picture is shown, so it never appears half-sharpened
        img.onerror = function () { if (adminBroken.indexOf(raw) < 0) adminBroken.push(raw); res(null); };
        img.src = u;
      });
    }
    // pictures that fail to load are skipped (the order list keeps growing with fresh shuffles, so the show never stops)
    function pictureAt(i, dir, tries) {
      tries = tries || 0;
      if (tries > list.length + 1) return Promise.resolve(null);
      while (i >= order.length) order = order.concat(shuffle(list, order.length ? order[order.length - 1] : ''));
      if (i < 0) return Promise.resolve(null);
      return loadImg(order[i]).then(function (img) { return img || pictureAt(i + dir, dir, tries + 1); }).then(function (img) { if (img) img.at = img.at; return img; });
    }
    function cancelAnims() { anims.forEach(function (a) { try { a.cancel(); } catch (e) {} }); anims = []; }
    function track(an) { anims.push(an); if (paused) try { an.pause(); } catch (e) {} return an; }
    // runs one animation; resolves true when it ended by itself, false when stopped (new token). A watchdog guarantees it can never hang.
    function phase(el, frames, ms, t, easing) {
      return new Promise(function (res) {
        if (!el.animate) { setTimeout(function () { res(t === token); }, Math.min(ms, 1500)); return; }
        var an = track(el.animate(frames, { duration: ms, easing: easing || 'linear', fill: 'both' }));
        anims = anims.filter(function (a) { if (a === an) return true; try { a.cancel(); } catch (e) {} return false; });   // only the newest animation stays: an old one left on would keep a filter / mask on the full-screen picture and make the pan jolt
        var done = false;
        function fin(v) { if (!done) { done = true; res(v); } }
        an.finished.then(function () { fin(t === token); }, function () { fin(false); });
        var started = Date.now();
        (function dog() { if (done) return; if (t !== token) return fin(false); if (!paused && Date.now() - started > ms + 4000 && an.playState === 'running') return fin(t === token); setTimeout(dog, 1000); })();
      });
    }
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
    function panInfo() {
      var vw = window.innerWidth, vh = window.innerHeight;
      var scale = Math.max(vw / cur.w, vh / cur.h), rw = cur.w * scale, rh = cur.h * scale;
      var cropX = (rw - vw) / rw, cropY = (rh - vh) / rh;
      lastVw = vw;
      if (cropX > PAN_THRESHOLD && cropX >= cropY) return { from: '0% 50%', to: '100% 50%', dist: rw - vw };
      if (cropY > PAN_THRESHOLD)                   return { from: '50% 0%', to: '50% 100%', dist: rh - vh };
      return null;
    }
    // show picture number "pos" of the order list and run its life; at the end go to pos+1
    function show(i, skipBloom) {
      var t = ++token;
      var hb = bg();
      if (hb && !skipBloom) { hb.style.transition = 'none'; hb.style.opacity = '0'; }       // hidden BEFORE the old animation is removed: no flash of the old picture between two pictures
      cancelAnims();
      if (hb) { hb.style.maskImage = hb.style.webkitMaskImage = ''; }
      pictureAt(i, i >= pos ? 1 : -1).then(function (img) {
        if (t !== token) return;
        var el = bg(); if (!el) return;
        if (!img) { el.classList.add('sp-ready'); adminShow(el.parentNode, null, null); return; }
        pos = i; setImage(img); updateCtl(); showCredit(img.raw); adminShow(el.parentNode, img, { raw: img.raw, w: img.w, h: img.h, n: (list.indexOf(img.raw) + 1), total: list.length });
        try { if (order[i + 1] === undefined && list.length) order = order.concat(shuffle(list, order[i] || '')); var nx = new Image(); nx.src = clean(order[i + 1]); } catch (e) {}      // the next picture downloads while this one plays
        el.classList.remove('sp-pan');
        var pan = panInfo();
        el.style.backgroundPosition = pan ? pan.from : '50% 50%';
        el.classList.add('sp-ready');
        if (reduce) { el.style.opacity = ''; return; }
        el.style.opacity = '0';                                          // hidden until the bloom starts (no flash)
        var nextP = null;
        whenVisible(t).then(function (ok) {
          if (!ok) return;
          // 1. BLOOM: a speck at the centre that swirls open slowly, from very dim to full brightness
          // The picture is NEVER rotated or scaled (that showed its straight edges). It is revealed through a soft round mask that grows from the centre
          // (the mask's own edge is feathered, so no hard line ever shows) while it brightens from dim to full.
          if (!skipBloom) { el.style.maskImage = el.style.webkitMaskImage = 'radial-gradient(circle closest-side, #000 50%, rgba(0,0,0,0) 100%)'; el.style.maskRepeat = el.style.webkitMaskRepeat = 'no-repeat'; el.style.maskPosition = el.style.webkitMaskPosition = '50% 50%'; el.style.maskSize = el.style.webkitMaskSize = '0% 0%'; }
          var bloom = skipBloom ? Promise.resolve(true) : phase(el, [
            { opacity: 0, filter: 'brightness(0.3)', maskSize: '0% 0%', webkitMaskSize: '0% 0%' },
            { opacity: 0.6, filter: 'brightness(0.55)', maskSize: '110% 110%', webkitMaskSize: '110% 110%', offset: 0.55 },
            { opacity: 1, filter: 'brightness(1)', maskSize: '270% 270%', webkitMaskSize: '270% 270%' }
          ], BLOOM_MS, t, 'cubic-bezier(.3,.1,.2,1)');
          return bloom.then(function (go) {
            if (!go) return false;
            cancelAnims(); el.style.maskImage = el.style.webkitMaskImage = ''; el.style.maskSize = el.style.webkitMaskSize = '';   // fully shown: back to the plain picture
            el.style.opacity = '1';
            pictureAt(pos + 1, 1).then(function (n) { nextP = n; });      // warm up the next picture
            // 2. PAN once, or HOLD
            if (pan) {
              var ms = Math.max(8, Math.min(90, pan.dist / PAN_SPEED)) * 1000;
              return phase(el, [{ opacity: 1, backgroundPosition: pan.from }, { opacity: 1, backgroundPosition: pan.to }], ms, t, 'linear');
            }
            return phase(el, [{ opacity: 1 }, { opacity: 1 }], HOLD_MS, t, 'linear');
          }).then(function (go2) {
            if (!go2) return false;
            // 3. DIM OUT completely
            return phase(el, [{ opacity: 1, filter: 'brightness(1)', backgroundPosition: pan ? pan.to : '50% 50%' }, { opacity: 0, filter: 'brightness(0.25)', backgroundPosition: pan ? pan.to : '50% 50%' }], DIM_MS, t, 'ease-in');
          });
        }).then(function (go3) { if (go3 && t === token) show(pos + 1, false); });
      });
    }

    function showCredit(raw) {                                             // credit line, centre-bottom; empty when the txt line has no info
      if (!creditEl) { var sc = bg() && bg().parentNode; if (!sc) return; creditEl = document.createElement('div'); creditEl.className = 'sp-splash-credit sp-hint'; sc.appendChild(creditEl); }
      creditEl.textContent = credits[raw] || ''; creditEl.style.display = credits[raw] ? '' : 'none';
    }
    // ── the player ──
    var lastPrevTap = 0;
    function updateCtl() {
      if (!ctl) return;
      ctl.querySelector('[data-act="pp"]').innerHTML = paused ? IC_PLAY : IC_PAUSE;
      ctl.querySelector('[data-act="pp"]').setAttribute('aria-label', paused ? 'Play' : 'Pause');
    }
    function act(a) {
      if (a === 'info') { window.SPGo.infoKey('splash.info'); return; }
      if (a === 'pp') { paused = !paused; anims.forEach(function (x) { try { paused ? x.pause() : x.play(); } catch (e) {} }); updateCtl(); return; }
      var wasPaused = paused; paused = false;
      if (a === 'next') show(pos + 1, false);
      else if (a === 'prev') {
        var now = Date.now();
        if (now - lastPrevTap < 650 && pos > 0) { lastPrevTap = 0; show(pos - 1, false); }          // twice = the previous picture
        else { lastPrevTap = now; show(pos, false); }                                                 // once = this picture again from the start
      }
      updateCtl();
    }
    // plain white signs (no circle, no background)
    var IC_INFO = '\u2139\uFE0F';
    var IC_PREV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14"/><path d="M19 5 9 12l10 7z"/></svg>', IC_NEXT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14"/><path d="M5 5l10 7-10 7z"/></svg>',
        IC_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14"/><path d="M16 5v14"/></svg>', IC_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5l13 7.5-13 7.5z"/></svg>';
    function buildCtl() {
      var screen = bg() && bg().parentNode; if (!screen || ctl) return;
      ctl = document.createElement('div'); ctl.className = 'sp-splash-ctl';
      ctl.innerHTML = '<div class="sp-splash-btns"><button type="button" class="sp-splash-btn" data-act="prev" aria-label="Replay or previous splash">' + IC_PREV + '</button><button type="button" class="sp-splash-btn" data-act="pp" aria-label="Pause">' + IC_PAUSE + '</button><button type="button" class="sp-splash-btn" data-act="next" aria-label="Next splash">' + IC_NEXT + '</button></div>';
      ctl.addEventListener('click', function (e) { e.stopPropagation(); var b = e.target.closest && e.target.closest('[data-act]'); if (b) act(b.getAttribute('data-act')); });
      screen.appendChild(ctl);
      var ib = document.createElement('button'); ib.type = 'button'; ib.className = 'sp-splash-btn sp-splash-btn--info sp-splash-info'; ib.setAttribute('aria-label', 'About this splash screen'); ib.textContent = IC_INFO;
      ib.addEventListener('click', function (e) { e.stopPropagation(); act('info'); }); screen.appendChild(ib);
    }
    // keep the phone awake while the splash is on show (Screen Wake Lock; where the browser has none, nothing happens)
    var wake = null, wakeBusy = false;
    function wakeSync() {
      var el = bg(), on = !!(el && el.getClientRects().length && document.visibilityState === 'visible');
      if (on && !wake && !wakeBusy && navigator.wakeLock && navigator.wakeLock.request) {
        wakeBusy = true;
        navigator.wakeLock.request('screen').then(function (l) { wakeBusy = false; wake = l; window.__spWake = true; l.addEventListener('release', function () { if (wake === l) { wake = null; window.__spWake = false; } }); }, function () { wakeBusy = false; });
      } else if (!on && wake) { try { wake.release(); } catch (e) {} wake = null; window.__spWake = false; }
    }
    setInterval(wakeSync, 2000); document.addEventListener('visibilitychange', wakeSync); wakeSync();
    window.addEventListener('resize', function () {                      // rotated / resized (ignore phone address-bar height changes)
      clearTimeout(resizeT);
      resizeT = setTimeout(function () { if (cur && Math.abs(window.innerWidth - lastVw) > 40) show(pos, true); }, 300);
    });
    loadList().then(function (l) {
      list = l; if (!list.length) { var solid = bg(); if (solid) solid.classList.add('sp-ready'); return; }   // no picture: solid colour background (#00004a)
      var last = ''; try { last = localStorage.getItem(opt.key) || ''; } catch (e) {}
      order = shuffle(list, last); buildCtl(); show(0, false);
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

})();
