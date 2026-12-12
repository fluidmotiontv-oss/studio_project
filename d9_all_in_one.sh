#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# DRAGON9 ALL-IN-ONE SYSTEM CHECK, AUDIT, SERVICES & STOREFRONT DEV LAUNCHER
# Usage:
#   ./d9_all_in_one.sh           # Check stack & keep existing :5173 if running
#   ./d9_all_in_one.sh --restart # Restart Vite cleanly on :5173
# ==============================================================================

RESTART_VITE="${1:-}"

# 1. Enforce Active Workspace Directory
PROJECT_DIR="$HOME/studio_project"
if [ ! -d "$PROJECT_DIR" ]; then
  echo "[ERROR] Primary workspace $PROJECT_DIR not found."
  exit 1
fi
cd "$PROJECT_DIR"
echo "=== [DRAGON9] Active Workspace: $(pwd) ==="

# 2. System Memory, Storage & Quadro P620 GPU / Vulkan Check
echo -e "\n--- [1/5] System Memory & Storage ---"
free -h
df -h / "$PROJECT_DIR" /media/single_terror_bite /media/My_Passport 2>/dev/null || true

echo -e "\n--- [2/5] Quadro P620 GPU & Vulkan Status ---"
if command -v nvidia-smi &>/dev/null; then
  nvidia-smi --query-gpu=name,memory.used,memory.total,temperature.gpu --format=csv,noheader
else
  echo "[WARN] nvidia-smi unavailable; check NVIDIA driver / nvidia-uvm module."
fi

if command -v vulkaninfo &>/dev/null; then
  vulkaninfo --summary 2>/dev/null | grep -E "deviceName|driverInfo" | head -n 4 || true
fi

# 3. Memory Persistence (GEMINI.md) & Storefront Compliance Audit
echo -e "\n--- [3/5] GEMINI.md & fluidmotiontv.site Compliance Audit ---"
if [ -f "$PROJECT_DIR/GEMINI.md" ]; then
  echo "[OK] GEMINI.md present ($(wc -l < "$PROJECT_DIR/GEMINI.md") lines)"
else
  echo "[WARN] GEMINI.md missing in $PROJECT_DIR"
fi

SITE_DIR="$PROJECT_DIR"
for candidate in \
  "$PROJECT_DIR/fluidmotiontv.site" \
  "$PROJECT_DIR/storefront" \
  "$HOME/unified-studio/fluidmotiontv.site" \
  "$HOME/FluidMotion_Sovereign_Node/fluidmotiontv.site"; do
  if [ -d "$candidate" ]; then
    SITE_DIR="$candidate"
    break
  fi
done

if [ -d "$SITE_DIR" ]; then
  echo "[INFO] Auditing storefront directory: $SITE_DIR"
  grep -rn "fluidmotion.tv@gmail.com" "$SITE_DIR" --exclude-dir={node_modules,.git} >/dev/null 2>&1 \
    && echo "[OK] PayPal business target (fluidmotion.tv@gmail.com) verified" \
    || echo "[WARN] PayPal target fluidmotion.tv@gmail.com not matched in $SITE_DIR"

  grep -rni "kombucha" "$SITE_DIR" --exclude-dir={node_modules,.git} >/dev/null 2>&1 \
    && echo "[OK] Kombucha easter egg preserved" \
    || echo "[WARN] Kombucha easter egg reference not detected in $SITE_DIR"

  if grep -rniE "spotify\.com|google-analytics|googletagmanager|fbevents\.js" "$SITE_DIR" --exclude-dir={node_modules,.git} >/dev/null 2>&1; then
    echo "[ALERT] Prohibited third-party tracker or Spotify reference found!"
  else
    echo "[OK] Zero third-party trackers or Spotify embeds detected"
  fi
fi

# 4. Core Stack Supervision: Inference (:11434), Express (:5000), Flask (:5001), Tunnel
echo -e "\n--- [4/5] Core Services & Tunnel Supervision ---"

