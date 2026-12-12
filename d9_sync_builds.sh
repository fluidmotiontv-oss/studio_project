#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

# 1. Enforce Active Workspace Directory
WORKSPACE=""
for dir in "$HOME/studio_project" "$HOME/unified-studio" "$HOME/FluidMotion_Sovereign_Node" "$HOME"; do
  if [ -d "$dir" ]; then
    WORKSPACE="$dir"
    break
  fi
done
cd "$WORKSPACE"
echo "=== [D9 SYNC] Workspace: $(pwd) ==="

SRC_DIR="$WORKSPACE/build_outputs"
D9_HOST="${1:-10.9.9.1}"
D9_USER="${D9_USER:-tim}"
REMOTE_BASE="~/studio_project/build_outputs"
SYNC_STAMP="$(date +%Y%m%d_%H%M%S)"
LOCAL_MANIFEST="$SRC_DIR/sha256_manifest_${SYNC_STAMP}.log"

if [ ! -d "$SRC_DIR" ]; then
  echo "[WARN] Source directory $SRC_DIR does not exist yet. Run d9_batch_builder.sh first."
  exit 1
fi

# 2. Verify SSH Port 22 Reachability
echo -e "\n--- [1/4] Checking SSH to ${D9_USER}@${D9_HOST}:22 ---"
if ! timeout 3 bash -c "</dev/tcp/${D9_HOST}/22" 2>/dev/null; then
  echo "[ERROR] Cannot reach ${D9_HOST}:22 — verify Wi-Fi/WireGuard or try 172.21.239.23"
  exit 1
fi
echo "[OK] Reachable: ${D9_HOST}:22"

# 3. Generate Local SHA-256 Manifest
echo -e "\n--- [2/4] Generating Local SHA-256 Hashes ---"
HASH_CMD="sha256sum"
command -v sha256sum >/dev/null 2>&1 || HASH_CMD="shasum -a 256"

(
  cd "$SRC_DIR"
  find . -type f ! -name "sha256_manifest_*.log" | sort | xargs -r $HASH_CMD > "$LOCAL_MANIFEST"
)

FILE_COUNT=$(wc -l < "$LOCAL_MANIFEST" | tr -d ' ')
if [ "$FILE_COUNT" -eq 0 ]; then
  echo "[WARN] No build artifacts found inside $SRC_DIR to sync."
  exit 0
fi

echo "[OK] Hashed $FILE_COUNT file(s) -> $LOCAL_MANIFEST"
cat "$LOCAL_MANIFEST"

# 4. Sync build_outputs/ to dragon9 via rsync or scp
echo -e "\n--- [3/4] Syncing Artifacts to ${D9_USER}@${D9_HOST}:${REMOTE_BASE} ---"
ssh -o ConnectTimeout=5 "${D9_USER}@${D9_HOST}" "mkdir -p ${REMOTE_BASE}"

if command -v rsync >/dev/null 2>&1; then
  rsync -avz --checksum -e "ssh -o ConnectTimeout=5" "$SRC_DIR/" "${D9_USER}@${D9_HOST}:${REMOTE_BASE}/"
  echo "[OK] Synced via rsync --checksum"
elif command -v scp >/dev/null 2>&1; then
  scp -r "$SRC_DIR/"* "${D9_USER}@${D9_HOST}:${REMOTE_BASE}/"
  echo "[OK] Synced via scp fallback"
else
  echo "[ERROR] Neither rsync nor scp found. Install with: pkg install rsync openssh"
  exit 1
fi

# 5. Remote SHA-256 Verification & Master Ledger Append on dragon9
echo -e "\n--- [4/4] Verifying SHA-256 Hashes on dragon9 ---"
MANIFEST_BASENAME="$(basename "$LOCAL_MANIFEST")"
ssh "${D9_USER}@${D9_HOST}" "
  cd ${REMOTE_BASE} && \
  sha256sum -c '${MANIFEST_BASENAME}' && \
  cat '${MANIFEST_BASENAME}' >> sha256_sync_history.log && \
  echo '[OK] Remote SHA-256 verification passed and logged to ${REMOTE_BASE}/sha256_sync_history.log'
"
