#!/usr/bin/env python3
"""
Dragon 9 AI Studio Offline App Scanner, Wire-Up & Batch Finisher.
Scans ~/ai-studio-apps and ~/pwa-work, wires offline .env.local pointing to
http://127.0.0.1:5000 (Quadro P620 Gemini-compatible bridge), builds ready
Vite/static apps offline, and writes sovereign_core/ai_studio_catalog.json.
"""
import argparse
import json
import os
import subprocess
from datetime import datetime, timezone
from pathlib import Path

APP_ROOTS = [
    ("github", Path.home() / "ai-studio-apps"),
    ("pwa-work", Path.home() / "pwa-work"),
]
CATALOG_OUT = Path.home() / "FluidMotion_Sovereign_Node" / "sovereign_core" / "ai_studio_catalog.json"


def detect_app(source: str, app_dir: Path) -> dict:
    pkg_path = app_dir / "package.json"
    pkg = {}
    if pkg_path.exists():
        try:
            pkg = json.loads(pkg_path.read_text(encoding="utf-8", errors="ignore"))
        except Exception:
            pkg = {}

    deps = {**pkg.get("dependencies", {}), **pkg.get("devDependencies", {})}
    scripts = pkg.get("scripts", {})
    uses_genai = "@google/genai" in deps or "@google/generative-ai" in deps
    has_dist = (app_dir / "dist" / "index.html").exists()
    has_root_html = (app_dir / "index.html").exists()
    has_node_modules = (app_dir / "node_modules").is_dir()
    has_vite = "vite" in deps or (app_dir / "vite.config.ts").exists() or (app_dir / "vite.config.js").exists()

    if has_dist:
        serve_mode = "dist"
        launch_url = f"/studio-apps/app/{source}/{app_dir.name}/dist/"
        status = "ready_built"
    elif has_root_html and not has_vite:
        serve_mode = "static"
        launch_url = f"/studio-apps/app/{source}/{app_dir.name}/"
        status = "ready_static"
    elif has_vite and has_node_modules:
        serve_mode = "needs_build"
        launch_url = None
        status = "buildable_offline"
    elif has_vite:
        serve_mode = "needs_deps"
        launch_url = None
        status = "needs_npm_install"
    elif has_root_html:
        serve_mode = "static"
        launch_url = f"/studio-apps/app/{source}/{app_dir.name}/"
        status = "ready_static"
    else:
        serve_mode = "source_only"
        launch_url = None
        status = "source_only"

    return {
        "name": app_dir.name,
        "source": source,
        "path": str(app_dir),
        "uses_genai": uses_genai,
        "has_vite": has_vite,
        "has_node_modules": has_node_modules,
        "has_dist": has_dist,
        "has_build_script": "build" in scripts,
        "serve_mode": serve_mode,
        "status": status,
        "launch_url": launch_url,
    }


def wire_offline_env(app_dir: Path) -> bool:
    env_file = app_dir / ".env.local"
    if env_file.exists():
        content = env_file.read_text(encoding="utf-8", errors="ignore")
        if "API_BASE_URL=" in content:
            return False
    else:
        content = ""

    lines = [content.rstrip()] if content.strip() else []
    if "GEMINI_API_KEY=" not in content:
        lines.append("GEMINI_API_KEY=dragon9-offline-local")
    if "VITE_GEMINI_API_KEY=" not in content:
        lines.append("VITE_GEMINI_API_KEY=dragon9-offline-local")
    lines.append("API_BASE_URL=http://127.0.0.1:5000")
    lines.append("VITE_API_BASE_URL=http://127.0.0.1:5000")
    env_file.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return True


def try_offline_build(app: dict) -> str | None:
    if app["status"] != "buildable_offline" or not app["has_build_script"]:
        return None
    res = subprocess.run(
        ["npm", "run", "build"],
        cwd=app["path"],
        capture_output=True,
        text=True,
        timeout=120,
    )
    if res.returncode == 0 and (Path(app["path"]) / "dist" / "index.html").exists():
        return "built_ok"
    return f"build_failed: {(res.stderr or res.stdout).strip()[-240:]}"


def scan_all(wire_env: bool = False, build_ready: bool = False) -> dict:
    apps = []
    wired_count = 0
    built_count = 0
    for source, root in APP_ROOTS:
        if not root.is_dir():
            continue
        for entry in sorted(root.iterdir()):
            if not entry.is_dir() or entry.name.startswith("."):
                continue
            info = detect_app(source, entry)
            if wire_env and (info["uses_genai"] or info["has_vite"]):
                if wire_offline_env(entry):
                    wired_count += 1
            if build_ready and info["status"] == "buildable_offline":
                outcome = try_offline_build(info)
                if outcome == "built_ok":
                    built_count += 1
                    info = detect_app(source, entry)
                elif outcome:
                    info["build_note"] = outcome
            apps.append(info)

    summary = {
        "updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "total_apps": len(apps),
        "ready_to_launch": sum(1 for a in apps if a["launch_url"]),
        "uses_genai": sum(1 for a in apps if a["uses_genai"]),
        "wired_env_count": wired_count,
        "built_offline_count": built_count,
        "apps": apps,
    }
    CATALOG_OUT.parent.mkdir(parents=True, exist_ok=True)
    CATALOG_OUT.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    return summary


def main() -> None:
    parser = argparse.ArgumentParser(description="Dragon 9 AI Studio Offline Finisher")
    parser.add_argument("--wire", action="store_true", help="Write offline .env.local pointing to 127.0.0.1:5000")
    parser.add_argument("--build", action="store_true", help="Run offline npm run build on apps with node_modules")
    args = parser.parse_args()
    summary = scan_all(wire_env=args.wire, build_ready=args.build)
    print(json.dumps({k: v for k, v in summary.items() if k != "apps"}, indent=2))


if __name__ == "__main__":
    main()
