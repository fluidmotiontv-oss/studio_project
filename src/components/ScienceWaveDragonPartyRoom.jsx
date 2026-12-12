import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const PAYPAL_BUSINESS = 'fluidmotion.tv@gmail.com';
const PATRON_TIERS = [3, 9, 18, 27, 54, 270];

const GALLERY_PLATES = [
  { id: 'fmtv-plate-01', title: 'Aetheria Horizon Plate I', img: '/gallery/plates/fmtv-plate-01.webp', thumb: '/gallery/thumbs/fmtv-plate-01.webp', aspect: 1.0, accent: '#ddb073' },
  { id: 'fmtv-plate-02', title: 'Tasman Resonance Plate II', img: '/gallery/plates/fmtv-plate-02.webp', thumb: '/gallery/thumbs/fmtv-plate-02.webp', aspect: 1.0, accent: '#ab5c35' },
  { id: 'fmtv-plate-03', title: 'Harmonic Tide Plate III', img: '/gallery/plates/fmtv-plate-03.webp', thumb: '/gallery/thumbs/fmtv-plate-03.webp', aspect: 0.73, accent: '#e11d48' },
  { id: 'fmtv-plate-04', title: 'Solstice Drift Plate IV', img: '/gallery/plates/fmtv-plate-04.webp', thumb: '/gallery/thumbs/fmtv-plate-04.webp', aspect: 1.0, accent: '#fdc84a' },
  { id: 'fmtv-plate-05', title: 'Dragon 9 Lattice Plate V', img: '/gallery/plates/fmtv-plate-05.webp', thumb: '/gallery/thumbs/fmtv-plate-05.webp', aspect: 1.45, accent: '#2589b4' },
  { id: 'fmtv-plate-06', title: 'Coastal Prism Plate VI', img: '/gallery/plates/fmtv-plate-06.webp', thumb: '/gallery/thumbs/fmtv-plate-06.webp', aspect: 1.45, accent: '#1e95bf' },
  { id: 'fmtv-plate-07', title: 'Tauranganui Glow Plate VII', img: '/gallery/plates/fmtv-plate-07.webp', thumb: '/gallery/thumbs/fmtv-plate-07.webp', aspect: 1.45, accent: '#0caeb1' },
  { id: 'fmtv-plate-08', title: 'Pythagorean Wave Plate VIII', img: '/gallery/plates/fmtv-plate-08.webp', thumb: '/gallery/thumbs/fmtv-plate-08.webp', aspect: 1.0, accent: '#87b71f' },
  { id: 'fmtv-plate-09', title: 'Celestial Reef Plate IX', img: '/gallery/plates/fmtv-plate-09.webp', thumb: '/gallery/thumbs/fmtv-plate-09.webp', aspect: 1.45, accent: '#caad90' },
  { id: 'fmtv-plate-10', title: 'Sovereign Pulse Plate X', img: '/gallery/plates/fmtv-plate-10.webp', thumb: '/gallery/thumbs/fmtv-plate-10.webp', aspect: 1.45, accent: '#158cbd' },
  { id: 'fmtv-plate-11', title: 'Liquid Meridian Plate XI', img: '/gallery/plates/fmtv-plate-11.webp', thumb: '/gallery/thumbs/fmtv-plate-11.webp', aspect: 1.45, accent: '#23acd1' },
  { id: 'fmtv-plate-12', title: 'West Coast Aurora Plate XII', img: '/gallery/plates/fmtv-plate-12.webp', thumb: '/gallery/thumbs/fmtv-plate-12.webp', aspect: 0.72, accent: '#f59e0b' },
  { id: 'fmtv-plate-13', title: 'Apex Sanctuary Plate XIII', img: '/gallery/plates/fmtv-plate-13.webp', thumb: '/gallery/thumbs/fmtv-plate-13.webp', aspect: 0.72, accent: '#289c93' }
];

const SCIENCE_MODES = [
  { id: 'harmonic432', label: '432 Hz Standing Wave', n: 2, m: 3, amp: 0.36, color: 0x00f0ff, formula: 'cos(2πx)·cos(3πz) − cos(3πx)·cos(2πz)' },
  { id: 'apex528', label: '528 Hz Apex Cymatics', n: 3, m: 5, amp: 0.42, color: 0xffaa00, formula: 'cos(3πx)·cos(5πz) − cos(5πx)·cos(3πz)' },
  { id: 'dragon9', label: 'Dragon 9 Lattice (3,9)', n: 3, m: 9, amp: 0.32, color: 0x39ff14, formula: 'cos(3πx)·cos(9πz) − cos(9πx)·cos(3πz)' },
  { id: 'xmasBounce', label: 'Xmas Bounce Resonance', n: 4, m: 7, amp: 0.5, color: 0xf43f5e, formula: 'cos(4πx)·cos(7πz) − cos(7πx)·cos(4πz)' }
];

