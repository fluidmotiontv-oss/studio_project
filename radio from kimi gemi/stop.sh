#!/bin/bash
pkill -f "launch.sh" 2>/dev/null
pkill -f "node server-wt.js" 2>/dev/null
pkill -f "mpv" 2>/dev/null
pkill -f "ffplay" 2>/dev/null
echo "[Fluid Motion TV] All radio processes stopped successfully."
