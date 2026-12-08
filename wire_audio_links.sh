#!/usr/bin/env bash
set -euo pipefail

cd "$HOME"

STUDIO_IDX="$HOME/studio_project/index.html"
ROOT_IDX="$HOME/index.html"

if [ ! -f "$STUDIO_IDX" ] && [ -f "$ROOT_IDX" ]; then
  mkdir -p "$HOME/studio_project"
  cp "$ROOT_IDX" "$STUDIO_IDX"
fi

[ -f "$STUDIO_IDX" ] || { echo "Missing $STUDIO_IDX"; exit 1; }

echo "=== Before: audio / .mp3 lines in studio_project/index.html ==="
grep -inE '\.mp3|<audio|raw-power|RAW-POWER|dawn1music|dawn-rainstar' "$STUDIO_IDX" || echo "(no existing audio lines matched)"

echo "=== Before: audio / .mp3 lines in ~/index.html ==="
if [ -f "$ROOT_IDX" ]; then
  grep -inE '\.mp3|<audio|raw-power|RAW-POWER|dawn1music|dawn-rainstar' "$ROOT_IDX" || echo "(no existing audio lines matched)"
else
  echo "(~/index.html does not exist yet)"
fi

python3 - "$STUDIO_IDX" << 'PY'
import re, sys

path = sys.argv[1]
with open(path, "r", encoding="utf-8") as f:
    src = f.read()

# Point Raw Power and Dawn audio references to ./audio/raw-power.mp3 and ./audio/dawn1music.mp3
src = re.sub(
    r'(?:\.?/)?(?:audio/)?(?:RAW-POWER-[^"\'\s<>]+|raw-power)\.mp3',
    './audio/raw-power.mp3',
    src,
    flags=re.IGNORECASE,
)
src = re.sub(
    r'(?:\.?/)?(?:audio/)?(?:dawn1music|dawn-rainstar)\.mp3',
    './audio/dawn1music.mp3',
    src,
    flags=re.IGNORECASE,
)

# Add local MP3 elements if neither target path appears in the markup
if "./audio/raw-power.mp3" not in src and "./audio/dawn1music.mp3" not in src:
    block = """
<!-- Local repository MP3 assets (zero external streaming or mic-reactive inputs) -->
<div id="fmtv-local-audio" style="display:none;" aria-hidden="true">
  <audio id="audio-raw-power" preload="none" src="./audio/raw-power.mp3"></audio>
  <audio id="audio-dawn1music" preload="none" src="./audio/dawn1music.mp3"></audio>
</div>
"""
    if "</body>" in src:
        src = src.replace("</body>", block + "\n</body>", 1)
    else:
        src += block

with open(path, "w", encoding="utf-8") as f:
    f.write(src)
PY

cp "$STUDIO_IDX" "$ROOT_IDX"

echo "=== SHA-256 sync check ==="
sha256sum "$STUDIO_IDX" "$ROOT_IDX"

echo "=== After: audio / .mp3 lines in ~/index.html ==="
grep -inE '\.mp3|<audio|raw-power|dawn1music' "$ROOT_IDX" || true

git add index.html studio_project/index.html
if git diff --cached --quiet; then
  echo "No index.html changes to commit."
else
  git commit -m "Wire storefront audio links to ./audio/raw-power.mp3 and ./audio/dawn1music.mp3"
fi
git push origin main

echo "=== Live GitHub Pages Check ==="
for u in "https://fluidmotiontv.site/" "https://fluidmotiontv.site/audio/raw-power.mp3" "https://fluidmotiontv.site/audio/dawn1music.mp3"; do
  echo "--- $u ---"
  curl -m 10 -sI "$u?t=$(date +%s)" | grep -iE "HTTP/|content-type|content-length|etag|last-modified" || true
done
echo "DONE."
