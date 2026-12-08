export type EcosystemCategory =
  | 'live-app'
  | 'studio-simulator'
  | 'media-audio'
  | 'manifest-data'
  | 'entrypoint-deploy';

export interface EcosystemAsset {
  readonly id: string;
  readonly name: string;
  readonly category: EcosystemCategory;
  readonly pathPattern: string;
  readonly scopeLabel: string;
  readonly protectedBoundary: boolean;
  readonly statusNote: string;
  readonly summary: string;
}

export const ECOSYSTEM_REGISTRY: readonly EcosystemAsset[] = [
  // Live Sites & Core Applications
  {
    id: 'drwelland-strong',
    name: 'DrWelland-Strong LIVE SITE',
    category: 'live-app',
    pathPattern: 'DrWelland-Strong/index.html',
    scopeLabel: 'scope:live-apps',
    protectedBoundary: false,
    statusNote: 'Recently updated',
    summary: 'Primary live clinical and wellness site synchronized with portal deployment roots.',
  },
  {
    id: 'email-studio',
    name: 'Email Studio LIVE SITE & v2',
    category: 'live-app',
    pathPattern: 'Email-Studio/v2/index.html',
    scopeLabel: 'scope:live-apps',
    protectedBoundary: false,
    statusNote: 'Active v1 + v2',
    summary: 'Email management and campaign marketing studio suite.',
  },
  {
    id: 'spatial-ebook',
    name: 'Fluid Motion 3D Spatial Ebook',
    category: 'live-app',
    pathPattern: 'Fluid-Motion-3D-Spatial-Ebook/src/App.tsx',
    scopeLabel: 'scope:live-apps',
    protectedBoundary: false,
    statusNote: 'Spatial docs',
    summary: 'Interactive 3D spatial documentation and harmonic reading experience.',
  },
  {
    id: 'kimi-dragon9',
    name: 'Kimi_Agent_Dragon9 3D Web Model Launch',
    category: 'live-app',
    pathPattern: 'app/Kimi_Agent_Dragon9/index.html',
    scopeLabel: 'scope:live-apps',
    protectedBoundary: false,
    statusNote: 'Mounted at /app',
    summary: '3D web model launcher application served under the /app route.',
  },
  {
    id: 'holocraft-3d',
    name: 'Holocraft-3D - Camera Hologram Studio',
    category: 'live-app',
    pathPattern: 'Holocraft-3D/src/studio.ts',
    scopeLabel: 'scope:live-apps',
    protectedBoundary: false,
    statusNote: 'Hologram studio',
    summary: 'Camera-driven holographic capture and spatial studio interface.',
  },
  {
    id: 'fm-storefront',
    name: 'FM Storefront PWA',
    category: 'live-app',
    pathPattern: 'store.html',
    scopeLabel: 'scope:live-apps',
    protectedBoundary: false,
    statusNote: 'PWA Commerce',
    summary: 'Progressive Web App commerce storefront paired with root store.html entrypoint.',
  },

  // Studios, Workspaces & Simulators
  {
    id: 'studio-ai-fm',
    name: 'Studio AI & Fluid Motion',
    category: 'studio-simulator',
    pathPattern: 'Studio-AI-Fluid-Motion/repoman.config.ts',
    scopeLabel: 'scope:studios-simulators',
    protectedBoundary: false,
    statusNote: 'Repoman workspace',
    summary: 'Integrated engineering workspace hosting the Repoman Agent synchronization build.',
  },
  {
    id: 'harmonic-geodetic',
    name: 'Harmonic Geodetic Field Simulator',
    category: 'studio-simulator',
    pathPattern: 'Harmonic-Geodetic-Field-Simulator/src/field.ts',
    scopeLabel: 'scope:studios-simulators',
    protectedBoundary: false,
    statusNote: '432 Hz field sim',
    summary: 'Geodetic harmonic resonance and nonary lattice simulation environment.',
  },
  {
    id: 'apex-orchestrator',
    name: 'Apex-Orchestrator',
    category: 'studio-simulator',
    pathPattern: 'Apex-Orchestrator/orchestrator.ts',
    scopeLabel: 'scope:studios-simulators',
    protectedBoundary: false,
    statusNote: 'System utility',
    summary: 'Cross-application coordination and task orchestration utility.',
  },
  {
    id: 'aethergl-studio',
    name: 'Aethergl-Studio',
    category: 'studio-simulator',
    pathPattern: 'Aethergl-Studio/src/renderer.ts',
    scopeLabel: 'scope:studios-simulators',
    protectedBoundary: false,
    statusNote: 'Graphics studio',
    summary: 'Creative shader and WebGL development environment.',
  },
  {
    id: 'figure-8-flow',
    name: 'Figure-8-Flow-Bundle',
    category: 'studio-simulator',
    pathPattern: 'Figure-8-Flow-Bundle/index.ts',
    scopeLabel: 'scope:studios-simulators',
    protectedBoundary: false,
    statusNote: 'Workflow package',
    summary: 'Continuous flow-state and toroidal loop utility bundle.',
  },
  {
    id: 'dragon9-workspace',
    name: 'Dragon9 Workspace (fluid-motion-tv-site)',
    category: 'studio-simulator',
    pathPattern: 'fluid-motion-tv-site/.nojekyll',
    scopeLabel: 'scope:studios-simulators',
    protectedBoundary: true,
    statusNote: 'GH Pages path fixes',
    summary: 'Primary workspace build incorporating GitHub Pages path fixes and .nojekyll bypass.',
  },

  // Media, Manifests & Deployment Assets
  {
    id: 'audio-real-eyes',
    name: 'REAL EYES REALIZE REAL LIES [pvLzES_jF5M].mp3',
    category: 'media-audio',
    pathPattern: '20260722 - REAL EYES REALIZE REAL LIES - Cypress Hill - Wu Tang - Eminem Vibe [pvLzES_jF5M].mp3',
    scopeLabel: 'scope:manifests-media',
    protectedBoundary: true,
    statusNote: 'Binary audio asset',
    summary: 'Featured portal audio track guarded against unintended binary overwrite.',
  },
  {
    id: 'audio-raw-power',
    name: 'RAW-POWER-1790759314788.mp3',
    category: 'media-audio',
    pathPattern: 'RAW-POWER-1790759314788.mp3',
    scopeLabel: 'scope:manifests-media',
    protectedBoundary: true,
    statusNote: 'Binary audio asset',
    summary: 'Acoustic session audio asset referenced by portal media manifests.',
  },
  {
    id: 'audio-dawn1music',
    name: 'dawn1music.mp3',
    category: 'media-audio',
    pathPattern: 'dawn1music.mp3',
    scopeLabel: 'scope:manifests-media',
    protectedBoundary: true,
    statusNote: 'Binary audio asset',
    summary: 'Ambient harmonic audio track synchronized with portal playback.',
  },
  {
    id: 'manifest-d9-core',
    name: 'manifest_d9_*.json & manifest_dragon9_core_1080p.json',
    category: 'manifest-data',
    pathPattern: 'manifest_dragon9_core_1080p.json',
    scopeLabel: 'scope:manifests-media',
    protectedBoundary: true,
    statusNote: 'JSON validated',
    summary: 'Dragon 9 1080p visual and core module manifests validated via JSON.parse on every PR.',
  },
  {
    id: 'index-vault-json',
    name: 'INDEX.JSON & vault.json',
    category: 'manifest-data',
    pathPattern: 'vault.json',
    scopeLabel: 'scope:manifests-media',
    protectedBoundary: true,
    statusNote: 'Protected registry',
    summary: 'Canonical ecosystem index and vault state registries requiring maintainer review.',
  },
  {
    id: 'web-entrypoints',
    name: 'index.html (3D scene params) & store.html',
    category: 'entrypoint-deploy',
    pathPattern: 'index.html',
    scopeLabel: 'scope:gh-pages-deploy',
    protectedBoundary: false,
    statusNote: 'Customized 3D scene',
    summary: 'Root web entrypoints carrying customized 3D scene parameters and storefront routing.',
  },
  {
    id: 'gh-pages-cname',
    name: 'CNAME, .nojekyll & Root package-lock.json',
    category: 'entrypoint-deploy',
    pathPattern: 'CNAME',
    scopeLabel: 'scope:gh-pages-deploy',
    protectedBoundary: true,
    statusNote: 'Protected deploy root',
    summary: 'GitHub Pages custom domain (fluidmotiontv.site), Jekyll bypass, and dependency lockfile.',
  },
];
