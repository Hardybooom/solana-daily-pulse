import React from 'react';
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { pulseData } from './data';

// Solana Daily Pulse — 60-second vertical market recap (720x1280, 30fps).
// Product demo video for the CoinGecko x Superteam Long Tail hackathon.
// Data is real CoinGecko data, prepared by scripts/prepare-video-data.mjs.
const BG = '#0A0A18';
const TEXT = '#F2F2F8';
const DIM = '#9A9AB5';
const TEAL = '#14F195';
const PURPLE = '#9945FF';
const GREEN = '#2FD47A';
const RED = '#FF5D6C';

export const SolanaDailyPulse: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = (delay: number) => spring({ frame: frame - delay, fps, config: { damping: 200 } });
  const vis = (a: number, b: number, c: number, d: number) =>
    interpolate(frame, [a, b, c, d], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  // SOL price count-up (scene B, frames 170-230)
  const priceNow = interpolate(frame, [170, 230], [0, pulseData.sol.priceNum], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const priceStr = '$' + priceNow.toFixed(2);
  const chgColor = pulseData.sol.changeNum >= 0 ? GREEN : RED;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, color: TEXT, fontFamily: 'sans-serif', overflow: 'hidden' }}>
      <Audio src={staticFile('stay-60s.mp3')} volume={0.55} />
      {/* diagonal accent bands */}
      <div style={{ position: 'absolute', top: 180, left: -300, width: 1400, height: 18, backgroundColor: TEAL, opacity: 0.5, transform: 'rotate(-18deg)' }} />
      <div style={{ position: 'absolute', top: 210, left: -300, width: 1400, height: 8, backgroundColor: PURPLE, opacity: 0.5, transform: 'rotate(-18deg)' }} />
      <div style={{ position: 'absolute', bottom: 140, left: -300, width: 1400, height: 8, backgroundColor: PURPLE, opacity: 0.35, transform: 'rotate(-18deg)' }} />

      {/* A: 0-5s title */}
      <div style={{ opacity: vis(0, 12, 128, 150), position: 'absolute', top: 430, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 88, fontWeight: 900, color: TEXT, transform: `scale(${s(0)})` }}>SOLANA</div>
        <div style={{ fontSize: 88, fontWeight: 900, color: TEAL, transform: `scale(${s(12)})` }}>DAILY PULSE</div>
        <div style={{ fontSize: 34, color: DIM, marginTop: 28 }}>{pulseData.date}</div>
        <div style={{ fontSize: 30, color: TEXT, marginTop: 10 }}>60-second market recap</div>
      </div>

      {/* B: 5-20s SOL hero */}
      <div style={{ opacity: vis(150, 162, 578, 600), position: 'absolute', top: 0, width: '100%' }}>
        <div style={{ paddingTop: 300, textAlign: 'center' }}>
          <div style={{ fontSize: 32, letterSpacing: 6, color: DIM }}>SOLANA &bull; SOL</div>
          <div style={{ fontSize: 120, fontWeight: 900, color: TEXT, marginTop: 12 }}>{priceStr}</div>
          <div style={{ display: 'inline-block', fontSize: 44, fontWeight: 800, color: chgColor, backgroundColor: chgColor === GREEN ? 'rgba(47,212,122,.14)' : 'rgba(255,93,108,.14)', padding: '10px 28px', borderRadius: 999, marginTop: 18 }}>
            {pulseData.sol.change} &nbsp;24h
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 56, marginTop: 44 }}>
            <div><div style={{ fontSize: 40, fontWeight: 800 }}>{pulseData.sol.volume}</div><div style={{ fontSize: 26, color: DIM, marginTop: 6 }}>24h volume</div></div>
            <div><div style={{ fontSize: 40, fontWeight: 800 }}>{pulseData.sol.marketCap}</div><div style={{ fontSize: 26, color: DIM, marginTop: 6 }}>Market cap</div></div>
          </div>
          <div style={{ fontSize: 32, color: TEXT, marginTop: 52, padding: '0 60px' }}>{pulseData.mood}</div>
        </div>
      </div>

      {/* C: 20-35s top movers */}
      <div style={{ opacity: vis(600, 612, 1028, 1050), position: 'absolute', top: 0, width: '100%' }}>
        <div style={{ padding: '230px 56px 0' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: TEXT }}>Top movers</div>
          <div style={{ fontSize: 26, color: DIM, marginTop: 6 }}>Solana ecosystem &bull; by market cap</div>
          <div style={{ marginTop: 30 }}>
            {pulseData.movers.map((m, i) => (
              <div key={m.symbol} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 4px', borderTop: i === 0 ? 'none' : '1px solid #23234A', transform: `translateX(${interpolate(frame, [620 + i * 18, 660 + i * 18], [-60, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })}px)`, opacity: interpolate(frame, [620 + i * 18, 650 + i * 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) }}>
                <div><span style={{ fontSize: 36, fontWeight: 800 }}>{m.symbol}</span><span style={{ fontSize: 26, color: DIM, marginLeft: 12 }}>{m.name}</span></div>
                <div style={{ textAlign: 'right' }}><div style={{ fontSize: 34, fontWeight: 700 }}>{m.price}</div><div style={{ fontSize: 28, fontWeight: 700, color: m.changeNum >= 0 ? GREEN : RED }}>{m.change}</div></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* D: 35-48s gainers vs losers */}
      <div style={{ opacity: vis(1050, 1062, 1418, 1440), position: 'absolute', top: 0, width: '100%' }}>
        <div style={{ padding: '250px 56px 0' }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: GREEN }}>Top gainers &middot; 24h</div>
          <div style={{ marginTop: 18 }}>
            {pulseData.gainers.map((g) => (
              <div key={g.symbol} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 4px', borderTop: '1px solid #23234A' }}>
                <div><span style={{ fontSize: 36, fontWeight: 800 }}>{g.symbol}</span><span style={{ fontSize: 26, color: DIM, marginLeft: 12 }}>{g.name}</span></div>
                <div style={{ fontSize: 36, fontWeight: 800, color: GREEN }}>{g.change}</div>
              </div>
            ))}
          </div>
          <div style={{ fontSize: 40, fontWeight: 900, color: RED, marginTop: 44 }}>Top losers &middot; 24h</div>
          <div style={{ marginTop: 18 }}>
            {pulseData.losers.map((l) => (
              <div key={l.symbol} style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 4px', borderTop: '1px solid #23234A' }}>
                <div><span style={{ fontSize: 36, fontWeight: 800 }}>{l.symbol}</span><span style={{ fontSize: 26, color: DIM, marginLeft: 12 }}>{l.name}</span></div>
                <div style={{ fontSize: 36, fontWeight: 800, color: RED }}>{l.change}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* E: 48-60s trending + close */}
      <div style={{ opacity: vis(1440, 1452, 1788, 1800), position: 'absolute', top: 0, width: '100%', textAlign: 'center' }}>
        <div style={{ paddingTop: 330 }}>
          <div style={{ fontSize: 40, fontWeight: 900, color: TEXT }}>Trending now</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap', marginTop: 28, padding: '0 60px' }}>
            {pulseData.trending.map((t) => (
              <span key={t} style={{ fontSize: 34, fontWeight: 800, backgroundColor: '#1B1B38', border: '1px solid #2C2C55', padding: '12px 26px', borderRadius: 999 }}>{t}</span>
            ))}
          </div>
          <div style={{ fontSize: 52, fontWeight: 900, color: TEAL, marginTop: 64 }}>SOLANA DAILY PULSE</div>
          <div style={{ fontSize: 28, color: DIM, marginTop: 18 }}>Data: CoinGecko &bull; Not financial advice</div>
          <div style={{ fontSize: 28, color: DIM, marginTop: 8 }}>Fresh every day &bull; solana-daily-pulse</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
