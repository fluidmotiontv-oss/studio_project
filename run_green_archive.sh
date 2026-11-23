#!/bin/bash
set -e

BASE_DIR="/media/My_Passport"
DAWN_DIR="$BASE_DIR/dawnrainstar videos"
NAT_DIR="$BASE_DIR/naturallydragon"
CODY_DIR="$BASE_DIR/codysavage"
MIX_DIR="$BASE_DIR/mixes"
LOG_DIR="$BASE_DIR/.scraper_logs"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

mkdir -p "$DAWN_DIR" "$NAT_DIR" "$CODY_DIR" "$MIX_DIR" "$LOG_DIR"

echo "🌅 [1/4] Dawn Rainstar Millazzo — Full Channel"
yt-dlp \
    --format "bestvideo[height<=1080]+bestaudio/best[height<=1080]" \
    --write-thumbnail --write-info-json --write-subs \
    --sub-langs "es,en,auto" --embed-subs \
    --merge-output-format mkv \
    --output "$DAWN_DIR/%(upload_date)s_%(title).100s_[%(id)s].%(ext)s" \
    --sleep-interval 5 --max-sleep-interval 15 \
    --limit-rate 1M --retries 5 --fragment-retries 5 \
    --continue --no-overwrites --progress --console-title \
    "https://www.youtube.com/@dawnrainstarmilazzo/videos" \
    2>&1 | tee "$LOG_DIR/dawn_${TIMESTAMP}.log"

echo "🐉 [2/4] NaturallyDragon — Weed/Dark filter"
yt-dlp \
    --format "bestvideo[height<=1080]+bestaudio/best[height<=1080]" \
    --write-thumbnail --write-info-json \
    --output "$NAT_DIR/%(upload_date)s_%(title).100s_[%(id)s].%(ext)s" \
    --sleep-interval 5 --max-sleep-interval 10 \
    --continue --no-overwrites --progress \
    --match-filter "title ~= (?i)(weed|420|stoner|kush|marijuana|cannabis|ganja|blunt|bong|high|smoke|dragon|psychopathic|awakening|juggalo|hatchet)" \
    "https://www.youtube.com/@NaturallyDragon/videos" \
    2>&1 | tee "$LOG_DIR/naturallydragon_${TIMESTAMP}.log"

echo "🔥 [3/4] Cody Savage — Full Catalog"
yt-dlp \
    --format "bestvideo[height<=1080]+bestaudio/best[height<=1080]" \
    --write-thumbnail --write-info-json \
    --output "$CODY_DIR/%(upload_date)s_%(title).100s_[%(id)s].%(ext)s" \
    --sleep-interval 5 --continue --no-overwrites --progress \
    "https://www.youtube.com/@CodySavage/videos" \
    2>&1 | tee "$LOG_DIR/codysavage_${TIMESTAMP}.log"

echo "🎵 [4/4] Mixes"
mkdir -p "$MIX_DIR/user_favorite" "$MIX_DIR/slowburnkush" "$MIX_DIR/420smokers" "$MIX_DIR/naturallydragon"

yt-dlp --output "$MIX_DIR/user_favorite/%(title).100s_[%(id)s].%(ext)s" --continue --no-overwrites --progress "https://youtu.be/kjCPUDefZ_c" 2>&1 | tee -a "$LOG_DIR/mixes_${TIMESTAMP}.log"
yt-dlp --output "$MIX_DIR/slowburnkush/%(title).100s_[%(id)s].%(ext)s" --continue --no-overwrites --progress "https://www.youtube.com/watch?v=2_1exsoIG-U" 2>&1 | tee -a "$LOG_DIR/mixes_${TIMESTAMP}.log"
yt-dlp --output "$MIX_DIR/420smokers/%(title).100s_[%(id)s].%(ext)s" --continue --no-overwrites --progress "https://www.youtube.com/watch?v=n4WLqddkmr0" 2>&1 | tee -a "$LOG_DIR/mixes_${TIMESTAMP}.log"
yt-dlp --output "$MIX_DIR/naturallydragon/%(title).100s_[%(id)s].%(ext)s" --continue --no-overwrites --progress "https://youtu.be/_0JPZNaNcgI" 2>&1 | tee -a "$LOG_DIR/mixes_${TIMESTAMP}.log"

echo "✅ DONE"
echo "Dawn:     $(du -sh "$DAWN_DIR" 2>/dev/null | cut -f1)"
echo "NatDragon: $(du -sh "$NAT_DIR" 2>/dev/null | cut -f1)"
echo "Cody:     $(du -sh "$CODY_DIR" 2>/dev/null | cut -f1)"
echo "Mixes:    $(du -sh "$MIX_DIR" 2>/dev/null | cut -f1)"
