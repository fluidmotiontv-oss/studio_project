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
  <title>Fluid Motion — 3D Spatial &amp; Observatory Experience</title>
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

cat << 'JS' > "$HOME/studio_project/js/observatory-armillary.js"
import * as THREE from './three.module.js';

export function computeLocalSiderealTimeDeg(dateObj, lonDeg) {
  const jd = dateObj.getTime() / 86400000 + 2440587.5;
  const d = jd - 2451545.0;
  let gmst = 280.46061837 + 360.98564736629 * d;
  gmst = ((gmst % 360) + 360) % 360;
  return (((gmst + lonDeg) % 360) + 360) % 360;
}

export function formatDegToHMS(deg) {
  const totalHours = ((((deg % 360) + 360) % 360) / 360) * 24;
  const h = Math.floor(totalHours);
  const remMin = (totalHours - h) * 60;
  const m = Math.floor(remMin);
  const s = Math.floor((remMin - m) * 60);
  return `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}

export function computeStarTelemetry(dateObj, latDeg, lonDeg) {
  const lstDeg = computeLocalSiderealTimeDeg(dateObj, lonDeg);
  const raDeg = 83.82;
  const decRad = THREE.MathUtils.degToRad(-5.39);
  const latRad = THREE.MathUtils.degToRad(latDeg);
  const haDeg = ((lstDeg - raDeg + 540) % 360) - 180;
  const haRad = THREE.MathUtils.degToRad(haDeg);

  const sinAlt =
    Math.sin(latRad) * Math.sin(decRad) +
    Math.cos(latRad) * Math.cos(decRad) * Math.cos(haRad);
  const altDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(sinAlt, -1, 1)));

  const cosAzNum = Math.sin(decRad) - Math.sin(latRad) * sinAlt;
  const cosAzDen = Math.cos(latRad) * Math.cos(THREE.MathUtils.degToRad(altDeg)) || 1e-6;
  let azDeg = THREE.MathUtils.radToDeg(
    Math.acos(THREE.MathUtils.clamp(cosAzNum / cosAzDen, -1, 1))
  );
  if (Math.sin(haRad) > 0) {
    azDeg = 360 - azDeg;
  }

  return {
    lstDeg,
    lstHMS: formatDegToHMS(lstDeg),
    haDeg,
    altDeg,
    azDeg
  };
}

export function buildObservatoryAndArmillary(scene, audioUniforms) {
  const root = new THREE.Group();
  root.name = 'fmtv_observatory_armillary';
  root.position.set(0, 12.5, -10);

  const deckMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.6, 0.28, 48),
    new THREE.MeshBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.78 })
  );
  deckMesh.position.y = -2.2;
  root.add(deckMesh);

  const deckRim = new THREE.Mesh(
    new THREE.RingGeometry(4.15, 4.35, 64),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
  );
  deckRim.rotation.x = -Math.PI / 2;
  deckRim.position.y = -2.04;
  root.add(deckRim);

  // Vertical lift guide rail from lower deck toward upper observatory
  const liftRail = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 13.5, 16),
    new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 })
  );
  liftRail.position.set(3.2, -8.8, 3.2);
  root.add(liftRail);

  const armillaryGroup = new THREE.Group();
  armillaryGroup.position.y = 0.4;
  root.add(armillaryGroup);

  const makeRing = (radius, tube, colorHex, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(
      new THREE.TorusGeometry(radius, tube, 16, 96),
      new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.85 })
    );
    m.rotation.set(rx, ry, rz);
    return m;
  };

  const outerMeridian = makeRing(2.15, 0.028, 0xf59e0b, 0, Math.PI / 2, 0);
  const equatorialRing = makeRing(1.92, 0.024, 0x38bdf8, Math.PI / 2, 0, 0);
  const eclipticRing = makeRing(1.68, 0.022, 0xa78bfa, 0.41, 0.2, 0.15);
  const innerDeclination = makeRing(1.38, 0.018, 0x22d3ee, 0, 0.65, 0.35);

  armillaryGroup.add(outerMeridian, equatorialRing, eclipticRing, innerDeclination);

  const starMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: audioUniforms.uTime,
      uBass: audioUniforms.uBass,
      uHigh: audioUniforms.uHigh
    },
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    vertexShader: `
      uniform float uTime;
      uniform float uBass;
      varying vec3 vNormal;
      void main() {
        vNormal = normalize(normalMatrix * normal);
        vec3 p = position * (1.0 + sin(uTime * 3.2 + position.y * 5.0) * 0.05 + uBass * 0.18);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBass;
      uniform float uHigh;
      varying vec3 vNormal;
      void main() {
        float glow = 0.65 + 0.35 * sin(uTime * 5.0) + uBass * 0.4 + uHigh * 0.25;
        vec3 col = mix(vec3(0.22, 0.74, 0.97), vec3(1.0, 0.92, 0.62), clamp(uBass + 0.35, 0.0, 1.0));
        gl_FragColor = vec4(col * glow, 0.92);
      }
    `
  });

  const observatoryStar = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 32), starMat);
  armillaryGroup.add(observatoryStar);

  const starCount = 420;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = (i * 2.39996323) % (Math.PI * 2);
    const u = ((i * 0.61803398875) % 1) * 2 - 1;
    const phi = Math.acos(u);
    const r = 18 + (i % 7) * 4.5;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 2.0;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 8.0;
  }
  const starFieldGeo = new THREE.BufferGeometry();
  starFieldGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starField = new THREE.Points(
    starFieldGeo,
    new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.22, transparent: true, opacity: 0.85 })
  );
  root.add(starField);

  scene.add(root);

  return {
    root,
    armillaryGroup,
    observatoryStar,
    starField,
    update(nowDate, latDeg, lonDeg, u) {
      const telem = computeStarTelemetry(nowDate, latDeg, lonDeg);
      const lstRad = THREE.MathUtils.degToRad(telem.lstDeg);
      const bass = u ? u.uBass.value : 0;
      const mid = u ? u.uMid.value : 0;

      armillaryGroup.rotation.y = lstRad * 0.25 + (u ? u.uTime.value * 0.12 : 0);
      eclipticRing.rotation.z = 0.15 + mid * 0.25;
      innerDeclination.rotation.x = bass * 0.45;
      observatoryStar.scale.setScalar(1.0 + bass * 0.35);
      starField.rotation.y = lstRad * 0.08;

      return telem;
    }
  };
}
JS

python3 - "$STUDIO_GL" << 'PY'
import sys

path = sys.argv[1]
with open(path, "r", encoding="utf-8") as f:
    html = f.read()

marker = "<!-- FMTV_OBSERVATORY_ARMILLARY_UPGRADE -->"
if marker not in html:
    snippet = f"""{marker}
<style id="fmtv-obs-style">
  #fmtv-obs-hud {{
    position: fixed;
    left: 14px;
    bottom: 14px;
    z-index: 30;
    width: 300px;
    max-width: calc(100vw - 28px);
    background: rgba(8, 15, 28, 0.88);
    border: 1px solid rgba(245, 158, 11, 0.45);
    border-radius: 10px;
    padding: 12px 14px;
    color: #e2e8f0;
    font-family: system-ui, -apple-system, sans-serif;
    font-size: 12px;
    backdrop-filter: blur(8px);
  }}
  #fmtv-obs-hud h3 {{
    margin: 0 0 6px 0;
    font-size: 13px;
    color: #fbbf24;
  }}
  #fmtv-obs-hud .fmtv-obs-grid {{
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
    margin: 8px 0;
  }}
  #fmtv-obs-hud label {{
    font-size: 10px;
    color: #94a3b8;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }}
  #fmtv-obs-hud input {{
    background: rgba(15, 23, 42, 0.9);
    border: 1px solid rgba(148, 163, 184, 0.35);
    color: #f8fafc;
    border-radius: 5px;
    padding: 4px 6px;
    font-size: 11px;
  }}
  #fmtv-obs-hud .fmtv-obs-meta {{
    color: #cbd5e1;
    line-height: 1.38;
    font-size: 11px;
  }}
  #fmtv-obs-hud .fmtv-obs-actions {{
    display: flex;
    gap: 6px;
    margin-top: 8px;
    flex-wrap: wrap;
  }}
  #fmtv-obs-hud button {{
    background: rgba(245, 158, 11, 0.18);
    border: 1px solid rgba(245, 158, 11, 0.55);
    color: #fef3c7;
    border-radius: 6px;
    padding: 5px 9px;
    font-size: 11px;
    cursor: pointer;
  }}
  #fmtv-obs-hud button:hover {{
    background: rgba(245, 158, 11, 0.32);
  }}
</style>
<div id="fmtv-obs-hud" aria-label="Observatory Star Telemetry and Armillary Deck">
  <h3>Observatory &amp; Armillary Globe</h3>
  <div class="fmtv-obs-grid">
    <label>Latitude (deg)
      <input id="fmtv-lat" type="number" step="0.01" value="-37.47" />
    </label>
    <label>Longitude (deg)
      <input id="fmtv-lon" type="number" step="0.01" value="174.71" />
    </label>
  </div>
  <div class="fmtv-obs-meta" id="fmtv-telem-readout">LST: --h --m --s · Alt: --° · Az: --°</div>
  <div class="fmtv-obs-actions">
    <button type="button" id="fmtv-deck-toggle">Upper Deck / Elevator View</button>
    <button type="button" id="fmtv-loc-wc">West Coast NZ</button>
  </div>
</div>
<script type="module">
  import * as THREE from './js/three.module.js';
  import {{ LocalAudioShaderBus }} from './js/audio-shader-bus.js';
  import {{ buildObservatoryAndArmillary }} from './js/observatory-armillary.js';

  const obsCanvas = document.createElement('canvas');
  obsCanvas.id = 'fmtv-obs-canvas';
  obsCanvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:9;';
  document.body.appendChild(obsCanvas);

  const renderer = new THREE.WebGLRenderer({{ canvas: obsCanvas, alpha: true, antialias: true }});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.1, 200);

  let upperDeckActive = false;
  const coastCamPos = new THREE.Vector3(0, 2.2, 8.5);
  const coastCamLook = new THREE.Vector3(0, 0.5, -10);
  const obsCamPos = new THREE.Vector3(0, 14.3, -2.6);
  const obsCamLook = new THREE.Vector3(0, 12.7, -10);
  camera.position.copy(coastCamPos);
  camera.lookAt(coastCamLook);

  const bus = new LocalAudioShaderBus(256);
  bus.attachByIds(['rawPowerAudio', 'dawnAudio']);
  const obs = buildObservatoryAndArmillary(scene, bus.uniforms);

  const latInput = document.getElementById('fmtv-lat');
  const lonInput = document.getElementById('fmtv-lon');
  const telemEl = document.getElementById('fmtv-telem-readout');
  const deckBtn = document.getElementById('fmtv-deck-toggle');
  const wcBtn = document.getElementById('fmtv-loc-wc');

  deckBtn.addEventListener('click', () => {{
    upperDeckActive = !upperDeckActive;
    deckBtn.textContent = upperDeckActive ? 'Return to Coastal Deck' : 'Upper Deck / Elevator View';
  }});

  wcBtn.addEventListener('click', () => {{
    latInput.value = '-37.47';
    lonInput.value = '174.71';
  }});

  window.addEventListener('resize', () => {{
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }});

  const t0 = performance.now();
  let prev = t0;
  function step(now) {{
    requestAnimationFrame(step);
    const dt = Math.min(0.05, (now - prev) / 1000);
    const elapsed = (now - t0) / 1000;
    prev = now;

    const u = bus.update(elapsed, dt);
    const lat = parseFloat(latInput.value);
    const lon = parseFloat(lonInput.value);
    const safeLat = Number.isFinite(lat) ? THREE.MathUtils.clamp(lat, -90, 90) : -37.47;
    const safeLon = Number.isFinite(lon) ? THREE.MathUtils.clamp(lon, -180, 180) : 174.71;

    const telem = obs.update(new Date(), safeLat, safeLon, u);
    telemEl.textContent = `LST: ${{telem.lstHMS}} · Alt: ${{telem.altDeg.toFixed(1)}}° · Az: ${{telem.azDeg.toFixed(1)}}°`;

    const targetPos = upperDeckActive ? obsCamPos : coastCamPos;
    const targetLook = upperDeckActive ? obsCamLook : coastCamLook;
    camera.position.lerp(targetPos, 0.08);
    camera.lookAt(targetLook);

    renderer.render(scene, camera);
  }}
  requestAnimationFrame(step);
</script>
"""
    if "</body>" in html:
        html = html.replace("</body>", snippet + "\n</body>", 1)
    else:
        html += "\n" + snippet
    with open(path, "w", encoding="utf-8") as f:
        f.write(html)
    print("Wired observatory & armillary module into studio_project/webgl.html")
else:
    print("Observatory & armillary upgrade already present in studio_project/webgl.html")
PY

for f in audio-shader-bus.js observatory-armillary.js; do
  cp "$HOME/studio_project/js/$f" "$HOME/js/$f"
  cp "$HOME/studio_project/js/$f" "$HOME/unified-studio/js/$f"
done
if [ -f "$HOME/studio_project/js/world-environment-engine.js" ]; then
  cp "$HOME/studio_project/js/world-environment-engine.js" "$HOME/js/world-environment-engine.js"
  cp "$HOME/studio_project/js/world-environment-engine.js" "$HOME/unified-studio/js/world-environment-engine.js"
fi
if [ -f "$HOME/js/three.module.js" ]; then
  cp "$HOME/js/three.module.js" "$HOME/unified-studio/js/three.module.js"
fi
cp "$STUDIO_GL" "$ROOT_GL"
cp "$STUDIO_GL" "$HOME/unified-studio/index.html"

echo "=== SHA-256 sync check ==="
sha256sum "$STUDIO_GL" "$ROOT_GL" "$HOME/unified-studio/index.html"

cd "$HOME"
git add js/audio-shader-bus.js js/observatory-armillary.js webgl.html studio_project/js/audio-shader-bus.js studio_project/js/observatory-armillary.js studio_project/webgl.html unified-studio/
if git diff --cached --quiet; then
  echo "No staged changes to commit."
else
  git commit -m "Add location star telemetry, 3D armillary globe, and upper observatory deck"
fi
git push origin main

echo "=== Live GitHub Pages Check ==="
for p in "" "webgl.html" "js/observatory-armillary.js" "js/audio-shader-bus.js"; do
  u="https://fluidmotiontv.site/$p"
  echo "--- $u ---"
  curl -m 10 -sI "$u?t=$(date +%s)" | grep -iE "^HTTP/|content-type:|content-length:|last-modified:" || true
done
echo "DONE."
