#!/usr/bin/env python3
"""
Dragon 9 Gemini-Generated Library Processor & .site Ingestion Pipeline
- Discovers all valid (>1KB) Gemini_Generated_Image_* assets
- Deduplicates by SHA-256, strips EXIF/metadata
- Processes to web-optimized WebP full plates (max 1600px) + thumbnails (480px)
- Extracts dominant accent color per plate & writes IP-safe gallery/manifest.json
- Outputs cleanly to both ~/fluidmotiontv-site/gallery and ~/studio_project/gallery
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
from datetime import datetime, timezone
from pathlib import Path
from PIL import Image, ImageOps

HOME = Path.home()
SOURCE_DIRS = [
    HOME / "dragon9_workspace" / "webgls_new_for_website",
    HOME / "Downloads",
]
OUT_DIRS = [
    HOME / "fluidmotiontv-site" / "gallery",
    HOME / "studio_project" / "gallery",
]

PLATE_TITLES = [
    "Aetheria Horizon Plate I",
    "Tasman Resonance Plate II",
    "Harmonic Tide Plate III",
    "Solstice Drift Plate IV",
    "Dragon 9 Lattice Plate V",
    "Coastal Prism Plate VI",
    "Tauranganui Glow Plate VII",
    "Pythagorean Wave Plate VIII",
    "Celestial Reef Plate IX",
    "Sovereign Pulse Plate X",
    "Liquid Meridian Plate XI",
    "West Coast Aurora Plate XII",
    "Apex Sanctuary Plate XIII",
    "FlowTouch Prism Plate XIV",
    "Kombucha Horizon Plate XV",
    "Pacific Ether Plate XVI",
]


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def extract_accent_hex(img: Image.Image) -> str:
    small = img.convert("RGB").resize((24, 24))
    pixels = list(small.getdata())
    best = (56, 189, 248)
    best_score = -1
    for r, g, b in pixels:
        mx, mn = max(r, g, b), min(r, g, b)
        sat = mx - mn
        lum = (r + g + b) / 3.0
        if 45 < lum < 225 and sat > best_score:
            best_score = sat
            best = (r, g, b)
    return f"#{best[0]:02x}{best[1]:02x}{best[2]:02x}"


def discover_sources() -> list[Path]:
    found: list[Path] = []
    for d in SOURCE_DIRS:
        if not d.exists():
            continue
        for p in sorted(d.iterdir()):
            if not p.is_file():
                continue
            low = p.name.lower()
            if "gemini_generated" not in low and "gemini generated" not in low:
                continue
            if p.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"}:
                continue
            if p.stat().st_size < 1024:
                continue
            found.append(p)
    return found


def process_all() -> dict:
    sources = discover_sources()
    primary_out = OUT_DIRS[0]
    plates_dir = primary_out / "plates"
    thumbs_dir = primary_out / "thumbs"
    if primary_out.exists():
        shutil.rmtree(primary_out)
    plates_dir.mkdir(parents=True, exist_ok=True)
    thumbs_dir.mkdir(parents=True, exist_ok=True)

    seen_hashes: set[str] = set()
    items = []
    raw_bytes_total = 0
    opt_bytes_total = 0

    for src in sources:
        digest = sha256_file(src)
        if digest in seen_hashes:
            continue
        seen_hashes.add(digest)

        try:
            with Image.open(src) as im:
                im = ImageOps.exif_transpose(im)
                rgb = im.convert("RGB")
                orig_w, orig_h = rgb.size
                raw_size = src.stat().st_size
                raw_bytes_total += raw_size

                idx = len(items) + 1
                slug = f"fmtv-plate-{idx:02d}"
                title = PLATE_TITLES[idx - 1] if idx <= len(PLATE_TITLES) else f"Fluid Motion Visual Plate {idx:02d}"
                accent = extract_accent_hex(rgb)

                # Full web plate (max 1600px longest side, WebP q82, zero EXIF)
                full_im = rgb.copy()
                full_im.thumbnail((1600, 1600), Image.Resampling.LANCZOS)
                full_path = plates_dir / f"{slug}.webp"
                full_im.save(full_path, format="WEBP", quality=82, method=5)
                fw, fh = full_im.size
                full_bytes = full_path.stat().st_size

                # Fast thumbnail (max 480px width, WebP q78)
                thumb_im = rgb.copy()
                thumb_im.thumbnail((480, 480), Image.Resampling.LANCZOS)
                thumb_path = thumbs_dir / f"{slug}.webp"
                thumb_im.save(thumb_path, format="WEBP", quality=78, method=5)
                thumb_bytes = thumb_path.stat().st_size

                opt_bytes_total += full_bytes + thumb_bytes
                items.append({
                    "id": slug,
                    "title": title,
                    "collection": "Fluid Motion TV · Gemini Visual Library",
                    "plateUrl": f"./gallery/plates/{slug}.webp",
                    "thumbUrl": f"./gallery/thumbs/{slug}.webp",
                    "width": fw,
                    "height": fh,
                    "origWidth": orig_w,
                    "origHeight": orig_h,
                    "sizeKB": round(full_bytes / 1024, 1),
                    "accent": accent,
                    "sha256Short": digest[:12],
                })
        except Exception as exc:
            print(f"[skip] {src.name}: {exc}")

    manifest = {
        "brand": "Fluid Motion TV",
        "region": "West Coast, New Zealand (Tauranganui)",
        "collection": "Curated Gemini Visual Library (.site WebP Edition)",
        "updatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "count": len(items),
        "rawSourceMB": round(raw_bytes_total / (1024 * 1024), 2),
        "optimizedSiteMB": round(opt_bytes_total / (1024 * 1024), 2),
        "items": items,
    }
    (primary_out / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    # Mirror cleanly to studio_project/gallery
    secondary_out = OUT_DIRS[1]
    if secondary_out.exists():
        shutil.rmtree(secondary_out)
    shutil.copytree(primary_out, secondary_out)

    print(
        f"Processed {len(items)} unique Gemini artworks: "
        f"{manifest['rawSourceMB']} MB raw -> {manifest['optimizedSiteMB']} MB WebP (.site ready!)"
    )
    return manifest


if __name__ == "__main__":
    process_all()
