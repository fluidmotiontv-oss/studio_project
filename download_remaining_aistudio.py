#!/usr/bin/env python3
"""
Resumable downloader for all remaining fluidmotiontv-oss AI Studio repos.
Defaults to /media/single_terror_bite/D9_Archives/ai-studio-212 (244 GB free)
so /home/tim stays lean, or pass --dest ~/ai-studio-apps.
"""
import argparse
import json
import os
import subprocess
from pathlib import Path

INVENTORY = Path.home() / "FluidMotion_Sovereign_Node" / "sovereign_core" / "github_212_inventory.json"
ALREADY_ROOTS = [Path.home(), Path.home() / "ai-studio-apps", Path.home() / "pwa-work"]


def already_cloned(name: str) -> bool:
    return any((root / name / ".git").is_dir() for root in ALREADY_ROOTS)


def main() -> None:
    parser = argparse.ArgumentParser(description="Resumable downloader for all 212 AI Studio repos")
    parser.add_argument("--dest", default="/media/single_terror_bite/D9_Archives/ai-studio-212", help="Destination folder")
    parser.add_argument("--max-mb", type=float, default=25.0, help="Skip repos larger than this MB (default: 25)")
    parser.add_argument("--limit", type=int, default=0, help="Optional max repos to clone in this batch (0 = all)")
    args = parser.parse_args()

    repos = json.loads(INVENTORY.read_text(encoding="utf-8"))
    dest = Path(args.dest)
    dest.mkdir(parents=True, exist_ok=True)

    cloned = 0
    for r in repos:
        name = r["name"]
        mb = r.get("diskUsage", 0) / 1024.0
        if mb > args.max_mb or already_cloned(name) or (dest / name / ".git").is_dir():
            continue
        print(f"Cloning {name} ({mb:.2f} MB) -> {dest / name}", flush=True)
        res = subprocess.run(["git", "clone", "--depth", "1", r["sshUrl"], str(dest / name)], capture_output=True, text=True)
        if res.returncode == 0:
            cloned += 1
        else:
            print(f"  [!] Failed {name}: {res.stderr.strip()[:120]}")
        if args.limit and cloned >= args.limit:
            break
    print(f"Batch complete: cloned {cloned} repos into {dest}")


if __name__ == "__main__":
    main()
