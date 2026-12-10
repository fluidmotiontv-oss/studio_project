#!/usr/bin/env bash
# Ensures Express (:5000), Flask (:5001), and cloudflared stay active on antiX Linux
export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"

if ! ss -tulpn | grep -q ":5000 "; then
  cd "$HOME/studio_project"
  PORT=5000 nohup /usr/bin/node "$HOME/server.js" </dev/null >/tmp/node_server.log 2>&1 &
fi

if ! ss -tulpn | grep -q ":5001 "; then
  cd "$HOME/studio_project"
  PORT=5001 nohup "$HOME/studio_project/.venv/bin/python3" "$HOME/studio_project/api.py" </dev/null >/tmp/flask_api.log 2>&1 &
fi

if ! pgrep -f "cloudflared tunnel.*fluidmotiontv" >/dev/null 2>&1; then
  nohup /usr/bin/cloudflared tunnel --config "$HOME/.cloudflared/config.yml" run fluidmotiontv </dev/null >/tmp/cloudflared.log 2>&1 &
fi
