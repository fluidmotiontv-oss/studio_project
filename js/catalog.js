/**
 * Fluid Motion TV — Sovereign Catalog & Digital Delivery Schema
 * All USD pricing tiers strictly follow multiples of 3 and 9:
 * $3, $9, $18, $27, $54, $270, $540, $810, $1800, $2700, $5400
 * PayPal Business: fluidmotion.tv@gmail.com
 */

export const PAYPAL_BUSINESS = 'fluidmotion.tv@gmail.com';

export const IMG_PATHS = {
  sov1: './fm-storefront-pwa/src/assets/images/sovereign_tier1_cover_1790840939593.jpg',
  sov2: './fm-storefront-pwa/src/assets/images/sovereign_tier2_cover_1790840954523.jpg',
  sov3: './fm-storefront-pwa/src/assets/images/sovereign_tier3_cover_1790840967471.jpg',
  eb1: './fm-storefront-pwa/src/assets/images/ebook_tier1_cover_1790838608888.jpg',
  eb2: './fm-storefront-pwa/src/assets/images/ebook_tier2_cover_1790838621307.jpg',
  eb3: './fm-storefront-pwa/src/assets/images/ebook_tier3_cover_1790838633376.jpg',
  ferns: './fm-storefront-pwa/src/assets/images/path_of_ferns_bg_1790838644587.jpg',
  tunnel: './fm-storefront-pwa/src/assets/images/aquarium_tunnel_env_1790840978491.jpg',
  sanctuary: './sanctuary-bg.png',
};

