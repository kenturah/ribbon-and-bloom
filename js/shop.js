/* Shop, Ready to gift, home page shelves and the WhatsApp forms */
(function () {
  "use strict";
  var C = window.RB_CATALOG, CFG = window.RB_CONFIG, $ = RB.$, $$ = RB.$$, page = document.body.dataset.page, qp = RB.params();
  var url = function (o) { var s = Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) { return k + "=" + o[k]; }).join("&"); try { history.replaceState(null, "", location.pathname + (s ? "?" + s : "")); } catch (e) {} };
  var chips = function (name, list, val) { return list.map(function (x) { return '<button class="chip" data-f="' + name + '" data-v="' + x.id + '" aria-pressed="' + (val === x.id) + '">' + x.n + "</button>"; }).join(""); };

  if (page === "shop") {
    var F = { cat: C.CATS.some(function (c) { return c.id === qp.get("cat"); }) ? qp.get("cat") : "", "for": qp.get("for") || "" }, q = "", sort = "";
    var cats = [{ id: "", n: "Everything" }].concat(C.CATS.filter(function (c) { return C.PRODUCTS.some(function (p) { return p.c === c.id; }); }));
    $("#who").innerHTML = '<option value="">Anyone</option>' + C.WHO.map(function (w) { return '<option value="' + w.id + '">' + w.n + "</option>"; }).join(""); $("#who").value = F["for"];
    var paint = function () {
      var v = (q.trim() ? RB.find(q).p : C.PRODUCTS).filter(function (p) { return (!F.cat || p.c === F.cat) && (!F["for"] || p.f.indexOf(F["for"]) >= 0); });
      if (!sort && !F.cat) v = v.filter(function (p) { return !p.stand; }).concat(v.filter(function (p) { return p.stand; }));
      if (sort) v = v.slice().sort(function (a, b) { return sort === "up" ? a.p - b.p : b.p - a.p; });
      $("#cats").innerHTML = chips("cat", cats, F.cat); $("#h").textContent = F.cat ? cats.find(function (c) { return c.id === F.cat; }).n : "Shop everything"; $("#n").textContent = RB.plural(v.length, "item");
      $("#grid").innerHTML = v.map(function (p) { return RB.card(p); }).join(""); $("#none").hidden = v.length > 0; url(F);
    };
    document.addEventListener("click", function (e) { var t = e.target.closest("[data-f]"); if (t) { F[t.dataset.f] = t.dataset.v; paint(); } if (e.target.closest("#reset")) { F = { cat: "", "for": "" }; q = $("#q").value = ""; $("#who").value = ""; paint(); } });
    $("#q").addEventListener("input", function () { q = this.value; paint(); }); $("#who").addEventListener("change", function () { F["for"] = this.value; paint(); }); $("#sort").addEventListener("change", function () { sort = this.value; paint(); });
    paint(); var on = $('#cats [aria-pressed="true"]'); if (on && on.offsetLeft > 200) $("#cats").scrollLeft = on.offsetLeft - 60; if (qp.get("item")) RB.openItem(qp.get("item"));
  }

  if (page === "gifts") {
    var G = { occ: qp.get("occ") || "", "for": qp.get("for") || "" }, has = function (k, id) { return C.GIFTS.some(function (g) { return g[k].indexOf(id) >= 0; }); };
    var draw = function () {
      var v = C.GIFTS.filter(function (g) { return (!G.occ || g.o.indexOf(G.occ) >= 0) && (!G["for"] || g.f.indexOf(G["for"]) >= 0); });
      $("#occ").innerHTML = chips("occ", [{ id: "", n: "Any occasion" }].concat(C.OCC.filter(function (o) { return has("o", o.id); })), G.occ); $("#for").innerHTML = chips("for", [{ id: "", n: "Anyone" }].concat(C.WHO.filter(function (o) { return has("f", o.id); })), G["for"]);
      $("#grid").innerHTML = v.map(RB.giftCard).join(""); $("#none").hidden = v.length > 0; url(G);
    };
    document.addEventListener("click", function (e) { var t = e.target.closest("[data-f]"); if (t) { G[t.dataset.f] = t.dataset.v; draw(); } if (e.target.closest("#reset")) { G = { occ: "", "for": "" }; draw(); } });
    draw(); if (qp.get("gift")) RB.openGift(qp.get("gift"));
  }

  if (page === "home") {
    $("#rounds").innerHTML = C.OCC.map(function (o) { return '<a href="gifts.html?occ=' + o.id + '"><span class="o">' + RB.img(o.img, "") + "</span>" + o.n + "</a>"; }).join("");
    $("#tiers").innerHTML = CFG.budgets.map(function (b) { return '<a class="tier" href="build.html?budget=' + b.id + '">' + RB.img(b.img, "") + "<span><b>" + b.name + "</b><i>" + b.line + "</i><strong>" + (b.max ? RB.money(b.min) + " to " + RB.money(b.max) : RB.money(b.min) + " and up") + "</strong></span></a>"; }).join("");
    $("#gifts").innerHTML = ["birthday-girl", "good-man", "love-loudly", "slow-sunday", "corner-office", "little-star"].map(C.gift).filter(Boolean).map(RB.giftCard).join("");
    $("#picks").innerHTML = ["gem-watch", "teddy-bear", "aroma-humidifier", "mini-handbag", "mens-scent-set", "keep-warm-tumbler", "crystal-perfume", "towel-set"].map(C.product).filter(Boolean).map(function (p) { return RB.card(p); }).join("");
    $("#people").innerHTML = C.WHO.map(function (w) { return '<a href="shop.html?for=' + w.id + '"><div class="pic">' + RB.img(w.img, "") + "</div>" + w.n + "</a>"; }).join("");
  }

  /* Forms that open WhatsApp with the message written out */
  $$("form[data-wa-form]").forEach(function (f) {
    f.noValidate = true;
    f.addEventListener("input", function (e) { var x = e.target.parentNode.querySelector(".err"); if (x) x.textContent = ""; e.target.removeAttribute("aria-invalid"); });
    f.addEventListener("submit", function (e) {
      e.preventDefault(); var bad = null, out = [f.dataset.waForm];
      $$("[name]", f).forEach(function (i) { var no = i.required && !i.value.trim(); i.setAttribute("aria-invalid", !!no); var er = i.parentNode.querySelector(".err"); if (er) er.textContent = no ? "Please fill this in." : ""; if (no && !bad) bad = i; if (i.value.trim()) out.push(i.dataset.label + ": " + i.value.trim()); });
      if (bad) return bad.focus(); var u = RB.wa(out.join("\n")), d = $(".sent", f); d.hidden = false; d.innerHTML = 'Your message is written out in WhatsApp. Press send there to finish. If it didn’t open, <a href="' + RB.esc(u) + '" target="_blank" rel="noopener">open WhatsApp</a>.'; window.open(u, "_blank", "noopener");
    });
  });
})();
