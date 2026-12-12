import React, { useEffect, useRef, useState } from 'react';

export default function PwawaApp() {
  const canvasRef = useRef(null);
  const audioCtxRef = useRef(null);
  const [lang, setLang] = useState('mi');
  const [pulseActive, setPulseActive] = useState(false);

  const isMi = lang === 'mi';

  // Single-chime 432 Hz / 528 Hz harmonic pulse (no continuous drone, no Spotify)
  const triggerHarmonicChime = () => {
    setPulseActive(true);
    setTimeout(() => setPulseActive(false), 1200);
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContext();
      }
      const ctx = audioCtxRef.current;
      const now = ctx.currentTime;

      [432, 528].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.15);
        gain.gain.setValueAtTime(0.001, now + idx * 0.15);
        gain.gain.exponentialRampToValueAtTime(0.12, now + idx * 0.15 + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.15 + 1.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.15);
        osc.stop(now + idx * 0.15 + 1.45);
      });
    } catch {
      // Ignore if browser blocks audio before gesture
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let frameId;
    let t = 0;

    const render = () => {
      frameId = requestAnimationFrame(render);
      t += 0.03;
      const w = (canvas.width = canvas.offsetWidth);
      const h = (canvas.height = canvas.offsetHeight);

      ctx.fillStyle = '#03111e';
      ctx.fillRect(0, 0, w, h);

      for (let layer = 0; layer < 4; layer++) {
        ctx.beginPath();
        ctx.strokeStyle = layer % 2 === 0 ? 'rgba(0, 240, 255, 0.65)' : 'rgba(57, 255, 20, 0.45)';
        ctx.lineWidth = 2;
        for (let x = 0; x <= w; x += 6) {
          const y =
            h * 0.5 +
            Math.sin(x * 0.015 + t + layer) * (24 + layer * 8) +
            Math.cos(x * 0.008 - t * 0.7) * 14;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };
    render();
    return () => cancelAnimationFrame(frameId);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#020810', color: '#e6f7ff', padding: '20px', fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0,240,255,0.25)', paddingBottom: '12px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.45rem', color: '#00f0ff', letterSpacing: '1.5px' }}>
            PWAWA — {isMi ? 'Awa (River) • Wai (Water)' : 'Fluid Motion Progressive Web App'}
          </h1>
          <p style={{ margin: '4px 0 0', opacity: 0.75, fontSize: '0.88rem' }}>
            {isMi ? 'Te Puaha o Waikato • Pāua Power for People' : 'West Coast, New Zealand • Zero-Tracking PWA'}
          </p>
        </div>

        <button
          onClick={() => setLang(isMi ? 'en' : 'mi')}
          style={{ background: 'rgba(0,240,255,0.12)', border: '1px solid #00f0ff', color: '#00f0ff', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer', fontWeight: 600 }}
        >
          {isMi ? 'ENGLISH' : 'TE REO MĀORI'}
        </button>
      </header>

      <canvas
        ref={canvasRef}
        style={{
          width: '100%',
          height: '280px',
          marginTop: '20px',
          borderRadius: '14px',
          border: '1px solid rgba(0,240,255,0.3)',
          display: 'block'
        }}
      />

      <div style={{ marginTop: '20px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
        <button
          onClick={triggerHarmonicChime}
          style={{
            padding: '12px 22px',
            borderRadius: '8px',
            border: 'none',
            background: pulseActive ? '#39ff14' : '#00f0ff',
            color: '#020810',
            fontWeight: 700,
            cursor: 'pointer'
          }}
        >
          {isMi ? 'Whakatangi 432 Hz / 528 Hz (Chime)' : 'Trigger 432 Hz / 528 Hz Harmonic Pulse'}
        </button>
        <span style={{ fontSize: '0.85rem', opacity: 0.75 }}>
          {isMi ? 'Kāore he oro mau tonu (Continuous drone OFF)' : 'Clean harmonic impulse • Continuous drone disabled'}
        </span>
      </div>
    </div>
  );
}
