/* Maison Stella — booking section: one photo gallery per room (interior + surroundings).
   Stills taken from the iPhone videos filmed in each room (bathrooms never used): assets/rooms/<room>/NN-540.webp and NN-900.webp.
   Arrows, swipe (native scroll-snap), keyboard arrows, dots + counter. Images load only when a gallery nears the screen,
   then one slide ahead. */
(function () {
  "use strict";
  var i18n = window.MS_I18N;
  var DATA = {"confort":[["in","Entrée de la chambre : grande armoire en bois","Room entrance: large wooden wardrobe"],["in","Porte vitrée et télévision murale","Frosted-glass door and wall-mounted TV"],["in","Fenêtre aux rideaux gris, télévision et lit","Window with grey curtains, TV and bed"],["in","Lit double aux draps blancs, coussins wax et climatisation","Double bed with white sheets, wax-print cushions and air conditioning"],["in","Table de chevet, lampe et fauteuil rouge sous la tenture","Bedside table, lamp and red armchair beneath the wall hanging"],["in","Tenture en wax et fauteuil rouge","Wax-print hanging and red armchair"],["in","Coin fauteuil avec pouf noir","Armchair corner with a black pouf"]],"superieure":[["in","Coin fauteuil rouge, table en rotin et tableau","Red armchair corner with a rattan table and painting"],["in","Grand lit, rideaux gris et fenêtre sur la verdure","Large bed, grey curtains and a window onto greenery"],["in","Le lit et son banc rouge sculpté","The bed and its carved red bench"],["out","Terrasse couverte : fauteuils rouges et table","Covered terrace: red armchairs and a table"],["out","La terrasse et son garde-corps vitré","The terrace and its glass railing"],["out","Palmiers au-dessus des toits d’Avepozo","Palm trees above the rooftops of Avepozo"],["out","Garde-corps en verre et palmiers","Glass railing and palm trees"]],"deluxe":[["in","Fenêtre sur le jardin, rideaux gris et ventilateur","Window onto the garden, grey curtains and a fan"],["in","Grand lit en bois, coussins wax verts et banc sculpté","Large wooden bed, green wax-print cushions and carved bench"],["in","Table de chevet, lampe et lumière du matin","Bedside table, lamp and morning light"],["out","Fenêtre ouverte sur le feuillage du jardin","Window opening onto the garden foliage"],["in","Coin salon : fauteuils verts et table basse en rotin","Sitting corner: green armchairs and a rattan coffee table"],["in","Fauteuils verts devant la tenture wax","Green armchairs in front of the wax-print hanging"]],"suite":[["out","Fenêtre sur la piscine et le jardin","Window onto the pool and garden"],["in","Le séjour lumineux et son sol en marbre","The bright living room with its marble floor"],["in","Table basse en verre et tapis persan","Glass coffee table and Persian rug"],["in","Canapé d’angle gris aux coussins colorés","Grey corner sofa with colourful cushions"],["in","La chambre : lit double, climatiseur et fenêtre","The bedroom: double bed, air conditioner and window"],["out","Vue sur la piscine et les paillotes depuis la terrasse","View of the pool and paillotes from the terrace"],["out","Grande terrasse à colonnes et jarre en terre cuite","Large colonnaded terrace with a terracotta jar"],["out","Fauteuils en rotin et fauteuil rouge sur la terrasse","Rattan armchairs and a red armchair on the terrace"]]};
  var KIND = { in: ["Intérieur", "Interior"], out: ["Autour de la chambre", "Around the room"] };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function en() { return i18n.lang === "en"; }

  document.querySelectorAll("[data-gal]").forEach(function (gal) {
    var room = gal.getAttribute("data-gal"), slides = DATA[room];
    if (!slides) return;
    var track = gal.querySelector("[data-track]"), dots = gal.querySelector("[data-dots]");
    var root = gal.closest(".broom"), capEl = root.querySelector("[data-cap]"), kindEl = root.querySelector("[data-kind]"), countEl = root.querySelector("[data-count]");
    var prev = gal.querySelector("[data-prev]"), next = gal.querySelector("[data-next]");
    var imgs = [], idx = 0, started = false;

    slides.forEach(function (s, i) {
      var fig = document.createElement("figure");
      fig.className = "rslide"; fig.setAttribute("role", "group"); fig.setAttribute("aria-roledescription", "slide");
      var img = document.createElement("img");
      img.width = 900; img.height = 1600; img.decoding = "async"; img.draggable = false;
      img.sizes = "(max-width: 900px) 92vw, 480px";
      fig.appendChild(img); track.appendChild(fig); imgs.push(img);
      var d = document.createElement("span"); dots.appendChild(d);
    });
    function load(i) {
      if (i < 0 || i >= imgs.length) return;
      var img = imgs[i]; if (img.getAttribute("src")) return;
      var b = "assets/rooms/" + room + "/" + pad(i + 1);
      img.srcset = b + "-540.webp 540w, " + b + "-900.webp 900w";
      img.src = b + "-540.webp";
    }
    function texts() {
      imgs.forEach(function (img, i) {
        var s = slides[i], t = en() ? s[2] : s[1];
        img.alt = t;
        img.parentNode.setAttribute("aria-label", (i + 1) + " / " + slides.length);
      });
      prev.setAttribute("aria-label", i18n.t("lb.prev")); next.setAttribute("aria-label", i18n.t("lb.next"));
      update();
    }
    function update() {
      var s = slides[idx];
      capEl.textContent = en() ? s[2] : s[1];
      kindEl.textContent = KIND[s[0]][en() ? 1 : 0];
      countEl.textContent = (idx + 1) + " / " + slides.length;
      for (var i = 0; i < dots.children.length; i++) dots.children[i].classList.toggle("is-active", i === idx);
    }
    function go(i) {
      var n = slides.length; i = (i + n) % n;
      load(i); load(i + 1);
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce.matches ? "auto" : "smooth" });
    }
    var raf = 0;
    track.addEventListener("scroll", function () {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0;
        var i = Math.round(track.scrollLeft / (track.clientWidth || 1));
        if (i !== idx && i >= 0 && i < slides.length) { idx = i; update(); load(i - 1); load(i); load(i + 1); }
      });
    }, { passive: true });
    prev.addEventListener("click", function () { go(idx - 1); });
    next.addEventListener("click", function () { go(idx + 1); });
    gal.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); go(idx + 1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); go(idx - 1); }
    });
    window.addEventListener("resize", function () { track.scrollTo({ left: idx * track.clientWidth, behavior: "auto" }); }, { passive: true });
    function start() { if (started) return; started = true; load(0); load(1); }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (es) { if (es.some(function (e) { return e.isIntersecting; })) { start(); io.disconnect(); } }, { rootMargin: "400px 0px" });
      io.observe(gal);
    } else start();
    texts();
    i18n.onChange(texts);
  });
})();
