#!/usr/bin/env bash
set -e

PROJECT_ROOT="$PWD"
PUBLIC_DIR="$PROJECT_ROOT/public"

echo "=================================================="
echo "⚡ BUILDING DRAGON 9 MASTER INTERNET HUB"
echo "=================================================="

mkdir -p "$PUBLIC_DIR"

cat << 'HTML' > "$PUBLIC_DIR/hub.html"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#00ffcc">
  <title>Dragon 9 | Master Internet Hub</title>
  <link rel="manifest" href="/manifest.json">
  <link rel="stylesheet" href="/css/styles.css">
  <style>
    .hub-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 16px;
      margin-top: 24px;
    }
    .hub-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 20px;
      text-decoration: none;
      color: inherit;
      transition: all 0.2s ease;
      display: block;
    }
    .hub-card:hover {
      border-color: #00ffcc;
      transform: translateY(-2px);
      box-shadow: 0 10px 30px rgba(0, 255, 204, 0.15);
    }
    .hub-card h3 { color: #00ffcc; font-size: 1.1rem; margin-bottom: 6px; }
    .hub-card p { color: #8b8b9e; font-size: 0.85rem; }
    .section-title { margin-top: 32px; font-size: 1.3rem; color: #f0f0f5; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 8px; }
  </style>
</head>
<body>
  <div class="glass-container" style="max-width: 900px;">
    <header>
      <h1>⚡ DRAGON 9 HUB</h1>
      <p class="subtitle">The Fluid Motion of the Future — Master Control & Navigation</p>
    </header>

    <main>
      <section class="status-card">
        <h2>Sovereign Node Gateway</h2>
        <p id="connection-status">Checking network status...</p>
      </section>

      <h2 class="section-title">Core PWA Modules & Portals</h2>
      <div class="hub-grid">
        <a href="/" class="hub-card">
          <h3>PWA Launch Shell</h3>
          <p>Main interactive dashboard & module container.</p>
        </a>
        <a href="https://fluidmotiontv.tech" target="_blank" class="hub-card">
          <h3>Fluid Motion TV</h3>
          <p>Live streaming and ocean media broadcast channels.</p>
        </a>
        <a href="https://dragon9.online" target="_blank" class="hub-card">
          <h3>Dragon 9 Protocol</h3>
          <p>Temporal framework, 54-minute hours & Apex sync.</p>
        </a>
        <a href="/showroom.html" class="hub-card">
          <h3>3D FlowTouch Showroom</h3>
          <p>WebGL spatial gallery & interactive product viewer.</p>
        </a>
      </div>

      <h2 class="section-title">Sovereign Financials & Checkout</h2>
      <div class="hub-grid">
        <a href="https://paypal.me/fluidmotiontv" target="_blank" class="hub-card">
          <h3>DINERO 9 Checkout ($3 - $108)</h3>
          <p>Direct secure payment tiers for digital assets & dispatches.</p>
        </a>
        <a href="https://github.com/fluidmotiontv-oss" target="_blank" class="hub-card">
          <h3>GitHub Repositories</h3>
          <p>Source code for D9Enigma, MasterStudio, and mesh modules.</p>
        </a>
      </div>
    </main>
  </div>

  <script src="/js/app.js"></script>
</body>
</html>
HTML

echo "✓ Created Master Hub at: public/hub.html"
