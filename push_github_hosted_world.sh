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

for f in index.html webgl.html aetheria.html stratamesh-snapshot.json; do
  [ -f "$SRC_DIR/$f" ] && cp -f "$SRC_DIR/$f" "$SITE_DIR/$f"
done

if [ -d "$HOME/unified-studio/ebooks" ]; then
  mkdir -p "$SITE_DIR/ebooks"
  cp -f "$HOME/unified-studio/ebooks/"*.pdf "$SITE_DIR/ebooks/" 2>/dev/null || true
fi

for m in audio-shader-bus.js world-environment-engine.js observatory-armillary.js; do
  [ -f "$SRC_DIR/js/$m" ] && cp -f "$SRC_DIR/js/$m" "$SITE_DIR/js/$m"
done

for a in raw-power.mp3 dawn1music.mp3; do
  [ -f "$SRC_DIR/audio/$a" ] && cp -f "$SRC_DIR/audio/$a" "$SITE_DIR/audio/$a"
done

git add index.html webgl.html aetheria.html stratamesh-snapshot.json js/ audio/ ebooks/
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
