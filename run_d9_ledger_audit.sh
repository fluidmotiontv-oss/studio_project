#!/usr/bin/env bash
set -euo pipefail

cd "$HOME/studio_project"
LEDGER="$HOME/unified-studio/deniro9_ledger.json"
VERIFIER="$HOME/studio_project/d9_trust_accountant_verifier.py"
LOG_FILE="$HOME/studio_project/logs/d9_ledger_audit.log"

{
  echo "=== [$(date -Iseconds)] D9 Ledger Audit ==="
  python3 "$VERIFIER" "$LEDGER"
} >> "$LOG_FILE" 2>&1
