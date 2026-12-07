/**
 * Production-ready Universal Python Automation Script & Helper Configurations
 * Multi-Platform Autonomous Extraction Agent (#fluidmotiontv / Tim Dwen)
 * Targets: YouTube, Instagram, TikTok, Facebook, X, and universal web feeds
 * Standard: Future-Proofed WebM Container (AV1 / VP9 + Opus 432 Hz Pythagorean)
 */

export const PYTHON_AGENT_CODE = `#!/usr/bin/env python3
"""
=============================================================================
#fluidmotiontv Universal Media Extraction Agent & Dragon 9 Manifest Engine
Creator: Tim Dwen | Protocol: #fluidmotiontv | Baseline: 432 Hz Harmonic
Supported Platforms: YouTube (Shorts/Videos), Instagram (Reels), TikTok, Facebook, X
Container Standard: Future-Proofed WebM (AV1 / VP9 + Opus 432Hz Pythagorean)
=============================================================================
"""

import os
import sys
import json
import shutil
import math
import random
import asyncio
import hashlib
import argparse
import subprocess
from pathlib import Path
from datetime import datetime, timezone
from typing import Dict, List, Set, Optional, Any, Tuple

# Third-party asynchronous and browser dependencies
try:
    from playwright.async_api import async_playwright, BrowserContext, Page
except ImportError:
    print("[FATAL] Playwright is not installed. Run: pip install playwright && playwright install chromium", file=sys.stderr)
    sys.exit(1)

# =============================================================================
# DEFAULT CONFIGURATION CONSTANTS
# =============================================================================
DEFAULT_TARGET_URL = "https://www.youtube.com/@fluidmotiontv/shorts"
DEFAULT_USER_DATA_DIR = os.path.expanduser("~/.config/google-chrome/Default")
DEFAULT_OUTPUT_DIR = "./reels"
DEFAULT_STYLESHEETS_DIR = "./stylesheets"
DEFAULT_MANIFEST_PATH = "./master_token_compilation.json"
DEFAULT_COOKIES_EXPORT = "./session_cookies.json"
MAX_CONCURRENT_WORKERS = 3
MAX_SCROLL_ATTEMPTS = 5

LOG_PHASES = {
    "LAUNCH": "\\033[94m[LAUNCH]\\033[0m",
    "AUTH": "\\033[92m[AUTH]\\033[0m",
    "PLATFORM": "\\033[95m[PLATFORM]\\033[0m",
    "SCROLL": "\\033[93m[SCROLL]\\033[0m",
    "DOWNLOAD": "\\033[96m[DOWNLOAD]\\033[0m",
    "TRANSCODE": "\\033[36m[TRANSCODE-WEBM]\\033[0m",
    "HASH": "\\033[95m[HASH]\\033[0m",
    "MANIFEST": "\\033[92m[MANIFEST]\\033[0m",
    "STYLESHEET": "\\033[97m[STYLESHEET]\\033[0m",
    "ERROR": "\\033[91m[ERROR]\\033[0m",
    "D9_TIME": "\\033[33m[DRAGON-9]\\033[0m"
}

def log(phase: str, message: str, is_error: bool = False):
    """Outputs structured, timestamped console logs."""
    tag = LOG_PHASES.get(phase, f"[{phase}]")
    now_str = datetime.now().strftime("%H:%M:%S")
    out = sys.stderr if is_error else sys.stdout
    print(f"[{now_str}] {tag} {message}", file=out, flush=True)

# =============================================================================
# PLATFORM DETECTOR & DOM HARVEST SELECTORS
# =============================================================================
def detect_platform(url: str) -> str:
    """Classifies platform architecture from incoming URL."""
    u = url.lower()
    if "youtube.com" in u or "youtu.be" in u:
        return "youtube"
    elif "instagram.com" in u:
        return "instagram"
    elif "tiktok.com" in u:
        return "tiktok"
    elif "facebook.com" in u or "fb.watch" in u:
        return "facebook"
    elif "twitter.com" in u or "x.com" in u:
        return "x"
    return "universal"

PLATFORM_SELECTORS = {
    "youtube": ['a[href*="/shorts/"]', 'a#video-title-link', 'ytd-thumbnail a'],
    "instagram": ['a[href*="/reel/"]', 'a[href*="/p/"]'],
    "tiktok": ['a[href*="/video/"]', 'div[data-e2e="user-post-item"] a'],
    "facebook": ['a[href*="/reel/"]', 'a[href*="/videos/"]'],
    "x": ['a[href*="/status/"]'],
    "universal": ['a[href*="video"]', 'a[href*="watch"]']
}

# =============================================================================
# DRAGON 9 TEMPORAL & HARMONIC ENGINE
# =============================================================================
def calculate_dragon9_temporal_vector() -> Dict[str, Any]:
    """
    Evaluates current time within the Dragon 9 architecture:
    - 1,440-minute diurnal cycle = 26.667 hours (54 minutes per hour)
    - 18-minute Apex Intermission cadence
    - 432 Hz Pythagorean harmonic anchor
    """
    now = datetime.now()
    total_solar_minutes = (now.hour * 60) + now.minute + (now.second / 60.0)
    
    d9_hour_float = total_solar_minutes / 54.0
    d9_hour_index = min(int(math.floor(d9_hour_float)) + 1, 27)
    minute_in_hour = int(total_solar_minutes % 54)
    second_in_minute = now.second

    if 18 <= minute_in_hour < 36:
        apex_phase = "Apex Intermission (18m)"
        is_apex = True
    elif minute_in_hour >= 36:
        apex_phase = "Grounding"
        is_apex = False
    else:
        apex_phase = "Ascendance"
        is_apex = False

    day_of_year = now.timetuple().tm_yday
    if day_of_year > 364:
        month_label = "Solstice - Sovereign Year Day"
        day_of_month = 29
    else:
        month_index = ((day_of_year - 1) // 28) + 1
        day_of_month = ((day_of_year - 1) % 28) + 1
        month_label = f"Month {month_index} of 13"

    return {
        "solar_minutes_elapsed": int(total_solar_minutes),
        "d9_hour_index": d9_hour_index,
        "d9_hour_float": round(d9_hour_float, 3),
        "minute_in_hour": minute_in_hour,
        "second_in_minute": second_in_minute,
        "apex_phase": apex_phase,
        "is_apex": is_apex,
        "month_label": month_label,
        "day_of_month": day_of_month,
        "harmonic_base_hz": 432.0
    }

# =============================================================================
# MANIFEST COMPILATION & ATOMIC DISK PERSISTENCE
# =============================================================================
class ManifestManager:
    """Manages master_token_compilation.json with async lock & atomic writes."""
    
    def __init__(self, manifest_path: str):
        self.path = Path(manifest_path)
        self.lock = asyncio.Lock()
        self._data: Dict[str, Any] = {
            "protocol": "#fluidmotiontv",
            "creator": "Tim Dwen",
            "version": "2.0.0-universal-webm",
            "future_proof_standard": "WebM (AV1/VP9 + Opus 432Hz)",
            "updated_at": datetime.now(timezone.utc).isoformat(),
            "total_assets": 0,
            "active_tokens": 0,
            "failed_extractions": 0,
            "total_bytes": 0,
            "harmonic_base_hz": 432.0,
            "tokens": {}
        }
        self._load()

    def _load(self):
        if self.path.exists():
            try:
                with open(self.path, "r", encoding="utf-8") as f:
                    loaded = json.load(f)
                    if isinstance(loaded, dict) and "tokens" in loaded:
                        self._data = loaded
                        log("MANIFEST", f"Loaded manifest with {len(self._data['tokens'])} registered tokens.")
            except Exception as e:
                log("ERROR", f"Could not parse existing manifest: {e}. Starting fresh.", is_error=True)

    async def update_token(self, asset_id: str, token_entry: Dict[str, Any]):
        async with self.lock:
            self._data["tokens"][asset_id] = token_entry
            
            active = sum(1 for t in self._data["tokens"].values() if t.get("status") in ("cataloged", "webm_archived"))
            failed = sum(1 for t in self._data["tokens"].values() if t.get("status") == "error")
            total_b = sum(t.get("file_size_bytes", 0) for t in self._data["tokens"].values())
            
            self._data["updated_at"] = datetime.now(timezone.utc).isoformat()
            self._data["total_assets"] = len(self._data["tokens"])
            self._data["active_tokens"] = active
            self._data["failed_extractions"] = failed
            self._data["total_bytes"] = total_b
            
            temp_path = self.path.with_suffix(".tmp")
            try:
                with open(temp_path, "w", encoding="utf-8") as f:
                    json.dump(self._data, f, indent=2, ensure_ascii=False)
                os.replace(temp_path, self.path)
                log("MANIFEST", f"Committed token D9:{asset_id[:16]} ({token_entry.get('platform', 'universal').upper()} | WEBM)")
            except Exception as e:
                log("ERROR", f"Failed atomic write to manifest: {e}", is_error=True)

    def is_already_cataloged(self, permalink: str) -> bool:
        for token in self._data["tokens"].values():
            if token.get("permalink") == permalink and token.get("status") in ("cataloged", "webm_archived"):
                return True
        return False

# =============================================================================
# WEBM TRANSCODING & 432 HZ PYTHAGOREAN HARMONIC FORGE
# =============================================================================
def check_ffmpeg_codec_support() -> Tuple[bool, str]:
    """Detects if libsvtav1 or libvpx-vp9 is available in local FFmpeg build."""
    if not shutil.which("ffmpeg"):
        return False, "none"
    try:
        res = subprocess.run(["ffmpeg", "-codecs"], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        if "libsvtav1" in res.stdout:
            return True, "libsvtav1"
        elif "libvpx-vp9" in res.stdout:
            return True, "libvpx-vp9"
        return True, "libvpx"
    except Exception:
        return True, "libvpx-vp9"

async def transcode_to_futureproof_webm(
    input_path: str,
    output_path: str,
    codec_preference: str = "av1",
    resample_432hz: bool = True
) -> str:
    """
    Converts incoming media into sovereign WebM container:
    - Video: AV1 (libsvtav1) or VP9 (libvpx-vp9) with 10-bit color
    - Audio: Opus resampled to 432 Hz Pythagorean frequency anchor
    - Guarantee: Perpetual playback without proprietary H.264/H.265 patent barriers
    """
    ffmpeg_available, detected_codec = check_ffmpeg_codec_support()
    if not ffmpeg_available:
        log("TRANSCODE", "FFmpeg not detected; preserving direct container.", is_error=True)
        return input_path

    # Determine optimal video encoder
    if codec_preference.lower() == "av1" and detected_codec == "libsvtav1":
        v_args = ["-c:v", "libsvtav1", "-preset", "6", "-crf", "28", "-pix_fmt", "yuv420p10le"]
        log("TRANSCODE", "Encoding with royalty-free AV1 (libsvtav1, 10-bit)")
    else:
        v_args = ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "30", "-deadline", "good", "-cpu-used", "2", "-row-mt", "1"]
        log("TRANSCODE", "Encoding with open-standard VP9 (libvpx-vp9)")

    # 432 Hz Pythagorean acoustic resampler
    # Standard A4 = 440 Hz. Pythagorean A4 = 432 Hz (ratio = 432/440 = 0.981818)
    if resample_432hz:
        a_args = ["-c:a", "libopus", "-b:a", "128k", "-af", "asetrate=48000*432/440,aresample=48000"]
    else:
        a_args = ["-c:a", "libopus", "-b:a", "128k", "-ar", "48000"]

    cmd = [
        "ffmpeg", "-y",
        "-i", input_path,
        *v_args,
        *a_args,
        output_path
    ]

    log("TRANSCODE", f"Transcoding to future-proof WebM: {os.path.basename(output_path)}")
    proc = await asyncio.create_subprocess_exec(
        *cmd,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE
    )
    _, stderr = await proc.communicate()

    if proc.returncode != 0:
        err_msg = stderr.decode()[-300:].strip()
        log("ERROR", f"FFmpeg WebM transcode failed: {err_msg}", is_error=True)
        return input_path  # Return original if transcode fails

    return output_path

# =============================================================================
# ASSET HASHING & DOWNLOAD PIPELINE
# =============================================================================
def compute_sha256(filepath: str) -> str:
    """Computes SHA-256 hash using 64KB chunks."""
    hasher = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            hasher.update(chunk)
    return hasher.hexdigest()

async def download_media_asset(url: str, output_dir: str, cookies_file: Optional[str] = None) -> str:
    """Universal stream downloader leveraging yt-dlp across YouTube, IG, TikTok, FB, X."""
    output_template = os.path.join(output_dir, "%(extractor)s_%(id)s.%(ext)s")
    
    cmd = [
        "yt-dlp",
        "--no-check-certificates",
        "--format", "bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=webm]/best",
        "--output", output_template,
        "--no-playlist",
        "--quiet",
        "--no-warnings"
    ]
    
    if cookies_file and os.path.exists(cookies_file):
        cmd.extend(["--cookies", cookies_file])
    
    cmd.append(url)
    
    log("DOWNLOAD", f"Extracting stream via yt-dlp bridge: {url}")
    proc = await asyncio.create_subprocess_exec(*cmd, stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.PIPE)
    _, stderr = await proc.communicate()
    
    if proc.returncode != 0:
        raise RuntimeError(f"Download bridge failed: {stderr.decode().strip() or 'Unknown error'}")

    # Locate newly fetched file
    all_files = sorted(Path(output_dir).glob("*"), key=os.path.getmtime, reverse=True)
    for f in all_files:
        if f.suffix.lower() in (".mp4", ".webm", ".mkv"):
            return str(f)
    raise FileNotFoundError(f"Downloaded media could not be located in {output_dir}")

# =============================================================================
# TREATMENT SHEET GENERATOR (FUTURE-PROOF WEBM)
# =============================================================================
def generate_treatment_sheet(
    asset_id: str,
    source_sha256: str,
    permalink: str,
    title: str,
    platform: str,
    file_path: str,
    file_size_bytes: int,
    duration_sec: float,
    d9_vector: Dict[str, Any],
    stylesheets_dir: str,
    codec_name: str = "AV1 / Opus 432Hz"
) -> str:
    token_str = f"D9:{asset_id}"
    short_token = f"D9:{asset_id[:16]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    mb_size = round(file_size_bytes / (1024 * 1024), 2)
    clean_title = title.replace('"', '\\"').strip() or f"{platform.capitalize()} Asset {asset_id[:8]}"

    content = f"""---
protocol: "#fluidmotiontv"
creator: "Tim Dwen"
token: "{token_str}"
short_token: "{short_token}"
asset_id: "{asset_id}"
source_original_sha256: "{source_sha256}"
permalink: "{permalink}"
source_platform: "{platform}"
title: "{clean_title}"
media_format: "webm"
mime_type: "video/webm; codecs=av01.0.08M.10,opus"
video_codec: "{codec_name}"
audio_codec: "Opus (432 Hz Pythagorean Resampled)"
file_path: "{file_path}"
file_size_mb: {mb_size}
file_size_bytes: {file_size_bytes}
duration_seconds: {duration_sec}
extracted_at: "{now_iso}"
dragon9_temporal_hour: "Hour {d9_vector['d9_hour_index']} of 26.667 ({d9_vector['minute_in_hour']}/54m)"
apex_intermission_phase: "{d9_vector['apex_phase']}"
sovereign_calendar: "{d9_vector['month_label']}, Day {d9_vector['day_of_month']}"
harmonic_base_tuning: "{d9_vector['harmonic_base_hz']} Hz Pythagorean"
future_proof_standard: "Open WebM / Royalty-Free AV1 + Sovereign Opus Audio"
cryptographic_proof: "SHA256:{asset_id}"
storage_node: "Sovereign Local Disk"
---

# #fluidmotiontv Media Treatment Sheet: {clean_title}

## 1. Cryptographic Lineage & Future-Proofed Container
- **Master Sovereign Token:** \`{token_str}\`
- **Primary WebM Digest:** \`{asset_id}\`
- **Original Ingestion Hash:** \`{source_sha256}\`
- **Source Origin:** **{platform.upper()}** ([{permalink}]({permalink}))
- **Container Standard:** **WebM Open Format** ({codec_name} + Opus)
- **Patent Status:** Sovereign Open Standard (zero licensing fees, zero deprecation risk)
- **Physical Footprint:** {mb_size} MB ({file_size_bytes} bytes)
- **Playback Duration:** {duration_sec}s

## 2. Dragon 9 Harmonic Alignment
- **Solar Allocation:** 1,440 solar minutes restructured into 54-minute harmonic hours.
- **Temporal Hour:** Hour {d9_vector['d9_hour_index']} / 26.667.
- **Apex Cadence:** {d9_vector['apex_phase']} (18-minute equilibrium window).
- **Acoustic Fundamental:** 432 Hz Pythagorean harmonic base (audio resampled to 432 Hz alignment).

## 3. Sovereign Motion Notes
Converted to open-standard WebM format to ensure perpetual access without proprietary H.264/H.265 patent gates or platform obsolescence.
"""
    sheet_path = Path(stylesheets_dir) / f"{asset_id}.md"
    sheet_path.parent.mkdir(parents=True, exist_ok=True)
    with open(sheet_path, "w", encoding="utf-8") as f:
        f.write(content)
    
    log("STYLESHEET", f"Generated treatment sheet: {sheet_path.name}")
    return str(sheet_path)

# =============================================================================
# HUMAN JITTER SCROLLER
# =============================================================================
async def human_scroll(page: Page, min_delay: float = 1.8, max_delay: float = 3.6):
    scroll_amount = random.randint(600, 1100)
    steps = random.randint(4, 7)
    step_delta = scroll_amount / steps
    for _ in range(steps):
        await page.mouse.wheel(0, step_delta)
        await asyncio.sleep(random.uniform(0.04, 0.10))
    await asyncio.sleep(random.uniform(min_delay, max_delay))

# =============================================================================
# MAIN UNIVERSAL EXTRACTION ENGINE
# =============================================================================
async def run_universal_extraction(config: Dict[str, Any]):
    target_url = config.get("target_url", DEFAULT_TARGET_URL)
    user_data_dir = config.get("user_data_dir", DEFAULT_USER_DATA_DIR)
    output_dir = config.get("output_dir", DEFAULT_OUTPUT_DIR)
    stylesheets_dir = config.get("stylesheets_dir", DEFAULT_STYLESHEETS_DIR)
    manifest_path = config.get("manifest_path", DEFAULT_MANIFEST_PATH)
    headless = config.get("headless", False)
    convert_webm = config.get("convert_webm", True)
    video_codec = config.get("video_codec", "av1")
    resample_432hz = config.get("resample_432hz", True)

    os.makedirs(output_dir, exist_ok=True)
    os.makedirs(stylesheets_dir, exist_ok=True)

    platform = detect_platform(target_url)
    log("PLATFORM", f"Detected Architecture: {platform.upper()} (Target: {target_url})")

    manifest = ManifestManager(manifest_path)
    semaphore = asyncio.Semaphore(config.get("max_concurrent", MAX_CONCURRENT_WORKERS))
    d9_start = calculate_dragon9_temporal_vector()
    log("D9_TIME", f"Hour {d9_start['d9_hour_index']}/26.667 | Phase: {d9_start['apex_phase']} | 432 Hz Anchor")

    # If single video permalink, skip browser crawl and download directly
    is_feed = any(k in target_url for k in ["/shorts", "/reels", "/videos", "/@", "/channel/", "/user/"])
    discovered_permalinks: Set[str] = set()

    if not is_feed:
        discovered_permalinks.add(target_url)
    else:
        log("LAUNCH", f"Launching stealth persistent context: {user_data_dir}")
        async with async_playwright() as p:
            context = await p.chromium.launch_persistent_context(
                user_data_dir=user_data_dir,
                headless=headless,
                viewport={"width": 1920, "height": 1080},
                user_agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
                args=["--disable-blink-features=AutomationControlled", "--no-sandbox"]
            )
            page = await context.new_page()
            await page.add_init_script("Object.defineProperty(navigator, 'webdriver', {get: () => undefined});")

            log("AUTH", f"Navigating to {platform.upper()} feed: {target_url}")
            try:
                await page.goto(target_url, wait_until="domcontentloaded", timeout=60000)
                await asyncio.sleep(random.uniform(3.0, 5.0))
            except Exception as e:
                log("ERROR", f"Navigation failed: {e}", is_error=True)
                await context.close()
                return

            # Harvest DOM permalinks with human scroll
            selectors = PLATFORM_SELECTORS.get(platform, PLATFORM_SELECTORS["universal"])
            stagnant_count = 0
            last_count = 0

            while stagnant_count < MAX_SCROLL_ATTEMPTS:
                for sel in selectors:
                    elements = await page.query_selector_all(sel)
                    for el in elements:
                        href = await el.get_attribute("href")
                        if not href:
                            continue
                        clean_href = href.split("?")[0]
                        if not clean_href.startswith("http"):
                            if platform == "youtube":
                                clean_href = f"https://www.youtube.com{clean_href}"
                            elif platform == "instagram":
                                clean_href = f"https://www.instagram.com{clean_href}"
                            elif platform == "tiktok":
                                clean_href = f"https://www.tiktok.com{clean_href}"
                            elif platform == "facebook":
                                clean_href = f"https://www.facebook.com{clean_href}"
                        discovered_permalinks.add(clean_href)

                current_count = len(discovered_permalinks)
                log("SCROLL", f"Accumulated {current_count} {platform.upper()} items. Scrolling...")
                if current_count == last_count:
                    stagnant_count += 1
                else:
                    stagnant_count = 0
                    last_count = current_count
                await human_scroll(page)

            await context.close()

    log("SCROLL", f"Feed harvest completed: {len(discovered_permalinks)} items to process.")

    # -------------------------------------------------------------------------
    # WORKER PIPELINE: DOWNLOAD -> TRANSCODE WEBM -> HASH -> CATALOG
    # -------------------------------------------------------------------------
    async def process_item(url: str):
        async with semaphore:
            if manifest.is_already_cataloged(url):
                log("MANIFEST", f"Skipping already cataloged: {url}")
                return

            raw_id = url.strip("/").split("/")[-1]
            temp_token_id = f"PENDING_{raw_id}"
            
            await manifest.update_token(temp_token_id, {
                "asset_id": temp_token_id,
                "token_id": f"D9:{temp_token_id}",
                "permalink": url,
                "platform": platform,
                "status": "downloading",
                "extracted_at": datetime.now(timezone.utc).isoformat()
            })

            try:
                # 1. Download stream
                raw_path = await download_media_asset(url, output_dir)
                source_sha256 = compute_sha256(raw_path)
                log("DOWNLOAD", f"Source stream downloaded: {os.path.basename(raw_path)}")

                # 2. Transcode to Sovereign WebM (AV1 / VP9 + Opus 432 Hz)
                if convert_webm:
                    webm_target_path = os.path.join(output_dir, f"temp_{source_sha256[:16]}.webm")
                    final_media_path = await transcode_to_futureproof_webm(
                        input_path=raw_path,
                        output_path=webm_target_path,
                        codec_preference=video_codec,
                        resample_432hz=resample_432hz
                    )
                    # Clean up source mp4 if transcode succeeded
                    if os.path.exists(final_media_path) and final_media_path != raw_path:
                        try:
                            os.remove(raw_path)
                        except OSError:
                            pass
                else:
                    final_media_path = raw_path

                # 3. Compute Final Cryptographic SHA-256
                final_hash = compute_sha256(final_media_path)
                file_size = os.path.getsize(final_media_path)
                ext = Path(final_media_path).suffix or ".webm"
                permanent_path = os.path.join(output_dir, f"{final_hash}{ext}")

                if os.path.abspath(final_media_path) != os.path.abspath(permanent_path):
                    if os.path.exists(permanent_path):
                        os.remove(permanent_path)
                    os.rename(final_media_path, permanent_path)

                d9_vector = calculate_dragon9_temporal_vector()

                # 4. Generate Treatment Sheet
                sheet_path = generate_treatment_sheet(
                    asset_id=final_hash,
                    source_sha256=source_sha256,
                    permalink=url,
                    title=f"{platform.capitalize()} Reel {raw_id}",
                    platform=platform,
                    file_path=permanent_path,
                    file_size_bytes=file_size,
                    duration_sec=30.0,
                    d9_vector=d9_vector,
                    stylesheets_dir=stylesheets_dir,
                    codec_name=f"{video_codec.upper()} / Opus 432Hz"
                )

                # 5. Commit to Master Token Manifest
                record = {
                    "asset_id": final_hash,
                    "token_id": f"D9:{final_hash}",
                    "source_sha256": source_sha256,
                    "permalink": url,
                    "video_id": raw_id,
                    "platform": platform,
                    "format": "webm" if convert_webm else "mp4",
                    "codec_video": video_codec,
                    "codec_audio": "opus",
                    "title": f"{platform.capitalize()} Media {raw_id} - Tim Dwen",
                    "status": "webm_archived",
                    "file_path": permanent_path,
                    "file_size_bytes": file_size,
                    "duration_seconds": 30.0,
                    "treatment_sheet": sheet_path,
                    "extracted_at": datetime.now(timezone.utc).isoformat(),
                    "d9_cycle": {
                        "hour_index": d9_vector["d9_hour_index"],
                        "hour_display": f"Hour {d9_vector['d9_hour_index']} / 26.667",
                        "minute_in_hour": d9_vector["minute_in_hour"],
                        "apex_phase": d9_vector["apex_phase"],
                        "harmonic_hz": d9_vector["harmonic_base_hz"],
                        "calendar_month": d9_vector["month_label"]
                    }
                }

                if temp_token_id in manifest._data["tokens"]:
                    del manifest._data["tokens"][temp_token_id]
                await manifest.update_token(final_hash, record)
                log("MANIFEST", f"Asset successfully cataloged as WebM: D9:{final_hash[:16]}")

            except Exception as err:
                log("ERROR", f"Failure processing {url}: {err}", is_error=True)
                await manifest.update_token(temp_token_id, {
                    "asset_id": temp_token_id,
                    "token_id": f"D9:ERROR_{raw_id}",
                    "permalink": url,
                    "platform": platform,
                    "status": "error",
                    "error_message": str(err),
                    "extracted_at": datetime.now(timezone.utc).isoformat()
                })

    tasks = [process_item(u) for u in discovered_permalinks]
    await asyncio.gather(*tasks, return_exceptions=True)
    log("MANIFEST", "Multi-platform extraction & WebM archival run complete.")

def main():
    parser = argparse.ArgumentParser(description="#fluidmotiontv Universal Media Extraction Agent")
    parser.add_argument("--url", default=DEFAULT_TARGET_URL, help="Target URL (YouTube, Instagram, TikTok, Facebook, X)")
    parser.add_argument("--user-data-dir", default=DEFAULT_USER_DATA_DIR, help="Path to Chrome profile directory")
    parser.add_argument("--output", default=DEFAULT_OUTPUT_DIR, help="Destination directory for media")
    parser.add_argument("--stylesheets", default=DEFAULT_STYLESHEETS_DIR, help="Directory for .md treatment sheets")
    parser.add_argument("--manifest", default=DEFAULT_MANIFEST_PATH, help="Path to master_token_compilation.json")
    parser.add_argument("--concurrency", type=int, default=MAX_CONCURRENT_WORKERS, help="Concurrent workers")
    parser.add_argument("--codec", default="av1", choices=["av1", "vp9"], help="Video codec for WebM (av1 or vp9)")
    parser.add_argument("--no-webm", action="store_true", help="Disable WebM transcode and keep original MP4")
    parser.add_argument("--no-432hz", action="store_true", help="Disable 432 Hz Pythagorean audio resampling")
    parser.add_argument("--headless", action="store_true", help="Run browser in headless mode")

    args = parser.parse_args()

    config = {
        "target_url": args.url,
        "user_data_dir": args.user_data_dir,
        "output_dir": args.output,
        "stylesheets_dir": args.stylesheets,
        "manifest_path": args.manifest,
        "max_concurrent": args.concurrency,
        "video_codec": args.codec,
        "convert_webm": not args.no_webm,
        "resample_432hz": not args.no_432hz,
        "headless": args.headless
    }

    try:
        asyncio.run(run_universal_extraction(config))
    except KeyboardInterrupt:
        log("MANIFEST", "Pipeline safely paused. Manifest remains atomic and intact.")

if __name__ == "__main__":
    main()
`;

