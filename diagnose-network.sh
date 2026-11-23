#!/usr/bin/env bash
# ==============================================================================
# Fluid Motion Unified Studio — Network & ISP Port-Forwarding Diagnostics
# Senior DevOps Diagnostic Tool: LAN binding, Firewall, CGNAT, Port Reachability
# ==============================================================================

set -eo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$PROJECT_DIR"

# Load environment if present
if [ -f ".env" ]; then
    while IFS='=' read -r key val || [ -n "$key" ]; do
        key="$(echo "$key" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//')"
        [[ -z "$key" || "$key" =~ ^# ]] && continue
        val="$(echo "$val" | sed 's/^[[:space:]]*//;s/[[:space:]]*$//' | sed 's/^["'"'"']\(.*\)["'"'"']$/\1/')"
        export "$key=$val"
    done < .env
fi

SERVER_PORT="${PORT:-5000}"
VITE_DEV_PORT="${VITE_PORT:-5173}"

BOLD="\033[1m"
GREEN="\033[32m"
YELLOW="\033[33m"
RED="\033[31m"
BLUE="\033[34m"
CYAN="\033[36m"
NC="\033[0m"

echo -e "${BLUE}${BOLD}==============================================================================${NC}"
echo -e "${BLUE}${BOLD}🔍 FLUID MOTION STUDIO — NETWORK & ISP PORT-FORWARDING DIAGNOSTICS${NC}"
echo -e "${BLUE}${BOLD}==============================================================================${NC}"
echo -e "Timestamp: $(date -u '+%Y-%m-%d %H:%M:%S UTC')"
echo ""

# ------------------------------------------------------------------------------
# 1. LOCAL INTERFACE & LAN ADDRESSES
# ------------------------------------------------------------------------------
echo -e "${CYAN}${BOLD}[1/6] Inspecting Local Network Interfaces & Subnets...${NC}"

DEFAULT_IFACE=$(ip route show default 2>/dev/null | awk '/default/ {print $5}' | head -n1 || echo "")
DEFAULT_GW=$(ip route show default 2>/dev/null | awk '/default/ {print $3}' | head -n1 || echo "")
LOCAL_IPS=$(ip -o -4 addr show 2>/dev/null | awk '{print $2 ": " $4}' || echo "")

if [ -n "$DEFAULT_IFACE" ]; then
    PRIMARY_IP=$(ip -4 addr show dev "$DEFAULT_IFACE" 2>/dev/null | awk '/inet / {print $2}' | cut -d/ -f1 | head -n1 || echo "")
    echo -e "  ✔ Primary Interface: ${BOLD}$DEFAULT_IFACE${NC}"
    echo -e "  ✔ Local IPv4:        ${BOLD}${PRIMARY_IP:-None}${NC}"
    echo -e "  ✔ Gateway Router IP: ${BOLD}${DEFAULT_GW:-None}${NC}"
else
    echo -e "  ⚠️  No active default interface detected."
fi

echo -e "  ℹ️  All Interfaces:"
while IFS= read -r line; do
    [ -n "$line" ] && echo -e "      • $line"
done <<< "$LOCAL_IPS"
echo ""

# ------------------------------------------------------------------------------
# 2. LOCAL SOCKET BINDING (0.0.0.0 vs 127.0.0.1)
# ------------------------------------------------------------------------------
echo -e "${CYAN}${BOLD}[2/6] Verifying Server Socket Bindings (0.0.0.0 vs 127.0.0.1)...${NC}"

check_binding() {
    local port="$1"
    local name="$2"
    local listen_info
    listen_info=$(ss -tulpn 2>/dev/null | grep ":$port " || true)

    if [ -z "$listen_info" ]; then
        echo -e "  ⭕ ${BOLD}$name (Port $port):${NC} ${YELLOW}Not currently listening${NC}"
        return 0
    fi

    if echo "$listen_info" | grep -q "0.0.0.0:$port\|\*:$port\|\[::\]:$port"; then
        echo -e "  ✔ ${BOLD}$name (Port $port):${NC} ${GREEN}Bound to 0.0.0.0 / all interfaces (LAN & Tunnel accessible)${NC}"
    elif echo "$listen_info" | grep -q "127.0.0.1:$port\|\[::1\]:$port"; then
        echo -e "  ⚠️  ${BOLD}$name (Port $port):${NC} ${YELLOW}Bound ONLY to 127.0.0.1 (Loopback). Inaccessible to LAN/Routers without reverse proxy.${NC}"
    else
        echo -e "  ℹ️  ${BOLD}$name (Port $port):${NC} $listen_info"
    fi
}

check_binding "$SERVER_PORT" "Production API Server"
check_binding "$VITE_DEV_PORT" "Vite Dev Server"
echo ""

# ------------------------------------------------------------------------------
# 3. LOCAL FIREWALL AUDIT (UFW / iptables / nftables)
# ------------------------------------------------------------------------------
echo -e "${CYAN}${BOLD}[3/6] Auditing Local Firewall Rules (UFW / iptables)...${NC}"

if command -v ufw &>/dev/null; then
    UFW_STATUS=$(sudo -n ufw status 2>/dev/null || ufw status 2>/dev/null || echo "requires_sudo")
    if [[ "$UFW_STATUS" == *"Status: active"* ]]; then
        echo -e "  🛡️  UFW is ${RED}${BOLD}ACTIVE${NC}"
        if echo "$UFW_STATUS" | grep -q "$SERVER_PORT"; then
            echo -e "  ✔ Port $SERVER_PORT is explicitly ${GREEN}ALLOWED${NC} in UFW."
        else
            echo -e "  ⚠️  Port $SERVER_PORT is ${RED}NOT explicitly allowed${NC} in UFW incoming rules."
            echo -e "      To allow incoming LAN traffic: ${BOLD}sudo ufw allow $SERVER_PORT/tcp${NC}"
        fi
    elif [[ "$UFW_STATUS" == *"Status: inactive"* ]]; then
        echo -e "  ✔ UFW is ${GREEN}INACTIVE${NC} (Unrestricted local host routing)"
    else
        echo -e "  ℹ️  UFW status check: non-root user or UFW not configured."
    fi
else
    echo -e "  ✔ UFW not installed (standard kernel routing applies)."
fi

# Check iptables drop rules for the port
if command -v iptables &>/dev/null; then
    IPTABLES_DROPS=$(sudo -n iptables -L INPUT -n -v 2>/dev/null | grep -E "DROP|REJECT" || true)
    if [ -n "$IPTABLES_DROPS" ]; then
        echo -e "  ⚠️  Custom iptables filter rules detected with DROP/REJECT policies."
    fi
fi
echo ""

# ------------------------------------------------------------------------------
# 4. PUBLIC EGRESS IP & CGNAT (Carrier-Grade NAT) DETECTION
# ------------------------------------------------------------------------------
echo -e "${CYAN}${BOLD}[4/6] Determining Public WAN IP & CGNAT Classification...${NC}"

fetch_public_ip() {
    local ip=""
    ip=$(curl -s --max-time 3 https://api.ipify.org 2>/dev/null || true)
    if [ -z "$ip" ]; then
        ip=$(curl -s --max-time 3 https://icanhazip.com 2>/dev/null || true)
    fi
    if [ -z "$ip" ]; then
        ip=$(curl -s --max-time 3 https://ifconfig.me 2>/dev/null || true)
    fi
    echo "$ip" | tr -d '\n\r '
}

PUBLIC_IP=$(fetch_public_ip)

if [ -n "$PUBLIC_IP" ]; then
    echo -e "  ✔ Public Egress IP:  ${BOLD}$PUBLIC_IP${NC}"
else
    echo -e "  ❌ Failed to reach external IP discovery services."
    PUBLIC_IP="Unknown"
fi

# CGNAT Detection Analysis
# RFC 6598 Shared Address Range: 100.64.0.0 - 100.127.255.255
# RFC 1918 Private Ranges: 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16

IS_CGNAT=0
CGNAT_REASON=""

if [ "$PUBLIC_IP" != "Unknown" ]; then
    # Check if public IP itself falls in CGNAT range
    if [[ "$PUBLIC_IP" =~ ^100\.(6[4-9]|[7-9][0-9]|1[0-1][0-9]|12[0-7])\. ]]; then
        IS_CGNAT=1
        CGNAT_REASON="Public egress IP ($PUBLIC_IP) is within RFC 6598 CGNAT block (100.64.0.0/10)."
    fi

    # Check if primary local IP is RFC 1918 behind standard router
    if [[ "${PRIMARY_IP:-}" =~ ^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.) ]]; then
        LAN_IS_PRIVATE=1
    else
        LAN_IS_PRIVATE=0
    fi
fi

echo -e "  📊 NAT Architecture:"
if [ "$IS_CGNAT" -eq 1 ]; then
    echo -e "      • Status:       ${RED}${BOLD}CGNAT DETECTED${NC}"
    echo -e "      • Details:      $CGNAT_REASON"
    echo -e "      • Port Forward: ${RED}Direct ISP port-forwarding is NOT possible without ISP-assigned static IP.${NC}"
    echo -e "      • Solution:     ${GREEN}Use Cloudflare Tunnel / Pinggy / Ngrok (Bypasses CGNAT completely).${NC}"
else
    echo -e "      • Status:       ${GREEN}${BOLD}STANDARD PUBLIC ROUTABLE / DOUBLE-NAT${NC}"
    echo -e "      • Router WAN:   Check your router's WAN IP on http://${DEFAULT_GW:-192.168.1.1}"
    echo -e "                      If Router WAN IP == $PUBLIC_IP, Direct Port-Forwarding IS viable."
    echo -e "                      If Router WAN IP is 100.64.x.x or 10.x.x.x, ISP uses CGNAT."
fi
echo ""

# ------------------------------------------------------------------------------
# 5. TUNNELING TOOLING READINESS
# ------------------------------------------------------------------------------
echo -e "${CYAN}${BOLD}[5/6] Checking Secure Tunneling Infrastructure...${NC}"

check_tool() {
    local bin="$1"
    local desc="$2"
    if command -v "$bin" &>/dev/null; then
        local ver
        ver=$("$bin" --version 2>/dev/null | head -n1 || echo "installed")
        echo -e "  ✔ ${BOLD}$desc ($bin):${NC} ${GREEN}Installed${NC} ($ver)"
    else
        echo -e "  ℹ️  ${BOLD}$desc ($bin):${NC} ${YELLOW}Not installed${NC}"
    fi
}

check_tool "cloudflared" "Cloudflare Tunnel CLI"
check_tool "ngrok" "Ngrok CLI"
check_tool "ssh" "OpenSSH Client (Pinggy support)"

if [ -f "$PROJECT_DIR/tunnel.yml" ]; then
    echo -e "  ✔ Configuration:    ${GREEN}tunnel.yml present${NC}"
else
    echo -e "  ℹ️  Configuration:    tunnel.yml.example available (Quick Tunnel runs without config)"
fi
echo ""

# ------------------------------------------------------------------------------
# 6. ACTIONABLE SUMMARY & VERDICT
# ------------------------------------------------------------------------------
echo -e "${BLUE}${BOLD}==============================================================================${NC}"
echo -e "${BLUE}${BOLD}📋 SENIOR DEVOPS SUMMARY & CONNECTIVITY VERDICT${NC}"
echo -e "${BLUE}${BOLD}==============================================================================${NC}"

echo -e "1. ${BOLD}Local Web UI:${NC}        http://localhost:$SERVER_PORT/unified-studio/"
echo -e "2. ${BOLD}Local Health API:${NC}    http://localhost:$SERVER_PORT/health"
if [ -n "${PRIMARY_IP:-}" ]; then
    echo -e "3. ${BOLD}LAN Access:${NC}          http://$PRIMARY_IP:$SERVER_PORT/unified-studio/"
fi

echo ""
echo -e "${BOLD}Recommended Web Exposure Strategy:${NC}"
if command -v cloudflared &>/dev/null; then
    echo -e "  🌟 ${GREEN}${BOLD}Cloudflare Quick Tunnel (Zero-Config HTTPS):${NC}"
    echo -e "     Command: ${BOLD}./start-server.sh tunnel${NC} or ${BOLD}npm run dev:tunneled${NC}"
    echo -e "     Benefits: Free, end-to-end TLS, DDoS protection, bypasses CGNAT/firewalls without router ports."
fi

echo -e "  🔒 ${CYAN}${BOLD}Direct Port-Forwarding (Router Setup):${NC}"
echo -e "     If you have a public non-CGNAT IPv4:"
echo -e "     - Log into router (http://${DEFAULT_GW:-192.168.1.1})"
echo -e "     - Forward external port 5000 (or 80/443) -> Internal IP ${PRIMARY_IP:-<LAN_IP>}:$SERVER_PORT"
echo -e "     - Verify firewall allows port $SERVER_PORT"

echo ""
echo -e "${BLUE}${BOLD}==============================================================================${NC}"
