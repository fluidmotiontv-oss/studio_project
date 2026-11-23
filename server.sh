#!/usr/bin/env bash
# ==============================================================================
# Fluid Motion Unified Studio — Server Management Script
# Manages the Python/Flask API & Production SPA Server
# Usage: ./server.sh {start|stop|restart|status|health|logs}
# ==============================================================================

set -eo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

# Load environment safely if present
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
LOG_FILE="$PROJECT_DIR/server.log"
PID_FILE="$PROJECT_DIR/server.pid"

# Resolve python interpreter (.venv preferred)
if [ -x "$PROJECT_DIR/.venv/bin/python" ]; then
    PYTHON_BIN="$PROJECT_DIR/.venv/bin/python"
elif [ -x "$PROJECT_DIR/venv/bin/python" ]; then
    PYTHON_BIN="$PROJECT_DIR/venv/bin/python"
elif command -v python3 &>/dev/null; then
    PYTHON_BIN="python3"
else
    echo "❌ Error: Python 3 not found!"
    exit 1
fi

get_pid() {
    if [ -f "$PID_FILE" ]; then
        cat "$PID_FILE"
    else
        echo ""
    fi
}

is_running() {
    local pid
    pid="$(get_pid)"
    if [ -n "$pid" ] && kill -0 "$pid" 2>/dev/null; then
        return 0
    fi
    return 1
}

ensure_built() {
    if [ ! -d "$PROJECT_DIR/dist" ] || [ ! -f "$PROJECT_DIR/dist/index.html" ]; then
        echo "⚙️  Production build (dist/) not found. Running 'npm run build'..."
        npm run build
    fi
}

start_server() {
    if is_running; then
        echo "⚠️  Server is already running on http://127.0.0.1:$PORT (PID: $(get_pid))"
        return 0
    fi

    # Build dist if missing
    ensure_built

    # Ensure stale port processes are cleared
    fuser -k "${PORT}/tcp" 2>/dev/null || true

    echo "🚀 Starting Fluid Motion Server on http://$HOST:$PORT..."
    HOST="$HOST" PORT="$PORT" setsid "$PYTHON_BIN" "$PROJECT_DIR/api.py" < /dev/null >> "$LOG_FILE" 2>&1 &
    local new_pid=$!
    disown "$new_pid" 2>/dev/null || true
    echo "$new_pid" > "$PID_FILE"

    # Wait for server to become responsive
    local max_retries=15
    local count=0
    local healthy=0

    while [ $count -lt $max_retries ]; do
        sleep 0.5
        if curl -s "http://127.0.0.1:$PORT/health" | grep -q "healthy"; then
            healthy=1
            break
        fi
        count=$((count + 1))
    done

    if [ "$healthy" -eq 1 ]; then
        echo "✅ Server started successfully! (PID: $new_pid)"
        echo "   Local URL:    http://localhost:$PORT"
        echo "   Dashboard:    http://localhost:$PORT/unified-studio/"
        echo "   Health Check: http://localhost:$PORT/health"
        echo "   Logs:         $LOG_FILE"
    else
        echo "❌ Server failed to respond to health check. Checking logs:"
        tail -n 20 "$LOG_FILE"
        rm -f "$PID_FILE"
        return 1
    fi
}

stop_server() {
    local pid
    pid="$(get_pid)"

    if [ -n "$pid" ]; then
        echo "🛑 Stopping server (PID: $pid)..."
        kill "$pid" 2>/dev/null || true
        
        # Wait up to 5 seconds for clean exit
        for _ in {1..10}; do
            if ! kill -0 "$pid" 2>/dev/null; then
                break
            fi
            sleep 0.5
        done

        if kill -0 "$pid" 2>/dev/null; then
            echo "⚠️  Process did not exit cleanly; sending SIGKILL..."
            kill -9 "$pid" 2>/dev/null || true
        fi
        rm -f "$PID_FILE"
        echo "✅ Server stopped."
    else
        echo "ℹ️  No PID file found. Checking for lingering processes on port $PORT..."
        fuser -k "${PORT}/tcp" 2>/dev/null || true
        echo "✅ Port $PORT is clear."
    fi
}

status_server() {
    if is_running; then
        local pid
        pid="$(get_pid)"
        echo "🟢 Server is RUNNING (PID: $pid)"
        echo "   Port:         $PORT"
        echo "   Binding:      $HOST"
        echo "   Dashboard:    http://localhost:$PORT/unified-studio/"
        echo "   Health:       http://localhost:$PORT/health"
        
        # Test live response
        local health_resp
        if health_resp=$(curl -s --max-time 2 "http://127.0.0.1:$PORT/health"); then
            echo "   Health API:   OK -> $health_resp"
        else
            echo "   Health API:   ⚠️ Unresponsive on http://127.0.0.1:$PORT/health"
        fi
    else
        echo "🔴 Server is STOPPED."
    fi
}

health_check() {
    echo "🔍 Querying http://127.0.0.1:$PORT/health..."
    if curl -s --fail --max-time 3 "http://127.0.0.1:$PORT/health" | python3 -m json.tool 2>/dev/null; then
        echo ""
        echo "✅ Health check PASSED."
    else
        echo "❌ Health check FAILED or server is down."
        exit 1
    fi
}

show_logs() {
    if [ -f "$LOG_FILE" ]; then
        echo "📄 Displaying last 40 lines of $LOG_FILE (Press Ctrl+C to exit tail):"
        tail -n 40 -f "$LOG_FILE"
    else
        echo "ℹ️  Log file $LOG_FILE does not exist yet."
    fi
}

case "${1:-status}" in
    start)
        start_server
        ;;
    stop)
        stop_server
        ;;
    restart)
        stop_server
        sleep 1
        start_server
        ;;
    status)
        status_server
        ;;
    health)
        health_check
        ;;
    logs)
        show_logs
        ;;
    *)
        echo "Usage: $0 {start|stop|restart|status|health|logs}"
        exit 1
        ;;
esac
