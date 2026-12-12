import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const PAYPAL_BUSINESS = 'fluidmotion.tv@gmail.com';

// Complete Fluid Motion TV harmonic USD pricing ladder (multiples of 3 & 9)
const TIERS = [3, 9, 18, 27, 54, 270, 540, 810, 1800, 2700, 5400];

const BOOKS = [
  {
    id: 'distinguished-thoughts',
    zone: 'PEDESTAL 01',
    titleEn: 'Distinguished Thoughts',
    titleJa: '卓越した思考 (Distinguished Thoughts)',
    author: 'Dr. Agonine',
    tier: 9,
    pedestalColor: '#00f0ff',
    hexInt: 0x00f0ff,
    coverAccent: '#00364a',
    summaryEn:
      'Foundational digital publication exploring harmonic resonance, 432 Hz perception, and sovereign thought.',
    summaryJa:
      '432Hz調和共鳴と主権的思考を探求するデジタル初版エディション。'
  },
  {
    id: 'dragon9-clock-handbook',
    zone: 'PEDESTAL 02',
    titleEn: 'Dragon 9 Temporal Clock Handbook',
    titleJa: 'ドラゴン9時空時計ハンドブック',
    author: 'Dr. Agonine',
    tier: 18,
    pedestalColor: '#a855f7',
    hexInt: 0xa855f7,
    coverAccent: '#2b1046',
    summaryEn:
      'Complete guide to the 26×54-minute solar cycle and twin 18-minute Apex windows anchored to Pythagorean harmonics.',
    summaryJa:
      '26×54分の太陽周期と18分のアペックス時間帯を解説する完全ガイド。'
  },
  {
    id: 'angles-and-daemons',
    zone: 'PEDESTAL 03',
    titleEn: 'Angles and Daemons',
    titleJa: 'アングルズ＆デーモンズ',
    author: 'Dr. Agonine',
    tier: 27,
    pedestalColor: '#ffaa00',
    hexInt: 0xffaa00,
    coverAccent: '#422504',
    summaryEn:
      'Original novel weaving non-linear sacred geometry, coastal consciousness, and midnight Apex storytelling.',
    summaryJa:
      '非線形幾何学と沿岸の意識、深夜アペックスの物語を描くオリジナル長編小説。'
  },
  {
    id: 'future-fluid-media',
    zone: 'PEDESTAL 04',
    titleEn: 'The Future Fluid Media Framework',
    titleJa: 'フューチャー・フルイド・メディア・フレームワーク',
    author: 'Dr. Agonine',
    tier: 54,
    pedestalColor: '#39ff14',
    hexInt: 0x39ff14,
    coverAccent: '#0c3810',
    summaryEn:
      'Architectural blueprint for spatial WebGL storefronts, offline-resilient creative studios, and nonary harmonic media.',
    summaryJa:
      '空間WebGLストアフロントとオフライン耐性スタジオの完全設計書。'
  },
  {
    id: 'the-augmentum',
    zone: 'PEDESTAL 05',
    titleEn: 'The Augmentum (Patron Codex)',
    titleJa: 'ジ・オーグメンタム（パトロン・コーデックス）',
    author: 'Dr. Agonine',
    tier: 270,
    pedestalColor: '#f43f5e',
    hexInt: 0xf43f5e,
    coverAccent: '#460a1c',
    summaryEn:
      'Collector digital anthology uniting the complete Fluid Motion TV literary archive and Tauranganui coastal editions.',
    summaryJa:
      'Fluid Motion TVの全デジタル文学アーカイブを統合したコレクター版コーデックス。'
  }
];

