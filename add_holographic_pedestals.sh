#!/usr/bin/env bash
set -euo pipefail

cd "$HOME"

mkdir -p "$HOME/studio_project/js" "$HOME/unified-studio/js" "$HOME/js"

STUDIO_GL="$HOME/studio_project/webgl.html"
ROOT_GL="$HOME/webgl.html"

if [ ! -f "$STUDIO_GL" ]; then
  if [ -f "$ROOT_GL" ]; then
    cp "$ROOT_GL" "$STUDIO_GL"
  else
    cat << 'HTML' > "$STUDIO_GL"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Fluid Motion — 3D Holographic Storefront</title>
  <style>
    html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background: #041322; color: #f8fafc; font-family: system-ui, -apple-system, sans-serif; }
    #fmtv-audio-bar { position: fixed; top: 12px; left: 12px; z-index: 35; display: flex; gap: 10px; flex-wrap: wrap; align-items: center; background: rgba(8, 15, 28, 0.85); border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 8px; padding: 8px 12px; font-size: 12px; }
    #fmtv-audio-bar audio { height: 28px; max-width: 220px; }
  </style>
</head>
<body>
  <div id="fmtv-audio-bar">
    <span>Raw Power:</span>
    <audio id="rawPowerAudio" controls preload="none" src="./audio/raw-power.mp3"></audio>
    <span>Dawn:</span>
    <audio id="dawnAudio" controls preload="none" src="./audio/dawn1music.mp3"></audio>
  </div>
</body>
</html>
HTML
  fi
fi

if [ ! -f "$HOME/studio_project/js/audio-shader-bus.js" ]; then
  cat << 'JS' > "$HOME/studio_project/js/audio-shader-bus.js"
export class LocalAudioShaderBus {
  constructor(fftSize = 256) {
    this.fftSize = fftSize;
    this.ctx = null;
    this.analyser = null;
    this.data = new Uint8Array(fftSize / 2);
    this.connected = new WeakSet();
    this.uniforms = {
      uTime: { value: 0 },
      uBass: { value: 0 },
      uMid: { value: 0 },
      uHigh: { value: 0 },
      uEnergy: { value: 0 },
      uActive: { value: 0 }
    };
  }
  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = this.fftSize;
      this.analyser.smoothingTimeConstant = 0.82;
      this.data = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }
  attachAudioElement(audioEl) {
    if (!audioEl || this.connected.has(audioEl)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.analyser) return;
    try {
      const src = ctx.createMediaElementSource(audioEl);
      src.connect(this.analyser);
      this.connected.add(audioEl);
    } catch (_) {}
  }
  attachByIds(ids = ["rawPowerAudio", "dawnAudio"]) {
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) {
        this.attachAudioElement(el);
        el.addEventListener("play", () => this.attachAudioElement(el), { passive: true });
      }
    }
  }
  avgRange(startRatio, endRatio) {
    const len = this.data.length;
    const s = Math.max(0, Math.floor(len * startRatio));
    const e = Math.min(len, Math.max(s + 1, Math.floor(len * endRatio)));
    let sum = 0;
    for (let i = s; i < e; i++) sum += this.data[i];
    return sum / ((e - s) * 255);
  }
  update(elapsedSeconds, dtSeconds = 0.016) {
    this.uniforms.uTime.value = elapsedSeconds;
    const playing =
      this.ctx &&
      this.ctx.state === "running" &&
      this.analyser &&
      Array.from(document.querySelectorAll("audio")).some((a) => !a.paused && !a.ended);
    if (playing) {
      this.analyser.getByteFrequencyData(this.data);
      const bass = this.avgRange(0.0, 0.14);
      const mid = this.avgRange(0.14, 0.5);
      const high = this.avgRange(0.5, 0.95);
      const energy = bass * 0.5 + mid * 0.3 + high * 0.2;
      this.uniforms.uBass.value += (bass - this.uniforms.uBass.value) * 0.35;
      this.uniforms.uMid.value += (mid - this.uniforms.uMid.value) * 0.35;
      this.uniforms.uHigh.value += (high - this.uniforms.uHigh.value) * 0.35;
      this.uniforms.uEnergy.value += (energy - this.uniforms.uEnergy.value) * 0.35;
      this.uniforms.uActive.value += (1.0 - this.uniforms.uActive.value) * 0.15;
    } else {
      const decay = Math.exp(-dtSeconds * 4.0);
      this.uniforms.uBass.value *= decay;
      this.uniforms.uMid.value *= decay;
      this.uniforms.uHigh.value *= decay;
      this.uniforms.uEnergy.value *= decay;
      this.uniforms.uActive.value *= decay;
    }
    return this.uniforms;
  }
}
JS
fi

