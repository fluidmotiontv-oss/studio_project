#!/usr/bin/env bash
set -e

PROJECT_ROOT="$PWD"
PUBLIC_DIR="$PROJECT_ROOT/public"
MODULES_DIR="$PUBLIC_DIR/modules"
SCRIPTS_DIR="$PROJECT_ROOT/scripts"
LOG_FILE="$PROJECT_ROOT/repoman-audit.log"

echo "=================================================="
echo "⚡ DRAGON 9: MASTER AUTO-BASH PIPELINE"
echo "=================================================="
echo "Working Directory: $PROJECT_ROOT"

# 1. Ensure required directories
mkdir -p "$MODULES_DIR" "$SCRIPTS_DIR" "$PUBLIC_DIR"

# 2. Auto-discover and sync PWA modules from workspace
echo ""
echo "▶ Scanning workspace for PWA modules (manifest.json)..."
SYNCED_COUNT=0

for dir in */; do
    dir_name="${dir%/}"
    # Skip system/build directories
    if [[ "$dir_name" == "public" || "$dir_name" == "scripts" || "$dir_name" == "node_modules" || "$dir_name" == ".git" || "$dir_name" == "tools" || "$dir_name" == "downloads" ]]; then
        continue
    fi
    
    if [ -f "$dir_name/manifest.json" ]; then
        echo "   -> Found module: $dir_name"
        mkdir -p "$MODULES_DIR/$dir_name"
        cp -r "$dir_name/." "$MODULES_DIR/$dir_name/"
        SYNCED_COUNT=$((SYNCED_COUNT + 1))
    fi
done

echo "✓ Synchronized $SYNCED_COUNT PWA modules into $MODULES_DIR"

# 3. Run PWA Scanner & Logger
if [ -f "$SCRIPTS_DIR/pwa-scan.js" ]; then
    echo ""
    echo "▶ Running PWA verification scan..."
    node "$SCRIPTS_DIR/pwa-scan.js"
else
    echo "ℹ pwa-scan.js not found; skipping scanner pass."
fi

# 4. Server Check
echo ""
echo "▶ Checking local server & proxy status..."
if command -v caddy &> /dev/null; then
    sudo systemctl reload caddy 2>/dev/null && echo "✓ Caddy routes reloaded." || echo "ℹ Caddy reload skipped (inactive or permissions required)."
else
    echo "ℹ Caddy not in PATH."
fi

echo ""
echo "=================================================="
echo "🎉 AUTO-BASH PIPELINE COMPLETE & LOGGED!"
echo "Master Hub available at: http://localhost:8000/hub.html"
echo "=================================================="