export const REQUIREMENTS_TXT = `# #fluidmotiontv Universal Multi-Platform Agent Dependencies
playwright>=1.47.0
yt-dlp>=2024.08.06
aiofiles>=24.1.0
aiohttp>=3.10.0
`;

export const RUN_SCRIPT_SH = `#!/usr/bin/env bash
# =============================================================================
# #fluidmotiontv Universal Multi-Platform Sovereign Node Launcher
# Works on antiX Linux, Termux, Debian/Ubuntu, Arch, macOS
# =============================================================================
set -e

echo "=== #fluidmotiontv Universal Media Agent & WebM Forge ==="
echo "Platforms: YouTube • Instagram • TikTok • Facebook • X"
echo "Format: WebM (AV1/VP9 + Opus 432Hz) | Temporal Base: Dragon 9"

# 1. Check Python
if ! command -v python3 &> /dev/null; then
    echo "[!] Error: python3 is required."
    exit 1
fi

# 2. Check or suggest FFmpeg for WebM transcoding
if ! command -v ffmpeg &> /dev/null; then
    echo "[!] Warning: ffmpeg is recommended for WebM AV1/VP9 transcoding."
    echo "    Install via: sudo apt install ffmpeg (or pkg install ffmpeg in Termux)"
fi

# 3. Setup venv
if [ ! -d "venv" ]; then
    echo "[+] Initializing sovereign virtual environment..."
    python3 -m venv venv
fi

source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
playwright install chromium

# 4. Execute universal agent
python3 fluidmotion_agent.py "$@"
`;

