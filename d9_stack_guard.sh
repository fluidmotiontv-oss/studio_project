#!/usr/bin/env bash
# Ensures Express (:5000), Flask (:5001), Local GPU AI (:11434), offline task queue,
# and cloudflared (only when network route exists) stay active on antiX Linux.
export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"

if ! ss -tulpn | grep -q ":5000 "; then
  cd "$HOME/studio_project"
  PORT=5000 setsid -f /usr/bin/node "$HOME/server.js" </dev/null >/tmp/node_server.log 2>&1
fi

if ! ss -tulpn | grep -q ":5001 "; then
  cd "$HOME/studio_project"
  PORT=5001 setsid -f "$HOME/studio_project/.venv/bin/python3" "$HOME/studio_project/api.py" </dev/null >/tmp/flask_api.log 2>&1
fi

if ! ss -tulpn | grep -q ":11434 " && [ -x "$HOME/studio_project/start_local_ai.sh" ] && [ -x "$HOME/.local/lib/llama.cpp/llama-server" ]; then
  setsid -f "$HOME/studio_project/start_local_ai.sh" </dev/null >/tmp/local_ai.log 2>&1
fi

# Auto-drain any pending offline tasks on local Quadro P620 GPU (single-instance locked)
if [ -x "$HOME/studio_project/d9_offline_worker.py" ] && [ -f "$HOME/FluidMotion_Sovereign_Node/sovereign_core/offline_tasks.json" ]; then
  if grep -q '"status": "pending"' "$HOME/FluidMotion_Sovereign_Node/sovereign_core/offline_tasks.json" 2>/dev/null; then
    setsid -f /usr/bin/python3 "$HOME/studio_project/d9_offline_worker.py" run --quiet </dev/null >>/tmp/d9_offline_worker.log 2>&1
  fi
fi

# Start Cloudflare tunnel only when a network default route is active (skip churn while offline)
if ip route 2>/dev/null | grep -q "^default "; then
  if ! pgrep -f "cloudflared tunnel.*fluidmotiontv" >/dev/null 2>&1; then
    setsid -f /usr/bin/cloudflared tunnel --config "$HOME/.cloudflared/config.yml" run fluidmotiontv </dev/null >/tmp/cloudflared.log 2>&1
  fi
fi