export const PRODUCTS = [
  // --- EBOOKS ---
  {
    id: 'ebook-distinguished-pocket',
    category: 'ebooks',
    kind: 'eBook',
    sku: 'FMTV-EB-003',
    title: 'Distinguished Thoughts: Pocket Primer',
    author: 'Dr. Agonine',
    price: 3,
    originalPrice: 9,
    badge: 'Entry Tier · $3',
    accent: '#34d399',
    colorHex: 0x34d399,
    cover: IMG_PATHS.eb1,
    format: 'PDF · EPUB · Reader View',
    pages: '48 pages',
    tagline:
      'Philosophical field notes on sovereign rhythm, 432 Hz resonance, and West Coast coastal clarity.',
    deliverables: [
      'Complete Pocket Primer eBook (PDF & DRM-free EPUB)',
      'Dr. Agonine Coastal & Harmonic Aphorisms',
      'Mints 3 Deniro 9 digital reward entry on delivery',
    ],
    sampleId: 'distinguished-thoughts',
  },
  {
    id: 'ebook-sovereign-vol1',
    category: 'ebooks',
    kind: 'eBook',
    sku: 'FMTV-EB-009',
    title: 'Guide to Sovereign Media: Vol. 1 — Digital Foundations',
    author: 'Fluid Motion Research Collective',
    price: 9,
    originalPrice: 27,
    badge: 'Bestseller · $9',
    accent: '#00f0ff',
    colorHex: 0x00f0ff,
    cover: IMG_PATHS.sov1,
    format: 'PDF · EPUB · Mobile Ready',
    pages: '160 pages',
    tagline:
      'The foundational digital codex for independent media ownership and direct-to-audience publishing.',
    deliverables: [
      'Volume 1 Full eBook (160 pages, high-res PDF + EPUB)',
      'Cryptographic publishing & resilient hosting blueprints',
      'Zero-gatekeeper audience architecture checklist',
    ],
    sampleId: 'sovereign-foundations',
  },
  {
    id: 'ebook-super-puff',
    category: 'ebooks',
    kind: '3D Illustrated eBook',
    sku: 'FMTV-EB-009-PUFF',
    title: "Super Puff Tells the Time: It's Dragon 9",
    author: "Leo's Sovereign 3D Book · Fluid Motion TV",
    price: 9,
    originalPrice: 27,
    badge: '3D Book Edition · $9',
    accent: '#38bdf8',
    colorHex: 0x38bdf8,
    cover: IMG_PATHS.eb1,
    format: 'Interactive 3D HTML · PDF · EPUB',
    pages: 'Illustrated 3D Edition',
    tagline:
      'Learn the 26×54m Dragon 9 solar clock and twin 18-minute Apex cycles through an interactive 3D storybook.',
    deliverables: [
      'Interactive 3D Browser Storybook (HTML5 + Three.js)',
      'Printable PDF & EPUB Companion Edition',
      'Dragon 9 54-Minute Hour & Apex Visual Guide',
    ],
    sampleId: 'super-puff',
  },
  {
    id: 'ebook-distinguished-complete',
    category: 'ebooks',
    kind: 'eBook',
    sku: 'FMTV-EB-018',
    title: 'Distinguished Thoughts: Complete Collected Edition',
    author: 'Dr. Agonine',
    price: 18,
    originalPrice: 54,
    badge: 'Author Collection · $18',
    accent: '#22d3ee',
    colorHex: 0x22d3ee,
    cover: IMG_PATHS.eb2,
    format: 'PDF · EPUB · 18m Apex Guide',
    pages: '216 pages',
    tagline:
      'All collected essays by Dr. Agonine paired with the 18-minute Apex Rhythm & Pythagorean tuning folio.',
    deliverables: [
      'Complete Distinguished Thoughts Omnibus (PDF + EPUB)',
      'Twin 18-minute Apex & 26x54m solar day field guide',
      'West Coast NZ Tauranganui reflections & notes',
    ],
    sampleId: 'distinguished-thoughts',
  },
  {
    id: 'ebook-sovereign-vol2',
    category: 'ebooks',
    kind: 'eBook',
    sku: 'FMTV-EB-027',
    title: 'Guide to Sovereign Media: Vol. 2 — Strategic Independence',
    author: 'Fluid Motion Research Collective',
    price: 27,
    originalPrice: 81,
    badge: 'Most Popular · $27',
    accent: '#10b981',
    colorHex: 0x10b981,
    cover: IMG_PATHS.sov2,
    format: 'PDF · EPUB · Audio Companion',
    pages: '390 pages',
    tagline:
      'Comprehensive blueprints for uncensorable syndication, direct monetization, and self-sustaining studios.',
    deliverables: [
      'Volume 2 Expanded Guide (390 pages, PDF + EPUB)',
      'Includes Volume 1 Digital Foundations ($9 value)',
      'Sovereign Syndication Audio Companion (432 Hz MP3)',
    ],
    sampleId: 'sovereign-foundations',
  },
  {
    id: 'ebook-future-omnibus',
    category: 'ebooks',
    kind: 'eBook Omnibus',
    sku: 'FMTV-EB-054',
    title: 'The Fluid Motion of the Future + Sovereign Master Omnibus',
    author: 'Dr. Agonine & Fluid Motion Collective',
    price: 54,
    originalPrice: 162,
    badge: 'Complete Omnibus · $54',
    accent: '#f59e0b',
    colorHex: 0xf59e0b,
    cover: IMG_PATHS.sov3,
    format: 'PDF · EPUB · Audiobook MP3',
    pages: '560+ pages',
    tagline:
      'The complete 3-volume Sovereign Media omnibus + Dragon 9 54-minute chronobiology manifesto + audiobook.',
    deliverables: [
      'All 3 Sovereign Media Volumes + Fluid Motion of the Future',
      'Dragon 9 54-Minute Hour & 9x6m Micro-Flow System',
      'Full Audio Companion & Lifetime Addendum Updates',
    ],
    sampleId: 'dragon9-chronobiology',
  },

  // --- DATA PACKS ---
  {
    id: 'pack-432hz-audio',
    category: 'datapacks',
    kind: 'Data Pack',
    sku: 'FMTV-DP-009',
    title: '432 Hz / 528 Hz Harmonic Audio & Frequency Data Pack',
    author: 'Raw Proof & Dragon 9 Lab',
    price: 9,
    originalPrice: 27,
    badge: 'Audio Data Pack · $9',
    accent: '#a78bfa',
    colorHex: 0xa78bfa,
    cover: IMG_PATHS.eb3,
    format: 'MP3 · WAV Stems · JSON · CSV',
    pages: '320 MB Digital Pack',
    tagline:
      'Direct repository MP3 masters (Raw Power, Dawn), Pythagorean tuning tables, and WebAudio shader presets.',
    deliverables: [
      'Raw Power (Raw Proof) & Dawn 432 Hz Master Audio Files',
      'Pythagorean 432 Hz / 528 Hz Frequency Ratio Dataset (JSON/CSV)',
      'LocalAudioShaderBus FFT Band Mapping Configs',
    ],
    sampleId: 'datapack-specs',
  },
  {
    id: 'pack-nz-flora',
    category: 'datapacks',
    kind: 'Data Pack',
    sku: 'FMTV-DP-018',
    title: 'Tauranganui & Native NZ Flora + Chronos Telemetry Pack',
    author: 'West Coast Ecological Node',
    price: 18,
    originalPrice: 54,
    badge: 'Dataset Pack · $18',
    accent: '#2dd4bf',
    colorHex: 0x2dd4bf,
    cover: IMG_PATHS.ferns,
    format: 'JSON · Markdown · Geo Schema',
    pages: 'Structured Dataset + Docs',
    tagline:
      'Botanical taxonomy & medicinal reference archive for native NZ coastal flora plus 26×54m Dragon 9 solar tables.',
    deliverables: [
      'Native NZ Flora & Medicinal Reference Ledger (JSON + MD)',
      '26×54m Dragon 9 Solar Day & Apex Lookup Tables',
      'West Coast NZ Coastal Swell & Sidereal Calibration Presets',
    ],
    sampleId: 'datapack-specs',
  },
  {
    id: 'pack-flowtouch-shaders',
    category: 'datapacks',
    kind: 'Data Pack',
    sku: 'FMTV-DP-027',
    title: 'FlowTouch GLSL Shaders & 3D Ocean Wave Data Pack',
    author: 'Fluid Motion Graphics Lab',
    price: 27,
    originalPrice: 81,
    badge: '3D Shader Pack · $27',
    accent: '#38bdf8',
    colorHex: 0x38bdf8,
    cover: IMG_PATHS.tunnel,
    format: 'GLSL · Three.js r169 · JS',
    pages: 'Production Shader Kit',
    tagline:
      'Drop-in Three.js GLSL ocean wave shaders, holographic book pedestal shaders, post-FX bloom & cloud textures.',
    deliverables: [
      '4-Octave Gerstner Ocean Vertex + Fresnel Fragment Shaders',
      'Holographic Scanline & Observatory Armillary Modules',
      'Dual-Pass Bloom & Chromatic Composite Pipeline',
    ],
    sampleId: 'datapack-specs',
  },
  {
    id: 'pack-aether9-spatial',
    category: 'datapacks',
    kind: 'Data Pack',
    sku: 'FMTV-DP-054',
    title: 'AETHER9 Spatial Engine & 14-Zone Architecture Pack',
    author: 'Dragon 9 Engineering',
    price: 54,
    originalPrice: 162,
    badge: 'Full Source Pack · $54',
    accent: '#f472b6',
    colorHex: 0xf472b6,
    cover: IMG_PATHS.sanctuary,
    format: 'Vite · Three.js · PWA · JSON',
    pages: 'Full Code + Blueprints',
    tagline:
      'Complete 14-Zone FlowTouch storefront source bundle, offline PWA manifest, and sidereal armillary geometry.',
    deliverables: [
      'Complete FlowTouch 14-Zone WebGL Source Bundle',
      'Installable Offline PWA Shell + PayPal Checkout Components',
      'White-Label Reskin Rights + Build Documentation',
    ],
    sampleId: 'datapack-specs',
  },
  {
    id: 'pack-geodetic-grid',
    category: 'datapacks',
    kind: 'Geodetic Data Pack',
    sku: 'FMTV-DP-018-GEO',
    title: 'Harmonic Geodetic Earth Grid & Cathie Ley-Line Data Pack',
    author: 'Harmonic Geodetic Field Lab',
    price: 18,
    originalPrice: 54,
    badge: 'Planetary Grid · $18',
    accent: '#22d3ee',
    colorHex: 0x22d3ee,
    cover: IMG_PATHS.eb2,
    format: 'JSON · TypeScript · Physics Formulas',
    pages: '10+ Planetary Nodes + Math',
    tagline:
      'Bruce Cathie 21,600 arc-minute Earth grid constants, 144,000 nm/grid-sec equations, and 10 planetary nodal coordinates.',
    deliverables: [
      'Complete GEODETIC_NODES Dataset (Auckland, Giza, Nazca, Rapa Nui, Kailash)',
      'cathiePhysics.ts Unified Field & Reciprocal Mass Equations',
      '3D Lat/Lon Spherical Projection & Observatory Telemetry Helpers',
    ],
    sampleId: 'geodetic-pack',
  },
  {
    id: 'pack-repoman-pipeline',
    category: 'datapacks',
    kind: 'RepoMan Data Pack',
    sku: 'FMTV-DP-027-REPO',
    title: 'RepoMan Sovereign Pipeline & Nonary Clock Data Pack',
    author: 'RepoMan Autonomous Agent (v2.4)',
    price: 27,
    originalPrice: 81,
    badge: 'Automation Pack · $27',
    accent: '#34d399',
    colorHex: 0x34d399,
    cover: IMG_PATHS.sov1,
    format: 'TypeScript · JSON · Shell · MD',
    pages: 'Engine + Ecosystem Registry',
    tagline:
      'Deterministic Dragon 9 Nonary Clock (S.NN.B.P), 8-interval 432 Hz Pythagorean scale, PR Triage Gate, and Ecosystem Registry.',
    deliverables: [
      'harmonicEngine.ts Pure Domain Core (Zero React/DOM dependencies)',
      'ECOSYSTEM_REGISTRY & MASTER_INDEX.md Workspace Hub Schemas',
      'Sovereign Git Sync & PR Protected-Boundary Triage Rules',
    ],
    sampleId: 'repoman-pack',
  },

  // --- SOVEREIGN SUITES & COMMERCIAL TIERS ($270 - $5400) ---
  {
    id: 'suite-creator-vault',
    category: 'suites',
    kind: 'Vault Bundle',
    sku: 'FMTV-ST-270',
    title: 'Fluid Motion Creator Vault (All eBooks + All Data Packs)',
    author: 'Fluid Motion TV Lab',
    price: 270,
    originalPrice: 540,
    badge: 'All-Access Vault · $270',
    accent: '#fbbf24',
    colorHex: 0xfbbf24,
    cover: IMG_PATHS.sov3,
    format: 'All eBooks + All Data Packs',
    pages: 'Complete Digital Vault',
    tagline:
      'Every eBook by Dr. Agonine & Fluid Motion plus all 4 Data Packs with commercial client project licensing.',
    deliverables: [
      'All 5 eBook Editions (PDF, EPUB, Audiobooks)',
      'All 4 Production Data Packs (Audio, Flora, GLSL, AETHER9)',
      'Commercial Client Usage & White-Label Rights',
    ],
    sampleId: 'dragon9-chronobiology',
  },
  {
    id: 'suite-flowtouch-studio',
    category: 'suites',
    kind: 'Studio Suite',
    sku: 'FMTV-ST-540',
    title: 'FlowTouch Spatial Studio & Biometric Shaper Suite',
    author: 'Fluid Motion TV Lab',
    price: 540,
    originalPrice: 1080,
    badge: 'Studio License · $540',
    accent: '#f59e0b',
    colorHex: 0xf59e0b,
    cover: IMG_PATHS.tunnel,
    format: 'Source + Shaper Engine + Support',
    pages: 'Full Studio Stack',
    tagline:
      'Full 3D storefront source, Honolulu biometric rider-to-shaper module (credit: Jesa), and custom shader tuning.',
    deliverables: [
      'Everything in Creator Vault ($270)',
      'Biometric Rider-to-Shaper Matcher & Surf/Bodyboard Module',
      'Custom 432 Hz Shader Theme Setup & Lab Support',
    ],
    sampleId: 'datapack-specs',
  },
  {
    id: 'suite-multizone',
    category: 'suites',
    kind: 'Production Suite',
    sku: 'FMTV-ST-810',
    title: 'Multi-Zone 14-Room Production & Media Suite',
    author: 'Fluid Motion TV Lab',
    price: 810,
    originalPrice: 1620,
    badge: 'Multi-Zone · $810',
    accent: '#c084fc',
    colorHex: 0xc084fc,
    cover: IMG_PATHS.eb3,
    format: '14-Zone Stack + Media Pipeline',
    pages: 'Production Deployment',
    tagline:
      'Expanded 14-zone commercial spatial suite with integrated theater reels, music deck, and multi-tier storefront.',
    deliverables: [
      'Full 14-Zone Spatial Complex Architecture',
      'Integrated Audio/Video Theater & Reels Pipeline',
      'Priority Feature Customizations',
    ],
    sampleId: 'sovereign-foundations',
  },
  {
    id: 'suite-regional-node',
    category: 'suites',
    kind: 'Node Kit',
    sku: 'FMTV-ST-1800',
    title: 'Regional Node & Sovereign Archive Deployment Kit',
    author: 'Dragon 9 Sovereign Node',
    price: 1800,
    originalPrice: 3600,
    badge: 'Node Tier · $1,800',
    accent: '#38bdf8',
    colorHex: 0x38bdf8,
    cover: IMG_PATHS.ferns,
    format: 'Self-Hosted Node + Full Archive',
    pages: 'Node Infrastructure',
    tagline:
      'Complete regional publishing node templates, local-first PWA archive, and full Dragon 9 hardware/tunnel docs.',
    deliverables: [
      'Full Self-Hosted Node & Cloudflare Tunnel Blueprints',
      'Complete eBook + Data Pack Redistribution Archive',
      'Dedicated Integration Onboarding',
    ],
    sampleId: 'datapack-specs',
  },
  {
    id: 'suite-enterprise',
    category: 'suites',
    kind: 'Enterprise',
    sku: 'FMTV-ST-2700',
    title: 'Enterprise Sovereign 14-Zone & Biometric Suite',
    author: 'Fluid Motion TV Lab',
    price: 2700,
    originalPrice: 5400,
    badge: 'Enterprise · $2,700',
    accent: '#f97316',
    colorHex: 0xf97316,
    cover: IMG_PATHS.sov2,
    format: 'Enterprise Source + Custom Build',
    pages: 'Enterprise Package',
    tagline:
      'Enterprise deployment of FlowTouch 3D, Web Bluetooth biometric bridging, and full organizational license.',
    deliverables: [
      'Unlimited Commercial Storefronts & Spatial Portals',
      'Web Bluetooth Biometric Sync & Custom Telemetry',
      'Direct Engineering Support Line',
    ],
    sampleId: 'dragon9-chronobiology',
  },
  {
    id: 'suite-master-compendium',
    category: 'suites',
    kind: 'Master Tier',
    sku: 'FMTV-ST-5400',
    title: 'Sovereign Master Compendium — Full Dragon 9 License',
    author: 'Dr. Agonine & Fluid Motion Collective',
    price: 5400,
    originalPrice: 10800,
    badge: 'Apex Tier · $5,400',
    accent: '#f43f5e',
    colorHex: 0xf43f5e,
    cover: IMG_PATHS.sov3,
    format: 'Complete IP & Master Archive',
    pages: 'Master Compendium',
    tagline:
      'Top harmonic tier: every Fluid Motion eBook, Data Pack, 3D WebGL engine, shader library, and lifetime updates.',
    deliverables: [
      'Complete Fluid Motion TV & Dragon 9 Master Archive',
      'Full White-Label Commercial & Studio Rights',
      'Custom Bespoke Zone & Shader Commission Included',
    ],
    sampleId: 'distinguished-thoughts',
  },
];