python3 - "$STUDIO_GL" << 'PY'
import sys

path = sys.argv[1]
with open(path, "r", encoding="utf-8") as f:
    html = f.read()

marker = "<!-- FMTV_3D_HOLOGRAPHIC_PEDESTALS_3_TO_5400 -->"
if marker not in html:
    block = f"""{marker}
<style id="fmtv-pedestal-hud-style">
  #fmtv-pedestal-hud {{
    position: fixed;
    right: 14px;
    bottom: 14px;
    z-index: 32;
    width: 310px;
    max-width: calc(100vw - 28px);
    background: rgba(8, 15, 28, 0.88);
    border: 1px solid rgba(56, 189, 248, 0.45);
    border-radius: 10px;
    padding: 12px 14px;
    color: #e2e8f0;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 12px;
    backdrop-filter: blur(8px);
  }}
  #fmtv-pedestal-hud h3 {{
    margin: 0 0 6px 0;
    font-size: 13px;
    color: #38bdf8;
  }}
  #fmtv-pedestal-hud select {{
    width: 100%;
    background: rgba(15, 23, 42, 0.92);
    color: #f8fafc;
    border: 1px solid rgba(56, 189, 248, 0.4);
    border-radius: 6px;
    padding: 6px 8px;
    font-size: 11px;
    margin-bottom: 8px;
  }}
  #fmtv-pedestal-hud .fmtv-ped-meta {{
    color: #cbd5e1;
    font-size: 11px;
    line-height: 1.38;
    margin-bottom: 8px;
  }}
  #fmtv-pedestal-hud .fmtv-ped-row {{
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
  }}
  #fmtv-pedestal-hud button, #fmtv-pedestal-hud a.fmtv-ped-order {{
    background: rgba(56, 189, 248, 0.18);
    border: 1px solid rgba(56, 189, 248, 0.55);
    color: #f8fafc;
    border-radius: 6px;
    padding: 5px 9px;
    font-size: 11px;
    cursor: pointer;
    text-decoration: none;
  }}
  #fmtv-pedestal-hud button:hover, #fmtv-pedestal-hud a.fmtv-ped-order:hover {{
    background: rgba(56, 189, 248, 0.34);
  }}
</style>
<div id="fmtv-pedestal-hud" aria-label="3D Holographic Book Pedestals (\$3 to \$5,400)">
  <h3>Holographic Book Pedestals ($3 – $5,400)</h3>
  <select id="fmtv-tier-select" aria-label="Select Harmonic Book Tier"></select>
  <div class="fmtv-ped-meta" id="fmtv-ped-summary"></div>
  <div class="fmtv-ped-row">
    <button type="button" id="fmtv-ped-prev">Prev</button>
    <button type="button" id="fmtv-ped-next">Next</button>
    <a class="fmtv-ped-order" id="fmtv-ped-buy" href="mailto:fluidmotion.tv@gmail.com">Order Direct</a>
  </div>
</div>
<script type="module">
  import * as THREE from './js/three.module.js';
  import {{ LocalAudioShaderBus }} from './js/audio-shader-bus.js';

  const HARMONIC_BOOKS = [
    {{ tier: '$3', title: 'Spark Note Edition', desc: 'Entry holographic pocket folio · Harmonic Tier $3', color: 0x34d399 }},
    {{ tier: '$9', title: 'Harmonic Codex I', desc: '432Hz / 528Hz & Dragon 9 field notes · Harmonic Tier $9', color: 0x38bdf8 }},
    {{ tier: '$18', title: 'Distinguished Thoughts', desc: 'Dr. Agonine reflections & West Coast NZ notes · Harmonic Tier $18', color: 0x22d3ee }},
    {{ tier: '$27', title: 'Coastal & Swell Almanac', desc: 'Ocean observation & wave harmonics · Harmonic Tier $27', color: 0x60a5fa }},
    {{ tier: '$54', title: 'Spatial & Mesh Manual', desc: 'Local-first 3D storefronts & WebGL shaders · Harmonic Tier $54', color: 0xa78bfa }},
    {{ tier: '$108', title: 'Observatory Star Atlas', desc: 'Sidereal alignment & armillary geometry · Harmonic Tier $108', color: 0xc084fc }},
    {{ tier: '$216', title: 'Botanical & Flora Ledger', desc: 'Native flora & acoustic study edition · Harmonic Tier $216', color: 0x2dd4bf }},
    {{ tier: '$540', title: 'Studio & Shader Monograph', desc: 'Full 3D scene & audio shader architecture · Harmonic Tier $540', color: 0xfbbf24 }},
    {{ tier: '$1,080', title: 'Collector Folio Volume', desc: 'Extended edition across all 14 zones · Harmonic Tier $1,080', color: 0xf59e0b }},
    {{ tier: '$2,700', title: 'Archival Suite Edition', desc: 'Complete spatial & creative library bundle · Harmonic Tier $2,700', color: 0xf97316 }},
    {{ tier: '$5,400', title: 'Sovereign Master Compendium', desc: 'Full Dragon 9 & Fluid Motion book suite · Harmonic Tier $5,400', color: 0xf43f5e }}
  ];

  const pedCanvas = document.createElement('canvas');
  pedCanvas.id = 'fmtv-pedestal-canvas';
  pedCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:14;';
  document.body.appendChild(pedCanvas);

  const renderer = new THREE.WebGLRenderer({{ canvas: pedCanvas, alpha: true, antialias: true }});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.set(0, 1.8, 7.6);
  camera.lookAt(0, 0.7, 0);

  const bus = new LocalAudioShaderBus(256);
  bus.attachByIds(['rawPowerAudio', 'dawnAudio']);

  const uniforms = {{
    uTime: bus.uniforms.uTime,
    uBass: bus.uniforms.uBass,
    uMid: bus.uniforms.uMid,
    uHigh: bus.uniforms.uHigh,
    uColor: {{ value: new THREE.Color(HARMONIC_BOOKS[1].color) }}
  }};

  const holoShaderMat = new THREE.ShaderMaterial({{
    uniforms,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform float uBass;
      uniform float uMid;
      varying vec2 vUv;
      void main() {{
        vUv = uv;
        vec3 p = position;
        float shimmer = sin(p.y * 14.0 - uTime * 4.2) * (0.02 + uMid * 0.05);
        p.x += shimmer + cos(p.x * 6.0 + uTime * 2.5) * uBass * 0.04;
        p.z += sin(p.z * 6.0 - uTime * 2.5) * uBass * 0.04;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }}
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBass;
      uniform float uHigh;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {{
        float scan = 0.62 + 0.38 * sin(vUv.y * 54.0 - uTime * 8.5);
        float rim = smoothstep(0.0, 0.22, vUv.x) * smoothstep(1.0, 0.78, vUv.x);
        float glow = 0.45 + uBass * 0.45 + uHigh * 0.25;
        vec3 col = mix(uColor, vec3(0.95, 0.99, 1.0), clamp(uHigh * 0.35 + uBass * 0.25, 0.0, 0.6));
        gl_FragColor = vec4(col * (1.0 + uBass * 0.75), clamp(scan * (0.3 + 0.7 * rim) * glow, 0.1, 0.92));
      }}
    `
  }});

  // Build 3 pedestal stations across the showcase stage
  const stations = [];
  const xOffsets = [-2.3, 0, 2.3];
  xOffsets.forEach((xPos, i) => {{
    const grp = new THREE.Group();
    const isCenter = i === 1;
    grp.position.set(xPos, isCenter ? 0.15 : -0.15, isCenter ? 0.6 : -0.8);

    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 1.02, 0.32, 32),
      new THREE.MeshBasicMaterial({{ color: 0x0f172a, transparent: true, opacity: 0.78 }})
    );
    base.position.y = -0.35;
    grp.add(base);

    const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1.0, 48), holoShaderMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.18;
    grp.add(ring);

    const book = new THREE.Mesh(
      new THREE.BoxGeometry(isCenter ? 1.25 : 0.96, isCenter ? 1.72 : 1.35, 0.24, 10, 20, 4),
      holoShaderMat
    );
    book.position.y = isCenter ? 0.85 : 0.66;
    grp.add(book);

    scene.add(grp);
    stations.push({{ grp, book, ring, isCenter }});
  }});

  const selectEl = document.getElementById('fmtv-tier-select');
  const summaryEl = document.getElementById('fmtv-ped-summary');
  const buyEl = document.getElementById('fmtv-ped-buy');
  const prevBtn = document.getElementById('fmtv-ped-prev');
  const nextBtn = document.getElementById('fmtv-ped-next');

  HARMONIC_BOOKS.forEach((item, index) => {{
    const opt = document.createElement('option');
    opt.value = String(index);
    opt.textContent = `${{item.tier}} — ${{item.title}}`;
    selectEl.appendChild(opt);
  }});

  let activeIdx = 1; // Default to $9 Harmonic Codex I
  function selectBook(i) {{
    activeIdx = (i + HARMONIC_BOOKS.length) % HARMONIC_BOOKS.length;
    const item = HARMONIC_BOOKS[activeIdx];
    selectEl.value = String(activeIdx);
    uniforms.uColor.value.setHex(item.color);
    summaryEl.textContent = `${{item.title}} (${{item.tier}}) · ${{item.desc}} · Order via fluidmotion.tv@gmail.com`;
    const subj = encodeURIComponent(`Fluid Motion Book Order [${{item.tier}}]: ${{item.title}}`);
    const body = encodeURIComponent(`Hello Fluid Motion TV,\n\nI would like to order: ${{item.title}} (${{item.tier}}).\n`);
    buyEl.href = `mailto:fluidmotion.tv@gmail.com?subject=${{subj}}&body=${{body}}`;
    buyEl.textContent = `Order ${{item.tier}}`;
  }}

  selectEl.addEventListener('change', () => selectBook(parseInt(selectEl.value, 10) || 0));
  prevBtn.addEventListener('click', () => selectBook(activeIdx - 1));
  nextBtn.addEventListener('click', () => selectBook(activeIdx + 1));
  selectBook(activeIdx);

  window.addEventListener('resize', () => {{
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }});

  const t0 = performance.now();
  let prev = t0;
  function animate(now) {{
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - prev) / 1000);
    const elapsed = (now - t0) / 1000;
    prev = now;

    const u = bus.update(elapsed, dt);
    const bass = u.uBass.value;
    const mid = u.uMid.value;

    stations.forEach((st, idx) => {{
      const baseScale = st.isCenter ? 1.0 : 0.86;
      const pulse = baseScale + bass * (st.isCenter ? 0.16 : 0.10);
      st.book.scale.set(pulse, 1.0 + mid * 0.08, pulse);
      st.book.rotation.y = elapsed * (0.5 + idx * 0.15) + bass * 0.9;
      st.book.position.y = (st.isCenter ? 0.85 : 0.66) + Math.sin(elapsed * 2.1 + idx) * 0.07 + bass * 0.12;
      st.ring.scale.setScalar(1.0 + bass * 0.2);
    }});

    renderer.render(scene, camera);
  }}
  requestAnimationFrame(animate);
</script>
"""
    if "</body>" in html:
        html = html.replace("</body>", block + "\n</body>", 1)
    else:
        html += "\n" + block
    with open(path, "w", encoding="utf-8") as f:
        f.write(html)
    print("Added 3D holographic book pedestals (\$3 to \$5,400) to studio_project/webgl.html")