export const INITIAL_MOCK_TOKENS = [
  {
    asset_id: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    token_id: "D9:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
    source_sha256: "3a19b88274f81029384729108347192837492817263548192837465910293847",
    permalink: "https://www.youtube.com/shorts/dQw4w9WgXcQ",
    video_id: "dQw4w9WgXcQ",
    platform: "youtube" as const,
    title: "Vortex Mechanics in Natural Waveforms - Tim Dwen",
    status: "webm_archived" as const,
    lifecycle_stage: "cold_storage_ready" as const,
    cold_storage: {
      is_ready: true,
      vault_location: "./reels/7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069.webm",
      verified_at: "2026-11-04T06:12:00Z",
      redundancy_tier: "antiX Local Storage" as const,
      checksum_verified: true,
    },
    hash_verification: {
      status: "verified_match" as const,
      verified_at: "2026-11-12T15:58:00Z",
      expected_hash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
      computed_hash: "7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069",
      disk_path: "./reels/7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069.webm",
      duration_ms: 18,
      read_throughput_mbs: 284.5,
      source: "disk_audit" as const,
    },
    format: "webm" as const,
    codec_video: "av1" as const,
    codec_audio: "opus" as const,
    compression_ratio: 42.8,
    file_path: "./reels/7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069.webm",
    file_size_bytes: 22100000,
    duration_seconds: 42.4,
    extracted_at: "2026-11-04T06:12:00Z",
    d9_cycle: {
      hour_index: 14,
      hour_display: "Hour 14 / 26.667",
      minute_in_hour: 22,
      apex_phase: "Apex Intermission (18m)" as const,
      harmonic_hz: 432,
      calendar_month: "Month 11 - Tide (Waveform)"
    }
  },
  {
    asset_id: "9c4e201b1998f8047915ae9e248386347f0e9f0e11894d843ff42d8f99e32a67",
    token_id: "D9:9c4e201b1998f8047915ae9e248386347f0e9f0e11894d843ff42d8f99e32a67",
    source_sha256: "8e9201b1998f8047915ae9e248386347f0e9f0e11894d843ff42d8f99e32a11",
    permalink: "https://www.instagram.com/reel/C8xyz123456",
    video_id: "C8xyz123456",
    platform: "instagram" as const,
    title: "Sovereign Movement Principles: Decentralized Energy",
    status: "hashed" as const,
    lifecycle_stage: "hashing" as const,
    format: "webm" as const,
    codec_video: "av1" as const,
    codec_audio: "opus" as const,
    compression_ratio: 46.1,
    file_path: "./reels/temp_9c4e201b1998f804.webm",
    file_size_bytes: 26400000,
    duration_seconds: 58.1,
    extracted_at: "2026-11-04T06:28:15Z",
    d9_cycle: {
      hour_index: 14,
      hour_display: "Hour 14 / 26.667",
      minute_in_hour: 38,
      apex_phase: "Harmonic Rest" as const,
      harmonic_hz: 432,
      calendar_month: "Month 11 - Tide (Waveform)"
    }
  },
  {
    asset_id: "PENDING_7192849102938471928",
    token_id: "D9:PENDING_719284910293",
    source_sha256: "",
    permalink: "https://www.tiktok.com/@fluidmotiontv/video/7192849102938471928",
    video_id: "7192849102938471928",
    platform: "tiktok" as const,
    title: "Pythagorean 432Hz Resonance Test on Water Vessels",
    status: "pending" as const,
    lifecycle_stage: "pending_download" as const,
    format: "webm" as const,
    codec_video: "vp9" as const,
    codec_audio: "opus" as const,
    compression_ratio: 0,
    file_path: "",
    file_size_bytes: 0,
    duration_seconds: 31.0,
    extracted_at: "2026-11-04T06:44:30Z",
    d9_cycle: {
      hour_index: 15,
      hour_display: "Hour 15 / 26.667",
      minute_in_hour: 4,
      apex_phase: "Active Cycle" as const,
      harmonic_hz: 432,
      calendar_month: "Month 11 - Tide (Waveform)"
    }
  },
  {
    asset_id: "e5018f2d59302e1b10a2731890cf501b87192837492817263548192837465910",
    token_id: "D9:e5018f2d59302e1b10a2731890cf501b87192837492817263548192837465910",
    source_sha256: "1f018f2d59302e1b10a2731890cf501b87192837492817263548192837465000",
    permalink: "https://www.facebook.com/reel/716253940182736",
    video_id: "716253940182736",
    platform: "facebook" as const,
    title: "Dragon 9 Hour Flow: Replacing Rigid 60-Minute Schedulers",
    status: "webm_archived" as const,
    lifecycle_stage: "cold_storage_ready" as const,
    cold_storage: {
      is_ready: true,
      vault_location: "./reels/e5018f2d59302e1b10a2731890cf501b87192837492817263548192837465910.webm",
      verified_at: "2026-11-04T06:58:10Z",
      redundancy_tier: "Cold Vault Air-Gap" as const,
      checksum_verified: true,
    },
    hash_verification: {
      status: "verified_match" as const,
      verified_at: "2026-11-12T15:59:10Z",
      expected_hash: "e5018f2d59302e1b10a2731890cf501b87192837492817263548192837465910",
      computed_hash: "e5018f2d59302e1b10a2731890cf501b87192837492817263548192837465910",
      disk_path: "./reels/e5018f2d59302e1b10a2731890cf501b87192837492817263548192837465910.webm",
      duration_ms: 24,
      read_throughput_mbs: 310.2,
      source: "disk_audit" as const,
    },
    format: "webm" as const,
    codec_video: "av1" as const,
    codec_audio: "opus" as const,
    compression_ratio: 44.2,
    file_path: "./reels/e5018f2d59302e1b10a2731890cf501b87192837492817263548192837465910.webm",
    file_size_bytes: 29100000,
    duration_seconds: 64.2,
    extracted_at: "2026-11-04T06:58:10Z",
    d9_cycle: {
      hour_index: 15,
      hour_display: "Hour 15 / 26.667",
      minute_in_hour: 18,
      apex_phase: "Apex Intermission (18m)" as const,
      harmonic_hz: 432,
      calendar_month: "Month 11 - Tide (Waveform)"
    }
  },
  {
    asset_id: "4f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9123",
    token_id: "D9:4f83b1657ff1fc53",
    source_sha256: "98234b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d456",
    permalink: "https://x.com/fluidmotiontv/status/1849201928374659201",
    video_id: "1849201928374659201",
    platform: "x" as const,
    title: "Toroidal Fluid Mechanics in Kinetic Space - Tim Dwen",
    status: "transcoding" as const,
    lifecycle_stage: "transcoding" as const,
    format: "webm" as const,
    codec_video: "av1" as const,
    codec_audio: "opus" as const,
    compression_ratio: 41.5,
    file_path: "./reels/temp_toroid_transcode.webm",
    file_size_bytes: 31400000,
    duration_seconds: 48.0,
    extracted_at: "2026-11-04T07:15:00Z",
    d9_cycle: {
      hour_index: 15,
      hour_display: "Hour 15 / 26.667",
      minute_in_hour: 28,
      apex_phase: "Apex Intermission (18m)" as const,
      harmonic_hz: 432,
      calendar_month: "Month 11 - Tide (Waveform)"
    }
  }
];
