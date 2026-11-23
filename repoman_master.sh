#!/usr/bin/env bash
# ==============================================================================
# Repoman Master Sovereign Deployment & Harvester Script
# Aligned with Dragon 9 Temporal Framework & 432Hz Harmonic Protocols
# ==============================================================================

set -euo pipefail

BASE="${HOME}/Repoman_Sovereign_Root"
BASKET="$BASE/asset_basket"
LOG_FILE="$BASE/repoman_activity.log"
DAEMON_SCRIPT="$BASE/repoman_daemon.py"
MODULES=("d9_media" "grid_orchestrator" "sovereign_core" "asset_basket" "secretary_bot" "Archives" "Code-and-text" "Images" "Audio" "Video" "Documents" "3D-Models")

# Ensure base root exists first so log file creation never fails
mkdir -p "$BASE"

echo "=== Initializing Repoman Sovereign Agent Hub ===" | tee -a "$LOG_FILE"

for mod in "${MODULES[@]}"; do
    mkdir -p "$BASE/$mod"
    echo "[+] Configured workspace module: $mod" | tee -a "$LOG_FILE"
done

cat << 'EOS' > "$DAEMON_SCRIPT"
#!/usr/bin/env python3
from __future__ import annotations
import hashlib
import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path

BASE = Path.home() / "Repoman_Sovereign_Root"
BASKET = BASE / "asset_basket"
LOG_FILE = BASE / "repoman_activity.log"
CATEGORIES = ["Archives", "Code-and-text", "Images", "Audio", "Video", "Documents", "3D-Models"]

def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()

def log_event(message: str) -> None:
    timestamp = utc_now()
    entry = f"[{timestamp}] {message}"
    print(entry, flush=True)
    with LOG_FILE.open("a", encoding="utf-8") as f:
        f.write(entry + "\n")

def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for block in iter(lambda: handle.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()

def scan_and_categorize(source_dir: Path) -> None:
    if not source_dir.exists():
        log_event(f"Source directory does not exist: {source_dir}")
        return
    log_event(f"Scanning source directory: {source_dir}")
    for file_path in source_dir.rglob("*"):
        if file_path.is_file() and str(BASE) not in str(file_path.resolve()):
            ext = file_path.suffix.lower().lstrip(".")
            category = "Code-and-text"
            if ext in {"zip", "tar", "gz", "rar"}:
                category = "Archives"
            elif ext in {"png", "jpg", "jpeg", "webp", "gif", "svg"}:
                category = "Images"
            elif ext in {"mp3", "wav", "ogg", "m4a", "flac"}:
                category = "Audio"
            elif ext in {"mp4", "mov", "webm", "mkv"}:
                category = "Video"
            elif ext in {"pdf", "docx", "doc"}:
                category = "Documents"
            elif ext in {"glb", "gltf", "obj", "fbx", "stl", "3mf"}:
                category = "3D-Models"
            
            file_hash = sha256_file(file_path)
            log_event(f"Processed [{category}] {file_path.name} | SHA-256: {file_hash[:12]}...")

if __name__ == "__main__":
    log_event("Repoman Daemon execution started.")
    scan_and_categorize(Path.home() / "Downloads")
    log_event("Repoman Daemon sweep completed successfully.")
EOS

chmod +x "$DAEMON_SCRIPT"
echo "[+] Repoman Daemon generated at $DAEMON_SCRIPT" | tee -a "$LOG_FILE"

echo "=== Executing Python Harvester Daemon ===" | tee -a "$LOG_FILE"
python3 "$DAEMON_SCRIPT"

echo "=== Master Repoman Setup Complete ===" | tee -a "$LOG_FILE"
