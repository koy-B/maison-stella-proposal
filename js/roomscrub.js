/* Maison Stella — room tours driven by the page scroll (GSAP ScrollTrigger, same pinned scroll-scrub as the homepage story).
   Each room is one pinned section. Its viewpoints are panoramas stitched from the room's own iPhone video
   (assets/walk/<room>/<part>-NN.webp, real footage, bathrooms never used). Scrolling pans across the current panorama in the
   direction the camera turned, then "steps forward" (zoom + crossfade, scrubbed) into the next viewpoint; Chambre points come
   first, then the Balcon points for rooms that have a balcony. Everything is a pure function of scroll progress, so scrolling
   back reverses it exactly. */
(function () {
  "use strict";
  var i18n = window.MS_I18N;
  // [file, width at 1000px tall, pan direction (1: left→right, -1: right→left), caption FR, caption EN]
  var DATA = {"confort":{"chambre":[["chambre-01",1978,-1,"Le lit, la fenêtre et l’armoire de l’entrée","The bed, the window and the entrance wardrobe"],["chambre-02",1818,-1,"Tenture en wax, lit double et climatisation","Wax-print hanging, double bed and air conditioning"],["chambre-03",2068,-1,"Coin fauteuil rouge au pied du lit","Red armchair corner beside the bed"]]},"deluxe":{"chambre":[["chambre-01",1830,-1,"Grand lit entre deux fenêtres","Large bed between two windows"],["chambre-02",1882,-1,"Coin salon aux fauteuils verts","Seating corner with green armchairs"],["chambre-03",1904,-1,"Fauteuils verts sous la tenture en wax","Green armchairs beneath the wax-print hanging"]]},"suite":{"balcon":[["balcon-01",1268,1,"Terrasse à colonnes, vue sur la piscine","Colonnaded terrace overlooking the pool"],["balcon-02",1436,1,"Jarre en terre cuite et palmiers","Terracotta jar and palm trees"],["balcon-03",1362,1,"Fauteuils en rotin face aux palmiers","Rattan chairs facing the palms"]],"chambre":[["chambre-01",2178,1,"Fenêtres sur la piscine","Windows overlooking the pool"],["chambre-02",2224,1,"Le grand séjour en marbre","The large marble living room"],["chambre-03",2378,1,"Salon, canapé et tapis","Lounge, sofa and rug"],["chambre-04",2130,1,"La chambre et son grand lit","The bedroom and its large bed"]]},"superieure":{"balcon":[["balcon-01",1666,1,"Terrasse couverte et fauteuils rouges","Covered terrace with red armchairs"],["balcon-02",1676,1,"Palmiers et toits d’Avepozo","Palm trees over the rooftops of Avepozo"]],"chambre":[["chambre-01",2042,1,"Fauteuil rouge, grand lit et deux fenêtres","Red armchair, large bed and two windows"],["chambre-02",2014,1,"Le lit, le ventilateur et la porte d’entrée","The bed, the fan and the entrance door"],["chambre-03",1976,1,"Télévision murale entre deux portes en bois","Wall-mounted TV between two wooden doors"]]}};
  var STR = {
    fr: { chambre: "Chambre", balcon: "Balcon", point: "Point {i}/{n}", tabs: "Espaces de la chambre", go: "Aller au point {i}", progress: "Avancement de la visite", toBalcon: "Balcon" },
    en: { chambre: "Room", balcon: "Balcony", point: "Point {i}/{n}", tabs: "Spaces of the room", go: "Go to point {i}", progress: "Tour progress", toBalcon: "Balcony" }
  };
  function lang() { return i18n && i18n.lang === "en" ? "en" : "fr"; }
  function s(k, v) { var t = STR[lang()][k] || k; if (v) Object.keys(v).forEach(function (x) { t = t.replace("{" + x + "}", v[x]); }); return t; }
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function clamp(x, a, b) { return Math.min(b, Math.max(a, x)); }
  function smooth(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  var canPin = !reduce && !!(gsap && ScrollTrigger);

  function Room(section, index) {
    var room = section.getAttribute("data-rs"), parts = DATA[room]; if (!parts) return;
    var view = section.querySelector("[data-rs-view]"), banner = section.querySelector("[data-rs-banner]");
    var posEl = section.querySelector("[data-rs-pos]"), titleEl = section.querySelector("[data-rs-title]"), capEl = section.querySelector("[data-rs-cap]");
    var countEl = section.querySelector("[data-rs-count]"), track = section.querySelector("[data-rs-track]"), tabsEl = section.querySelector("[data-rs-tabs]");
    var names = parts.balcon ? ["chambre", "balcon"] : ["chambre"];
    var nodes = [];
    names.forEach(function (p) { parts[p].forEach(function (n, i) { nodes.push({ part: p, i: i, n: parts[p].length, file: n[0], ratio: n[1] / 1000, dir: n[2], fr: n[3], en: n[4], src: "assets/walk/" + room + "/" + n[0] + ".webp" }); }); });
    var N = nodes.length;

    // ---- scroll budget: dwell, then per node a pan and a step-forward transition (a longer one between Chambre and Balcon)
    var DWELL = 0.18, PAN = 1, STEP = 0.34, PART = 0.62, seg = [], at = DWELL;
    nodes.forEach(function (nd, k) {
      var a = at; at += PAN; var b = at; var tr = 0;
      if (k < N - 1) { tr = nodes[k + 1].part !== nd.part ? PART : STEP; at += tr; }
      seg.push({ a: a, b: b, c: at, partSwitch: tr === PART });
    });
    var TOTAL = at + DWELL;
    seg.forEach(function (g) { g.a /= TOTAL; g.b /= TOTAL; g.c /= TOTAL; });
    var lenPct = Math.round(N * 74 + (N - 1) * 24 + 60);

    // ---- DOM
    var layers = nodes.map(function (nd) { var l = el("div", "rs-layer"); var im = el("img"); im.alt = ""; im.draggable = false; im.decoding = "async"; l.appendChild(im); view.insertBefore(l, view.firstChild); nd.layer = l; nd.img = im; nd.loaded = false; l.style.visibility = "hidden"; return l; });
    var fills = [], segBtns = [];
    nodes.forEach(function (nd, k) {
      if (k > 0 && nd.part !== nodes[k - 1].part) track.appendChild(el("span", "rs-gap"));
      var b = el("button", "rs-seg"); b.type = "button"; var bar = el("span", "rs-bar"), fill = el("span", "rs-fill"); bar.appendChild(fill); b.appendChild(bar);
      b.addEventListener("click", function () { jump(k); }); track.appendChild(b); fills.push(fill); segBtns.push(b);
    });
    var tabBtns = [];
    if (tabsEl) names.forEach(function (p) { var b = el("button", "rs-tab"); b.type = "button"; b.setAttribute("data-part", p); b.addEventListener("click", function () { jump(firstOf(p)); }); tabsEl.appendChild(b); tabBtns.push(b); });
    function firstOf(p) { for (var k = 0; k < N; k++) if (nodes[k].part === p) return k; return 0; }

    // ---- layout of a panorama inside the viewport (cover, with room to pan)
    var vw = 1, vh = 1;
    function measure() { vw = view.clientWidth || 1; vh = view.clientHeight || 1; nodes.forEach(function (nd) {
      var h = vh * 1.1, w = h * nd.ratio; if (w < vw * 1.3) { w = vw * 1.3; h = w / nd.ratio; }
      nd.w = w; nd.h = h; nd.minX = vw - w; nd.minY = vh - h; nd.layer.style.width = w + "px"; nd.layer.style.height = h + "px"; }); }
    function panX(nd, u) { return nd.minX * (nd.dir > 0 ? u : 1 - u); }
    function panY(nd, u) { return nd.minY * (0.3 + 0.4 * (nd.dir > 0 ? u : 1 - u)); }
    function put(nd, u, scale, opacity) {
      var x = panX(nd, u), y = panY(nd, u), l = nd.layer;
      l.style.transformOrigin = (vw / 2 - x) + "px " + (vh * 0.6 - y) + "px";
      l.style.transform = "translate3d(" + x + "px," + y + "px,0) scale(" + scale + ")";
      l.style.opacity = opacity; l.style.visibility = opacity > 0.001 ? "visible" : "hidden";
    }

    // ---- render: pure function of progress p (0..1)
    var st = null;
    function jump(k) { if (jumpImpl) jumpImpl(k); }
    var jumpImpl = null;
    var shown = -2, lastText = -1;
    function render(p) {
      var k = 0; while (k < N - 1 && p >= seg[k].c) k++;
      var g = seg[k], inTr = k < N - 1 && p > g.b, u = clamp((p - g.a) / (g.b - g.a), 0, 1), t = inTr ? clamp((p - g.b) / (g.c - g.b), 0, 1) : 0, e = smooth(t);
      var cur = nodes[k], nxt = nodes[k + 1];
      nodes.forEach(function (nd, j) { if (j !== k && !(inTr && j === k + 1)) nd.layer.style.visibility = "hidden"; });
      if (inTr) {
        put(cur, 1, 1 + 0.42 * e, 1 - e);
        put(nxt, 0, 0.9 + 0.1 * e, e);
        nxt.layer.style.zIndex = 2; cur.layer.style.zIndex = 1;
      } else { put(cur, u, 1, 1); cur.layer.style.zIndex = 1; }
      var showIdx = inTr && t > 0.5 ? k + 1 : k, sn = nodes[showIdx];
      // caption fades out through the first half of a step and back in through the second half
      var capA = inTr ? Math.abs(1 - 2 * t) : 1; capA = clamp(capA * 1.6 - 0.3, 0, 1);
      if (capEl) { capEl.style.opacity = capA; capEl.style.transform = "translate3d(0," + ((1 - capA) * 10) + "px,0)"; }
      if (showIdx !== shown) { shown = showIdx; text(); }
      // progress segments
      for (var j = 0; j < N; j++) { var f = j < k ? 1 : j > k ? 0 : (inTr ? 1 : u); fills[j].style.transform = "scaleX(" + f + ")"; }
      if (banner) { var bA = seg[k].partSwitch && inTr ? Math.sin(Math.PI * clamp((t - 0.12) / 0.76, 0, 1)) : 0; banner.style.opacity = bA; banner.style.transform = "translate3d(-50%,-50%,0) scale(" + (0.96 + 0.06 * bA) + ")"; }
    }
    function text() {
      var sn = nodes[shown < 0 ? 0 : shown], L = lang();
      if (posEl) posEl.textContent = (names.length > 1 ? s(sn.part) + " · " : "") + s("point", { i: sn.i + 1, n: sn.n });
      if (titleEl) titleEl.textContent = L === "en" ? sn.en : sn.fr;
      if (countEl) countEl.textContent = pad2((shown < 0 ? 0 : shown) + 1) + " / " + pad2(N);
      if (banner) banner.textContent = s(nodes[Math.min(N - 1, (shown < 0 ? 0 : shown))].part === "balcon" ? "balcon" : "chambre");
      tabBtns.forEach(function (b) { var on = b.getAttribute("data-part") === sn.part; b.textContent = s(b.getAttribute("data-part")); b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", String(on)); });
      segBtns.forEach(function (b, j) { b.setAttribute("aria-label", s("go", { i: nodes[j].i + 1 }) + (names.length > 1 ? " (" + s(nodes[j].part) + ")" : "")); if (j === (shown < 0 ? 0 : shown)) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      if (tabsEl) tabsEl.setAttribute("aria-label", s("tabs")); if (track) track.setAttribute("aria-label", s("progress"));
    }
    if (i18n && i18n.onChange) i18n.onChange(function () { text(); });

    // ---- loading: when the section approaches, then in walking order
    var started = false;
    function start() { if (started) return; started = true; nodes.forEach(function (nd) { nd.img.src = nd.src; }); }
    if ("IntersectionObserver" in window) { var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { start(); io.disconnect(); } }, { rootMargin: "120% 0px" }); io.observe(section); } else start();

    if (!canPin) { section.classList.add("is-static"); buildStatic(); start(); return; }

    measure(); text(); render(0);
    var state = { p: 0 };
    var tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: section, start: "top top", end: "+=" + lenPct + "%", scrub: 0.7, pin: true, anticipatePin: 1, refreshPriority: 9 - index, invalidateOnRefresh: true } });
    tl.to(state, { p: 1, duration: 1, onUpdate: function () { render(state.p); } }, 0);
    st = tl.scrollTrigger;
    jumpImpl = function (k) { var p = k === 0 ? 0.002 : seg[k].a + 0.004; window.scrollTo({ top: st.start + (st.end - st.start) * p, behavior: "smooth" }); };
    var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { measure(); render(state.p); }, 120); }, { passive: true });
    ScrollTrigger.addEventListener("refreshInit", function () { measure(); });
    ScrollTrigger.addEventListener("refresh", function () { render(state.p); });

    function buildStatic() {
      var box = el("div", "rs-static"); section.querySelector(".rs-stage").appendChild(box);
      nodes.forEach(function (nd) { var f = el("figure", "rs-sfig"); var sc = el("div", "rs-sscroll"); var im = el("img"); im.src = nd.src; im.loading = "lazy"; im.decoding = "async"; im.width = nd.ratio * 1000; im.height = 1000; im.alt = ""; sc.appendChild(im); var c = el("figcaption"); c.textContent = (lang() === "en" ? nd.en : nd.fr); f.appendChild(sc); f.appendChild(c); box.appendChild(f); nd._cap = c; });
      if (i18n && i18n.onChange) i18n.onChange(function () { nodes.forEach(function (nd) { nd._cap.textContent = lang() === "en" ? nd.en : nd.fr; }); });
    }
  }
  var secs = document.querySelectorAll("[data-rs]");
  [].forEach.call(secs, function (sec, i) { Room(sec, i); });
})();
