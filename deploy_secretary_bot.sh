#!/usr/bin/env bash
# ==============================================================================
# SecretaryBot Master Sovereign Deployment & JSON Task Engine
# Aligned with Dragon 9 Temporal Framework (26x54m + 18m Apex) & 432Hz Protocols
# ==============================================================================

set -euo pipefail

BASE="${HOME}/FluidMotion_Sovereign_Node"
BOT_DIR="$BASE/secretary_bot"
TASKS_DIR="$BOT_DIR/tasks"
CONFIG_FILE="$BOT_DIR/tasks_manifest.json"
RUNNER_SCRIPT="$BOT_DIR/secretary_runner.py"
LOG_FILE="$BASE/node_activity.log"

mkdir -p "$TASKS_DIR"

# 1. Create the JSON Task Manifest
cat << 'JSON_EOF' > "$CONFIG_FILE"
{
  "agent": "SecretaryBot",
  "protocol": "#fluidmotiontv",
  "harmonic_anchor_hz": 432,
  "tasks": [
    {
      "id": "log_rotation",
      "name": "Sovereign Node Log Rotation",
      "enabled": true,
      "type": "maintenance",
      "max_log_bytes": 1048576,
      "description": "Archives node_activity.log when it exceeds 1MB"
    },
    {
      "id": "repoman_bridge",
      "name": "Repoman Asset Basket Harvester Sync",
      "enabled": true,
      "type": "subprocess",
      "command": ["python3", "${HOME}/Repoman_Sovereign_Root/repoman_daemon.py"],
      "fallback_scan_dir": "${HOME}/Downloads",
      "description": "Triggers Repoman SHA-256 asset categorization into asset_basket"
    },
    {
      "id": "studio_project_sync",
      "name": "Studio Project Backup & Manifest Check",
      "enabled": true,
      "type": "sync",
      "source_dir": "${HOME}/studio_project",
      "target_dir": "${HOME}/FluidMotion_Sovereign_Node/sovereign_core/studio_snapshot",
      "max_file_bytes": 2097152,
      "description": "Snapshots active studio_project scripts and HTML modules"
    }
  ]
}
JSON_EOF

# 2. Create the Python JSON Task Runner & Dragon 9 Temporal Logger
cat << 'PY_EOF' > "$RUNNER_SCRIPT"
#!/usr/bin/env python3
import json
import math
import os
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path

BASE = Path.home() / "FluidMotion_Sovereign_Node"
BOT_DIR = BASE / "secretary_bot"
CONFIG_FILE = BOT_DIR / "tasks_manifest.json"
LOG_FILE = BASE / "node_activity.log"

def get_dragon9_timestamp() -> str:
    now = datetime.now()
    total_solar_minutes = (now.hour * 60) + now.minute + (now.second / 60.0)
    shifted_minutes = (total_solar_minutes - 9.0) % 1440.0
    d9_hour = min(int(math.floor(shifted_minutes / 54.0)) + 1, 26)
    d9_min = int(shifted_minutes % 54.0)
    phase = "18m Apex Intermission" if 18 <= d9_min < 36 else "432Hz Flow"
    return f"D9-H{d9_hour:02d}:{d9_min:02d} [{phase}]"

def log_event(message: str) -> None:
    utc_str = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    d9_str = get_dragon9_timestamp()
    line = f"[{utc_str}] [{d9_str}] [SecretaryBot] {message}"
    print(line, flush=True)
    with LOG_FILE.open("a", encoding="utf-8") as f:
        f.write(line + "\n")

def expand_env_path(raw_path: str) -> Path:
    return Path(os.path.expandvars(os.path.expanduser(raw_path)))

def task_log_rotation(task: dict) -> None:
    max_bytes = task.get("max_log_bytes", 1048576)
    if LOG_FILE.exists() and LOG_FILE.stat().st_size > max_bytes:
        stamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        archive_path = BASE / f"node_activity_{stamp}.log"
        shutil.move(str(LOG_FILE), str(archive_path))
        log_event(f"Rotated oversized log to {archive_path.name}")
    else:
        log_event("Log size within sovereign threshold; no rotation needed.")

def task_subprocess(task: dict) -> None:
    cmd = [os.path.expandvars(os.path.expanduser(arg)) for arg in task.get("command", [])]
    if not cmd:
        return
    script_target = Path(cmd[-1])
    if script_target.exists():
        log_event(f"Executing bridge command: {' '.join(cmd)}")
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode == 0:
            log_event(f"Subprocess '{task['id']}' completed cleanly.")
        else:
            log_event(f"Subprocess '{task['id']}' exited with code {res.returncode}: {res.stderr.strip()}")
    else:
        log_event(f"Bridge target not found ({script_target}); skipping until deployed.")

def task_sync(task: dict) -> None:
    src = expand_env_path(task["source_dir"])
    dst = expand_env_path(task["target_dir"])
    if not src.exists():
        log_event(f"Sync source missing: {src}")
        return
    dst.mkdir(parents=True, exist_ok=True)
    max_bytes = int(task.get("max_file_bytes", 2 * 1024 * 1024))
    skip_suffixes = (".pem", ".key", ".pid", ".log")
    copied = 0
    skipped = 0
    for item in src.iterdir():
        if not item.is_file():
            continue
        name = item.name
        size = item.stat().st_size
        if name == ".env" or name.startswith(".env.") or name.endswith(skip_suffixes) or size > max_bytes:
            skipped += 1
            continue
        shutil.copy2(item, dst / name)
        copied += 1
    log_event(f"Synced {copied} top-level files (skipped {skipped}) from {src.name} -> {dst.name}")

def main() -> None:
    if not CONFIG_FILE.exists():
        log_event("Manifest tasks_manifest.json missing!")
        return

    with CONFIG_FILE.open("r", encoding="utf-8") as f:
        manifest = json.load(f)

    log_event(f"Starting sweep ({manifest.get('harmonic_anchor_hz', 432)} Hz Anchor)...")
    for task in manifest.get("tasks", []):
        if not task.get("enabled", True):
            continue
        t_type = task.get("type")
        try:
            if t_type == "maintenance":
                task_log_rotation(task)
            elif t_type == "subprocess":
                task_subprocess(task)
            elif t_type == "sync":
                task_sync(task)
        except Exception as exc:
            log_event(f"Task '{task.get('id')}' failed: {exc}")

    log_event("SecretaryBot sweep complete.")

if __name__ == "__main__":
    main()
PY_EOF

chmod +x "$RUNNER_SCRIPT"

# 3. Install Idempotent Cron Job (runs every 54 minutes / hourly harmonic offset)
CRON_CMD="/data/data/com.termux/files/usr/bin/python3 $RUNNER_SCRIPT >> $LOG_FILE 2>&1"
(crontab -l 2>/dev/null | grep -v "secretary_runner.py" || true; echo "9 * * * * $CRON_CMD") | crontab -

# 4. Execute an immediate verification run
/data/data/com.termux/files/usr/bin/python3 "$RUNNER_SCRIPT"
echo "=== SecretaryBot Deployed & Cron Scheduled (00:09 Hourly Offset) ==="
