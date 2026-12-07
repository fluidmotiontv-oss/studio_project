# Repository Instructions — fluidmotiontv.site

Follow `/AGENTS.md` for all code generation, refactoring, manifest updates, and pull request reviews across the fluidmotiontv.site ecosystem.

## Quick Rules for Coding Agents
1. **Stack:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@import "tailwindcss";` in `src/index.css`), plus GitHub Pages static/SPA roots (`index.html`, `store.html`, `/app`, `CNAME`, `.nojekyll`).
2. **Core Isolation:** Keep `src/core/harmonicEngine.ts` strictly pure TypeScript. Zero React, DOM APIs, or network calls in `src/core/`.
3. **432 Hz & Dragon 9 Invariants:** Preserve `PYTHAGOREAN_BASE_HZ = 432` and deterministic base-9 Nonary Clock math. Never introduce `440 Hz` overrides.
4. **Manifests & Deployment Integrity:** Always keep `INDEX.JSON`, `vault.json`, `manifest_d9_*.json`, and `manifest_dragon9_core_1080p.json` valid JSON. Never delete `.nojekyll` or alter `CNAME` unintentionally.
5. **Pre-Commit Verification:** Run `npm run lint` and `npm run build`, and validate any modified `.json` manifest files before committing.
6. **Workflow Parity:** Keep `.github/workflows/repoman-agent.md` synchronized with `.github/workflows/repoman-agent.lock.yml`.
