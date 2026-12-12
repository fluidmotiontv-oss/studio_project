#!/usr/bin/env python3
"""
Deniro 9 (D9) Official Signed Covenant Emailer & Outbox Processor
Uses Python stdlib smtplib (zero external packages).
Reads SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS from ~/studio_project/.env.
If SMTP_PASS is set, sends immediately; otherwise keeps queued in covenant_email_outbox.json
for one-command dispatch via `d9 send-certs`.
"""
import argparse
import json
import os
import smtplib
import ssl
import sys
from datetime import datetime, timezone
from email.message import EmailMessage
from pathlib import Path

ENV_FILE = Path.home() / "studio_project" / ".env"
OUTBOX_FILE = Path.home() / "FluidMotion_Sovereign_Node" / "sovereign_core" / "covenant_email_outbox.json"


def read_env() -> dict[str, str]:
    vals: dict[str, str] = {}
    if ENV_FILE.exists():
        for line in ENV_FILE.read_text(encoding="utf-8").splitlines():
            line = line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            k, v = line.split("=", 1)
            vals[k.strip()] = v.strip().strip('"').strip("'")
    for k in ("SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS", "SMTP_FROM"):
        if os.environ.get(k):
            vals[k] = os.environ[k]
    return vals


def load_outbox() -> list[dict]:
    if not OUTBOX_FILE.exists():
        return []
    try:
        data = json.loads(OUTBOX_FILE.read_text(encoding="utf-8"))
        return data if isinstance(data, list) else []
    except Exception:
        return []


def save_outbox(items: list[dict]) -> None:
    OUTBOX_FILE.parent.mkdir(parents=True, exist_ok=True)
    tmp = OUTBOX_FILE.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(items, indent=2) + "\n", encoding="utf-8")
    os.replace(tmp, OUTBOX_FILE)


def build_email_message(entry: dict, sender: str) -> EmailMessage:
    msg = EmailMessage()
    cert_id = entry["certId"]
    name = entry["fullName"]
    to_email = entry["email"]
    mud_str = "VERIFIED (Wharf Mud-Hand Photo Attached to Record)" if entry.get("mudHandVerified") else "Pending / Optional"

    msg["Subject"] = f"OFFICIAL SIGNED CERTIFICATE: 9,054 Deniro 9 (D9) First Public Release — {cert_id}"
    msg["From"] = f"Fluid Motion TV · Deniro 9 Sovereign Vault <{sender}>"
    msg["To"] = to_email
    msg["Cc"] = "fluidmotion.tv@gmail.com"

    plain = f"""KIA ORA {name.upper()}!
VIVA LA RESOLUTION — POWER TO THE PEOPLE!

This is your OFFICIAL SIGNED ACCEPTANCE CERTIFICATE for the First Public Release of Deniro 9 (D9) at Port Waikato Wharf Manu Bomb Day.

Certificate ID : {cert_id}
Signed By      : {name} ({to_email})
Signed At (UTC): {entry.get('signedAt')}
Wharf Proof    : {mud_str}
SHA-256 Seal   : {entry.get('certHash')}

YOUR 9,054 DENIRO 9 (D9) THREE-TRANCHE COVENANT:
1. 3,018 D9 — ACTIVE COMMUNITY TRADE (Must be used within 3 months, by {entry.get('threeMonthDeadline', '2027-03-12')})
   Hustle with mana & respect — ask local shops every time if they will accept half cash / half Deniro 9!
2. 3,018 D9 — SOVEREIGN SAVINGS VAULT (Vaulted for long-term savings)
3. 3,018 D9 — NEXT MANU AT THE WHARF (Must be used by or at the next Port Waikato Wharf Manu Bomb Day)

Total Verified Allocation: 9,054 D9 (3,018 + 3,018 + 3,018)

Voluntary Community Note: Deniro 9 (D9) is a voluntary community exchange & reward token celebrating real-world local solidarity, wealth, and integrity (not official NZ legal tender).

Live Wharf Broadcast: https://fluidmotiontv.site/manu-live.html
Deniro 9 Sovereign Vault: https://fluidmotiontv.site/deniro9.html

Hosted with aroha by Fluid Motion TV · West Coast, New Zealand
"""

    html = f"""<!DOCTYPE html>
<html><body style="font-family:system-ui,sans-serif;background:#030b14;color:#f8fafc;padding:24px;">
  <div style="max-width:620px;margin:0 auto;background:#081726;border:2px solid #fbbf24;border-radius:14px;padding:22px;">
    <div style="color:#fbbf24;font-weight:900;font-size:13px;letter-spacing:1px;">VIVA LA RESOLUTION · DENIRO 9 FIRST PUBLIC RELEASE</div>
    <h1 style="margin:6px 0 12px;color:#ffffff;font-size:22px;">Official Signed 9,054 D9 Acceptance Certificate</h1>
    <p style="color:#cbd5e1;font-size:14px;">Kia ora <strong>{name}</strong>! Your official acceptance of the Port Waikato Wharf <strong>9,054 Deniro 9 (D9)</strong> Covenant has been cryptographically sealed.</p>
    <table style="width:100%;border-collapse:collapse;margin:14px 0;font-size:13px;">
      <tr><td style="padding:6px 0;color:#94a3b8;">Certificate ID</td><td style="color:#00e5ff;font-weight:700;">{cert_id}</td></tr>
      <tr><td style="padding:6px 0;color:#94a3b8;">Wharf Mud-Hand Proof</td><td style="color:#34d399;font-weight:700;">{mud_str}</td></tr>
      <tr><td style="padding:6px 0;color:#94a3b8;">SHA-256 Seal</td><td style="font-family:monospace;font-size:11px;color:#7dd3fc;">{entry.get('certHash')}</td></tr>
    </table>
    <div style="background:#04101d;border:1px solid #334155;border-radius:10px;padding:14px;margin:14px 0;">
      <div style="font-weight:800;color:#fbbf24;margin-bottom:8px;">Agreed 3 &times; 3,018 D9 Covenant Breakdown:</div>
      <div style="margin-bottom:6px;"><strong>1. 3,018 D9 — Active Community Trade:</strong> Must be used within 3 months (by {entry.get('threeMonthDeadline', '2027-03-12')}). Negotiate half cash / half D9 with local shops!</div>
      <div style="margin-bottom:6px;"><strong>2. 3,018 D9 — Sovereign Savings Vault:</strong> Vaulted for long-term savings.</div>
      <div><strong>3. 3,018 D9 — Next Manu at the Wharf:</strong> Reserved to be used by or at the next Port Waikato Wharf Manu Bomb Day.</div>
    </div>
    <p style="font-size:12px;color:#94a3b8;">Fluid Motion TV · West Coast, New Zealand · <a href="https://fluidmotiontv.site/manu-live.html" style="color:#00e5ff;">Manu Live Broadcast</a> · <a href="https://fluidmotiontv.site/deniro9.html" style="color:#fbbf24;">Deniro 9 Vault</a></p>
  </div>
</body></html>"""

    msg.set_content(plain)
    msg.add_alternative(html, subtype="html")
    return msg


