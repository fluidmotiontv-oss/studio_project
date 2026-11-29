#!/usr/bin/env bash
# Fluid Motion TV / Dragon 9 Unified Studio Auto-Start Script
# Target: dragon9 (antiX Linux)

PROJECT_DIR="/home/tim/studio_project"
LOG_FILE="$PROJECT_DIR/dragon9.log"
VITE_PORT=4173

# Load user PATH (ensures nvm, npm, and cloudflared are found during boot)
export PATH="$HOME/.nvm/versions/node/$(ls -1 $HOME/.nvm/versions/node 2>/dev/null | tail -n 1)/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

cd "$PROJECT_DIR" || exit 1

echo "==================================================================" >> "$LOG_FILE"
echo "[$(date '+%Y-%m-%d %H:%M:%S')] Booting Fluid Motion TV / Dragon 9 Theater..." >> "$LOG_FILE"

# 1. Start Vite Preview if not already running
if ! pgrep -f "vite preview" > /dev/null; then
    echo "[STEP 1/2] Starting Vite Preview on port $VITE_PORT..." >> "$LOG_FILE"
    nohup npm run preview -- --host 0.0.0.0 --port "$VITE_PORT" >> "$LOG_FILE" 2>&1 &
    sleep 3
else
    echo "[STEP 1/2] Vite Preview already running." >> "$LOG_FILE"
fi

# 2. Start Cloudflare Quick Tunnel pointing to Vite Preview
if ! pgrep -f "cloudflared tunnel" > /dev/null; then
    echo "[STEP 2/2] Activating Global Remote Cloudflare Tunnel..." >> "$LOG_FILE"
    nohup cloudflared tunnel --no-tls-verify --url "https://localhost:$VITE_PORT" >> "$LOG_FILE" 2>&1 &
else
    echo "[STEP 2/2] Cloudflare Tunnel already running." >> "$LOG_FILE"
fi

echo "[READY] Check $LOG_FILE for the active trycloudflare.com URL." >> "$LOG_FILE"
