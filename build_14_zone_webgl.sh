#!/usr/bin/env bash
set -euo pipefail

cd "$HOME"

BACKUP_DIR="${TMPDIR:-$HOME/.tmp}/webgl14-backup-$(date +%s)"
mkdir -p "$BACKUP_DIR"
[ -f "$HOME/webgl.html" ] && cp "$HOME/webgl.html" "$BACKUP_DIR/webgl.html"
echo "Backed up webgl.html to: $BACKUP_DIR"

cat << 'HTML' > "$HOME/webgl.html"
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Fluid Motion TV | FlowTouch 3D 14-Zone Spatial Map</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%;
      height: 100%;
      overflow: hidden;
      background: #040812;
      color: #f1f5f9;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      touch-action: none;
    }
    #stage { position: fixed; inset: 0; width: 100%; height: 100%; }
    .hud {
      position: fixed;
      top: 12px;
      left: 12px;
      right: 12px;
      z-index: 20;
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      pointer-events: none;
    }
    .panel {
      pointer-events: auto;
      background: rgba(8, 14, 26, 0.88);
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: 12px;
      padding: 8px 12px;
      backdrop-filter: blur(10px);
      font-size: 12px;
    }
    .btn {
      cursor: pointer;
      background: rgba(14, 116, 144, 0.35);
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.5);
      border-radius: 8px;
      padding: 6px 10px;
      font-size: 12px;
      font-weight: 700;
      text-decoration: none;
      display: inline-block;
    }
    .btn.gold {
      background: rgba(245, 158, 11, 0.22);
      border-color: #f59e0b;
      color: #fde68a;
    }
    .dock {
      position: fixed;
      bottom: 12px;
      left: 12px;
      right: 12px;
      z-index: 20;
      display: grid;
      gap: 8px;
      pointer-events: none;
    }
    .dock-inner {
      pointer-events: auto;
      background: rgba(8, 14, 26, 0.92);
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: 14px;
      padding: 10px 12px;
      backdrop-filter: blur(12px);
    }
    .zone-strip {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      margin-top: 8px;
    }
    .zbtn {
      cursor: pointer;
      background: rgba(15, 23, 42, 0.9);
      color: #cbd5e1;
      border: 1px solid rgba(148, 163, 184, 0.28);
      border-radius: 7px;
      padding: 5px 8px;
      font-size: 11px;
      font-weight: 600;
    }
    .zbtn.active {
      background: rgba(56, 189, 248, 0.25);
      border-color: #38bdf8;
      color: #7dd3fc;
    }
    .gold-text { color: #fbbf24; font-weight: 800; }
    .muted { color: #94a3b8; font-size: 12px; }
  </style>
</head>
<body>
  <canvas id="stage"></canvas>

  <div class="hud">
    <div class="panel">
      <div><strong>FlowTouch 3D · 14-Zone Spatial Map</strong> · West Coast, NZ (Tauranganui)</div>
      <div class="muted">Click node or bar · Drag to orbit · Scroll/pinch to zoom · <span id="d9Clock" class="gold-text">SYNC 432Hz</span></div>
    </div>
    <div class="panel" style="display:flex;gap:8px;align-items:center;">
      <button type="button" class="btn" id="pulseBtn">Pulse Field</button>
      <a class="btn gold" href="index.html">14-Zone Storefront</a>
    </div>
  </div>

  <div class="dock">
    <div class="dock-inner">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;">
        <div>
          <span id="activeZoneTitle" class="gold-text">Zone 1 — Entrance</span>
          <span id="activeZoneDesc" class="muted" style="margin-left:8px;">Outer arrival gate · Zero tracking · 432Hz/528Hz</span>
        </div>
        <a id="zoneStoreLink" class="btn" href="index.html">Open Storefront &rarr;</a>
      </div>
      <div class="zone-strip" id="zoneStrip"></div>
    </div>
  </div>

  <script type="module">
    const ZONES = [
      { id: 1, name: "Entrance", desc: "Outer arrival threshold · West Coast, NZ · Zero tracking", color: 0x38bdf8 },
      { id: 2, name: "Foyer", desc: "Central lobby · Bilingual EN/JP & 26x54m Dragon 9 clock", color: 0x38bdf8 },
      { id: 3, name: "Elevator Bay", desc: "Reserved vertical lift bay for future deck expansion", color: 0xf59e0b },
      { id: 4, name: "Welcome & Viva La Resolution", desc: "Opening declaration · Direct local MP3s · Kombucha easter egg", color: 0x22d3ee },
      { id: 5, name: "Beachfront", desc: "Tauranganui ocean horizon · Swell & coastal rhythm", color: 0x0ea5e9 },
      { id: 6, name: "Honolulu Bodyboard Shop", desc: "Mike Stewart, Jacob Romero, Hubboards, NMD, Dolphin JP, APB & Jesa matcher", color: 0xf59e0b },
      { id: 7, name: "Surfboard Shop", desc: "Twin-fin, performance thruster & long-glide hulls", color: 0x38bdf8 },
      { id: 8, name: "Cafe", desc: "Coastal refreshments & seasonal culinary menu", color: 0xfbbf24 },
      { id: 9, name: "Bargain Shop", desc: "Harmonic tiers $3–$27 routed to fluidmotion.tv@gmail.com", color: 0x34d399 },
      { id: 10, name: "Private Shops", desc: "Dedicated tiers $54–$5,400 routed to fluidmotion.tv@gmail.com", color: 0xf59e0b },
      { id: 11, name: "Music Shop", desc: "432Hz / 528Hz releases & local repository MP3 audio", color: 0xa78bfa },
      { id: 12, name: "Library", desc: "Dr. Agonine Distinguished Thoughts & native NZ flora archive", color: 0x38bdf8 },
      { id: 13, name: "Medical Center", desc: "Doctor & clinical wellness apps showcase", color: 0x2dd4bf },
      { id: 14, name: "Theater", desc: "Dedicated media & audiovisual screening stage", color: 0xf472b6 }
    ];

    let selectedIdx = 0;
    let pulse = 0;
    let yaw = 0.25;
    let pitch = 0.35;
    let dist = 9.5;
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastY = 0;

    const canvas = document.getElementById("stage");
    const strip = document.getElementById("zoneStrip");
    const titleEl = document.getElementById("activeZoneTitle");
    const descEl = document.getElementById("activeZoneDesc");
    const clockEl = document.getElementById("d9Clock");

    function getNodePos(idx, total) {
      const angle = (idx / total) * Math.PI * 2;
      const radius = 4.2;
      return [Math.cos(angle) * radius, (idx % 3 - 1) * 0.45, Math.sin(angle) * radius];
    }

    function selectZone(idx) {
      selectedIdx = idx;
      pulse = 0.85;
      const z = ZONES[idx];
      titleEl.textContent = `Zone ${z.id} — ${z.name}`;
      descEl.textContent = z.desc;
      document.querySelectorAll(".zbtn").forEach((b, i) => b.classList.toggle("active", i === idx));
      const [nx, ny, nz] = getNodePos(idx, ZONES.length);
      yaw = -Math.atan2(nx, nz) + 0.35;
      pitch = Math.max(-0.6, Math.min(0.9, 0.32 + ny * 0.1));
    }

    ZONES.forEach((z, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "zbtn" + (idx === 0 ? " active" : "");
      btn.textContent = `${z.id}. ${z.name}`;
      btn.addEventListener("click", () => selectZone(idx));
      strip.appendChild(btn);
    });
    selectZone(0);

    document.getElementById("pulseBtn").addEventListener("click", () => { pulse = 1.0; });

    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      moved = false;
      lastX = e.clientX;
      lastY = e.clientY;
    });
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
      yaw += dx * 0.008;
      pitch = Math.max(-1.1, Math.min(1.1, pitch + dy * 0.008));
      lastX = e.clientX;
      lastY = e.clientY;
    });
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      dist = Math.max(4.5, Math.min(18, dist + e.deltaY * 0.004));
    }, { passive: false });

    function tickClock() {
      const now = new Date();
      const mins = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
      const slot = 1440 / 26;
      const h = Math.floor(mins / slot) + 1;
      const m = Math.floor(((mins % slot) / slot) * 54);
      clockEl.textContent = `D9 H${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")} · 432Hz`;
    }
    tickClock();
    setInterval(tickClock, 1000);

    let THREE = null;
    try {
      THREE = await import("https://unpkg.com/three@0.169.0/build/three.module.js");
    } catch (_) {
      THREE = null;
    }

    if (THREE) {
      const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x040812);
      scene.fog = new THREE.FogExp2(0x040812, 0.035);
      const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);

      scene.add(new THREE.AmbientLight(0x38bdf8, 1.0));
      const pLight = new THREE.PointLight(0xf59e0b, 3.0, 28);
      pLight.position.set(0, 6, 0);
      scene.add(pLight);

      const hub = new THREE.Mesh(
        new THREE.OctahedronGeometry(1.15, 1),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true })
      );
      scene.add(hub);

      const raycaster = new THREE.Raycaster();
      const pointer = new THREE.Vector2();

      const nodeMeshes = ZONES.map((z, idx) => {
        const [x, y, zPos] = getNodePos(idx, ZONES.length);
        const mesh = new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 20, 20),
          new THREE.MeshStandardMaterial({
            color: z.color,
            emissive: z.color,
            emissiveIntensity: 0.35
          })
        );
        mesh.position.set(x, y, zPos);
        mesh.userData.zoneIndex = idx;
        scene.add(mesh);
        return mesh;
      });

      canvas.addEventListener("pointerup", (e) => {
        if (moved) return;
        const rect = canvas.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObjects(nodeMeshes, false);
        if (hits.length > 0) {
          selectZone(hits[0].object.userData.zoneIndex);
        }
      });

      const grid = new THREE.GridHelper(18, 14, 0x38bdf8, 0x1e293b);
      grid.position.y = -2.2;
      scene.add(grid);

      function resize() {
        renderer.setSize(window.innerWidth, window.innerHeight);
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
      }
      window.addEventListener("resize", resize);
      resize();

      function render(t) {
        requestAnimationFrame(render);
        const s = (t || 0) * 0.001;
        pulse = Math.max(0, pulse - 0.015);
        hub.rotation.y = s * 0.4;
        hub.scale.setScalar(1 + Math.sin(s * 2) * 0.05 + pulse * 0.2);

        nodeMeshes.forEach((m, i) => {
          const active = i === selectedIdx;
          const targetScale = active ? 1.55 + pulse * 0.35 : 1.0;
          m.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.15);
          m.position.y = getNodePos(i, ZONES.length)[1] + Math.sin(s * 2 + i) * 0.12;
        });

        camera.position.x = dist * Math.cos(pitch) * Math.sin(yaw);
        camera.position.y = dist * Math.sin(pitch);
        camera.position.z = dist * Math.cos(pitch) * Math.cos(yaw);
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      }
      requestAnimationFrame(render);
    } else {
      const ctx = canvas.getContext("2d");
      let projected = [];
      function resize2d() { canvas.width = innerWidth; canvas.height = innerHeight; }
      window.addEventListener("resize", resize2d);
      resize2d();
      canvas.addEventListener("pointerup", (e) => {
        if (moved) return;
        const hit = projected.find((p) => Math.hypot(p.x - e.clientX, p.y - e.clientY) <= p.r + 8);
        if (hit) selectZone(hit.idx);
      });
      function draw2d(t) {
        requestAnimationFrame(draw2d);
        const s = (t || 0) * 0.001;
        pulse = Math.max(0, pulse - 0.015);
        ctx.fillStyle = "#040812";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width / 2;
        const cy = canvas.height / 2 - 20;
        const rad = Math.min(cx, cy) * 0.58 * (9.5 / dist);
        projected = ZONES.map((z, idx) => {
          const ang = (idx / ZONES.length) * Math.PI * 2 + yaw * 0.35;
          const x = cx + Math.cos(ang) * rad;
          const y = cy + Math.sin(ang) * rad * Math.cos(pitch * 0.6);
          const r = idx === selectedIdx ? 12 + pulse * 5 : 7;
          ctx.fillStyle = idx === selectedIdx ? "#fbbf24" : "#38bdf8";
          ctx.beginPath();
          ctx.arc(x, y, r + Math.sin(s * 2 + idx) * 1.5, 0, Math.PI * 2);
          ctx.fill();
          return { idx, x, y, r };
        });
      }
      requestAnimationFrame(draw2d);
    }
  </script>
</body>
</html>
HTML

git add webgl.html
if git diff --cached --quiet; then
  echo "No changes to commit in webgl.html."
else
  git commit -m "Add interactive 3D navigation nodes for all 14 zones in webgl.html"
fi
git push origin main

echo "=== Live Check ==="
curl -sI "https://fluidmotiontv.site/webgl.html?t=$(date +%s)" | grep -iE "HTTP/|etag|last-modified|age" || true
echo "DONE."
