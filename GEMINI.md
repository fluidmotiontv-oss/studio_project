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