def send_via_smtp(entry: dict, env: dict[str, str]) -> tuple[bool, str]:
    smtp_pass = env.get("SMTP_PASS", "").strip()
    if not smtp_pass:
        return False, "queued_awaiting_smtp_pass"
    host = env.get("SMTP_HOST", "smtp.gmail.com")
    port = int(env.get("SMTP_PORT", "465"))
    user = env.get("SMTP_USER", "fluidmotion.tv@gmail.com")
    sender = env.get("SMTP_FROM", user)

    msg = build_email_message(entry, sender)
    try:
        ctx = ssl.create_default_context()
        if port == 465:
            with smtplib.SMTP_SSL(host, port, context=ctx, timeout=15) as srv:
                srv.login(user, smtp_pass)
                srv.send_message(msg)
        else:
            with smtplib.SMTP(host, port, timeout=15) as srv:
                srv.starttls(context=ctx)
                srv.login(user, smtp_pass)
                srv.send_message(msg)
        return True, "sent"
    except Exception as exc:
        return False, f"smtp_error: {exc}"


def cmd_flush(target_cert_id: str | None = None) -> None:
    env = read_env()
    items = load_outbox()
    sent = 0
    queued = 0
    for item in items:
        if item.get("status") == "sent":
            continue
        if target_cert_id and item.get("certId") != target_cert_id:
            continue
        ok, status = send_via_smtp(item, env)
        item["status"] = "sent" if ok else "queued"
        item["lastAttemptAt"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        item["deliveryNote"] = status
        if ok:
            sent += 1
        else:
            queued += 1
    save_outbox(items)
    print(json.dumps({"sent": sent, "queued": queued, "total": len(items), "smtpConfigured": bool(env.get("SMTP_PASS"))}))


def main() -> None:
    parser = argparse.ArgumentParser(description="Deniro 9 Covenant Certificate Mailer")
    parser.add_argument("--cert-id", default=None, help="Send only a specific certificate ID")
    args = parser.parse_args()
    cmd_flush(args.cert_id)


if __name__ == "__main__":
    main()
