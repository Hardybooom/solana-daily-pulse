// Solana Daily Pulse — text recap generator (thread-style, English).
// Reads data/latest.json, writes recap.md. Pure data, no invented facts.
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
const date = new Date(d.fetchedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const STABLE = new Set(['USDT', 'USDC', 'USDS', 'DAI', 'FDUSD', 'PYUSD', 'USD1', 'USDE', 'USDG', 'USDY']);
const isPegged = (c) =>
  STABLE.has(c.symbol) ||
  (c.price >= 0.95 && c.price <= 1.25 && Math.abs(c.change24h ?? 0) < 0.1); // pegged / tokenized-dollar funds barely move
const movers = d.topByMarketCap.filter((c) => !isPegged(c)).slice(0, 5);

const lines = [];
lines.push(`🧵 Solana Daily Pulse — ${date}`);
lines.push('');
const solM = d.topByMarketCap.find((c) => c.id === 'solana');
const solPrice = solM ? solM.price : d.sol.price;
const solChange = solM ? solM.change24h : d.sol.change24h;
lines.push(`1/ SOL is ${fmtUsd(solPrice)} (${fmtPct(solChange)} in 24h). Volume ${fmtBig(d.sol.volume24h)}, market cap ${fmtBig(d.sol.marketCap)}.`);
lines.push('');
lines.push(`2/ Biggest Solana-ecosystem tokens by market cap:`);
for (const c of movers) lines.push(`   • ${c.symbol} — ${fmtUsd(c.price, c.price < 1 ? 4 : 2)} (${fmtPct(c.change24h)})`);
lines.push('');
if (d.gainers.length) {
  lines.push(`3/ Top gainers (24h): ${d.gainers.slice(0, 3).map((c) => `${c.symbol} ${fmtPct(c.change24h)}`).join(', ')}.`);
  lines.push('');
}
if (d.losers.length) {
  lines.push(`4/ Top losers (24h): ${d.losers.slice(0, 3).map((c) => `${c.symbol} ${fmtPct(c.change24h)}`).join(', ')}.`);
  lines.push('');
}
if (d.trending.length) {
  lines.push(`5/ Trending now: ${d.trending.slice(0, 5).map((c) => `${c.symbol}`).join(', ')}.`);
  lines.push('');
}
lines.push(`Data: CoinGecko. Not financial advice.`);
lines.push(`Full dashboard: see index.html in this repo.`);

writeFileSync(join(ROOT, 'recap.md'), lines.join('\n') + '\n');
console.log('Wrote recap.md');
