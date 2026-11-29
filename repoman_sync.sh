#!/usr/bin/env bash
PROJECT_DIR="/home/tim/studio_project"
LOG_FILE="$PROJECT_DIR/dragon9.log"

export PATH="$HOME/.nvm/versions/node/$(ls -1 $HOME/.nvm/versions/node 2>/dev/null | tail -n 1)/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

cd "$PROJECT_DIR" || exit 1

COMMIT_MSG="${1:-"RepoMan auto-sync: update Unified Studio build ($(date '+%Y-%m-%d %H:%M'))"}"
CURRENT_BRANCH=$(git branch --show-current 2>/dev/null || echo "main")

echo "==================================================================" | tee -a "$LOG_FILE"
echo "[$(date '+%Y-%m-%d %H:%M:%S')] [REPOMAN] Starting sync on branch '$CURRENT_BRANCH'..." | tee -a "$LOG_FILE"

git add -A
if ! git diff --cached --quiet; then
    echo "[REPOMAN 1/3] Committing changes..." | tee -a "$LOG_FILE"
    git commit -m "$COMMIT_MSG" >> "$LOG_FILE" 2>&1
else
    echo "[REPOMAN 1/3] Working tree clean." | tee -a "$LOG_FILE"
fi

for REMOTE in $(git remote); do
    echo "[REPOMAN 2/3] Pushing to '$REMOTE'..." | tee -a "$LOG_FILE"
    git push "$REMOTE" "$CURRENT_BRANCH" >> "$LOG_FILE" 2>&1
done

echo "[REPOMAN 3/3] Running npm run build..." | tee -a "$LOG_FILE"
if npm run build >> "$LOG_FILE" 2>&1; then
    echo "[REPOMAN READY] Build complete and live via Vite Preview!" | tee -a "$LOG_FILE"
else
    echo "[REPOMAN ERROR] npm run build failed." | tee -a "$LOG_FILE"
    exit 1
fi
