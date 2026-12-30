
/* IMAGE CACHE: the profile picture, the app / sub-app logos and every other small picture are kept on the device (IndexedDB) after the first load,
   so the next page / next login shows them at once. Pictures over 800 KB are left alone (splash images).
   Works on any <img> whose address is http(s), including the ones other scripts (spgo-core.js: profile picture) set later.
   SELF-HEALING: the copy kept on the device is only for speed. On EVERY page load the picture is fetched again in the background (a cheap "has it changed?" request),
   and if what comes back differs from the kept copy, the picture on the screen AND the kept copy are replaced. Why: an image host (postimages) sometimes answers with its own
   "image not found or was removed" picture when it is busy; that picture used to be kept for 7 days and a reload could not remove it (it lives in IndexedDB, not in the
   browser cache), so ONE browser showed a broken logo while another showed the real one. Now a wrong copy lasts for one page view at most. */
(function () {
  if (!window.indexedDB || !window.fetch || !window.MutationObserver || !window.URL) return;
  var DB = null, MAX = 800 * 1024, urls = {};
  function open() {
    if (DB) return DB;
    DB = new Promise(function (ok) {
      try {
        var q = indexedDB.open('spgo_img', 1);
        q.onupgradeneeded = function () { q.result.createObjectStore('i', { keyPath: 'u' }); };
        q.onsuccess = function () { ok(q.result); }; q.onerror = function () { ok(null); };
      } catch (e) { ok(null); }
    });
    return DB;
  }
  function get(u) { return open().then(function (db) { return new Promise(function (ok) { if (!db) return ok(null); try { var r = db.transaction('i').objectStore('i').get(u); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; } catch (e) { ok(null); } }); }); }
  function put(rec) { return open().then(function (db) { if (!db) return; try { db.transaction('i', 'readwrite').objectStore('i').put(rec); } catch (e) {} }); }
  function store(u, old, img) {
    return fetch(u, { mode: 'cors', credentials: 'omit', cache: 'no-cache' }).then(function (r) { return r.ok ? r.blob() : null; }).then(function (b) {
      if (!(b && b.size > 0 && b.size <= MAX && /^image\//.test(b.type))) return;
      if (old && old.b && old.b.size === b.size && old.b.type === b.type) { put({ u: u, b: old.b, t: Date.now() }); return; }   // same picture: nothing to change
      put({ u: u, b: b, t: Date.now() });
      if (old && img && /^blob:/.test(img.getAttribute('src') || '')) {                                                         // a different picture than the kept copy: show the new one now
        var o = URL.createObjectURL(b); urls[u] = o; img.setAttribute('data-spc', o); img.src = o;
      }
    }).catch(function () {});
  }
  function handle(img) {
    var u = img.getAttribute('src') || '';
    if (!/^https?:\/\//i.test(u) || img.getAttribute('data-spc') === u) return;
    img.setAttribute('data-spc', u);
    get(u).then(function (rec) {
      if (rec && rec.b) {
        if ((img.getAttribute('src') || '') === u) {
          var o = urls[u] || (urls[u] = URL.createObjectURL(rec.b));
          img.setAttribute('data-spc', o); img.src = o;                         // shown at once from the device
        }
        store(u, rec, img);                                                       // and checked again in the background, every time
      } else store(u);                                                            // first time: keep a copy for next time
    });
  }
  function scan(root) { if (root.tagName === 'IMG') handle(root); else if (root.querySelectorAll) Array.prototype.forEach.call(root.querySelectorAll('img[src]'), handle); }
  new MutationObserver(function (ms) {
    ms.forEach(function (m) {
      if (m.type === 'attributes') { if (m.target.tagName === 'IMG') handle(m.target); }
      else Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1) scan(n); });
    });
  }).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['src'] });
  if (document.body) scan(document.body); else document.addEventListener('DOMContentLoaded', function () { scan(document.body); });
})();
