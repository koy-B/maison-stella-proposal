/* Maison Stella — canvas frame-sequence scroll-scrub (GSAP + ScrollTrigger).
   Real footage: 96 portrait frames from two iPhone walks through the garden (360/IMG_3987 + IMG_3988),
   HDR tone-mapped to SDR. assets/scrub/d/ (640×1138) for desktop, assets/scrub/m/ (540×960) for phones.
   Frames load only when the section approaches; the clip join (data-junction) is cross-faded. */
(function () {
  "use strict";

  function pad(n, w) { var s = String(n); while (s.length < w) s = "0" + s; return s; }

  function framesFromAttributes(section) {
    var pattern = section.getAttribute("data-frames").replace("{v}", window.innerWidth < 860 ? "m" : "d");
    var count = parseInt(section.getAttribute("data-frame-count"), 10) || 0;
    var w = parseInt(section.getAttribute("data-frame-pad"), 10) || 4;
    var list = [];
    for (var i = 1; i <= count; i++) list.push(pattern.replace("{n}", pad(i, w)));
    return list;
  }

  function loadManifest(section) {
    var url = null;
    var fallback = framesFromAttributes(section);
    // fetch() is unavailable on file:// — the data attributes keep the page working when opened directly.
    if (!url || !/^https?:/.test(window.location.protocol) || !window.fetch) return Promise.resolve(fallback);
    var base = url.slice(0, url.lastIndexOf("/") + 1);
    return fetch(url, { cache: "force-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (m) {
        var frames = (m && (m.frames || (m.scrub && m.scrub.frames))) || [];
        if (!frames.length) return fallback;
        return frames.map(function (f) { return /^(https?:|\/)/.test(f) ? f : base + f.replace(/^scrub\//, ""); });
      })
      .catch(function () { return fallback; });
  }

  function makeStatic(section) { section.classList.add("is-static"); }

  function init(section) {
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !window.gsap || !window.ScrollTrigger) { makeStatic(section); return; }

    var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
    var canvas = section.querySelector("[data-story-canvas]");
    var box = section.querySelector(".story-square");
    var ctx = canvas.getContext("2d", { alpha: false });
    var loader = section.querySelector("[data-story-loader]");
    var loadedLabel = section.querySelector("[data-story-loaded]");
    var fill = section.querySelector("[data-story-fill]");
    var dots = section.querySelectorAll(".story-progress-dot");
    var chapters = section.querySelectorAll(".chapter");

    var jumps = Array.prototype.slice.call(section.querySelectorAll("[data-jump]"));
    var playBtn = section.querySelector("[data-story-play]");
    var countEl = section.querySelector("[data-story-count]");
    var current = -1;
    function setActive(a) {
      if (a === current) return; current = a;
      dots.forEach(function (d, i) { d.classList.toggle("is-active", i <= a); });
      jumps.forEach(function (b, i) { b.classList.toggle("is-active", i === a); b.setAttribute("aria-current", i === a ? "step" : "false"); });
      if (countEl) countEl.textContent = "0" + (a + 1);
    }

    var images = [], loaded = [], loadedCount = 0, state = { frame: 0 }, lastDrawn = -1, size = { w: 0, h: 0 };
    var J = parseInt(section.getAttribute("data-junction"), 10) || 0;

    // Backing store = CSS size × DPR (capped at 2), so the 576×576 source is drawn ~1:1 with no CSS scaling.
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      size.w = canvas.width; size.h = canvas.height;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
      lastDrawn = -1; draw();
    }

    function nearestLoaded(i) {
      if (loaded[i]) return i;
      for (var d = 1; d < images.length; d++) {
        if (i - d >= 0 && loaded[i - d]) return i - d;
        if (i + d < images.length && loaded[i + d]) return i + d;
      }
      return -1;
    }

    function paint(img, alpha) {
      var iw = img.naturalWidth, ih = img.naturalHeight;
      var scale = Math.max(size.w / iw, size.h / ih), dw = iw * scale, dh = ih * scale;
      ctx.globalAlpha = alpha;
      ctx.drawImage(img, (size.w - dw) / 2, (size.h - dh) / 2, dw, dh);
      ctx.globalAlpha = 1;
    }
    function draw() {
      if (!images.length || !size.w) return;
      var f = state.frame;
      // Across the join between the two clips, dissolve instead of jumping.
      if (J && f > J - 2.5 && f < J + 0.5 && loaded[J - 1] && loaded[J]) {
        var a = Math.min(1, Math.max(0, (f - (J - 2.5)) / 3)), key = "x" + Math.round(a * 24);
        if (key === lastDrawn) return;
        paint(images[J - 1], 1); paint(images[J], a);
        lastDrawn = key; section.classList.add("has-frame");
        return;
      }
      var idx = nearestLoaded(Math.round(f));
      if (idx < 0 || idx === lastDrawn) return;
      paint(images[idx], 1);
      lastDrawn = idx; section.classList.add("has-frame");
    }

    function preload(list) {
      images = list.map(function () { return new Image(); });
      loaded = list.map(function () { return false; });
      var order = [0];
      for (var i = 6; i < list.length; i += 6) order.push(i);
      order.push(list.length - 1);
      for (var j = 0; j < list.length; j++) if (order.indexOf(j) < 0) order.push(j);
      var cursor = 0, active = 0, MAX = 6;
      function next() {
        while (active < MAX && cursor < order.length) {
          (function (k) {
            active++;
            var img = images[k];
            img.decoding = "async";
            img.onload = function () {
              loaded[k] = true; loadedCount++; active--;
              if (loadedLabel) loadedLabel.textContent = Math.round(loadedCount / list.length * 100);
              if (loadedCount === list.length && loader) loader.classList.add("is-done");
              if (k === 0 || Math.abs(k - state.frame) < 6) { lastDrawn = -1; draw(); }
              next();
            };
            img.onerror = function () { active--; loadedCount++; next(); };
            img.src = list[k];
          })(order[cursor++]);
        }
      }
      next();
    }

    loadManifest(section).then(function (list) {
      if (!list.length) { makeStatic(section); return; }
      var started = false;
      function start() { if (started) return; started = true; preload(list); }
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { start(); io.disconnect(); } }, { rootMargin: "75% 0px" });
        io.observe(section);
      } else start();
      resize();
      window.addEventListener("resize", debounce(resize, 120), { passive: true });

      var last = list.length - 1;
      // Chapter boundaries follow the footage: pool & façade → parasols & bar → sandy terrace & paillotes.
      var marks = (section.getAttribute("data-marks") || "0,0.42,0.75").split(",").map(Number);
      gsap.set(chapters, { autoAlpha: 0, y: 18 });
      gsap.set(chapters[0], { autoAlpha: 1, y: 0 });

      var tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=320%",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          
          refreshPriority: 10,
          invalidateOnRefresh: true,
          onUpdate: function (self) {
            var p = self.progress, active = p < marks[1] - 0.02 ? 0 : p < marks[2] - 0.02 ? 1 : 2;
            setActive(active);
          }
        }
      });

      tl.to(state, { frame: last, duration: 1, onUpdate: draw }, 0)
        .to(fill, { scaleY: 1, duration: 1 }, 0);

      // Overlapping cross-fades: the outgoing chapter starts leaving as the next one arrives.
      chapters.forEach(function (ch, i) {
        if (i > 0) tl.to(ch, { autoAlpha: 1, y: 0, duration: 0.08, ease: "power1.out" }, marks[i] - 0.03);
        if (i < chapters.length - 1) tl.to(ch, { autoAlpha: 0, y: -12, duration: 0.07, ease: "power1.in" }, marks[i + 1] - 0.06);
      });
      setActive(0);

      /* Chapter jumps + auto-play (scroll stays the single source of truth). */
      var st = tl.scrollTrigger;
      function yFor(i) { return st.start + (st.end - st.start) * (i === 0 ? 0.001 : marks[i] + 0.04); }
      jumps.forEach(function (btn) {
        btn.addEventListener("click", function () { stop(); window.scrollTo({ top: yFor(+btn.getAttribute("data-jump")), behavior: "smooth" }); });
      });
      var playing = false, lastT = 0;
      var DURATION = 22; // seconds for a full pass
      function tick(t) {
        if (!playing) return;
        var dt = lastT ? Math.min(0.05, (t - lastT) / 1000) : 0; lastT = t;
        var y = window.scrollY + (st.end - st.start) / DURATION * dt;
        if (y >= st.end - 1) { window.scrollTo({ top: st.end - 1, behavior: "instant" }); stop(); return; }
        window.scrollTo({ top: y, behavior: "instant" });
        requestAnimationFrame(tick);
      }
      function setPlayUI() {
        if (!playBtn) return;
        playBtn.setAttribute("aria-pressed", String(playing));
        playBtn.classList.toggle("is-playing", playing);
        var label = playBtn.querySelector("[data-story-play-label]");
        if (label && window.MS_I18N) label.textContent = window.MS_I18N.t(playing ? "story.pause" : "story.play");
      }
      function play() {
        if (window.scrollY < st.start || window.scrollY >= st.end - 2) window.scrollTo({ top: st.start + 1, behavior: "instant" });
        playing = true; lastT = 0; setPlayUI(); requestAnimationFrame(tick);
      }
      function stop() { if (!playing) return; playing = false; setPlayUI(); }
      if (playBtn) playBtn.addEventListener("click", function () { playing ? stop() : play(); });
      ["wheel", "touchstart", "keydown"].forEach(function (ev) {
        window.addEventListener(ev, function (e) { if (e.type === "keydown" && e.target === playBtn) return; stop(); }, { passive: true });
      });
      if (window.MS_I18N) window.MS_I18N.onChange(setPlayUI);
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });
  }

  function debounce(fn, ms) { var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }

  window.MSScrub = { init: init };
})();
