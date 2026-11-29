#!/usr/bin/env bash
# ==============================================================================
#  DRAGON 9: SYNCHRONISE TIME — Service Control Daemon
#  Usage: ./dragon9-service.sh {start|stop|restart|status|health|test|token|logs}
# ==============================================================================

set -eo pipefail

APP_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$APP_DIR"

PID_FILE="$APP_DIR/dragon9.pid"
LOG_FILE="$APP_DIR/dragon9.log"
PORT="${PORT:-5000}"
HOST="${HOST:-0.0.0.0}"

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

start_service() {
  if is_running; then
    echo "⚠️  Dragon 9 server is already running (PID: $(get_pid)) on http://localhost:$PORT"
    return 0
  fi

  # Clear stale port processes
  fuser -k "${PORT}/tcp" 2>/dev/null || true

  echo "🚀 Launching Dragon 9 Synchronise Time Server on http://$HOST:$PORT..."
  setsid node "$APP_DIR/server-wt.js" >> "$LOG_FILE" 2>&1 &
  local new_pid=$!
  disown "$new_pid" 2>/dev/null || true
  echo "$new_pid" > "$PID_FILE"

  # Health polling
  local healthy=0
  for i in {1..10}; do
    sleep 0.5
    if curl -s "http://127.0.0.1:$PORT/health" | grep -q "healthy"; then
      healthy=1
      break
    fi
  done

  if [ "$healthy" -eq 1 ]; then
    echo "✅ Dragon 9 Server started successfully! (PID: $new_pid)"
    echo "   Web Theater: http://localhost:$PORT"
    echo "   Health API:  http://localhost:$PORT/health"
    echo "   Stream API:  http://localhost:$PORT/api/v1/special/stream"
    echo "   Log Output:  $LOG_FILE"
  else
    echo "❌ Server failed to respond to health check. Checking logs:"
    tail -n 20 "$LOG_FILE"
    rm -f "$PID_FILE"
    return 1
  fi
}

stop_service() {
  local pid
  pid="$(get_pid)"
  if [ -n "$pid" ]; then
    echo "🛑 Stopping Dragon 9 server (PID: $pid)..."
    kill "$pid" 2>/dev/null || true
    for _ in {1..10}; do
      if ! kill -0 "$pid" 2>/dev/null; then
        break
      fi
      sleep 0.4
    done
    if kill -0 "$pid" 2>/dev/null; then
      kill -9 "$pid" 2>/dev/null || true
    fi
    rm -f "$PID_FILE"
    echo "✅ Dragon 9 server stopped."
  else
    fuser -k "${PORT}/tcp" 2>/dev/null || true
    echo "ℹ️  No active PID file. Port $PORT cleared."
  fi
}

status_service() {
  if is_running; then
    local pid
    pid="$(get_pid)"
    echo "🟢 Dragon 9 Server is RUNNING (PID: $pid)"
    echo "   Port:        $PORT"
    echo "   Web Theater: http://localhost:$PORT"
    echo "   Health API:  http://localhost:$PORT/health"
    local resp
    if resp=$(curl -s --max-time 2 "http://127.0.0.1:$PORT/health"); then
      echo "   Status:      $resp"
    fi
  else
    echo "🔴 Dragon 9 Server is STOPPED."
  fi
}

health_service() {
  echo "🔍 Querying http://127.0.0.1:$PORT/health..."
  curl -s "http://127.0.0.1:$PORT/health" | python3 -m json.tool 2>/dev/null || curl -s "http://127.0.0.1:$PORT/health"
  echo ""
}

case "${1:-status}" in
  start)
    start_service
    ;;
  stop)
    stop_service
    ;;
  restart)
    stop_service
    sleep 1
    start_service
    ;;
  status)
    status_service
    ;;
  health)
    health_service
    ;;
  test)
    npm test
    ;;
  token)
    npm run token
    ;;
  logs)
    tail -n 40 -f "$LOG_FILE"
    ;;
  *)
    echo "Usage: $0 {start|stop|restart|status|health|test|token|logs}"
    exit 1
    ;;
esac
