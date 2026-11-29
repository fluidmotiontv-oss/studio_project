#!/usr/bin/env bash
set -euo pipefail

# 1. Start Ollama if not running
if command -v ollama >/dev/null 2>&1 && ! pgrep -x ollama >/dev/null; then
  nohup ollama serve > "$HOME/studio_project/ollama.log" 2>&1 &
fi

# 2. Start Node Express Hub on 5000 if not listening
if ! ss -tuln | grep -q ":5000 "; then
  nohup /usr/bin/node "$HOME/server-wt.js" > "$HOME/server_root.log" 2>&1 &
fi

# 3. Start Flask Studio API on 5001 if not listening
if ! ss -tuln | grep -q ":5001 "; then
  cd "$HOME/studio_project"
  PORT=5001 nohup "$HOME/studio_project/.venv/bin/python3" "$HOME/studio_project/api.py" > "$HOME/studio_project/api.log" 2>&1 &
fi

sleep 2
/usr/bin/python3 "$HOME/FluidMotion_Sovereign_Node/secretary_bot/secretary_runner.py"