// Dragon 9 Temporal Cycle: 26 x 54-minute hours starting 00:09, separated by twin 18-minute Apex windows
function computeDragon9Clock(now = new Date()) {
  const totalMin = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  if (totalMin >= 1431 || totalMin < 9) {
    const into = totalMin >= 1431 ? totalMin - 1431 : totalMin + 9;
    return {
      label: `MIDNIGHT APEX ${String(Math.floor(into)).padStart(2, '0')}:18`,
      phase: '528 Hz Apex Window',
      isApex: true
    };
  }
  if (totalMin >= 711 && totalMin < 729) {
    const into = totalMin - 711;
    return {
      label: `MIDDAY APEX ${String(Math.floor(into)).padStart(2, '0')}:18`,
      phase: '528 Hz Apex Window',
      isApex: true
    };
  }
  if (totalMin < 711) {
    const elapsed = totalMin - 9;
    const hour = Math.floor(elapsed / 54) + 1;
    const min = Math.floor(elapsed % 54);
    return {
      label: `D9-H${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
      phase: '432 Hz Morning Flow',
      isApex: false
    };
  }
  const elapsed = totalMin - 729;
  const hour = Math.floor(elapsed / 54) + 14;
  const min = Math.floor(elapsed % 54);
  return {
    label: `D9-H${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`,
    phase: '432 Hz Evening Flow',
    isApex: false
  };
}

function createBookCoverTexture(book) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 256, 360);
  grad.addColorStop(0, '#04121f');
  grad.addColorStop(0.55, book.coverAccent);
  grad.addColorStop(1, '#020810');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 360);

  // Holographic border frame
  ctx.strokeStyle = book.pedestalColor;
  ctx.lineWidth = 6;
  ctx.strokeRect(12, 12, 232, 336);

  // Sacred geometry emblem
  ctx.beginPath();
  ctx.arc(128, 118, 42, 0, Math.PI * 2);
  ctx.strokeStyle = book.pedestalColor;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI * 2) / 9 - Math.PI / 2;
    const x = 128 + Math.cos(a) * 34;
    const y = 118 + Math.sin(a) * 34;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Zone label
  ctx.fillStyle = book.pedestalColor;
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(book.zone, 128, 46);

  // Title (wrapped)
  ctx.fillStyle = '#f0faff';
  ctx.font = 'bold 20px system-ui, sans-serif';
  const words = book.titleEn.split(' ');
  let line = '';
  let y = 198;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 204 && line) {
      ctx.fillText(line, 128, y);
      line = w;
      y += 26;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 128, y);

  // Author & Tier
  ctx.fillStyle = 'rgba(230,247,255,0.8)';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(book.author, 128, 294);

  ctx.fillStyle = book.pedestalColor;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText(`$${book.tier} USD`, 128, 328);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function BeachfrontHologramStore() {
  const mountRef = useRef(null);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const selectedIdRef = useRef(BOOKS[0].id);
  const cameraModeRef = useRef('overview');
  const kombuchaRef = useRef(false);

  const [lang, setLang] = useState('en');
  const [selectedBook, setSelectedBook] = useState(BOOKS[0]);
  const [selectedTier, setSelectedTier] = useState(BOOKS[0].tier);
  const [hoveredBook, setHoveredBook] = useState(null);
  const [cameraMode, setCameraMode] = useState('overview'); // 'overview' | 'focus' | 'tour'
  const [kombuchaClicks, setKombuchaClicks] = useState(0);
  const [kombuchaActive, setKombuchaActive] = useState(false);
  const [d9Clock, setD9Clock] = useState(() => computeDragon9Clock());
  const [audioMuted, setAudioMuted] = useState(false);

  const isJa = lang === 'ja';

  // Keep refs in sync with React state for animation loop
  useEffect(() => {
    selectedIdRef.current = selectedBook.id;
  }, [selectedBook]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    kombuchaRef.current = kombuchaActive;
  }, [kombuchaActive]);

  // Live Dragon 9 temporal clock ticker
  useEffect(() => {
    const id = setInterval(() => setD9Clock(computeDragon9Clock()), 1000);
    return () => clearInterval(id);
  }, []);

  // Enforce 35% default volume for Raw Power by Raw Proof
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = 0.35;
    }
  }, []);

  // Clean 432 Hz / 528 Hz harmonic impulse chime (never a continuous drone)
  const triggerHarmonicChime = useCallback((freq = 432) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      [freq, freq === 528 ? 792 : 528].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + idx * 0.12);
        gain.gain.setValueAtTime(0.0008, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.09, now + idx * 0.12 + 0.06);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.12 + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 1.15);
      });
    } catch {
      // Ignore browser autoplay gate
    }
  }, []);

  const unlockKombucha = useCallback(() => {
    setKombuchaActive((prev) => {
      const next = !prev;
      triggerHarmonicChime(next ? 528 : 432);
      return next;
    });
  }, [triggerHarmonicChime]);

  const selectBookById = useCallback(
    (bookId, focus = true) => {
      const found = BOOKS.find((b) => b.id === bookId);
      if (!found) return;
      setSelectedBook(found);
      setSelectedTier(found.tier);
      if (focus) setCameraMode('focus');
      triggerHarmonicChime(432);
    },
    [triggerHarmonicChime]
  );

  // Build interactive vanilla Three.js 3D Immersive Beachfront Hologram Mall
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030c18);
    scene.fog = new THREE.FogExp2(0x030c18, 0.022);

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 520;

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 180);
    camera.position.set(0, 5.2, 13.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minDistance = 4.2;
    controls.maxDistance = 26;
    controls.target.set(0, 1.4, -1.2);

    // Track disposable resources for clean unmount
    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // Lighting — West Coast Tauranganui twilight glow + cyber-cyan mall reflections
    scene.add(new THREE.AmbientLight(0x6ec6ff, 0.55));
    const hemi = new THREE.HemisphereLight(0x38bdf8, 0x071525, 0.7);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0x9be7ff, 1.45);
    keyLight.position.set(8, 12, 9);
    scene.add(keyLight);

    const horizonLight = new THREE.PointLight(0xffaa33, 3.2, 65, 1.4);
    horizonLight.position.set(0, 7.5, -24);
    scene.add(horizonLight);

    const auraLight = new THREE.PointLight(0x00f0ff, 2.2, 24, 1.5);
    auraLight.position.set(0, 4.5, 0);
    scene.add(auraLight);

    // 1. Animated Tauranganui Ocean Surface
    const oceanGeo = track(new THREE.PlaneGeometry(110, 110, 44, 44));
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanBaseY = new Float32Array(oceanGeo.attributes.position.count);
    for (let i = 0; i < oceanBaseY.length; i++) {
      oceanBaseY[i] = oceanGeo.attributes.position.getY(i);
    }
    const oceanMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x09456b,
        emissive: 0x062c47,
        emissiveIntensity: 0.75,
        roughness: 0.22,
        metalness: 0.65,
        flatShading: true
      })
    );
    const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    oceanMesh.position.y = -0.55;
    scene.add(oceanMesh);

    const oceanWireMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x00d9ff,
        wireframe: true,
        transparent: true,
        opacity: 0.14
      })
    );
    const oceanWire = new THREE.Mesh(oceanGeo, oceanWireMat);
    oceanWire.position.y = -0.52;
    scene.add(oceanWire);

    // 2. Curved Beachfront Obsidian Mall Plaza Deck
    const plazaGeo = track(new THREE.CylinderGeometry(8.8, 9.4, 0.5, 48));
    const plazaMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x061321,
        metalness: 0.65,
        roughness: 0.28
      })
    );
    const plaza = new THREE.Mesh(plazaGeo, plazaMat);
    plaza.position.set(0, -0.18, -0.8);
    scene.add(plaza);

    // Concentric 432 Hz / 528 Hz floor harmonic rings
    [3.4, 6.2, 8.65].forEach((r, idx) => {
      const ringGeo = track(new THREE.RingGeometry(r - 0.045, r + 0.045, 64));
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = track(
        new THREE.MeshBasicMaterial({
          color: idx === 1 ? 0xffaa00 : 0x00f0ff,
          transparent: true,
          opacity: idx === 2 ? 0.65 : 0.35,
          side: THREE.DoubleSide
        })
      );
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(0, 0.085, -0.8);
      scene.add(ring);
    });

    // 3. Holographic Beachfront Mall Archway Framing the Ocean Horizon
    const archGeo = track(new THREE.TorusGeometry(7.6, 0.14, 16, 64, Math.PI));
    const archMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00a8cc,
        emissiveIntensity: 0.85,
        metalness: 0.8,
        roughness: 0.2
      })
    );
    const arch = new THREE.Mesh(archGeo, archMat);
    arch.position.set(0, 0.1, -6.2);
    scene.add(arch);

    // Coastal golden sun/moon horizon beacon over the ocean
    const sunGeo = track(new THREE.SphereGeometry(2.6, 28, 28));
    const sunMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffb347,
        transparent: true,
        opacity: 0.85
      })
    );
    const sunDisc = new THREE.Mesh(sunGeo, sunMat);
    sunDisc.position.set(0, 5.4, -36);
    scene.add(sunDisc);

    // 4. Hidden 3D Kombucha Easter Egg Crystal Orb (behind center archway)
    const kombuchaGroup = new THREE.Group();
    kombuchaGroup.position.set(0, 4.6, -6.2);
    const kOrbGeo = track(new THREE.OctahedronGeometry(0.42, 0));
    const kOrbMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x39ff14,
        emissive: 0xffaa00,
        emissiveIntensity: 0.65,
        metalness: 0.4,
        roughness: 0.2,
        wireframe: false
      })
    );
    const kOrb = new THREE.Mesh(kOrbGeo, kOrbMat);
    kOrb.userData = { isKombucha: true };
    kombuchaGroup.add(kOrb);

    const kHaloGeo = track(new THREE.TorusGeometry(0.68, 0.025, 10, 32));
    const kHaloMat = track(
      new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.7 })
    );
    const kHalo = new THREE.Mesh(kHaloGeo, kHaloMat);
    kombuchaGroup.add(kHalo);
    scene.add(kombuchaGroup);

    // 5. Five Interactive 3D Holographic Book Pedestals Arranged in a Semicircular Arc
    const pedestalEntries = [];
    const clickableMeshes = [kOrb];

    const arcRadius = 5.4;
    const totalBooks = BOOKS.length;

    BOOKS.forEach((book, i) => {
      const t = totalBooks > 1 ? i / (totalBooks - 1) : 0.5;
      const angle = (t - 0.5) * Math.PI * 0.78; // graceful coastal semicircle
      const px = Math.sin(angle) * arcRadius;
      const pz = -Math.cos(angle) * arcRadius + 1.2;

      const group = new THREE.Group();
      group.position.set(px, 0.08, pz);
      group.lookAt(0, 0.08, 4.2);

      // Tiered Obsidian Plinth
      const baseGeo = track(new THREE.CylinderGeometry(0.88, 1.05, 0.22, 24));
      const baseMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x0a1c2e,
          metalness: 0.75,
          roughness: 0.25
        })
      );
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = 0.11;
      group.add(baseMesh);

      const pillarGeo = track(new THREE.CylinderGeometry(0.58, 0.72, 1.05, 24));
      const pillarMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x081524,
          metalness: 0.8,
          roughness: 0.2
        })
      );
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.y = 0.72;
      pillar.userData = { bookId: book.id };
      group.add(pillar);
      clickableMeshes.push(pillar);

      // Glowing Pedestal Collar Ring
      const collarGeo = track(new THREE.TorusGeometry(0.66, 0.04, 12, 32));
      collarGeo.rotateX(Math.PI / 2);
      const collarMat = track(
        new THREE.MeshBasicMaterial({
          color: book.hexInt,
          transparent: true,
          opacity: 0.9
        })
      );
      const collar = new THREE.Mesh(collarGeo, collarMat);
      collar.position.y = 1.26;
      group.add(collar);

      // Translucent Holographic Projection Beam Cone
      const beamGeo = track(new THREE.ConeGeometry(0.82, 1.85, 24, 1, true));
      const beamMat = track(
        new THREE.MeshBasicMaterial({
          color: book.hexInt,
          transparent: true,
          opacity: 0.14,
          side: THREE.DoubleSide,
          depthWrite: false
        })
      );
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.y = 2.15;
      beam.rotation.x = Math.PI;
      group.add(beam);

      // Floating 3D Book Mesh with CanvasTexture Cover
      const coverTex = track(createBookCoverTexture(book));
      const spineMat = track(
        new THREE.MeshStandardMaterial({
          color: book.hexInt,
          emissive: book.hexInt,
          emissiveIntensity: 0.35,
          metalness: 0.6,
          roughness: 0.3
        })
      );
      const pageMat = track(
        new THREE.MeshStandardMaterial({
          color: 0xdbeafe,
          roughness: 0.7,
          metalness: 0.05
        })
      );
      const frontMat = track(
        new THREE.MeshBasicMaterial({
          map: coverTex,
          color: 0xffffff
        })
      );

      const bookGeo = track(new THREE.BoxGeometry(0.86, 1.22, 0.16));
      const bookMesh = new THREE.Mesh(bookGeo, [
        pageMat,
        spineMat,
        pageMat,
        pageMat,
        frontMat,
        spineMat
      ]);
      bookMesh.position.y = 2.25;
      bookMesh.userData = { bookId: book.id };
      group.add(bookMesh);
      clickableMeshes.push(bookMesh);

      // Rotating Orbital Halo Ring around each book
      const haloGeo = track(new THREE.TorusGeometry(0.84, 0.022, 10, 40));
      const haloMat = track(
        new THREE.MeshBasicMaterial({
          color: book.hexInt,
          transparent: true,
          opacity: 0.55
        })
      );
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.y = 2.25;
      halo.rotation.x = Math.PI * 0.35;
      group.add(halo);

      // Local Accent PointLight on Pedestal (lightweight for Quadro P620)
      scene.add(group);
      pedestalEntries.push({
        book,
        group,
        bookMesh,
        halo,
        haloMat,
        beamMat,
        collarMat,
        worldPos: new THREE.Vector3(px, 2.15, pz),
        focusCamPos: new THREE.Vector3(px * 1.48, 3.2, pz + 3.8)
      });
    });

    // 6. Floating Bioluminescent Starfield & Coastal Harmonic Motes
    const moteCount = 340;
    const motePositions = new Float32Array(moteCount * 3);
    for (let i = 0; i < moteCount; i++) {
      motePositions[i * 3] = (Math.random() - 0.5) * 46;
      motePositions[i * 3 + 1] = Math.random() * 16 + 0.5;
      motePositions[i * 3 + 2] = (Math.random() - 0.5) * 46 - 4;
    }
    const moteGeo = track(new THREE.BufferGeometry());
    moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
    const moteMat = track(
      new THREE.PointsMaterial({
        color: 0x7dd3fc,
        size: 0.14,
        transparent: true,
        opacity: 0.78
      })
    );
    const motes = new THREE.Points(moteGeo, moteMat);
    scene.add(motes);

    // Raycaster for hover + click pedestal selection
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let hoveredId = null;

    const updatePointer = (ev) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev) => {
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitData = hits[0].object.userData;
        renderer.domElement.style.cursor = 'pointer';
        if (hitData.isKombucha) {
          hoveredId = 'kombucha';
          setHoveredBook({ id: 'kombucha', titleEn: '🍹 Hidden Kombucha Frequency Orb (528 Hz)', titleJa: '🍹 コンブチャ528Hzオーブ' });
        } else if (hitData.bookId && hitData.bookId !== hoveredId) {
          hoveredId = hitData.bookId;
          const b = BOOKS.find((item) => item.id === hitData.bookId) || null;
          setHoveredBook(b);
        }
      } else if (hoveredId !== null) {
        hoveredId = null;
        renderer.domElement.style.cursor = 'grab';
        setHoveredBook(null);
      }
    };

    let downPos = { x: 0, y: 0 };
    const onPointerDown = (ev) => {
      downPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev) => {
      const dist = Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y);
      if (dist > 6) return; // user dragged to orbit
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0) {
        const hitData = hits[0].object.userData;
        if (hitData.isKombucha) {
          unlockKombucha();
        } else if (hitData.bookId) {
          selectBookById(hitData.bookId, true);
        }
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize observer
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let frameId;
    const clock = new THREE.Clock();
    const overviewCam = new THREE.Vector3(0, 5.2, 13.5);
    const overviewTarget = new THREE.Vector3(0, 1.5, -1.2);
    const desiredCam = new THREE.Vector3();
    const desiredTarget = new THREE.Vector3();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Animate Tauranganui ocean waves
      const posAttr = oceanGeo.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        const z = posAttr.getZ(i);
        const wave =
          Math.sin(x * 0.16 + elapsed * 1.1) * 0.24 +
          Math.cos(z * 0.14 - elapsed * 0.85) * 0.2;
        posAttr.setY(i, oceanBaseY[i] + wave);
      }
      posAttr.needsUpdate = true;

      // Animate pedestals & floating 3D holographic books
      const activeId = selectedIdRef.current;
      const kMode = kombuchaRef.current;

      pedestalEntries.forEach((entry, idx) => {
        const isSelected = entry.book.id === activeId;
        const isHovered = entry.book.id === hoveredId;

        entry.bookMesh.position.y = 2.25 + Math.sin(elapsed * 1.7 + idx * 1.1) * 0.14;
        entry.bookMesh.rotation.y = elapsed * (isSelected ? 0.65 : 0.35) + idx * 0.6;

        entry.halo.rotation.z = elapsed * (isSelected ? 1.1 : 0.55);
        entry.halo.rotation.y = elapsed * 0.4;
        const scale = isSelected ? 1.16 : isHovered ? 1.08 : 1.0;
        entry.bookMesh.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);

        entry.beamMat.opacity = isSelected ? 0.26 : isHovered ? 0.2 : 0.11;
        entry.haloMat.opacity = isSelected ? 0.95 : isHovered ? 0.78 : 0.45;
      });

      // Animate hidden Kombucha crystal orb & 528 Hz aura shift
      kOrb.rotation.y = elapsed * (kMode ? 2.4 : 0.9);
      kOrb.rotation.x = elapsed * 0.6;
      kHalo.rotation.z = -elapsed * 1.2;
      kombuchaGroup.position.y = 4.6 + Math.sin(elapsed * 2.0) * 0.22;

      if (kMode) {
        auraLight.color.setHex(0xffc94d);
        archMat.emissive.setHex(0xffaa00);
        moteMat.color.setHex(0xffe066);
      } else {
        auraLight.color.setHex(0x00f0ff);
        archMat.emissive.setHex(0x00a8cc);
        moteMat.color.setHex(0x7dd3fc);
      }

      motes.rotation.y = elapsed * 0.035;

      // Smooth camera mode handling
      const mode = cameraModeRef.current;
      if (mode === 'tour') {
        const tourAngle = elapsed * 0.22;
        desiredCam.set(Math.sin(tourAngle) * 12.8, 4.8 + Math.sin(elapsed * 0.4) * 0.9, Math.cos(tourAngle) * 12.8);
        camera.position.lerp(desiredCam, 0.04);
        controls.target.lerp(overviewTarget, 0.05);
      } else if (mode === 'focus') {
        const activeEntry = pedestalEntries.find((e) => e.book.id === activeId);
        if (activeEntry) {
          camera.position.lerp(activeEntry.focusCamPos, 0.055);
          desiredTarget.copy(activeEntry.worldPos);
          controls.target.lerp(desiredTarget, 0.07);
        }
      } else if (mode === 'overview_snap') {
        camera.position.lerp(overviewCam, 0.07);
        controls.target.lerp(overviewTarget, 0.07);
        if (camera.position.distanceTo(overviewCam) < 0.15) {
          cameraModeRef.current = 'overview';
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      disposables.forEach((d) => {
        if (d && typeof d.dispose === 'function') d.dispose();
      });
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [selectBookById, unlockKombucha]);

  const paypalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(
    PAYPAL_BUSINESS
  )}&item_name=${encodeURIComponent(
    `${selectedBook.titleEn} by ${selectedBook.author} (Fluid Motion TV Digital Edition - Tier $${selectedTier})`
  )}&amount=${selectedTier}&currency_code=USD&no_shipping=1`;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #071b2e 0%, #020810 100%)',
        color: '#e6f7ff',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '18px 20px 36px'
      }}
    >
      {/* Mall Top Header */}
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          borderBottom: '1px solid rgba(0,240,255,0.25)',
          paddingBottom: '14px'
        }}
      >
        <div>
          <h1 style={{ margin: 0, letterSpacing: '1.6px', fontSize: '1.45rem', color: '#00f0ff' }}>
            FLUID MOTION TV —{' '}
            {isJa ? '3D没入型ビーチフロント・ホログラムモール' : '3D IMMERSIVE BEACHFRONT HOLOGRAM MALL'}
          </h1>
          <p style={{ margin: '4px 0 0', opacity: 0.78, fontSize: '0.86rem' }}>
            {isJa
              ? 'ニュージーランド西海岸（Tauranganui）• ゼロトラッキング主権ストアフロント'
              : 'West Coast, New Zealand (Tauranganui) • Zero-Tracking Sovereign Storefront'}
            {' • '}
            <span style={{ color: d9Clock.isApex ? '#ffaa00' : '#39ff14', fontWeight: 700 }}>
              {d9Clock.label} ({d9Clock.phase})
            </span>
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={() => {
              cameraModeRef.current = 'overview_snap';
              setCameraMode('overview');
            }}
            style={{
              background: cameraMode === 'overview' ? 'rgba(0,240,255,0.22)' : 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(0,240,255,0.5)',
              color: '#e6f7ff',
              padding: '7px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600
            }}
          >
            {isJa ? '全体表示' : 'Mall Overview'}
          </button>
          <button
            onClick={() => setCameraMode('focus')}
            style={{
              background: cameraMode === 'focus' ? 'rgba(0,240,255,0.22)' : 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(0,240,255,0.5)',
              color: '#e6f7ff',
              padding: '7px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600
            }}
          >
            {isJa ? '選択台座フォーカス' : 'Focus Pedestal'}
          </button>
          <button
            onClick={() => setCameraMode((m) => (m === 'tour' ? 'overview' : 'tour'))}
            style={{
              background: cameraMode === 'tour' ? 'rgba(255,170,0,0.25)' : 'rgba(255,255,255,0.05)',
              border: '1px solid rgba(255,170,0,0.6)',
              color: '#fde68a',
              padding: '7px 12px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 600
            }}
          >
            {cameraMode === 'tour'
              ? isJa
                ? 'ツアー停止'
                : 'Stop Tour'
              : isJa
              ? '3D自動ツアー'
              : '3D Auto-Tour'}
          </button>
          <button
            onClick={() => setLang(isJa ? 'en' : 'ja')}
            style={{
              background: 'rgba(0,240,255,0.14)',
              border: '1px solid #00f0ff',
              color: '#00f0ff',
              padding: '7px 14px',
              borderRadius: '6px',
              cursor: 'pointer',
              fontSize: '0.8rem',
              fontWeight: 700
            }}
          >
            {isJa ? 'ENGLISH' : '日本語 (JA)'}
          </button>
        </div>
      </header>

      {/* Interactive 3D WebGL Beachfront Mall Viewport */}
      <section
        style={{
          position: 'relative',
          marginTop: '16px',
          borderRadius: '16px',
          overflow: 'hidden',
          border: `1px solid ${kombuchaActive ? 'rgba(255, 200, 77, 0.7)' : 'rgba(0, 240, 255, 0.35)'}`,
          boxShadow: kombuchaActive
            ? '0 0 36px rgba(255, 190, 60, 0.25)'
            : '0 0 32px rgba(0, 240, 255, 0.16)'
        }}
      >
        <div
          ref={mountRef}
          style={{ width: '100%', height: '500px', display: 'block', cursor: 'grab' }}
        />

        {/* Floating Top-Left Interactive Hint / Hover Badge */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            pointerEvents: 'none',
            background: 'rgba(4, 15, 28, 0.82)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(0,240,255,0.3)',
            borderRadius: '10px',
            padding: '8px 12px',
            fontSize: '0.78rem',
            maxWidth: '340px'
          }}
        >
          <div style={{ fontWeight: 700, color: hoveredBook ? '#ffaa00' : '#00f0ff' }}>
            {hoveredBook
              ? isJa
                ? hoveredBook.titleJa
                : hoveredBook.titleEn
              : isJa
              ? '3D台座をクリックして選択 • ドラッグで回転 • スクロールで拡大'
              : 'Click any 3D Pedestal to Inspect • Drag to Orbit • Scroll to Zoom'}
          </div>
          {kombuchaActive && (
            <div style={{ marginTop: '4px', color: '#ffd166', fontWeight: 700 }}>
              🍹 528 Hz Kombucha Frequency Active
            </div>
          )}
        </div>

        {/* Floating Bottom-Right Active Pedestal Quick Summary */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            background: 'rgba(4, 15, 28, 0.86)',
            backdropFilter: 'blur(10px)',
            border: `1px solid ${selectedBook.pedestalColor}`,
            borderRadius: '12px',
            padding: '10px 14px',
            maxWidth: '300px',
            fontSize: '0.8rem'
          }}
        >
          <div style={{ color: selectedBook.pedestalColor, fontWeight: 700, fontSize: '0.72rem', letterSpacing: '1px' }}>
            {selectedBook.zone} • ${selectedBook.tier} DEFAULT
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.96rem', marginTop: '2px' }}>
            {isJa ? selectedBook.titleJa : selectedBook.titleEn}
          </div>
          <div style={{ opacity: 0.78, marginTop: '2px' }}>{selectedBook.author}</div>
        </div>
      </section>

      {/* 5-Pedestal Holographic Showcase Cards (2-Way Synced with 3D Scene) */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '14px',
          marginTop: '20px'
        }}
      >
        {BOOKS.map((book) => {
          const active = selectedBook.id === book.id;
          return (
            <div
              key={book.id}
              onClick={() => selectBookById(book.id, true)}
              style={{
                cursor: 'pointer',
                padding: '16px',
                borderRadius: '12px',
                background: active ? 'rgba(0, 240, 255, 0.12)' : 'rgba(255, 255, 255, 0.03)',
                border: `1px solid ${active ? book.pedestalColor : 'rgba(255,255,255,0.12)'}`,
                boxShadow: active ? `0 0 20px ${book.pedestalColor}33` : 'none',
                transition: 'all 0.2s ease'
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1.3px',
                  color: book.pedestalColor,
                  fontWeight: 700
                }}
              >
                {book.zone} • ${book.tier}
              </div>
              <h2 style={{ margin: '8px 0 4px', fontSize: '1.05rem' }}>
                {isJa ? book.titleJa : book.titleEn}
              </h2>
              <div style={{ fontSize: '0.8rem', opacity: 0.75, marginBottom: '8px' }}>
                {book.author}
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', lineHeight: 1.45, opacity: 0.88 }}>
                {isJa ? book.summaryJa : book.summaryEn}
              </p>
            </div>
          );
        })}
      </section>

      {/* Sovereign PayPal Checkout + Zone 11 Local Audio Deck */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: '18px',
          marginTop: '22px'
        }}
      >
        {/* Nonary Tier Selector & PayPal Digital Checkout */}
        <section
          style={{
            padding: '20px',
            borderRadius: '14px',
            background: 'rgba(0, 20, 36, 0.78)',
            border: '1px solid rgba(0,240,255,0.25)'
          }}
        >
          <h3 style={{ margin: '0 0 12px', color: '#00f0ff', fontSize: '1.02rem' }}>
            {isJa
              ? 'デジタル出版ティア選択 (3と9の調和倍数)'
              : 'Harmonic USD Tier Selector (Multiples of 3 & 9)'}
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
            {TIERS.map((amount) => (
              <button
                key={amount}
                onClick={() => setSelectedTier(amount)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '7px',
                  border:
                    selectedTier === amount
                      ? '2px solid #00f0ff'
                      : '1px solid rgba(255,255,255,0.2)',
                  background: selectedTier === amount ? 'rgba(0,240,255,0.2)' : 'transparent',
                  color: '#fff',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.84rem'
                }}
              >
                ${amount}
              </button>
            ))}
          </div>

          <a
            href={paypalUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              padding: '12px 24px',
              borderRadius: '8px',
              background: '#00f0ff',
              color: '#020810',
              fontWeight: 700,
              textDecoration: 'none',
              fontSize: '0.92rem'
            }}
          >
            {isJa
              ? `PayPalでデジタル版を購入 ($${selectedTier} USD)`
              : `Acquire Digital Edition via PayPal ($${selectedTier} USD)`}
          </a>
          <div style={{ marginTop: '10px', fontSize: '0.78rem', opacity: 0.7 }}>
            Verified Business PayPal: <strong>{PAYPAL_BUSINESS}</strong> • Digital Publications Only
          </div>
        </section>

        {/* Zone 11 Local Audio Deck & Portal Links */}
        <section
          style={{
            padding: '20px',
            borderRadius: '14px',
            background: 'rgba(0, 20, 36, 0.78)',
            border: '1px solid rgba(255,170,0,0.28)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '12px'
          }}
        >
          <div>
            <h3 style={{ margin: '0 0 8px', color: '#ffaa00', fontSize: '1.02rem' }}>
              {isJa ? 'ゾーン11 音響デッキ & クレジット' : 'Zone 11 Local Audio Deck & Credits'}
            </h3>
            <p style={{ margin: '0 0 10px', fontSize: '0.82rem', opacity: 0.85 }}>
              <strong>Raw Power</strong> by <strong>Raw Proof</strong> (default 35% volume) • Zone 11
              Credits: <strong>Dawn Rainstar Milazzo &amp; Raw Proof</strong>
            </p>
            <audio
              ref={audioRef}
              controls
              preload="none"
              muted={audioMuted}
              src="/audio/raw-power.mp3"
              style={{ width: '100%', height: '36px' }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button
              onClick={() => triggerHarmonicChime(432)}
              style={{
                padding: '7px 12px',
                borderRadius: '7px',
                border: '1px solid rgba(57,255,20,0.5)',
                background: 'rgba(57,255,20,0.12)',
                color: '#86efac',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.8rem'
              }}
            >
              432 Hz Chime
            </button>
            <button
              onClick={() => triggerHarmonicChime(528)}
              style={{
                padding: '7px 12px',
                borderRadius: '7px',
                border: '1px solid rgba(255,170,0,0.5)',
                background: 'rgba(255,170,0,0.12)',
                color: '#fde68a',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.8rem'
              }}
            >
              528 Hz Apex Chime
            </button>
            <button
              onClick={() => setAudioMuted((m) => !m)}
              style={{
                padding: '7px 12px',
                borderRadius: '7px',
                border: '1px solid rgba(255,255,255,0.2)',
                background: 'transparent',
                color: '#cde6f5',
                cursor: 'pointer',
                fontSize: '0.8rem'
              }}
            >
              {audioMuted ? 'Unmute Deck' : 'Mute Deck'}
            </button>
            <a
              href="https://fluidmotiontv.site/aetheria.html"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                padding: '7px 12px',
                borderRadius: '7px',
                border: '1px solid rgba(0,240,255,0.4)',
                color: '#7dd3fc',
                textDecoration: 'none',
                fontSize: '0.8rem',
                fontWeight: 600
              }}
            >
              Aetheria 3D Books ↗
            </a>
          </div>
        </section>
      </div>

      {/* Footer + Hidden Kombucha Easter Egg Glyph */}
      <footer
        style={{
          marginTop: '28px',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          fontSize: '0.8rem',
          opacity: 0.72
        }}
      >
        <span>
          Fluid Motion TV • West Coast, New Zealand (Tauranganui) • 432 Hz / 528 Hz Harmonic
          Architecture
        </span>
        <span
          onClick={() => {
            const next = kombuchaClicks + 1;
            setKombuchaClicks(next);
            if (next >= 3) unlockKombucha();
          }}
          title="FlowTouch 3D Easter Egg"
          style={{ cursor: 'pointer', userSelect: 'none' }}
        >
          {kombuchaActive || kombuchaClicks >= 3
            ? '🍹 Kombucha Frequency Unlocked (528 Hz)'
            : '◈'}
        </span>
      </footer>
    </div>
  );
}
