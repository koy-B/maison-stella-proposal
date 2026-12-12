/* Maison Stella — page interactions */
(function () {
  "use strict";
  var WA_NUMBER = "22871595136";
  var i18n = window.MS_I18N;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  var hasGsap = !!(gsap && ScrollTrigger);
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  /* ---------- Story scroll-scrub ---------- */
  var story = document.querySelector("[data-story]");
  if (story && window.MSScrub) window.MSScrub.init(story);
  else if (story) story.classList.add("is-static");

  /* ---------- Header: transparent → solid, dark over dark sections ---------- */
  var header = document.querySelector("[data-header]");
  var hero = document.querySelector(".hero");
  var darkSections = Array.prototype.slice.call(document.querySelectorAll(".story, .experiences, .contact, .site-footer"));
  var mobileBar = document.querySelector("[data-mobile-bar]");
  var contact = document.querySelector("#contact");
  var storyEl = document.querySelector("#story");
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY, hh = header.offsetHeight;
      var heroBottom = hero.getBoundingClientRect().bottom;
      var solid = heroBottom <= hh + 1;
      header.classList.toggle("is-solid", solid);
      var probe = hh / 2, dark = false;
      for (var i = 0; i < darkSections.length; i++) {
        var r = darkSections[i].getBoundingClientRect();
        if (r.top <= probe && r.bottom >= probe) { dark = true; break; }
      }
      header.classList.toggle("is-dark", solid && dark);
      if (mobileBar) {
        var c = contact.getBoundingClientRect();
        var inContact = c.top < window.innerHeight * 0.6 && c.bottom > 0;
        // The pinned tour has its own controls at the bottom of the screen: keep the bar out of its way.
        var s = storyEl ? storyEl.getBoundingClientRect() : null;
        var inStory = s && s.top < window.innerHeight * 0.75 && s.bottom > window.innerHeight * 0.25;
        mobileBar.classList.toggle("is-visible", y > window.innerHeight * 0.6 && !inContact && !inStory);
      }
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var nav = document.getElementById("main-nav");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", i18n.t(open ? "menu.close" : "menu.open"));
    header.classList.toggle("menu-open", open);
  }
  menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("is-open")); });
  nav.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("is-open")) { setMenu(false); menuBtn.focus(); } });

  /* ---------- Motion (GSAP) ---------- */
  if (hasGsap) {
    var mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 900px)" }, function (c) {
      if (!c.conditions.motion) return;

      // One orchestrated page-load moment.
      gsap.from("[data-hero-item]", { autoAlpha: 0, y: 28, duration: 1.1, ease: "power3.out", stagger: 0.12, delay: 0.15 });
      gsap.from(".hero-media img", { scale: 1.12, duration: 2.2, ease: "power2.out" });

      // Hero exit, scrubbed.
      gsap.to(".hero-media", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
      gsap.to(".hero-content", { y: -80, autoAlpha: 0.15, ease: "none", scrollTrigger: { trigger: ".hero", start: "20% top", end: "bottom top", scrub: 1 } });

      // Intro headline: words brighten with scroll.
      var title = document.querySelector("[data-split]");
      if (title) {
        var splitWords = function () {
          title.innerHTML = title.textContent.trim().split(/\s+/).map(function (w) { return '<span class="w">' + w + "</span>"; }).join(" ");
        };
        splitWords();
        i18n.onChange(function () { splitWords(); ScrollTrigger.refresh(); buildWords(); });
        var wordsTween;
        var buildWords = function () {
          if (wordsTween) { wordsTween.scrollTrigger && wordsTween.scrollTrigger.kill(); wordsTween.kill(); }
          wordsTween = gsap.fromTo(title.querySelectorAll(".w"), { opacity: 0.18 }, { opacity: 1, stagger: 0.08, ease: "none",
            scrollTrigger: { trigger: title, start: "top 85%", end: "bottom 45%", scrub: 1 } });
        };
        buildWords();
      }

      // Gentle image parallax inside fixed frames (transform only).
      gsap.utils.toArray("[data-parallax] img").forEach(function (img) {
        gsap.fromTo(img, { yPercent: -10 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: img.parentElement, start: "top bottom", end: "bottom top", scrub: 1 } });
      });

      // Gallery: a quiet staggered rise as the magazine grid enters (transform/opacity only).
      gsap.utils.toArray(".mag-item").forEach(function (el, i) {
        gsap.from(el, { y: 36, autoAlpha: 0, duration: 0.9, ease: "power3.out", delay: (i % 3) * 0.08,
          scrollTrigger: { trigger: el, start: "top 92%", once: true } });
      });
    });
    window.addEventListener("load", function () { ScrollTrigger.refresh(); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }

  /* ---------- Helpers ---------- */
  function today() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); }
  function nightsBetween(a, b) { return Math.round((new Date(b) - new Date(a)) / 86400000); }
  function fmtDate(v) {
    if (!v) return "";
    try { return new Date(v + "T12:00:00").toLocaleDateString(i18n.lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" }); } catch (e) { return v; }
  }
  function roomLabel(v) {
    var map = { deluxe: "rooms.deluxe.name", balcon: "rooms.balcony.name", standard: "rooms.standard.name", any: "form.roomAny" };
    return i18n.text(map[v] || "form.roomAny");
  }
  function waUrl(text) { return "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text); }
  function buildMessage(d) {
    var t = i18n.t, lines = [t("wa.hello")];
    if (d.room) lines.push(t("wa.room") + " : " + roomLabel(d.room));
    if (d.arrival) lines.push(t("wa.dates") + " : " + fmtDate(d.arrival) + " " + t("wa.to") + " " + fmtDate(d.departure));
    if (d.guests) lines.push(t("wa.guests") + " : " + d.guests);
    if (d.name) lines.push(t("wa.name") + " : " + d.name);
    var contactBits = [d.email, d.phone].filter(Boolean).join(" / ");
    if (contactBits) lines.push(t("wa.contact") + " : " + contactBits);
    if (d.message) lines.push(t("wa.msg") + " : " + d.message);
    return lines.join("\n");
  }
  function setError(input, msg) {
    var err = document.getElementById(input.id + "-err");
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    if (msg) input.setAttribute("aria-describedby", input.id + "-err"); else input.removeAttribute("aria-describedby");
    if (err) err.textContent = msg || "";
  }
  function validateDates(inEl, outEl, errs) {
    if (!inEl.value) errs.push([inEl, i18n.t("err.in")]);
    else if (inEl.value < today()) errs.push([inEl, i18n.t("err.past")]);
    if (!outEl.value || (inEl.value && outEl.value <= inEl.value)) errs.push([outEl, i18n.t("err.out")]);
  }
  function linkDates(inEl, outEl) {
    inEl.min = today(); outEl.min = today();
    inEl.addEventListener("change", function () {
      if (!inEl.value) return;
      var next = new Date(inEl.value + "T12:00:00"); next.setDate(next.getDate() + 1);
      var n = next.toISOString().slice(0, 10);
      outEl.min = n;
      if (!outEl.value || outEl.value <= inEl.value) outEl.value = n;
    });
  }
  function updateWaLinks() {
    document.querySelectorAll('[data-wa-link]').forEach(function (a) { a.href = waUrl(i18n.t("wa.default")); });
  }
  updateWaLinks();
  i18n.onChange(updateWaLinks);

  /* ---------- Contact form ---------- */
  var form = document.querySelector("[data-contact-form]");
  var status = form.querySelector("[data-form-status]");
  var f = { name: form.querySelector("#cf-name"), email: form.querySelector("#cf-email"), phone: form.querySelector("#cf-phone"),
    arrival: form.querySelector("#cf-in"), departure: form.querySelector("#cf-out"), guests: form.querySelector("#cf-guests"),
    room: form.querySelector("#cf-room"), message: form.querySelector("#cf-msg") };
  linkDates(f.arrival, f.departure);
  Object.keys(f).forEach(function (k) { f[k].addEventListener("input", function () { if (f[k].getAttribute("aria-invalid") === "true") setError(f[k], ""); }); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    [f.name, f.email, f.phone, f.arrival, f.departure].forEach(function (el) { setError(el, ""); });
    var errs = [];
    if (!f.name.value.trim()) errs.push([f.name, i18n.t("err.name")]);
    var email = f.email.value.trim(), phone = f.phone.value.trim();
    if (!email && !phone) errs.push([f.email, i18n.t("err.contact")]);
    else if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errs.push([f.email, i18n.t("err.email")]);
    validateDates(f.arrival, f.departure, errs);
    if (errs.length) {
      errs.forEach(function (p) { setError(p[0], p[1]); });
      errs[0][0].focus();
      status.innerHTML = "";
      return;
    }
    var data = { name: f.name.value.trim(), email: email, phone: phone, arrival: f.arrival.value, departure: f.departure.value,
      guests: f.guests.value, room: f.room.value, message: f.message.value.trim() };
    var text = buildMessage(data);
    var mail = "mailto:contact@maisonstella.tg?subject=" + encodeURIComponent(i18n.t("mail.subject") + " — " + data.name) + "&body=" + encodeURIComponent(text);
    status.innerHTML = '<p></p><div class="form-actions"><a class="btn btn--primary" target="_blank" rel="noopener"></a><a class="btn btn--outline"></a></div>';
    status.querySelector("p").textContent = i18n.t("ok.ready");
    var links = status.querySelectorAll("a");
    links[0].href = waUrl(text); links[0].textContent = i18n.t("ok.wa");
    links[1].href = mail; links[1].textContent = i18n.t("ok.mail");
    links[0].focus();
  });

  /* ---------- Booking dialog ---------- */
  var dialog = document.getElementById("booking-dialog");
  var bform = dialog.querySelector("[data-booking-form]");
  var bd = { room: bform.querySelector("#bd-room"), arrival: bform.querySelector("#bd-in"), departure: bform.querySelector("#bd-out"), guests: bform.querySelector("#bd-guests") };
  var summary = bform.querySelector("[data-bd-summary]");
  var opener = null;
  linkDates(bd.arrival, bd.departure);
  function updateSummary() {
    if (bd.arrival.value && bd.departure.value && bd.departure.value > bd.arrival.value) {
      var n = nightsBetween(bd.arrival.value, bd.departure.value);
      summary.textContent = i18n.t("summary").replace("{n}", n).replace("{nights}", i18n.t(n > 1 ? "nights.many" : "nights.one")).replace("{g}", bd.guests.value).replace("{room}", roomLabel(bd.room.value));
    } else summary.textContent = "";
  }
  ["change", "input"].forEach(function (ev) { bform.addEventListener(ev, updateSummary); });
  document.querySelectorAll("[data-open-booking]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      opener = btn;
      bd.room.value = btn.getAttribute("data-open-booking") || "any";
      updateSummary();
      if (typeof dialog.showModal === "function") dialog.showModal(); else document.getElementById("contact").scrollIntoView();
    });
  });
  dialog.addEventListener("close", function () { if (opener) opener.focus(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  bform.addEventListener("submit", function (e) {
    var submitter = e.submitter;
    if (submitter && submitter.value === "cancel") return;
    e.preventDefault();
    setError(bd.arrival, ""); setError(bd.departure, "");
    var errs = [];
    validateDates(bd.arrival, bd.departure, errs);
    if (errs.length) { errs.forEach(function (p) { setError(p[0], p[1]); }); errs[0][0].focus(); return; }
    var text = buildMessage({ room: bd.room.value, arrival: bd.arrival.value, departure: bd.departure.value, guests: bd.guests.value });
    window.open(waUrl(text), "_blank", "noopener");
    dialog.close();
  });
  i18n.onChange(updateSummary);

  /* ---------- Lightbox (rooms + gallery) ---------- */
  var ROOM_SETS = {
    deluxe: [
      ["chambre-deluxe.webp", 1400, 935, "Grande chambre claire au sol carrelé avec un grand lit en bois, un fauteuil beige et deux fenêtres.", "Large bright room with tiled floor, a big wooden bed, a beige armchair and two windows."],
      ["chambre-deluxe-lit.webp", 1400, 935, "Lit double en bois aux draps blancs et coussins gris, avec table de chevet en bois.", "Wooden double bed with white sheets and grey cushions, with a wooden bedside table."]
    ],
    balcon: [
      ["chambre-balcon.webp", 1200, 801, "Chambre avec lit en bois aux draps blancs, fauteuil rouge et tenture murale en tissu wax coloré.", "Room with a wooden bed and white sheets, a red armchair and a colourful wax-print wall hanging."],
      ["balcon-fauteuils.webp", 1200, 675, "Balcon couvert avec deux fauteuils rouges au coucher du soleil, garde-corps en verre et palmiers au loin.", "Covered balcony with two red armchairs at sunset, a glass railing and palm trees in the distance."],
      ["couloir-balcon.webp", 960, 1280, "Porte en bois ouverte sur un couloir carrelé menant à un balcon avec fauteuil rouge, plante en pot et palmier.", "Wooden door opening onto a tiled corridor leading to a balcony with a red armchair, a potted plant and a palm tree."]
    ],
    standard: [
      ["chambre-standard-refuge.webp", 1200, 675, "Chambre « Le Refuge » avec lit blanc, télévision murale, armoire en bois sombre et fauteuil rouge.", "“Le Refuge” room with a white bed, wall-mounted TV, dark wooden wardrobe and red armchair."],
      ["refuge-armoire.webp", 1200, 675, "Chambre « Le Refuge » avec grande armoire en bois, télévision murale et porte vitrée, sol en béton ciré gris.", "“Le Refuge” room with a large wooden wardrobe, wall-mounted TV and frosted glass door, grey polished-concrete floor."],
      ["refuge-vue-porte.webp", 1200, 675, "Chambre « Le Refuge » vue depuis la porte en bois : lit, fauteuil rouge, petite table et porte vitrée.", "“Le Refuge” seen from the wooden door: bed, red armchair, small table and glass door."],
      ["refuge-salle-de-bain.webp", 1200, 675, "Salle de bain carrelée de blanc avec vasque à poser sur plan noir, grand miroir et petite fenêtre.", "White-tiled bathroom with a vessel basin on a black counter, a large mirror and a small window."],
      ["refuge-douche.webp", 1200, 675, "Douche à l’italienne carrelée en gris foncé avec serviette suspendue et petite fenêtre.", "Walk-in shower tiled in dark grey, with a hanging towel and a small window."]
    ]
  };
  var lbDialog = document.getElementById("lightbox");
  var lbImg = lbDialog.querySelector("[data-lb-img]");
  var lbCap = lbDialog.querySelector("[data-lb-cap]");
  var lbCount = lbDialog.querySelector("[data-lb-count]");
  var lbSet = [], lbIndex = 0, lbOpener = null;

  function gallerySet() {
    return Array.prototype.map.call(document.querySelectorAll('[data-lb="gallery"]'), function (btn) {
      var img = btn.querySelector("img"), cap = btn.querySelector(".mag-cap");
      return { src: img.getAttribute("src"), w: img.width || img.getAttribute("width"), h: img.getAttribute("height"), alt: img.alt, cap: cap ? cap.textContent : img.alt };
    });
  }
  function roomSet(key) {
    var en = i18n.lang === "en";
    return (ROOM_SETS[key] || []).map(function (r) { return { src: "assets/images/" + r[0], w: r[1], h: r[2], alt: en ? r[4] : r[3], cap: en ? r[4] : r[3] }; });
  }
  function lbShow(i) {
    if (!lbSet.length) return;
    lbIndex = (i + lbSet.length) % lbSet.length;
    var it = lbSet[lbIndex];
    lbImg.classList.remove("is-in");
    lbImg.setAttribute("width", it.w); lbImg.setAttribute("height", it.h);
    lbImg.src = it.src; lbImg.alt = it.alt;
    lbCap.textContent = it.cap;
    lbCount.textContent = i18n.t("lb.count").replace("{i}", lbIndex + 1).replace("{n}", lbSet.length);
    var multi = lbSet.length > 1;
    lbDialog.querySelector("[data-lb-prev]").hidden = !multi;
    lbDialog.querySelector("[data-lb-next]").hidden = !multi;
    var reveal = function () { requestAnimationFrame(function () { lbImg.classList.add("is-in"); }); };
    if (lbImg.complete) reveal(); else lbImg.onload = reveal;
  }
  function lbOpen(set, i, opener) {
    lbSet = set; lbOpener = opener;
    lbShow(i);
    if (typeof lbDialog.showModal === "function") lbDialog.showModal();
    document.documentElement.classList.add("lb-open");
  }
  document.querySelectorAll("[data-lb]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-lb");
      if (key === "gallery") lbOpen(gallerySet(), parseInt(btn.getAttribute("data-lb-index"), 10) || 0, btn);
      else lbOpen(roomSet(key), 0, btn);
    });
  });
  lbDialog.querySelector("[data-lb-prev]").addEventListener("click", function () { lbShow(lbIndex - 1); });
  lbDialog.querySelector("[data-lb-next]").addEventListener("click", function () { lbShow(lbIndex + 1); });
  lbDialog.querySelector("[data-lb-close]").addEventListener("click", function () { lbDialog.close(); });
  lbDialog.addEventListener("click", function (e) { if (e.target === lbDialog || e.target.classList.contains("lb-inner")) lbDialog.close(); });
  lbDialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { e.preventDefault(); lbShow(lbIndex + 1); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); lbShow(lbIndex - 1); }
  });
  lbDialog.addEventListener("close", function () { document.documentElement.classList.remove("lb-open"); if (lbOpener) lbOpener.focus(); });
  // Swipe on touch screens.
  var touchX = null;
  lbDialog.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lbDialog.addEventListener("touchend", function (e) {
    if (touchX == null) return;
    var dx = e.changedTouches[0].clientX - touchX; touchX = null;
    if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
})();
