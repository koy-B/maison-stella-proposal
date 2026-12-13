/* Maison Stella — room visits: fullscreen frame-sequence viewer driven by scroll, drag, keys or play.
   Real iPhone footage filmed in each room (bathrooms deliberately left out), extracted to WebP:
   assets/visits/<room>/d/f-NNN.webp (720×1280, desktop) and /m/ (540×960, phones).
   Frames load only when a visit is opened (a handful are prefetched as its card approaches). */
(function () {
  "use strict";
  var i18n = window.MS_I18N;
  var dialog = document.getElementById("visit");
  if (!dialog) return;

  var ROOMS = {
    confort:    { n: 91,  price: "41 000",  eur: 63,  chapters: [[0, "Entrée &amp; rangements", "Entrance &amp; wardrobe"], [0.27, "La chambre", "The bedroom"], [0.71, "Le coin fauteuil", "The armchair corner"]] },
    superieure: { n: 97,  price: "61 000",  eur: 93,  chapters: [[0, "La chambre", "The bedroom"], [0.6, "La terrasse", "The terrace"]] },
    deluxe:     { n: 79,  price: "75 000",  eur: 114, chapters: [[0, "La chambre", "The bedroom"], [0.74, "Le coin salon", "The sitting corner"]] },
    suite:      { n: 134, price: "130 000", eur: 198, chapters: [[0, "Le séjour", "The living room"], [0.36, "La chambre", "The bedroom"], [0.53, "La terrasse", "The terrace"]] }
  };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function pad3(i) { return ("00" + i).slice(-3); }
  function variant() { return window.innerWidth < 900 ? "m" : "d"; }
  function src(room, v, i) { return "assets/visits/" + room + "/" + v + "/f-" + pad3(i + 1) + ".webp"; }

  /* ---------- Frame cache + loader ---------- */
  var cache = {};
  function set(room, v) {
    var k = room + "/" + v;
    if (!cache[k]) {
      var n = ROOMS[room].n;
      cache[k] = { room: room, v: v, n: n, imgs: new Array(n), ok: new Array(n), done: 0, queued: {}, queue: [], active: 0, onload: null };
    }
    return cache[k];
  }
  function pump(s) {
    while (s.active < 6 && s.queue.length) {
      (function (i) {
        s.active++;
        var img = new Image();
        img.decoding = "async";
        img.onload = function () { s.ok[i] = true; s.done++; s.active--; if (s.onload) s.onload(i); pump(s); };
        img.onerror = function () { s.done++; s.active--; pump(s); };
        img.src = src(s.room, s.v, i);
        s.imgs[i] = img;
      })(s.queue.shift());
    }
  }
  function request(s, list) {
    list.forEach(function (i) { if (!s.queued[i]) { s.queued[i] = true; s.queue.push(i); } });
    pump(s);
  }
  function coarseToFine(n) {
    var out = [], seen = {};
    [16, 8, 4, 2, 1].forEach(function (step) { for (var i = 0; i < n; i += step) if (!seen[i]) { seen[i] = 1; out.push(i); } });
    if (!seen[n - 1]) out.push(n - 1);
    return out;
  }
  function peek(room) { var s = set(room, variant()); var l = []; for (var i = 0; i < s.n; i += 16) l.push(i); request(s, l); }

  // Prefetch a few keyframes when a room card approaches the viewport.
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { peek(e.target.getAttribute("data-room")); io.unobserve(e.target); } });
    }, { rootMargin: "300px 0px" });
    document.querySelectorAll(".rcard[data-room]").forEach(function (el) { io.observe(el); });
  }

  /* ---------- Viewer ---------- */
  var canvas = dialog.querySelector("[data-visit-canvas]"), ctx = canvas.getContext("2d", { alpha: false });
  var bg = dialog.querySelector("[data-visit-bg]"), bctx = bg.getContext("2d", { alpha: false });
  var box = dialog.querySelector("[data-visit-frame]");
  var stage = dialog.querySelector("[data-visit-stage]");
  var nameEl = dialog.querySelector("[data-visit-name]");
  var priceEl = dialog.querySelector("[data-visit-price]");
  var eurEl = dialog.querySelector("[data-visit-eur]");
  var chapEl = dialog.querySelector("[data-visit-chapter]");
  var chipsEl = dialog.querySelector("[data-visit-chips]");
  var range = dialog.querySelector("[data-visit-range]");
  var bar = dialog.querySelector("[data-visit-bar]");
  var loaderEl = dialog.querySelector("[data-visit-loader]");
  var playBtn = dialog.querySelector("[data-visit-play]");
  var bookBtn = dialog.querySelector("[data-visit-book]");
  var st = { room: null, s: null, target: 0, cur: 0, drawn: -1, raf: 0, playing: false, lastT: 0, chapter: -1, opener: null, dpr: 1 };

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = box.clientWidth, h = box.clientHeight;
    if (!w || !h) return;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    bg.width = 72; bg.height = 128;
    ctx.imageSmoothingQuality = "high";
    st.drawn = -1; draw();
  }
  function nearest(s, i) {
    if (s.ok[i]) return i;
    for (var d = 1; d < s.n; d++) { if (i - d >= 0 && s.ok[i - d]) return i - d; if (i + d < s.n && s.ok[i + d]) return i + d; }
    return -1;
  }
  function cover(c, x, img) {
    var sc = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight), dw = img.naturalWidth * sc, dh = img.naturalHeight * sc;
    x.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
  }
  function draw() {
    var s = st.s; if (!s || !canvas.width) return;
    var idx = nearest(s, Math.round(st.cur * (s.n - 1)));
    if (idx < 0 || idx === st.drawn) return;
    cover(canvas, ctx, s.imgs[idx]); cover(bg, bctx, s.imgs[idx]);
    st.drawn = idx;
  }
  function chapterAt(p) { var c = ROOMS[st.room].chapters, a = 0; for (var i = 0; i < c.length; i++) if (p >= c[i][0] - 0.005) a = i; return a; }
  function setChapter(a) {
    if (a === st.chapter) return; st.chapter = a;
    var c = ROOMS[st.room].chapters[a];
    chapEl.innerHTML = i18n.lang === "en" ? c[2] : c[1];
    chapEl.classList.remove("is-in"); void chapEl.offsetWidth; chapEl.classList.add("is-in");
    chipsEl.querySelectorAll("button").forEach(function (b, i) { b.classList.toggle("is-active", i === a); b.setAttribute("aria-current", i === a ? "step" : "false"); });
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function loop(t) {
    st.raf = 0;
    if (!dialog.open) return;
    if (st.playing) {
      var dt = st.lastT ? Math.min(0.05, (t - st.lastT) / 1000) : 0; st.lastT = t;
      st.target = clamp(st.target + dt / (st.s.n / 7));
      if (st.target >= 1) stop();
    }
    var d = st.target - st.cur;
    st.cur = reduce || Math.abs(d) < 0.0005 ? st.target : st.cur + d * 0.16;
    draw();
    bar.style.transform = "scaleX(" + st.cur.toFixed(4) + ")";
    if (document.activeElement !== range) range.value = Math.round(st.cur * 1000);
    range.setAttribute("aria-valuetext", Math.round(st.cur * 100) + " %");
    setChapter(chapterAt(st.cur));
    if (st.playing || st.cur !== st.target) st.raf = requestAnimationFrame(loop);
  }
  function kick() { if (!st.raf) st.raf = requestAnimationFrame(loop); }
  function go(p) { st.target = clamp(p); kick(); }
  function setPlayUI() {
    playBtn.classList.toggle("is-playing", st.playing);
    playBtn.setAttribute("aria-pressed", String(st.playing));
    playBtn.querySelector("[data-visit-play-label]").textContent = i18n.t(st.playing ? "story.pause" : "story.play");
  }
  function play() { if (st.target >= 0.999) { st.target = 0; st.cur = 0; } st.playing = true; st.lastT = 0; setPlayUI(); kick(); }
  function stop() { if (!st.playing) return; st.playing = false; setPlayUI(); }

  function buildChips() {
    chipsEl.innerHTML = "";
    ROOMS[st.room].chapters.forEach(function (c, i) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "visit-chip"; b.innerHTML = i18n.lang === "en" ? c[2] : c[1];
      b.addEventListener("click", function () { stop(); go(i === 0 ? 0 : c[0] + 0.01); });
      chipsEl.appendChild(b);
    });
    st.chapter = -1;
  }
  function fillText() {
    var r = ROOMS[st.room];
    nameEl.innerHTML = i18n.text("rooms." + st.room + ".name");
    priceEl.textContent = r.price.replace(" ", "\u202f");
    eurEl.textContent = i18n.t("visit.eur").replace("{e}", r.eur);
    dialog.setAttribute("aria-label", i18n.t("visit.label").replace("{room}", i18n.text("rooms." + st.room + ".name")));
    buildChips(); setChapter(chapterAt(st.cur)); setPlayUI();
  }

  function open(room, opener) {
    if (!ROOMS[room]) return;
    st.room = room; st.opener = opener || null; st.target = 0; st.cur = 0; st.drawn = -1; st.playing = false;
    var s = st.s = set(room, variant());
    fillText();
    bookBtn.setAttribute("data-room", room);
    loaderEl.classList.toggle("is-done", s.done >= s.n);
    s.onload = function (i) {
      if (s !== st.s) return;
      var pct = Math.round(s.done / s.n * 100);
      loaderEl.querySelector("span").textContent = pct;
      if (s.done >= s.n) loaderEl.classList.add("is-done");
      if (Math.abs(i - st.cur * (s.n - 1)) < 20) { st.drawn = -1; draw(); }
      if (i === 0 && !reduce && !st.started) { st.started = true; setTimeout(function () { if (dialog.open && st.s === s && st.cur === 0) play(); }, 700); }
    };
    st.started = false;
    request(s, coarseToFine(s.n));
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
    document.documentElement.classList.add("lb-open");
    resize();
    if (s.ok[0]) { st.started = true; if (!reduce) setTimeout(function () { if (dialog.open && st.cur === 0) play(); }, 700); }
    range.value = 0; bar.style.transform = "scaleX(0)";
    kick();
  }
  function close() { if (dialog.open) dialog.close(); }

  dialog.addEventListener("close", function () {
    stop(); if (st.raf) cancelAnimationFrame(st.raf); st.raf = 0;
    document.documentElement.classList.remove("lb-open");
    if (st.opener && !st.toBooking) st.opener.focus();
    st.toBooking = false;
  });
  dialog.querySelector("[data-visit-close]").addEventListener("click", close);
  playBtn.addEventListener("click", function () { st.playing ? stop() : play(); });
  bookBtn.addEventListener("click", function () {
    var room = st.room, opener = st.opener;
    st.toBooking = true; close();
    if (window.MSBooking) window.MSBooking.open(room, opener);
  });
  range.addEventListener("input", function () { stop(); go(range.value / 1000); });

  // Scroll / trackpad.
  dialog.addEventListener("wheel", function (e) {
    e.preventDefault(); stop();
    var k = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 600 : 1;
    go(st.target + (e.deltaY + e.deltaX) * k / 2600);
  }, { passive: false });
  // Drag (touch + mouse): up or left moves forward.
  var drag = null;
  stage.addEventListener("pointerdown", function (e) {
    if (e.button && e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, p: st.target, id: e.pointerId };
    stop(); stage.classList.add("is-dragging");
    try { stage.setPointerCapture(e.pointerId); } catch (err) {}
  });
  stage.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    var d = Math.abs(dx) > Math.abs(dy) ? dx / stage.clientWidth : dy / stage.clientHeight;
    go(drag.p - d * 0.9);
  });
  function endDrag() { drag = null; stage.classList.remove("is-dragging"); }
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);
  dialog.addEventListener("keydown", function (e) {
    if (e.target === range) return;
    var step = { ArrowDown: 0.04, ArrowRight: 0.04, PageDown: 0.15, ArrowUp: -0.04, ArrowLeft: -0.04, PageUp: -0.15 }[e.key];
    if (e.key === "Home") { e.preventDefault(); stop(); go(0); }
    else if (e.key === "End") { e.preventDefault(); stop(); go(1); }
    else if (step && !(e.target.closest && e.target.closest("button, a"))) { e.preventDefault(); stop(); go(st.target + step); }
  });
  window.addEventListener("resize", function () { if (dialog.open) resize(); }, { passive: true });
  i18n.onChange(function () { if (st.room) fillText(); });

  document.querySelectorAll("[data-visit]").forEach(function (btn) {
    var room = btn.getAttribute("data-visit");
    btn.addEventListener("pointerenter", function () { peek(room); }, { passive: true });
    btn.addEventListener("click", function () { open(room, btn); });
  });

  window.MSVisit = { open: open, rooms: ROOMS };
})();
