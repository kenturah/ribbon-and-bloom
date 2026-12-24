// Runs on Vercel, not in the browser. Asks Paystack whether a payment really happened
// and checks the amount against OUR prices, so nobody can pay ₦100 for a ₦50,000 box.
// Set PAYSTACK_SECRET_KEY in Vercel > Project > Settings > Environment Variables.
require("../js/config.js");
require("../js/catalog.js");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ paid: false });
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return res.status(503).json({ paid: false, reason: "not configured" });

  const { reference, cart, zone } = req.body || {};
  const C = globalThis.RB_CATALOG, area = globalThis.RB_CONFIG.delivery.find((z) => z.id === zone);
  const lineOk = (l) => l && (l.t === "box" ? C.box(l.c) && Array.isArray(l.it) && l.it.length && l.it.every((i) => i && C.product(i.id)) : C.product(l.id));
  if (!/^[\w.=-]{4,100}$/.test(reference || "") || !Array.isArray(cart) || !cart.length || !cart.every(lineOk) || !area) return res.status(400).json({ paid: false });

  try {
    const r = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(reference), { headers: { Authorization: "Bearer " + secret } });
    const t = (await r.json()).data || {};
    const due = Math.round((C.total(cart) + (area.fee || 0)) * 100);
    return res.status(200).json({ paid: t.status === "success" && t.currency === "NGN" && t.amount >= due });
  } catch (e) {
    return res.status(502).json({ paid: false });
  }
};