export const BODYBOARDS = [
  {
    id: 'bb-science-mike',
    title: 'Science Mike 7-7 PP',
    subtitle: 'Mike Stewart Signature Template · Pro Slab Edition',
    price: 540,
    accent: '#f59e0b',
  },
  {
    id: 'bb-hubboards-dubb',
    title: 'Hubboards Dubb Edition',
    subtitle: 'Jeff Hubbard High-Performance Line · All-Rounder',
    price: 270,
    accent: '#38bdf8',
  },
  {
    id: 'bb-jacob-romero',
    title: 'Jacob Romero Signature',
    subtitle: 'Honolulu Shop · NMD & Dolphin Japan + APB Legacy',
    price: 270,
    accent: '#22d3ee',
  },
];

export const ZONES = [
  { id: 1, name: 'Entrance', desc: 'Outer arrival threshold · West Coast, NZ (Tauranganui) · Zero tracking', color: 0x38bdf8, shape: 'arch' },
  { id: 2, name: 'Foyer', desc: 'Central lobby · EN/日本語 toggle & live 26×54m Dragon 9 clock', color: 0x38bdf8, shape: 'pedestal' },
  { id: 3, name: 'Elevator Bay', desc: 'Vertical lift shaft connecting coastal deck to upper Observatory', color: 0xf59e0b, shape: 'shaft' },
  { id: 4, name: 'Welcome & Viva La Resolution', desc: 'Opening declaration · Direct local MP3s · Kombucha easter egg', color: 0x22d3ee, shape: 'beacon' },
  { id: 5, name: 'Beachfront', desc: 'Tauranganui ocean horizon · 4-octave Gerstner swell & coastal deck', color: 0x0ea5e9, shape: 'wave' },
  { id: 6, name: 'Honolulu Bodyboard Shop', desc: 'Mike Stewart, Jacob Romero, Hubboards, NMD, Dolphin JP & Jesa matcher', color: 0xf59e0b, shape: 'board' },
  { id: 7, name: 'Surfboard Shop', desc: 'Twin-keel, performance thruster & long-glide hulls', color: 0x38bdf8, shape: 'board' },
  { id: 8, name: 'Cafe', desc: 'Coastal refreshments, shaved ice & herbal brews', color: 0xfbbf24, shape: 'pedestal' },
  { id: 9, name: 'Bargain Shop', desc: 'Harmonic eBooks & Data Packs $3–$54 routed to fluidmotion.tv@gmail.com', color: 0x34d399, shape: 'pedestal' },
  { id: 10, name: 'Private Shops', desc: 'Dedicated Sovereign Vault & Studio suites $270–$5,400', color: 0xf59e0b, shape: 'vault' },
  { id: 11, name: 'Music Shop', desc: '432Hz / 528Hz releases & local MP3 deck (Raw Power at 35% vol)', color: 0xa78bfa, shape: 'ring' },
  { id: 12, name: 'Library', desc: 'Dr. Agonine Distinguished Thoughts & native NZ flora data pack', color: 0x38bdf8, shape: 'monolith' },
  { id: 13, name: 'Medical Center', desc: 'Biometric recovery & coastal wellness reference modules', color: 0x2dd4bf, shape: 'beacon' },
  { id: 14, name: 'Theater', desc: 'Audio-reactive 3D stage, holographic pedestals & surf screenings', color: 0xf472b6, shape: 'stage' },
];

