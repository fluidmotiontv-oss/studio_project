#!/usr/bin/env bash
set -euo pipefail

cd ~/studio_project

echo "=== Purging safe leftover rc config files ==="
sudo dpkg --purge \
  at-spi2-core \
  dinit-service-ufw \
  libffado2 \
  pipewire \
  pipewire-bin \
  s6-rc-service-ufw \
  wireplumber

echo "=== Testing and reloading nginx ==="
sudo nginx -t
sudo service nginx reload

echo "=== Running kernel & NVIDIA / DKMS check ==="
uname -r
dkms status 2>/dev/null || true
lsmod | grep -E '^(nvidia|nv)' || echo "No nvidia kernel modules currently loaded (reboot may be needed for new kernel)."