export default function ScienceWaveDragonPartyRoom() {
  const mountRef = useRef(null);
  const audioRef = useRef(null);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const audioSourceConnectedRef = useRef(false);

  const partyModeRef = useRef(true);
  const bpmRef = useRef(126);
  const scienceModeRef = useRef(SCIENCE_MODES[3]);
  const cameraModeRef = useRef('overview');
  const selectedPlateRef = useRef(GALLERY_PLATES[0].id);
  const bounceTriggerRef = useRef(0);

  const [partyMode, setPartyMode] = useState(true);
  const [bpm, setBpm] = useState(126);
  const [scienceMode, setScienceMode] = useState(SCIENCE_MODES[3]);
  const [cameraMode, setCameraMode] = useState('overview'); // 'overview' | 'dragon' | 'art' | 'orbit'
  const [selectedPlate, setSelectedPlate] = useState(GALLERY_PLATES[0]);
  const [hoveredTitle, setHoveredTitle] = useState(null);
  const [bounceCount, setBounceCount] = useState(0);
  const [patronTier, setPatronTier] = useState(27);

  useEffect(() => {
    partyModeRef.current = partyMode;
  }, [partyMode]);

  useEffect(() => {
    bpmRef.current = bpm;
  }, [bpm]);

  useEffect(() => {
    scienceModeRef.current = scienceMode;
  }, [scienceMode]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    selectedPlateRef.current = selectedPlate.id;
  }, [selectedPlate]);

  // Default local Raw Power audio to 35% volume & wire Web Audio bass analyser on play
  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = 0.35;

    const handlePlay = () => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') ctx.resume();
        if (!audioSourceConnectedRef.current) {
          const src = ctx.createMediaElementSource(el);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 128;
          src.connect(analyser);
          analyser.connect(ctx.destination);
          analyserRef.current = analyser;
          audioSourceConnectedRef.current = true;
        }
      } catch {
        // Fallback smoothly without analyser if blocked
      }
    };

    el.addEventListener('play', handlePlay);
    return () => el.removeEventListener('play', handlePlay);
  }, []);

  // Celebratory harmonic launch chime (432 -> 528 -> 648 -> 864 Hz arpeggio, zero continuous drone)
  const triggerBounceDrop = useCallback(() => {
    bounceTriggerRef.current += 1;
    setBounceCount((c) => c + 1);
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const notes = [432, 528, 648, 864];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now + idx * 0.085);
        gain.gain.setValueAtTime(0.001, now + idx * 0.085);
        gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.085 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.085 + 0.65);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.085);
        osc.stop(now + idx * 0.085 + 0.7);
      });
    } catch {
      // Ignore browser autoplay gate
    }
  }, []);

  const focusPlateById = useCallback((plateId) => {
    const found = GALLERY_PLATES.find((p) => p.id === plateId);
    if (!found) return;
    setSelectedPlate(found);
    setCameraMode('art');
  }, []);

  // Build interactive vanilla Three.js Science & Wave Dragon Art Gallery + Xmas Bounce Party Room
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x040714);
    scene.fog = new THREE.FogExp2(0x040714, 0.017);

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 200);
    camera.position.set(0, 6.8, 17.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 4.0;
    controls.maxDistance = 32;
    controls.target.set(0, 2.8, 0);

    const disposables = [];
    const track = (obj) => {
      disposables.push(obj);
      return obj;
    };

    // Lighting — Party disco-harmonic lights + gallery spotlighting
    scene.add(new THREE.AmbientLight(0x88b8ff, 0.55));
    const hemi = new THREE.HemisphereLight(0x38bdf8, 0x090f20, 0.65);
    scene.add(hemi);

    const discoLightA = new THREE.PointLight(0x00f0ff, 4.2, 34, 1.4);
    discoLightA.position.set(7, 8, 6);
    scene.add(discoLightA);

    const discoLightB = new THREE.PointLight(0xf43f5e, 4.0, 34, 1.4);
    discoLightB.position.set(-7, 8, -5);
    scene.add(discoLightB);

    const treeLight = new THREE.PointLight(0xffcc33, 3.8, 22, 1.4);
    treeLight.position.set(0, 5.2, 0);
    scene.add(treeLight);

    // 1. Real-Time Chladni Cymatics Science Dancefloor
    const floorSize = 26;
    const floorGeo = track(new THREE.PlaneGeometry(floorSize, floorSize, 46, 46));
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x071b30,
        emissive: 0x052842,
        emissiveIntensity: 0.65,
        metalness: 0.72,
        roughness: 0.24,
        wireframe: false,
        flatShading: true
      })
    );
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    scene.add(floorMesh);

    // Glowing Cymatic Wireframe Overlay Grid
    const wireMat = track(
      new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.22
      })
    );
    const floorWire = new THREE.Mesh(floorGeo, wireMat);
    floorWire.position.y = 0.03;
    scene.add(floorWire);

    // Outer Rotunda Dancefloor Ring
    const ringGeo = track(new THREE.TorusGeometry(13.4, 0.14, 12, 72));
    ringGeo.rotateX(Math.PI / 2);
    const ringMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x00c8ff,
        emissiveIntensity: 0.9
      })
    );
    const outerRing = new THREE.Mesh(ringGeo, ringMat);
    outerRing.position.y = 0.15;
    scene.add(outerRing);

    // 2. Centerpiece Holographic Neon Christmas Tree + Bouncing Gift Cubes
    const treeGroup = new THREE.Group();
    scene.add(treeGroup);

    const treeTiers = [
      { y: 1.5, r: 2.35, h: 2.3, color: 0x059669 },
      { y: 3.05, r: 1.85, h: 2.05, color: 0x10b981 },
      { y: 4.45, r: 1.32, h: 1.8, color: 0x34d399 },
      { y: 5.65, r: 0.78, h: 1.45, color: 0x6ee7b7 }
    ];

    treeTiers.forEach((tier) => {
      const coneGeo = track(new THREE.ConeGeometry(tier.r, tier.h, 12, 1, true));
      const coneMat = track(
        new THREE.MeshStandardMaterial({
          color: tier.color,
          emissive: tier.color,
          emissiveIntensity: 0.42,
          transparent: true,
          opacity: 0.78,
          side: THREE.DoubleSide,
          flatShading: true
        })
      );
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.y = tier.y;
      treeGroup.add(cone);

      const trimGeo = track(new THREE.TorusGeometry(tier.r, 0.045, 8, 28));
      trimGeo.rotateX(Math.PI / 2);
      const trimMat = track(new THREE.MeshBasicMaterial({ color: 0xffd166 }));
      const trim = new THREE.Mesh(trimGeo, trimMat);
      trim.position.y = tier.y - tier.h * 0.48;
      treeGroup.add(trim);
    });

    // Spinning Golden Star Topper
    const starGeo = track(new THREE.OctahedronGeometry(0.55, 0));
    const starMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xffd700,
        emissive: 0xffaa00,
        emissiveIntensity: 1.4,
        metalness: 0.8,
        roughness: 0.15
      })
    );
    const starTopper = new THREE.Mesh(starGeo, starMat);
    starTopper.position.y = 6.75;
    treeGroup.add(starTopper);

    // Glowing Tree Ornaments (36 spheres spiraling up the tree)
    const ornamentColors = [0x00f0ff, 0xf43f5e, 0xffd700, 0x39ff14, 0xa855f7];
    const ornamentGeo = track(new THREE.SphereGeometry(0.13, 12, 12));
    const ornaments = [];
    for (let i = 0; i < 36; i++) {
      const frac = i / 35;
      const y = 0.8 + frac * 5.2;
      const r = (1 - frac * 0.78) * 2.28;
      const angle = i * 1.15;
      const col = ornamentColors[i % ornamentColors.length];
      const oMat = track(
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.9,
          metalness: 0.6,
          roughness: 0.2
        })
      );
      const orb = new THREE.Mesh(ornamentGeo, oMat);
      orb.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
      treeGroup.add(orb);
      ornaments.push({ mesh: orb, mat: oMat, phase: i * 0.5 });
    }

    // 9 Bouncing Xmas Gift Cubes around the tree base
    const giftBoxes = [];
    const giftGeo = track(new THREE.BoxGeometry(0.68, 0.68, 0.68));
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const dist = 3.1 + (i % 2) * 0.65;
      const col = ornamentColors[i % ornamentColors.length];
      const gMat = track(
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.35,
          metalness: 0.45,
          roughness: 0.25
        })
      );
      const box = new THREE.Mesh(giftGeo, gMat);
      box.position.set(Math.cos(a) * dist, 0.55, Math.sin(a) * dist);
      scene.add(box);
      giftBoxes.push({ mesh: box, baseX: Math.cos(a) * dist, baseZ: Math.sin(a) * dist, phase: i * 0.7 });
    }

    // 3. Science Exhibit: Upper-Dome Harmonic Plasma Torus-Knot
    const knotGeo = track(new THREE.TorusKnotGeometry(1.55, 0.24, 96, 16, 3, 5));
    const knotMat = track(
      new THREE.MeshStandardMaterial({
        color: 0x00f0ff,
        emissive: 0x38bdf8,
        emissiveIntensity: 0.65,
        metalness: 0.85,
        roughness: 0.15,
        wireframe: true
      })
    );
    const scienceKnot = new THREE.Mesh(knotGeo, knotMat);
    scienceKnot.position.set(0, 9.6, 0);
    scene.add(scienceKnot);

    // 4. Soaring 28-Segment Bioluminescent Wave Dragon!
    const dragonGroup = new THREE.Group();
    scene.add(dragonGroup);
    const dragonSegments = [];
    const segCount = 28;

    const headGeo = track(new THREE.ConeGeometry(0.56, 1.35, 6));
    headGeo.rotateX(Math.PI / 2);
    const bodyGeo = track(new THREE.OctahedronGeometry(0.46, 1));
    const finGeo = track(new THREE.ConeGeometry(0.16, 0.72, 4));

    for (let i = 0; i < segCount; i++) {
      const frac = i / (segCount - 1);
      const isHead = i === 0;
      const segColor = i % 3 === 0 ? 0xffc83d : i % 2 === 0 ? 0x00f0ff : 0x39ff14;
      const segMat = track(
        new THREE.MeshStandardMaterial({
          color: segColor,
          emissive: segColor,
          emissiveIntensity: isHead ? 1.25 : 0.75 - frac * 0.35,
          metalness: 0.7,
          roughness: 0.2,
          flatShading: true
        })
      );

      const segPivot = new THREE.Group();
      const mesh = new THREE.Mesh(isHead ? headGeo : bodyGeo, segMat);
      const scale = isHead ? 1.15 : Math.max(0.28, 1.0 - frac * 0.74);
      mesh.scale.setScalar(scale);
      segPivot.add(mesh);

      if (i > 0 && i % 2 === 0) {
        const fin = new THREE.Mesh(finGeo, segMat);
        fin.position.y = scale * 0.52;
        fin.scale.setScalar(scale * 0.9);
        segPivot.add(fin);
      }

      if (isHead) {
        // Glowing Twin Dragon Horns
        [-0.28, 0.28].forEach((hx) => {
          const horn = new THREE.Mesh(finGeo, segMat);
          horn.position.set(hx, 0.38, -0.25);
          horn.rotation.z = hx > 0 ? -0.45 : 0.45;
          horn.rotation.x = -0.35;
          segPivot.add(horn);
        });
      }

      dragonGroup.add(segPivot);
      dragonSegments.push({ pivot: segPivot, frac });
    }

    // 5. Real Curated 3D Art Gallery Amphitheater (13 Real Fluid Motion TV Plates in an Open 250° Arc!)
    const texLoader = new THREE.TextureLoader();
    const artEntries = [];
    const clickableMeshes = [];
    const galleryRadius = 11.8;

    GALLERY_PLATES.forEach((plate, idx) => {
      const frac = GALLERY_PLATES.length > 1 ? idx / (GALLERY_PLATES.length - 1) : 0.5;
      const angle = (frac - 0.5) * Math.PI * 1.38; // Open front entrance facing camera (+Z), no backs blocking view!
      const px = Math.sin(angle) * galleryRadius;
      const pz = -Math.cos(angle) * galleryRadius;

      const artGroup = new THREE.Group();
      artGroup.position.set(px, 3.15, pz);
      artGroup.lookAt(0, 3.15, 2.2);

      const frameH = 2.55;
      const frameW = Math.min(3.35, Math.max(1.75, frameH * plate.aspect));

      // Glowing Neon Frame Backing
      const accentInt = parseInt(plate.accent.replace('#', ''), 16) || 0x00f0ff;
      const frameGeo = track(new THREE.BoxGeometry(frameW + 0.24, frameH + 0.24, 0.14));
      const frameMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x0b1c30,
          emissive: accentInt,
          emissiveIntensity: 0.72,
          metalness: 0.65,
          roughness: 0.22
        })
      );
      const frameMesh = new THREE.Mesh(frameGeo, frameMat);
      frameMesh.userData = { plateId: plate.id };
      artGroup.add(frameMesh);

      // Self-Lit Backlit Gallery Lightbox Canvas Face (always vibrant from every angle!)
      const tex = track(texLoader.load(plate.img));
      tex.colorSpace = THREE.SRGBColorSpace;
      const artGeo = track(new THREE.PlaneGeometry(frameW, frameH));
      const artMat = track(
        new THREE.MeshBasicMaterial({
          map: tex,
          color: 0xffffff
        })
      );
      const artMesh = new THREE.Mesh(artGeo, artMat);
      artMesh.position.z = 0.085;
      artMesh.userData = { plateId: plate.id };
      artGroup.add(artMesh);

      // Slim Gallery Pedestal Pillar below Frame
      const postGeo = track(new THREE.CylinderGeometry(0.08, 0.14, 1.75, 12));
      const postMat = track(
        new THREE.MeshStandardMaterial({
          color: 0x0f253a,
          emissive: accentInt,
          emissiveIntensity: 0.25
        })
      );
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.y = -2.2;
      artGroup.add(post);

      scene.add(artGroup);
      clickableMeshes.push(artMesh, frameMesh);

      const inwardDir = new THREE.Vector3(-px, 0, -pz).normalize();
      const focusCamPos = new THREE.Vector3(
        px + inwardDir.x * 4.5,
        3.25,
        pz + inwardDir.z * 4.5
      );
      artEntries.push({
        plate,
        group: artGroup,
        frameMat,
        worldPos: new THREE.Vector3(px, 3.1, pz),
        focusCamPos
      });
    });

    // 6. Physics-Driven Bouncing Party Orbs (28 Neon Orbs!)
    const bounceOrbs = [];
    const bounceGeo = track(new THREE.SphereGeometry(0.32, 16, 16));
    for (let i = 0; i < 28; i++) {
      const col = ornamentColors[i % ornamentColors.length];
      const bMat = track(
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.85,
          metalness: 0.4,
          roughness: 0.2
        })
      );
      const orb = new THREE.Mesh(bounceGeo, bMat);
      const a = (i / 28) * Math.PI * 2;
      const rad = 4.2 + (i % 5) * 1.15;
      orb.position.set(Math.cos(a) * rad, 1.2 + (i % 4) * 1.1, Math.sin(a) * rad);
      scene.add(orb);
      bounceOrbs.push({
        mesh: orb,
        vy: 0.5 + Math.random() * 3.5,
        angle: a,
        rad,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (0.2 + (i % 4) * 0.08)
      });
    }

    // 7. Holographic Xmas Snowfall & Sparkle Particles (320 particles)
    const snowCount = 320;
    const snowPos = new Float32Array(snowCount * 3);
    for (let i = 0; i < snowCount; i++) {
      snowPos[i * 3] = (Math.random() - 0.5) * 32;
      snowPos[i * 3 + 1] = Math.random() * 14 + 0.5;
      snowPos[i * 3 + 2] = (Math.random() - 0.5) * 32;
    }
    const snowGeo = track(new THREE.BufferGeometry());
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
    const snowMat = track(
      new THREE.PointsMaterial({
        color: 0xe0f7ff,
        size: 0.16,
        transparent: true,
        opacity: 0.82
      })
    );
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // Raycaster for clicking & hovering gallery plates
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const updatePointer = (ev) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerMove = (ev) => {
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.plateId) {
        renderer.domElement.style.cursor = 'pointer';
        const p = GALLERY_PLATES.find((x) => x.id === hits[0].object.userData.plateId);
        setHoveredTitle(p ? p.title : null);
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredTitle(null);
      }
    };

    const onPointerDown = (ev) => {
      downPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerUp = (ev) => {
      if (Math.hypot(ev.clientX - downPos.x, ev.clientY - downPos.y) > 6) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      if (hits.length > 0 && hits[0].object.userData.plateId) {
        focusPlateById(hits[0].object.userData.plateId);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop
    let frameId;
    const clock = new THREE.Clock();
    let lastBounceSeen = bounceTriggerRef.current;
    const freqData = new Uint8Array(64);
    const overviewCam = new THREE.Vector3(0, 6.8, 17.5);
    const overviewTarget = new THREE.Vector3(0, 2.8, 0);
    const desiredCam = new THREE.Vector3();
    const dragonPosAt = (t, out) => {
      const r = 6.6 + Math.sin(t * 0.85) * 1.4;
      out.set(
        Math.cos(t) * r,
        4.6 + Math.sin(t * 2.1) * 1.85,
        Math.sin(t) * r
      );
      return out;
    };
    const tmpPos = new THREE.Vector3();
    const tmpNext = new THREE.Vector3();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      const isParty = partyModeRef.current;
      const currentBpm = bpmRef.current;
      const beatFreq = (currentBpm / 60) * Math.PI * 2;
      const beatPulse = Math.pow(0.5 + 0.5 * Math.sin(elapsed * beatFreq), 3);

      // Optional live bass energy from Raw Power audio analyser
      let audioEnergy = 0;
      if (analyserRef.current) {
        analyserRef.current.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < 12; i++) sum += freqData[i];
        audioEnergy = sum / (12 * 255);
      }

      const energy = (isParty ? 0.55 + beatPulse * 0.65 : 0.25) + audioEnergy * 1.1;

      // Handle manual BOUNCE DROP trigger
      let dropKick = false;
      if (bounceTriggerRef.current !== lastBounceSeen) {
        lastBounceSeen = bounceTriggerRef.current;
        dropKick = true;
      }

      // 1. Update Chladni Cymatics Science Floor
      const sm = scienceModeRef.current;
      wireMat.color.setHex(sm.color);
      const posAttr = floorGeo.attributes.position;
      const scaleF = 1 / (floorSize * 0.5);
      const amp = sm.amp * (0.75 + energy * 0.6);
      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i) * scaleF;
        const z = posAttr.getZ(i) * scaleF;
        const chladni =
          Math.cos(sm.n * Math.PI * x + elapsed * 0.7) * Math.cos(sm.m * Math.PI * z) -
          Math.cos(sm.m * Math.PI * x) * Math.cos(sm.n * Math.PI * z - elapsed * 0.7);
        posAttr.setY(i, chladni * amp);
      }
      posAttr.needsUpdate = true;

      // 2. Animate Soaring 28-Segment Wave Dragon
      const dragonSpeed = isParty ? 0.82 + audioEnergy * 0.6 : 0.42;
      const headT = elapsed * dragonSpeed;
      dragonSegments.forEach((seg, idx) => {
        const segT = headT - idx * 0.145;
        dragonPosAt(segT, tmpPos);
        dragonPosAt(segT + 0.08, tmpNext);
        // Add subtle harmonic wave ripple along spine
        tmpPos.y += Math.sin(elapsed * 4.5 - idx * 0.55) * (0.14 + beatPulse * 0.14);
        seg.pivot.position.copy(tmpPos);
        seg.pivot.lookAt(tmpNext);
      });

      // 3. Animate Xmas Tree, Ornaments, Gift Boxes, and Science Knot
      treeGroup.rotation.y = elapsed * (isParty ? 0.45 : 0.15);
      starTopper.rotation.y = elapsed * 2.2;
      const treeScale = 1 + (isParty ? beatPulse * 0.045 + audioEnergy * 0.06 : 0);
      treeGroup.scale.set(treeScale, 1 + (treeScale - 1) * 1.4, treeScale);

      ornaments.forEach((o) => {
        o.mat.emissiveIntensity = 0.55 + (isParty ? (0.5 + 0.5 * Math.sin(elapsed * 5 + o.phase)) * 1.1 : 0.35);
      });

      giftBoxes.forEach((g) => {
        const hop = isParty ? Math.abs(Math.sin(elapsed * (beatFreq * 0.5) + g.phase)) * (0.55 + audioEnergy * 0.8) : 0.05;
        g.mesh.position.y = 0.48 + hop;
        g.mesh.rotation.y = elapsed * 1.1 + g.phase;
      });

      scienceKnot.rotation.x = elapsed * 0.4;
      scienceKnot.rotation.y = elapsed * 0.65;
      knotMat.color.setHex(sm.color);
      knotMat.emissive.setHex(sm.color);

      // Disco-Harmonic Party Lighting
      if (isParty) {
        discoLightA.position.set(Math.cos(elapsed * 1.3) * 9, 8.5, Math.sin(elapsed * 1.3) * 9);
        discoLightB.position.set(Math.cos(-elapsed * 1.1) * 9, 8.5, Math.sin(-elapsed * 1.1) * 9);
        discoLightA.intensity = 3.5 + beatPulse * 2.8 + audioEnergy * 3.5;
        discoLightB.intensity = 3.5 + (1 - beatPulse) * 2.8 + audioEnergy * 3.5;
      } else {
        discoLightA.intensity = 2.4;
        discoLightB.intensity = 2.0;
      }

      // 4. Physics-Driven Bouncing Party Orbs
      const gravity = -12.5;
      bounceOrbs.forEach((b) => {
        if (dropKick) {
          b.vy = 7.5 + Math.random() * 4.5;
        }
        b.vy += gravity * dt;
        b.mesh.position.y += b.vy * dt;
        if (b.mesh.position.y < 0.45) {
          b.mesh.position.y = 0.45;
          const minRebound = isParty ? 4.8 + beatPulse * 2.4 + audioEnergy * 3.8 : 1.9;
          b.vy = Math.max(Math.abs(b.vy) * 0.82, minRebound);
        }
        b.angle += b.orbitSpeed * dt * (isParty ? 1.35 : 0.5);
        b.mesh.position.x = Math.cos(b.angle) * b.rad;
        b.mesh.position.z = Math.sin(b.angle) * b.rad;
      });

      // 5. Holographic Snowfall / Confetti
      const sAttr = snowGeo.attributes.position;
      const fallSpeed = isParty ? 1.85 : 0.75;
      for (let i = 0; i < snowCount; i++) {
        let sy = sAttr.getY(i) - fallSpeed * dt;
        if (sy < 0.2) sy = 14.5;
        sAttr.setY(i, sy);
      }
      sAttr.needsUpdate = true;

      // Highlight selected art frame
      const selPlateId = selectedPlateRef.current;
      artEntries.forEach((entry) => {
        const isSel = entry.plate.id === selPlateId;
        entry.frameMat.emissiveIntensity = isSel ? 1.15 : 0.35;
      });

      // Camera Modes
      const camMode = cameraModeRef.current;
      if (camMode === 'orbit') {
        const a = elapsed * 0.24;
        desiredCam.set(Math.sin(a) * 16.2, 6.2 + Math.sin(elapsed * 0.4) * 1.2, Math.cos(a) * 16.2);
        camera.position.lerp(desiredCam, 0.04);
        controls.target.lerp(overviewTarget, 0.05);
      } else if (camMode === 'dragon') {
        // Chase camera gliding behind the Wave Dragon head
        dragonPosAt(headT - 0.55, desiredCam);
        desiredCam.y += 1.6;
        camera.position.lerp(desiredCam, 0.07);
        dragonPosAt(headT + 0.35, tmpNext);
        controls.target.lerp(tmpNext, 0.09);
      } else if (camMode === 'art') {
        const targetArt = artEntries.find((e) => e.plate.id === selPlateId);
        if (targetArt) {
          camera.position.lerp(targetArt.focusCamPos, 0.06);
          controls.target.lerp(targetArt.worldPos, 0.08);
        }
      } else if (camMode === 'overview_snap') {
        camera.position.lerp(overviewCam, 0.07);
        controls.target.lerp(overviewTarget, 0.07);
        if (camera.position.distanceTo(overviewCam) < 0.2) {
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
  }, [focusPlateById]);

  const paypalUrl = `https://www.paypal.com/cgi-bin/webscr?cmd=_xclick&business=${encodeURIComponent(
    PAYPAL_BUSINESS
  )}&item_name=${encodeURIComponent(
    `Fluid Motion TV Xmas Launch Patron Edition — ${selectedPlate.title} ($${patronTier} USD)`
  )}&amount=${patronTier}&currency_code=USD&no_shipping=1`;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #0c1430 0%, #030712 100%)',
        color: '#e6f7ff',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '18px 20px 36px'
      }}
    >
      {/* Header */}
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          borderBottom: '1px solid rgba(0, 240, 255, 0.28)',
          paddingBottom: '14px'
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: '1.45rem', letterSpacing: '1.4px', color: '#00f0ff' }}>
            🐉 FLUID MOTION TV — SCIENCE &amp; WAVE DRAGON ART GALLERY • XMAS BOUNCE PARTY ROOM
          </h1>
          <p style={{ margin: '4px 0 0', opacity: 0.8, fontSize: '0.86rem' }}>
            West Coast, New Zealand (Tauranganui) • Live Chladni Cymatics Floor • 13 Curated Art Plates • Zero Tracking
          </p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <button
            onClick={() => setPartyMode((p) => !p)}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: partyMode ? '1px solid #f43f5e' : '1px solid #00f0ff',
              background: partyMode ? 'rgba(244, 63, 94, 0.25)' : 'rgba(0, 240, 255, 0.16)',
              color: partyMode ? '#ffe4e6' : '#00f0ff',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: '0.82rem'
            }}
          >
            {partyMode ? '🎄 XMAS BOUNCE PARTY: ON' : '🔬 SCIENCE GALLERY CALM'}
          </button>

          <button
            onClick={triggerBounceDrop}
            style={{
              padding: '8px 16px',
              borderRadius: '8px',
              border: '1px solid #ffd700',
              background: 'linear-gradient(135deg, #ffaa00 0%, #f43f5e 100%)',
              color: '#040714',
              fontWeight: 800,
              cursor: 'pointer',
              fontSize: '0.84rem',
              boxShadow: '0 0 18px rgba(255, 170, 0, 0.4)'
            }}
          >
            🚀 BOUNCE DROP! ({bounceCount})
          </button>
        </div>
      </header>

      {/* Camera & Science Controls Strip */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          marginTop: '14px',
          padding: '10px 14px',
          borderRadius: '12px',
          background: 'rgba(8, 18, 36, 0.82)',
          border: '1px solid rgba(56, 189, 248, 0.24)'
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', opacity: 0.75, marginRight: '4px' }}>CAMERA:</span>
          {[
            { id: 'overview', label: 'Rotunda Overview' },
            { id: 'dragon', label: '🐉 Ride Wave Dragon' },
            { id: 'art', label: '🖼️ Focus Artwork' },
            { id: 'orbit', label: '🎡 Party Auto-Orbit' }
          ].map((c) => (
            <button
              key={c.id}
              onClick={() => {
                if (c.id === 'overview') cameraModeRef.current = 'overview_snap';
                setCameraMode(c.id);
              }}
              style={{
                padding: '6px 11px',
                borderRadius: '6px',
                border: cameraMode === c.id ? '1px solid #00f0ff' : '1px solid rgba(255,255,255,0.18)',
                background: cameraMode === c.id ? 'rgba(0,240,255,0.2)' : 'transparent',
                color: cameraMode === c.id ? '#00f0ff' : '#dbeafe',
                cursor: 'pointer',
                fontSize: '0.78rem',
                fontWeight: 600
              }}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          <span style={{ fontSize: '0.78rem', opacity: 0.78 }}>BOUNCE BPM:</span>
          <input
            type="range"
            min="90"
            max="144"
            step="2"
            value={bpm}
            onChange={(e) => setBpm(parseInt(e.target.value, 10))}
            style={{ accentColor: '#ffaa00' }}
          />
          <span style={{ fontSize: '0.82rem', color: '#ffd700', fontWeight: 700, minWidth: '58px' }}>
            {bpm} BPM
          </span>
        </div>
      </div>

      {/* Interactive 3D Viewport */}
      <section
        style={{
          position: 'relative',
          marginTop: '14px',
          borderRadius: '16px',
          overflow: 'hidden',
          border: `1px solid ${partyMode ? 'rgba(244, 63, 94, 0.55)' : 'rgba(0, 240, 255, 0.4)'}`,
          boxShadow: partyMode
            ? '0 0 36px rgba(244, 63, 94, 0.22)'
            : '0 0 28px rgba(0, 240, 255, 0.16)'
        }}
      >
        <div
          ref={mountRef}
          style={{ width: '100%', height: '540px', display: 'block', cursor: 'grab' }}
        />

        {/* Science Formula HUD */}
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            pointerEvents: 'none',
            background: 'rgba(4, 12, 26, 0.84)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(0, 240, 255, 0.3)',
            borderRadius: '10px',
            padding: '8px 12px',
            fontSize: '0.78rem'
          }}
        >
          <div style={{ color: '#00f0ff', fontWeight: 700 }}>
            {hoveredTitle
              ? `🖼️ ${hoveredTitle} (Click to Inspect)`
              : `🔬 Chladni Mode: ${scienceMode.label}`}
          </div>
          <div style={{ opacity: 0.78, fontFamily: 'monospace', marginTop: '2px', fontSize: '0.74rem' }}>
            z(x,z) = {scienceMode.formula}
          </div>
        </div>

        {/* Selected Gallery Plate Floating Badge */}
        <div
          style={{
            position: 'absolute',
            bottom: '12px',
            right: '12px',
            background: 'rgba(4, 12, 26, 0.88)',
            backdropFilter: 'blur(10px)',
            border: `1px solid ${selectedPlate.accent}`,
            borderRadius: '12px',
            padding: '10px 14px',
            maxWidth: '290px',
            fontSize: '0.8rem'
          }}
        >
          <div style={{ color: selectedPlate.accent, fontWeight: 700, fontSize: '0.72rem' }}>
            CURATED 3D ART GALLERY • {selectedPlate.id.toUpperCase()}
          </div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', marginTop: '2px' }}>
            {selectedPlate.title}
          </div>
          <div style={{ opacity: 0.72, fontSize: '0.75rem', marginTop: '2px' }}>
            Click any painting in the 3D rotunda to glide camera
          </div>
        </div>
      </section>

      {/* Science Cymatics Wave Mode Selector */}
      <section
        style={{
          marginTop: '16px',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '8px',
          alignItems: 'center'
        }}
      >
        <span style={{ fontSize: '0.8rem', opacity: 0.75, fontWeight: 700 }}>
          SCIENCE WAVE MODES:
        </span>
        {SCIENCE_MODES.map((mode) => {
          const active = scienceMode.id === mode.id;
          return (
            <button
              key={mode.id}
              onClick={() => setScienceMode(mode)}
              style={{
                padding: '7px 13px',
                borderRadius: '8px',
                border: active ? '1px solid #39ff14' : '1px solid rgba(255,255,255,0.16)',
                background: active ? 'rgba(57,255,20,0.16)' : 'rgba(255,255,255,0.03)',
                color: active ? '#86efac' : '#dbeafe',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 600
              }}
            >
              {mode.label}
            </button>
          );
        })}
      </section>

      {/* Curated 13-Plate Art Gallery Strip (2-Way Synced with 3D Rotunda) */}
      <section style={{ marginTop: '18px' }}>
        <h2 style={{ margin: '0 0 10px', fontSize: '1.05rem', color: '#00f0ff' }}>
          Fluid Motion TV Visual Library (Click to Glide in 3D Rotunda)
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(145px, 1fr))',
            gap: '10px'
          }}
        >
          {GALLERY_PLATES.map((plate) => {
            const active = selectedPlate.id === plate.id;
            return (
              <div
                key={plate.id}
                onClick={() => focusPlateById(plate.id)}
                style={{
                  cursor: 'pointer',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: `1px solid ${active ? plate.accent : 'rgba(255,255,255,0.12)'}`,
                  background: active ? 'rgba(0,240,255,0.12)' : 'rgba(255,255,255,0.03)',
                  boxShadow: active ? `0 0 16px ${plate.accent}44` : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                <img
                  src={plate.thumb}
                  alt={plate.title}
                  loading="lazy"
                  style={{ width: '100%', height: '92px', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ padding: '7px 8px', fontSize: '0.74rem', fontWeight: 600 }}>
                  {plate.title}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Launch Party Audio Deck & Xmas Patron Checkout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))',
          gap: '16px',
          marginTop: '22px'
        }}
      >
        <section
          style={{
            padding: '18px',
            borderRadius: '14px',
            background: 'rgba(8, 18, 36, 0.84)',
            border: '1px solid rgba(255, 170, 0, 0.3)'
          }}
        >
          <h3 style={{ margin: '0 0 8px', color: '#ffd700', fontSize: '1rem' }}>
            🔊 Bass-Reactive Launch Party Audio Deck (Zone 11)
          </h3>
          <p style={{ margin: '0 0 10px', fontSize: '0.82rem', opacity: 0.84 }}>
            Play <strong>Raw Power</strong> by <strong>Raw Proof</strong> (35% default volume) to drive
            live bass-reactive Wave Dragon &amp; Cymatics bounce! Credits:{' '}
            <strong>Dawn Rainstar Milazzo &amp; Raw Proof</strong>.
          </p>
          <audio
            ref={audioRef}
            controls
            preload="none"
            src="/audio/raw-power.mp3"
            style={{ width: '100%', height: '36px' }}
          />
        </section>

        <section
          style={{
            padding: '18px',
            borderRadius: '14px',
            background: 'rgba(8, 18, 36, 0.84)',
            border: '1px solid rgba(0, 240, 255, 0.28)'
          }}
        >
          <h3 style={{ margin: '0 0 8px', color: '#00f0ff', fontSize: '1rem' }}>
            🎁 Xmas Launch Digital Art Patron Edition
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
            {PATRON_TIERS.map((tier) => (
              <button
                key={tier}
                onClick={() => setPatronTier(tier)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '7px',
                  border: patronTier === tier ? '2px solid #00f0ff' : '1px solid rgba(255,255,255,0.2)',
                  background: patronTier === tier ? 'rgba(0,240,255,0.2)' : 'transparent',
                  color: '#fff',
                  cursor: 'pointer',
                  fontWeight: 600,
                  fontSize: '0.82rem'
                }}
              >
                ${tier}
              </button>
            ))}
          </div>
          <a
            href={paypalUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              padding: '10px 20px',
              borderRadius: '8px',
              background: '#00f0ff',
              color: '#030712',
              fontWeight: 700,
              textDecoration: 'none',
              fontSize: '0.88rem'
            }}
          >
            Support Xmas Launch via PayPal (${patronTier} USD)
          </a>
          <div style={{ marginTop: '8px', fontSize: '0.76rem', opacity: 0.7 }}>
            Verified PayPal: <strong>{PAYPAL_BUSINESS}</strong> • Digital Art &amp; Publications Only
          </div>
        </section>
      </div>
    </div>
  );
}
