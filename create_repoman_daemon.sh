#!/usr/bin/env bash
set -euo pipefail

cd "$HOME"

DAEMON_DIR="${HOME}/Repoman_Sovereign_Root"
DAEMON_FILE="${DAEMON_DIR}/repoman_daemon.py"
BASKET_DIR="${HOME}/FluidMotion_Sovereign_Node/asset_basket"

mkdir -p "$DAEMON_DIR" "$BASKET_DIR"

cat << 'PY_EOF' > "$DAEMON_FILE"
#!/usr/bin/env python3
import hashlib
import json
import os
from datetime import datetime, timezone
from pathlib import Path

ROOT_DIR = Path.home() / "Repoman_Sovereign_Root"
BASKET_DIR = Path.home() / "FluidMotion_Sovereign_Node" / "asset_basket"
SCAN_DIR = Path(os.environ.get("REPOMAN_SCAN_DIR", str(Path.home() / "Downloads")))
MANIFEST_PATH = ROOT_DIR / "asset_basket_manifest.json"


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> int:
    ROOT_DIR.mkdir(parents=True, exist_ok=True)
    BASKET_DIR.mkdir(parents=True, exist_ok=True)

    records = []
    if SCAN_DIR.exists() and SCAN_DIR.is_dir():
        for entry in sorted(SCAN_DIR.rglob("*")):
            if entry.is_file():
                try:
                    digest = sha256_file(entry)
                    size = entry.stat().st_size
                    records.append({
                        "file": str(entry),
                        "sha256": digest,
                        "bytes": size,
                        "basket_path": str(BASKET_DIR / f"{digest[:12]}_{entry.name}")
                    })
                except OSError as exc:
                    records.append({
                        "file": str(entry),
                        "error": str(exc)
                    })

    payload = {
        "daemon": "repoman_daemon.py",
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
        "scan_dir": str(SCAN_DIR),
        "basket_dir": str(BASKET_DIR),
        "scanned_count": len(records),
        "assets": records
    }

    MANIFEST_PATH.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    print(f"[RepomanDaemon] Scanned {len(records)} file(s) from {SCAN_DIR} -> {MANIFEST_PATH}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
PY_EOF

chmod +x "$DAEMON_FILE"
python3 "$DAEMON_FILE"

RUNNER="${HOME}/FluidMotion_Sovereign_Node/secretary_bot/secretary_runner.py"
if [ -f "$RUNNER" ]; then
  echo "=== Running SecretaryBot ==="
  python3 "$RUNNER" || true
fi

echo "=== Recent node_activity.log ==="
tail -n 12 "${HOME}/FluidMotion_Sovereign_Node/node_activity.log" 2>/dev/null || true
echo "DONE."
