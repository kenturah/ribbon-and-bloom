/* Talks to the database. The dashboard and the checkout use this.
   With no database in config.js it keeps practice data in this browser instead. */
(function () {
  "use strict";
  var CFG = window.RB_CONFIG, C = window.RB_CATALOG, URL_ = (CFG.supabaseUrl || "").replace(/\/+$/, ""), KEY = CFG.supabaseKey, SES = "rb_admin_session", PK = "rb_practice";
  var DB = window.RB_DB = { on: !!(URL_ && KEY) };
  var get = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var put = function (k, v) { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); };
  var copy = function (v) { return JSON.parse(JSON.stringify(v)); };
  function oops(code, text) { var e = new Error(text || code); e.code = code; return e; }

  /* ---------- practice mode ---------- */
  if (!DB.on) {
    var all = function () { var d = get(PK); if (!d || !d.products) { d = copy(C.ROWS); d.orders = []; } return d; };
    var keep = function (d) { try { put(PK, d); } catch (e) { throw oops("full", "This browser’s practice space is full. Reset the practice data, or use a smaller photo."); } };
    DB.practising = function () { return !!get(PK); };
    DB.user = function () { return Promise.resolve({ email: "" }); };
    DB.load = function () { var d = all(); try { keep(d); } catch (e) {} return Promise.resolve(d); };
    DB.orders = function () { return Promise.resolve(all().orders); };
    DB.save = function (t, row, isNew) { return Promise.resolve().then(function () { var d = all(), k = t === "orders" ? "ref" : "id", i = d[t].findIndex(function (x) { return x[k] === row[k]; }); if (isNew && i >= 0) throw oops("23505"); if (i < 0) d[t].push(row); else d[t][i] = Object.assign({}, d[t][i], row); keep(d); return copy(i < 0 ? row : d[t][i]); }); };
    DB.remove = function (t, id) { return Promise.resolve().then(function () { var d = all(); d[t] = d[t].filter(function (x) { return x.id !== id; }); keep(d); }); };
    DB.settings = function (s) { return Promise.resolve().then(function () { var d = all(); d.settings = s; keep(d); }); };
    DB.photo = function (id, blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = no; r.readAsDataURL(blob); }); };
    DB.reset = function () { put(PK, null); };
    DB.place = function (o) {
      if (!DB.practising()) return Promise.resolve(null);
      return Promise.resolve().then(function () {
        var d = all(), z = CFG.delivery.find(function (x) { return x.id === o.zone; }), item = function (i) { return { name: C.product(i.id).n, choices: window.RB.opts(i.o), q: C.qty(i.q), price: C.unit(i) }; };
        var row = { ref: o.ref, created_at: new Date().toISOString(), name: o.name, phone: o.phone, email: o.email || "", receiver: o.to, address: o.address, zone: o.zone, wanted: o.date || null, extra: o.extra || "", pay: o.pay, subtotal: C.total(o.lines), quote: o.quote, delivery_fee: z.fee, status: "new", paid: false, staff_note: "",
          lines: o.lines.map(function (l) { return l.t === "box" ? { t: "box", name: l.title, q: C.qty(l.q), price: C.line(l), items: l.it.map(item), box: C.box(l.c).n, ribbon: l.rib, tag: l.name, note: l.note, from: l.from } : Object.assign(item(l), { t: "item" }); }) };
        d.orders = d.orders.filter(function (x) { return x.ref !== o.ref; }); d.orders.unshift(row); keep(d); return { ref: o.ref, total: row.subtotal + (z.fee || 0) };
      });
    };
    return;
  }

  /* ---------- the real database ---------- */
  var busy = null;
  function call(path, o) {
    o = o || {}; var h = Object.assign({ apikey: KEY }, o.headers); if (o.token) h.Authorization = "Bearer " + o.token; if (o.json !== undefined) h["Content-Type"] = "application/json";
    return fetch(URL_ + path, { method: o.method || "GET", headers: h, body: o.json !== undefined ? JSON.stringify(o.json) : o.body, keepalive: !!o.keepalive }).catch(function () { throw oops("offline", "We couldn’t reach the database. Check your connection and try again."); }).then(function (r) {
      return r.text().then(function (t) { var b = null; try { b = t ? JSON.parse(t) : null; } catch (e) {} if (!r.ok) { b = b || {}; var e = oops(b.error_code || b.code || String(r.status), b.msg || b.message || b.error_description || "Something went wrong."); e.status = r.status; throw e; } return b; });
    });
  }
  function remember(s) { put(SES, { access_token: s.access_token, refresh_token: s.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (s.expires_in || 3600), email: (s.user || {}).email || (get(SES) || {}).email || "" }); return s.access_token; }
  function token() {
    var s = get(SES); if (!s) return Promise.reject(oops("signed_out")); if (s.expires_at - 60 > Date.now() / 1000) return Promise.resolve(s.access_token);
    if (!busy) busy = call("/auth/v1/token?grant_type=refresh_token", { method: "POST", json: { refresh_token: s.refresh_token } }).then(remember, function (e) { if (e.code === "offline" || e.status >= 500) throw e; var n = get(SES); if (n && n.refresh_token !== s.refresh_token) return n.access_token; put(SES, null); throw oops("signed_out"); }).finally(function () { busy = null; });
    return busy;
  }
  var mine = function (path, o) { return token().then(function (t) { return call(path, Object.assign({ token: t }, o)); }).catch(function (e) { if (e.status === 401) { put(SES, null); throw oops("signed_out"); } throw e; }); };
  var rest = "/rest/v1/", back = { Prefer: "return=representation" };
  var one = function (r) { if (!r || !r.length) throw oops("denied", "That change wasn’t saved. Your login may not have permission."); return r[0]; };

  DB.signIn = function (email, password) { return call("/auth/v1/token?grant_type=password", { method: "POST", json: { email: email, password: password } }).then(remember); };
  DB.signOut = function () { var s = get(SES); put(SES, null); return s ? call("/auth/v1/logout?scope=local", { method: "POST", token: s.access_token }).catch(function () {}) : Promise.resolve(); };
  DB.user = function () { return mine(rest + "rpc/is_admin", { method: "POST", json: {} }).then(function (yes) { if (yes !== true) throw oops("not_owner"); return { email: get(SES).email }; }); };
  DB.password = function (p) { return mine("/auth/v1/user", { method: "PUT", json: { password: p } }); };
  DB.load = function () { return Promise.all(["products", "packaging", "gifts", "settings"].map(function (t) { return mine(rest + t + "?select=*" + (t === "settings" ? "" : "&order=sort,id")); })).then(function (r) { return { products: r[0], packaging: r[1], gifts: r[2], settings: (r[3][0] || {}).data || {} }; }); };
  DB.orders = function () { return mine(rest + "orders?select=*&order=created_at.desc&limit=1000"); };
  DB.save = function (t, row, isNew) {
    if (isNew) return mine(rest + t, { method: "POST", json: row, headers: back }).then(one);
    var k = t === "orders" ? "ref" : "id", b = Object.assign({}, row); delete b[k]; return mine(rest + t + "?" + k + "=eq." + encodeURIComponent(row[k]), { method: "PATCH", json: b, headers: back }).then(one);
  };
  DB.remove = function (t, id) { return mine(rest + t + "?id=eq." + encodeURIComponent(id), { method: "DELETE", headers: back }).then(one); };
  DB.settings = function (s) { return mine(rest + "settings", { method: "POST", json: { id: 1, data: s }, headers: { Prefer: "return=representation,resolution=merge-duplicates" } }).then(one); };
  DB.photo = function (id, blob) { var p = id + "-" + Date.now().toString(36) + (blob.type === "image/webp" ? ".webp" : ".jpg"); return mine("/storage/v1/object/photos/" + p, { method: "POST", body: blob, headers: { "Content-Type": blob.type, "Cache-Control": "max-age=31536000" } }).then(function () { return URL_ + "/storage/v1/object/public/photos/" + p; }); };
  DB.place = function (o) { return call(rest + "rpc/place_order", { method: "POST", json: { o: o }, keepalive: true }); };
})();
