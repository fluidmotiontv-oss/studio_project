# AGENTS.md — fluidmotiontv.site Sovereign Repository Instructions

This file defines the canonical architecture, ecosystem topology, domain invariants, component boundaries, and Continuous AI operational rules for **fluidmotiontv.site**. Any local coding assistant, cloud agent, or GitHub Actions workflow operating in this repository must read and enforce these constraints before proposing or merging changes.

---

## 1. Repository Identity & Domain Constraints

- **Target Domain:** `fluidmotiontv.site` — Harmonic liquid dynamics, 432 Hz Pythagorean acoustic geometry, Dragon 9 Nonary Clock synchronization, and sovereign multi-app ecosystem.
- **Primary Stack:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide Icons, Motion, and GitHub Pages (`CNAME` + `.nojekyll` static/SPA root deployment with `index.html`, `store.html`, and `/app`).
- **Verification Gate:** Every pull request and local commit must pass `npm run lint` (`tsc --noEmit`), `npm run build` (`vite build`), JSON manifest validation (`INDEX.JSON`, `vault.json`, `manifest_*.json`), and GitHub Pages root asset checks with zero errors.

---

## 2. Ecosystem Topology & Directory Inventory

### Live Sites & Core Applications
- `DrWelland-Strong` — Live site (health & clinical portal)
- `Email Studio` (`v1` & `v2`) — Email management and marketing automation platform
- `Fluid Motion 3D Spatial Ebook` — Interactive spatial documentation & reading experience
- `Kimi_Agent_Dragon9` (`/app`) — 3D web model launcher application
- `Holocraft-3D` — Camera Hologram Studio interface
- `FM Storefront PWA` (`store.html`) — Progressive Web App commerce storefront

### Studios, Workspaces & Simulators
- `Studio AI & Fluid Motion` — Integrated workspace housing the Repoman Agent build
- `Harmonic Geodetic Field Simulator` — Geodetic & harmonic field simulation engine
- `Apex-Orchestrator` — Multi-app system coordination & orchestration utility
- `Aethergl-Studio` — WebGL/creative development studio environment
- `Figure-8-Flow-Bundle` — Flow-state and workflow automation package
- `Dragon9 Workspace` (`fluid-motion-tv-site`) — Core portal workspace with GitHub Pages path fixes and `.nojekyll`

### Media, Manifests & Deployment Roots
- **Audio Assets:** `20260722 - REAL EYES REALIZE REAL LIES - Cypress Hill - Wu Tang - Eminem Vibe [pvLzES_jF5M].mp3`, `RAW-POWER-1790759314788.mp3`, `dawn1music.mp3`
- **System Manifests:** `manifest_d9_*.json`, `manifest_dragon9_core_1080p.json`, `INDEX.JSON`, `vault.json`
- **Web Entrypoints & Hosting:** `index.html`, `store.html`, `/app`, `CNAME`, `.nojekyll`, root `package-lock.json`

---

## 3. Strict Architectural Boundary Rules

1. **Pure Domain Core (`src/core/**`):**
   - Must contain **zero** React imports (`react`, `react-dom`), zero DOM globals (`window`, `document`), and zero network calls.
   - All functions must be deterministic, side-effect-free, and unit-testable in Node.js or browser workers.
2. **UI Components (`src/components/**`):**
   - Consume state and pure calculations from `src/core/` via props or local hooks.
   - Maintain Tailwind CSS v4 utility styling; no inline CSS stylesheets or `!important` theme hacks.
   - Respect `prefers-reduced-motion` for all canvas/animation and 3D render loops.
3. **GitHub Pages & Root Hosting Integrity (`CNAME`, `.nojekyll`, `index.html`, `store.html`):**
   - Never delete `.nojekyll` (required so GitHub Pages serves underscore-prefixed or non-Jekyll asset directories cleanly).
   - Never alter `CNAME` (`fluidmotiontv.site`) or root entrypoint routing (`/app`, `store.html`) without maintainer sign-off.
4. **Manifest & Vault Safety (`INDEX.JSON`, `vault.json`, `manifest_*.json`):**
   - All JSON manifests must parse cleanly via `JSON.parse()` with zero syntax errors.
   - Changes touching `vault.json`, `INDEX.JSON`, `manifest_*.json`, `.github/workflows/**`, `AGENTS.md`, `CNAME`, `.nojekyll`, `package.json`, or `package-lock.json` are **protected boundary changes**: Repoman Agent must apply `needs-maintainer-review` and must **never** auto-merge them without human approval.

---

## 4. 432 Hz Pythagorean Frequency Invariants

All harmonic synthesis, audio playback, and fluid wave phase calculations in `fluidmotiontv.site` are anchored to **Verdi / Pythagorean scientific pitch**:

- **Reference Fundamental:** `A4 = 432.000 Hz` (never `440 Hz` equal temperament).
- **Pythagorean Just & Quintal Ratios (3-Limit Tuning):**
  - Unison (`1:1`): `432.00 Hz` · Major Second (`9:8`): `486.00 Hz` · Major Third (`81:64`): `546.75 Hz`
  - Perfect Fourth (`4:3`): `576.00 Hz` · Perfect Fifth (`3:2`): `648.00 Hz` · Major Sixth (`27:16`): `729.00 Hz`
  - Major Seventh (`243:128`): `820.125 Hz` · Octave (`2:1`): `864.00 Hz`
- **Audio & Render Safety:** Web Audio oscillators default to muted/off and initialize only on explicit user interaction with smooth gain ramping.

---

## 5. Dragon 9 Nonary Clock Constraints

Time synchronization across the live portal, `/app`, and simulators uses the **Dragon 9 Nonary Clock** (base-9 temporal lattice):

- **Nonary Radix:** Base `9` (`0` through `8` per register).
- **Register Hierarchy:**
  - **Cycle (`C`):** `9` Nonary Sectors (`0–8`) dividing the solar day (`9,600,000 ms` / `2h 40m` per sector).
  - **Nonad (`N`):** `81` Sub-Nonads per Sector (`118,518.518... ms` each).
  - **Beat (`B`):** `9` Micro-Beats per Nonad (`13,168.724... ms` each).
  - **Pulse (`P`):** `9` Harmonic Pulses per Beat (`1,463.191... ms` each), phase-locked to `432 / 27 = 16 Hz` wave envelope modulation.
- **Determinism Rule:** All Dragon 9 projections derive from UTC/epoch milliseconds via pure modular arithmetic.

---

## 6. Repoman Agent Synchronization Protocol

1. **Triage First:** Classify every PR by touched ecosystem layer (`scope:core-harmonic`, `scope:portal-ui`, `scope:live-apps`, `scope:studios-simulators`, `scope:manifests-media`, `scope:gh-pages-deploy`, `scope:workflow-ci`, `scope:docs-agents`, `scope:dependencies`).
2. **Compile & Validate:** Run `npm ci`, `npm run lint`, `npm run build`, and JSON manifest validation before posting any verdict.
3. **Boundary Audit:** Verify `src/core/` purity, `.nojekyll` + `CNAME` presence, and `repoman-agent.md` ↔ `repoman-agent.lock.yml` synchronization.
4. **Safe Outputs Only:** Never execute untrusted fork code with write tokens; guard protected manifests, deployment files, and workflow edits with `needs-maintainer-review`.
