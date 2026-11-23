#!/usr/init/env bash
set -e

PROJECT_ROOT="$PWD"
PUBLIC_DIR="$PROJECT_ROOT/public"
CSS_DIR="$PUBLIC_DIR/css"
JS_DIR="$PUBLIC_DIR/js"

echo "=================================================="
echo "🚀 UPGRADING DRAGON 9 PWA SUITE TO ELITE TIER"
echo "=================================================="

mkdir -p "$PUBLIC_DIR" "$CSS_DIR" "$JS_DIR"

# 1. Write Elite Web App Manifest (manifest.json)
cat << 'MANIFEST' > "$PUBLIC_DIR/manifest.json"
{
  "name": "Dragon 9 PWA Engine",
  "short_name": "Dragon9",
  "description": "Sovereign PWA Ecosystem & Module Registry",
  "start_url": "/",
  "scope": "/",
  "display": "standalone",
  "background_color": "#0a0a0f",
  "theme_color": "#00ffcc",
  "orientation": "any",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ],
  "shortcuts": [
    {
      "name": "Module Launcher",
      "short_name": "Modules",
      "description": "Launch sovereign PWA modules",
      "url": "/#modules"
    }
  ]
}
MANIFEST
echo "✓ Upgraded: public/manifest.json"

# 2. Write Stunning Glassmorphic Shell (index.html)
cat << 'HTML' > "$PUBLIC_DIR/index.html"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#00ffcc">
  <title>Dragon 9 | PWA Engine</title>
  <link rel="manifest" href="/manifest.json">
  <link rel="stylesheet" href="/css/styles.css">
</head>
<body>
  <div class="glass-container">
    <header>
      <h1>⚡ DRAGON 9</h1>
      <p class="subtitle">The Fluid Motion of the Future</p>
    </header>

    <main>
      <section class="status-card">
        <h2>PWA Engine Active</h2>
        <p id="connection-status">Checking network status...</p>
        <button id="install-btn" class="hidden" style="display:none;">Install Application</button>
      </section>

      <section class="module-grid" id="module-container">
        <!-- Dynamic modules populate here -->
        <div class="module-card">
          <h3>Sovereign Node</h3>
          <p>Local PWA registry online.</p>
        </div>
      </section>
    </main>

    <div id="update-banner" class="update-banner hidden" style="display:none;">
      <span>New version available!</span>
      <button id="reload-btn">Update Now</button>
    </div>
  </div>

  <script src="/js/app.js"></script>
</body>
</html>
HTML
echo "✓ Upgraded: public/index.html"

# 3. Write Modern Styling (css/styles.css)
cat << 'CSS' > "$CSS_DIR/styles.css"
:root {
  --bg-color: #08080c;
  --glass-bg: rgba(255, 255, 255, 0.03);
  --glass-border: rgba(255, 255, 255, 0.08);
  --accent: #00ffcc;
  --text-main: #f0f0f5;
  --text-muted: #8b8b9e;
}

* { box-sizing: border-box; margin: 0; padding: 0; font-family: system-ui, -apple-system, sans-serif; }
body { background-color: var(--bg-color); color: var(--text-main); min-height: 100vh; display: flex; justify-content: center; align-items: center; padding: 20px; }

.glass-container {
  width: 100%;
  max-width: 600px;
  background: var(--glass-bg);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid var(--glass-border);
  border-radius: 24px;
  padding: 32px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
}

header { text-align: center; margin-bottom: 32px; }
h1 { font-size: 2.2rem; letter-spacing: 2px; color: var(--accent); margin-bottom: 8px; }
.subtitle { color: var(--text-muted); font-size: 0.95rem; text-transform: uppercase; letter-spacing: 1px; }

.status-card, .module-card {
  background: rgba(255, 255, 255, 0.02);
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 20px;
}

.status-card h2, .module-card h3 { font-size: 1.1rem; margin-bottom: 8px; color: var(--text-main); }
.status-card p, .module-card p { color: var(--text-muted); font-size: 0.9rem; }

button {
  background: var(--accent);
  color: #000;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  margin-top: 12px;
  transition: opacity 0.2s;
}
button:hover { opacity: 0.85; }

.update-banner {
  position: fixed;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  background: #1a1a24;
  border: 1px solid var(--accent);
  padding: 12px 24px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 10px 30px rgba(0,255,204,0.2);
}
CSS
echo "✓ Upgraded: public/css/styles.css"

# 4. Write PWA Client Script (js/app.js)
cat << 'JS' > "$JS_DIR/app.js"
if ('serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js');
      console.log('Dragon 9 SW registered:', registration.scope);

      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            const updateBanner = document.getElementById('update-banner');
            if (updateBanner) updateBanner.style.display = 'flex';
          }
        });
      });
    } catch (error) {
      console.error('SW registration failed:', error);
    }
  });
}

// Network Status Listener
const statusEl = document.getElementById('connection-status');
function updateOnlineStatus() {
  if (statusEl) {
    statusEl.textContent = navigator.onLine ? '🟢 Sovereign Node Online' : '🔴 Offline Mode Active';
  }
}
window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
updateOnlineStatus();

// Update Reload Handler
document.getElementById('reload-btn')?.addEventListener('click', () => {
  window.location.reload();
});
JS
echo "✓ Upgraded: public/js/app.js"

echo ""
echo "=================================================="
echo "🎉 PWA SUITE FULLY PIMPED OUT!"
echo "=================================================="
