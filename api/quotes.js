// ============================================================
// GET /api/quotes?symbols=AAPL,VWRL.L,BTC-USD&currency=GBP
//
// Live prices for the Command Center (hub.html) portfolio.
// Uses Yahoo Finance's public chart endpoint (no API key needed)
// and converts every quote into the requested display currency,
// including London prices quoted in pence (GBp).
//
// Symbols use Yahoo's format:
//   US stocks  AAPL, NVDA      London  VWRL.L, VUAG.L
//   Crypto     BTC-USD         Other   SAP.DE, 7203.T, SHOP.TO
//
// Response:
// { currency:'GBP', at:<ms>, quotes:{ 'AAPL':{ price, prev, changePct,
//   currency:'USD', time, name, marketState } , 'BAD':{ error } } }
// ============================================================
const UA = 'Mozilla/5.0 (compatible; personal-dashboard/1.0)';
const MINOR = { GBp: ['GBP', 100], GBX: ['GBP', 100], ZAc: ['ZAR', 100], ILA: ['ILS', 100] };
const SYM_RE = /^[A-Za-z0-9.\-=^]{1,24}$/;

async function chart(sym) {
  for (const host of ['query1', 'query2']) {
    try {
      const r = await fetch(
        `https://${host}.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=1d&interval=1d`,
        { headers: { 'User-Agent': UA, Accept: 'application/json' } }
      );
      if (r.status === 404) return { error: 'Symbol not found' };
      if (!r.ok) continue;
      const j = await r.json();
      const m = j && j.chart && j.chart.result && j.chart.result[0] && j.chart.result[0].meta;
      if (!m || m.regularMarketPrice == null) {
        return { error: (j && j.chart && j.chart.error && j.chart.error.description) || 'No price' };
      }
      return {
        price: m.regularMarketPrice,
        prev: m.chartPreviousClose != null ? m.chartPreviousClose : (m.previousClose != null ? m.previousClose : null),
        currency: m.currency || 'USD',
        time: m.regularMarketTime ? m.regularMarketTime * 1000 : Date.now(),
        name: m.shortName || m.longName || null,
        marketState: m.marketState || null,
      };
    } catch (e) { /* try next host */ }
  }
  return { error: 'Price source unavailable' };
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET') return res.status(405).json({ error: 'method not allowed' });

  const q = req.query || {};
  const symbols = [...new Set(String(q.symbols || '').split(',').map(s => s.trim()).filter(s => SYM_RE.test(s)))].slice(0, 40);
  const target = /^[A-Z]{3}$/.test(String(q.currency || '')) ? String(q.currency) : 'USD';
  if (!symbols.length) return res.status(400).json({ error: 'symbols required' });

  const raw = await Promise.all(symbols.map(chart));

  // Normalise minor units (pence etc.) to their major currency.
  for (const r of raw) {
    if (r.error || !MINOR[r.currency]) continue;
    const [major, div] = MINOR[r.currency];
    r.price /= div; if (r.prev != null) r.prev /= div; r.currency = major;
  }

  // One FX lookup per foreign currency, e.g. USDGBP=X.
  const needed = [...new Set(raw.filter(r => !r.error && r.currency !== target).map(r => r.currency))];
  const fx = {};
  await Promise.all(needed.map(async c => {
    const f = await chart(`${c}${target}=X`);
    if (!f.error && f.price) fx[c] = f.price;
  }));

  const quotes = {};
  symbols.forEach((s, i) => {
    const r = raw[i];
    if (r.error) { quotes[s] = { error: r.error }; return; }
    const rate = r.currency === target ? 1 : fx[r.currency];
    if (!rate) { quotes[s] = { error: `No ${r.currency}→${target} rate` }; return; }
    const price = r.price * rate, prev = r.prev != null ? r.prev * rate : null;
    quotes[s] = {
      price, prev,
      changePct: prev ? (price / prev - 1) * 100 : null,
      currency: r.currency, time: r.time, name: r.name, marketState: r.marketState,
    };
  });

  res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
  return res.status(200).json({ currency: target, at: Date.now(), quotes });
}
