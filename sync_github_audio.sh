#!/usr/bin/env bash
set -euo pipefail

cd "$HOME"

SRC_DIR="$HOME/studio_project/repo-manz-audit/fluidmotiontv-site"
RAW_SRC="$SRC_DIR/RAW-POWER-1790759314788.mp3"
DAWN_SRC="$SRC_DIR/dawn1music.mp3"

[ -s "$RAW_SRC" ] || { echo "Missing or empty source: $RAW_SRC"; exit 1; }
[ -s "$DAWN_SRC" ] || { echo "Missing or empty source: $DAWN_SRC"; exit 1; }

mkdir -p "$HOME/audio"
cp "$RAW_SRC" "$HOME/audio/raw-power.mp3"
cp "$DAWN_SRC" "$HOME/audio/dawn1music.mp3"
cp "$DAWN_SRC" "$HOME/audio/dawn-rainstar.mp3"

echo "=== Local ~/audio/ sizes ==="
ls -lh "$HOME/audio/raw-power.mp3" "$HOME/audio/dawn1music.mp3" "$HOME/audio/dawn-rainstar.mp3"
wc -c "$HOME/audio/raw-power.mp3" "$HOME/audio/dawn1music.mp3" "$HOME/audio/dawn-rainstar.mp3"

git add audio/
if git diff --cached --quiet; then
  echo "No changes in audio/ to commit."
else
  git commit -m "Populate raw-power and Dawn audio files in audio/"
fi
git push origin main

echo "=== Live GitHub Pages Audio Check ==="
for p in "audio/raw-power.mp3" "audio/dawn1music.mp3" "audio/dawn-rainstar.mp3"; do
  echo "--- https://fluidmotiontv.site/$p ---"
  curl -m 10 -sI "https://fluidmotiontv.site/$p?t=$(date +%s)" | grep -iE "HTTP/|content-type|content-length|etag|last-modified" || true
done
echo "DONE."
