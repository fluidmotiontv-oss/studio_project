#!/usr/bin/env bash
set -euo pipefail

SRC_DIR="$HOME/studio_project"
SITE_DIR="$HOME/fluidmotiontv-site"

cd "$SITE_DIR" || exit 1

mkdir -p "$SITE_DIR/js" "$SITE_DIR/audio"

if [ ! -s "$SITE_DIR/js/three.module.js" ]; then
  if [ -s "$SRC_DIR/js/three.module.js" ]; then
    cp -f "$SRC_DIR/js/three.module.js" "$SITE_DIR/js/three.module.js"
  else
    curl -fsSL "https://unpkg.com/three@0.169.0/build/three.module.js" -o "$SITE_DIR/js/three.module.js" || true
  fi
fi

# Homepage safeguard: studio_project/index.html is the Vite dev entry; use site-index.html (Full 3D Welcome World)
if [ -f "$SRC_DIR/site-index.html" ]; then
  if grep -q "/src/main.jsx" "$SRC_DIR/site-index.html"; then
    echo "[ERROR] Refusing to deploy Vite dev stub as index.html!" >&2
    exit 1
  fi
  cp -f "$SRC_DIR/site-index.html" "$SITE_DIR/index.html"
elif [ -f "$SRC_DIR/public/flowtouch-14-zone.html" ]; then
  cp -f "$SRC_DIR/public/flowtouch-14-zone.html" "$SITE_DIR/index.html"
else
  echo "[WARN] Neither site-index.html nor flowtouch-14-zone.html found; keeping existing $SITE_DIR/index.html"
fi

for f in webgl.html aetheria.html gallery.html xmas-packs.html manu-live.html manu-poster.html d9-claim.html wwdws-radio.html deniro9.html stratamesh-snapshot.json; do
  [ -f "$SRC_DIR/$f" ] && cp -f "$SRC_DIR/$f" "$SITE_DIR/$f"
done

for m in audio-shader-bus.js world-environment-engine.js observatory-armillary.js; do
  [ -f "$SRC_DIR/js/$m" ] && cp -f "$SRC_DIR/js/$m" "$SITE_DIR/js/$m"
done

for a in raw-power.mp3 dawn1music.mp3; do
  [ -f "$SRC_DIR/audio/$a" ] && cp -f "$SRC_DIR/audio/$a" "$SITE_DIR/audio/$a"
done

git add index.html webgl.html aetheria.html gallery.html xmas-packs.html manu-live.html manu-poster.html d9-claim.html wwdws-radio.html deniro9.html stratamesh-snapshot.json js/ audio/
if git diff --cached --quiet; then
  echo "No new changes to commit in $SITE_DIR."
else
  git commit -m "Sync 14-zone FlowTouch storefront, Aetheria 3D Books, StrataMesh, JS modules, and audio"
fi

git pull --rebase origin main
git push origin main

echo "=== Live GitHub Pages Check ==="
for u in "https://fluidmotiontv.site/" "https://fluidmotiontv.site/webgl.html" "https://fluidmotiontv.site/aetheria.html" "https://fluidmotiontv.site/js/three.module.js"; do
  echo "--- $u ---"
  curl -sI "$u?t=$(date +%s)" | grep -iE "HTTP/|etag|last-modified|age" || true
done
echo "DONE."
