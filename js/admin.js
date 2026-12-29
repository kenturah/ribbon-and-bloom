/* The owner's dashboard: orders, products, ready gifts, packaging and shop details. */
(function () {
  "use strict";
  var DB = window.RB_DB, C = window.RB_CATALOG, CFG = window.RB_CONFIG, $ = RB.$, $$ = RB.$$, esc = RB.esc, money = RB.money, icon = RB.icon, app = $("#app");
  var D = null, O = [], me = {}, tab = "", F = { orders: "open", oq: "", pq: "", cat: "", show: "" }, timer = null;
  var TABS = [["orders", "Orders", "bag"], ["products", "Products", "tag"], ["gifts", "Ready gifts", "box"], ["packaging", "Packaging", "basket"], ["details", "Shop details", "edit"]];
  var STATE = { "new": "New", confirmed: "Confirmed", out: "On the way", delivered: "Delivered", cancelled: "Cancelled" }, PAY = { whatsapp: "WhatsApp", bank: "Bank transfer", paystack: "Paystack" };
  var by = function (l, id) { return l.find(function (x) { return x.id === id; }); };
  var num = function (v) { v = String(v).replace(/[₦,\s]/g, ""); return /^\d{1,8}$/.test(v) ? +v : null; };
  var fmt = function (n) { return n == null || n === "" ? "" : Number(n).toLocaleString("en-NG"); };
  var pic = function (r) { return /^(https:\/\/|assets\/|data:image\/)/.test(r.image || "") ? '<img src="' + esc(r.image) + '" alt="" loading="lazy">' : ""; };
  var total = function (o) { return o.subtotal + (o.delivery_fee || 0); };
  var intl = function (p) { p = String(p).replace(/\D/g, ""); return p.charAt(0) === "0" ? "234" + p.slice(1) : p; };
  var sync = function () { C.use(JSON.parse(JSON.stringify(D))); };
  function trouble(e) { if (e.code === "signed_out") { login("You’ve been signed out. Please sign in again."); return "You’ve been signed out."; } return e.code === "offline" || e.code === "full" || e.code === "denied" ? e.message : e.code === "42501" ? "Your login isn’t allowed to change that." : "That didn’t save. Please try again."; }

  /* ---------- signing in ---------- */
  function login(msg) {
    clearInterval(timer); $$("dialog").forEach(function (d) { d.close(); }); document.title = "Sign in | Ribbon & Bloom";
    app.innerHTML = '<main class="login"><form novalidate><img src="assets/img/brand/monogram.webp" alt="Ribbon &amp; Bloom" width="702" height="374"><h1>Dashboard</h1><label class="fld">Email<input name="email" type="email" autocomplete="username"></label><label class="fld">Password<input name="password" type="password" autocomplete="current-password"></label><p class="err" role="alert">' + esc(msg || "") + '</p><button class="btn full" style="margin-top:12px">Sign in</button><p class="hint">Forgotten your password? Ask your web developer to set a new one.</p></form></main>';
    var f = $("form", app); f.addEventListener("submit", function (e) {
      e.preventDefault(); var b = $(".btn", f), er = $(".err", f), m = f.elements.email.value.trim(), p = f.elements.password.value; if (!m || !p) { er.textContent = "Please fill in both boxes."; return; }
      b.disabled = true; er.textContent = "";
      DB.signIn(m, p).then(open).catch(function (x) { b.disabled = false; er.textContent = x.code === "offline" ? x.message : x.code === "not_owner" ? "This login isn’t allowed to use the dashboard." : x.status === 429 ? "Too many tries. Wait a few minutes, then try again." : x.status === 400 ? "That email and password don’t match." : "We couldn’t sign you in. Please try again."; if (x.code === "not_owner") DB.signOut(); });
    });
  }
  function open() {
    return DB.user().then(function (u) { me = u; return Promise.all([DB.load(), DB.orders()]); }).then(function (r) {
      D = r[0]; O = r[1]; sync(); shell(); clearInterval(timer);
      timer = setInterval(function () { if (!document.hidden) refresh(); }, 45000);
    });
  }
  function refresh(say) {
    return DB.orders().then(function (v) {
      var fresh = v.filter(function (o) { return !O.some(function (x) { return x.ref === o.ref; }); }); O = v; badge();
      if (tab === "orders" && !$("dialog[open]")) paintOrders(); if (fresh.length) RB.toast(fresh.length > 1 ? fresh.length + " new orders" : "New order from " + fresh[0].name); else if (say) RB.toast("Orders are up to date");
    }).catch(function (e) { if (e.code === "signed_out") trouble(e); else if (say) RB.toast(e.message); });
  }

  /* ---------- the frame ---------- */
  function shell() {
    app.innerHTML = '<div class="shell"><nav class="rail" aria-label="Dashboard"><img src="assets/img/brand/monogram-light.webp" alt="Ribbon &amp; Bloom" width="702" height="374">' + TABS.map(function (t) { return '<a href="#' + t[0] + '" data-tab="' + t[0] + '">' + icon(t[2]) + "<span>" + t[1] + "</span></a>"; }).join("") + '<a class="push" href="index.html" target="_blank" rel="noopener">' + icon("flower") + "<span>See the shop</span></a>" + (DB.on ? '<button data-out>' + icon("back") + "<span>Sign out</span></button>" : "") + '</nav><main class="desk" id="main"></main></div>';
    var a = $("[data-tab=orders]"); a.insertAdjacentHTML("beforeend", '<b class="dot" hidden></b>'); badge(); go();
  }
  function badge() { var n = O.filter(function (o) { return o.status === "new"; }).length, d = $(".dot"); if (d) { d.textContent = n; d.hidden = !n; d.setAttribute("aria-label", n + " new"); } document.title = (n ? "(" + n + ") " : "") + "Dashboard | Ribbon & Bloom"; }
  function go() { if (!D || !$("#main")) return; tab = TABS.some(function (t) { return "#" + t[0] === location.hash; }) ? location.hash.slice(1) : "orders"; $$("[data-tab]").forEach(function (a) { if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); }); VIEW[tab](); window.scrollTo(0, 0); }
  function page(h, p, btn, body) {
    $("#main").innerHTML = (DB.on ? "" : '<div class="practice"><span>Practice mode. Try anything: only this browser sees the changes.</span><button data-reset>Reset practice data</button></div>') + '<header class="top"><div><h1>' + h + "</h1>" + (p ? "<p>" + p + "</p>" : "") + "</div>" + (btn || "") + "</header>" + body;
  }
  window.addEventListener("hashchange", go);
  function ask(h, p, yes, act) { var d = RB.dialog("<h2>" + esc(h) + "</h2><p>" + esc(p) + '</p><p class="err" role="alert"></p><div class="acts-b"><button class="btn" data-yes>' + esc(yes) + '</button><button class="btn line" data-close>Keep it</button></div>', "", h); $("[data-yes]", d).addEventListener("click", function () { var b = this; b.disabled = true; Promise.resolve().then(act).then(function () { d.close(); }, function (e) { b.disabled = false; $(".err", d).textContent = trouble(e); }); }); }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-out],[data-reset],[data-refresh]"); if (!t) return;
    if (t.dataset.out != null) DB.signOut().then(function () { D = null; O = []; login(); });
    if (t.dataset.reset != null) ask("Reset practice data?", "This clears every practice change and practice order in this browser.", "Reset", function () { DB.reset(); location.reload(); });
    if (t.dataset.refresh != null) refresh(true);
  });

  /* an editing window that won't throw typing away by accident */
  function editor(html, label, save) {
    var d = RB.dialog(html, "wide", label), f = $("form", d), dirty = false; d.dirty = function () { dirty = true; };
    var leave = function () { return !dirty || window.confirm("Leave without saving your changes?"); };
    f.noValidate = true; f.addEventListener("input", d.dirty); f.addEventListener("change", d.dirty);
    d.addEventListener("click", function (e) { if ((e.target === d || e.target.closest("[data-close]")) && !leave()) { e.stopImmediatePropagation(); } }, true);
    d.addEventListener("cancel", function (e) { if (e.target === d && !leave()) e.preventDefault(); });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var b = $("[data-save]", f), er = $(".form-err", f), t = b.textContent; er.textContent = ""; b.disabled = true; b.textContent = "Saving…";
      Promise.resolve().then(save).then(function () { dirty = false; d.close(); }, function (x) { b.disabled = false; b.textContent = t; er.textContent = x.say || trouble(x); if (x.el) x.el.focus(); });
    });
    return d;
  }
  function stop(say, el) { var e = new Error(say); e.say = say; e.el = el; return e; }
  var ticks = function (name, list, on) { return '<div class="chips">' + list.map(function (x) { return '<label class="chip"><input type="checkbox" name="' + name + '" value="' + x.id + '"' + ((on || []).indexOf(x.id) >= 0 ? " checked" : "") + "><span>" + esc(x.n) + "</span></label>"; }).join("") + "</div>"; };
  var ticked = function (f, name) { return $$('[name="' + name + '"]:checked', f).map(function (i) { return i.value; }); };
  var toggle = function (name, on, h, p) { return '<label class="toggle"><input type="checkbox" role="switch" name="' + name + '"' + (on ? " checked" : "") + "><span>" + h + (p ? "<small>" + p + "</small>" : "") + "</span></label>"; };
  var naira = function (name, v, label) { return '<span class="naira"><input name="' + name + '" inputmode="numeric" autocomplete="off" value="' + fmt(v) + '"' + (label ? ' aria-label="' + esc(label) + '"' : "") + "></span>"; };
  document.addEventListener("focusout", function (e) { if (e.target.closest && e.target.closest(".naira")) { var n = num(e.target.value); if (n != null) e.target.value = fmt(n); } });

  /* ---------- orders ---------- */
  var when = function (t) { var d = new Date(t), n = new Date(), time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); return d.toDateString() === n.toDateString() ? "Today, " + time : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: d.getFullYear() === n.getFullYear() ? undefined : "numeric" }) + ", " + time; };
  var day = function (t) { return new Date(t + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long" }); };
  var LISTS = { open: ["To do", function (o) { return ["new", "confirmed", "out"].indexOf(o.status) >= 0; }], "new": ["New"], confirmed: ["Confirmed"], out: ["On the way"], delivered: ["Delivered"], cancelled: ["Cancelled"], all: ["All", function () { return true; }] };
  var inList = function (k) { return LISTS[k][1] || function (o) { return o.status === k; }; };
  function orders() {
    page("Orders", "", '<button class="btn line" data-refresh>Check for new orders</button>', '<div class="stats" id="stats"></div><div class="filters"><label class="search">' + icon("search") + '<span class="sr">Search orders</span><input type="search" id="oq" placeholder="Name, phone or order number" value="' + esc(F.oq) + '"></label><div class="chips scrollx" id="olist"></div></div><ul class="rows" id="orows"></ul>');
    $("#oq").addEventListener("input", function () { F.oq = this.value; paintOrders(); }); paintOrders();
  }
  function paintOrders() {
    var n = new Date(), month = O.filter(function (o) { var d = new Date(o.created_at); return o.paid && o.status !== "cancelled" && d.getMonth() === n.getMonth() && d.getFullYear() === n.getFullYear(); });
    var st = [[O.filter(inList("new")).length, "new"], [O.filter(function (o) { return o.status === "confirmed" || o.status === "out"; }).length, "to deliver"], [O.filter(function (o) { return !o.paid && o.status !== "cancelled"; }).length, "not paid yet"], [money(month.reduce(function (a, o) { return a + total(o); }, 0)), "paid orders this month"]];
    $("#stats").innerHTML = st.map(function (s) { return "<div><b>" + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("");
    $("#olist").innerHTML = Object.keys(LISTS).map(function (k) { return '<button class="chip" data-list="' + k + '" aria-pressed="' + (F.orders === k) + '">' + LISTS[k][0] + " " + O.filter(inList(k)).length + "</button>"; }).join("");
    var q = F.oq.trim().toLowerCase(), dig = q.replace(/\D/g, ""), v = O.filter(function (o) { return q ? (o.ref + " " + o.name + " " + o.receiver).toLowerCase().indexOf(q) >= 0 || (dig.length > 3 && intl(o.phone).indexOf(intl(dig)) >= 0) : inList(F.orders)(o); });
    $("#orows").innerHTML = v.length ? v.map(function (o) { return '<li><button class="orow" data-order="' + esc(o.ref) + '"><span><b>' + esc(o.name) + "</b><small>" + esc(o.ref) + ", " + when(o.created_at) + '</small></span><span class="what"><small>' + esc(o.lines.map(function (l) { return (l.q > 1 ? l.q + " × " : "") + l.name; }).join(", ")) + "</small><small>" + (o.wanted ? "For " + day(o.wanted) + ". " : "") + (o.paid ? "Paid" : "Not paid") + '</small></span><span class="amt">' + money(total(o)) + '</span><span class="state ' + o.status + '">' + STATE[o.status] + "</span></button></li>"; }).join("") : '<li class="none-yet"><h3>' + (O.length ? "Nothing here" : "No orders yet") + "</h3><p>" + (O.length ? "Try another list, or clear the search." : DB.on ? "Every order placed at checkout lands here." : "Open the shop in this browser and place a test order. It will show up here.") + "</p></li>";
  }
  function openOrder(ref) {
    var o = O.find(function (x) { return x.ref === ref; }); if (!o) return; var z = CFG.delivery.find(function (x) { return x.id === o.zone; }), fact = function (a, b) { return b ? "<dt>" + a + "</dt><dd>" + b + "</dd>" : ""; };
    var say = "Hello " + o.name + ", this is Ribbon & Bloom about your order " + o.ref + ".";
    var d = editor('<h2>' + esc(o.name) + '</h2><p class="soft">' + esc(o.ref) + ", " + when(o.created_at) + '</p><div class="row" style="margin:14px 0 4px"><a class="btn" href="https://wa.me/' + esc(intl(o.phone)) + "?text=" + encodeURIComponent(say) + '" target="_blank" rel="noopener">' + icon("whatsapp") + 'Message them</a><a class="btn line" href="tel:' + esc(o.phone.replace(/[^\d+]/g, "")) + '">' + icon("phone") + 'Call</a></div><div class="split"><div><h3 class="sub">What to pack</h3>' + o.lines.map(function (l) {
      return '<div class="oline"><div><span>' + (l.q > 1 ? l.q + " × " : "") + esc(l.name) + "</span><span>" + money(l.price * l.q) + "</span></div>" + (l.t === "box" ? "<ul>" + l.items.map(function (i) { return "<li>" + (i.q > 1 ? i.q + " × " : "") + esc(i.name) + (i.choices ? " (" + esc(i.choices) + ")" : "") + "</li>"; }).join("") + "<li>" + esc(l.box) + ", " + esc(((CFG.ribbons.find(function (r) { return r.id === l.ribbon; }) || {}).name || l.ribbon || "").toLowerCase()) + "</li></ul>" + (l.tag ? "<q>Tag: " + esc(l.tag) + "</q>" : "") + (l.note || l.from ? "<q>" + esc(l.note) + (l.from ? "\nFrom: " + esc(l.from) : "") + "</q>" : "") : l.choices ? "<ul><li>" + esc(l.choices) + "</li></ul>" : "") + "</div>";
    }).join("") + '<p class="sum"><span>Items</span><b>' + money(o.subtotal) + '</b></p><p class="sum t"><span>Total</span><span id="ototal"></span></p>' + (o.quote != null && o.quote !== o.subtotal + (o.delivery_fee || 0) && o.status === "new" ? '<p class="note-q soft">The customer saw ' + money(o.quote) + " when they ordered, because a price changed.</p>" : "") + '<h3 class="sub">Where it’s going</h3><dl class="facts">' + fact("Hand to", esc(o.receiver)) + fact("Address", esc(o.address)) + fact("Area", esc(z ? z.label : o.zone)) + fact("Wanted on", o.wanted ? day(o.wanted) : "") + fact("They said", esc(o.extra)) + '</dl><h3 class="sub">Who ordered</h3><dl class="facts">' + fact("Phone", esc(o.phone)) + fact("Email", esc(o.email)) + fact("Paying by", PAY[o.pay]) + "</dl></div>" +
      '<form><h3 class="sub">Where it’s up to</h3><div class="chips">' + Object.keys(STATE).map(function (k) { return '<label class="chip"><input type="radio" name="status" value="' + k + '"' + (o.status === k ? " checked" : "") + "><span>" + STATE[k] + "</span></label>"; }).join("") + "</div>" + toggle("paid", o.paid, "Paid", o.pay === "paystack" ? "Check it shows in Paystack." : "Turn on once the money is in the account.") + '<div class="fld">Delivery fee <small>(what you agreed)</small><div style="margin-top:7px">' + naira("fee", o.delivery_fee, "Delivery fee") + '</div></div><label class="fld">Private note <small>(only you see this)</small><textarea name="note" rows="4" maxlength="2000">' + esc(o.staff_note) + '</textarea></label><p class="err form-err" role="alert"></p><div class="acts-b"><button class="btn" data-save>Save</button><button type="button" class="btn line" data-close>Close</button></div></form></div>', "Order " + o.ref, function () {
        var f = $("form", d), fee = f.elements.fee.value.trim(), n = fee === "" ? null : num(fee); if (fee !== "" && n == null) throw stop("The delivery fee should be a number.", f.elements.fee);
        return DB.save("orders", { ref: o.ref, status: f.elements.status.value, paid: f.elements.paid.checked, delivery_fee: n, staff_note: f.elements.note.value }).then(function (r) { Object.assign(o, r); badge(); if (tab === "orders") paintOrders(); RB.toast("Order saved"); });
      });
    var sum = function () { var n = num($("[name=fee]", d).value); $("#ototal", d).textContent = money(o.subtotal + (n || 0)) + (n == null ? " + delivery" : ""); }; $("[name=fee]", d).addEventListener("input", sum); sum();
  }

  /* ---------- products and packaging ---------- */
  function prow(t, r) {
    var tags = [r.hidden && "Hidden", r.sold_out && "Sold out", r.stand_in && "Stand-in photo"].filter(Boolean), cat = r.category ? by(C.CATS, r.category) : null;
    return '<li class="prow' + (r.hidden ? " off" : "") + '" data-id="' + r.id + '">' + (pic(r) || "<img alt=\"\">") + "<div><b>" + esc(r.name) + "</b><small>" + esc(cat ? cat.n : r.description || "") + "</small>" + (tags.length ? '<div class="tagz">' + tags.map(function (x) { return "<i>" + x + "</i>"; }).join("") + "</div>" : "") + "</div>" + naira("p", r.price, "Price of " + r.name) + '<button class="btn line" data-edit="' + t + '" data-id="' + r.id + '" aria-label="Edit ' + esc(r.name) + '" style="min-height:48px;padding:8px 20px">Edit</button><p class="err" role="alert"></p></li>';
  }
  function products() {
    page("Products", "Type a new price and it saves by itself. Tap Edit for everything else.", '<button class="btn" data-edit="products">' + icon("plus") + "Add a product</button>", '<div class="filters"><label class="search">' + icon("search") + '<span class="sr">Search products</span><input type="search" id="pq" placeholder="Search products" value="' + esc(F.pq) + '"></label><select id="pcat" aria-label="Category"><option value="">All categories</option>' + C.CATS.map(function (c) { return '<option value="' + c.id + '">' + esc(c.n) + "</option>"; }).join("") + '</select><select id="pshow" aria-label="Show"><option value="">All products</option><option value="live">On the shop</option><option value="hidden">Hidden</option><option value="sold_out">Sold out</option><option value="stand_in">Stand-in photos</option></select></div><p class="soft" id="pn" role="status" style="margin-bottom:10px"></p><ul class="rows" id="prows"></ul>');
    $("#pcat").value = F.cat; $("#pshow").value = F.show; $("#pq").addEventListener("input", function () { F.pq = this.value; paintProducts(); }); $("#pcat").addEventListener("change", function () { F.cat = this.value; paintProducts(); }); $("#pshow").addEventListener("change", function () { F.show = this.value; paintProducts(); }); prices("products"); paintProducts();
  }
  function paintProducts() {
    var q = F.pq.trim().toLowerCase(), v = D.products.filter(function (p) { return (!F.cat || p.category === F.cat) && (!F.show || (F.show === "live" ? !p.hidden : p[F.show])) && (!q || (p.name + " " + p.description).toLowerCase().indexOf(q) >= 0); });
    $("#pn").textContent = RB.plural(v.length, "product"); $("#prows").innerHTML = v.map(function (p) { return prow("products", p); }).join("") || '<li class="none-yet"><h3>Nothing matches</h3><p>Try another word or category.</p></li>';
  }
  function packaging() { page("Packaging", "The boxes and baskets every gift goes in.", "", '<ul class="rows" id="prows">' + D.packaging.map(function (p) { return prow("packaging", p); }).join("") + "</ul>"); prices("packaging"); }
  function prices(t) {
    $("#prows").addEventListener("change", function (e) {
      var i = e.target.closest(".naira input"); if (!i) return; var li = i.closest("li"), r = by(D[t], li.dataset.id), n = num(i.value), er = $(".err", li), w = i.parentNode; er.textContent = ""; w.classList.remove("ok"); i.removeAttribute("aria-invalid");
      if (!n) { i.setAttribute("aria-invalid", "true"); er.textContent = "Type a price in naira, like 12500."; return; }
      DB.save(t, { id: r.id, price: n }).then(function (x) { Object.assign(r, x); sync(); w.classList.add("ok"); setTimeout(function () { w.classList.remove("ok"); }, 2200); }, function (x) { i.setAttribute("aria-invalid", "true"); er.textContent = trouble(x); });
    });
    $("#prows").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.closest(".naira")) e.target.blur(); });
  }
  function shrink(file) {
    return createImageBitmap(file).catch(function () { throw stop("We couldn’t open that photo. Try a JPG or PNG, or a screenshot of it."); }).then(function (b) {
      var s = Math.min(b.width, b.height), n = Math.min(s, DB.on ? 1000 : 480), c = document.createElement("canvas"); c.width = c.height = n; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, n, n); x.drawImage(b, (b.width - s) / 2, (b.height - s) / 2, s, s, 0, 0, n, n);
      var out = function (t) { return new Promise(function (ok) { c.toBlob(ok, t, .85); }); }; return out("image/webp").then(function (w) { return w && w.type === "image/webp" ? w : out("image/jpeg"); });
    });
  }
  var photoBox = function (r) { return '<div class="photo"><div class="pic">' + pic(r) + '</div><label class="btn line full"><input type="file" accept="image/*" name="photo">' + (r.image ? "Change photo" : "Add a photo") + '</label><p class="err photo-err" role="alert"></p>' + (r.stand_in ? '<p class="soft" style="margin-top:10px">This is a stand-in. Please add your own photo.</p>' : "") + "</div>"; };
  function photoPick(d) {
    var got = { blob: null }; $("[name=photo]", d).addEventListener("change", function () { var f = this.files[0]; if (!f) return; $(".photo-err", d).textContent = ""; shrink(f).then(function (b) { got.blob = b; $(".photo .pic", d).innerHTML = '<img src="' + URL.createObjectURL(b) + '" alt="The new photo">'; }, function (e) { $(".photo-err", d).textContent = e.say || "We couldn’t open that photo."; }); }); return got;
  }
  function optHTML(o) { return '<div class="optbox"><div class="row" style="flex-wrap:nowrap"><input class="on" aria-label="What are they choosing?" placeholder="Colour" maxlength="30" value="' + esc(o.n) + '"><button type="button" class="iconb" data-optx aria-label="Remove this set of choices">' + icon("trash") + '</button></div><div class="ov">' + o.v.map(function (v, i) { return valHTML(v, o.add ? o.add[i] : 0); }).join("") + '</div><button type="button" class="more" data-val style="margin-top:12px">Add another</button></div>'; }
  function valHTML(v, a) { return '<div class="optrow"><input class="vn" aria-label="Choice" placeholder="Pink" maxlength="60" value="' + esc(v || "") + '"><span class="naira"><input class="va" aria-label="Extra price" placeholder="extra" inputmode="numeric" value="' + (a ? fmt(a) : "") + '"></span><button type="button" class="iconb" data-valx aria-label="Remove this choice">' + icon("close") + "</button></div>"; }
  function editProduct(id) {
    var r = id ? by(D.products, id) : { name: "", category: F.cat || "home", price: "", space: 3, suits: [], says: [], description: "", options: [], image: null, stand_in: false, sold_out: false, hidden: false }, photo;
    var d = editor('<h2>' + (id ? "Edit product" : "Add a product") + '</h2><form class="split">' + photoBox(r) + '<div><label class="fld">Name<input name="name" maxlength="80" value="' + esc(r.name) + '"></label><div class="two"><div class="fld">Price<div style="margin-top:7px">' + naira("price", r.price, "Price") + '</div></div><label class="fld">Category<select name="category">' + C.CATS.map(function (c) { return '<option value="' + c.id + '"' + (c.id === r.category ? " selected" : "") + ">" + esc(c.n) + "</option>"; }).join("") + '</select></label></div><label class="fld">Description<textarea name="description" rows="3" maxlength="400">' + esc(r.description) + "</textarea></label>" + toggle("live", !r.hidden, "Show on the shop") + toggle("sold", r.sold_out, "Sold out", "Customers still see it, but can’t buy it.") +
      '<h3 class="sub">Choices</h3><p class="soft" style="margin-bottom:12px">Colours, sizes or scents. Add an extra price only if that choice costs more.</p><div id="opts">' + r.options.map(optHTML).join("") + '</div><button type="button" class="more" data-opt>Add a set of choices</button><h3 class="sub">Help people find it</h3><p class="opt"><b>Who it suits</b></p>' + ticks("suits", C.WHO, r.suits) + '<p class="opt" style="margin-top:16px"><b>What it says</b></p>' + ticks("says", C.FEELINGS, r.says) + '<label class="fld" style="margin-top:20px">Space it takes in a box <small>1 is a hair clip, 9 is a boxed diary set. 0 means it travels beside the box, like flowers.</small><input name="space" type="number" min="0" max="34" value="' + r.space + '"></label><p class="err form-err" role="alert"></p><div class="acts-b"><button class="btn" data-save>' + (id ? "Save" : "Add product") + '</button><button type="button" class="btn line" data-close>Cancel</button>' + (id ? '<button type="button" class="tiny bad" data-del>Delete</button>' : "") + "</div></div></form>", id ? "Edit " + r.name : "Add a product", function () {
        var f = $("form", d), e = f.elements, name = e.name.value.trim(), price = num(e.price.value), space = Math.floor(+e.space.value);
        if (!name) throw stop("Give it a name.", e.name); if (!price) throw stop("Type a price in naira, like 12500.", e.price); if (e.space.value === "" || !(space >= 0 && space <= 34)) throw stop("Space should be between 0 and 34.", e.space);
        if (e.live.checked && !r.image && !photo.blob) throw stop("Add a photo first, or switch off “Show on the shop” and finish it later.");
        var options = $$(".optbox", f).map(function (b) {
          var on = $(".on", b), o = { n: on.value.trim(), v: [] }, add = [], seen = {}; $$(".optrow", b).forEach(function (w) { var v = $(".vn", w).value.trim(), a = $(".va", w).value.trim(), n = a === "" ? 0 : num(a); if (!v) return; if (n == null) throw stop("The extra price for “" + v + "” should be a number.", $(".va", w)); if (seen[v]) throw stop("“" + v + "” is listed twice.", $(".vn", w)); seen[v] = 1; o.v.push(v); add.push(n); });
          if (!o.n && !o.v.length) return null; if (!o.n) throw stop("Say what they’re choosing, like Colour.", on); if (!o.v.length) throw stop("Add at least one choice for " + o.n + ".", on); if (add.some(Boolean)) o.add = add; return o;
        }).filter(Boolean), names = options.map(function (o) { return o.n.toLowerCase(); }); if (names.some(function (n, i) { return names.indexOf(n) !== i; })) throw stop("Two sets of choices have the same name.");
        var row = { id: id || slug(name, D.products), name: name, category: e.category.value, price: price, space: space, suits: ticked(f, "suits"), says: ticked(f, "says"), description: e.description.value.trim(), options: options, sold_out: e.sold.checked, hidden: !e.live.checked };
        if (!id) { row.sort = D.products.reduce(function (a, p) { return Math.max(a, p.sort || 0); }, 0) + 10; row.image = null; row.stand_in = false; }
        return (photo.blob ? DB.photo(row.id, photo.blob).then(function (u) { row.image = u; row.stand_in = false; }) : Promise.resolve()).then(function () { return DB.save("products", row, !id); }).then(function (x) { if (id) Object.assign(r, x); else D.products.push(x); sync(); if (tab === "products") paintProducts(); RB.toast(name + (id ? " saved" : " added")); });
      });
    photo = photoPick(d);
    d.addEventListener("click", function (e) {
      var t = e.target.closest("[data-opt],[data-optx],[data-val],[data-valx],[data-del]"); if (!t) return;
      if (t.dataset.opt != null) { $("#opts", d).insertAdjacentHTML("beforeend", optHTML({ n: "", v: ["", ""] })); $$(".on", d).pop().focus(); d.dirty(); }
      if (t.dataset.optx != null) { t.closest(".optbox").remove(); d.dirty(); }
      if (t.dataset.val != null) { var v = $(".ov", t.parentNode); v.insertAdjacentHTML("beforeend", valHTML()); $$(".vn", v).pop().focus(); d.dirty(); }
      if (t.dataset.valx != null) { t.closest(".optrow").remove(); d.dirty(); }
      if (t.dataset.del != null) { var used = D.gifts.filter(function (g) { return g.items.indexOf(id) >= 0; }).map(function (g) { return g.name; }); ask("Delete " + r.name + "?", (used.length ? "It’s in " + used.join(" and ") + ", so " + (used.length > 1 ? "those gifts" : "that gift") + " will come off the shop too. " : "") + "This can’t be undone. To take it off the shop for a while, hide it instead.", "Delete", function () { return DB.remove("products", id).then(function () { D.products = D.products.filter(function (p) { return p.id !== id; }); sync(); d.remove(); if (tab === "products") paintProducts(); RB.toast(r.name + " deleted"); }); }); }
    });
  }
  function slug(n, list) { var s = n.toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "item", k = s, i = 2; while (by(list, k)) k = s + "-" + i++; return k; }
  function editPack(id) {
    var r = by(D.packaging, id), photo, d = editor('<h2>Edit packaging</h2><form class="split">' + photoBox(r) + '<div><label class="fld">Name<input name="name" maxlength="80" value="' + esc(r.name) + '"></label><div class="fld">Price<div style="margin-top:7px">' + naira("price", r.price, "Price") + '</div></div><label class="fld">Description<input name="description" maxlength="200" value="' + esc(r.description) + '"></label><p class="err form-err" role="alert"></p><div class="acts-b"><button class="btn" data-save>Save</button><button type="button" class="btn line" data-close>Cancel</button></div></div></form>', "Edit " + r.name, function () {
      var e = $("form", d).elements, name = e.name.value.trim(), price = num(e.price.value); if (!name) throw stop("Give it a name.", e.name); if (!price) throw stop("Type a price in naira, like 4500.", e.price); var row = { id: id, name: name, price: price, description: e.description.value.trim() };
      return (photo.blob ? DB.photo(id, photo.blob).then(function (u) { row.image = u; row.stand_in = false; }) : Promise.resolve()).then(function () { return DB.save("packaging", row); }).then(function (x) { Object.assign(r, x); sync(); if (tab === "packaging") packaging(); RB.toast(name + " saved"); });
    }); photo = photoPick(d);
  }

  /* ---------- ready gifts ---------- */
  var worth = function (g) { return (by(D.packaging, g.packaging) || { price: 0 }).price + g.items.reduce(function (a, i) { var p = by(D.products, i); return a + (p ? p.price + p.options.reduce(function (b, o) { return b + (o.add ? o.add[0] : 0); }, 0) : 0); }, 0); };
  var missing = function (g) { return g.items.filter(function (i) { var p = by(D.products, i); return !p || p.hidden || p.sold_out; }); };
  var trayOf = function (g) { return RB.tray(g.items.map(function (i) { return { id: i }; }), g.packaging, g.ribbon); };
  function gifts() {
    page("Ready gifts", "Boxes you’ve already put together. The price adds itself up from what’s inside.", '<button class="btn" data-edit="gifts">' + icon("plus") + "Add a ready gift</button>", '<div class="grow">' + D.gifts.map(function (g) { var m = missing(g).length, t = g.hidden ? "Hidden" : m ? "Off the shop: an item is hidden or sold out" : ""; return '<article class="gcell gift' + (t ? " off" : "") + '"><button class="card-hit" data-edit="gifts" data-id="' + g.id + '" aria-label="Edit ' + esc(g.name) + '"></button>' + trayOf(g) + '<div class="gift-t"><h3>' + esc(g.name) + '</h3><p class="price">' + money(worth(g)) + "</p>" + (t ? '<div class="tagz"><i>' + t + "</i></div>" : "") + "</div></article>"; }).join("") + "</div>");
  }
  function editGift(id) {
    var r = id ? by(D.gifts, id) : { name: "", description: "", packaging: "box-classic", ribbon: "red", suits: [], occasions: [], items: [], hidden: false }, items = r.items.slice(), d, f;
    var opts = C.CATS.map(function (c) { var v = D.products.filter(function (p) { return p.category === c.id && !p.hidden; }); return v.length ? '<optgroup label="' + esc(c.n) + '">' + v.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + ", " + money(p.price) + "</option>"; }).join("") + "</optgroup>" : ""; }).join("");
    d = editor('<h2>' + (id ? "Edit ready gift" : "Add a ready gift") + '</h2><form class="split"><div class="photo"><div id="gprev"></div></div><div><label class="fld">Name<input name="name" maxlength="80" value="' + esc(r.name) + '"></label><label class="fld">Description<textarea name="description" rows="3" maxlength="400">' + esc(r.description) + '</textarea></label>' + toggle("live", !r.hidden, "Show on the shop") + '<h3 class="sub">What’s inside</h3><ul class="picked" id="gitems"></ul><label class="fld" style="margin-top:14px">Add something<select id="gadd"><option value="">Choose a product</option>' + opts + '</select></label><div class="two"><label class="fld">Goes in<select name="packaging">' + D.packaging.map(function (p) { return '<option value="' + p.id + '"' + (p.id === r.packaging ? " selected" : "") + ">" + esc(p.name) + ", " + money(p.price) + "</option>"; }).join("") + '</select></label><label class="fld">Ribbon<select name="ribbon">' + CFG.ribbons.map(function (x) { return '<option value="' + x.id + '"' + (x.id === r.ribbon ? " selected" : "") + ">" + esc(x.name) + "</option>"; }).join("") + '</select></label></div><h3 class="sub">Help people find it</h3><p class="opt"><b>Occasion</b></p>' + ticks("occasions", C.OCC, r.occasions) + '<p class="opt" style="margin-top:16px"><b>Who it suits</b></p>' + ticks("suits", C.WHO, r.suits) + '<p class="err form-err" role="alert"></p><div class="acts-b"><button class="btn" data-save>' + (id ? "Save" : "Add gift") + '</button><button type="button" class="btn line" data-close>Cancel</button>' + (id ? '<button type="button" class="tiny bad" data-del>Delete</button>' : "") + "</div></div></form>", id ? "Edit " + r.name : "Add a ready gift", function () {
      var e = f.elements, name = e.name.value.trim(), box = by(D.packaging, e.packaging.value), used = items.reduce(function (a, i) { return a + (by(D.products, i) || { space: 0 }).space; }, 0);
      if (!name) throw stop("Give it a name.", e.name); if (!items.length) throw stop("Add at least one thing to go inside.", $("#gadd", d)); if (used > box.holds) throw stop("That’s too much for the " + box.name.toLowerCase() + ". Pick something bigger, or take an item out.", e.packaging);
      var row = { id: id || slug(name, D.gifts), name: name, description: e.description.value.trim(), packaging: box.id, ribbon: e.ribbon.value, items: items, suits: ticked(f, "suits"), occasions: ticked(f, "occasions"), hidden: !e.live.checked }; if (!id) row.sort = D.gifts.reduce(function (a, g) { return Math.max(a, g.sort || 0); }, 0) + 10;
      return DB.save("gifts", row, !id).then(function (x) { if (id) Object.assign(r, x); else D.gifts.push(x); sync(); if (tab === "gifts") gifts(); RB.toast(name + (id ? " saved" : " added")); });
    }); f = $("form", d);
    var paint = function () {
      var g = { items: items, packaging: f.elements.packaging.value, ribbon: f.elements.ribbon.value }; $("#gprev", d).innerHTML = trayOf(g) + '<p class="price big" style="margin-top:14px">' + money(worth(g)) + "</p>";
      $("#gitems", d).innerHTML = items.map(function (i, k) { var p = by(D.products, i) || { name: "Deleted product", hidden: true }; return "<li>" + (pic(p) || "") + "<span>" + esc(p.name) + (p.hidden || p.sold_out ? ' <small class="soft">(' + (p.hidden ? "hidden" : "sold out") + ")</small>" : "") + '</span><button type="button" class="iconb" data-take="' + k + '" aria-label="Take out ' + esc(p.name) + '">' + icon("trash") + "</button></li>"; }).join("") || '<li class="soft">Nothing yet.</li>';
    };
    f.addEventListener("change", function (e) { if (e.target.id === "gadd" && e.target.value) { if (items.indexOf(e.target.value) < 0 && items.length < 12) items.push(e.target.value); e.target.value = ""; } if (e.target.tagName === "SELECT") paint(); });
    d.addEventListener("click", function (e) { var t = e.target.closest("[data-take],[data-del]"); if (!t) return; if (t.dataset.take) { items.splice(+t.dataset.take, 1); d.dirty(); paint(); } else ask("Delete " + r.name + "?", "This can’t be undone. To take it off the shop for a while, hide it instead.", "Delete", function () { return DB.remove("gifts", id).then(function () { D.gifts = D.gifts.filter(function (g) { return g.id !== id; }); sync(); d.remove(); gifts(); RB.toast(r.name + " deleted"); }); }); }); paint();
  }

  /* ---------- shop details ---------- */
  function details() {
    var v = function (n, x, label, extra) { return '<label class="fld">' + label + '<input name="' + n + '" value="' + esc(RB.known(x)) + '" ' + (extra || "") + "></label>"; }, m = function (n, x, label) { return '<div class="fld">' + label + '<div style="margin-top:7px">' + naira(n, x, label.replace(/<[^>]+>/g, "")) + "</div></div>"; };
    page("Shop details", "Customers see these on the shop and at checkout.", "", '<form id="det" novalidate><section class="panelx"><h2>Contact</h2><p>Email, opening hours and address stay off the site until you fill them in.</p><div class="two">' + v("phoneDisplay", CFG.phoneDisplay, "Phone number", 'inputmode="tel" maxlength="30"') + v("whatsapp", CFG.whatsapp, "WhatsApp number", 'inputmode="tel" maxlength="20"') + v("email", CFG.email, "Email", 'type="email" maxlength="120"') + v("hours", CFG.hours, "Opening hours", 'placeholder="Monday to Saturday, 9am to 6pm" maxlength="80"') + "</div>" + v("address", CFG.address, "Address", 'maxlength="160"') + '</section><section class="panelx"><h2>Delivery</h2><p>Leave a fee empty and the shop says you’ll confirm it with them first.</p>' + CFG.delivery.map(function (z) { return '<div class="zone-f"><p class="fld" style="align-self:center">' + esc(z.label) + "</p>" + m("fee-" + z.id, z.fee, "Fee") + v("time-" + z.id, z.time, "How long it takes", 'placeholder="1 to 2 days" maxlength="60"') + "</div>"; }).join("") + '</section><section class="panelx"><h2>Bank account</h2><p>Shown to customers who choose bank transfer. Check every digit.</p><div class="three-f">' + v("bank", CFG.bank.bank, "Bank", 'maxlength="60"') + v("number", CFG.bank.number, "Account number", 'inputmode="numeric" maxlength="10"') + v("holder", CFG.bank.holder, "Account name", 'maxlength="80"') + '</div></section><section class="panelx"><h2>Budget guides</h2><p>The three choices at the start of the box builder. Leave “to” empty for “and up”.</p>' + CFG.budgets.map(function (b) { return '<div class="three-f"><p class="fld" style="align-self:center">' + esc(b.name) + "</p>" + m("min-" + b.id, b.min, "From") + m("max-" + b.id, b.max, "To") + "</div>"; }).join("") + '</section><div class="savebar"><button class="btn">Save shop details</button><p class="err form-err" role="alert"></p></div></form>' +
      (DB.on ? '<form id="pw" class="panelx" novalidate style="margin-top:24px"><h2>Change your password</h2><p>Signed in as ' + esc(me.email) + '</p><label class="fld" style="max-width:420px">New password <small>(10 characters or more)</small><input name="pw" type="password" autocomplete="new-password"></label><p class="err" role="alert"></p><button class="btn line">Change password</button></form><button class="btn line only-phone" data-out>Sign out</button>' : "") + '<p class="only-phone" style="margin-top:20px"><a class="more" href="index.html" target="_blank" rel="noopener">See the shop</a></p>');
    $("#det").addEventListener("submit", function (ev) {
      ev.preventDefault(); var f = this, e = f.elements, er = $(".form-err", f), b = $(".btn", f), t = function (n) { return e[n].value.trim(); }; er.textContent = "";
      try {
        var fee = function (n) { if (t(n) === "") return null; var x = num(t(n)); if (x == null) throw stop("That should be a number in naira.", e[n]); return x; };
        var wa = intl(t("whatsapp")); if (!/^\d{11,15}$/.test(wa)) throw stop("The WhatsApp number doesn’t look right.", e.whatsapp); if (t("phoneDisplay").replace(/\D/g, "").length < 10) throw stop("The phone number doesn’t look right.", e.phoneDisplay); if (t("email") && !/^\S+@\S+\.\S+$/.test(t("email"))) throw stop("That email doesn’t look right.", e.email);
        var bank = { bank: t("bank"), number: t("number").replace(/\s/g, ""), holder: t("holder") }, some = bank.bank || bank.number || bank.holder; if (some && !/^\d{10}$/.test(bank.number)) throw stop("An account number has 10 digits.", e.number); if (some && !bank.bank) throw stop("Add the bank’s name.", e.bank); if (some && !bank.holder) throw stop("Add the account name.", e.holder);
        var s = Object.assign({}, D.settings, { phoneDisplay: t("phoneDisplay"), whatsapp: wa, email: t("email"), address: t("address"), hours: t("hours"), bank: bank, delivery: {}, budgets: {} });
        CFG.delivery.forEach(function (z) { s.delivery[z.id] = { fee: fee("fee-" + z.id), time: t("time-" + z.id) }; });
        CFG.budgets.forEach(function (x) { var lo = fee("min-" + x.id), hi = fee("max-" + x.id); if (lo == null) throw stop("Add a starting amount for " + x.name + ".", e["min-" + x.id]); if (hi != null && hi <= lo) throw stop("“To” should be more than “from” for " + x.name + ".", e["max-" + x.id]); s.budgets[x.id] = { min: lo, max: hi }; });
      } catch (x) { if (!x.say) throw x; er.textContent = x.say; if (x.el) x.el.focus(); return; }
      b.disabled = true; DB.settings(s).then(function () { D.settings = s; sync(); b.disabled = false; e.whatsapp.value = wa; RB.toast("Shop details saved"); }, function (x) { b.disabled = false; er.textContent = trouble(x); });
    });
    if ($("#pw")) $("#pw").addEventListener("submit", function (e) { e.preventDefault(); var f = this, i = f.elements.pw, er = $(".err", f); if (i.value.length < 10) { er.textContent = "Use at least 10 characters."; return; } er.textContent = ""; DB.password(i.value).then(function () { i.value = ""; RB.toast("Password changed"); }, function (x) { er.textContent = x.code === "same_password" ? "That’s already your password." : x.code === "weak_password" ? "Please choose a stronger password." : trouble(x); }); });
  }

  var VIEW = { orders: orders, products: products, gifts: gifts, packaging: packaging, details: details };
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-order],[data-list],[data-edit]"); if (!t) return;
    if (t.dataset.order) openOrder(t.dataset.order); if (t.dataset.list) { F.orders = t.dataset.list; F.oq = $("#oq").value = ""; paintOrders(); }
    if (t.dataset.edit) ({ products: editProduct, gifts: editGift, packaging: editPack })[t.dataset.edit](t.dataset.id);
  });
  open().catch(function (e) { if (e.code === "signed_out") login(); else if (e.code === "not_owner") { DB.signOut(); login("This login isn’t allowed to use the dashboard."); } else app.innerHTML = '<div class="wait-msg"><h1 style="font-size:2rem">We couldn’t open the dashboard</h1><p style="margin:12px auto 22px">' + esc(e.code === "offline" ? e.message : "Something went wrong. Please try again.") + '</p><button class="btn" onclick="location.reload()">Try again</button></div>'; });
})();