export const SAMPLES = {
  'distinguished-thoughts': {
    title: 'Distinguished Thoughts — Excerpt',
    author: 'By Dr. Agonine',
    body: `I. ON SOVEREIGN RHYTHM & THE COASTLINE

Stand at Tauranganui before dawn breaks over the Tasman swell and listen closely: the ocean does not measure itself in sixty-minute quarters of corporate urgency. It moves in long-period sets, harmonic troughs, and brief, electric moments of convergence.

To build sovereign media is to refuse the frantic cadence of feed algorithms. Every creative work—whether an essay written by oil lamp or a WebGL shader compiled at 432 Hz—carries the temporal signature of the hand that shaped it.

II. THE PYTHAGOREAN ANCHOR (432 Hz / 528 Hz)

When sound and geometry share rational proportions, friction disappears. In the Dragon 9 studio, we tune our visual oscillations to the same ratios that calm the nervous system, letting the viewer rest inside the frame rather than flee from it.`,
  },
  'dragon9-chronobiology': {
    title: 'The Fluid Motion of the Future — Ch. 01: The Dragon 9 Framework',
    author: 'Fluid Motion Research Collective',
    body: `The number 54 is not an arbitrary aesthetic whim; it is a profound harmonic intersection of human neurobiology and sacred geometry.

In biological terms, the human prefrontal cortex can sustain peak attentional vigilance for roughly 48 to 54 minutes before dopamine depletion prompts attentional drift. By establishing the Dragon 9 Hour—54 minutes of concentrated execution partitioned into nine 6-minute micro-flows, separated by twin 18-minute Apex windows centered at midday (11:51–12:09) and midnight (23:51–00:09)—we achieve continuous, non-fatiguing momentum:

1. Minute 00–06: Vector Ignition (Zero-friction entry)
2. Minute 06–30: Deep Core Synthesis (Uninterrupted logic construction)
3. Minute 30–48: Kinetic Expansion (High-velocity iteration)
4. Minute 48–54: Convergence & Seal (Tying loose threads)
5. Twin 18-Minute Apex Buffers: Total biological recalibration.`,
  },
  'sovereign-foundations': {
    title: 'Guide to Sovereign Media Vol. 1 — Digital Foundations',
    author: 'Fluid Motion Research Collective',
    body: `CHAPTER 01: OWNING YOUR TRANSMISSION

Why rent your audience from platforms that throttle reach on a whim? A sovereign publication needs only three primitives:
1. A static, zero-tracker storefront you control (HTML5 + ES Modules + WebGL).
2. DRM-free digital deliverables (PDF, EPUB, JSON/GLSL Data Packs, local MP3 masters) that survive offline forever.
3. Direct settlement to your own verified payment endpoint—zero middleman take-rates, instant order provenance, and cryptographic ledger receipts.

When your storefront runs offline as an installable PWA and renders at 60fps in pure WebGL, your catalog becomes an enduring digital territory.`,
  },
  'datapack-specs': {
    title: 'Data Packs — Technical Manifest & Contents',
    author: 'Dragon 9 Engineering & Media Lab',
    body: `Every Fluid Motion Data Pack ships as a clean, DRM-free archive ready for immediate drop-in integration:

• 432 Hz / 528 Hz Audio & Frequency Pack ($9): Local master MP3s (Raw Power, Dawn), Pythagorean ratio lookup tables (CSV/JSON), and LocalAudioShaderBus FFT configuration.
• Tauranganui & Native NZ Flora Pack ($18): Structured botanical & medicinal JSON/Markdown dataset plus exact 26×54m + twin 18m Apex solar day telemetry formulas.
• FlowTouch GLSL Shader & Ocean Pack ($27): Production Three.js r169 4-octave Gerstner ocean shaders, holographic book pedestal shaders, procedural cloud/surface textures, and dual-pass bloom compositor.
• AETHER9 Spatial Engine Pack ($54): Complete 14-zone topology, Observatory Sidereal Armillary math, and offline PWA storefront source.`,
  },
  'super-puff': {
    title: "Super Puff Tells the Time: It's Dragon 9 — Excerpt",
    author: "Leo's Sovereign 3D Book · Fluid Motion TV",
    downloadName: 'super-puff-dragon9-preview.json',
    body: `Meet Super Puff, the coastal timekeeper of Tauranganui!
Instead of rushing through twenty-four 60-minute hours, Super Puff follows the 26 x 54-minute Dragon 9 solar day:
- Thirteen 54-minute morning hours from 00:09 to 11:51
- Midday Apex breather (11:51 to 12:09 — 18 minutes of pure stillness)
- Thirteen 54-minute afternoon hours from 12:09 to 23:51
- Midnight Apex breather (23:51 to 00:09 — 18 minutes under the stars)`,
  },
  'geodetic-pack': {
    title: 'Harmonic Geodetic Earth Grid — Manifest & Constants',
    author: 'Harmonic Geodetic Field Lab (cathiePhysics)',
    downloadName: 'cathie-geodetic-sample.json',
    body: `GEODETIC GRID CONSTANTS:
- Circle Arc Minutes: 21,600 (360 deg x 60 min)
- Earth Harmonic Radius: 3,437.74677 nautical miles
- Cathie Grid Ratio: 9 / 8 (97,200 grid seconds / solar day)
- Vacuum Light Grid Speed: 144,000 nm / grid-sec (Surface: 143,795.77)

INCLUDED PLANETARY NODES:
1. West Coast, NZ (Tauranganui) [-37.47, 174.71] · 432 Hz
2. Auckland / Pukekohe Nexus [-37.20, 174.90] · 144 Hz
3. Great Pyramid of Giza [29.9792, 31.1342] · 432 Hz
4. Bermuda Triangle [25.00, -71.00] · 288 Hz
5. Dragons Triangle [25.00, 137.00] · 288 Hz
6. Stonehenge [51.1789, -1.8262] · 216 Hz
7. Nazca Plateau [-14.73, -75.13] · 144 Hz
8. Easter Island (Rapa Nui) [-27.1127, -109.3497] · 360 Hz`,
  },
  'repoman-pack': {
    title: 'RepoMan Sovereign Pipeline & Nonary Clock — Manifest',
    author: 'RepoMan Autonomous Agent (v2.4.0-dragon9)',
    downloadName: 'repoman-nonary-sample.json',
    body: `PURE DOMAIN CORE (harmonicEngine):
- Base Frequency: 432 Hz Pythagorean Tuning
- Pythagorean Scale: 432 (1:1), 486 (9:8), 546.75 (81:64), 576 (4:3), 648 (3:2), 729 (27:16), 820.125 (243:128), 864 (2:1)
- Nonary Clock Format: S.NN.B.P (9 sectors x 81 nonads x 9 beats x 9 pulses per 86,400,000 ms solar day)
- Protected Boundary Gate: Guards CNAME, .nojekyll, vault.json, INDEX.JSON, manifest_*.json, and .mp3 masters against accidental overwrite.`,
  },
};

