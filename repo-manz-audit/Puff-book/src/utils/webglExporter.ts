import { ColoringBook } from '../types';

// Generates a self-contained, standalone, named 3D WebGL HTML experience for gifting & sharing
export function generateNamed3DWebGLExperience(
  book: ColoringBook,
  giverName?: string,
  dedicationMessage?: string
): string {
  const safeName = book.childName || 'Little Creator';
  const safeGiver = giverName || book.giverName || 'A Sovereign Friend';
  const safeMsg = dedicationMessage || book.dedicationMessage || 'Keep the creative cycle going!';
  const safeTheme = book.theme || 'Space Dinosaurs';
  const safeHash = book.cover.ledgerHash;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${safeName}'s Sovereign 3D Book: Super Puff tells the TIME: It's Dragon 9</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body, html { width: 100%; height: 100%; overflow: hidden; background: #070b14; font-family: 'Space Grotesk', system-ui, sans-serif; color: #fff; }
    #canvas-container { width: 100vw; height: 100vh; position: absolute; top: 0; left: 0; z-index: 1; }
    
    /* Top HUD */
    .hud-bar {
      position: absolute; top: 20px; left: 24px; right: 24px;
      display: flex; justify-content: space-between; align-items: center;
      z-index: 10; pointer-events: none;
    }
    .badge {
      background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(12px);
      border: 1px solid rgba(6, 182, 212, 0.4); padding: 8px 16px; border-radius: 14px;
      pointer-events: auto; display: flex; align-items: center; gap: 10px;
      font-size: 13px; font-weight: bold; color: #38bdf8;
    }
    .pulse-dot { width: 10px; height: 10px; border-radius: 50%; background: #38bdf8; animation: pulse 1.5s infinite; }
    @keyframes pulse { 0% { opacity: 0.4; transform: scale(0.9); } 50% { opacity: 1; transform: scale(1.3); } 100% { opacity: 0.4; transform: scale(0.9); } }

    /* Bottom Book Navigation & Dedication */
    .bottom-hud {
      position: absolute; bottom: 24px; left: 50%; transform: translateX(-50%);
      display: flex; flex-direction: column; align-items: center; gap: 12px;
      z-index: 10; pointer-events: none; max-width: 90vw;
    }
    .controls {
      background: rgba(15, 23, 42, 0.9); backdrop-filter: blur(16px);
      border: 1px solid rgba(6, 182, 212, 0.5); padding: 8px 24px; border-radius: 50px;
      display: flex; align-items: center; gap: 16px; pointer-events: auto;
      box-shadow: 0 10px 30px rgba(0,0,0,0.6);
    }
    .nav-btn {
      background: #0284c7; color: #fff; border: none; padding: 8px 16px; border-radius: 20px;
      font-weight: bold; cursor: pointer; transition: all 0.2s; font-size: 13px;
    }
    .nav-btn:hover { background: #0369a1; transform: scale(1.05); }
    .page-indicator { font-size: 13px; font-family: monospace; font-weight: bold; color: #facc15; }

    /* Gift & Dedication Banner */
    .gift-banner {
      background: rgba(15, 23, 42, 0.85); backdrop-filter: blur(10px);
      border: 1px solid rgba(245, 158, 11, 0.4); padding: 10px 20px; border-radius: 16px;
      font-size: 12px; text-align: center; color: #cbd5e1; pointer-events: auto;
    }
    .gift-banner span { color: #f59e0b; font-weight: bold; }
    
    .cycle-btn {
      background: linear-gradient(135deg, #10b981, #06b6d4); color: #022c22;
      border: none; padding: 6px 14px; border-radius: 12px; font-size: 11px;
      font-weight: 900; cursor: pointer; text-decoration: none; margin-left: 8px;
      display: inline-block; transition: all 0.2s;
    }
    .cycle-btn:hover { transform: scale(1.08); }

    /* Spit Plasma Action */
    .plasma-btn {
      position: absolute; right: 24px; bottom: 24px; z-index: 10;
      background: linear-gradient(135deg, #f43f5e, #f59e0b); border: none;
      padding: 10px 20px; border-radius: 16px; color: #fff; font-weight: bold;
      font-size: 13px; cursor: pointer; box-shadow: 0 4px 15px rgba(244,63,94,0.4);
      transition: all 0.2s; display: flex; align-items: center; gap: 8px;
    }
    .plasma-btn:hover { transform: scale(1.05); }
  </style>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
</head>
<body>
  <div id="canvas-container"></div>

  <!-- Top HUD Bar -->
  <div class="hud-bar">
    <div class="badge">
      <div class="pulse-dot"></div>
      <span>DRAGON 9 HORIZON ENGINE: ${safeName.toUpperCase()}'S 3D BOOK</span>
    </div>
    <div class="badge" style="border-color: rgba(245, 158, 11, 0.5); color: #f59e0b;">
      <span>★ SOVEREIGN LEDGER VERIFIED</span>
    </div>
  </div>

  <!-- Bottom Interactive HUD -->
  <div class="bottom-hud">
    <div class="gift-banner">
      🎁 <span>Gifted to ${safeName} by ${safeGiver}</span>: "${safeMsg}"
      <a href="https://ais-dev-nnafa7jgtcklt5k6mr3tbs-399044404940.asia-southeast1.run.app" target="_blank" class="cycle-btn">
        KEEP THE CYCLE GOING →
      </a>
    </div>

    <div class="controls">
      <button class="nav-btn" onclick="prevPage()">← PREV</button>
      <span class="page-indicator" id="page-display">Cover: Dragon 9</span>
      <button class="nav-btn" onclick="nextPage()">NEXT →</button>
    </div>
  </div>

  <button class="plasma-btn" onclick="spitPlasma()">
    🔥 Spit Plasma Puff
  </button>

  <script>
    // Audio synthesizer for 528Hz & sound effects
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let audioCtx = null;

    function playTone(freq, duration = 1.2) {
      try {
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gain.gain.linearRampToValueAtTime(0.2, audioCtx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration + 0.05);
      } catch (e) {}
    }

    // 3D Scene Initialization
    const container = document.getElementById('canvas-container');
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070b14, 0.03);

    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 3.8, 8.5);
    camera.lookAt(0, 0.5, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0x223355, 1.6));
    const cyanLight = new THREE.PointLight(0x06b6d4, 3, 20);
    cyanLight.position.set(-4, 5, 4);
    scene.add(cyanLight);

    const goldLight = new THREE.PointLight(0xf59e0b, 3, 20);
    goldLight.position.set(4, 5, 4);
    scene.add(goldLight);

    // Pedestal Floor Grid
    const grid = new THREE.GridHelper(24, 24, 0x06b6d4, 0x1e293b);
    grid.position.y = -1.2;
    scene.add(grid);

    // Sacred Geometry Molecular Machine Mandala (Echoing user video)
    const mandala = new THREE.Group();
    mandala.position.set(0, 3.2, -2.5);
    const ringColors = [0x06b6d4, 0xf59e0b, 0xec4899, 0x3b82f6];
    [1.2, 1.8, 2.4, 3.0].forEach((r, i) => {
      const geo = new THREE.RingGeometry(r - 0.03, r, 64);
      const mat = new THREE.MeshBasicMaterial({ color: ringColors[i % ringColors.length], side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
      mandala.add(new THREE.Mesh(geo, mat));
    });

    for (let i = 0; i < 6; i++) {
      const ang = (i * Math.PI) / 3;
      const folGeo = new THREE.RingGeometry(0.98, 1.0, 48);
      const folMat = new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x06b6d4 : 0xf43f5e, side: THREE.DoubleSide, transparent: true, opacity: 0.6 });
      const folMesh = new THREE.Mesh(folGeo, folMat);
      folMesh.position.set(Math.cos(ang), Math.sin(ang), 0.02);
      mandala.add(folMesh);
    }
    scene.add(mandala);

    // 3D Book on Pedestal
    const bookGroup = new THREE.Group();
    bookGroup.position.set(0, 0, 0.5);

    const plinthGeo = new THREE.CylinderGeometry(2.5, 3.0, 0.4, 32);
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.8 });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -1.0;
    bookGroup.add(plinth);

    const plinthRing = new THREE.Mesh(new THREE.TorusGeometry(2.52, 0.04, 16, 64), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = -0.8;
    bookGroup.add(plinthRing);

    // Pages
    const leftPage = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 2.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    leftPage.position.set(-0.82, -0.45, 0);
    leftPage.rotation.z = 0.08;

    const rightPage = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 2.2), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
    rightPage.position.set(0.82, -0.45, 0);
    rightPage.rotation.z = -0.08;

    bookGroup.add(leftPage);
    bookGroup.add(rightPage);
    scene.add(bookGroup);

    // 3D Animated Dragon Buddy
    const dragon = new THREE.Group();
    dragon.position.set(2.4, 1.8, 1.2);
    const dragonMat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 });
    const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), dragonMat);
    dragon.add(head);

    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const lEye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), eyeMat);
    lEye.position.set(-0.2, 0.16, 0.32);
    dragon.add(lEye);
    const rEye = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), eyeMat);
    rEye.position.set(0.2, 0.16, 0.32);
    dragon.add(rEye);

    scene.add(dragon);

    // Mouse tracking
    let mouse = { x: 0, y: 0 };
    window.addEventListener('mousemove', (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // Book Pages Data
    const pages = [
      "Cover: Super Puff tells the TIME: It's Dragon 9",
      "Page 1: Tick-Tock Cosmic Clock!",
      "Page 2: The Free Speech Mega-Horn",
      "Page 3: Molecular Machine & Sacred Mandala",
      "Page 4: The Sovereign Mesh Rocket",
      "Page 5: Lotus Nexus & 528Hz Healer"
    ];
    let curPage = 0;

    function updatePageDisplay() {
      document.getElementById('page-display').innerText = pages[curPage];
      playTone(432 + curPage * 24);
      // Flip animation
      rightPage.rotation.y = Math.sin(curPage) * 0.3;
    }

    function nextPage() {
      curPage = (curPage + 1) % pages.length;
      updatePageDisplay();
    }

    function prevPage() {
      curPage = (curPage - 1 + pages.length) % pages.length;
      updatePageDisplay();
    }

    function spitPlasma() {
      playTone(528, 0.6);
      const burst = new THREE.Group();
      burst.position.copy(dragon.position);
      for(let i=0; i<15; i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: Math.random() > 0.5 ? 0x38bdf8 : 0xf43f5e }));
        p.position.set((Math.random()-0.5)*0.4, (Math.random()-0.5)*0.4, (Math.random()-0.5)*0.4);
        p.velocity = new THREE.Vector3(-1.5 - Math.random(), (Math.random()-0.2)*1.2, (Math.random()-0.5)*1.5);
        burst.add(p);
      }
      scene.add(burst);
      let step = 0;
      const iv = setInterval(() => {
        step++;
        burst.children.forEach(c => { c.position.addScaledVector(c.velocity, 0.08); c.scale.multiplyScalar(0.93); });
        if(step > 25) { clearInterval(iv); scene.remove(burst); }
      }, 30);
    }

    // Animation Loop
    let clock = new THREE.Clock();
    function animate() {
      requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      mandala.rotation.z = t * 0.2;
      const pulse = 1 + Math.sin(t * 2.5) * 0.05;
      mandala.scale.set(pulse, pulse, pulse);

      dragon.position.y = 1.8 + Math.sin(t * 2) * 0.2;
      dragon.rotation.y += (mouse.x * 0.7 - dragon.rotation.y) * 0.06;
      dragon.rotation.x += (-mouse.y * 0.4 - dragon.rotation.x) * 0.06;

      bookGroup.rotation.y = Math.sin(t * 0.3) * 0.25;
      renderer.render(scene, camera);
    }
    animate();

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });
  </script>
</body>
</html>`;
}

// Triggers download of the standalone 3D WebGL HTML bundle
export function downloadNamed3DWebGLExperience(
  book: ColoringBook,
  giverName?: string,
  dedicationMessage?: string
): void {
  const htmlContent = generateNamed3DWebGLExperience(book, giverName, dedicationMessage);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = book.childName.replace(/[^a-zA-Z0-9]/g, '_') || 'Creator';
  a.href = url;
  a.download = `SuperPuff_Dragon9_${safeName}_3D_KeysToTheBook.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
