/* Maison Stella — "walk the room" viewer, Street View style, one per room card.
   Each viewpoint is a cylindrical panorama stitched from the room's own iPhone video (no AI imagery, bathrooms never used):
   assets/walk/<room>/<part>-NN.webp, 1000 px tall. Drag / swipe to look around; floor arrows, wheel (once the viewer is active),
   Up/Down keys or the dots move between viewpoints with a short "step forward" zoom + crossfade. Rooms with a balcony get a
   Chambre / Balcon split, each its own walk. Images load only when a viewer nears the screen, then one viewpoint ahead. */
(function () {
  "use strict";
  var i18n = window.MS_I18N;
  // [file, width at 1000px tall, caption FR, caption EN] in walking order
  var DATA = {"confort":{"chambre":[["chambre-01",1978,"Le lit, la fenêtre et l’armoire de l’entrée","The bed, the window and the entrance wardrobe"],["chambre-02",1818,"Tenture en wax, lit double et climatisation","Wax-print hanging, double bed and air conditioning"],["chambre-03",2068,"Coin fauteuil rouge au pied du lit","Red armchair corner beside the bed"]]},"deluxe":{"chambre":[["chambre-01",1830,"Grand lit entre deux fenêtres","Large bed between two windows"],["chambre-02",1882,"Coin salon aux fauteuils verts","Seating corner with green armchairs"],["chambre-03",1904,"Fauteuils verts sous la tenture en wax","Green armchairs beneath the wax-print hanging"]]},"suite":{"balcon":[["balcon-01",1268,"Terrasse à colonnes, vue sur la piscine","Colonnaded terrace overlooking the pool"],["balcon-02",1436,"Jarre en terre cuite et palmiers","Terracotta jar and palm trees"],["balcon-03",1362,"Fauteuils en rotin face aux palmiers","Rattan chairs facing the palms"]],"chambre":[["chambre-01",2178,"Fenêtres sur la piscine","Windows overlooking the pool"],["chambre-02",2224,"Le grand séjour en marbre","The large marble living room"],["chambre-03",2378,"Salon, canapé et tapis","Lounge, sofa and rug"],["chambre-04",2130,"La chambre et son grand lit","The bedroom and its large bed"]]},"superieure":{"balcon":[["balcon-01",1666,"Terrasse couverte et fauteuils rouges","Covered terrace with red armchairs"],["balcon-02",1676,"Palmiers et toits d’Avepozo","Palm trees over the rooftops of Avepozo"]],"chambre":[["chambre-01",2042,"Fauteuil rouge, grand lit et deux fenêtres","Red armchair, large bed and two windows"],["chambre-02",2014,"Le lit, le ventilateur et la porte d’entrée","The bed, the fan and the entrance door"],["chambre-03",1976,"Télévision murale entre deux portes en bois","Wall-mounted TV between two wooden doors"]]}};
  var STR = {
    fr: { chambre: "Chambre", balcon: "Balcon", point: "Point {i}/{n}", fwd: "Avancer", back: "Reculer", toBalcon: "Aller sur le balcon", toRoom: "Revenir dans la chambre",
          full: "Plein écran", exitFull: "Quitter le plein écran", hint: "Glissez pour regarder autour · flèches au sol pour avancer", goto: "Aller au point {i}",
          label: "Visite de la {room}", parts: "Espaces", look: "Regarder", loading: "Chargement…" },
    en: { chambre: "Room", balcon: "Balcony", point: "Point {i}/{n}", fwd: "Move forward", back: "Move back", toBalcon: "Step onto the balcony", toRoom: "Back into the room",
          full: "Fullscreen", exitFull: "Exit fullscreen", hint: "Drag to look around · floor arrows to move", goto: "Go to point {i}",
          label: "Walk through the {room}", parts: "Spaces", look: "Look", loading: "Loading…" }
  };
  function s(k, v) { var l = (i18n && i18n.lang === "en") ? "en" : "fr"; var t = STR[l][k] || k; if (v) Object.keys(v).forEach(function (x) { t = t.replace("{" + x + "}", v[x]); }); return t; }
  function lang() { return (i18n && i18n.lang === "en") ? "en" : "fr"; }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cache = {};
  function load(src) {
    if (!cache[src]) cache[src] = new Promise(function (res, rej) { var im = new Image(); im.decoding = "async"; im.onload = function () { (im.decode ? im.decode().catch(function(){}) : Promise.resolve()).then(function () { res(im); }); }; im.onerror = rej; im.src = src; });
    return cache[src];
  }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  var CHEV = '<svg viewBox="0 0 48 32" aria-hidden="true"><path d="M4 28 24 8l20 20" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var FS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var FSX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

  function Walk(root) {
    var room = root.getAttribute("data-walk"), parts = DATA[room]; if (!parts) return;
    var names = parts.balcon ? ["chambre", "balcon"] : ["chambre"];
    var st = { part: names[0], i: 0, x: 0, y: 0, busy: false, active: false, full: false, started: false };
    var roomName = function () { var h = root.closest(".broom").querySelector(".broom-name"); return h ? h.textContent.trim() : room; };

    var tabs = null;
    if (names.length > 1) {
      tabs = el("div", "walk-tabs"); tabs.setAttribute("role", "tablist");
      names.forEach(function (p) { var b = el("button", "walk-tab"); b.type = "button"; b.setAttribute("role", "tab"); b.dataset.part = p; b.addEventListener("click", function () { switchPart(p); }); tabs.appendChild(b); });
      root.appendChild(tabs);
    }
    var view = el("div", "walk-view"); view.tabIndex = 0; view.setAttribute("role", "region"); view.setAttribute("aria-roledescription", "visite 360");
    var stage = el("div", "walk-stage"); var layerA = el("div", "walk-layer"), layerB = el("div", "walk-layer");
    stage.appendChild(layerA); stage.appendChild(layerB); view.appendChild(stage);
    var floor = el("div", "walk-floor");
    var fwd = el("button", "walk-arrow walk-fwd", CHEV); fwd.type = "button";
    var back = el("button", "walk-arrow walk-back", CHEV); back.type = "button";
    floor.appendChild(fwd); floor.appendChild(back); view.appendChild(floor);
    var top = el("div", "walk-top"); var pos = el("p", "walk-pos"); pos.setAttribute("aria-live", "polite");
    var fsb = el("button", "walk-fs", FS); fsb.type = "button";
    top.appendChild(pos); top.appendChild(fsb); view.appendChild(top);
    var bottom = el("div", "walk-bottom"); var cap = el("p", "walk-cap"); var dots = el("div", "walk-dots");
    var look = el("div", "walk-look", "<span></span>"); look.setAttribute("aria-hidden", "true");
    bottom.appendChild(cap); bottom.appendChild(look); bottom.appendChild(dots); view.appendChild(bottom);
    var hint = el("p", "walk-hint"); view.appendChild(hint);
    var spin = el("div", "walk-spin"); view.appendChild(spin);
    root.appendChild(view);
    var cur = layerA, nxt = layerB;

    function nodes() { return parts[st.part]; }
    function src(p, i) { return "assets/walk/" + room + "/" + parts[p][i][0] + ".webp"; }
    function metrics(n) {
      var vw = stage.clientWidth || 1, vh = stage.clientHeight || 1, ratio = n[1] / 1000;
      var h = vh * 1.12, w = h * ratio; if (w < vw * 1.04) { w = vw * 1.04; h = w / ratio; }
      return { vw: vw, vh: vh, w: w, h: h, minX: vw - w, minY: vh - h };
    }
    function place(layer, n, x, y) {
      var m = metrics(n); layer.style.width = m.w + "px"; layer.style.height = m.h + "px";
      st.x = Math.min(0, Math.max(m.minX, x)); st.y = Math.min(0, Math.max(m.minY, y));
      layer.style.transform = "translate3d(" + st.x + "px," + st.y + "px,0)";
      var bar = look.firstChild, frac = m.vw / m.w; bar.style.width = (frac * 100) + "%"; bar.style.left = (m.minX ? (st.x / m.minX) * (1 - frac) * 100 : 0) + "%";
    }
    function centre(n) { var m = metrics(n); return { x: m.minX / 2, y: m.minY / 2 }; }
    function label() {
      var n = nodes(), L = lang(), it = n[st.i];
      pos.textContent = (names.length > 1 ? s(st.part) + " · " : "") + s("point", { i: st.i + 1, n: n.length });
      cap.textContent = it[L === "en" ? 3 : 2];
      view.setAttribute("aria-label", s("label", { room: roomName() }));
      var last = st.i === n.length - 1, first = st.i === 0;
      var toB = last && st.part === "chambre" && parts.balcon, toR = first && st.part === "balcon";
      fwd.hidden = last && !toB; back.hidden = first && !toR;
      fwd.setAttribute("aria-label", toB ? s("toBalcon") : s("fwd")); fwd.classList.toggle("is-door", !!toB);
      back.setAttribute("aria-label", toR ? s("toRoom") : s("back")); back.classList.toggle("is-door", !!toR);
      fsb.setAttribute("aria-label", st.full ? s("exitFull") : s("full")); fsb.innerHTML = st.full ? FSX : FS;
      hint.textContent = s("hint");
      if (tabs) { tabs.setAttribute("aria-label", s("parts")); [].forEach.call(tabs.children, function (b) { var on = b.dataset.part === st.part; b.textContent = s(b.dataset.part); b.setAttribute("aria-selected", on ? "true" : "false"); b.classList.toggle("is-on", on); b.tabIndex = on ? 0 : -1; }); }
      dots.innerHTML = "";
      n.forEach(function (_, k) { var d = el("button", "walk-dot" + (k === st.i ? " is-on" : "")); d.type = "button"; d.setAttribute("aria-label", s("goto", { i: k + 1 })); if (k === st.i) d.setAttribute("aria-current", "step"); d.addEventListener("click", function () { go(k, k > st.i ? 1 : -1); }); dots.appendChild(d); });
    }
    function setImg(layer, im) { layer.innerHTML = ""; var c = im.cloneNode(); c.alt = ""; c.draggable = false; layer.appendChild(c); }
    function preload() { var n = nodes(); if (st.i + 1 < n.length) load(src(st.part, st.i + 1)); else if (st.part === "chambre" && parts.balcon) load(src("balcon", 0)); if (st.i > 0) load(src(st.part, st.i - 1)); }
    function start() {
      if (st.started) return; st.started = true; view.classList.add("is-loading");
      load(src(st.part, 0)).then(function (im) { setImg(cur, im); var c = centre(nodes()[0]); place(cur, nodes()[0], c.x, c.y); view.classList.remove("is-loading"); view.classList.add("is-ready"); preload(); });
      label();
    }
    function go(i, dir, part) {
      part = part || st.part; var n = parts[part]; if (st.busy || i < 0 || i >= n.length || (i === st.i && part === st.part)) return;
      st.busy = true; view.classList.add("is-moving"); var spinT = setTimeout(function () { view.classList.add("is-loading"); }, 250);
      load(src(part, i)).then(function (im) {
        clearTimeout(spinT); view.classList.remove("is-loading");
        st.part = part; st.i = i; var node = n[i];
        setImg(nxt, im); var c = centre(node); var ox = st.x, oy = st.y; place(nxt, node, c.x, c.y);
        var o = cur, nw = nxt; cur = nw; nxt = o; label();
        var D = reduce ? 1 : 720, vw = stage.clientWidth, vh = stage.clientHeight;
        var origin = (vw / 2 - ox) + "px " + (vh * 0.58 - oy) + "px";
        o.style.transformOrigin = origin; nw.style.transformOrigin = (vw / 2 - st.x) + "px " + (vh * 0.58 - st.y) + "px";
        var T0 = "translate3d(" + ox + "px," + oy + "px,0)", T1 = "translate3d(" + st.x + "px," + st.y + "px,0)";
        nw.style.zIndex = 2; o.style.zIndex = 1;
        var a1 = o.animate([{ transform: T0 + " scale(1)", opacity: 1, filter: "blur(0)" }, { transform: T0 + (dir > 0 ? " scale(1.42)" : " scale(.78)"), opacity: 0, filter: "blur(3px)" }], { duration: D, easing: "cubic-bezier(.45,0,.2,1)", fill: "forwards" });
        var a2 = nw.animate([{ transform: T1 + (dir > 0 ? " scale(.9)" : " scale(1.18)"), opacity: 0 }, { transform: T1 + " scale(1)", opacity: 1 }], { duration: D, easing: "cubic-bezier(.3,0,.15,1)", fill: "forwards" });
        a2.finished.then(function () { a1.cancel(); a2.cancel(); o.innerHTML = ""; o.style.zIndex = 0; nw.style.opacity = 1; st.busy = false; view.classList.remove("is-moving"); preload(); });
      }).catch(function () { clearTimeout(spinT); view.classList.remove("is-loading", "is-moving"); st.busy = false; });
    }
    function step(dir) {
      var n = nodes();
      if (dir > 0) { if (st.i < n.length - 1) go(st.i + 1, 1); else if (st.part === "chambre" && parts.balcon) go(0, 1, "balcon"); else return false; }
      else { if (st.i > 0) go(st.i - 1, -1); else if (st.part === "balcon") go(parts.chambre.length - 1, -1, "chambre"); else return false; }
      return true;
    }
    function switchPart(p) { if (p === st.part) return; go(0, p === "balcon" ? 1 : -1, p); }
    fwd.addEventListener("click", function () { activate(); step(1); });
    back.addEventListener("click", function () { activate(); step(-1); });

    // look around: pointer drag with a little glide
    var drag = null, vx = 0, raf = 0;
    view.addEventListener("pointerdown", function (e) {
      if (e.target.closest("button") || !curImg()) return; activate();
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: st.x, sy: st.y, t: e.timeStamp, lx: e.clientX }; vx = 0; cancelAnimationFrame(raf);
      view.setPointerCapture(e.pointerId); view.classList.add("is-drag");
    });
    view.addEventListener("pointermove", function (e) {
      if (!drag || e.pointerId !== drag.id || st.busy) return;
      var dt = Math.max(1, e.timeStamp - drag.t); vx = (e.clientX - drag.lx) / dt; drag.lx = e.clientX; drag.t = e.timeStamp;
      place(cur, nodes()[st.i], drag.sx + (e.clientX - drag.x), drag.sy + (e.clientY - drag.y) * 0.6);
    });
    function endDrag(e) {
      if (!drag || e.pointerId !== drag.id) return; drag = null; view.classList.remove("is-drag");
      if (reduce) return; var v = vx * 16;
      (function glide() { if (Math.abs(v) < 0.3) return; place(cur, nodes()[st.i], st.x + v, st.y); v *= 0.92; raf = requestAnimationFrame(glide); })();
    }
    view.addEventListener("pointerup", endDrag); view.addEventListener("pointercancel", endDrag);
    function curImg() { return cur.firstChild; }
    function lookBy(dx) {
      var n = nodes()[st.i], from = st.x, to = from + dx, t0 = performance.now();
      cancelAnimationFrame(raf);
      (function anim(t) { var k = Math.min(1, (t - t0) / 320); k = 1 - Math.pow(1 - k, 3); place(cur, n, from + (to - from) * k, st.y); if (k < 1) raf = requestAnimationFrame(anim); })(t0);
    }
    view.addEventListener("keydown", function (e) {
      var k = e.key;
      if (k === "ArrowUp" || k === "w" || k === "W") { e.preventDefault(); activate(); step(1); }
      else if (k === "ArrowDown" || k === "s" || k === "S") { e.preventDefault(); activate(); step(-1); }
      else if (k === "ArrowLeft") { e.preventDefault(); lookBy(stage.clientWidth * 0.22); }
      else if (k === "ArrowRight") { e.preventDefault(); lookBy(-stage.clientWidth * 0.22); }
      else if (k === "Escape" && st.full) { e.preventDefault(); setFull(false); }
      else if (k === "f" || k === "F") { e.preventDefault(); setFull(!st.full); }
    });
    // wheel walks only once the viewer is active (clicked/focused) or fullscreen, so page scrolling is never hijacked
    var wheelLock = 0;
    view.addEventListener("wheel", function (e) {
      if (!(st.active || st.full) || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
      var now = performance.now();
      if (now < wheelLock || st.busy) { e.preventDefault(); return; }
      if (Math.abs(e.deltaY) < 4) return;
      if (step(e.deltaY > 0 ? 1 : -1)) { e.preventDefault(); wheelLock = now + 750; }
    }, { passive: false });
    function activate() { st.active = true; view.classList.add("is-active"); }
    view.addEventListener("focus", activate);
    document.addEventListener("pointerdown", function (e) { if (!root.contains(e.target)) { st.active = false; view.classList.remove("is-active"); } });

    function setFull(on) {
      st.full = on; root.classList.toggle("is-full", on); document.documentElement.classList.toggle("walk-lock", on);
      label(); requestAnimationFrame(function () { var n = nodes()[st.i]; place(cur, n, st.x, st.y); });
      if (on) view.focus({ preventScroll: true }); else fsb.focus({ preventScroll: true });
    }
    fsb.addEventListener("click", function () { setFull(!st.full); });
    window.addEventListener("resize", function () { if (curImg()) { var n = nodes()[st.i]; place(cur, n, st.x, st.y); } });
    if (i18n && i18n.onChange) i18n.onChange(function () { if (st.started) label(); });

    label();
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { start(); io.disconnect(); } }); }, { rootMargin: "300px 0px" });
      io.observe(root);
    } else start();
  }
  document.querySelectorAll("[data-walk]").forEach(function (r) { Walk(r); });
})();
