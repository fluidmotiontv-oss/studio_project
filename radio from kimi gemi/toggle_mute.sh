#!/bin/bash
if pgrep -f "node server-wt.js" > /dev/null; then
  curl -s -X POST http://localhost:3000/api/toggle-mute > /dev/null
  echo "[Fluid Motion TV] Audio playback toggled (Mute / Unmute)."
else
  echo "[Fluid Motion TV] Server offline. Starting station..."
  "/home/tim/studio_project/radio from kimi gemi/launch.sh" &
fi