# 4a. Local LLM Inference on :11434 (llama.cpp Vulkan or Ollama)
if curl -s --max-time 2 http://127.0.0.1:11434/api/tags >/dev/null 2>&1 || \
   curl -s --max-time 2 http://127.0.0.1:11434/v1/models >/dev/null 2>&1; then
  echo "[OK] Inference server active on :11434"
else
  echo "[INFO] Starting inference server on :11434..."
  MODEL_PATH=$(find "$HOME" /media/single_terror_bite -maxdepth 4 -iname "*qwen2.5*1.5b*.gguf" 2>/dev/null | head -n 1 || true)
  if command -v llama-server &>/dev/null && [ -n "$MODEL_PATH" ]; then
    nohup llama-server -m "$MODEL_PATH" --host 127.0.0.1 --port 11434 -ngl 99 >/tmp/llama_vulkan.log 2>&1 &
    echo "[STARTED] llama-server (Vulkan) on :11434"
  elif command -v ollama &>/dev/null; then
    nohup ollama serve >/tmp/ollama_d9.log 2>&1 &
    sleep 2
    echo "[STARTED] ollama serve on :11434"
  else
    echo "[WARN] Neither llama-server nor ollama found in PATH."
  fi
fi

# 4b. Check Express (:5000), Flask (:5001), and Cloudflare Tunnel / d9_stack_guard.sh
for svc in "Express:5000" "Flask:5001"; do
  NAME="${svc%%:*}"
  PORT="${svc##*:}"
  if ss -tln 2>/dev/null | grep -q ":${PORT} " || netstat -tln 2>/dev/null | grep -q ":${PORT} "; then
    echo "[OK] $NAME listening on :$PORT"
  else
    echo "[WARN] $NAME not listening on :$PORT"
  fi
done

if pgrep -x cloudflared >/dev/null 2>&1; then
  echo "[OK] cloudflared tunnel running (PID: $(pgrep -x cloudflared | tr '\n' ' '))"
elif [ -x "$PROJECT_DIR/d9_stack_guard.sh" ]; then
  echo "[INFO] Invoking d9_stack_guard.sh to restore stack & tunnel..."
  nohup "$PROJECT_DIR/d9_stack_guard.sh" >/tmp/d9_stack_guard.log 2>&1 &
elif command -v sv &>/dev/null && [ -d /etc/service/cloudflared ]; then
  sv up cloudflared && echo "[STARTED] cloudflared via runit"
else
  echo "[WARN] cloudflared not running and d9_stack_guard.sh not executable in $PROJECT_DIR"
fi

# 5. Check Existing Vite Server on :5173 Before Launching
echo -e "\n--- [5/5] Storefront Dev Server (:5173 Guard) ---"
cd "$SITE_DIR"
echo "[DIR] Target workspace: $(pwd)"

port_in_use() {
  local port="$1"
  ss -tln 2>/dev/null | grep -q ":${port} " || netstat -tln 2>/dev/null | grep -q ":${port} "
}

if [ "$RESTART_VITE" = "--restart" ]; then
  echo "[INFO] --restart flag set: clearing existing processes on :5173 and :5174..."
  fuser -k 5173/tcp 5174/tcp >/dev/null 2>&1 || true
  sleep 1
fi

if port_in_use 5173; then
  PID_5173=$(ss -tlnp 2>/dev/null | awk '/:5173 / {print $NF}' | head -n 1)
  echo "[OK] Vite dev server already active on :5173 ($PID_5173) — skipping duplicate launch."
  echo "     Run './d9_all_in_one.sh --restart' if you want a clean restart on :5173."
  exit 0
fi

echo "[INFO] Port :5173 is free. Launching dev server..."
if [ -f "package.json" ]; then
  if command -v bun &>/dev/null && [ -f "bun.lockb" ]; then
    exec bun run dev -- --port 5173
  else
    exec npm run dev -- --port 5173
  fi
elif [ -f "app.py" ]; then
  exec python3 app.py
elif [ -f "server.py" ]; then
  exec python3 server.py
else
  echo "[INFO] Serving static files on :8080"
  exec python3 -m http.server 8080
fi
