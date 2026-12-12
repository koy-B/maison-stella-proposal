/* Maison Stella — FR/EN content switch. French lives in the HTML; English lives here. */
(function () {
  "use strict";
  var EN = {
    "skip": "Skip to content",
    "hero.scroll": "Scroll to continue",
    "story.jumpLabel": "Jump to a step of the tour",
    "story.j1": "Pool",
    "story.j2": "Paillotes",
    "story.j3": "Colonnade",
    "story.play": "Play",
    "story.pause": "Pause",
    "rooms.deluxe.photos": "View photos of the Deluxe room",
    "rooms.balcony.photos": "View photos of the double room with balcony",
    "rooms.standard.photos": "View photos of the Le Refuge room",
    "rooms.rateNote": "per night, about €78",
    "rooms.book": "Book this room",
    "img.poolMorning": "Maison Stella’s pool in the early morning, at water level, with the house behind.",
    "img.terracePaillote": "Shaded terrace under a paillote with red armchairs, facing the tropical garden.",
    "img.paillote2": "Thatched paillote in the garden, with the house and pool behind.",
    "img.tower": "Maison Stella’s red façade with its rounded tower and blue balcony.",
    "img.droneArea": "Aerial view of the pool and Avepozo’s coconut palms around Maison Stella.",
    "img.patioAbove": "Maison Stella’s inner patio seen from above, with plants and garden furniture.",
    "gallery.c8": "The pool in the early morning",
    "gallery.c9": "In the shade of the paillote",
    "gallery.c10": "The garden paillote",
    "gallery.c11": "The rounded tower",
    "gallery.c12": "Avepozo from above",
    "gallery.c13": "The patio from above",
    "lb.label": "Maison Stella photos",
    "lb.prev": "Previous photo",
    "lb.next": "Next photo",
    "img.columns": "Maison Stella’s front façade with white columns, blue balconies and palm trees.",
    "img.poolAbove": "View from an upper floor down onto the pool, the lawn with red loungers and the palm trees.",
    "img.facadeGarden": "Red façade with balconies seen from the garden, with a large thatched paillote and tropical plants.",
    "img.restaurant": "Wooden table and red-cushioned chairs under the paillote, facing the garden.",
    "img.drone": "Aerial view of Maison Stella’s façade and balconies above the lawn.",
    "img.paillote": "Open-air dining area under a paillote, with wooden tables and chairs and palm trees.",
    "img.roomWax": "Room with a wooden bed and white sheets, a red armchair and a colourful wax-print wall hanging.",
    "img.storyFallback": "Maison Stella’s terracotta-red and white façade seen from the edge of the pool.",
    "footer.credit": "Photos and videos: Maison Stella.",
    "story.caption": "A single continuous shot filmed at Maison Stella, posted on TikTok @maisonstellalome.",
    "nav.story": "The house", "nav.rooms": "Rooms", "nav.exp": "Experiences", "nav.reviews": "Reviews", "nav.access": "Getting here", "nav.contact": "Contact",
    "cta.book": "Book", "cta.bookStay": "Book a stay", "cta.whatsapp": "Message us on WhatsApp", "cta.rooms": "See the rooms",
    "menu.open": "Open menu", "menu.close": "Close menu",
    "hero.kicker": "Avepozo, a few steps from the beach",
    "hero.title": "A family home, a stone’s throw from the ocean.",
    "hero.lede": "Five rooms, a pool under the palms and two rooftops open to the Atlantic. Twenty-five minutes from Lomé airport, we welcome you as one of the family.",
    "hero.factsLabel": "At a glance",
    "hero.fact1": "Beachfront, Avepozo", "hero.fact2": "10&nbsp;km from the airport", "hero.fact3": "Check-in from 2&nbsp;pm", "hero.fact4": "Staff rated 10/10 on Booking",
    "intro.title": "The soul of a family home, the care of a small hotel.",
    "intro.p1": "Maison Stella began with a simple wish: to give every guest a sincere, refined stay in Lomé. An inner patio, terraces all around, and Avepozo beach a few steps away.",
    "intro.p2": "Here the staff know your name, the chef cooks with what the market brings, and the garden suits a dinner for two as well as a small family celebration.",
    "story.title": "The tour, step by step",
    "story.c1.time": "By the pool", "story.c1.title": "Pool &amp; terracotta façade", "story.c1.text": "You come in through the garden: the clear water of the pool, the lawn, and the red-and-white house with its rounded balconies.",
    "story.c2.time": "Under the palms", "story.c2.title": "Palm trees &amp; thatched paillotes", "story.c2.text": "The path runs under the palms to the thatched paillotes, where guests have lunch and a drink in the shade.",
    "story.c3.time": "Front entrance", "story.c3.title": "Garden &amp; the residence’s colonnade", "story.c3.text": "The tropical garden leads to the front façade, with its white columns and blue balconies.",
    "rooms.title": "Rooms &amp; suites",
    "rooms.lede": "Three categories, all air-conditioned and soundproofed, with a private bathroom, fibre Wi-Fi and linen provided. Breakfast can be added to your stay.",
    "rooms.deluxe.tag": "Our most spacious", "rooms.deluxe.name": "Deluxe with balcony &amp; terrace",
    "rooms.deluxe.desc": "A large bed, a balcony and a private terrace over the patio. Bathtub or shower depending on the room.",
    "rooms.bed.king": "King-size bed", "rooms.bed.double": "Double bed", "rooms.guests2": "2 guests", "rooms.balconyTerrace": "Balcony + terrace", "rooms.balconyOnly": "Balcony", "rooms.ac": "Air conditioning",
    "rooms.perNight": "/ night", "rooms.request": "Ask for this room", "rooms.onRequest": "Rate on request",
    "rooms.balcony.name": "Double with balcony", "rooms.balcony.desc": "A balcony for morning coffee, with the terrace and patio to share.",
    "rooms.standard.name": "Standard double", "rooms.standard.desc": "The essentials, done well: desk, flat-screen TV, kettle and private shower.",
    "rooms.note": "Published rate for the Deluxe room; rates for the other categories will be confirmed by Maison Stella. Check-in from 2&nbsp;pm, check-out until noon.",
    "exp.title": "What brings people here",
    "exp.pool.title": "A pool shared by only a few rooms", "exp.pool.text": "Surrounded by greenery, open all year, with its own pool bar. Never crowded, always a free lounger.",
    "exp.garden.title": "The garden, from lunch to the last drink", "exp.garden.text": "The chef cooks African and international menus. In the evening the bar serves cocktails under the pergola, and the garden can host your small private events.",
    "exp.servicesLabel": "Services",
    "svc.pool": "Private pool", "svc.pool.t": "Open all year, pool bar.",
    "svc.roof": "Two sea-view rooftops", "svc.roof.t": "For sunrise and sunset.",
    "svc.chef": "Chef &amp; restaurant", "svc.chef.t": "African and international cuisine, tailored menus.",
    "svc.wifi": "Fibre Wi-Fi", "svc.wifi.t": "In rooms and shared spaces, with a work area.",
    "svc.garden": "Tropical garden &amp; events", "svc.garden.t": "Private dinners, birthdays, family gatherings.",
    "svc.shuttle": "Airport shuttle", "svc.shuttle.t": "On request, extra charge. Free private parking.",
    "gallery.title": "A few corners of the house", "gallery.lede": "The patio, the balconies, the paillotes and the pool, just as they are.",
    "gallery.c1": "The inner patio", "gallery.c2": "The façade from above", "gallery.c3": "A balcony at sunset", "gallery.c4": "Lunch under the paillote", "gallery.c5": "The garden and its large paillote", "gallery.c6": "The pool from upstairs", "gallery.c7": "The colonnaded façade",
    "reviews.title": "What our guests say", "reviews.lede": "Public ratings, with their source. The staff come up in almost every review.",
    "reviews.google": "14 reviews", "reviews.booking": "Staff 10/10, value for money 10/10", "reviews.airbnb": "Host profile, 2 ratings",
    "reviews.q1": "business trip, Booking.com, 10/10", "reviews.q2": "United States, Booking.com, 10/10", "reviews.q3name": "Guest from New Zealand", "reviews.q3": "Booking.com, 10/10",
    "reviews.note": "Ratings collected on 11&nbsp;December&nbsp;2026 from Google, Booking.com and Airbnb.",
    "access.title": "Getting to Maison Stella",
    "access.f1": "Gnassingbé Eyadema Airport: 10&nbsp;km, about 27&nbsp;min", "access.f2": "Avepozo beach a few steps away, just before Coco Beach",
    "access.f3": "Check-in from 2&nbsp;pm, check-out until noon, 24-hour reception", "access.f4": "Flooz, T-Money, Visa / Mastercard and PayPal",
    "access.maps": "Directions in Google Maps", "access.osm": "View on OpenStreetMap", "access.mapLabel": "Simplified location map",
    "access.mapCaption": "Indicative map. The exact address will be confirmed with Maison Stella.",
    "faq.title": "Frequently asked questions",
    "faq.q1": "Is breakfast included?", "faq.a1": "A buffet or continental breakfast is served every morning. Depending on your rate it is included or available as an extra; we state it in your confirmation.",
    "faq.q2": "How can I pay?", "faq.a2": "By Mobile Money (Flooz, T-Money), Visa or Mastercard via FedaPay, or PayPal for international payments in euros.",
    "faq.q3": "Do you offer an airport shuttle?", "faq.a3": "Yes, on request and for an extra charge. Add your flight number to your message and we will arrange the pick-up.",
    "faq.q4": "Can we host an event in the garden?", "faq.a4": "The tropical garden hosts private dinners and small receptions. Write to us with the date and number of guests for a quote.",
    "faq.q5": "Are pets allowed?", "faq.a5": "Please contact us before booking and we will confirm the conditions.",
    "contact.title": "Plan your stay", "contact.lede": "Tell us your dates: we usually reply within the hour, in French or English.", "contact.call": "Call the front desk",
    "form.name": "Full name", "form.namePh": "Ama Mensah…", "form.email": "Email", "form.emailPh": "you@example.com…", "form.phone": "Phone / WhatsApp",
    "form.arrival": "Check-in", "form.departure": "Check-out", "form.guests": "Guests", "form.room": "Preferred room", "form.roomAny": "No preference",
    "form.message": "Message (optional)", "form.messagePh": "Arrival time, shuttle, special occasion…",
    "form.submit": "Prepare my request", "form.hint": "Your request opens in WhatsApp, ready to send. Nothing is sent without your say-so.",
    "modal.title": "Your stay", "modal.close": "Close", "modal.send": "Continue on WhatsApp", "modal.airbnb": "Book via Airbnb",
    "footer.visit": "Find us", "footer.open": "Front desk open 24/7", "footer.contact": "Contact", "footer.follow": "Follow the house",
    "img.hero": "Lawn and pool edge at Maison Stella, with a thatched paillote, a red parasol and the red house with balconies.",
    "img.deluxe": "Large bright room with tiled floor, a big wooden bed, a beige armchair and two windows.",
    "img.balcony": "Covered balcony with two red armchairs at sunset, a glass railing and palm trees in the distance.",
    "img.standard": "“Le Refuge” room with a white bed, wall-mounted TV, dark wooden wardrobe and red armchair.",
    "img.pool": "Turquoise pool edged with lawn, with the house’s red façade and balconies in the background.",
    "img.patio": "Bright inner patio with a red sofa and armchairs, a wooden coffee table and a large potted plant."
  };
  // Strings used only by scripts (both languages).
  var JS = {
    fr: {
      "err.name": "Indiquez votre nom pour que l’équipe sache qui accueillir.",
      "err.contact": "Ajoutez un e-mail ou un numéro de téléphone pour qu’on puisse vous répondre.",
      "err.email": "Cet e-mail semble incomplet, par exemple ama@exemple.com.",
      "err.in": "Choisissez une date d’arrivée.",
      "err.past": "La date d’arrivée est déjà passée.",
      "err.out": "Choisissez une date de départ après l’arrivée.",
      "ok.ready": "Votre demande est prête. Envoyez-la sur WhatsApp, ou par e-mail si vous préférez.",
      "ok.wa": "Envoyer sur WhatsApp", "ok.mail": "Envoyer par e-mail",
      "nights.one": "nuit", "nights.many": "nuits", "summary": "{n} {nights}, {g} voyageur(s), {room}.",
      "wa.hello": "Bonjour Maison Stella, je souhaite réserver un séjour.",
      "wa.room": "Chambre", "wa.dates": "Dates", "wa.guests": "Voyageurs", "wa.name": "Nom", "wa.contact": "Contact", "wa.msg": "Message", "wa.to": "au",
      "wa.default": "Bonjour Maison Stella, je souhaite connaître vos disponibilités.",
      "lang.switch": "Switch to English", "story.play": "Lecture", "story.pause": "Pause", "lb.count": "{i} sur {n}", "menu.open": "Ouvrir le menu", "menu.close": "Fermer le menu",
      "mail.subject": "Demande de séjour"
    },
    en: {
      "err.name": "Add your name so the team knows who to welcome.",
      "err.contact": "Add an email or phone number so we can reply.",
      "err.email": "This email looks incomplete, for example ama@example.com.",
      "err.in": "Choose a check-in date.",
      "err.past": "This check-in date has already passed.",
      "err.out": "Choose a check-out date after check-in.",
      "ok.ready": "Your request is ready. Send it on WhatsApp, or by email if you prefer.",
      "ok.wa": "Send on WhatsApp", "ok.mail": "Send by email",
      "nights.one": "night", "nights.many": "nights", "summary": "{n} {nights}, {g} guest(s), {room}.",
      "wa.hello": "Hello Maison Stella, I would like to book a stay.",
      "wa.room": "Room", "wa.dates": "Dates", "wa.guests": "Guests", "wa.name": "Name", "wa.contact": "Contact", "wa.msg": "Message", "wa.to": "to",
      "wa.default": "Hello Maison Stella, I would like to check your availability.",
      "lang.switch": "Passer en français", "story.play": "Play", "story.pause": "Pause", "lb.count": "{i} of {n}", "menu.open": "Open menu", "menu.close": "Close menu",
      "mail.subject": "Stay request"
    }
  };

  var FR = {}, FR_ATTR = {};
  var nodes = document.querySelectorAll("[data-i18n]");
  nodes.forEach(function (el) { var k = el.getAttribute("data-i18n"); if (!(k in FR)) FR[k] = el.innerHTML; });
  var attrNodes = document.querySelectorAll("[data-i18n-attr]");
  attrNodes.forEach(function (el) {
    el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
      var p = pair.split(":"); var k = p[1].trim();
      if (!(k in FR_ATTR)) FR_ATTR[k] = el.getAttribute(p[0].trim()) || "";
    });
  });

  var listeners = [];
  var state = { lang: "fr" };

  function apply(lang) {
    state.lang = lang === "en" ? "en" : "fr";
    var en = state.lang === "en";
    document.documentElement.lang = state.lang;
    nodes.forEach(function (el) { var k = el.getAttribute("data-i18n"); var v = en ? EN[k] : FR[k]; if (v != null) el.innerHTML = v; });
    attrNodes.forEach(function (el) {
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":"); var a = p[0].trim(), k = p[1].trim();
        var v = en ? EN[k] : FR_ATTR[k]; if (v != null) el.setAttribute(a, v.replace(/&nbsp;/g, "\u00a0").replace(/&amp;/g, "&"));
      });
    });
    document.querySelectorAll("[data-lang-current]").forEach(function (el) { el.textContent = en ? "EN" : "FR"; });
    document.querySelectorAll("[data-lang-other]").forEach(function (el) { el.textContent = en ? "FR" : "EN"; });
    document.querySelectorAll("[data-lang-toggle]").forEach(function (el) { el.setAttribute("aria-label", JS[state.lang]["lang.switch"]); });
    document.title = en ? "Maison Stella — Beachfront boutique residence in Avepozo, Lomé" : "Maison Stella — Résidence de charme en bord de mer à Avepozo, Lomé";
    try { localStorage.setItem("ms-lang", state.lang); } catch (e) {}
    var url = new URL(window.location.href);
    if (en) url.searchParams.set("lang", "en"); else url.searchParams.delete("lang");
    try { history.replaceState(null, "", url.pathname + url.search + url.hash); } catch (e) {}
    listeners.forEach(function (fn) { fn(state.lang); });
  }

  function initial() {
    var q = new URLSearchParams(window.location.search).get("lang");
    if (q === "en" || q === "fr") return q;
    try { var s = localStorage.getItem("ms-lang"); if (s) return s; } catch (e) {}
    return "fr";
  }

  window.MS_I18N = {
    get lang() { return state.lang; },
    t: function (k) { return (JS[state.lang] && JS[state.lang][k]) || JS.fr[k] || k; },
    text: function (k) { var v = state.lang === "en" ? EN[k] : FR[k]; return (v || "").replace(/&nbsp;/g, "\u00a0").replace(/&amp;/g, "&").replace(/<[^>]+>/g, ""); },
    set: apply,
    onChange: function (fn) { listeners.push(fn); }
  };

  document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () { apply(state.lang === "en" ? "fr" : "en"); });
  });
  var start = initial();
  if (start !== "fr") apply(start); else document.querySelectorAll("[data-lang-toggle]").forEach(function (el) { el.setAttribute("aria-label", JS.fr["lang.switch"]); });
})();
