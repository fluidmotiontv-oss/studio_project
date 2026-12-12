#!/usr/bin/env python3
import sys
import json
import hashlib
from pathlib import Path

PAYPAL_RECEIVER = "fluidmotion.tv@gmail.com"
ALLOWED_TIERS = {3, 9, 18, 27, 36, 45, 54, 81, 108, 162, 243, 324, 486, 729, 972, 1458, 2187, 2916, 4374, 5400}

def is_valid_nonary_amount(val) -> bool:
    try:
        num = float(val)
    except (TypeError, ValueError):
        return False
    if num < 3 or num > 5400:
        return False
    if int(num) in ALLOWED_TIERS:
        return True
    return num.is_integer() and (int(num) % 3 == 0)

def audit_ledger(ledger_path: Path) -> int:
    raw = json.loads(ledger_path.read_text(encoding="utf-8"))
    issues = 0

    if isinstance(raw, dict):
        entries = raw.get("transactions") or raw.get("entries") or raw.get("ledger") or []
        balances = raw.get("balances", {})
        holders = raw.get("holders", {})

        if raw.get("chain_valid") is False:
            print("[FAIL] Top-level chain_valid is False")
            issues += 1

        if balances and holders:
            circulating = balances.get("circulating_issued", 0)
            holder_sum = sum(holders.values())
            if circulating != holder_sum:
                print(f"[FAIL] Balance mismatch: circulating_issued ({circulating}) != sum(holders) ({holder_sum})")
                issues += 1
            else:
                print(f"[OK] Treasury & Holder Supply Balanced: {circulating} D9 circulating across {len(holders)} holder(s)")
    elif isinstance(raw, list):
        entries = raw
    else:
        print("[FAIL] Unsupported JSON root structure.")
        return 1

    print(f"=== [D9 TRUST-ACCOUNTANT AUDIT] File: {ledger_path} ({len(entries)} transactions) ===")
    prev_recorded_hash = None

    for idx, entry in enumerate(entries):
        if not isinstance(entry, dict):
            print(f"[WARN] Tx #{idx}: not a JSON object")
            issues += 1
            continue

        recorded_hash = entry.get("hash") or entry.get("entry_hash") or entry.get("sha256")
        prev_hash = entry.get("prev_hash") or entry.get("previous_hash")

        # 1. Verify SHA-256 hash-chain link
        if prev_recorded_hash and prev_hash and prev_hash != prev_recorded_hash:
            print(f"[FAIL] Tx #{idx}: broken prev_hash link ({prev_hash[:12]}... != {prev_recorded_hash[:12]}...)")
            issues += 1

        # 2. Verify PayPal IPN fiat receiver (only when PayPal receiver fields exist)
        paypal_rx = entry.get("receiver_email") or entry.get("business")
        if paypal_rx and paypal_rx.strip().lower() != PAYPAL_RECEIVER:
            print(f"[FAIL] Tx #{idx}: unauthorized PayPal receiver '{paypal_rx}' (expected {PAYPAL_RECEIVER})")
            issues += 1

        # 3. Verify fiat USD amount or D9 nonary multiple
        usd_amt = entry.get("amount_usd") or entry.get("mc_gross")
        if usd_amt is not None and not is_valid_nonary_amount(usd_amt):
            print(f"[WARN] Tx #{idx}: USD amount '{usd_amt}' outside multiples of 3/9 ($3-$5,400)")
            issues += 1

        if recorded_hash:
            prev_recorded_hash = recorded_hash

    status = "PASS" if issues == 0 else f"COMPLETED WITH {issues} FLAG(S)"
    print(f"=== [RESULT] {status} | Transactions Checked: {len(entries)} ===")
    return 0 if issues == 0 else 2

if __name__ == "__main__":
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "unified-studio" / "deniro9_ledger.json"
    if not target.exists():
        print(f"[ERROR] Ledger not found: {target}")
        sys.exit(1)
    sys.exit(audit_ledger(target))
