/* ==========================================================================================================
   spgo-small.js  -  SPGo SHARED MODULE   (repo Go5.SHARED; loaded by spgo-extras.js, never by an app)
   WHAT IT IS : two small helpers: the floating "more below" arrow and the digital clock.
   ORDER      : after kit   (the list and the order are in spgo-extras.js)
   TO CHANGE  : looks -> spgo-core.css.
   NOTE       : the names this module lends to other modules and borrows from them are listed right below. Nothing else is shared.
   ========================================================================================================== */
(function () {
  'use strict';
  window.SPGo = window.SPGo || {};
  var KIT = (window.SPGo.__k = window.SPGo.__k || {});     // the private bag where modules lend each other a few names
  // ── borrowed from other modules ──
  var LINKS_BUILTIN = KIT.LINKS_BUILTIN;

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
})();
