// Solana Daily Pulse — data fetcher (CoinGecko public API, no key required).
// The free Analyst API key (claimed separately) is read from env when present:
//   COINGECKO_API_KEY  -> sent as x-cg-demo-api-key (demo key) / x-cg-pro-api-key (pro key)
//   COINGECKO_API_KEY_TYPE -> "demo" (default) or "pro"
// Without a key, the public endpoints below are used as-is.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'data', 'latest.json');
// Pro keys must use the Pro base URL; demo keys / no key use the public one.
const BASE = process.env.COINGECKO_API_KEY_TYPE === 'pro'
  ? 'https://pro-api.coingecko.com/api/v3'
  : 'https://api.coingecko.com/api/v3';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function headers() {
  const h = { accept: 'application/json', 'user-agent': 'SolanaDailyPulse/1.0 (hackathon demo)' };
  const key = process.env.COINGECKO_API_KEY;
  if (key) {
    h[process.env.COINGECKO_API_KEY_TYPE === 'pro' ? 'x-cg-pro-api-key' : 'x-cg-demo-api-key'] = key;
  }
  return h;
}

async function get(path, { retries = 2 } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(BASE + path, { headers: headers() });
    if (res.ok) return res.json();
    if (res.status === 429 && attempt < retries) {
      console.warn(`429 on ${path}, waiting 30s…`);
      await sleep(30000);
      continue;
    }
    throw new Error(`GET ${path} -> HTTP ${res.status}`);
  }
}

const pick = (c) => ({
  id: c.id,
  symbol: c.symbol?.toUpperCase(),
  name: c.name,
  price: c.current_price,
  change24h: c.price_change_percentage_24h,
  marketCap: c.market_cap,
  volume24h: c.total_volume,
  marketCapRank: c.market_cap_rank,
});

async function main() {
  console.log('Fetching CoinGecko public API…');
  const [sol, markets] = await Promise.all([
    get('/simple/price?ids=solana&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true'),
    get('/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=50&page=1&price_change_percentage=24h'),
  ]);
  await sleep(1000);
  const trending = await get('/search/trending').catch((e) => {
    console.warn('trending failed:', e.message);
    return { coins: [] };
  });
  await sleep(1000);
  const newList = await get('/coins/list/new').catch((e) => {
    console.warn('new listings failed:', e.message);
    return [];
  });

  const sorted = [...markets].sort((a, b) => (b.price_change_percentage_24h ?? -1e9) - (a.price_change_percentage_24h ?? -1e9));
  const data = {
    fetchedAt: new Date().toISOString(),
    source: 'CoinGecko public API (api.coingecko.com/api/v3)',
    attribution: 'Data provided by CoinGecko',
    sol: {
      price: sol.solana.usd,
      change24h: sol.solana.usd_24h_change,
      volume24h: sol.solana.usd_24h_vol,
      marketCap: sol.solana.usd_market_cap,
    },
    topByMarketCap: markets.slice(0, 15).map(pick),
    gainers: sorted.filter((c) => c.price_change_percentage_24h > 0).slice(0, 5).map(pick),
    losers: sorted.filter((c) => c.price_change_percentage_24h < 0).slice(-5).reverse().map(pick),
    trending: (trending.coins || []).slice(0, 7).map((t) => ({
      id: t.item.id,
      symbol: t.item.symbol?.toUpperCase(),
      name: t.item.name,
      marketCapRank: t.item.market_cap_rank,
      score: t.item.score,
    })),
    newListings: (Array.isArray(newList) ? newList : []).slice(0, 8).map((c) => ({ id: c.id, symbol: c.symbol?.toUpperCase(), name: c.name })),
  };

  mkdirSync(join(ROOT, 'data'), { recursive: true });
  writeFileSync(OUT, JSON.stringify(data, null, 2));
  console.log(`Wrote ${OUT}`);
  console.log(`SOL $${data.sol.price} (${data.sol.change24h?.toFixed(2)}% 24h), ${markets.length} ecosystem tokens, ${data.trending.length} trending, ${data.newListings.length} new listings`);
}

main().catch((e) => { console.error(e); process.exit(1); });
