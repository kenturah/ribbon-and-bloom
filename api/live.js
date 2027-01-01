// The newest products, prices and shop details, as a small script the pages load.
// Vercel keeps a copy for a few seconds, so the database isn't asked on every visit.
require("../js/config.js");
const cfg = globalThis.RB_CONFIG;

const FILTER = { products: "&hidden=is.false&order=sort,id", gifts: "&hidden=is.false&order=sort,id", packaging: "&order=sort,id", settings: "" };

async function rows() {
  const base = cfg.supabaseUrl.replace(/\/+$/, "") + "/rest/v1/";
  const read = async (t) => {
    const r = await fetch(base + t + "?select=*" + FILTER[t], { headers: { apikey: cfg.supabaseKey }, signal: AbortSignal.timeout(5000) });
    if (!r.ok) throw new Error(t + " " + r.status);
    return r.json();
  };
  const [products, packaging, gifts, settings] = await Promise.all(["products", "packaging", "gifts", "settings"].map(read));
  return { products, packaging, gifts, settings: (settings[0] || {}).data || {} };
}

module.exports = async function handler(req, res) {
  res.setHeader("Content-Type", "text/javascript; charset=utf-8");
  if (!cfg.supabaseUrl || !cfg.supabaseKey) { res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60"); return res.status(200).send("/* no database connected */"); }
  try {
    const d = await rows();
    if (!d.products.length) throw new Error("no products");
    res.setHeader("Cache-Control", "public, max-age=0, s-maxage=15, stale-while-revalidate=60, stale-if-error=86400");
    return res.status(200).send("window.RB_LIVE=" + JSON.stringify(d) + ";");
  } catch (e) {
    console.error("live catalogue:", e.message);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send("/* database not reachable, using the starting list */");
  }
};
module.exports.rows = rows;
