#!/usr/bin/env bash
set -euo pipefail

cd "$HOME/studio_project"
echo "=== [1/5] Synchronising Active Repositories ==="
REPOS=(
  "$HOME/studio_project"
  "$HOME/unified-studio"
  "$HOME/D9Enigma"
  "$HOME/FluidMotion_Sovereign_Node"
)

for dir in "${REPOS[@]}"; do
  if [ -d "$dir/.git" ]; then
    echo "-> Syncing $dir"
    cd "$dir"
    BRANCH=$(git symbolic-ref --short HEAD 2>/dev/null || echo "main")
    git pull --rebase --autostash origin "$BRANCH" || echo "   [!] Manual review needed in $dir"
  fi
done

cd "$HOME/studio_project"
echo ""
echo "=== [2/5] Enforcing Port Defaults (:5000 Express, :5001 Flask) ==="
if [ -f "$HOME/studio_project/api.py" ]; then
  cp "$HOME/studio_project/api.py" "/tmp/api.py.bak.$(date +%s)"
  sed -i "s/os\.environ\.get('PORT', 5000)/os.environ.get('PORT', 5001)/g" "$HOME/studio_project/api.py"
  "$HOME/studio_project/.venv/bin/python3" -m py_compile "$HOME/studio_project/api.py"
  echo "   [OK] api.py verified on default port 5001."
fi

echo ""
echo "=== [3/5] Binding Cloudflare Tunnel DNS & Validating Config ==="
if command -v cloudflared >/dev/null 2>&1 && [ -f "$HOME/.cloudflared/config.yml" ]; then
  sed -i 's|http://127.0.0.1:3000|http://127.0.0.1:5000|g' "$HOME/.cloudflared/config.yml"
  cloudflared tunnel ingress validate
  for host in dragon9.online lights.dragon9.online argon.dragon9.online; do
    cloudflared tunnel route dns --overwrite-dns fluidmotiontv "$host" || echo "   [!] Check cloudflared cert.pem auth for $host"
  done
fi

echo ""
echo "=== [4/5] Installing antiX-Compatible Supervisor & Restarting Stack ==="
cat << 'SUPERVISOR' > "$HOME/studio_project/d9_stack_guard.sh"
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
SUPERVISOR
chmod +x "$HOME/studio_project/d9_stack_guard.sh"

# Register @reboot and 2-minute health check in user crontab (idempotent)
(crontab -l 2>/dev/null | grep -v "d9_stack_guard.sh"; echo "@reboot $HOME/studio_project/d9_stack_guard.sh"; echo "*/2 * * * * $HOME/studio_project/d9_stack_guard.sh") | crontab -

# Clean restart of services now
pkill -f "/home/tim/server.js" 2>/dev/null || true
pkill -f "/home/tim/studio_project/[a]pi.py" 2>/dev/null || true
pkill -f "cloudflared tunnel" 2>/dev/null || true
sleep 1
"$HOME/studio_project/d9_stack_guard.sh"
sleep 3

echo ""
echo "=== [5/5] Verifying Live Sockets & Endpoints ==="
ss -tulpn | grep -E "5000|5001|11434" || true
echo "-> Express (:5000) /api/v1/time:"
curl -s http://127.0.0.1:5000/api/v1/time && echo ""
echo "-> Flask (:5001) /health:"
curl -s http://127.0.0.1:5001/health && echo ""
echo "=== Optimization Complete ==="
