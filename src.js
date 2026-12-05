/* Visit source capture for pages without a lead form (blog posts, guides).
   Same logic and storage keys as lp-form.js and the home page, so a visitor who lands here from
   Google, an ad or a link and then enquires on another page is still credited to that source. */
(function () {
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  var q = new URLSearchParams(location.search), t = [], paid = false;
  ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid", "gbraid", "wbraid", "fbclid"].forEach(function (k) {
    if (q.get(k)) { t.push(k.replace("utm_", "") + "=" + q.get(k).slice(0, 120)); if (/clid|braid|utm_source/.test(k)) paid = true; }
  });
  if (!t.length && document.referrer && document.referrer.indexOf(location.host) < 0) t.push("referrer=" + document.referrer.split("/")[2]);
  if (!t.length) return;
  var v = t.join(", ");
  if (!ss("tdCamp") || paid) ss("tdCamp", v);
  try {
    var o = JSON.parse(localStorage.getItem("tdCamp2") || "null");
    if (!o || paid || Date.now() - o.t > 2592e6) localStorage.setItem("tdCamp2", JSON.stringify({ v: v, t: Date.now() }));
  } catch (e) {}
})();
