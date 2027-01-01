/* Build your own box: five steps, one saved draft. */
(function () {
  "use strict";
  var CFG = window.RB_CONFIG, C = window.RB_CATALOG, $ = RB.$, $$ = RB.$$, esc = RB.esc, money = RB.money, icon = RB.icon;
  var STEPS = [["details", "Gift details"], ["items", "Choose items"], ["extras", "Add extras"], ["packaging", "Packaging"], ["finish", "Personal touch"]];
  var fresh = function () { return { bud: null, who: null, feel: null, occ: null, it: [], c: null, rib: "red", name: "", note: "", from: "", title: "", edit: null }; };
  var S = Object.assign(fresh(), RB.store.get("rb_build", {})), st = 0, cat = "all", q = "", msg = "";
  S.it = (Array.isArray(S.it) ? S.it : []).filter(function (i) { return i && C.product(i.id) && !C.product(i.id).sold; });

  if (!C.box(S.c)) S.c = null; if (typeof S.bud !== "number" && S.bud !== "none" && !CFG.budgets.some(function (b) { return b.id === S.bud; })) S.bud = null; if (!CFG.ribbons.some(function (r) { return r.id === S.rib; })) S.rib = "red";

  /* arriving with a choice already made */
  var qp = RB.params(), start = null;
  if (qp.get("budget") && CFG.budgets.some(function (b) { return b.id === qp.get("budget"); })) S.bud = qp.get("budget");
  if (qp.get("for") && C.WHO.some(function (w) { return w.id === qp.get("for"); })) S.who = qp.get("for");
  if (C.gift(qp.get("gift"))) { var g = C.giftLine(C.gift(qp.get("gift"))); S = Object.assign(fresh(), { bud: "none", it: g.it, c: g.c, rib: g.rib, title: g.title }); start = 1; }
  if (qp.get("edit")) { var l = RB.cart.all().find(function (x) { return x.k === qp.get("edit"); }); if (l && l.t === "box") { S = Object.assign(fresh(), { bud: "none", it: JSON.parse(JSON.stringify(l.it)), c: l.c, rib: l.rib, name: l.name, note: l.note, from: l.from, title: /^(A box for |Your own box)/.test(l.title || "") ? "" : l.title, edit: l.k }); start = 1; } }
  if (C.product(qp.get("add")) && !C.product(qp.get("add")).sold) { put(qp.get("add"), C.defaults(qp.get("add")), 1); if (S.bud == null) S.bud = "none"; start = C.product(qp.get("add")).s ? 1 : 2; }

  function save() { RB.store.set("rb_build", S); }
  function put(id, o, n) { var k = JSON.stringify(o || {}), f = S.it.find(function (i) { return i.id === id && JSON.stringify(i.o || {}) === k; }); if (f) f.q = C.qty(f.q) + n; else S.it.push({ id: id, o: o || {}, q: n }); }
  function count(id) { return S.it.reduce(function (a, i) { return a + (i.id === id ? C.qty(i.q) : 0); }, 0); }
  function space() { return C.space(S.it); }
  function box() { return S.c && C.box(S.c).cap >= space() ? C.box(S.c) : null; }
  function total() { return C.items(S.it) + (box() ? box().p : 0); }
  function range() { if (S.bud == null || S.bud === "none") return null; if (typeof S.bud === "number") return { max: S.bud, name: money(S.bud) }; return CFG.budgets.find(function (b) { return b.id === S.bud; }); }
  function reach() { if (S.bud == null) return 0; if (!S.it.length) return 2; return box() ? 4 : 3; }
  function score(p) { return (S.who && p.f.indexOf(S.who) >= 0 ? 2 : 0) + (S.feel && p.m.indexOf(S.feel) >= 0 ? 1 : 0); }
  function suits(p) { var most = (S.who ? 2 : 0) + (S.feel ? 1 : 0); return most && score(p) === most; }

  function add(id, o) {
    var p = C.product(id);
    if (space() + p.s > C.MAXCAP) { msg = "That’s more than our largest basket can hold. Take something out first, or finish this box and start a second one."; paintNote(); return; }
    msg = ""; put(id, o || {}, 1);
    if (S.c && !box()) { var f = C.fit(space()); msg = "Your picks have outgrown the " + C.box(S.c).n.toLowerCase() + ", so we’ve moved you up to the " + f.n.toLowerCase() + "."; S.c = f.id; }
    after(id);
  }
  function less(id) { for (var i = S.it.length - 1; i >= 0; i--) if (S.it[i].id === id) { if (C.qty(S.it[i].q) > 1) S.it[i].q--; else S.it.splice(i, 1); break; } msg = ""; after(id); }
  function after(id) { save(); $$('#stage .card[data-item="' + id + '"]').forEach(function (e) { var had = e.contains(document.activeElement), t = document.createElement("div"); t.innerHTML = card(C.product(id)); var n = t.firstChild; e.replaceWith(n); if (had) (n.querySelector("[data-add]")).focus(); }); chrome(); paintNote(); if (st === 3 || st === 4) draw(); }
  function card(p) { return RB.card(p, count(p.id), suits(p) ? "Good match" : ""); }
  RB.onCard = function (t) {
    var id = t.dataset.view || t.dataset.add; if (!id) return false; var p = C.product(id);
    if (t.dataset.add && !p.o) { add(id); return true; }
    RB.openItem(id, { label: "Add to box", build: false, go: function (o) { add(id, o); } }); return true;
  };
  document.addEventListener("click", function (e) { var t = e.target.closest("[data-less]"); if (t) less(t.dataset.less); });

  var chip = function (name, list, val) { return '<div class="chips">' + list.map(function (x) { return '<button class="chip" data-set="' + name + '" data-v="' + x.id + '" aria-pressed="' + (S[name] === x.id) + '">' + x.n + "</button>"; }).join("") + "</div>"; };
  var VIEW = [
    function () {
      var own = typeof S.bud === "number" ? S.bud : "";
      return "<h2 tabindex=\"-1\">What would you like to spend?</h2><p>It’s a guide, not a limit. We’ll keep count as you go.</p><div class=\"tiers\">" + CFG.budgets.map(function (b) { return '<button class="tier" data-set="bud" data-v="' + b.id + '" aria-pressed="' + (S.bud === b.id) + '">' + RB.img(b.img, "", true) + '<span class="tick">' + icon("check") + "</span><span><b>" + b.name + "</b><i>" + b.line + "</i><strong>" + (b.max ? money(b.min) + " to " + money(b.max) : money(b.min) + " and up") + "</strong></span></button>"; }).join("") + '</div><form class="own"><label for="own">Or set your own<input id="own" type="number" inputmode="numeric" min="1000" step="500" placeholder="40000" value="' + own + '"></label><button class="btn line">Set</button></form><p style="margin:16px 0 0"><button class="more" data-set="bud" data-v="none" aria-pressed="' + (S.bud === "none") + '">' + (S.bud === "none" ? "No budget set. We’ll just show the total." : "I’d rather not set a budget") + '</button></p><h3 class="q">Who is it for?</h3>' + chip("who", C.WHO) + '<h3 class="q">What’s the occasion?</h3>' + chip("occ", C.OCC) + '<h3 class="q">What should it say?</h3>' + chip("feel", C.FEELINGS);
    },
    function () { return shelf("Fill your box", S.who || S.feel ? "The best matches for your answers come first." : "Tap the plus to add something. Tap a photo to see more.", C.CATS.filter(function (c) { return !c.extra; }), true); },
    function () { return shelf("Flowers, money or balloons?", "These travel beside the box, so they never take up space inside. Skip this step if you like.", C.CATS.filter(function (c) { return c.extra; }), false); },
    function () {
      var u = space(), best = C.fit(u);
      return '<h2 tabindex="-1">Choose the packaging</h2><p>' + (u ? "Everything you picked fits in " + (best.look === "wicker" ? "our " : "the ") + esc(best.n.toLowerCase()) + ". Go bigger if you like." : "Your flowers and extras can come with any of these.") + '</p><div class="boxes">' + C.BOXES.map(function (b) { var no = b.cap < u; return '<button class="tier" data-set="c" data-v="' + b.id + '" aria-pressed="' + (S.c === b.id) + '"' + (no ? " disabled" : "") + ">" + RB.img(b.id, "") + (b.id === best.id ? '<span class="flag">Best fit</span>' : "") + '<span class="tick">' + icon("check") + "</span><span><b>" + esc(b.n) + "</b><i>" + (no ? "Too small for what you’ve picked" : esc(b.d)) + "</i><strong>" + money(b.p) + "</strong></span></button>"; }).join("") + '</div><h3 class="q">Ribbon</h3><div class="swatches">' + CFG.ribbons.map(function (r) { return '<label><input type="radio" name="rib" value="' + r.id + '"' + (S.rib === r.id ? " checked" : "") + '><i style="background:' + r.hex + '"></i>' + r.name + "</label>"; }).join("") + "</div>";
    },
    function () {
      return '<h2 tabindex="-1">Make it theirs</h2><p>A name on the tag and a few words on the card. Both are optional.</p><div class="finish"><form><label class="fld">Name for the tag<input id="b-name" data-f="name" maxlength="24" autocomplete="off" value="' + esc(S.name) + '" placeholder="Adaeze"></label><label class="fld">Your note <small id="left">' + (300 - (S.note || "").length) + ' characters left</small><textarea id="b-note" data-f="note" maxlength="300" rows="5" placeholder="Write it the way you’d say it.">' + esc(S.note) + '</textarea></label><label class="fld">From<input id="b-from" data-f="from" maxlength="40" autocomplete="off" value="' + esc(S.from) + '" placeholder="Tunde and the children"></label></form><div><div id="card-prev"></div></div></div><h3 class="q">Check your box</h3><ul class="inside">' + S.it.map(function (i, k) { return "<li>" + RB.img(i.id, "") + "<span>" + esc(RB.itemText(i)) + (i.q > 1 ? " × " + i.q : "") + "</span><b>" + money(C.unit(i) * C.qty(i.q)) + '</b><button class="iconb" data-drop="' + k + '" aria-label="Take out ' + esc(C.product(i.id).n) + '">' + icon("trash") + "</button></li>"; }).join("") + "<li>" + RB.img(S.c, "") + "<span>" + esc(box().n) + ", " + CFG.ribbons.find(function (r) { return r.id === S.rib; }).name.toLowerCase() + "</span><b>" + money(box().p) + "</b></li></ul>";
    }
  ];
  function pool(main) { var v = q ? RB.find(q).p : C.PRODUCTS; return v.filter(function (p) { var x = C.CATS.find(function (c) { return c.id === p.c; }); return !!x.extra !== main && (cat === "all" || p.c === cat); }).map(function (p, i) { return [p, i]; }).sort(function (a, b) { return score(b[0]) - score(a[0]) || a[1] - b[1]; }).map(function (x) { return x[0]; }); }
  function gridHTML(main) { var v = pool(main); return v.length ? v.map(card).join("") : '<p class="none">Nothing matches that. <button class="more" data-clear>Show everything</button></p>'; }
  function shelf(h, p, cats, main) {
    if (cat !== "all" && !cats.some(function (c) { return c.id === cat; })) cat = "all";
    return '<h2 tabindex="-1">' + h + "</h2><p>" + p + "</p>" + (main ? '<label class="search" style="margin-bottom:14px">' + icon("search") + '<span class="sr">Search items</span><input id="b-q" type="search" placeholder="Search items" value="' + esc(q) + '"></label>' : "") + '<div class="chips scrollx" style="margin-bottom:22px">' + [{ id: "all", n: "All" }].concat(cats).filter(function (c) { return c.id === "all" || C.PRODUCTS.some(function (x) { return x.c === c.id; }); }).map(function (c) { return '<button class="chip" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + c.n + "</button>"; }).join("") + '</div><div class="grid three" id="shelf">' + gridHTML(main) + "</div>";
  }
  function mine() {
    var u = space(), f = u ? C.fit(u) : null, b = box();
    return RB.tray(S.it, S.c || (f ? f.id : "box-petite"), S.rib, S.name) + "<h2>" + esc(S.title || (S.name ? "A box for " + S.name : "Your box")) + "</h2>" + (S.it.length ? '<ul class="inside">' + S.it.map(function (i, k) { return "<li>" + RB.img(i.id, "") + "<span>" + esc(RB.itemText(i)) + (i.q > 1 ? " × " + i.q : "") + '</span><button data-drop="' + k + '" aria-label="Take out ' + esc(C.product(i.id).n) + '">' + icon("close") + "</button></li>"; }).join("") + "</ul>" : "") + (f ? '<p class="fits">' + (b ? "Going in the " + esc(b.n.toLowerCase()) + ", with " + (b.cap - u > 5 ? "room to spare." : b.cap - u > 0 ? "a little room left." : "no space left.") : "So far this fits the " + esc(f.n.toLowerCase()) + ".") + "</p>" : "");
  }
  function chrome() {
    $("#path").style.setProperty("--done", st / 4);
    $("#path").innerHTML = STEPS.map(function (s, i) { return '<li class="' + (i === st ? "on" : i < st ? "past" : "") + '"><button data-go="' + i + '"' + (i > reach() ? " disabled" : "") + (i === st ? ' aria-current="step"' : "") + "><span>" + (i < st ? icon("check") : i + 1) + "</span>" + s[1] + "</button></li>"; }).join("");
    var m = $("#mine"); m.innerHTML = mine(); var n = S.it.length; if (m.dataset.n === String(n)) $(".tray", m).classList.add("still"); else $$(".tray-in span", m).forEach(function (e, i) { if (i !== Math.min(n, 6) - 1) e.style.animation = "none"; }); m.dataset.n = n;
    var r = range(), t = total(), left = r && r.max ? r.max - t : null;
    $("#dock").innerHTML = '<div class="dock-i"><span class="st"><small>Step ' + (st + 1) + " of 5</small><b>" + STEPS[st][1] + "</b></span><span><small>Total so far</small><b>" + money(t) + "</b></span>" + (left != null ? "<span><small>" + (left < 0 ? "Over your guide" : "Left to spend") + '</small><b class="' + (left < 0 ? "over" : "") + '">' + money(Math.abs(left)) + "</b></span>" : r ? "<span><small>Your guide</small><b>" + money(r.min) + "+</b></span>" : "") + '<button class="see more" data-see>See box (' + S.it.reduce(function (a, i) { return a + C.qty(i.q); }, 0) + ')</button></div><div class="row">' + (st ? '<button class="back" data-go="' + (st - 1) + '">' + icon("back") + "Back</button>" : "") + '<button class="btn" id="next"' + (can() ? "" : " disabled") + ">" + (st === 4 ? (S.edit ? "Save changes" : "Add to cart") : st === 1 && !S.it.length ? "Skip to extras" : st === 2 && S.it.length && !S.it.some(function (i) { return C.product(i.id).s === 0; }) ? "Skip extras" : "Continue") + "</button></div>";
  }
  function can() { return st === 0 ? S.bud != null : st === 1 ? true : st === 2 ? S.it.length > 0 : !!box(); }
  function paintNote() { var n = $("#msg"); n.innerHTML = msg ? '<p class="note" role="status">' + esc(msg) + "</p>" : ""; }
  function prev() { var p = $("#card-prev"); if (p) p.innerHTML = '<div class="notecard">' + (esc(S.note) || '<span style="opacity:.55">Your note will look like this.</span>') + (S.from ? '<span class="from">' + esc(S.from) + "</span>" : "") + "</div>"; }
  function draw() { $("#stage").innerHTML = VIEW[st](); chrome(); paintNote(); prev(); }
  function go(i, quiet) { i = Math.max(0, Math.min(i, reach())); st = i; msg = ""; if (st === 3 && !box()) { S.c = C.fit(space()).id; save(); } draw(); if (location.hash.slice(1) !== STEPS[st][0]) { if (quiet) history.replaceState(null, "", "#" + STEPS[st][0]); else location.hash = STEPS[st][0]; } if (!quiet) { window.scrollTo({ top: 0, behavior: "auto" }); var h = $("#stage h2"); h.focus({ preventScroll: true }); } }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-go],[data-set],[data-cat],[data-drop],[data-clear],[data-see],#next"); if (!t) return;
    if (t.id === "next") { if (st < 4) return go(st + 1); return finish(); }
    if (t.dataset.go) return go(+t.dataset.go);
    if (t.dataset.see != null) { RB.dialog('<div class="mine">' + mine() + "</div>", "", "Your box"); return; }
    if (t.dataset.clear != null) { q = ""; cat = "all"; return draw(); }
    if (t.dataset.cat) { cat = t.dataset.cat; $$("[data-cat]").forEach(function (b) { b.setAttribute("aria-pressed", b === t); }); $("#shelf").innerHTML = gridHTML(st === 1); return; }
    if (t.dataset.drop) { var it = S.it.splice(+t.dataset.drop, 1)[0], w = t.closest("dialog"); save(); if (w) w.close(); if (!S.it.length && st > 1) return go(1); draw(); RB.toast(C.product(it.id).n + " taken out"); return; }
    if (t.dataset.set) {
      var k = t.dataset.set, v = t.dataset.v; S[k] = (k === "who" || k === "feel" || k === "occ") && S[k] === v ? null : v; save();
      if (k === "bud" && $("#own")) $("#own").value = "";
      $$('[data-set="' + k + '"]').forEach(function (b) { b.setAttribute("aria-pressed", S[k] === b.dataset.v); }); chrome();
    }
  });
  document.addEventListener("submit", function (e) { if (e.target.matches(".own")) { e.preventDefault(); var v = Math.round(+$("#own").value); if (v >= 1000) { S.bud = v; save(); draw(); $("#next").focus(); } else $("#own").focus(); } else if (e.target.closest("#stage")) e.preventDefault(); });
  document.addEventListener("input", function (e) {
    var t = e.target; if (t.id === "b-q") { q = t.value; $("#shelf").innerHTML = gridHTML(true); }
    if (t.dataset.f) { S[t.dataset.f] = t.value; save(); if (t.id === "b-note") $("#left").textContent = 300 - t.value.length + " characters left"; prev(); chrome(); }
    if (t.name === "rib") { S.rib = t.value; save(); chrome(); }
  });
  function finish() {
    if (!box()) return go(3);
    var b = { t: "box", title: S.title || (S.name.trim() ? "A box for " + S.name.trim() : "Your own box"), c: S.c, it: S.it, rib: S.rib, name: S.name.trim(), note: S.note.trim(), from: S.from.trim(), occ: S.occ, who: S.who, q: 1 };
    if (S.edit) { var o = RB.cart.all().find(function (x) { return x.k === S.edit; }); if (o) b.q = o.q; }
    RB.cart.addBox(b, S.edit); S = fresh(); RB.store.set("rb_build", S);
    document.body.classList.remove("has-dock"); $("#builder").innerHTML = '<section class="wrap" style="max-width:640px;text-align:center"><div style="max-width:380px;margin:0 auto 34px">' + RB.tray(b.it, b.c, b.rib, b.name) + '</div><h1 style="font-size:clamp(2.2rem,5vw,3.4rem)">It’s in your cart</h1><p style="margin:14px auto 28px">Check out now, or make another one while you’re here.</p><div class="row" style="justify-content:center"><a class="btn" href="checkout.html">Checkout</a><a class="btn line" href="build.html">Build another</a></div></section>';
    window.scrollTo(0, 0); history.replaceState(null, "", location.pathname);
  }
  window.addEventListener("hashchange", function () { var i = STEPS.findIndex(function (s) { return s[0] === location.hash.slice(1); }); if (i >= 0 && i !== st && $("#stage")) go(i); });
  save(); var h = STEPS.findIndex(function (s) { return s[0] === location.hash.slice(1); }); go(start != null ? start : h > 0 ? h : 0, true);
})();
