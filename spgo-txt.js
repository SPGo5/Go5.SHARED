/* spgo-txt.js - SPGo SHARED MODULE: the .txt cache (kept 7 days on the device) and SPGo's one-request-per-txt reader (window.__spTxt). LOAD FIRST. */
/* TXT CACHE: every .txt file (Shared and per-app) is kept on the device after the first read and NOT asked for again (7 days at most).
   The round refresh button (bottom-left) forgets them all and reloads the page, so edited txt files are read fresh. */
(function () {
  if (!window.fetch || window.__spFetchCached) return; window.__spFetchCached = 1;
  var of = window.fetch.bind(window), P = 'spgo_txt:', TTL = 7 * 24 * 3600 * 1000;
  window.fetch = function (input, init) {
    var u = ''; try { u = new URL(typeof input === 'string' ? input : (input && input.url) || '', location.href).href; } catch (e) {}
    var get = !init || !init.method || String(init.method).toUpperCase() === 'GET';
    if (!u || !get || !/\.txt(\?|#|$)/i.test(u) || !(u.indexOf(location.origin) === 0 || u.indexOf('https://spgo5.github.io/') === 0)) return of(input, init);
    try {
      var c = JSON.parse(localStorage.getItem(P + u) || 'null');
      if (c && Date.now() - c.t < TTL) return Promise.resolve(new Response(c.ok ? c.b : '', { status: c.ok ? 200 : 404 }));
    } catch (e) {}
    return of(input, init).then(function (r) {
      if (r.ok || r.status === 404) { var cl = r.clone(); cl.text().then(function (t) { try { localStorage.setItem(P + u, JSON.stringify({ t: Date.now(), ok: r.ok, b: r.ok ? t : '' })); } catch (e) {} }).catch(function () {}); }
      return r;
    });
  };
  window.SPGo = window.SPGo || {};
  window.SPGo.refreshTxt = function () { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(P) === 0) localStorage.removeItem(k); }); } catch (e) {} location.reload(); };
})();
/* one request per txt file per page load (every part of the system asks through this): text, or null when it cannot be read */
window.__spTxt = window.__spTxt || (function () { var m = {}; return function (u) { return m[u] || (m[u] = fetch(u, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : null; }).catch(function () { return null; })); }; })();
