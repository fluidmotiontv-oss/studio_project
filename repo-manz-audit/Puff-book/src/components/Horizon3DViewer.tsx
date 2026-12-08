import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ColoringBook } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { Sparkles, RotateCw, ZoomIn, ZoomOut, Flame, BookOpen, ChevronLeft, ChevronRight, Gift, Download } from 'lucide-react';
import { downloadNamed3DWebGLExperience } from '../utils/webglExporter';

interface Horizon3DViewerProps {
  book: ColoringBook;
  activePageIndex: number; // 0 = cover, 1..5 = pages
  onSelectPage: (idx: number) => void;
  onOpenGiftShare?: () => void;
}

export const Horizon3DViewer: React.FC<Horizon3DViewerProps> = ({
  book,
  activePageIndex,
  onSelectPage,
  onOpenGiftShare,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRotating, setIsRotating] = useState(true);
  const [plasmaCount, setPlasmaCount] = useState(0);

  // References for animation
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const dragonRef = useRef<THREE.Group | null>(null);
  const mandalaRef = useRef<THREE.Group | null>(null);
  const bookMeshRef = useRef<THREE.Group | null>(null);
  const plasmaParticlesRef = useRef<THREE.Points | null>(null);
  const mousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight || 550;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x070b14, 0.025);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 4, 9);
    camera.lookAt(0, 0.5, 0);

    // 2. Renderer with Antialiasing
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Ambient & Directional Lights
    const ambientLight = new THREE.AmbientLight(0x223355, 1.5);
    scene.add(ambientLight);

    const cyanPoint = new THREE.PointLight(0x06b6d4, 3, 20);
    cyanPoint.position.set(-4, 5, 4);
    scene.add(cyanPoint);

    const goldPoint = new THREE.PointLight(0xf59e0b, 3, 20);
    goldPoint.position.set(4, 5, 4);
    scene.add(goldPoint);

    const magentaPoint = new THREE.PointLight(0xec4899, 2.5, 20);
    magentaPoint.position.set(0, -2, 3);
    scene.add(magentaPoint);

    // 4. Horizon Pedestal (Glowing Grid floor)
    const gridHelper = new THREE.GridHelper(24, 24, 0x06b6d4, 0x1e293b);
    gridHelper.position.y = -1.2;
    scene.add(gridHelper);

    // 5. Sacred Geometry Molecular Machine Mandala (Echoing user video!)
    const mandalaGroup = new THREE.Group();
    mandalaRef.current = mandalaGroup;
    mandalaGroup.position.set(0, 3.2, -2.5);

    // Create concentric intersecting colored neon rings
    const ringColors = [0x06b6d4, 0xf59e0b, 0xec4899, 0x3b82f6, 0x10b981];
    const ringRadii = [1.2, 1.8, 2.4, 3.0, 3.6];

    ringRadii.forEach((r, idx) => {
      const ringGeo = new THREE.RingGeometry(r - 0.03, r, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: ringColors[idx % ringColors.length],
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.7,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      mandalaGroup.add(ringMesh);
    });

    // 6 Intersecting Flower of Life Circles
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const x = Math.cos(angle) * 1.0;
      const y = Math.sin(angle) * 1.0;
      const folGeo = new THREE.RingGeometry(0.98, 1.0, 48);
      const folMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x06b6d4 : 0xf43f5e,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.65,
      });
      const folMesh = new THREE.Mesh(folGeo, folMat);
      folMesh.position.set(x, y, 0.02);
      mandalaGroup.add(folMesh);

      // Node orbs at intersections (Glowing spheres)
      const nodeGeo = new THREE.SphereGeometry(0.12, 16, 16);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: 0xfacc15,
        emissive: 0xfacc15,
        emissiveIntensity: 0.8,
        roughness: 0.2,
      });
      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
      nodeMesh.position.set(x * 1.5, y * 1.5, 0.05);
      mandalaGroup.add(nodeMesh);
    }

    // Central pulsing orb
    const centerGeo = new THREE.SphereGeometry(0.35, 32, 32);
    const centerMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.2,
      roughness: 0.1,
    });
    const centerOrb = new THREE.Mesh(centerGeo, centerMat);
    mandalaGroup.add(centerOrb);
    scene.add(mandalaGroup);

    // 6. Interactive 3D Book on Pedestal
    const bookGroup = new THREE.Group();
    bookMeshRef.current = bookGroup;
    bookGroup.position.set(0, 0, 0.5);

    // Plinth
    const plinthGeo = new THREE.CylinderGeometry(2.5, 3.0, 0.4, 32);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.4,
      metalness: 0.8,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.y = -1.0;
    bookGroup.add(plinth);

    // Neon edge ring around plinth
    const plinthRingGeo = new THREE.TorusGeometry(2.52, 0.04, 16, 64);
    const plinthRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const plinthRing = new THREE.Mesh(plinthRingGeo, plinthRingMat);
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = -0.8;
    bookGroup.add(plinthRing);

    // Book Cover & Pages
    const leftPageGeo = new THREE.BoxGeometry(1.6, 0.08, 2.2);
    const rightPageGeo = new THREE.BoxGeometry(1.6, 0.08, 2.2);

    const pageMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.8,
    });
    const coverMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      roughness: 0.3,
      metalness: 0.4,
    });

    const leftPage = new THREE.Mesh(leftPageGeo, [coverMat, coverMat, pageMat, coverMat, coverMat, coverMat]);
    leftPage.position.set(-0.82, -0.45, 0);
    leftPage.rotation.z = 0.08;

    const rightPage = new THREE.Mesh(rightPageGeo, [coverMat, coverMat, pageMat, coverMat, coverMat, coverMat]);
    rightPage.position.set(0.82, -0.45, 0);
    rightPage.rotation.z = -0.08;

    bookGroup.add(leftPage);
    bookGroup.add(rightPage);
    scene.add(bookGroup);

    // 7. Desktop Dragon Buddy ("Super Puff") in 3D
    const dragonGroup = new THREE.Group();
    dragonRef.current = dragonGroup;
    dragonGroup.position.set(2.4, 1.8, 1.2);

    // Dragon Head
    const headGeo = new THREE.DodecahedronGeometry(0.42, 1);
    const dragonMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      roughness: 0.4,
      metalness: 0.2,
    });
    const head = new THREE.Mesh(headGeo, dragonMat);
    dragonGroup.add(head);

    // Dragon Snout
    const snoutGeo = new THREE.ConeGeometry(0.24, 0.4, 8);
    const snout = new THREE.Mesh(snoutGeo, dragonMat);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.1, 0.4);
    dragonGroup.add(snout);

    // Glowing Eyes
    const eyeGeo = new THREE.SphereGeometry(0.09, 16, 16);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
    leftEye.position.set(-0.2, 0.16, 0.32);
    dragonGroup.add(leftEye);

    const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
    rightEye.position.set(0.2, 0.16, 0.32);
    dragonGroup.add(rightEye);

    // Horns
    const hornGeo = new THREE.ConeGeometry(0.08, 0.38, 6);
    const hornMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3 });
    const leftHorn = new THREE.Mesh(hornGeo, hornMat);
    leftHorn.rotation.set(-0.4, 0, -0.3);
    leftHorn.position.set(-0.25, 0.42, -0.1);
    dragonGroup.add(leftHorn);

    const rightHorn = new THREE.Mesh(hornGeo, hornMat);
    rightHorn.rotation.set(-0.4, 0, 0.3);
    rightHorn.position.set(0.25, 0.42, -0.1);
    dragonGroup.add(rightHorn);

    // Dragon Wings
    const wingGeo = new THREE.BufferGeometry();
    const wingVertices = new Float32Array([
      0, 0, 0,
      -0.9, 0.8, -0.3,
      -0.6, -0.3, -0.1,
    ]);
    wingGeo.setAttribute('position', new THREE.BufferAttribute(wingVertices, 3));
    wingGeo.computeVertexNormals();
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      side: THREE.DoubleSide,
      roughness: 0.5,
    });
    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(-0.35, 0.1, -0.2);
    dragonGroup.add(leftWing);

    const rightWing = leftWing.clone();
    rightWing.scale.x = -1;
    rightWing.position.set(0.35, 0.1, -0.2);
    dragonGroup.add(rightWing);

    scene.add(dragonGroup);

    // 8. Plasma Particle System
    const particleCount = 180;
    const plasmaGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = Math.random() * 6 - 1;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;

      colors[i * 3] = Math.random() > 0.5 ? 0.02 : 0.95;
      colors[i * 3 + 1] = 0.7 + Math.random() * 0.3;
      colors[i * 3 + 2] = 0.9;
    }
    plasmaGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    plasmaGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const plasmaMat = new THREE.PointsMaterial({
      size: 0.08,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const plasmaParticles = new THREE.Points(plasmaGeo, plasmaMat);
    plasmaParticlesRef.current = plasmaParticles;
    scene.add(plasmaParticles);

    // 9. Mouse movement listener for dynamic cursor tracking
    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mousePosRef.current = { x, y };
    };

    window.addEventListener('mousemove', handleMouseMove);

    // 10. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate sacred geometry mandala
      if (mandalaRef.current) {
        mandalaRef.current.rotation.z = elapsedTime * 0.25;
        const pulse = 1 + Math.sin(elapsedTime * 2.5) * 0.06;
        mandalaRef.current.scale.set(pulse, pulse, pulse);
      }

      // Dragon cursor tracking & floating bob
      if (dragonRef.current) {
        dragonRef.current.position.y = 1.8 + Math.sin(elapsedTime * 2) * 0.25;
        dragonRef.current.position.x = 2.4 + Math.cos(elapsedTime * 1.5) * 0.2;

        // Turn head towards mouse
        const targetRotY = mousePosRef.current.x * 0.8;
        const targetRotX = -mousePosRef.current.y * 0.5;
        dragonRef.current.rotation.y += (targetRotY - dragonRef.current.rotation.y) * 0.06;
        dragonRef.current.rotation.x += (targetRotX - dragonRef.current.rotation.x) * 0.06;
      }

      // Rotate book pedestal slowly if enabled
      if (bookMeshRef.current && isRotating) {
        bookMeshRef.current.rotation.y = Math.sin(elapsedTime * 0.4) * 0.35;
      }

      // Plasma particle drift
      if (plasmaParticlesRef.current) {
        const posAttr = plasmaParticlesRef.current.geometry.attributes.position as THREE.BufferAttribute;
        const arr = posAttr.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          arr[i * 3 + 1] += 0.01;
          if (arr[i * 3 + 1] > 6) {
            arr[i * 3 + 1] = -1;
          }
        }
        posAttr.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize Handler
    const handleResize = () => {
      if (!container || !rendererRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight || 550;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isRotating]);

  // Spit Plasma Effect
  const handleSpitPlasma = () => {
    audioEngine.playPlasmaBlast();
    setPlasmaCount((c) => c + 1);

    if (dragonRef.current && sceneRef.current) {
      // Create a temporary burst of luminous plasma spheres
      const burstGroup = new THREE.Group();
      burstGroup.position.copy(dragonRef.current.position);

      for (let i = 0; i < 18; i++) {
        const sparkGeo = new THREE.SphereGeometry(0.06, 8, 8);
        const sparkMat = new THREE.MeshBasicMaterial({
          color: Math.random() > 0.4 ? 0x38bdf8 : 0xf43f5e,
        });
        const spark = new THREE.Mesh(sparkGeo, sparkMat);
        spark.position.set(
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.5,
          (Math.random() - 0.5) * 0.5
        );
        (spark as any).velocity = new THREE.Vector3(
          -1.5 - Math.random() * 2,
          (Math.random() - 0.3) * 1.5,
          (Math.random() - 0.5) * 2
        );
        burstGroup.add(spark);
      }
      sceneRef.current.add(burstGroup);

      let step = 0;
      const interval = setInterval(() => {
        step++;
        burstGroup.children.forEach((child: any) => {
          if (child.velocity) {
            child.position.addScaledVector(child.velocity, 0.08);
            child.scale.multiplyScalar(0.92);
          }
        });
        if (step > 30) {
          clearInterval(interval);
          if (sceneRef.current) {
            sceneRef.current.remove(burstGroup);
          }
        }
      }, 30);
    }
  };

  return (
    <div className="relative w-full h-[550px] bg-slate-950 rounded-2xl overflow-hidden border border-cyan-500/30 shadow-2xl">
      {/* Three.js Canvas Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Top Overlay HUD Bar */}
      <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
        <div className="flex items-center space-x-3 bg-slate-900/80 backdrop-blur-md px-4 py-2 rounded-xl border border-cyan-500/30 pointer-events-auto">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-ping" />
          <span className="text-xs font-mono font-bold tracking-wider text-cyan-300">
            HORIZON ENGINE: 3D BOOK & SACRED MANDALA
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-950 text-cyan-400 rounded border border-cyan-800">
            DRAGON 9 TIME SYNC
          </span>
        </div>

        <div className="flex items-center space-x-2 pointer-events-auto">
          {onOpenGiftShare && (
            <button
              onClick={onOpenGiftShare}
              className="px-3 py-2 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 rounded-lg text-xs font-black flex items-center space-x-1.5 shadow-lg shadow-amber-500/20 active:scale-95 transition-all"
              title="Gift & Share Hub"
            >
              <Gift className="w-4 h-4" />
              <span className="hidden sm:inline">Gift & Share</span>
            </button>
          )}

          <button
            onClick={() => downloadNamed3DWebGLExperience(book)}
            className="px-3 py-2 bg-slate-900/90 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-lg active:scale-95 transition-all"
            title="Download Standalone 3D WebGL (.html)"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">3D WebGL File</span>
          </button>

          <button
            onClick={() => setIsRotating(!isRotating)}
            className={`p-2 rounded-lg border text-xs font-medium flex items-center space-x-1.5 backdrop-blur-md transition-all ${
              isRotating
                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border-slate-700'
            }`}
            title="Toggle pedestal rotation"
          >
            <RotateCw className="w-4 h-4" />
            <span className="hidden sm:inline">Auto-Turn</span>
          </button>

          <button
            onClick={handleSpitPlasma}
            className="px-3 py-2 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-lg shadow-rose-500/30 active:scale-95 transition-all"
          >
            <Flame className="w-4 h-4 animate-bounce" />
            <span>Spit Plasma ({plasmaCount})</span>
          </button>
        </div>
      </div>

      {/* Bottom Floating Navigation for 3D Book Pages */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center space-x-2 bg-slate-900/90 backdrop-blur-md px-4 py-2.5 rounded-full border border-cyan-500/30 shadow-2xl z-10">
        <button
          onClick={() => onSelectPage(Math.max(0, activePageIndex - 1))}
          disabled={activePageIndex === 0}
          className="p-1.5 rounded-full hover:bg-cyan-500/20 text-cyan-300 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <span className="text-xs font-mono font-bold text-slate-200 px-3 whitespace-nowrap">
          {activePageIndex === 0
            ? 'Cover: Super Puff tells the TIME'
            : `Page ${activePageIndex} of 5: ${book.pages[activePageIndex - 1]?.title || 'Coloring Page'}`}
        </span>

        <button
          onClick={() => onSelectPage(Math.min(book.pages.length, activePageIndex + 1))}
          disabled={activePageIndex === book.pages.length}
          className="p-1.5 rounded-full hover:bg-cyan-500/20 text-cyan-300 disabled:opacity-30 disabled:hover:bg-transparent"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      {/* Side Dragon Companion Card */}
      <div className="absolute bottom-4 right-4 hidden md:flex flex-col items-end pointer-events-none">
        <div className="bg-slate-900/85 backdrop-blur-md p-3 rounded-xl border border-emerald-500/30 max-w-[220px] pointer-events-auto">
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-sm">🐲</span>
            <span className="text-xs font-bold text-emerald-400">Desktop Dragon Buddy</span>
          </div>
          <p className="text-[11px] text-slate-300 leading-snug">
            "Move your mouse around, mate! My eyes follow your cursor. Click <span className="text-rose-400 font-bold">Spit Plasma</span> to ignite quantum sparkles!"
          </p>
        </div>
      </div>
    </div>
  );
};
