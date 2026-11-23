#!/bin/bash
# /usr/local/bin/dragon9-nat-rules.sh
# Dragon Nine Sovereign Gateway — NAT, QoS, Firewall
# Run at boot via systemd

set -e
WAN="wlan0"      # Christine's hotspot
LAN="eth0"       # Local mesh
LAN_NET="10.9.0.0/24"

# ── FLUSH ──────────────────────────────────────────────────────
iptables -F
iptables -t nat -F
iptables -t mangle -F
ip6tables -F 2>/dev/null || true

# ── DEFAULT POLICY ─────────────────────────────────────────────
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT

# ── LOOPBACK ───────────────────────────────────────────────────
iptables -A INPUT -i lo -j ACCEPT

# ── ESTABLISHED ────────────────────────────────────────────────
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
iptables -A FORWARD -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT

# ── LAN TRUST ──────────────────────────────────────────────────
iptables -A INPUT -i $LAN -s $LAN_NET -j ACCEPT
iptables -A FORWARD -i $LAN -s $LAN_NET -j ACCEPT

# ── NAT (Christine's hotspot = WAN) ────────────────────────────
iptables -t nat -A POSTROUTING -o $WAN -j MASQUERADE

# ── FORWARD LAN → WAN ──────────────────────────────────────────
iptables -A FORWARD -i $LAN -o $WAN -j ACCEPT

# ── PORT FORWARDS (for satellite WireGuard endpoints) ──────────
# WireGuard
iptables -t nat -A PREROUTING -i $WAN -p udp --dport 51820 -j DNAT --to-destination 10.9.0.1:51820
iptables -A FORWARD -p udp --dport 51820 -j ACCEPT

# HTTP/HTTPS to dashboard (optional, if you want external access)
# iptables -t nat -A PREROUTING -i $WAN -p tcp --dport 443 -j DNAT --to-destination 10.9.0.1:443

# ── QOS: PRIORITIZE BROADCAST TRAFFIC ──────────────────────────
# Mark packets from broadcast services (port 5173 = Vite dev, 3001 = API)
iptables -t mangle -A PREROUTING -p tcp --dport 5173 -j MARK --set-mark 10
iptables -t mangle -A PREROUTING -p tcp --dport 3001 -j MARK --set-mark 10
iptables -t mangle -A PREROUTING -p tcp --dport 443 -j MARK --set-mark 10

# Mark scraper downloads lower priority
iptables -t mangle -A PREROUTING -p tcp --dport 443 -m cgroup --cgroup 0x100001 -j MARK --set-mark 30 2>/dev/null || true

# ── ANTI-BLOAT (bufferbloat mitigation for cellular) ───────────
# Install: apt install sqm-scripts
# Then: /etc/init.d/sqm start
# Or use tc directly:
tc qdisc del dev $WAN root 2>/dev/null || true
tc qdisc add dev $WAN root cake     bandwidth 20mbit     diffserv4     dual-srchost     nat     wash     no-ack-filter-split-gso     rtt 100ms     overhead 44     mpu 84     no-sce     2>/dev/null || echo "tc/cake not available — install linux-modules-extra-$(uname -r)"

# ── ENABLE FORWARDING ──────────────────────────────────────────
sysctl -w net.ipv4.ip_forward=1
sysctl -w net.ipv4.conf.all.rp_filter=1
sysctl -w net.ipv4.conf.default.rp_filter=1

echo "[dragon9-nat] Sovereign gateway rules applied. WAN=$WAN LAN=$LAN"