export function buildPayPalSingleUrl({ itemName, amount, sku, customerEmail = '' }) {
  const params = new URLSearchParams({
    cmd: '_xclick',
    business: PAYPAL_BUSINESS,
    item_name: sku ? `${itemName} [${sku}]` : itemName,
    amount: Number(amount).toFixed(2),
    currency_code: 'USD',
    no_shipping: '1',
    no_note: '0',
  });
  if (customerEmail) {
    params.set('custom', customerEmail);
  }
  return `https://www.paypal.com/cgi-bin/webscr?${params.toString()}`;
}

export function buildPayPalCartUrl(items, customerEmail = '') {
  if (!items || items.length === 0) return '#';
  if (items.length === 1 && (items[0].qty || 1) === 1) {
    return buildPayPalSingleUrl({
      itemName: items[0].title,
      amount: items[0].price,
      sku: items[0].sku,
      customerEmail,
    });
  }
  const params = new URLSearchParams({
    cmd: '_cart',
    upload: '1',
    business: PAYPAL_BUSINESS,
    currency_code: 'USD',
    no_shipping: '1',
  });
  if (customerEmail) {
    params.set('custom', customerEmail);
  }
  items.forEach((item, idx) => {
    const n = idx + 1;
    params.set(`item_name_${n}`, item.sku ? `${item.title} [${item.sku}]` : item.title);
    params.set(`amount_${n}`, Number(item.price).toFixed(2));
    params.set(`quantity_${n}`, String(item.qty || 1));
  });
  return `https://www.paypal.com/cgi-bin/webscr?${params.toString()}`;
}

export function buildMailtoOrderUrl(items, total, customerEmail, orderId) {
  const lines = items.map(
    (it) => `- ${it.title} (${it.sku || it.id}) x${it.qty || 1} — US$${(it.price * (it.qty || 1)).toFixed(2)}`
  );
  const subject = encodeURIComponent(`Fluid Motion TV Order [${orderId}] — US$${total.toFixed(2)}`);
  const body = encodeURIComponent(
    `Hello Fluid Motion TV,\n\nOrder Reference: ${orderId}\nDelivery Email: ${customerEmail || '(enter your email)'}\nTotal: US$${total.toFixed(2)}\n\nItems:\n${lines.join('\n')}\n\nPlease deliver digital eBooks / Data Packs & Deniro 9 confirmation to my email.\n`
  );
  return `mailto:${PAYPAL_BUSINESS}?subject=${subject}&body=${body}`;
}