else:
    print("3D holographic book pedestals block already present in studio_project/webgl.html")
PY

cp "$HOME/studio_project/js/audio-shader-bus.js" "$HOME/js/audio-shader-bus.js"
cp "$HOME/studio_project/js/audio-shader-bus.js" "$HOME/unified-studio/js/audio-shader-bus.js"
if [ -f "$HOME/js/three.module.js" ]; then
  cp "$HOME/js/three.module.js" "$HOME/unified-studio/js/three.module.js"
fi
cp "$STUDIO_GL" "$ROOT_GL"
cp "$STUDIO_GL" "$HOME/unified-studio/index.html"

echo "=== SHA-256 sync check ==="
sha256sum "$STUDIO_GL" "$ROOT_GL" "$HOME/unified-studio/index.html"

cd "$HOME"
git add webgl.html studio_project/webgl.html js/audio-shader-bus.js studio_project/js/audio-shader-bus.js unified-studio/
if git diff --cached --quiet; then
  echo "No staged changes to commit."
else
  git commit -m "Add 3D holographic book pedestals (\$3 to \$5,400) routed to fluidmotion.tv@gmail.com"
fi
git push origin main

echo "=== Live GitHub Pages Check ==="
for p in "" "webgl.html" "js/three.module.js" "js/audio-shader-bus.js"; do
  u="https://fluidmotiontv.site/$p"
  echo "--- $u ---"
  curl -m 10 -sI "$u?t=$(date +%s)" | grep -iE "^HTTP/|content-type:|content-length:|last-modified:" || true
done
echo "DONE."
