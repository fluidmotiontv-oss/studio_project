#!/usr/bin/env bash
set -e
WORKSPACE_DIR="$HOME/studio_project/Fluidmotiontv-clock"
cd "$WORKSPACE_DIR" || { echo "Failed to enter workspace directory"; exit 1; }

echo "Building synchronized clock package for GitHub Pages..."
npm run build --if-present
mkdir -p ./public/sync
if [ -d "assets/clock-sync" ]; then
    cp -r assets/clock-sync/ ./public/sync/
fi
if [ -d "src/utils" ]; then
    cp -r src/utils/ ./public/sync/
fi
echo "Clock synchronization bundle successfully packaged in ./public/sync/"
