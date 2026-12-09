# Solana Daily Pulse

**A daily Solana market recap generator** — built for the CoinGecko × Superteam
Long Tail hackathon (Analytics, Data & Media track).

Every day it turns live CoinGecko market data into three things people can
read, watch and share:

1. **A 60-second vertical recap video** (9:16, Remotion) — SOL headline,
   top movers, gainers vs losers, trending tokens.
2. **A text recap** (`recap.md`) — thread-style, ready to post.
3. **A live static dashboard** (`site/index.html`) — same data, with a
   one-click live refresh straight from the browser.

## How CoinGecko API is used

CoinGecko is the product's only data source. `scripts/fetch.mjs` calls the
CoinGecko public API (no key required for these endpoints):

- `GET /simple/price?ids=solana` — SOL price, 24h change, volume, market cap
- `GET /coins/markets?category=solana-ecosystem` — top Solana-ecosystem
  tokens by market cap, 24h gainers/losers
- `GET /search/trending` — trending tokens
- `GET /coins/list/new` — new listings (needs the free Analyst API key)

Results are cached to `data/latest.json`. The video (`video/`), the
dashboard (`site/`) and the text recap (`recap.md`) are all generated from
that single snapshot, so every output agrees with the others.
Set `COINGECKO_API_KEY` (demo key) in `.env` to raise the rate limit and
unlock the new-listings endpoint — see `.env.example`. Never commit a key.

## How Solana is used

The product is about Solana itself: it tracks SOL and the Solana-ecosystem
token category on CoinGecko, ranks movers inside that ecosystem, and the
recap is published as a daily pulse for Solana holders and traders. (On-chain
features — e.g. a wallet watchlist — are on the roadmap, not in this build.)

## Run it

```bash
# 1. Fetch fresh data (public API, no key needed)
node scripts/fetch.mjs

# 2. Build the dashboard + text recap + video data
node scripts/build-site.mjs
node scripts/recap.mjs
node scripts/prepare-video-data.mjs

# 3. Open the dashboard
open site/index.html

# 4. Render the 60-second recap video (needs node_modules installed)
cd video && npm install && npm run render
```

Requires Node 20+ and ffmpeg (for the music slice used in the video).

## Attribution

Data provided by [CoinGecko](https://www.coingecko.com).
Music: Diamond Eyes — "Stay" [NCS Release] (NoCopyrightSounds).
Not financial advice.

## Screenshots

![Dashboard hero — SOL price with rocket/meteor price-change animation](screenshots/shot-1-dashboard-hero.png)

![Top 10 tokens, gainers vs losers](screenshots/shot-2-dashboard-movers.png)

![Trending tokens and new listings](screenshots/shot-3-dashboard-trending.png)

![SOL hero with falling-meteor animation when the price is down](screenshots/shot-5-hero-meteor.png)
