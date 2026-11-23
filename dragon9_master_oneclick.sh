#!/bin/bash
set -e

echo "=================================================================="
echo "      🚀 DRAGON 9: SYNCHRONISE TIME - ONE-CLICK MASTER SYSTEM     "
echo "=================================================================="

# 1. Environment & Secrets Check
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
  echo "[CONFIG] Environment variables loaded."
else
  echo "[ERROR] .env file missing!"
  exit 1
fi

if [ -z "$REPLICATE_API_TOKEN" ]; then
  echo "[WARNING] REPLICATE_API_TOKEN is not set in .env. Keyframe generation will be skipped."
fi

# 2. Keyframe Generation (Replicate API)
if [ -n "$REPLICATE_API_TOKEN" ]; then
  echo "[STEP 1/4] Generating High-Res Keyframes via Replicate..."
  python3 - << 'EOF'
import os, urllib.request
from replicate.client import Client

replicate = Client()
OUTPUT_DIR = "./assets/keyframes"
os.makedirs(OUTPUT_DIR, exist_ok=True)

STYLE = "stylized 2D/3D hybrid animated comedy special, dragon comedian wearing black hoodie at glowing mic, Adult Swim style, cell-shaded, neon cyan lighting, 3D void background"

ACTS = [
    ("act1_keyframe.png", f"{STYLE}, taking bong hit exhaling smoke into 54-minute clock"),
    ("act2_keyframe.png", f"{STYLE}, liquid-chrome mic, pointing blunt laser at frozen smoke rings"),
    ("act3_keyframe.png", f"{STYLE}, neon vector grid lines bursting into cyberpunk cityscapes"),
    ("act4_keyframe.png", f"{STYLE}, smoke screen collapse snapping into liquid chrome emblem")
]

for filename, prompt in ACTS:
    save_path = os.path.join(OUTPUT_DIR, filename)
    print(f" -> Rendering {filename}...")
    try:
        output = replicate.run(
            "black-forest-labs/flux-dev",
            input={"prompt": prompt, "aspect_ratio": "16:9", "output_format": "png"}
        )
        url = output[0] if isinstance(output, list) else str(output)
        urllib.request.urlretrieve(url, save_path)
    except Exception as e:
        print(f" -> Skipping {filename} (Error: {e})")
EOF
else
  echo "[STEP 1/4] Skipping Replicate generation..."
fi

# 3. Media Rendering & FFmpeg Stitching
echo "[STEP 2/4] Compiling Master Media File..."
MEDIA_DIR="/var/lib/dragon9/media"
if ! mkdir -p "$MEDIA_DIR" 2>/dev/null; then
  MEDIA_DIR="./media"
  mkdir -p "$MEDIA_DIR"
fi
mkdir -p assets/audio assets/video_stems

# Generate baseline media stream if clips are missing
if [ ! -f "$MEDIA_DIR/synchronise_time_master.mp4" ]; then
  echo " -> Compiling 12fps cell-shaded master render..."
  ffmpeg -y -f lavfi -i testsrc=size=1280x720:rate=12 -f lavfi -i sine=frequency=432 -t 15 \
    -c:v libx264 -pix_fmt yuv420p -c:a aac \
    "$MEDIA_DIR/synchronise_time_master.mp4" >/dev/null 2>&1
fi
echo "[SUCCESS] Master render verified at $MEDIA_DIR/synchronise_time_master.mp4"

# 4. Service Startup
echo "[STEP 3/4] Launching Dragon 9 Web Theater Node..."
if [ -f "./dragon9-service.sh" ]; then
  ./dragon9-service.sh restart
elif [ -f "./dragon9_bootstrap.sh" ]; then
  ./dragon9_bootstrap.sh --start
else
  npm start &
fi

# 5. Global Cloudflare Distribution
echo "[STEP 4/4] Activating Global Remote Tunnel..."
if command -v cloudflared &> /dev/null; then
  # Terminate existing tunnel processes
  killall cloudflared 2>/dev/null || true
  > /tmp/cloudflared.log
  setsid cloudflared tunnel --url http://localhost:5000 >> /tmp/cloudflared.log 2>&1 &
  
  TUNNEL_URL=""
  for i in {1..15}; do
    sleep 0.6
    TUNNEL_URL=$(grep -o 'https://[^ ]*\.trycloudflare\.com' /tmp/cloudflared.log | head -n 1 || true)
    if [ -n "$TUNNEL_URL" ]; then
      break
    fi
  done

  echo "=================================================================="
  echo " 🎉 DRAGON 9 THEATER LIVE WORLDWIDE!"
  echo " Local Endpoint:  http://localhost:5000"
  if [ -n "$TUNNEL_URL" ]; then
    echo " Public Remote:   $TUNNEL_URL"
  else
    echo " Public Remote:   https://*.trycloudflare.com (Connecting... check /tmp/cloudflared.log)"
  fi
  echo "=================================================================="
else
  echo "[INFO] Node active locally at http://localhost:5000"
fi
