// Prepare display-ready data for the Remotion video: reads data/latest.json,
// writes video/src/data.ts (typed, formatted strings + raw numbers for animation).
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const d = JSON.parse(readFileSync(join(ROOT, 'data', 'latest.json'), 'utf8'));

const fmtUsd = (n, dp = 2) =>
  n == null ? 'n/a' : '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
const fmtBig = (n) => {
  if (n == null) return 'n/a';
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(1) + 'M';
  return fmtUsd(n, 0);
};
const fmtPct = (n) => (n == null ? 'n/a' : (n >= 0 ? '+' : '') + n.toFixed(1) + '%');
const dateStr = new Date(d.fetchedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const STABLE = new Set(['USDT', 'USDC', 'USDS', 'DAI', 'FDUSD', 'PYUSD', 'USD1', 'USDE', 'USDG', 'USDY']);
const isPegged = (c) =>
  STABLE.has(c.symbol) ||
  (c.price >= 0.95 && c.price <= 1.25 && Math.abs(c.change24h ?? 0) < 0.1); // pegged / tokenized-dollar funds barely move

const movers = d.topByMarketCap.filter((c) => !isPegged(c)).slice(0, 5).map((c) => ({
  symbol: c.symbol, name: c.name, price: fmtUsd(c.price, c.price < 1 ? 4 : 2), change: fmtPct(c.change24h), changeNum: c.change24h,
}));
// Hero uses the same markets snapshot as the movers table (one source of truth,
// so the hero price and the table price never disagree by a few cents).
const solM = d.topByMarketCap.find((c) => c.id === 'solana') || d.topByMarketCap[0];
const hero = {
  price: fmtUsd(solM.price, 2),
  priceNum: solM.price,
  change: fmtPct(solM.change24h),
  changeNum: solM.change24h ?? 0,
  volume: fmtBig(solM.volume24h ?? d.sol.volume24h),
  marketCap: fmtBig(solM.marketCap ?? d.sol.marketCap),
};
const green = d.topByMarketCap.filter((c) => (c.change24h ?? 0) >= 0).length;
const red = d.topByMarketCap.length - green;
const mood = hero.changeNum >= 0
  ? `SOL is green today — ${green} of the top 10 are up.`
  : `SOL is red today — ${red} of the top 10 are down.`;

const out = `// AUTO-GENERATED from data/latest.json — do not edit by hand.
// Regenerate with: node scripts/prepare-video-data.mjs
export const pulseData = {
  date: ${JSON.stringify(dateStr)},
  sol: {
    price: ${JSON.stringify(hero.price)},
    priceNum: ${hero.priceNum},
    change: ${JSON.stringify(hero.change)},
    changeNum: ${hero.changeNum},
    volume: ${JSON.stringify(hero.volume)},
    marketCap: ${JSON.stringify(hero.marketCap)},
  },
  mood: ${JSON.stringify(mood)},
  movers: ${JSON.stringify(movers)},
  gainers: ${JSON.stringify(d.gainers.slice(0, 3).map((c) => ({ symbol: c.symbol, name: c.name, change: fmtPct(c.change24h), changeNum: c.change24h })))},
  losers: ${JSON.stringify(d.losers.slice(0, 3).map((c) => ({ symbol: c.symbol, name: c.name, change: fmtPct(c.change24h), changeNum: c.change24h })))},
  trending: ${JSON.stringify(d.trending.slice(0, 5).map((t) => t.symbol))},
} as const;
`;
writeFileSync(join(ROOT, 'video', 'src', 'data.ts'), out);
console.log('Wrote video/src/data.ts');
console.log('date:', dateStr, '| SOL:', hero.price, hero.change, '| movers:', movers.map((m) => m.symbol).join(','));
