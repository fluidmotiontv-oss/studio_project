#!/usr/bin/env bash
set -euo pipefail

cd "$HOME/studio_project"

RUN_STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_DIR="$HOME/studio_project/build_outputs/$RUN_STAMP"
mkdir -p "$OUT_DIR"

echo "=== [DRAGON9 LOCAL GPU BUILDER] Output: $OUT_DIR ==="

APPS=(
  "fluidmotiontv.site|fluidmotiontv_site_pedestals.jsx|Build a React and Three.js 3D beachfront storefront module for fluidmotiontv.site with 3 holographic pedestals for Distinguished Thoughts, Angles and Daemons, and The Future Fluid Media Framework by Dr. Agonine, PayPal checkout to fluidmotion.tv@gmail.com with tiers \$3, \$9, \$27, \$54 up to \$5400, an EN/JA toggle, zero external trackers, and a hidden Kombucha easter egg. Output a single fenced jsx code block only."
  "PWAWA|pwawa_river_water_app.jsx|Build a mobile-first React Progressive Web App component for PWAWA (awa is river, wai is water) with interactive wave visualizers, bilingual English and Te Reo Maori UI, a 432 Hz harmonic audio toggle with no continuous drone and no Spotify, and zero third-party tracking. Output a single fenced jsx code block only."
  "BobbyTyremax|bobby_tyremax_configurator.jsx|Build an interactive Three.js WebGL 3D wheel and tyre configurator component for BobbyTyremax at 1 Madill Street, Tuakau, Waikato, previewing Tyremax NZ wheel and tyre fitments on a 3D vehicle chassis with live spec readouts and zero external trackers. Output a single fenced jsx code block only."
  "trust-accountant|d9_trust_accountant_verifier.py|Write a standalone Python 3 module for trust-accountant that validates SHA-256 hash-chained entries in deniro9_ledger.json and verifies PayPal IPN events sent to fluidmotion.tv@gmail.com across multiples of 3 and 9 from \$3 to \$5400. Output a single fenced python code block only."
)

for ENTRY in "${APPS[@]}"; do
  APP_NAME="${ENTRY%%|*}"
  REST="${ENTRY#*|}"
  OUT_FILE="${REST%%|*}"
  PROMPT="${REST#*|}"

  echo -e "\n[BUILD] Generating $APP_NAME ->$OUT_FILE on Quadro P620..."
  python3 - "$PROMPT" "$OUT_DIR/$OUT_FILE" << 'PY'
import sys, re, json, urllib.request

prompt, out_path = sys.argv[1], sys.argv[2]

def extract_code(text: str) -> str:
    blocks = re.findall(r"```[a-zA-Z0-9_-]*\s*\n(.*?)```", text, flags=re.DOTALL)
    if blocks:
        return max(blocks, key=lambda b: len(b.strip())).strip() + "\n"
    m = re.search(r"```[a-zA-Z0-9_-]*\s*\n(.*)", text, flags=re.DOTALL)
    if m:
        return m.group(1).strip() + "\n"
    return text.strip() + "\n"

payload = json.dumps({
    "model": "qwen2.5:1.5b",
    "messages": [
        {
            "role": "system",
            "content": "You are a senior React, Three.js, and Python developer. Use React DOM and vanilla three only (no @react-three/fiber, no @react-three/drei, no react-native). Return ONLY a single fenced code block containing complete, production-ready code with zero conversational prose."
        },
        {"role": "user", "content": prompt}
    ],
    "stream": False
}).encode()

req = urllib.request.Request(
    "http://127.0.0.1:11434/v1/chat/completions",
    data=payload,
    headers={"Content-Type": "application/json"},
    method="POST"
)

with urllib.request.urlopen(req, timeout=240) as r:
    data = json.loads(r.read().decode())
    raw_text = data["choices"][0]["message"]["content"]

clean_code = extract_code(raw_text)
with open(out_path, "w") as f:
    f.write(clean_code)

print(f"[OK] Extracted {len(clean_code)} bytes -> {out_path}")
PY
done

cd "$OUT_DIR" && sha256sum * > "sha256_manifest_${RUN_STAMP}.log"
echo -e "\n=== [DONE] SHA-256 Manifest ==="
cat "sha256_manifest_${RUN_STAMP}.log"
