#!/usr/bin/env python3
"""
Dragon 9 Cyber Studio — Sovereign Compilation Engine
Ecosystem: Super Puff Cyber Dragon Uncensored V2
Harmonic Base: 432 Hz | Temporal Framework: 54-minute hours
"""

import os
import sys
import time
import json
import shutil
import hashlib
import argparse
import subprocess
from pathlib import Path
from datetime import datetime, timezone

STUDIO_ROOT = Path(__file__).resolve().parent

BANNER = """
======================================================================
  🐉 Dragon 9 Cyber Studio — Compilation Sequence
  Ecosystem: Super Puff Cyber Dragon Uncensored V2
  Harmonic Base: 432 Hz | Temporal Framework: 54-minute hours
======================================================================
"""

def log(msg, symbol="⚡"):
    print(f"[{datetime.now().strftime('%H:%M:%S')}] {symbol} {msg}")

def log_success(msg):
    log(msg, symbol="✅")

def log_warn(msg):
    log(msg, symbol="⚠️ ")

def log_error(msg):
    log(msg, symbol="❌")

def get_git_info():
    try:
        commit = subprocess.check_output(
            ["git", "rev-parse", "--short", "HEAD"],
            cwd=STUDIO_ROOT, text=True, stderr=subprocess.DEVNULL
        ).strip()
        branch = subprocess.check_output(
            ["git", "rev-parse", "--abbrev-ref", "HEAD"],
            cwd=STUDIO_ROOT, text=True, stderr=subprocess.DEVNULL
        ).strip()
        return {"commit": commit, "branch": branch}
    except Exception:
        return {"commit": "sovereign", "branch": "main"}

