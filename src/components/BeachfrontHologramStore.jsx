import React, { useState } from 'react';

const PAYPAL_BUSINESS = 'fluidmotion.tv@gmail.com';

const BOOKS = [
  {
    id: 'distinguished-thoughts',
    titleEn: 'Distinguished Thoughts',
    titleJa: '卓越した思考 (Distinguished Thoughts)',
    author: 'Dr. Agonine',
    tier: 9,
    pedestalColor: '#00f0ff',
    summaryEn: 'Foundational digital edition exploring harmonic resonance and sovereign thought.',
    summaryJa: '調和共鳴と主権的思考を探求するデジタル初版。'
  },
  {
    id: 'angles-and-daemons',
    titleEn: 'Angles and Daemons',
    titleJa: 'アングルズ＆デーモンズ (Angles and Daemons)',
    author: 'Dr. Agonine',
    tier: 27,
    pedestalColor: '#ffaa00',
    summaryEn: 'Original novel exploring non-linear geometry and coastal consciousness.',
    summaryJa: '非線形幾何学と沿岸の意識を描くオリジナル長編小説。'
  },
  {
    id: 'future-fluid-media',
    titleEn: 'The Future Fluid Media Framework',
    titleJa: 'フューチャー・フルイド・メディア・フレームワーク',
    author: 'Dr. Agonine',
    tier: 54,
    pedestalColor: '#39ff14',
    summaryEn: 'Complete architectural blueprint for spatial WebGL storefronts and 36-clock nonary systems.',
    summaryJa: '空間WebGLストアフロントと36クロック非進法システムの完全設計書。'
  }
];

const TIERS = [3, 9, 27, 54, 81, 162, 486, 1458, 5400];

export default function BeachfrontHologramStore() {
  const [lang, setLang] = useState('en');
  const [selectedBook, setSelectedBook] = useState(BOOKS[0]);
  const [selectedTier, setSelectedTier] = useState(BOOKS[0].tier);
  const [kombuchaClicks, setKombuchaClicks] = useState(0);

  const isJa = lang === 'ja';
  const paypalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(
    PAYPAL_BUSINESS
  )}&item_name=${encodeURIComponent(
    `${selectedBook.titleEn} (Digital Publication - Tier $${selectedTier})`
  )}&amount=${selectedTier}&currency_code=USD&no_shipping=1`;

  return (
    <div style={{ minHeight: '100vh', background: 'radial-gradient(circle at top, #071b2e 0%, #020810 100%)', color: '#e6f7ff', fontFamily: 'system-ui, sans-serif', padding: '24px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0,240,255,0.25)', paddingBottom: '16px' }}>
        <div>
          <h1 style={{ margin: 0, letterSpacing: '2px', fontSize: '1.6rem', color: '#00f0ff' }}>
            FLUID MOTION TV — {isJa ? '3Dビーチフロント・ホログラムショップ' : '3D BEACHFRONT HOLOGRAM SHOP'}
          </h1>
          <p style={{ margin: '4px 0 0', opacity: 0.75, fontSize: '0.9rem' }}>
            {isJa ? 'ニュージーランド西海岸 • ゼロトラッキング主権ストア' : 'West Coast, New Zealand • Zero-Tracking Sovereign Storefront'}
          </p>
        </div>

        <button
          onClick={() => setLang(isJa ? 'en' : 'ja')}
          style={{ background: 'rgba(0,240,255,0.12)', border: '1px solid #00f0ff', color: '#00f0ff', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
        >
          {isJa ? 'ENGLISH' : '日本語 (JA)'}
        </button>
      </header>

      {/* 3-Pedestal Holographic Display */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginTop: '32px' }}>
        {BOOKS.map((book) => {
          const active = selectedBook.id === book.id;
          return (
            <div
              key={book.id}
              onClick={() => {
                setSelectedBook(book);
                setSelectedTier(book.tier);
              }}
              style={{
                cursor: 'pointer',
                padding: '22px',
                borderRadius: '14px',
                background: active ? 'rgba(0, 240, 255, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${active ? book.pedestalColor : 'rgba(255,255,255,0.12)'}`,
                boxShadow: active ? `0 0 24px ${book.pedestalColor}44` : 'none',
                transition: 'all 0.25s ease'
              }}
            >
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '1.5px', color: book.pedestalColor }}>
                {isJa ? 'ホログラム台座' : 'HOLOGRAPHIC PEDESTAL'} • ${book.tier}
              </div>
              <h2 style={{ margin: '10px 0 6px', fontSize: '1.2rem' }}>{isJa ? book.titleJa : book.titleEn}</h2>
              <div style={{ fontSize: '0.85rem', opacity: 0.8, marginBottom: '12px' }}>{book.author}</div>
              <p style={{ fontSize: '0.9rem', lineHeight: 1.5, opacity: 0.9 }}>
                {isJa ? book.summaryJa : book.summaryEn}
              </p>
            </div>
          );
        })}
      </section>

      {/* Nonary Tier Selector & PayPal Digital Checkout */}
      <section style={{ marginTop: '36px', padding: '24px', borderRadius: '14px', background: 'rgba(0, 20, 36, 0.75)', border: '1px solid rgba(0,240,255,0.25)' }}>
        <h3 style={{ marginTop: 0, color: '#00f0ff' }}>
          {isJa ? 'デジタル出版ティア選択 (3と9の倍数)' : 'Digital Publication Tier (Multiples of 3 & 9)'}
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '20px' }}>
          {TIERS.map((amount) => (
            <button
              key={amount}
              onClick={() => setSelectedTier(amount)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: selectedTier === amount ? '2px solid #00f0ff' : '1px solid rgba(255,255,255,0.2)',
                background: selectedTier === amount ? 'rgba(0,240,255,0.2)' : 'transparent',
                color: '#fff',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              ${amount}
            </button>
          ))}
        </div>

        <a
          href={paypalUrl}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-block',
            padding: '14px 28px',
            borderRadius: '8px',
            background: '#00f0ff',
            color: '#020810',
            fontWeight: 700,
            textDecoration: 'none',
            letterSpacing: '0.5px'
          }}
        >
          {isJa
            ? `PayPalでデジタル版を購入 ($${selectedTier} USD)`
            : `Acquire Digital Edition via PayPal ($${selectedTier} USD)`}
        </a>
        <div style={{ marginTop: '10px', fontSize: '0.8rem', opacity: 0.65 }}>
          Verified Business PayPal: {PAYPAL_BUSINESS} • Digital Publications Only
        </div>
      </section>

      {/* Hidden Kombucha Easter Egg Trigger */}
      <footer style={{ marginTop: '48px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem', opacity: 0.6 }}>
        <span>Dragon 9 Ecosystem • 432 Hz Harmonic Architecture</span>
        <span
          onClick={() => setKombuchaClicks((c) => c + 1)}
          title="FlowTouch 3D"
          style={{ cursor: 'pointer', userSelect: 'none' }}
        >
          {kombuchaClicks >= 3 ? '🍹 Kombucha Frequency Unlocked (528 Hz)' : '◈'}
        </span>
      </footer>
    </div>
  );
}
