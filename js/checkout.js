/* Checkout: delivery details, then WhatsApp, bank transfer or Paystack */
(function () {
  "use strict";
  var C = window.RB_CATALOG, CFG = window.RB_CONFIG, $ = RB.$, $$ = RB.$$, esc = RB.esc, money = RB.money, icon = RB.icon, form = $("#co-form"), REF = "RB-" + Date.now().toString(36).toUpperCase().slice(-6) + Math.random().toString(36).slice(2, 4).toUpperCase();
  var draft = {}; try { draft = JSON.parse(sessionStorage.getItem("rb_form")) || {}; } catch (e) {}
  $("#zones").innerHTML = CFG.delivery.map(function (z, i) { return '<label><input type="radio" name="zone" value="' + z.id + '"' + (i ? "" : " checked") + ">" + icon(i ? "van" : "pin") + "<b>" + esc(z.label) + (z.fee != null ? " " + money(z.fee) : "") + "</b><small>" + esc(RB.known(z.time) ? RB.known(z.time) + (z.fee == null ? ". We confirm the fee with you first." : "") : "We confirm the " + (z.fee == null ? "fee and the day" : "day") + " with you first.") + "</small></label>"; }).join("");
  if (!CFG.paystackPublicKey) { var off = $("[value=paystack]", form); off.disabled = true; off.parentNode.classList.add("off"); $("small", off.parentNode).textContent = "Card payment is coming soon."; if (draft.pay === "paystack") draft.pay = "whatsapp"; }
  var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset()); $("#date").min = today.toISOString().slice(0, 10);
  Object.keys(draft).forEach(function (k) { var i = form.elements[k]; if (i) i.value = draft[k]; });
  form.addEventListener("input", function (e) { var x = $("#e-" + e.target.name); if (x) { x.textContent = ""; e.target.removeAttribute("aria-invalid"); } var o = {}; new FormData(form).forEach(function (v, k) { o[k] = v; }); try { sessionStorage.setItem("rb_form", JSON.stringify(o)); } catch (e) {} });
  form.addEventListener("change", side);
  function zone() { return CFG.delivery.find(function (z) { return z.id === form.elements.zone.value; }); }
  function sums() { var s = C.total(RB.cart.all()), f = zone().fee; return { sub: s, fee: f, all: s + (f || 0) }; }
  function side() {
    if (!$("#sum")) return; var v = RB.cart.all(); if (!v.length) { $("#co").innerHTML = '<div class="none"><h2>Your cart is empty</h2><p style="margin:14px 0 24px">Build a box or pick a ready gift, then come back here.</p><div class="row"><a class="btn" href="build.html">Build your own box</a><a class="btn line" href="gifts.html">See ready gifts</a></div></div>'; return; }
    var t = sums(); $("#sum").innerHTML = '<h2>Your order</h2><ul class="lines">' + v.map(RB.lineHTML).join("") + '</ul><div style="padding-top:14px"><p class="sum"><span>Subtotal</span><b>' + money(t.sub) + '</b></p><p class="sum"><span>Delivery</span><b>' + (t.fee == null ? "To be confirmed" : money(t.fee)) + '</b></p><p class="sum t"><span>' + (t.fee == null ? "Total before delivery" : "Total") + "</span><span>" + money(t.all) + "</span></p></div>";
    var p = form.elements.pay.value; $("#send").textContent = p === "paystack" ? "Pay " + money(t.all) : p === "bank" ? "Place order and see account details" : "Send my order on WhatsApp";
    $("#mail-need").textContent = p === "paystack" ? "(for your receipt)" : "(optional)";
  }
  RB.cartEvents($("#sum"), side); document.addEventListener("rb:cart", side);
  function data() { var o = {}; new FormData(form).forEach(function (v, k) { o[k] = String(v).trim(); }); return o; }
  function check(d) {
    var need = { name: d.name ? "" : "Please add your name.", phone: (d.phone.match(/\d/g) || []).length >= 10 ? "" : "Please add a phone number we can reach you on.", to: d.to ? "" : "Who should we hand it to?", address: d.address.length > 5 ? "" : "Please add the full delivery address.", email: d.pay === "paystack" ? (/^\S+@\S+\.\S+$/.test(d.email) ? "" : "Paystack needs an email for your receipt.") : d.email && !/^\S+@\S+\.\S+$/.test(d.email) ? "That email doesn’t look right." : "" }, first = null;
    Object.keys(need).forEach(function (k) { var i = form.elements[k]; i.setAttribute("aria-invalid", !!need[k]); $("#e-" + k).textContent = need[k]; if (need[k] && !first) first = i; }); if (first) first.focus(); return !first;
  }
  function text(d, how) {
    var t = sums(), L = ["Hello Ribbon & Bloom, I’d like to place this order.", "", "Order " + REF];
    RB.cart.all().forEach(function (l, i) {
      L.push("", (i + 1) + ". " + (l.t === "box" ? l.title : RB.itemText(l)) + (C.qty(l.q) > 1 ? " × " + C.qty(l.q) : "") + " – " + money(C.line(l) * C.qty(l.q)));
      if (l.t === "box") { l.it.forEach(function (x) { L.push("   • " + (C.qty(x.q) > 1 ? C.qty(x.q) + " × " : "") + RB.itemText(x)); }); L.push("   " + C.box(l.c).n + ", " + (CFG.ribbons.find(function (r) { return r.id === l.rib; }) || CFG.ribbons[0]).name.toLowerCase()); if (l.name) L.push("   Tag: " + l.name); if (l.note) L.push("   Note: " + l.note); if (l.from) L.push("   From: " + l.from); }
    });
    L.push("", "Subtotal: " + money(t.sub), "Delivery: " + (t.fee == null ? "please confirm" : money(t.fee)), "Total" + (t.fee == null ? " before delivery" : "") + ": " + money(t.all), "", "Deliver to: " + d.to, d.address, zone().label); if (d.date) L.push("Preferred date: " + d.date); if (d.extra) L.push("Instructions: " + d.extra); L.push("", "Ordered by: " + d.name + ", " + d.phone, how); return L.join("\n");
  }
  function done(h, body) { RB.store.set("rb_cart", []); RB.cart.paint(); try { sessionStorage.removeItem("rb_form"); } catch (e) {} $("#co").innerHTML = '<div style="max-width:640px" tabindex="-1" id="end"><h2 style="font-size:clamp(2rem,4vw,3rem)">' + h + "</h2>" + body + "</div>"; var t = $(".titlebar"); if (t) t.remove(); $("#co").parentNode.style.paddingTop = "56px"; window.scrollTo(0, 0); $("#end").focus(); }
  function fail(m) { $("#pay-err").textContent = m; $("#send").disabled = false; }
  form.noValidate = true;
  /* Save the order for the dashboard. The database works the prices out again from its own list. */
  function save(d, t) {
    return window.RB_DB.place({ ref: REF, name: d.name, phone: d.phone, email: d.email, to: d.to, address: d.address, zone: d.zone, date: d.date, extra: d.extra, pay: d.pay, quote: t.all, lines: RB.cart.all() });
  }
  function refused(e) {
    if (/price_changed/.test(e.message)) return "Some prices have just changed. Refresh this page to see the new total, then try again.";
    if (/item_gone/.test(e.message)) return "Something in your cart has just sold out. Refresh this page, take it out, then try again.";
    if (/too_many/.test(e.message)) return "We’ve had several orders from this number in the last hour. Please message us on WhatsApp instead.";
    return "";
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var d = data(); $("#pay-err").textContent = ""; if (!check(d) || !RB.cart.count()) return; var t = sums(), u;
    var gone = []; RB.cart.all().forEach(function (l) { (l.t === "box" ? l.it : [l]).forEach(function (i) { var p = C.product(i.id); if (p.sold && gone.indexOf(p.n) < 0) gone.push(p.n); }); });
    if (gone.length) return fail(gone.join(" and ") + (gone.length > 1 ? " have" : " has") + " sold out. Please take " + (gone.length > 1 ? "them" : "it") + " out to carry on.");
    if (d.pay === "whatsapp") { save(d, t).catch(function () {}); u = RB.wa(text(d, "Payment: please send me the options")); window.open(u, "_blank", "noopener"); return done("One last tap", '<p style="margin:14px 0 24px">Your order <b>' + REF + "</b> is written out in WhatsApp. Press send there and we’ll reply to confirm delivery and payment.</p><a class=\"btn\" href=\"" + esc(u) + '" target="_blank" rel="noopener">' + icon("whatsapp") + "Open WhatsApp again</a>"); }
    $("#send").disabled = true;
    save(d, t).then(function () { pay(d, t); }, function (x) { var m = refused(x); if (m) return fail(m); if (d.pay === "bank") return pay(d, t); fail("We couldn’t save your order just now, so we haven’t taken any payment. Please try again, or order on WhatsApp."); });
  });
  function pay(d, t) {
    var u;
    if (d.pay === "bank") {
      u = RB.wa(text(d, "Payment: bank transfer. My proof of payment is attached.")); var b = CFG.bank, set = RB.known(b.number) && RB.known(b.bank), row = function (a, v, c) { return "<div><span>" + a + "</span><b>" + esc(v) + "</b>" + (c ? '<button class="tiny" data-copy="' + esc(v) + '">Copy</button>' : "") + "</div>"; };
      if (!set) { u = RB.wa(text(d, "Payment: bank transfer. Please send me the account details.")); return done("Order " + REF + " is ready to send", '<p style="margin:14px 0 24px">Send it to us on WhatsApp and we’ll reply with the account details' + (t.fee == null ? " and the delivery fee" : "") + '. Please don’t transfer anything before then.</p><a class="btn" href="' + esc(u) + '" target="_blank" rel="noopener">' + icon("whatsapp") + "Send my order</a>"); }
      done("Transfer " + money(t.all), '<p style="margin-top:14px">Use <b>' + REF + "</b> as the transfer description." + (t.fee == null ? " Delivery isn’t included yet; we’ll confirm it on WhatsApp." : "") + '</p><div class="bankbox">' + row("Bank", b.bank) + row("Account number", b.number, 1) + row("Account name", b.holder) + row("Amount", money(t.all)) + "</div><p style=\"margin-bottom:22px\">Then send us your order with the proof of payment. We start packing once the transfer shows.</p><a class=\"btn\" href=\"" + esc(u) + '" target="_blank" rel="noopener">' + icon("whatsapp") + "Send order and proof</a>"); return;
    }
    if (!CFG.paystackPublicKey) return fail("Card payment isn’t switched on yet. Please choose WhatsApp or bank transfer for now.");
    var start = function () {
      new window.PaystackPop().newTransaction({
        key: CFG.paystackPublicKey, email: d.email, amount: Math.round(t.all * 100), currency: "NGN", reference: REF,
        metadata: { custom_fields: [{ display_name: "Order", variable_name: "order", value: text(d, "Payment: Paystack") }] },
        onCancel: function () { fail("Payment was cancelled. Your order is still here when you’re ready."); }, onError: function () { fail("Paystack couldn’t start the payment. Please try again."); },
        onSuccess: function (r) {
          var body = JSON.stringify({ reference: r.reference }), w = RB.wa(text(d, "Paid with Paystack, reference " + r.reference));
          fetch("api/verify-payment", { method: "POST", headers: { "Content-Type": "application/json" }, body: body }).then(function (x) { return x.json(); }).then(function (x) { return x && x.paid; }).catch(function () { return false; }).then(function (paid) {
            done(paid ? "Payment received. Thank you." : "We’re checking your payment", '<p style="margin:14px 0 24px">Your order number is <b>' + REF + "</b>. " + (paid ? "" : "Paystack has taken the payment details but we couldn’t confirm it automatically, so please don’t pay again. ") + "Send us the order on WhatsApp so we can arrange delivery.</p><a class=\"btn\" href=\"" + esc(w) + '" target="_blank" rel="noopener">' + icon("whatsapp") + "Send order details</a>");
          });
        }
      });
    };
    if (window.PaystackPop) return start(); var s = document.createElement("script"); s.src = "https://js.paystack.co/v2/inline.js"; s.onload = start; s.onerror = function () { fail("We couldn’t reach Paystack. Check your connection and try again."); }; document.head.appendChild(s);
  }
  document.addEventListener("click", function (e) { var c = e.target.closest("[data-copy]"); if (c && navigator.clipboard) navigator.clipboard.writeText(c.dataset.copy).then(function () { c.textContent = "Copied"; }, function () {}); });
  side();
})();
