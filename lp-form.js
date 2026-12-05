/* Landing-page lead form + mobile call/WhatsApp bar for The District by Navilu guide pages.
   Posts to /api/lead (TeleCRM) with form "enquiry", the page path and the campaign source,
   then fires the same generate_lead / Lead events as the home page. */
(function () {
  var API = "/api/lead";
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } }
  // Remember where the visitor came from (utm tags incl. keyword, gclid/gbraid/wbraid, fbclid or referrer).
  // This tab: sessionStorage "tdCamp" (same key as the home page). Return visits within 30 days:
  // localStorage "tdCamp2", so an ad click that converts days later is still credited.
  function camp() {
    var c = ss("tdCamp"); if (c) return c;
    try { var o = JSON.parse(localStorage.getItem("tdCamp2") || "null"); if (o && Date.now() - o.t < 2592e6) return o.v + ", returning visit"; } catch (e) {}
    return "";
  }
  (function () {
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

  // Google Ads visitors: start any WhatsApp message with a tag so the team can tell these chats came from the ads.
  function fromGoogleAds() { var c = camp(); return /gclid=|gbraid=|wbraid=|source=google, medium=cpc/.test(c); }
  document.addEventListener("click", function (ev) {
    var a = ev.target.closest && ev.target.closest('a[href*="wa.me/"]');
    if (!a || !fromGoogleAds()) return;
    try {
      var u = new URL(a.href), t = u.searchParams.get("text") || "", tag = "Hi, I saw The District on Google. ";
      if (t.indexOf(tag) !== 0) { u.searchParams.set("text", tag + t.replace(/^Hi,?\s*/i, "")); a.href = u.toString(); }
    } catch (e) {}
  }, true);

  function phoneOk(p) {
    var d = (p || "").replace(/\D/g, "");
    if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
    if (d.length === 11 && d[0] === "0") d = d.slice(1);
    return (d.length === 10 && /^[6-9]/.test(d)) || (/^\+/.test((p || "").trim()) && d.length >= 8);
  }
  function leadEvent(name) {
    try { if (window.gtag) gtag("event", "generate_lead", { form_name: name }); } catch (e) {}
    try { if (window.gtag && window.TD_AW_LEAD) gtag("event", "conversion", { send_to: window.TD_AW_LEAD, value: 1.0, currency: "INR" }); } catch (e) {}
    try { if (window.fbq) fbq("track", "Lead", { content_name: name }); } catch (e) {}
  }

  document.querySelectorAll("form.lpform").forEach(function (f) {
    var err = f.querySelector(".lperr"), btn = f.querySelector("button[type=submit]");
    f.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = f.elements.name.value, phone = f.elements.phone.value, ok = f.elements.ok.checked, m = "";
      if (name.trim().length < 2) m = "Please enter your name.";
      else if (!phoneOk(phone)) m = "Please enter a valid 10-digit mobile number.";
      else if (!ok) m = "Please tick the box so we can contact you.";
      err.textContent = m;
      if (m) return;
      btn.disabled = true; btn.textContent = "Sending...";
      var data = {
        form: "enquiry", name: name, phone: phone, consent: true,
        website: f.elements.website.value,
        need: f.getAttribute("data-need") || "",
        page: location.pathname,
        campaign: camp()
      };
      fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._ok = r.ok; return j; }); })
        .then(function (j) {
          if (j._ok && j.ok) {
            leadEvent("lp:" + location.pathname.replace(/^\//, ""));
            f.innerHTML = '<p class="lpdone"><strong>Thank you, ' + name.trim().split(" ")[0].replace(/[<>&"]/g, "") +
              '.</strong> Our team will call you shortly from +91 99161 47779. Want it faster? <a href="https://wa.me/919916147779?text=' +
              encodeURIComponent("Hi, I just enquired on your website about The District by Navilu.") + '">Message us on WhatsApp</a>.</p>';
          } else {
            err.textContent = j.error && j.error.length > 6 ? j.error : "Something went wrong. Please call +91 99161 47779.";
            btn.disabled = false; btn.textContent = btn.getAttribute("data-label");
          }
        })
        .catch(function () {
          err.textContent = "No connection. Please try again or call +91 99161 47779.";
          btn.disabled = false; btn.textContent = btn.getAttribute("data-label");
        });
    });
  });

  // Count taps on the call and WhatsApp buttons as contact events.
  document.querySelectorAll("[data-contact]").forEach(function (a) {
    a.addEventListener("click", function () {
      var k = a.getAttribute("data-contact");
      try { if (window.gtag) gtag("event", k === "call" ? "click_to_call" : "click_whatsapp", { page: location.pathname }); } catch (e) {}
      try { if (window.fbq) fbq("track", "Contact", { content_name: k }); } catch (e) {}
    });
  });
})();
