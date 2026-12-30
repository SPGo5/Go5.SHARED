
/* ==========================================================================================================
   DATE PILLARS (the Chinese date labels)  -  ONE rule for ALL apps.  Looks: .sp-pillars ... in spgo-core.css
   THE RULE   : with an hour  -> Hour, Day, Month, Year (left to right), no 12DO.
                without hour  -> Day, Month, Year, then 12DO (below, or in the same row when compact:true).
   USE        : box.appendChild(SPGo.pillars({ day:'甲子', month:'庚子', year:'丙午', hour:'戊辰' (optional), twelveDO:'建' (optional),
                                                compact:false, clock:false, capHan:false, gloss:function(text){ return element } }));
                gloss = the app's own function that returns the Chinese label (with its colours / Han Viet). Without it a plain label is made.
   GRIDS      : an app that lays the labels out in its own grid (e.g. Tenjiku) takes the order from SPGo.pillarKeys(hasHour)
                and the captions from SPGo.pillarCaption(key), so the order still comes from here.
   TO CHANGE THE ORDER : change PILLAR_ORDER below - every app follows.
   ========================================================================================================== */
(function () {
  window.SPGo = window.SPGo || {};
  var PILLAR_ORDER = { withHour: ['hour', 'day', 'month', 'year'], noHour: ['day', 'month', 'year'] };
  var CAP = { hour: 'Hour', day: 'Day', month: 'Month', year: 'Year' }, HAN = { hour: '時', day: '日', month: '月', year: '年' };
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  window.SPGo.pillarKeys = function (hasHour) { return (hasHour ? PILLAR_ORDER.withHour : PILLAR_ORDER.noHour).slice(); };
  window.SPGo.pillarCaption = function (key) { return CAP[key] || key; };
  window.SPGo.pillarHan = function (key) { return HAN[key] || ''; };
  window.SPGo.pillars = function (o) {
    o = o || {};
    var hasHour = !!o.hour, gl = o.gloss || function (t) { return el('div', 'han sp-han', t); };
    var root = el('div', 'sp-pillars'), row = el('div', 'sp-pillars-row');
    function cap(txt, han) { var c = el('div', 'sp-cap'); if (han) { c.appendChild(el('span', 'han', han)); c.appendChild(document.createTextNode(' ')); } c.appendChild(document.createTextNode(txt)); return c; }
    window.SPGo.pillarKeys(hasHour).forEach(function (k) {
      if (!o[k]) return;
      var b = el('div', 'sp-pillar'); b.appendChild(cap(CAP[k], o.capHan ? HAN[k] : '')); b.appendChild(gl(o[k])); row.appendChild(b);
    });
    root.appendChild(row);
    if (!hasHour && o.twelveDO) {
      var d = el('div', o.compact ? 'sp-pillar sp-pillar--12do' : 'sp-pillar sp-12do'), g = gl(o.twelveDO), h = g.querySelector ? g.querySelector('.han') : null;
      d.appendChild(cap('12DO', ''));
      if (h) { if (!h.style.color) { h.style.color = 'var(--color-message)'; h.classList.add('glow-crisp'); } h.style.fontFamily = 'var(--font-han-2)'; }   // 12DO is secondary: light blue unless a colour rule already painted it
      d.appendChild(g);
      if (o.compact) row.appendChild(d); else root.appendChild(d);
    }
    if (o.clock && window.SPGo.clock) root.appendChild(window.SPGo.clock());
    return root;
  };
})();