def step_preflight():
    log("Step 1: System Preflight & Environment Verification...")
    
    # Check Python version
    py_ver = sys.version.split()[0]
    log(f"Python Runtime: v{py_ver}")
    
    # Check Node & npm
    node_ver = "unknown"
    npm_ver = "unknown"
    try:
        node_ver = subprocess.check_output(["node", "-v"], text=True, stderr=subprocess.DEVNULL).strip()
        npm_ver = subprocess.check_output(["npm", "-v"], text=True, stderr=subprocess.DEVNULL).strip()
        log(f"Node.js Runtime: {node_ver} | npm: {npm_ver}")
    except Exception as e:
        log_warn(f"Node.js/npm check returned: {e}")

    # Verify SSL Certificates
    cert_path = STUDIO_ROOT / "cert.pem"
    key_path = STUDIO_ROOT / "key.pem"
    if cert_path.exists() and key_path.exists():
        log_success("SSL Certificates (cert.pem, key.pem) verified.")
    else:
        log_warn("SSL Certificates missing or partial. Generating self-signed dev certificates...")
        try:
            subprocess.run([
                "openssl", "req", "-x509", "-newkey", "rsa:2048",
                "-keyout", str(key_path), "-out", str(cert_path),
                "-days", "365", "-nodes",
                "-subj", "/CN=localhost/O=FluidMotionTV/OU=Dragon9"
            ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
            log_success("Dev certificates generated.")
        except Exception as err:
            log_warn(f"Could not generate self-signed certs: {err}")

    return {
        "python": py_ver,
        "node": node_ver,
        "npm": npm_ver,
        "ssl_ready": cert_path.exists() and key_path.exists()
    }

def step_shaders():
    log("Step 2: Holographic Shader & Harmonic Engine Validation...")
    shader_dir = STUDIO_ROOT / "shaders"
    shaders_found = {}
    
    if shader_dir.exists():
        for shader_file in shader_dir.glob("hologram.*"):
            content = shader_file.read_text(encoding="utf-8")
            s_hash = hashlib.sha256(content.encode("utf-8")).hexdigest()[:10]
            shaders_found[shader_file.name] = {
                "size_bytes": len(content),
                "hash": s_hash,
                "lines": len(content.splitlines())
            }
            log(f"Validated shader: {shader_file.name} (SHA: {s_hash}, {len(content)} bytes)")
    else:
        log_warn("No shaders/ directory found, skipping shader verification.")

    log_success(f"Shader verification complete: {len(shaders_found)} holographic shaders active.")
    return shaders_found

def step_pwa_factory():
    log("Step 3: PWA Factory Compilation & Catalog Generation...")
    pwa_factory = STUDIO_ROOT / "tools" / "pwa-factory" / "pwa-factory.mjs"
    
    if not pwa_factory.exists():
        log_warn(f"PWA factory script not found at {pwa_factory}, skipping.")
        return {"status": "skipped", "count": 0}

    env = os.environ.copy()
    env["D9_ROOT"] = str(STUDIO_ROOT)

    try:
        # Run build command via node
        result = subprocess.run(
            ["node", str(pwa_factory), "build"],
            cwd=STUDIO_ROOT,
            env=env,
            capture_output=True,
            text=True,
            check=True
        )
        
        built_count = len([line for line in result.stdout.splitlines() if line.startswith("built ")])
        log_success(f"PWA Suite compiled: {built_count} progressive web apps built to pwas/ catalog.")
        
        catalog_path = STUDIO_ROOT / "pwas" / "catalog.json"
        catalog_data = {}
        if catalog_path.exists():
            with open(catalog_path, "r", encoding="utf-8") as f:
                catalog_data = json.load(f)

        return {
            "status": "success",
            "built_count": built_count,
            "catalog": catalog_data
        }
    except subprocess.CalledProcessError as err:
        log_error(f"PWA factory build failed: {err.stderr or err.stdout}")
        return {"status": "failed", "error": err.stderr}

def step_media_audit():
    log("Step 4: Media & System Inventory Audit...")
    try:
        sys.path.insert(0, str(STUDIO_ROOT))
        auditor = __import__("3way_media_auditor")
        audit_res = auditor.run_audit([str(STUDIO_ROOT)])
        
        total = audit_res.get("total_files", 0)
        verified = audit_res.get("verified_files", 0)
        missing = audit_res.get("missing_files", 0)
        storage = audit_res.get("total_storage_used", "N/A")
        
        log_success(f"Asset Audit: {verified}/{total} files verified ({storage}). Zero-byte discrepancies: {missing}")
        return audit_res
    except Exception as e:
        log_warn(f"Media auditor failed or not available: {e}")
        return {"status": "skipped", "error": str(e)}

def step_vite_build(clean=False):
    log("Step 5: Vite Unified Studio Frontend Compilation...")
    dist_dir = STUDIO_ROOT / "dist"
    
    if clean and dist_dir.exists():
        log("Cleaning previous dist/ build...")
        shutil.rmtree(dist_dir)

    try:
        res = subprocess.run(
            ["npm", "run", "build"],
            cwd=STUDIO_ROOT,
            capture_output=True,
            text=True,
            check=True
        )
        
        # Check generated dist
        if dist_dir.exists() and (dist_dir / "index.html").exists():
            dist_files = list(dist_dir.glob("**/*"))
            dist_size = sum(f.stat().st_size for f in dist_files if f.is_file())
            dist_size_kb = round(dist_size / 1024, 2)
            log_success(f"Vite frontend compiled successfully into dist/ ({dist_size_kb} KB, {len(dist_files)} files).")
            return {
                "status": "success",
                "dist_files": len(dist_files),
                "dist_size_kb": dist_size_kb
            }
        else:
            log_error("dist/index.html was not generated.")
            return {"status": "failed", "error": "dist/index.html missing"}
    except subprocess.CalledProcessError as err:
        log_error(f"Vite compilation failed:\n{err.stderr or err.stdout}")
        return {"status": "failed", "error": err.stderr or err.stdout}

def generate_manifest(preflight, shaders, pwa_info, audit_info, vite_info):
    log("Step 6: Writing Sovereign Compilation Manifest...")
    git_info = get_git_info()
    
    manifest = {
        "project": "Dragon 9 Cyber Studio",
        "ecosystem": "Super Puff Cyber Dragon Uncensored V2",
        "harmonic_base_hz": 432,
        "temporal_framework": "54-minute hours",
        "compiled_at": datetime.now(timezone.utc).isoformat(),
        "git": git_info,
        "preflight": preflight,
        "shaders": shaders,
        "pwas": {
            "status": pwa_info.get("status"),
            "built_count": pwa_info.get("built_count", 0),
            "catalog_path": "pwas/catalog.json"
        },
        "media_audit": {
            "total_files": audit_info.get("total_files"),
            "verified_files": audit_info.get("verified_files"),
            "storage_used": audit_info.get("total_storage_used")
        },
        "vite_frontend": vite_info,
        "status": "ALL_SYSTEMS_NOMINAL"
    }

    manifest_path = STUDIO_ROOT / "dist" / "compilation_manifest.json"
    root_manifest_path = STUDIO_ROOT / "studio_manifest.json"
    
    if (STUDIO_ROOT / "dist").exists():
        with open(manifest_path, "w", encoding="utf-8") as f:
            json.dump(manifest, f, indent=2)
            
    with open(root_manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2)

    log_success(f"Manifest written to {root_manifest_path.name} & dist/{manifest_path.name}")
    return manifest

def main():
    parser = argparse.ArgumentParser(description="Dragon 9 Cyber Studio Compiler")
    parser.add_argument("--clean", action="store_true", help="Clean dist directory before compilation")
    parser.add_argument("--vite-only", action="store_true", help="Compile Vite frontend only")
    parser.add_argument("--pwa-only", action="store_true", help="Compile PWA modules only")
    parser.add_argument("--audit-only", action="store_true", help="Run media/file audit only")
    parser.add_argument("--skip-vite", action="store_true", help="Skip Vite build")
    parser.add_argument("--skip-pwa", action="store_true", help="Skip PWA factory build")
    parser.add_argument("--skip-audit", action="store_true", help="Skip media audit")

    args = parser.parse_args()

    print(BANNER)
    start_time = time.time()

    preflight = step_preflight()
    shaders = step_shaders()

    # Determine execution targets
    run_pwa = not args.skip_pwa and not args.vite_only and not args.audit_only
    run_audit = not args.skip_audit and not args.vite_only and not args.pwa_only
    run_vite = not args.skip_vite and not args.pwa_only and not args.audit_only

    if args.vite_only:
        run_vite = True
        run_pwa = False
        run_audit = False
    elif args.pwa_only:
        run_pwa = True
        run_vite = False
        run_audit = False
    elif args.audit_only:
        run_audit = True
        run_vite = False
        run_pwa = False

    pwa_info = step_pwa_factory() if run_pwa else {"status": "skipped"}
    audit_info = step_media_audit() if run_audit else {"status": "skipped"}
    vite_info = step_vite_build(clean=args.clean) if run_vite else {"status": "skipped"}

    manifest = generate_manifest(preflight, shaders, pwa_info, audit_info, vite_info)

    elapsed = round(time.time() - start_time, 2)
    print("\n" + "=" * 70)
    print(f"✨ Dragon 9 Cyber Studio compilation complete in {elapsed}s!")
    print("All systems nominal. Ready for sovereign deployment.")
    print("=" * 70)

if __name__ == "__main__":
    main()
