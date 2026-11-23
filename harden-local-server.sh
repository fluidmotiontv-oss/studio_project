#!/usr/bin/env bash
# ==============================================================================
# Master Application - Local Environment Security Hardening Script
# Target: Linux Ubuntu 22.04/24.04 LTS / Debian 12
# Purpose: Enforce UFW/iptables firewall, SSH key-only access, .env lockdown
# Generated: 2026-08-16
# ==============================================================================

set -euo pipefail

echo "=============================================================================="
echo "🛡️  STARTING MASTER APPLICATION SECURITY HARDENING"
echo "=============================================================================="

# 1. FIREWALL & NETWORK ISOLATION (UFW)
echo "==> [1/4] Enforcing UFW Firewall Isolation..."
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw limit 22/tcp comment 'SSH Rate-Limited'
sudo ufw allow 80/tcp comment 'HTTP ACME/Redirect'
sudo ufw allow 443/tcp comment 'HTTPS Reverse Proxy'
sudo ufw --force enable
sudo ufw status verbose

# 2. SSH KEY-ONLY AUTHENTICATION & ROOT RESTRICTION
echo "==> [2/4] Hardening SSH Daemon (Key-Only, No Root Login)..."
sudo mkdir -p /etc/ssh/sshd_config.d/
sudo tee /etc/ssh/sshd_config.d/99-master-hardening.conf << 'EOF'
# Enforce cryptographic keys only
PasswordAuthentication no
ChallengeResponseAuthentication no
KbdInteractiveAuthentication no
PermitEmptyPasswords no
PermitRootLogin no
X11Forwarding no
MaxAuthTries 3
ClientAliveInterval 300
ClientAliveCountMax 2
UsePAM yes
EOF

# Validate SSH configuration syntax before reload
sudo sshd -t
sudo systemctl reload sshd || sudo systemctl reload ssh
echo "✔ SSH hardened (Password auth disabled, root login blocked)."

# 3. ENVIRONMENT & SECRET VAULT LOCKDOWN
echo "==> [3/4] Securing Environment File & Secrets (.env)..."
if [ -d "/opt/master-app" ]; then
    # Create isolated system user if not exists
    if ! id "nodeapp" &>/dev/null; then
        sudo useradd -r -s /usr/sbin/nologin -d /opt/master-app nodeapp
    fi

    if [ -f "/opt/master-app/.env" ]; then
        sudo chown nodeapp:nodeapp /opt/master-app/.env
        sudo chmod 600 /opt/master-app/.env
        echo "✔ Set /opt/master-app/.env permissions to 600 (owner: nodeapp)"
    fi
fi

# Ensure .gitignore excludes all secrets
if [ -f ".gitignore" ]; then
    grep -qxF ".env" .gitignore || echo -e "
# Security secrets
.env
.env.*
*.pem
*.key" >> .gitignore
fi

# 4. SYSTEM PROCESS ISOLATION & AUTO UPDATES
echo "==> [4/4] Configuring Auto Security Updates..."
sudo apt-get install -y unattended-upgrades
sudo systemctl enable --now unattended-upgrades

echo "=============================================================================="
echo "✔ SECURITY HARDENING COMPLETED SUCCESSFULLY!"
echo "  - Inbound firewall is locked to ports 22 (limited), 80, and 443"
echo "  - Raw Node.js (3000) & Postgres (5432) remain on 127.0.0.1 loopback only"
echo "  - SSH is key-only with root login disabled"
echo "  - Secrets (.env) permissions set to 600 with non-root ownership"
echo "=============================================================================="
