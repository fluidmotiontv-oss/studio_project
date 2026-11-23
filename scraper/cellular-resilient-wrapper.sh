#!/bin/bash
# /home/tim/studio_project/scraper/cellular-resilient-wrapper.sh
# Dragon Nine — Resilient scraper for cellular WAN
# Auto-pauses on disconnect, resumes on reconnect

set -e
LOG="/media/My_Passport/.scraper_logs/cellular_${TIMESTAMP}.log"
WAN="wlan0"
TARGETS=(
    "dawn_rainstar|https://www.youtube.com/@dawnrainstarmilazzo/videos|/media/My_Passport/dawnrainstar videos"
    "naturallydragon|https://www.youtube.com/@NaturallyDragon/videos|/media/My_Passport/naturallydragon"
    "codysavage|https://www.youtube.com/@CodySavage/videos|/media/My_Passport/codysavage"
)

# Mixes (individual URLs, not channels)
MIXES=(
    "https://youtu.be/kjCPUDefZ_c|/media/My_Passport/mixes/user_favorite"
    "https://www.youtube.com/watch?v=2_1exsoIG-U|/media/My_Passport/mixes/slowburnkush"
    "https://www.youtube.com/watch?v=n4WLqddkmr0|/media/My_Passport/mixes/420smokers"
    "https://youtu.be/_0JPZNaNcgI|/media/My_Passport/mixes/naturallydragon"
)

wait_for_internet() {
    while ! ping -c 1 -W 5 1.1.1.1 >/dev/null 2>&1; do
        echo "[$(date '+%H:%M:%S')] ⏸ No internet. Waiting for Christine's hotspot..." | tee -a "$LOG"
        sleep 60
    done
    echo "[$(date '+%H:%M:%S')] ✅ Internet restored." | tee -a "$LOG"
}

# ── CHANNEL TARGETS ────────────────────────────────────────────
for target in "${TARGETS[@]}"; do
    IFS='|' read -r name url outdir <<< "$target"
    mkdir -p "$outdir"

    echo "[$(date '+%H:%M:%S')] 🎯 Starting: $name" | tee -a "$LOG"

    while true; do
        wait_for_internet

        if yt-dlp \
            --format "bestvideo[height<=1080]+bestaudio/best[height<=1080]" \
            --write-thumbnail --write-info-json \
            --output "$outdir/%(upload_date)s_%(title).100s_[%(id)s].%(ext)s" \
            --sleep-interval 5 --max-sleep-interval 15 \
            --retries 5 --fragment-retries 5 \
            --continue --no-overwrites \
            --progress \
            "$url" 2>&1 | tee -a "$LOG"; then
            echo "[$(date '+%H:%M:%S')] ✅ $name complete." | tee -a "$LOG"
            break
        else
            echo "[$(date '+%H:%M:%S')] ⚠️ $name failed. Will retry when connection returns." | tee -a "$LOG"
            sleep 120
        fi
    done
done

# ── MIX TARGETS ────────────────────────────────────────────────
for mix in "${MIXES[@]}"; do
    IFS='|' read -r url outdir <<< "$mix"
    mkdir -p "$outdir"

    echo "[$(date '+%H:%M:%S')] 🎵 Downloading mix to $outdir" | tee -a "$LOG"

    while true; do
        wait_for_internet

        if yt-dlp \
            --output "$outdir/%(title).100s_[%(id)s].%(ext)s" \
            --continue --no-overwrites \
            --progress \
            "$url" 2>&1 | tee -a "$LOG"; then
            echo "[$(date '+%H:%M:%S')] ✅ Mix complete." | tee -a "$LOG"
            break
        else
            echo "[$(date '+%H:%M:%S')] ⚠️ Mix failed. Retrying..." | tee -a "$LOG"
            sleep 120
        fi
    done
done

echo "[$(date '+%H:%M:%S')] 🌿 ALL TARGETS COMPLETE." | tee -a "$LOG"
