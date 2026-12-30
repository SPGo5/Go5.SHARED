// ════════════════════════════════════════════════════════════════
// 14. RANDOMNESS — ONE place for every app that draws random numbers (GYO, Dice Roller, Fortune Wheel, …)
//   - the one-line picker + the 3-method pop-up + the ℹ️ info pop-ups     SPGo.random.mount(element)
//   - the drawing itself (ANU quantum via Apps Script with the monthly counting, random.org, browser crypto)
//        const r = await SPGo.random.draw(max, count, { onStatus: fn });   → { values:[1..max …], source:'quantum'|'random-org'|'crypto' }
//        (rejects with {cancelled:true} when the person cancels a problem pop-up)
//   - all wording from Go5.SHARED/randomness.txt   (the built-in copy below is only the fallback)
//   - the chosen method is NOT remembered: each time an app is opened it starts with the default (Quantum)
//   ANU counting (Apps Script, one count per person across ALL apps): no personal key = 3 draws / month; personal key(s) = 100 per key / month.
// ════════════════════════════════════════════════════════════════
(function () {
  var DEF = {
 "default-method": "quantum",
 "info.title": "Randomness generators",
 "quantum.link-text": "Get your own free ANU key ↗",
 "quantum.link-url": "https://ajisaidstsupport.substack.com/p/gyo-get-your-own-free-anu-api-key",
 "line-before": "Randomness Generator:",
 "line-hint": "Click on it to change.",
 "pick-title": "Choose your source of randomness",
 "method.quantum.icon": "⚛️",
 "method.quantum.name": "Quantum",
 "method.quantum.desc": "Quantum vacuum",
 "method.quantum.info": "Quantum: true randomness measured from the quantum fluctuations of the vacuum, by the Australian National University (ANU Quantum Random Number service, quantumnumbers.anu.edu.au).\nThis method is recommended by SPGo as it is the most random of the 3.\nYou are only allowed 3 draws per month, shared across all apps in SPGo. If you want more, follow the instructions here (button below): with your own free key you get 100 draws per month.",
 "method.random-org.icon": "📡",
 "method.random-org.name": "Atm.",
 "method.random-org.desc": "Atmospheric noise",
 "method.random-org.info": "Atmospheric: random numbers made from radio noise in the atmosphere, by the random.org service (www.random.org). No monthly limit here. If random.org cannot be reached, the app quietly uses Crypto instead and says so.",
 "method.crypto.icon": "🔐",
 "method.crypto.name": "Crypto",
 "method.crypto.desc": "Hardware entropy",
 "method.crypto.info": "Crypto: random numbers from your own device (the browser's secure random generator, fed by hardware entropy). Always available, works offline, no limit.",
 "label.quantum": "⚛️ Quantum",
 "label.random-org": "📡 Atm.",
 "label.crypto": "🔐 Crypto",
 "fate.quantum": "Quantum chance has decided",
 "fate.random-org": "The atmosphere has chosen",
 "fate.crypto": "Hardware entropy has decided",
 "source.quantum": "⚛ ANU Quantum RNG (Australian National University)",
 "source.random-org": "🌩 Atmospheric RNG via Random.org",
 "source.crypto": "🔒 Browser Web Crypto API",
 "status.quantum": "Querying quantum vacuum…",
 "status.random-org": "Contacting random.org…",
 "status.crypto": "Gathering entropy…",
 "status.fallback": "Atm. unreachable — using crypto",
 "intro.title": "⚛️ ANU Quantum draws",
 "intro.text": "ANU Quantum is the recommended method for generating true randomness.\nYou have only 3 draws using ANU per month in all apps / features using ANU draws, like GYO, Dice Roller, Fortune Wheeler, etc. (draws left this month: {left}). When they are used up, please switch to Atmospheric or Crypto.\nTo increase your limit to 100 draws per month, sign up for a free key from ANU and send it to me in a message so I can add it to the system.\nFollow the instructions to get your key here:",
 "intro.link-text": "Get your free ANU key ↗",
 "intro.link-url": "https://quantumnumbers.anu.edu.au/",
 "intro.check": "Understood. Do not show again",
 "warn.count": "⚠️ You have only {left} ANU draws left this month, and {n} dice need {n} draws. Choose fewer dice, or tap the emoji above to use another method.",
 "err.sharedlimit.title": "ANU draws used up",
 "err.sharedlimit.text": "You have used your 3 draws using ANU this month (shared by all apps / features using ANU draws, like GYO, Dice Roller, Fortune Wheeler, etc.). Use a different method, wait for next month, or submit your own API key (free).",
 "err.quota.title": "ANU draws used up",
 "err.quota.text": "Your ANU keys and the shared ANU draws are all used up for this month, in all apps. Please use a different method or wait for the next month.",
 "err.sharedempty.title": "Shared ANU key used up",
 "err.sharedempty.text": "The shared ANU key has no draws left this month. Please use a different method, or submit your own API key (free) to get your own monthly allowance.",
 "err.auth.title": "ANU access problem",
 "err.auth.text": "Your account could not be matched to a working ANU key (or you are not signed in). Please use a different method for now.",
 "err.server.title": "ANU server problem",
 "err.server.text": "The ANU server could not give a number right now. You may try again or switch to another source.",
 "err.timeout.title": "ANU server not responding",
 "err.timeout.text": "The ANU server took too long to answer. You may try again or switch to another source.",
 "err.network.title": "ANU unreachable",
 "err.network.text": "The ANU server could not be reached (no connection, or the request was blocked). You may try again or switch to another source.",
 "err.technical": "Technical detail:",
 "err.retry": "↺ Try Again",
 "err.use-random-org": "📡 Use Atm.",
 "err.use-crypto": "🔐 Use Crypto",
 "err.cancel": "Cancel"
};


  var TXT = null, loading = null, qStatus = null, introResolve = null, mounted = [], changeFns = [];
  var METHODS = ['quantum', 'random-org', 'crypto'], STORE = 'spgo_rng_method';
  window.SPGo = window.SPGo || {};
  function parse(txt) {
    var o = {};
    String(txt || '').split(/\r?\n/).forEach(function (l) {
      l = l.replace(/^﻿/, '').trim(); if (!l || l.charAt(0) === '#') return;
      var i = l.indexOf('|'); if (i < 0) return;
      var k = l.slice(0, i).trim(), v = l.slice(i + 1).trim().replace(/\\n/g, '\n'); if (k && v) o[k] = v;
    });
    return o;
  }
  function load() {
    if (!loading) loading = window.__spTxt('/Go5.SHARED/randomness.txt').then(function (t) { return t == null ? '' : t; })
      .then(function (t) { TXT = parse(t); rerender(); });
    return loading;
  }
  function T(k, vars) {
    var v = (TXT && TXT[k] !== undefined) ? TXT[k] : DEF[k]; if (v === undefined) v = '';
    if (vars) Object.keys(vars).forEach(function (n) { v = v.split('{' + n + '}').join(vars[n]); });
    return v;
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function paras(box, text, cls) { String(text).split('\n').forEach(function (p) { if (p) box.appendChild(el('div', cls || 'sp-pop-text sp-status', p)); }); }

  // ── chosen method (same in every app) ──
  // The choice is kept only while the page is open (in memory): every time an app is opened it starts again with the default (Quantum). The old saved value is removed.
  var chosen = ''; try { localStorage.removeItem(STORE); } catch (e) {}
  function method() {
    var m = chosen;
    if (METHODS.indexOf(m) < 0) m = T('default-method'); if (METHODS.indexOf(m) < 0) m = 'quantum';
    return m;
  }
  function setMethod(m) {
    if (METHODS.indexOf(m) < 0) return; chosen = m;
    rerender(); changeFns.forEach(function (f) { try { f(m); } catch (e) {} });
  }

  // ── pop-up frame ──
  function popup(build, opt) {
    var pop = el('div', 'sp-pop sp-rng-pop'), card = el('div', 'sp-pop-card light-box sp-oracle-card'); pop.appendChild(card);
    function close() { if (pop.parentNode) pop.parentNode.removeChild(pop); if (opt && opt.onClose) opt.onClose(); }
    if (!opt || opt.closable !== false) {
      var x = el('button', 'sp-pop-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.onclick = close; card.appendChild(x);
      pop.addEventListener('click', function (e) { if (e.target === pop) close(); });
    }
    build(card, close); document.body.appendChild(pop); pop.style.display = 'flex'; return close;
  }
  function btn(text, fn, cls) { var b = el('button', 'sp-btn ' + (cls || 'sp-rng-btn'), text); b.type = 'button'; b.onclick = fn; return b; }

  // ── info (ℹ️) pop-up of one method ──
  function showInfo(m) {
    if (window.SPGo.uiLoad) window.SPGo.uiLoad();
    window.SPGo.info({ title: T('method.' + m + '.icon') + ' ' + T('method.' + m + '.name'), text: T('method.' + m + '.info') });
  }
  // ── the 3-method pick pop-up (ℹ️ sits exactly on the bottom-right corner of each method button) ──
  function showPicker() {
    popup(function (card, close) {
      card.appendChild(el('div', 'sp-hint', T('pick-title')));
      var row = el('div', 'sp-choice-row sp-rng-opts');
      METHODS.forEach(function (m) {
        var wrap = el('div', 'sp-rng-opt'), b = el('button', 'sp-btn sp-choice sp-choice--tile sp-rng-tile' + (method() === m ? ' is-on' : '')); b.type = 'button';
        b.appendChild(el('span', 'sp-rng-icon', T('method.' + m + '.icon'))); b.appendChild(el('span', '', T('method.' + m + '.name'))); b.appendChild(el('span', 'sp-rng-desc', T('method.' + m + '.desc')));
        b.onclick = function () { setMethod(m); close(); };
        var i = el('button', 'sp-rng-info', 'ℹ️'); i.type = 'button'; i.setAttribute('aria-label', 'About ' + T('method.' + m + '.name')); i.onclick = function (e) { e.stopPropagation(); showInfo(m); };
        wrap.appendChild(b); wrap.appendChild(i); row.appendChild(wrap);
      });
      card.appendChild(row);
    });
  }
  // ── ONE ROW under the question:  [⚛️] [📡] [🔐] [ℹ️]   The chosen one glows in the current colour, the other two are dimmed. ℹ️ explains the three. ──
  function showInfoAll() {
    if (window.SPGo.uiLoad) window.SPGo.uiLoad();
    var parts = METHODS.map(function (m) { return T('method.' + m + '.icon') + ' ' + T('method.' + m + '.info'); });
    window.SPGo.info({ title: T('info.title'), text: parts.join('\n'), links: [{ text: T('quantum.link-text'), url: T('quantum.link-url') }] });
  }
  function render(box) {
    box.textContent = ''; box.classList.add('sp-rng-line');
    var row = el('div', 'sp-rng-row');
    METHODS.forEach(function (m) {
      var on = method() === m, b = el('button', 'sp-rng-pick' + (on ? ' is-on' : ''), T('method.' + m + '.icon')); b.type = 'button';
      b.setAttribute('aria-label', T('method.' + m + '.name') + ' - ' + T('method.' + m + '.desc')); b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.onclick = function () { setMethod(m); }; row.appendChild(b);
    });
    var i = el('button', 'sp-rng-pick sp-rng-help', 'ℹ️'); i.type = 'button'; i.setAttribute('aria-label', 'About the three generators'); i.onclick = showInfoAll; row.appendChild(i);
    box.appendChild(row);
  }
  function rerender() { mounted.forEach(render); }
  function mount(box) { if (!box) return; if (mounted.indexOf(box) < 0) mounted.push(box); render(box); load(); }

  // ── helpers ──
  function email() { try { var s = JSON.parse(localStorage.getItem('go_saved_user') || 'null'); return (s && s.email) ? String(s.email) : ''; } catch (e) { return ''; } }
  function gas(params, ms) {
    return new Promise(function (resolve, reject) {
      var cb = 'rngCB_' + Date.now() + '_' + Math.floor(Math.random() * 9999), s = document.createElement('script');
      var t = setTimeout(function () { clean(); reject('Timeout'); }, ms || 15000);
      function clean() { clearTimeout(t); try { delete window[cb]; } catch (e) { window[cb] = undefined; } if (s.parentNode) s.parentNode.removeChild(s); }
      window[cb] = function (d) { clean(); resolve(d); }; s.onerror = function () { clean(); reject('Script load failed'); };
      document.head.appendChild(s); s.src = (typeof GAS_URL !== 'undefined' ? GAS_URL : window.GAS_URL) + '?' + params + '&callback=' + cb;
    });
  }
  function qerr(kind, msg) { var e = new Error(msg || kind); e.kind = kind; return e; }
  function cryptoN(max, count) {                                           // unbiased (rejection sampling on 32 bits)
    var out = [], lim = Math.floor(4294967296 / max) * max, a = new Uint32Array(1);
    while (out.length < count) { crypto.getRandomValues(a); if (a[0] < lim) out.push((a[0] % max) + 1); }
    return out;
  }
  function atmN(max, count) {
    return fetch('https://www.random.org/integers/?num=' + count + '&min=1&max=' + max + '&col=1&base=10&format=plain&rnd=new', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('unavailable');
      return r.text();
    }).then(function (t) {
      var v = t.trim().split(/\s+/).map(function (x) { return parseInt(x, 10); });
      if (v.length !== count || v.some(function (n) { return isNaN(n) || n < 1 || n > max; })) throw new Error('bad response');
      return v;
    });
  }
  // ── ANU quantum through the Apps Script (it holds the keys and counts the draws per person across ALL apps) ──
  function quantumN(max, count) {
    var em = email(); if (!em) return Promise.reject(qerr('auth', 'no saved email'));
    var map = { not_registered: 'auth', auth: 'auth', shared_limit: 'sharedlimit', shared_empty: 'sharedempty', quota: 'quota', server: 'server', network: 'network' };
    var vals = [], calls = 0, maxCalls = count * 8;
    function one() {
      if (vals.length >= count) return Promise.resolve(vals);
      if (++calls > maxCalls) return Promise.reject(qerr('server', 'too many retries'));
      return gas('action=qrng&email=' + encodeURIComponent(em) + '&max=' + max + '&count=' + (count - vals.length), 25000).then(function (d) {
        if (d && d.ok === true && Array.isArray(d.numbers) && d.numbers.length === count - vals.length) { vals = vals.concat(d.numbers); if (qStatus && typeof d.drawsLeft === 'number') { qStatus.drawsLeft = d.drawsLeft; qStatus.sharedLeft = d.sharedLeft; } return vals; }   // backend that honours max / count
        if (d && d.ok === true && typeof d.number === 'number') {                // backend that gives ONE number 1..100: keep it only if it can be used without bias
          if (max > 100) throw qerr('server', 'range too big for this backend');
          var lim = Math.floor(100 / max) * max;
          if (d.number >= 1 && d.number <= lim) vals.push(((d.number - 1) % max) + 1);
          if (qStatus && typeof d.sharedLeft === 'number') { qStatus.sharedLeft = d.sharedLeft; if (typeof qStatus.drawsLeft === 'number') qStatus.drawsLeft = Math.max(0, qStatus.drawsLeft - 1); }
          return one();
        }
        throw qerr((d && map[d.code]) || 'server', 'GAS code ' + (d && (d.code || d.error)) + (d && d.detail ? ' / ' + d.detail : ''));
      }, function (e) { throw qerr(String(e) === 'Timeout' ? 'timeout' : 'network', 'GAS: ' + e); });
    }
    return one();
  }
  // ── notice before an ANU draw for people without their own key ──
  function introKey() { return 'spgo_anu_intro_hidden_' + (email() || 'guest'); }
  function introHidden() { try { return localStorage.getItem(introKey()) === '1'; } catch (e) { return false; } }
  function statusOf() {                                                    // ANU status of this person (cached for the page): { registered, hasOwnKey, sharedLeft, drawsLeft }
    var em = email(); if (!em) return Promise.resolve(null);
    if (qStatus && qStatus.__email === em) return Promise.resolve(qStatus);
    return gas('action=qrngStatus&email=' + encodeURIComponent(em), 15000).then(function (s) { if (s && s.registered) { s.__email = em; qStatus = s; return s; } return null; }, function () { return null; });
  }
  function checkCount(n) {                                                 // '' = fine, or the warning text when n draws are more than the ANU draws left
    if (method() !== 'quantum') return Promise.resolve('');
    return Promise.all([load(), statusOf()]).then(function (r) {
      var s = r[1], l = s && (typeof s.drawsLeft === 'number' ? s.drawsLeft : s.sharedLeft);
      return (typeof l === 'number' && n > l) ? T('warn.count', { left: l, n: n }) : '';
    });
  }
  function preflight() {
    if (introHidden()) return Promise.resolve();
    var em = email(); if (!em) return Promise.resolve();
    return statusOf().then(function (s) {
      if (!s || s.hasOwnKey !== false || !(s.sharedLeft > 0)) return;
      return new Promise(function (resolve) {
        var chk;
        popup(function (card, close) {
          card.appendChild(el('div', 'sp-pop-title sp-status', T('intro.title')));
          var t = T('intro.text', { left: s.sharedLeft }).split('\n');
          t.forEach(function (p) { if (p) card.appendChild(el('div', 'sp-pop-text sp-status', p)); });
          var a = el('a', 'sp-btn sp-rng-btn sp-rng-link', T('intro.link-text')); a.href = T('intro.link-url'); a.target = '_blank'; a.rel = 'noopener noreferrer'; card.appendChild(a);
          var lab = el('label', 'sp-rng-check'); chk = el('input'); chk.type = 'checkbox'; lab.appendChild(chk); lab.appendChild(el('span', 'sp-hint', T('intro.check'))); card.appendChild(lab);
        }, { onClose: function () { if (chk && chk.checked) { try { localStorage.setItem(introKey(), '1'); } catch (e) {} } resolve(); } });
      });
    });
  }
  // ── a problem with the chosen method: the person decides ──
  function problem(kind, detail) {
    var retryable = (kind === 'server' || kind === 'timeout' || kind === 'network');
    return new Promise(function (resolve) {
      var done = false;
      function fin(v, close) { if (done) return; done = true; if (close) close(); resolve(v); }
      popup(function (card, close) {
        card.appendChild(el('div', 'sp-rng-warn', '⚠️'));
        card.appendChild(el('div', 'sp-pop-title sp-status', T('err.' + kind + '.title') || T('err.network.title')));
        card.appendChild(el('div', 'sp-pop-text sp-status', T('err.' + kind + '.text') || T('err.network.text')));
        if (detail) card.appendChild(el('div', 'sp-hint', T('err.technical') + ' ' + detail));
        var row = el('div', 'sp-pop-choices');
        if (retryable) row.appendChild(btn(T('err.retry'), function () { fin('retry', close); }));
        row.appendChild(btn(T('err.use-random-org'), function () { fin('random-org', close); }));
        row.appendChild(btn(T('err.use-crypto'), function () { fin('crypto', close); }));
        row.appendChild(btn(T('err.cancel'), function () { fin('cancel', close); }));
        card.appendChild(row);
      }, { closable: false });
    });
  }
  function status(o, k) { if (o && o.onStatus) try { o.onStatus(T('status.' + k)); } catch (e) {} }

  // ── THE draw: SPGo.random.draw(max, count, {onStatus}) ──
  function draw(max, count, o) {
    count = count || 1;
    return load().then(function () {
      var m = method();
      function attempt() {
        var p;
        if (m === 'crypto') { status(o, 'crypto'); p = new Promise(function (r) { setTimeout(r, 200); }).then(function () { return { values: cryptoN(max, count), source: 'crypto' }; }); }
        else if (m === 'random-org') {
          status(o, 'random-org');
          p = atmN(max, count).then(function (v) { return { values: v, source: 'random-org' }; }, function () { status(o, 'fallback'); return { values: cryptoN(max, count), source: 'crypto' }; });
        } else { status(o, 'quantum'); p = preflight().then(function () { return quantumN(max, count); }).then(function (v) { return { values: v, source: 'quantum' }; }); }
        return p.catch(function (e) {
          return problem(e && e.kind, e && e.message).then(function (c) {
            if (c === 'cancel') { var ce = new Error('cancelled'); ce.cancelled = true; throw ce; }
            if (c !== 'retry') { m = c; setMethod(c); }
            return attempt();
          });
        });
      }
      return attempt();
    });
  }
  window.SPGo.random = {
    mount: mount, draw: draw, checkCount: checkCount, method: method, setMethod: setMethod, load: load, text: T,
    onChange: function (f) { changeFns.push(f); },
    label: function (src) { return T('label.' + src) || src; },
    icon: function (src) { return T('method.' + src + '.icon') || ''; },
    fate: function (src) { return T('fate.' + src); },
    source: function (src) { return T('source.' + src) || src; }
  };
})();
