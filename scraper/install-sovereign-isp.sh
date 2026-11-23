#!/bin/bash
# /home/tim/studio_project/scraper/install-sovereign-isp.sh
# One-shot setup for dragon9 sovereign gateway

set -e
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  Dragon Nine — Sovereign ISP Installer                       ║"
echo "║  WAN: Christine's unlimited cellular hotspot                 ║"
echo "╚══════════════════════════════════════════════════════════════╝"

# ── CHECKS ─────────────────────────────────────────────────────
if [ "$EUID" -ne 0 ]; then
    echo "❌ Run as root: sudo ./install-sovereign-isp.sh"
    exit 1
fi

# ── INSTALL PACKAGES ───────────────────────────────────────────
echo "📦 Installing packages..."
apt update
apt install -y \
    dnsmasq \
    iptables-persistent \
    netfilter-persistent \
    wireguard \
    wireguard-tools \
    iproute2 \
    wireless-tools \
    wpasupplicant \
    linux-modules-extra-$(uname -r) \
    2>/dev/null || true

# ── BACKUP ORIGINALS ───────────────────────────────────────────
cp /etc/netplan/*.yaml /root/netplan-backup-$(date +%s)/ 2>/dev/null || true
cp /etc/dnsmasq.conf /root/dnsmasq-backup-$(date +%s).conf 2>/dev/null || true

# ── DEPLOY CONFIGS ─────────────────────────────────────────────
echo "🔧 Deploying network config..."
cp 99-dragon9-sovereign.yaml /etc/netplan/
chmod 600 /etc/netplan/99-dragon9-sovereign.yaml

echo "🔧 Deploying DNS..."
cp dragon9-sovereign.conf /etc/dnsmasq.d/
mkdir -p /var/log

echo "🔧 Deploying NAT/QoS..."
cp dragon9-nat-rules.sh /usr/local/bin/
chmod +x /usr/local/bin/dragon9-nat-rules.sh

echo "🔧 Deploying WireGuard..."
mkdir -p /etc/wireguard
chmod 700 /etc/wireguard

# Generate server keys if they don't exist
if [ ! -f /etc/wireguard/privatekey ]; then
    wg genkey | tee /etc/wireguard/privatekey | wg pubkey > /etc/wireguard/publickey
    chmod 600 /etc/wireguard/privatekey
    echo "🔑 WireGuard server keys generated."
    echo "   Public key: $(cat /etc/wireguard/publickey)"
    echo "   SAVE THIS — give to satellite sites."
fi

echo "🔧 Deploying systemd service..."
cp dragon9-sovereign-gateway.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable dragon9-sovereign-gateway.service

# ── ENABLE SERVICES ────────────────────────────────────────────
echo "🚀 Enabling services..."
systemctl enable dnsmasq
systemctl restart dnsmasq

# ── APPLY NETPLAN ──────────────────────────────────────────────
echo "🌐 Applying network config..."
netplan apply

# ── RUN NAT RULES ──────────────────────────────────────────────
/usr/local/bin/dragon9-nat-rules.sh

# ── SAVE IPTABLES ──────────────────────────────────────────────
netfilter-persistent save

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║  ✅ SOVEREIGN ISP INSTALLED                                  ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║  WAN: wlan0 → Christine's hotspot                            ║"
echo "║  LAN: eth0  → 10.9.0.1/24 (local mesh)                      ║"
echo "║  DNS:  dnsmasq on 10.9.0.1                                   ║"
echo "║  VPN:  WireGuard on 10.9.9.1/24                              ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║  NEXT STEPS:                                                 ║"
echo "║  1. Edit /etc/netplan/99-dragon9-sovereign.yaml              ║"
echo "║     → Set Christine's actual SSID + password                 ║"
echo "║  2. sudo netplan apply                                       ║"
echo "║  3. sudo systemctl start dragon9-sovereign-gateway           ║"
echo "║  4. Generate satellite WireGuard keys + configs              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
