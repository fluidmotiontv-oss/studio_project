#!/usr/bin/env bash
set -e

PROJECT_ROOT="$PWD"
SCRIPTS_DIR="$PROJECT_ROOT/scripts"
PUBLIC_DIR="$PROJECT_ROOT/public"
MODULES_DIR="$PUBLIC_DIR/modules"
LOG_FILE="$PROJECT_ROOT/repoman-audit.log"

echo "=================================================="
echo "⚡ DRAGON 9: PWA ENGINE OPTIMIZATION & DEPLOYMENT"
echo "=================================================="
echo "Working directory: $PROJECT_ROOT"

mkdir -p "$SCRIPTS_DIR"
mkdir -p "$MODULES_DIR"
mkdir -p "$PUBLIC_DIR"

cat << 'INNER_EOF' > "$SCRIPTS_DIR/pwa-scan.js"
const fs = require('fs');
const path = require('path');

const MODULES_DIR = path.join(__dirname, '../public/modules');
const LOG_FILE = path.join(__dirname, '../repoman-audit.log');

function logAudit(message) {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] [PWA-SCANNER]: ${message}\n`;
  console.log(logEntry.trim());
  try {
    fs.appendFileSync(LOG_FILE, logEntry);
  } catch (e) {}
}

function scanModules() {
  logAudit('Initiating scan across PWA module registry...');
  if (!fs.existsSync(MODULES_DIR)) {
    logAudit('Modules directory not found. Creating default structure.');
    fs.mkdirSync(MODULES_DIR, { recursive: true });
    return;
  }

  const entries = fs.readdirSync(MODULES_DIR, { withFileTypes: true });
  let validCount = 0;
  let flaggedCount = 0;

  entries.forEach((entry) => {
    if (entry.isDirectory()) {
      const manifestPath = path.join(MODULES_DIR, entry.name, 'manifest.json');
      if (fs.existsSync(manifestPath)) {
        try {
          const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
          if (manifest.name && manifest.start_url) {
            logAudit(`[OK] Module verified: ${entry.name} (${manifest.name})`);
            validCount++;
          } else {
            logAudit(`[WARNING] Module missing required manifest fields: ${entry.name}`);
            flaggedCount++;
          }
        } catch (e) {
          logAudit(`[ERROR] Invalid JSON in manifest for module: ${entry.name}`);
          flaggedCount++;
        }
      } else {
        logAudit(`[MISSING] Manifest missing for module directory: ${entry.name}`);
        flaggedCount++;
      }
    }
  });

  logAudit(`Scan complete. Valid PWAs: ${validCount} | Flagged/Unconfigured: ${flaggedCount}`);
}

scanModules();
INNER_EOF

echo "✓ Created/Updated: scripts/pwa-scan.js"

cat << 'INNER_EOF' > "$PUBLIC_DIR/sw.js"
const CACHE_NAME = 'dragon9-pwa-v2.6';
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/styles.css',
  '/js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
    ))
  );
  self.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        fetch(event.request).then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, networkResponse));
          }
        }).catch(() => {});
        return cachedResponse;
      }
      return fetch(event.request).then((networkResponse) => {
        return caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, networkResponse.clone());
          return networkResponse;
        });
      }).catch(() => caches.match('/index.html'));
    })
  );
});
INNER_EOF

echo "✓ Created/Updated: public/sw.js"

echo ""
echo "▶ Running PWA scanner & logger..."
node "$SCRIPTS_DIR/pwa-scan.js"

echo ""
echo "▶ Verifying Caddy / Local Server status..."
if command -v caddy &> /dev/null; then
    sudo systemctl reload caddy 2>/dev/null && echo "✓ Caddy routes reloaded successfully." || echo "ℹ Caddy reload skipped (permissions or inactive service)."
else
    echo "ℹ Caddy not detected in path; skipping proxy reload."
fi

echo ""
echo "=================================================="
echo "🎉 PWA Pipeline ready and logged to repoman-audit.log!"
echo "=================================================="
