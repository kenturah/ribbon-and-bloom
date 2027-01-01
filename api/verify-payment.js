// Runs on Vercel, not in the browser. Asks Paystack whether a payment really happened,
// checks the amount against the order WE saved, then marks that order paid.
// Needs two secrets in Vercel > Project > Settings > Environment Variables:
//   PAYSTACK_SECRET_KEY   from Paystack
//   SUPABASE_SECRET_KEY   from Supabase (sb_secret_...). Never put either in the code.
require("../js/config.js");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ paid: false });
  const cfg = globalThis.RB_CONFIG, paystack = process.env.PAYSTACK_SECRET_KEY, key = process.env.SUPABASE_SECRET_KEY;
  if (!paystack || !key || !cfg.supabaseUrl) return res.status(503).json({ paid: false, reason: "not configured" });

  const reference = String((req.body || {}).reference || "");
  if (!/^RB-[A-Z0-9]{6,12}$/.test(reference)) return res.status(400).json({ paid: false });
  const url = cfg.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/orders?ref=eq." + reference;
  const headers = { apikey: key, "Content-Type": "application/json" };
  if (key.startsWith("eyJ")) headers.Authorization = "Bearer " + key; // older style of key

  try {
    const found = await fetch(url + "&select=subtotal,delivery_fee", { headers });
    if (!found.ok) throw new Error("orders " + found.status);
    const order = (await found.json())[0];
    if (!order) return res.status(404).json({ paid: false });
    const r = await fetch("https://api.paystack.co/transaction/verify/" + reference, { headers: { Authorization: "Bearer " + paystack } });
    const t = (await r.json()).data || {};
    const due = (order.subtotal + (order.delivery_fee || 0)) * 100;
    const paid = t.status === "success" && t.currency === "NGN" && t.reference === reference && t.amount >= due;
    if (paid) { const up = await fetch(url, { method: "PATCH", headers, body: JSON.stringify({ paid: true }) }); if (!up.ok) console.error("could not mark paid", reference, up.status); }
    return res.status(200).json({ paid });
  } catch (e) {
    console.error("verify payment:", e.message);
    return res.status(502).json({ paid: false });
  }
};
