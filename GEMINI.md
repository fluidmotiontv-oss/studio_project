# Studio Project & Dragon 9 Ecosystem Guidelines

## 1. Workstation & Environment (dragon9)
- OS & Init: antiX Linux (x86_64) using SysVinit / runit (never use systemd / systemctl).
- Hardware: 15 GiB RAM, NVIDIA Quadro P620 GPU (2 GB VRAM). Keep Ollama models lightweight (<= 3B params) to fit inside 2 GB VRAM.
- Python Environment: Always use ~/studio_project/.venv.

## 2. Service & Port Architecture
- Port 5000: Node Express Hub (/home/tim/server.js) — core web apps, WebGL assets, Deniro 9 ledger.
- Port 5001: Flask Studio API (~/studio_project/api.py) — media audits and scraping endpoints.
- Port 11434: Ollama local inference engine.
- External Routing: Cloudflare Tunnel (fluidmotiontv) via ~/.cloudflared/config.yml.
- Supervisor: SecretaryBot (~/FluidMotion_Sovereign_Node/secretary_bot/secretary_runner.py).

## 3. Naming, Storefront & Brand Conventions
- Workspaces: ~/studio_project and ~/unified-studio.
- Domains: fluidmotiontv.tech, fluidmotiontv.site, dragon9.online (always spell Fluid Motion TV).
- 3D Interactive Viewer: FlowTouch (preserve the Kombucha easter egg).
- Storefront & Economy: Sovereign Storefront with USD pricing tiers in multiples of 3 and 9 ($3, $9, $18, $27, $54, $270, $540, $810, $1800, $2700, $5400) strictly linked to fluidmotion.tv@gmail.com. Digital reward token: Deniro 9 (deniro9_ledger.json).
- Literature & Audio: Writings titled Distinguished Thoughts authored by Dr. Agonine. Link local MP3 files directly (e.g., Raw Power by Raw Proof at 35% volume); no Spotify embeds.
- Privacy: Refer to coastal location broadly as West Coast, New Zealand (beach: Tauranganui); omit specific town names from public website headers.

## 4. Temporal & Harmonic Framework
- Dragon 9 Cycle: 1,440-minute solar day divided into twenty-six 54-minute hours starting at 00:09 after midnight, separated by two 18-minute Apex periods centered at midday (11:51-12:09) and midnight (23:51-00:09).
- Harmonic Anchors: 432 Hz and 528 Hz Pythagorean tuning.

## 5. Current Architecture & Operational State (Updated 2026-12-11)
- **3x3 Domain Matrix**:
  - `fluidmotiontv.tech` — FlowTouch 3D interactive viewer (preserve Kombucha easter egg), Infinity Flow, Armillary Globe, Motion Canvas Web.
  - `fluidmotiontv.site` — Unisounds 432Hz/528Hz audio deck, Symphony modular remix PWA, Ice-plant seasonal shop showcase.
  - `dragon9.online` (plus `lights.dragon9.online`, `argon.dragon9.online`) — routed via Cloudflare Tunnel (`fluidmotiontv`, `~/.cloudflared/config.yml`) to `http://127.0.0.1:5000`.
- **Storefront Scope**: Public storefront sells digital ebooks (*Distinguished Thoughts* by Dr. Agonine, *The Fluid Motion of the Future*) and curated assets; never expose raw software code or backend automation scripts for public sale. Latest storefront (`studio_project/webgl.html`) includes 14-zone bilingual WebGL layout with holographic pedestals and Zone 11 credits (Dawn Rainstar Milazzo & Raw Proof).
- **Local Nodes & Archive**: `dragon9` (desktop server), `dragon9top` (laptop), Android/Termux node; ocean/surf archive on `/media/single_terror_bite/D9_Archives`.
- **Supervision & Services**: `~/studio_project/d9_stack_guard.sh` manages Express (:5000), Flask (:5001), Local GPU AI (`llama-server` Vulkan `qwen2.5:1.5b` on `:11434` via `start_local_ai.sh`), and `cloudflared` (`https://api.fluidmotiontv.tech` / `dragon9.fluidmotiontv.tech`) on antiX via cron — avoid running duplicate port-5000 supervisors (`~/run_server.sh`, `~/start-unified-studio.sh`).
- **Aetheria 3D Books & Live Site**: `aetheria.html` (portable holographic reactive 3D book gallery + StrataMesh drawer + hybrid AI Curator) deploys alongside `index.html`, `webgl.html`, and `stratamesh-snapshot.json` to `https://fluidmotiontv.site/` via `fluidmotiontv-oss/fluidmotiontv-site` (`.github/workflows/deploy-pages.yml`).
- **Storage Guardrail & Deep Index**: `/dev/sda2` (`/home/tim`) is a 53 GiB partition; monitor headroom and keep logs rotated. Full ecosystem/asset inventory lives in `/home/tim/DRAGON9_ECOSYSTEM_INDEX.md` (snapshotted hourly by SecretaryBot).
- **Mobile-First Box-Free 3D UX Standard (Updated 2026-12-12)**:
  - All 3D public pages (`site-index.html` → `fluidmotiontv.site/index.html`, `/hub/`, `webgl.html`, `aetheria.html`, `wwdws-radio.html`) MUST open full-bleed with **zero heavy overlay boxes** blocking the 3D scene; hide menus/inspectors behind compact top-right glass pills (`☰ Menu` / `☰ Explore` / `☰ Books`) and keep controls to single-row swipeable pills (`overflow-x: auto`, `touch-action: none` on canvases).
  - Always use **React DOM + vanilla `three`** (or local `./js/three.module.js` with static ES imports — never `@react-three/fiber`, `@react-three/drei`, or external CDNs) and visually verify live mobile (`390x844`) and desktop screenshots with Playwright after deploying.
  - `wwdws-radio.html` runs as a minimal box-free full-screen 3D radio with continuous autoplay loop across all audio tracks, `Prev / Play-Pause / Skip` controls, and a single `Fluid Motion TV ↗` link.
