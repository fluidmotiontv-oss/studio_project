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
  <title>Fluid Motion — 3D Christmas Specials &amp; Storefront</title>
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

marker = "<!-- FMTV_CHRISTMAS_SPECIALS_SHOWCASE -->"
if marker not in html:
    snippet = f"""{marker}
<style id="fmtv-xmas-style">
  #fmtv-xmas-panel {{
    position: fixed;
    top: 14px;
    right: 14px;
    z-index: 33;
    width: 300px;
    max-width: calc(100vw - 28px);
    background: rgba(8, 15, 28, 0.9);
    border: 1px solid rgba(52, 211, 153, 0.5);
    border-radius: 10px;
    padding: 12px 14px;
    color: #f8fafc;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 12px;
    backdrop-filter: blur(8px);
  }}
  #fmtv-xmas-panel h3 {{
    margin: 0 0 6px 0;
    font-size: 13px;
    color: #34d399;
  }}
  #fmtv-xmas-panel .fmtv-xmas-desc {{
    color: #cbd5e1;
    font-size: 11px;
    line-height: 1.38;
    margin-bottom: 8px;
  }}
  #fmtv-xmas-panel .fmtv-xmas-row {{
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    align-items: center;
  }}
  #fmtv-xmas-panel button, #fmtv-xmas-panel a.fmtv-xmas-buy {{
    background: rgba(52, 211, 153, 0.18);
    border: 1px solid rgba(52, 211, 153, 0.55);
    color: #ecfdf5;
    border-radius: 6px;
    padding: 5px 9px;
    font-size: 11px;
    cursor: pointer;
    text-decoration: none;
  }}
  #fmtv-xmas-panel button:hover, #fmtv-xmas-panel a.fmtv-xmas-buy:hover {{
    background: rgba(52, 211, 153, 0.34);
  }}
</style>
<div id="fmtv-xmas-panel" aria-label="Christmas Specials Showcase">
  <h3>Christmas Specials · Harmonic Editions</h3>
  <div class="fmtv-xmas-desc" id="fmtv-xmas-detail"></div>
  <div class="fmtv-xmas-row">
    <button type="button" id="fmtv-xmas-prev">Prev Special</button>
    <button type="button" id="fmtv-xmas-next">Next Special</button>
    <a class="fmtv-xmas-buy" id="fmtv-xmas-link" href="mailto:fluidmotion.tv@gmail.com">Claim Special</a>
  </div>
</div>
<script type="module">
  import * as THREE from './js/three.module.js';
  import {{ LocalAudioShaderBus }} from './js/audio-shader-bus.js';

  const XMAS_SPECIALS = [
    {{
      tier: '$9',
      name: 'Summer Solstice Surf & Sound Card',
      note: 'Festive holographic edition · West Coast NZ & 432Hz audio bundle',
      color: 0x34d399
    }},
    {{
      tier: '$18',
      name: 'Holiday Codex & Distinguished Thoughts',
      note: 'Seasonal edition · Dr. Agonine notes & coastal horizon visuals',
      color: 0xfbbf24
    }},
    {{
      tier: '$54',
      name: 'Creator Holiday Spatial Bundle',
      note: 'Holographic pedestal + shader studio guide for creators',
      color: 0x38bdf8
    }},
    {{
      tier: '$540',
      name: 'Grand Holiday Compendium Edition',
      note: 'Full multi-zone edition across all 14 Fluid Motion zones',
      color: 0xf43f5e
    }}
  ];

  const xmasCanvas = document.createElement('canvas');
  xmasCanvas.id = 'fmtv-xmas-canvas';
  xmasCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:16;';
  document.body.appendChild(xmasCanvas);

  const renderer = new THREE.WebGLRenderer({{ canvas: xmasCanvas, alpha: true, antialias: true }});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 1.5, 6.8);
  camera.lookAt(0, 0.8, 0);

  const bus = new LocalAudioShaderBus(256);
  bus.attachByIds(['rawPowerAudio', 'dawnAudio']);

  const uniforms = {{
    uTime: bus.uniforms.uTime,
    uBass: bus.uniforms.uBass,
    uHigh: bus.uniforms.uHigh,
    uColor: {{ value: new THREE.Color(XMAS_SPECIALS[0].color) }}
  }};

  const beaconMat = new THREE.ShaderMaterial({{
    uniforms,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform float uBass;
      varying vec2 vUv;
      void main() {{
        vUv = uv;
        vec3 p = position * (1.0 + sin(uTime * 3.0 + position.y * 4.0) * 0.04 + uBass * 0.14);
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
        float pulse = 0.55 + 0.35 * sin(uTime * 6.0 + vUv.y * 12.0) + uBass * 0.4 + uHigh * 0.25;
        vec3 warmAccent = vec3(1.0, 0.88, 0.55);
        vec3 col = mix(uColor, warmAccent, clamp(uHigh * 0.4 + 0.15, 0.0, 0.65));
        gl_FragColor = vec4(col * (1.0 + uBass * 0.6), clamp(pulse * 0.55, 0.08, 0.85));
      }}
    `
  }});

  // Festive crystalline star/orb above the showcase stage
  const holidayStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 1), beaconMat);
  holidayStar.position.set(0, 2.35, -0.5);
  scene.add(holidayStar);

  const detailEl = document.getElementById('fmtv-xmas-detail');
  const linkEl = document.getElementById('fmtv-xmas-link');
  const prevBtn = document.getElementById('fmtv-xmas-prev');
  const nextBtn = document.getElementById('fmtv-xmas-next');

  let cur = 0;
  function showSpecial(i) {{
    cur = (i + XMAS_SPECIALS.length) % XMAS_SPECIALS.length;
    const sp = XMAS_SPECIALS[cur];
    uniforms.uColor.value.setHex(sp.color);
    detailEl.textContent = `${{sp.name}} (${{sp.tier}}) · ${{sp.note}} · Direct order: fluidmotion.tv@gmail.com`;
    const subj = encodeURIComponent(`Christmas Special [${{sp.tier}}]: ${{sp.name}}`);
    const body = encodeURIComponent(`Hi Fluid Motion TV,\n\nI would like to claim the Christmas Special: ${{sp.name}} (${{sp.tier}}).\n`);
    linkEl.href = `mailto:fluidmotion.tv@gmail.com?subject=${{subj}}&body=${{body}}`;
    linkEl.textContent = `Claim (${{sp.tier}})`;
  }}

  prevBtn.addEventListener('click', () => showSpecial(cur - 1));
  nextBtn.addEventListener('click', () => showSpecial(cur + 1));
  showSpecial(0);

  window.addEventListener('resize', () => {{
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }});

  const t0 = performance.now();
  let prev = t0;
  function renderLoop(now) {{
    requestAnimationFrame(renderLoop);
    const dt = Math.min(0.05, (now - prev) / 1000);
    const elapsed = (now - t0) / 1000;
    prev = now;
    const u = bus.update(elapsed, dt);
    holidayStar.rotation.y = elapsed * 0.7 + u.uBass.value * 1.1;
    holidayStar.rotation.z = Math.sin(elapsed * 1.6) * 0.25;
    holidayStar.scale.setScalar(1.0 + u.uBass.value * 0.25);
    renderer.render(scene, camera);
  }}
  requestAnimationFrame(renderLoop);
</script>
"""
    if "</body>" in html:
        html = html.replace("</body>", snippet + "\n</body>", 1)
    else:
        html += "\n" + snippet
    with open(path, "w", encoding="utf-8") as f:
        f.write(html)
    print("Added Christmas Specials showcase to studio_project/webgl.html")
else:
    print("Christmas Specials showcase already present in studio_project/webgl.html")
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
  git commit -m 'Add Christmas Specials showcase and audio-reactive holiday star to webgl.html'
fi
git push origin main

echo "=== Live GitHub Pages Check ==="
for p in "" "webgl.html" "js/three.module.js" "js/audio-shader-bus.js"; do
  u="https://fluidmotiontv.site/$p"
  echo "--- $u ---"
  curl -m 10 -sI "$u?t=$(date +%s)" | grep -iE "^HTTP/|content-type:|content-length:|last-modified:" || true
done
echo "DONE."
