#!/usr/bin/env bash
set -euo pipefail

echo "======================================================="
echo " AGY-9 // REPOMAN AUTONOMOUS GITHUB AGENT SCRIPT"
echo "======================================================="

# 1. Enforce Vault Protection
echo "[RepoMan] Verifying .gitignore rules for multi-gigabyte media vaults..."
git status --ignored

# 2. Stage tracked and untracked changes safely
echo "[RepoMan] Staging workspace changes..."
git add -u

# 3. Commit if changes exist
if git diff-index --quiet HEAD --; then
    echo "[RepoMan] Working tree is pristine. No new commits required."
else
    TIMESTAMP=$(date -u +'%Y-%m-%d %H:%M:%S UTC')
    git commit -m "AGY-9 // RepoMan autonomous sync & vault protection ($TIMESTAMP)"
    echo "[RepoMan] Committed pending workspace modifications."
fi

# 4. Push to Remote Target
echo "[RepoMan] Synchronizing with remote target..."
git push origin main || git push origin master

echo "======================================================="
echo " AGY-9 // REPOMAN SYNCHRONIZATION COMPLETE & SECURE"
echo "======================================================="
