/* Shared by every page: header, footer, icons, cart, windows, cards. */
(function () {
  "use strict";
  var CFG = window.RB_CONFIG, C = window.RB_CATALOG, RB = window.RB = {}, IMG = "assets/img/";
  var $ = RB.$ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = RB.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = RB.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var money = RB.money = function (n) { return "₦" + Math.round(n).toLocaleString("en-NG"); };
  /* "[Still waiting]" values from config.js are never shown to a visitor */
  RB.known = function (v) { return /^\s*\[/.test(v || "") ? "" : v || ""; };
  RB.plural = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };

  /* ---------- icons: one line weight, drawn here ---------- */
  var I = {
    search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.6 15.6 4.9 4.9"/>',
    bag: '<path d="M5.2 8h13.6l1 12.2H4.2z"/><path d="M8.6 10.6V7.2a3.4 3.4 0 0 1 6.8 0v3.4"/>',
    menu: '<path d="M4 7.5h16M4 12.5h16M4 17.5h10"/>', close: '<path d="m6 6 12 12M18 6 6 18"/>',
    plus: '<path d="M12 5.5v13M5.5 12h13"/>', minus: '<path d="M5.5 12h13"/>', check: '<path d="m5.5 12.6 4.3 4.3 8.8-9.6"/>',
    down: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>', back: '<path d="M19 12H5.5M11 6l-6 6 6 6"/>',
    box: '<path d="M4 9.2h16v11H4zM3 6h18v3.4H3zM12 6v14.2"/><path d="M12 6C9.6 6 7.6 5 7.9 3.6 8.2 2.200 11 2.600 12 6c1-3.400 3.800-3.800 4.100-2.400C16.400 5 14.400 6 12 6z"/>',
    basket: '<path d="M3.500 10.500h17l-2 9.500h-13zM7 10.500a5 7 0 0 1 10 0M8.500 13.500l.6 4M12 13.500v4M15.500 13.500l-.6 4"/>',
    card: '<path d="M3.500 6h17v12.500h-17z"/><path d="m3.800 6.500 8.200 6.700 8.200-6.700"/>',
    tag: '<path d="M3.500 11.500V4h7.500l9.500 9.500-7.500 7.500z"/><circle cx="7.600" cy="8.100" r="1.300"/>',
    ribbon: '<path d="M12 9.500C9 5 4 4.500 4 8s5 4 8 1.500c3 2.500 8 2 8-1.500s-5-3-8 1.500zM11 10.500 7.500 20l3-1.500 1.500-6 1.500 6 3 1.500L13 10.500"/>',
    van: '<path d="M2.500 6.500h11.500v10H2.500zM14 10h4l3.500 3.500v3H14z"/><circle cx="7" cy="17.500" r="1.900"/><circle cx="17.200" cy="17.500" r="1.900"/>',
    flower: '<circle cx="12" cy="8.500" r="1.900"/><path d="M12 6.600c-2.400-4.400 2.400-4.400 0 0M13.800 8c4.200-2.600 4.600 1.800 0 1M12.900 10.200c2.800 4-1.600 4.500-1.600 0M10.200 9c-4.500 1.200-4-3.300 0-1M12 11v10M12 17c-3.500.2-4.500-1.500-4.500-3 2.500 0 4.200 1 4.500 3zM12 19c3.200.2 4.200-1.300 4.200-2.700-2.300 0-3.900.9-4.200 2.700z"/>',
    whatsapp: '<path d="M4 20l1.200-4A8.200 8.200 0 1 1 8.300 19z"/><path d="M9 8.300c.8-.8 1.300.3 1.600 1.100.2.600-.6 1-.5 1.400.5 1.200 1.700 2.200 2.900 2.700.500.1.800-.8 1.400-.7.900.3 2 .7 1.300 1.500-2 2.400-8.700-3.400-6.700-6z"/>',
    instagram: '<rect x="4" y="4" width="16" height="16" rx="4.500"/><circle cx="12" cy="12" r="3.600"/><path d="M16.600 7.400h.01"/>',
    phone: '<path d="M5 4.500h4l1.600 4.300-2.200 1.600a11 11 0 0 0 5.200 5.200l1.600-2.200 4.300 1.600v4C12 20.500 3.500 12 5 4.500z"/>',
    bank: '<path d="M3.500 9.500 12 4l8.500 5.500zM5.500 9.500V17M10 9.500V17M14 9.500V17M18.500 9.500V17M3.500 20h17M4.500 17h15"/>',
    pay: '<rect x="3" y="5.500" width="18" height="13" rx="2"/><path d="M3 9.500h18M6.500 15h4"/>', copy: '<path d="M8.500 8.500h11v11h-11z"/><path d="M15.500 8.500v-4h-11v11h4"/>',
    edit: '<path d="M4.500 19.500l1-4L16 5l3 3L8.500 18.500z"/>', trash: '<path d="M5 7h14M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13M10.500 10.500v6M13.500 10.500v6"/>',
    chat: '<path d="M4 5h16v11.500H11L6.500 20v-3.500H4z"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>', pin: '<path d="M12 21c4.500-5 6.500-8 6.500-11a6.500 6.500 0 0 0-13 0c0 3 2 6 6.500 11z"/><circle cx="12" cy="10" r="2.300"/>'
  };
  var icon = RB.icon = function (n, c) { return '<svg class="ic ' + (c || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (I[n] || "") + "</svg>"; };
  var bow = RB.bow = function () {
    return '<svg class="bow" viewBox="0 0 120 84" aria-hidden="true"><path class="t" d="M56 38 34 80l12-3 8 6 9-40zM64 38l22 42-12-3-8 6-9-40z"/><path class="l" d="M58 34C44 8 8-2 8 24c0 24 34 26 50 14zM62 34c14-26 50-36 50-10 0 24-34 26-50 14z"/><path class="s" d="M56 34C44 18 22 12 20 24c0 10 22 14 36 11zM64 34c12-16 34-22 36-10 0 10-22 14-36 11z"/><rect class="k" x="50" y="25" width="20" height="21" rx="7"/></svg>';
  };
  RB.src = function (id) { var p = C.product(id) || C.box(id); return p && /^(https:\/\/|assets\/|data:image\/)/.test(p.img || "") ? p.img : IMG + (id.indexOf("/") > 0 ? id : "products/" + id) + ".webp"; };
  var img = RB.img = function (id, alt, eager) { return '<img src="' + esc(RB.src(id)) + '" alt="' + esc(alt || "") + '" width="800" height="800" decoding="async"' + (eager ? "" : ' loading="lazy"') + ">"; };

  /* ---------- links between pages can carry a choice, e.g. shop.html?cat=perfume ---------- */
  RB.params = function () {
    var q = location.search;
    if (!q) try { var s = JSON.parse(sessionStorage.getItem("rb_q") || "null"); if (s && Date.now() - s.t < 15000 && location.pathname.indexOf(s.p) >= 0) q = s.q; } catch (e) {}
    try { sessionStorage.removeItem("rb_q"); } catch (e) {}
    return new URLSearchParams(q);
  };
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*=".html?"]'); if (!a) return;
    var b = a.getAttribute("href").split("?"); try { sessionStorage.setItem("rb_q", JSON.stringify({ p: b[0], q: "?" + b[1], t: Date.now() })); } catch (x) {}
  });
  RB.wa = function (t) { return "https://wa.me/" + CFG.whatsapp + (t ? "?text=" + encodeURIComponent(t) : ""); };
  RB.store = { get: function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  /* ---------- cart ---------- */
  var ok = function (l) { return l && (l.t === "box" ? C.box(l.c) && Array.isArray(l.it) && (l.it = l.it.filter(function (i) { return i && C.product(i.id); })).length : C.product(l.id)); };
  var cart = RB.cart = {
    all: function () { var v = RB.store.get("rb_cart", []); return Array.isArray(v) ? v.filter(ok) : []; },
    save: function (v) { RB.store.set("rb_cart", v); cart.paint(true); document.dispatchEvent(new CustomEvent("rb:cart")); },
    count: function () { return cart.all().reduce(function (a, l) { return a + C.qty(l.q); }, 0); },
    addItem: function (id, o, q) {
      var v = cart.all(), key = JSON.stringify(o || {}), f = v.find(function (l) { return l.t === "item" && l.id === id && JSON.stringify(l.o || {}) === key; });
      if (f) f.q += q || 1; else v.push({ k: uid(), t: "item", id: id, o: o || {}, q: q || 1 }); cart.save(v);
    },
    addBox: function (b, key) { var v = cart.all(), i = key ? v.findIndex(function (l) { return l.k === key; }) : -1; b.k = key || uid(); if (i >= 0) v[i] = b; else v.push(b); cart.save(v); },
    qty: function (k, d) { var v = cart.all(), l = v.find(function (x) { return x.k === k; }); if (!l) return; l.q = C.qty(l.q) + d; cart.save(v.filter(function (x) { return x.q > 0; })); },
    remove: function (k) { cart.save(cart.all().filter(function (l) { return l.k !== k; })); },
    paint: function (pop) { $$("[data-cart-count]").forEach(function (e) { var n = cart.count(); e.textContent = n; e.hidden = !n; if (pop) { e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); } }); var b = $("[data-open=cart]"); if (b) b.setAttribute("aria-label", "Your cart, " + RB.plural(cart.count(), "item")); }
  };
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  RB.opts = function (o) { return Object.keys(o || {}).map(function (k) { return o[k]; }).join(", "); };
  RB.itemText = function (i) { var p = C.product(i.id), o = RB.opts(i.o); return p.n + (o ? " (" + o + ")" : ""); };

  /* ---------- the open gift box, filled with real photos ---------- */
  RB.tray = function (list, boxId, ribbon, tag) {
    var b = C.box(boxId) || C.BOXES[3], r = CFG.ribbons.find(function (x) { return x.id === ribbon; }) || CFG.ribbons[0], ids = [];
    (list || []).forEach(function (i) { if (C.product(i.id)) ids.push(i.id); });
    var n = Math.min(ids.length, 6), more = ids.length - 6;
    var inner = n ? ids.slice(0, 6).map(function (id, k) { return "<span>" + img(id, C.product(id).n) + (k === 5 && more > 0 ? "<b>+" + more + "</b>" : "") + "</span>"; }).join("") : '<em>Your box is empty.<br>Everything you pick lands here.</em>';
    return '<div class="tray look-' + b.look + '" style="--rib:' + r.hex + '"><div class="tray-in n' + n + '">' + inner + '</div><div class="tray-lip"><i></i>' + bow() + (tag ? '<u class="nametag">' + esc(tag) + "</u>" : "") + "</div></div>";
  };

  /* ---------- cards ---------- */
  RB.card = function (p, q, note) {
    if (p.sold) note = "Sold out";
    return '<article class="card" data-item="' + p.id + '"><button class="card-hit" data-view="' + p.id + '" aria-label="See ' + esc(p.n) + '"></button><div class="pic">' + img(p.id, p.n) + (note ? '<span class="flag">' + esc(note) + "</span>" : "") + '</div><div class="card-t"><h3>' + esc(p.n) + "</h3><p class=\"price\">" + (p.o && p.o.some(function (x) { return x.add; }) ? "From " : "") + money(p.p) + "</p></div>" +
      (p.sold && !q ? "" : q ? '<div class="stepper-q"><button data-less="' + p.id + '" aria-label="One less ' + esc(p.n) + '">' + icon("minus") + "</button><b>" + q + '</b><button data-add="' + p.id + '" aria-label="One more ' + esc(p.n) + '">' + icon("plus") + "</button></div>" : '<button class="add" data-add="' + p.id + '" aria-label="Add ' + esc(p.n) + '">' + icon("plus") + "</button>") + "</article>";
  };
  RB.giftCard = function (g) {
    var l = C.giftLine(g);
    return '<article class="gift"><button class="card-hit" data-gift="' + g.id + '" aria-label="See ' + esc(g.n) + '"></button>' + RB.tray(l.it, l.c, l.rib) + '<div class="gift-t"><h3>' + esc(g.n) + "</h3><p>" + l.it.map(function (i) { return esc(C.product(i.id).n); }).join(", ") + '</p><p class="price">' + money(C.line(l)) + "</p></div></article>";
  };

  /* ---------- windows: centred on computers, full sheet on phones ---------- */
  RB.dialog = function (html, cls, label) {
    var d = document.createElement("dialog"); d.className = "win " + (cls || ""); d.setAttribute("aria-label", label || "Window");
    d.innerHTML = '<button class="win-x" data-close aria-label="Close">' + icon("close") + '</button><div class="win-in">' + html + "</div>";
    document.body.appendChild(d); document.documentElement.classList.add("locked");
    d.addEventListener("click", function (e) { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
    d.addEventListener("close", function () { d.remove(); if (!$("dialog[open]")) document.documentElement.classList.remove("locked"); });
    d.showModal(); return d;
  };
  RB.toast = function (t, link, href) {
    var o = $(".toast"); if (o) o.remove(); var e = document.createElement("div"); e.className = "toast"; e.setAttribute("role", "status");
    e.innerHTML = icon("check") + "<span>" + esc(t) + "</span>" + (link ? (href ? '<a href="' + href + '">' + esc(link) + "</a>" : '<button data-open="cart">' + esc(link) + "</button>") : "");
    document.body.appendChild(e); setTimeout(function () { e.remove(); }, 4200);
  };
  function picker(p, o) {
    return (p.o || []).map(function (x) { return '<fieldset class="opt"><legend>' + esc(x.n) + '</legend><div class="chips">' + x.v.map(function (v) { return '<label class="chip"><input type="radio" name="' + esc(x.n) + '" value="' + esc(v) + '"' + ((o || {})[x.n] === v ? " checked" : "") + "><span>" + esc(v) + "</span></label>"; }).join("") + "</div></fieldset>"; }).join("");
  }
  RB.openItem = function (id, act) {
    var p = C.product(id); if (!p) return; act = act || { label: "Add to cart", go: function (o) { cart.addItem(id, o); RB.toast(p.n + " is in your cart", "View cart"); } };
    var o = C.defaults(id), cat = C.CATS.find(function (c) { return c.id === p.c; });
    var d = RB.dialog('<div class="split"><div class="pic">' + img(id, p.n, true) + '</div><form class="win-t"><p class="soft">' + esc(cat.n) + "</p><h2>" + esc(p.n) + '</h2><p class="price big">' + money(C.unit({ id: id, o: o })) + "</p><p>" + esc(p.d) + "</p>" + picker(p, o) +
      (p.s === 0 ? '<p class="hint">' + icon("van") + "Travels beside the box, so it never takes up space inside.</p>" : "") + '<div class="row"><button class="btn"' + (p.sold ? " disabled" : "") + ">" + (p.sold ? "Sold out" : esc(act.label)) + "</button>" + (act.build === false || p.sold ? "" : '<a class="btn line" href="build.html?add=' + id + '">Put it in a box</a>') + "</div></form></div>", "wide", p.n);
    var f = $("form", d); f.addEventListener("change", function () { new FormData(f).forEach(function (v, k) { o[k] = v; }); $(".price", d).textContent = money(C.unit({ id: id, o: o })); });
    f.addEventListener("submit", function (e) { e.preventDefault(); d.close(); act.go(o); });
  };
  RB.openGift = function (id) {
    var g = C.gift(id); if (!g) return; var l = C.giftLine(g), b = C.box(g.c);
    var d = RB.dialog('<div class="split"><div class="tray-wrap">' + RB.tray(l.it, l.c, l.rib) + '</div><form class="win-t"><h2>' + esc(g.n) + '</h2><p class="price big">' + money(C.line(l)) + "</p><p>" + esc(g.d) + '</p><h3 class="mini">What’s inside</h3><ul class="inside">' + l.it.map(function (i) { return "<li>" + img(i.id, "", true) + "<span>" + esc(RB.itemText(i)) + "</span><b>" + money(C.unit(i)) + "</b></li>"; }).join("") + "<li>" + img(b.id, "", true) + "<span>" + esc(b.n) + "</span><b>" + money(b.p) + '</b></li></ul><label class="fld">Name for the tag <small>(optional)</small><input id="g-name" name="name" maxlength="24" autocomplete="off"></label><label class="fld">Your note <small>(optional)</small><textarea id="g-note" name="note" maxlength="300" rows="3"></textarea></label><div class="row"><button class="btn">Add to cart</button><a class="btn line" href="build.html?gift=' + id + '">Change what’s inside</a></div></form></div>', "wide", g.n);
    $("form", d).addEventListener("submit", function (e) { e.preventDefault(); l.name = this.elements.name.value.trim(); l.note = this.elements.note.value.trim(); d.close(); cart.addBox(l); RB.toast(g.n + " is in your cart", "View cart"); });
  };

  RB.lineHTML = function (l) {
    var box = l.t === "box", t = box ? (l.title || "Your own box") : C.product(l.id).n, ctl = '<div class="line-c"><div class="stepper-q in"><button data-q="' + esc(l.k) + '" data-d="-1" aria-label="One less">' + icon("minus") + "</button><b>" + C.qty(l.q) + '</b><button data-q="' + esc(l.k) + '" data-d="1" aria-label="One more">' + icon("plus") + "</button></div>" + (box ? '<a class="tiny" href="build.html?edit=' + esc(l.k) + '">Edit</a>' : "") + '<button class="tiny" data-rm="' + esc(l.k) + '">Remove</button></div>';
    return '<li class="line">' + (box ? RB.tray(l.it, l.c, l.rib) : '<div class="pic">' + img(l.id, "") + "</div>") + "<div><h3>" + esc(t) + "</h3><p class=\"soft\">" + (box ? l.it.map(function (i) { return esc((C.qty(i.q) > 1 ? C.qty(i.q) + " × " : "") + RB.itemText(i)); }).join(", ") + ". " + esc(C.box(l.c).n) + "." : esc(RB.opts(l.o))) + "</p>" + (box && l.name ? '<p class="soft">Tag: ' + esc(l.name) + "</p>" : "") + (box && l.note ? '<p class="soft">Note: “' + esc(l.note) + "”</p>" : "") + ctl + '</div><b class="price">' + money(C.line(l) * C.qty(l.q)) + "</b></li>";
  };
  RB.cartEvents = function (root, paint) {
    root.addEventListener("click", function (e) { var q = e.target.closest("[data-q]"), r = e.target.closest("[data-rm]"); if (q) cart.qty(q.dataset.q, +q.dataset.d); if (r) cart.remove(r.dataset.rm); if (q || r) paint(); });
  };
  function openCart() {
    var d = RB.dialog('<div class="cart-body"></div>', "side", "Your cart"), b = $(".cart-body", d);
    (function paint(first) {
      var v = cart.all();
      b.innerHTML = "<h2>Your cart</h2>" + (v.length ? '<ul class="lines">' + v.map(RB.lineHTML).join("") + '</ul><div class="cart-f"><p class="sum"><span>Subtotal</span><b>' + money(C.total(v)) + '</b></p><p class="soft">Delivery is added at checkout.</p><a class="btn full" href="checkout.html">Checkout</a></div>' : '<p>Nothing here yet. Start with a box, or pick a gift that’s ready to go.</p><div class="row"><a class="btn" href="build.html">Build your own box</a><a class="btn line" href="gifts.html">See ready gifts</a></div>');
      if (first !== false) RB.cartEvents(b, function () { paint(false); });
    })();
  }
  function openSearch() {
    var d = RB.dialog('<h2>Search</h2><label class="search">' + icon("search") + '<span class="sr">Search gifts</span><input type="search" id="site-q" placeholder="Try “watch” or “for him”" autocomplete="off"></label><div class="found" aria-live="polite"></div>', "wide", "Search"), i = $("input", d), f = $(".found", d);
    var go = function () { var r = RB.find(i.value); f.innerHTML = !i.value.trim() ? '<div class="chips">' + C.CATS.map(function (c) { return '<a class="chip" href="shop.html?cat=' + c.id + '"><span>' + c.n + "</span></a>"; }).join("") + "</div>" : (r.g.length ? '<div class="gifts">' + r.g.map(RB.giftCard).join("") + "</div>" : "") + (r.p.length ? '<div class="grid">' + r.p.map(function (p) { return RB.card(p); }).join("") + "</div>" : "") || '<p>No match for “' + esc(i.value) + "”. Try a simpler word, or <a href=\"" + RB.wa("Hello Ribbon & Bloom, I’m looking for: " + i.value) + '">ask us on WhatsApp</a>.</p>'; };
    i.addEventListener("input", go); i.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); d.close(); } }); go(); i.focus();
  }
  RB.find = function (q) {
    var w = q.toLowerCase().split(/\s+/).filter(function (x) { return x && x !== "for" && x !== "a" && x !== "the"; }), who = function (f) { return f.map(function (x) { return C.WHO.find(function (y) { return y.id === x; }).n; }).join(" "); };
    var hit = function (t) { t = " " + t.toLowerCase(); return w.length && w.every(function (x) { return t.indexOf(" " + x) >= 0; }); };
    return { p: C.PRODUCTS.filter(function (p) { return hit(p.n + " " + p.d + " " + who(p.f) + " " + C.CATS.find(function (c) { return c.id === p.c; }).n); }), g: C.GIFTS.filter(function (g) { return hit(g.n + " " + g.d + " " + who(g.f) + " " + g.o.map(function (o) { return C.OCC.find(function (x) { return x.id === o; }).n; }).join(" ")); }) };
  };

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open],[data-view],[data-gift],[data-add]"); if (!t) return;
    if (t.dataset.open) { var x = $("dialog[open]"); if (x) x.close(); (t.dataset.open === "cart" ? openCart : t.dataset.open === "search" ? openSearch : openMenu)(); return; }
    if (RB.onCard && !t.closest("dialog")) { if (RB.onCard(t)) return; }
    var w = t.closest("dialog"); 
    if (t.dataset.view) { if (w) w.close(); RB.openItem(t.dataset.view); }
    else if (t.dataset.gift) { if (w) w.close(); RB.openGift(t.dataset.gift); }
    else if (t.dataset.add) { var p = C.product(t.dataset.add); if (p.o) { if (w) w.close(); RB.openItem(p.id); } else { cart.addItem(p.id); RB.toast(p.n + " is in your cart", "View cart"); } }
  });

  /* ---------- header and footer ---------- */
  var occ = C.OCC.filter(function (o) { return C.GIFTS.some(function (g) { return g.o.indexOf(o.id) >= 0; }); }), who = C.WHO.filter(function (w) { return C.GIFTS.some(function (g) { return g.f.indexOf(w.id) >= 0; }); }), cats = C.CATS.filter(function (c) { return C.PRODUCTS.some(function (p) { return p.c === c.id; }); });
  var ul = function (h, a) { return "<div><h3>" + h + "</h3><ul>" + a.map(function (x) { return '<li><a href="' + x[1] + '">' + x[0] + "</a></li>"; }).join("") + "</ul></div>"; };
  var occL = occ.map(function (o) { return [o.n, "gifts.html?occ=" + o.id]; }), whoL = who.map(function (o) { return [o.n, "gifts.html?for=" + o.id]; }), catL = cats.map(function (c) { return [c.n, "shop.html?cat=" + c.id]; });
  var page = document.body.dataset.page || "", cur = function (p) { return page === p ? ' aria-current="page"' : ""; };
  var brand = '<a class="brand" href="index.html" aria-label="' + esc(CFG.name) + ', home"><img src="' + IMG + 'brand/monogram.webp" alt="" width="702" height="374"><img class="word" src="' + IMG + 'brand/wordmark.webp" alt="" width="818" height="64"></a>';
  var promo = '<a class="promo" href="build.html">' + img("scenes/red-box", "") + "<span><b>Build it yourself</b>Pick the box, fill it, add their name.</span></a>";
  var head = $("#site-header");
  if (head) {
    head.innerHTML = '<div class="wrap bar"><button class="iconb only-s" data-open="menu" aria-label="Menu">' + icon("menu") + "</button>" + brand + '<nav aria-label="Main"><a href="build.html"' + cur("build") + '>Build your own box</a><div class="mega"><button aria-expanded="false"' + cur("gifts") + ">Ready to gift " + icon("down") + '</button><div class="panel"><div class="wrap">' + ul("By occasion", occL) + ul("By person", whoL) + ul("Everything", [["All ready gifts", "gifts.html"]]) + promo + '</div></div></div><div class="mega"><button aria-expanded="false"' + cur("shop") + ">Shop " + icon("down") + '</button><div class="panel"><div class="wrap">' + ul("Flowers and extras", catL.slice(0, 3)) + ul("To wear and keep", catL.slice(3, 6).concat(catL.slice(9, 10))) + ul("For home, work and play", catL.slice(6, 9).concat(catL.slice(10), [["Shop everything", "shop.html"]])) + promo + '</div></div></div><a href="business.html"' + cur("business") + '>For business</a><a href="about.html"' + cur("about") + '>About</a></nav><div class="acts"><button class="iconb" data-open="search" aria-label="Search">' + icon("search") + '</button><button class="iconb" data-open="cart" aria-label="Your cart">' + icon("bag") + '<span class="count" data-cart-count hidden>0</span></button></div></div>';
    var close = function (x) { $$(".mega", head).forEach(function (m) { if (m !== x) { m.classList.remove("on"); $("button", m).setAttribute("aria-expanded", "false"); } }); };
    $$(".mega", head).forEach(function (m) {
      var b = $("button", m), set = function (v) { close(m); m.classList.toggle("on", v); b.setAttribute("aria-expanded", v); }, tm;
      b.addEventListener("click", function (e) { if (e.detail && matchMedia("(hover:hover)").matches) set(true); else set(!m.classList.contains("on")); });
      m.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { clearTimeout(tm); set(true); } });
      m.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") tm = setTimeout(function () { set(false); }, 180); });
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    document.addEventListener("focusin", function (e) { if (!e.target.closest(".mega")) close(); });
  }
  function openMenu() {
    var sec = function (h, a) { return "<details><summary>" + h + icon("down") + "</summary><ul>" + a.map(function (x) { return '<li><a href="' + x[1] + '">' + x[0] + "</a></li>"; }).join("") + "</ul></details>"; };
    RB.dialog('<nav class="mmenu" aria-label="Menu"><a class="btn full" href="build.html">Build your own box</a>' + sec("Ready to gift", [["All ready gifts", "gifts.html"]].concat(occL, whoL)) + sec("Shop", [["Shop everything", "shop.html"]].concat(catL)) + '<a href="business.html">For business</a><a href="about.html">About</a><a href="faq.html">Questions</a><a href="contact.html">Contact</a><a href="' + RB.wa() + '">' + icon("whatsapp") + "WhatsApp us</a></nav>", "side", "Menu");
  }
  var foot = $("#site-footer");
  if (foot) foot.innerHTML = '<div class="wrap"><div class="foot-a"><img src="' + IMG + 'brand/monogram-light.webp" alt="' + esc(CFG.name) + '" width="702" height="374" loading="lazy"><p>' + esc(CFG.tagline) + '</p></div>' +
    ul("Gifts", [["Build your own box", "build.html"], ["Ready to gift", "gifts.html"], ["Shop everything", "shop.html"], ["For business", "business.html"]]) + ul("Help", [["About us", "about.html"], ["Questions", "faq.html"], ["Delivery and returns", "delivery.html"], ["Contact", "contact.html"]]) +
    '<div><h3>Talk to us</h3><ul><li><a href="' + RB.wa() + '">WhatsApp ' + esc(CFG.phoneDisplay) + "</a></li>" + (CFG.email ? '<li><a href="mailto:' + esc(CFG.email) + '">' + esc(CFG.email) + "</a></li>" : "") + '<li><a href="' + esc(CFG.instagram) + '">Instagram ' + esc(CFG.instagramHandle) + "</a></li><li>" + esc(CFG.address || CFG.city) + '</li></ul></div></div><div class="wrap foot-b"><span>© ' + new Date().getFullYear() + " " + esc(CFG.name) + '</span><span><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a></span></div>';

  $$("[data-cfg]").forEach(function (e) { e.textContent = CFG[e.dataset.cfg] || ""; });
  $$("[data-time]").forEach(function (e) { var z = CFG.delivery.find(function (x) { return x.id === e.dataset.time; }), t = z && RB.known(z.time); if (t) { e.textContent = z.label + ": " + t; e.hidden = false; } });
  $$("[data-wa]").forEach(function (e) { e.href = RB.wa(e.dataset.wa); });
  $$("[data-icon]").forEach(function (e) { e.innerHTML = icon(e.dataset.icon) + e.innerHTML; });
  cart.paint();
  window.addEventListener("storage", function (e) { if (e.key === "rb_cart") cart.paint(); });

  /* sections fade up on scroll; without JS or with reduced motion they are simply visible */
  RB.reveal = function () {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.remove("wait"); o.unobserve(e.target); } }); }, { rootMargin: "0px 0px -8% 0px" });
    $$("main>section").forEach(function (s) { if (s.getBoundingClientRect().top > innerHeight * .9) { s.classList.add("wait"); o.observe(s); } });
  };
  window.addEventListener("load", RB.reveal);
})();
