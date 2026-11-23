#!/usr/bin/env bash
# ==============================================================================
# Fluid Motion Unified Studio — Master Server & Tunnel Orchestrator
# Senior DevOps Automation: Local Backend, Vite Dev Server & Cloudflare Tunnel
# Usage:
#   ./start-server.sh prod        - Start production server (Flask + React SPA on 5000)
#   ./start-server.sh dev         - Start dev environment (Vite 5173 + Flask 5000)
#   ./start-server.sh tunnel      - Spin up production server + secure Cloudflare HTTPS tunnel
#   ./start-server.sh stop        - Stop all background servers and tunnels
#   ./start-server.sh status      - Inspect current operational status
#   ./start-server.sh health      - Validate server /health endpoint
# ==============================================================================

set -eo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

# Safe .env loader
if [ -f ".env" ]; then
    while IFS='=' read -r key val || [ -n "$key" ]; do
        key="$(echo "$key" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
        [[ -z "$key" || "$key" =~ ^# ]] && continue
        val="$(echo "$val" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' | sed 's/^["'"'"']\(.*\)["'"'"']$/\1/')"
        export "$key=$val"
    done < .env
fi

PORT="${PORT:-5000}"
HOST="${HOST:-0.0.0.0}"
VITE_PORT="${VITE_PORT:-5173}"
LOG_FILE="$PROJECT_DIR/server.log"
TUNNEL_LOG="$PROJECT_DIR/tunnel.log"
PID_FILE="$PROJECT_DIR/server.pid"
TUNNEL_PID_FILE="$PROJECT_DIR/tunnel.pid"

BOLD="\033[1m"
GREEN="\033[32m"
YELLOW="\033[33m"
RED="\033[31m"
BLUE="\033[34m"
CYAN="\033[36m"
MAGENTA="\033[35m"
NC="\033[0m"

# Resolve python interpreter
if [ -x "$PROJECT_DIR/.venv/bin/python" ]; then
    PYTHON_BIN="$PROJECT_DIR/.venv/bin/python"
elif [ -x "$PROJECT_DIR/venv/bin/python" ]; then
    PYTHON_BIN="$PROJECT_DIR/venv/bin/python"
elif command -v python3 &>/dev/null; then
    PYTHON_BIN="python3"
else
    echo -e "${RED}❌ Error: Python 3 not found.${NC}"
    exit 1
fi

ensure_built() {
    if [ ! -d "$PROJECT_DIR/dist" ] || [ ! -f "$PROJECT_DIR/dist/index.html" ]; then
        echo -e "${YELLOW}⚙️  Building production frontend (dist/)...${NC}"
        npm run build
    fi
}

wait_for_health() {
    local target_port="$1"
    local max_wait="${2:-15}"
    local count=0
    echo -e "${CYAN}⏳ Verifying server health on http://127.0.0.1:$target_port/health...${NC}"

    while [ "$count" -lt "$max_wait" ]; do
        sleep 0.5
        if curl -s --max-time 1 "http://127.0.0.1:$target_port/health" | grep -q "healthy"; then
            echo -e "${GREEN}✔ Server is healthy and responsive!${NC}"
            return 0
        fi
        count=$((count + 1))
    done

    echo -e "${RED}❌ Health check failed after $max_wait seconds.${NC}"
    return 1
}

# ------------------------------------------------------------------------------
# MODE: PRODUCTION (Background Daemon)
# ------------------------------------------------------------------------------
run_prod() {
    echo -e "${BLUE}${BOLD}🚀 [PROD MODE] Launching Fluid Motion Studio Production Server${NC}"
    "$PROJECT_DIR/server.sh" start
}

# ------------------------------------------------------------------------------
# MODE: DEVELOPMENT (Interactive Foreground with Vite + Flask)
# ------------------------------------------------------------------------------
run_dev() {
    echo -e "${BLUE}${BOLD}🛠️  [DEV MODE] Launching Vite Dev Server + Flask Backend${NC}"
    
    # Clean previous processes
    fuser -k "${PORT}/tcp" 2>/dev/null || true
    fuser -k "${VITE_PORT}/tcp" 2>/dev/null || true

    local backend_pid=""
    local vite_pid=""

    cleanup_dev() {
        echo ""
        echo -e "${YELLOW}🛑 Shutting down dev services...${NC}"
        [ -n "$backend_pid" ] && kill "$backend_pid" 2>/dev/null || true
        [ -n "$vite_pid" ] && kill "$vite_pid" 2>/dev/null || true
        fuser -k "${PORT}/tcp" 2>/dev/null || true
        fuser -k "${VITE_PORT}/tcp" 2>/dev/null || true
        echo -e "${GREEN}✅ Dev services stopped.${NC}"
        exit 0
    }

    trap cleanup_dev SIGINT SIGTERM EXIT

    echo -e "  Starting Flask backend on http://127.0.0.1:$PORT..."
    HOST="127.0.0.1" PORT="$PORT" "$PYTHON_BIN" "$PROJECT_DIR/api.py" >> "$LOG_FILE" 2>&1 &
    backend_pid=$!

    wait_for_health "$PORT" 15

    echo -e "  Starting Vite frontend on http://0.0.0.0:$VITE_PORT..."
    npx vite --host 0.0.0.0 --port "$VITE_PORT" &
    vite_pid=$!

    echo ""
    echo -e "${GREEN}${BOLD}✨ DEVELOPMENT ENVIRONMENT READY:${NC}"
    echo -e "   • Frontend:     ${BOLD}http://localhost:$VITE_PORT/unified-studio/${NC}"
    echo -e "   • Backend API:  ${BOLD}http://localhost:$PORT/api/status${NC}"
    echo -e "   • Health Check: ${BOLD}http://localhost:$PORT/health${NC}"
    echo -e "   (Press ${BOLD}Ctrl+C${NC} to stop both services)"
    echo ""

    wait "$vite_pid" "$backend_pid"
}

# ------------------------------------------------------------------------------
# MODE: TUNNELED (Production Server + Cloudflare Tunnel)
# ------------------------------------------------------------------------------
run_tunnel() {
    echo -e "${BLUE}${BOLD}🌐 [TUNNEL MODE] Launching Fluid Motion Studio with Cloudflare Tunnel${NC}"
    
    ensure_built

    # Check if cloudflared is available
    if ! command -v cloudflared &>/dev/null; then
        echo -e "${RED}❌ cloudflared is not installed.${NC}"
        echo -e "   Fallback: OpenSSH Pinggy tunnel"
        echo -e "   Run: ssh -p 443 -R0:localhost:$PORT a.pinggy.io"
        exit 1
    fi

    # Start production backend if not already active
    if ! curl -s --max-time 1 "http://127.0.0.1:$PORT/health" | grep -q "healthy"; then
        echo -e "${CYAN}Starting local production server on port $PORT...${NC}"
        "$PROJECT_DIR/server.sh" start
    else
        echo -e "${GREEN}✔ Local server is already running on port $PORT.${NC}"
    fi

    wait_for_health "$PORT" 10

    # Clean old tunnel log and process
    rm -f "$TUNNEL_LOG"
    fuser -k 6566/tcp 2>/dev/null || true

    local tunnel_pid=""
    cleanup_tunnel() {
        echo ""
        echo -e "${YELLOW}🛑 Stopping Cloudflare Tunnel...${NC}"
        if [ -n "$tunnel_pid" ]; then
            kill "$tunnel_pid" 2>/dev/null || true
        fi
        rm -f "$TUNNEL_PID_FILE"
        echo -e "${GREEN}✔ Tunnel stopped. (Local server remains active at http://localhost:$PORT)${NC}"
        echo -e "  To stop local server as well: ${BOLD}./server.sh stop${NC}"
        exit 0
    }

    trap cleanup_tunnel SIGINT SIGTERM

    echo -e "${CYAN}🚀 Establishing Cloudflare HTTPS Tunnel to http://localhost:$PORT...${NC}"

    if [ -n "${CLOUDFLARE_TUNNEL_TOKEN:-}" ]; then
        echo -e "  Using configured named tunnel token..."
        cloudflared tunnel run --token "$CLOUDFLARE_TUNNEL_TOKEN" >> "$TUNNEL_LOG" 2>&1 &
        tunnel_pid=$!
        echo "$tunnel_pid" > "$TUNNEL_PID_FILE"
    elif [ -f "$PROJECT_DIR/tunnel.yml" ]; then
        echo -e "  Using local tunnel.yml configuration..."
        cloudflared tunnel --config "$PROJECT_DIR/tunnel.yml" run >> "$TUNNEL_LOG" 2>&1 &
        tunnel_pid=$!
        echo "$tunnel_pid" > "$TUNNEL_PID_FILE"
    else
        # Quick Tunnel (Free, zero-config HTTPS public tunnel)
        cloudflared tunnel --url "http://127.0.0.1:$PORT" >> "$TUNNEL_LOG" 2>&1 &
        tunnel_pid=$!
        echo "$tunnel_pid" > "$TUNNEL_PID_FILE"
    fi

    # Parse public URL from tunnel log
    local public_url=""
    local retries=0
    while [ "$retries" -lt 30 ]; do
        sleep 0.5
        if [ -f "$TUNNEL_LOG" ]; then
            public_url=$(grep -oE 'https://[a-zA-Z0-9.-]+\.trycloudflare\.com' "$TUNNEL_LOG" | head -n1 || echo "")
            if [ -n "$public_url" ]; then
                break
            fi
        fi
        retries=$((retries + 1))
    done

    echo ""
    echo -e "${GREEN}${BOLD}==============================================================================${NC}"
    echo -e "${GREEN}${BOLD}🎉 FLUID MOTION STUDIO IS LIVE ON THE WEB!${NC}"
    echo -e "${GREEN}${BOLD}==============================================================================${NC}"
    if [ -n "$public_url" ]; then
        echo -e "  🌍 ${BOLD}Public HTTPS URL:${NC}  ${MAGENTA}${BOLD}$public_url/unified-studio/${NC}"
        echo -e "  🏥 ${BOLD}Public Health API:${NC} ${MAGENTA}${BOLD}$public_url/health${NC}"
        echo -e "  📡 ${BOLD}Public Status:${NC}     ${MAGENTA}${BOLD}$public_url/api/status${NC}"
    else
        echo -e "  🌍 ${BOLD}Named Tunnel active.${NC} Check your custom DNS route configured in Cloudflare."
    fi
    echo -e "  💻 ${BOLD}Local Web UI:${NC}       http://localhost:$PORT/unified-studio/"
    echo -e "  📋 ${BOLD}Tunnel Log File:${NC}    $TUNNEL_LOG"
    echo -e "${GREEN}${BOLD}==============================================================================${NC}"
    echo -e "  Press ${BOLD}Ctrl+C${NC} to disconnect the tunnel."
    echo ""

    # Test end-to-end routing via public tunnel URL if found
    if [ -n "$public_url" ]; then
        echo -e "${CYAN}🔍 Testing public tunnel health endpoint ($public_url/health)...${NC}"
        sleep 2
        local tunnel_test
        if tunnel_test=$(curl -s --max-time 10 "$public_url/health"); then
            echo -e "${GREEN}✔ Public Tunnel Verification PASSED! Response:${NC}"
            echo "   $tunnel_test"
        else
            echo -e "${YELLOW}⚠️  Tunnel initialization in progress; public DNS resolving.${NC}"
        fi
        echo ""
    fi

    wait "$tunnel_pid"
}

# ------------------------------------------------------------------------------
# ROUTER
# ------------------------------------------------------------------------------
case "${1:-prod}" in
    prod|production|start)
        run_prod
        ;;
    dev|development)
        run_dev
        ;;
    tunnel|tunneled)
        run_tunnel
        ;;
    stop)
        echo -e "${YELLOW}🛑 Stopping all services...${NC}"
        "$PROJECT_DIR/server.sh" stop || true
        if [ -f "$TUNNEL_PID_FILE" ]; then
            kill "$(cat "$TUNNEL_PID_FILE")" 2>/dev/null || true
            rm -f "$TUNNEL_PID_FILE"
        fi
        pkill -f "cloudflared tunnel" 2>/dev/null || true
        fuser -k "${PORT}/tcp" 2>/dev/null || true
        fuser -k "${VITE_PORT}/tcp" 2>/dev/null || true
        echo -e "${GREEN}✅ All services stopped.${NC}"
        ;;
    status)
        "$PROJECT_DIR/server.sh" status
        if pgrep -f "cloudflared tunnel" &>/dev/null; then
            echo -e "🟢 Cloudflare Tunnel is RUNNING"
            if [ -f "$TUNNEL_LOG" ]; then
                local url
                url=$(grep -oE 'https://[a-zA-Z0-9.-]+\.trycloudflare\.com' "$TUNNEL_LOG" | head -n1 || echo "")
                [ -n "$url" ] && echo -e "   Tunnel URL: $url/unified-studio/"
            fi
        else
            echo -e "⚪ Cloudflare Tunnel is INACTIVE"
        fi
        ;;
    health)
        "$PROJECT_DIR/server.sh" health
        ;;
    diagnose)
        "$PROJECT_DIR/diagnose-network.sh"
        ;;
    *)
        echo "Usage: $0 {prod|dev|tunnel|stop|status|health|diagnose}"
        exit 1
        ;;
esac
