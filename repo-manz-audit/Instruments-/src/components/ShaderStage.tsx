import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ShaderScenePreset, MasterTuningHz } from '../types';
import { masterAudioEngine } from '../services/audioEngine';
import {
  Sparkles,
  Moon,
  Flame,
  Radio,
  Camera,
  RotateCw,
  Maximize2,
  Minimize2,
  Volume2,
  Sliders,
  Layers,
  Zap,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
}

export const ShaderStage: React.FC<Props> = ({ masterTuning }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameId = useRef<number | null>(null);

  // Scene Group References
  const lotusGroupRef = useRef<THREE.Group | null>(null);
  const moonGroupRef = useRef<THREE.Group | null>(null);
  const wireguardGroupRef = useRef<THREE.Group | null>(null);
  const vortexGroupRef = useRef<THREE.Group | null>(null);

  // Active scene state
  const [activeScene, setActiveScene] = useState<ShaderScenePreset>('LOTUS_CORE');
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [rotationSpeed, setRotationSpeed] = useState<number>(1.2);
  const [particleDensity, setParticleDensity] = useState<number>(1200);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Real-time audio metric badge
  const [liveMetrics, setLiveMetrics] = useState({
    volume: 0,
    bassEnergy: 0,
    midEnergy: 0,
    trebleEnergy: 0,
  });

  // Setup Three.js WebGL Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 520;

    // 1. Scene & Fog
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x020617, 0.02);
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 1000);
    camera.position.set(0, 0, 14);
    cameraRef.current = camera;

    // 3. Renderer with PreserveDrawingBuffer for snapshot export
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x020617, 1);
    rendererRef.current = renderer;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Dynamic Lights
    const ambientLight = new THREE.AmbientLight(0x1e1b4b, 2.0);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x06b6d4, 6, 40);
    pointLight1.position.set(6, 8, 6);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xec4899, 6, 40);
    pointLight2.position.set(-6, -8, -6);
    scene.add(pointLight2);

    // =========================================================
    // 1. SCENE: CYBER LOTUS CORE (35 Holographic Petals)
    // =========================================================
    const lotusGroup = new THREE.Group();
    lotusGroupRef.current = lotusGroup;

    // Torus Infinity Knot
    const knotGeo = new THREE.TorusKnotGeometry(2.4, 0.65, 128, 32, 2, 3);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x0f766e,
      roughness: 0.15,
      metalness: 0.85,
      wireframe: wireframeMode,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    lotusGroup.add(knotMesh);

    // 35 Holographic Lotus Petals around the core
    const petalsGroup = new THREE.Group();
    for (let p = 0; p < 35; p++) {
      const petalGeo = new THREE.ConeGeometry(0.35, 1.8, 4);
      const petalMat = new THREE.MeshStandardMaterial({
        color: p % 2 === 0 ? 0x10b981 : 0x06b6d4,
        emissive: 0x064e3b,
        wireframe: wireframeMode,
      });
      const petalMesh = new THREE.Mesh(petalGeo, petalMat);

      const angle = (p / 35) * Math.PI * 2;
      const radius = 3.6 + (p % 3) * 0.4;
      petalMesh.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, (p % 5 - 2) * 0.3);
      petalMesh.rotation.z = angle - Math.PI / 2;
      petalsGroup.add(petalMesh);
    }
    lotusGroup.add(petalsGroup);

    // Particle Bloom Cloud
    const lotusPartGeo = new THREE.BufferGeometry();
    const lotusPositions = new Float32Array(particleDensity * 3);
    const lotusColors = new Float32Array(particleDensity * 3);

    for (let i = 0; i < particleDensity; i++) {
      const radius = 3.8 + Math.random() * 3.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.5) * Math.PI;

      lotusPositions[i * 3] = radius * Math.cos(theta) * Math.cos(phi);
      lotusPositions[i * 3 + 1] = radius * Math.sin(phi);
      lotusPositions[i * 3 + 2] = radius * Math.sin(theta) * Math.cos(phi);

      lotusColors[i * 3] = 0.1 + Math.random() * 0.3; // Cyan/Emerald hue
      lotusColors[i * 3 + 1] = 0.7 + Math.random() * 0.3;
      lotusColors[i * 3 + 2] = 0.8 + Math.random() * 0.2;
    }

    lotusPartGeo.setAttribute('position', new THREE.BufferAttribute(lotusPositions, 3));
    lotusPartGeo.setAttribute('color', new THREE.BufferAttribute(lotusColors, 3));

    const lotusPartMat = new THREE.PointsMaterial({
      size: 0.12,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const lotusParticles = new THREE.Points(lotusPartGeo, lotusPartMat);
    lotusGroup.add(lotusParticles);
    scene.add(lotusGroup);

    // =========================================================
    // 2. SCENE: 1080p LUNAR GRID GEOMETRY (1,080 mi Moon Sphere)
    // =========================================================
    const moonGroup = new THREE.Group();
    moonGroupRef.current = moonGroup;

    // Moon Core Sphere
    const moonGeo = new THREE.SphereGeometry(2.8, 64, 64);
    const moonMat = new THREE.MeshStandardMaterial({
      color: 0xc7d2fe,
      roughness: 0.6,
      metalness: 0.4,
      emissive: 0x1e1b4b,
      wireframe: wireframeMode,
    });
    const moonMesh = new THREE.Mesh(moonGeo, moonMat);
    moonGroup.add(moonMesh);

    // 1080p Harmonic Grid Rings
    const ringGeo = new THREE.RingGeometry(3.9, 4.6, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      side: THREE.DoubleSide,
      wireframe: true,
      transparent: true,
      opacity: 0.85,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2.3;
    moonGroup.add(ringMesh);

    const orbitCageGeo = new THREE.IcosahedronGeometry(5.2, 2);
    const orbitCageMat = new THREE.MeshBasicMaterial({
      color: 0x818cf8,
      wireframe: true,
      transparent: true,
      opacity: 0.4,
    });
    const orbitCage = new THREE.Mesh(orbitCageGeo, orbitCageMat);
    moonGroup.add(orbitCage);
    scene.add(moonGroup);

    // =========================================================
    // 3. SCENE: WIREGUARD P2P SOVEREIGN MESH
    // =========================================================
    const wireguardGroup = new THREE.Group();
    wireguardGroupRef.current = wireguardGroup;

    // 27 Mesh Nodes representing 27 sovereign agents
    const nodeCount = 27;
    const meshNodeMeshes: THREE.Mesh[] = [];

    for (let n = 0; n < nodeCount; n++) {
      const nodeGeo = new THREE.IcosahedronGeometry(0.35, 1);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: n % 3 === 0 ? 0x10b981 : n % 3 === 1 ? 0x06b6d4 : 0xf59e0b,
        emissive: 0x0f766e,
        roughness: 0.2,
        metalness: 0.9,
      });
      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);

      const phi = Math.acos(-1 + (2 * n) / nodeCount);
      const theta = Math.sqrt(nodeCount * Math.PI) * phi;
      const r = 4.2;

      nodeMesh.position.set(r * Math.cos(theta) * Math.sin(phi), r * Math.sin(theta) * Math.sin(phi), r * Math.cos(phi));
      wireguardGroup.add(nodeMesh);
      meshNodeMeshes.push(nodeMesh);
    }

    // Interconnect Laser Lines between close nodes
    const lineGeo = new THREE.BufferGeometry();
    const linePositions: number[] = [];

    for (let i = 0; i < nodeCount; i++) {
      for (let j = i + 1; j < nodeCount; j++) {
        if (i % 4 === j % 4 || Math.abs(i - j) < 3) {
          linePositions.push(
            meshNodeMeshes[i].position.x,
            meshNodeMeshes[i].position.y,
            meshNodeMeshes[i].position.z,
            meshNodeMeshes[j].position.x,
            meshNodeMeshes[j].position.y,
            meshNodeMeshes[j].position.z
          );
        }
      }
    }

    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.5,
    });
    const meshLines = new THREE.LineSegments(lineGeo, lineMat);
    wireguardGroup.add(meshLines);
    scene.add(wireguardGroup);

    // =========================================================
    // 4. SCENE: PARTICLE VORTEX 808 EXPLOSION
    // =========================================================
    const vortexGroup = new THREE.Group();
    vortexGroupRef.current = vortexGroup;

    const vortexGeo = new THREE.BufferGeometry();
    const vortexPos = new Float32Array(particleDensity * 3);
    const vortexSpeeds = new Float32Array(particleDensity);

    for (let i = 0; i < particleDensity; i++) {
      const u = Math.random();
      const radius = 0.5 + u * 6.5;
      const theta = Math.random() * Math.PI * 2;
      const heightOffset = (Math.random() - 0.5) * 8.0;

      vortexPos[i * 3] = radius * Math.cos(theta);
      vortexPos[i * 3 + 1] = heightOffset;
      vortexPos[i * 3 + 2] = radius * Math.sin(theta);
      vortexSpeeds[i] = 0.02 + Math.random() * 0.05;
    }

    vortexGeo.setAttribute('position', new THREE.BufferAttribute(vortexPos, 3));
    const vortexMat = new THREE.PointsMaterial({
      color: 0xf43f5e,
      size: 0.16,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const vortexPoints = new THREE.Points(vortexGeo, vortexMat);
    vortexGroup.add(vortexPoints);
    scene.add(vortexGroup);

    // Handle Resize
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight || 520;
      cameraRef.current.aspect = newWidth / newHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    // Main 60fps Animation Loop with Audio Reactivity
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameId.current = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Read real-time audio metrics from Master Audio Engine!
      const metrics = masterAudioEngine.getAudioMetrics();
      const speedMult = rotationSpeed * 0.8;

      // Update visibility based on active scene
      if (lotusGroupRef.current) lotusGroupRef.current.visible = activeScene === 'LOTUS_CORE';
      if (moonGroupRef.current) moonGroupRef.current.visible = activeScene === 'LUNAR_GRID_1080P';
      if (wireguardGroupRef.current) wireguardGroupRef.current.visible = activeScene === 'WIREGUARD_MESH';
      if (vortexGroupRef.current) vortexGroupRef.current.visible = activeScene === 'PARTICLE_VORTEX_808';

      // 1. Lotus Animation: Petals expand on volume & chords
      if (lotusGroupRef.current && activeScene === 'LOTUS_CORE') {
        lotusGroupRef.current.rotation.x = elapsedTime * 0.3 * speedMult;
        lotusGroupRef.current.rotation.y = elapsedTime * 0.5 * speedMult;

        // Audio reactivity on scale and petals
        const audioScale = 1.0 + metrics.volume * 0.4 + metrics.bassEnergy * 0.3;
        knotMesh.scale.set(audioScale, audioScale, audioScale);

        // Individual petal rotation and shimmer
        petalsGroup.rotation.z = -elapsedTime * 0.4 * speedMult;
      }

      // 2. Moon Animation: 1080p grid rings spin with bass
      if (moonGroupRef.current && activeScene === 'LUNAR_GRID_1080P') {
        moonGroupRef.current.rotation.y = elapsedTime * 0.25 * speedMult;
        ringMesh.rotation.z = elapsedTime * (0.8 + metrics.bassEnergy * 2.0);
        orbitCage.rotation.x = elapsedTime * 0.4 * speedMult;

        const pulseScale = 1.0 + metrics.bassEnergy * 0.35;
        ringMesh.scale.set(pulseScale, pulseScale, pulseScale);
      }

      // 3. WireGuard Mesh Animation: Laser network spins & node lights pulse
      if (wireguardGroupRef.current && activeScene === 'WIREGUARD_MESH') {
        wireguardGroupRef.current.rotation.y = elapsedTime * 0.35 * speedMult;
        wireguardGroupRef.current.rotation.x = Math.sin(elapsedTime * 0.5) * 0.2;

        const meshScale = 1.0 + metrics.midEnergy * 0.25;
        wireguardGroupRef.current.scale.set(meshScale, meshScale, meshScale);
      }

      // 4. Vortex 808 Animation: Cyclone explodes on Sub-808 hits
      if (vortexGroupRef.current && activeScene === 'PARTICLE_VORTEX_808') {
        vortexGroupRef.current.rotation.y = elapsedTime * (0.8 + metrics.bassEnergy * 4.0);

        const posArray = vortexGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < particleDensity; i++) {
          posArray[i * 3 + 1] += vortexSpeeds[i] * (1.0 + metrics.bassEnergy * 5.0);
          if (posArray[i * 3 + 1] > 4.0) {
            posArray[i * 3 + 1] = -4.0;
          }
        }
        vortexGeo.attributes.position.needsUpdate = true;
      }

      // Update live metrics telemetry for UI
      if (Math.random() < 0.1) {
        setLiveMetrics(metrics);
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
    };

    animate();

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', handleResize);
      if (rendererRef.current?.domElement) {
        rendererRef.current.domElement.remove();
      }
    };
  }, [activeScene, wireframeMode, rotationSpeed, particleDensity]);

  // Snapshot PNG Export
  const captureSnapshot = () => {
    if (rendererRef.current) {
      const dataUrl = rendererRef.current.domElement.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `Dragon9_3D_${activeScene}_${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    }
  };

  return (
    <div
      className={`bg-slate-900/80 border border-cyan-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl relative overflow-hidden transition-all ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none border-none p-4' : ''
      }`}
    >
      {/* Stage Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wide flex items-center gap-2">
              3D SHADER &amp; VIDEO PIPELINE
              <span className="text-xs px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
                1080p LUNAR RESOLUTION
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Audio-Reactive WebGL Geometries · Connected to 432Hz Master Audio Engine
          </p>
        </div>

        {/* Scene Selector Tabs */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            onClick={() => setActiveScene('LOTUS_CORE')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer font-bold ${
              activeScene === 'LOTUS_CORE'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                : 'bg-slate-950 text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Lotus Core</span>
          </button>

          <button
            onClick={() => setActiveScene('LUNAR_GRID_1080P')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer font-bold ${
              activeScene === 'LUNAR_GRID_1080P'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                : 'bg-slate-950 text-slate-400 hover:text-white'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>1080p Moon Grid</span>
          </button>

          <button
            onClick={() => setActiveScene('WIREGUARD_MESH')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer font-bold ${
              activeScene === 'WIREGUARD_MESH'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
                : 'bg-slate-950 text-slate-400 hover:text-white'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>WireGuard Mesh</span>
          </button>

          <button
            onClick={() => setActiveScene('PARTICLE_VORTEX_808')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl transition cursor-pointer font-bold ${
              activeScene === 'PARTICLE_VORTEX_808'
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30'
                : 'bg-slate-950 text-slate-400 hover:text-white'
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            <span>Vortex 808</span>
          </button>
        </div>
      </div>

      {/* 3D Canvas Box */}
      <div
        className={`relative w-full rounded-xl bg-slate-950 border border-slate-800 overflow-hidden ${
          isFullscreen ? 'h-[calc(100vh-180px)]' : 'h-[460px]'
        }`}
      >
        <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

        {/* Live Audio Reactivity Badge Overlay */}
        <div className="absolute top-4 left-4 bg-slate-950/80 backdrop-blur border border-cyan-500/30 rounded-xl p-3 font-mono text-xs text-slate-300 pointer-events-none space-y-1.5">
          <div className="text-cyan-400 font-bold flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>{activeScene} REACTIVITY</span>
          </div>
          <div className="text-[10px] space-y-0.5 text-slate-400">
            <div>Bass Drop: <strong className="text-rose-400">{(liveMetrics.bassEnergy * 100).toFixed(0)}%</strong></div>
            <div>Vocal Mid: <strong className="text-cyan-300">{(liveMetrics.midEnergy * 100).toFixed(0)}%</strong></div>
            <div>Resolution: <strong className="text-emerald-400">1080p (1:1 Lunar)</strong></div>
          </div>
        </div>

        {/* Quick Toolbar on Top Right of Canvas */}
        <div className="absolute top-4 right-4 flex items-center gap-2 bg-slate-950/80 backdrop-blur p-1.5 rounded-xl border border-slate-800 font-mono text-xs">
          <button
            onClick={() => setWireframeMode(!wireframeMode)}
            className={`px-2.5 py-1 rounded-lg border text-[10px] font-bold transition cursor-pointer ${
              wireframeMode
                ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            Wireframe
          </button>

          <button
            onClick={captureSnapshot}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-bold transition cursor-pointer text-[10px]"
            title="Download high-res 1080p stage snapshot PNG"
          >
            <Camera className="w-3 h-3" />
            <span>Snapshot</span>
          </button>

          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition cursor-pointer"
            title="Toggle Stage Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Control Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 font-mono text-xs bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
        <div>
          <label className="text-slate-400 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-cyan-300">
              <RotateCw className="w-3.5 h-3.5" /> Orbit Velocity
            </span>
            <span className="text-white font-bold">{rotationSpeed.toFixed(1)}x</span>
          </label>
          <input
            type="range"
            min="0.2"
            max="3.0"
            step="0.1"
            value={rotationSpeed}
            onChange={(e) => setRotationSpeed(parseFloat(e.target.value))}
            className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
          />
        </div>

        <div>
          <label className="text-slate-400 mb-1 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-emerald-300">
              <Sliders className="w-3.5 h-3.5" /> Particle Density
            </span>
            <span className="text-white font-bold">{particleDensity}</span>
          </label>
          <input
            type="range"
            min="400"
            max="2500"
            step="100"
            value={particleDensity}
            onChange={(e) => setParticleDensity(parseInt(e.target.value, 10))}
            className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded"
          />
        </div>

        <div className="flex flex-col justify-center text-slate-400 text-[11px] border-l border-slate-800 pl-4">
          <div className="text-slate-200 font-bold mb-0.5">GEOMETRIC ACCREDITATION:</div>
          <div>• Lunar Radius 1,080 mi = 1080p Render Grid</div>
          <div>• Master Acoustic Frequency = {masterTuning}.00 Hz</div>
        </div>
      </div>
    </div>
  );
};
