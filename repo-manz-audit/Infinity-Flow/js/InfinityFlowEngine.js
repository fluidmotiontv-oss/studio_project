/**
 * InfinityFlowEngine - 3D Spatial WebGL & FlowTouch Engine
 * Integrates Three.js, Solfeggio 432Hz Audio Reactivity & Living Kombucha Stream
 * Part of the Fluid Motion and Dragon 9 Ecosystem
 */

import * as THREE from 'three';

export class InfinityFlowEngine {
  constructor(containerElement, biometrics) {
    this.container = containerElement;
    this.biometrics = biometrics;

    this.scene = null;
    this.camera = null;
    this.renderer = null;

    // Objects
    this.infinityMesh = null;
    this.lotusGroup = null;
    this.vaultGroup = null;
    this.kombuchaGroup = null;
    this.particleSystem = null;
    this.particlePositions = null;
    this.particleBaseAngles = [];

    // Lighting
    this.cyanLight = null;
    this.amberLight = null;

    // FlowTouch & Camera Interaction
    this.isPointerDown = false;
    this.pointerX = 0;
    this.pointerY = 0;
    this.targetRotX = 0;
    this.targetRotY = 0;
    this.currentRotX = 0;
    this.currentRotY = 0;
    this.cameraDistance = 14;
    this.targetCameraDistance = 14;

    this.activeZone = 'nexus'; // 'nexus' | 'vault' | 'fern' | 'kombucha'
    this.targetCameraPos = new THREE.Vector3(0, 0, 14);
    this.currentCameraPos = new THREE.Vector3(0, 0, 14);

    this.clock = new THREE.Clock();
    this.animationFrameId = null;

    this.init();
  }

  init() {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    // 1. Scene
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b14);
    this.scene.fog = new THREE.FogExp2(0x070b14, 0.045);

    // 2. Camera
    this.camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 1000);
    this.camera.position.set(0, 0, this.cameraDistance);

    // 3. WebGL Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.container.appendChild(this.renderer.domElement);

    // 4. Lights
    const ambient = new THREE.AmbientLight(0x0a192f, 1.5);
    this.scene.add(ambient);

    this.cyanLight = new THREE.PointLight(0x06b6d4, 3, 40);
    this.cyanLight.position.set(5, 5, 8);
    this.scene.add(this.cyanLight);

    this.amberLight = new THREE.PointLight(0xf59e0b, 3, 40);
    this.amberLight.position.set(-5, -5, 8);
    this.scene.add(this.amberLight);

    // 5. Build 3D Entities
    this.buildInfinityKnot();
    this.buildLotusNexus();
    this.buildVault();
    this.buildKombuchaLivingCulture();
    this.buildParticleField();

    // 6. Event Listeners
    this.setupEventListeners();

    // 7. Start Render Loop
    this.animate = this.animate.bind(this);
    this.animate();
  }

  // Volumetric Infinity Knot (Torus Knot with iridescent wireframe and plasma glow)
  buildInfinityKnot() {
    const geometry = new THREE.TorusKnotGeometry(3.5, 0.75, 128, 32, 2, 3);
    const material = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.4,
      metalness: 0.85,
      roughness: 0.15,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      wireframe: false,
    });

    this.infinityMesh = new THREE.Mesh(geometry, material);
    this.scene.add(this.infinityMesh);

    // Wireframe halo shell
    const wireGeo = new THREE.TorusKnotGeometry(3.55, 0.78, 96, 16, 2, 3);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    this.infinityMesh.add(wireMesh);
  }

  // Lotus Nexus (Sacred geometry blossom with 12 layered petals)
  buildLotusNexus() {
    this.lotusGroup = new THREE.Group();
    const petalCount = 12;

    for (let i = 0; i < petalCount; i++) {
      const angle = (i / petalCount) * Math.PI * 2;
      const petalGeo = new THREE.ConeGeometry(0.8, 3.2, 4);
      const petalMat = new THREE.MeshStandardMaterial({
        color: 0xec4899,
        emissive: 0x831843,
        emissiveIntensity: 0.6,
        roughness: 0.3,
        metalness: 0.7,
        transparent: true,
        opacity: 0.85,
      });

      const petal = new THREE.Mesh(petalGeo, petalMat);
      petal.position.set(Math.cos(angle) * 1.6, Math.sin(angle) * 1.6, 0);
      petal.rotation.z = angle - Math.PI / 2;
      petal.rotation.x = 0.45;
      this.lotusGroup.add(petal);
    }

    // Central 528Hz Solfeggio Core
    const coreGeo = new THREE.IcosahedronGeometry(1.0, 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xb45309,
      emissiveIntensity: 0.8,
      wireframe: true,
    });
    const core = new THREE.Mesh(coreGeo, coreMat);
    this.lotusGroup.add(core);

    this.scene.add(this.lotusGroup);
  }

  // Cryptographic Vault (Floating cubes representing sovereign ledgers)
  buildVault() {
    this.vaultGroup = new THREE.Group();
    this.vaultGroup.position.set(0, 0, -8);
    this.vaultGroup.visible = false;

    const boxCount = 9;
    for (let i = 0; i < boxCount; i++) {
      const angle = (i / boxCount) * Math.PI * 2;
      const radius = 4.2;
      const boxGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
      const boxMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x064e3b,
        emissiveIntensity: 0.5,
        wireframe: (i % 2 === 0),
        metalness: 0.9,
      });

      const box = new THREE.Mesh(boxGeo, boxMat);
      box.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
      this.vaultGroup.add(box);
    }

    this.scene.add(this.vaultGroup);
  }

  // Kombucha Living Culture Stream ("The Druids Lotion")
  buildKombuchaLivingCulture() {
    this.kombuchaGroup = new THREE.Group();
    this.kombuchaGroup.position.set(0, 0, -5);
    this.kombuchaGroup.visible = false;

    const dropCount = 48;
    for (let i = 0; i < dropCount; i++) {
      const dropGeo = new THREE.DodecahedronGeometry(0.35 + Math.random() * 0.4, 1);
      const dropMat = new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        emissive: 0x78350f,
        emissiveIntensity: 0.4,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.85, // glass-like liquid refraction
        ior: 1.33,          // refractive index of water/ferment
        transparent: true,
        opacity: 0.88,
      });

      const drop = new THREE.Mesh(dropGeo, dropMat);
      const r = 2.0 + Math.random() * 3.5;
      const th = Math.random() * Math.PI * 2;
      const ph = (Math.random() - 0.5) * Math.PI;

      drop.position.set(
        r * Math.cos(th) * Math.cos(ph),
        r * Math.sin(th) * Math.cos(ph),
        r * Math.sin(ph)
      );
      this.kombuchaGroup.add(drop);
    }

    this.scene.add(this.kombuchaGroup);
  }

  // Particle Swarm Field (350 Celestial motes in logarithmic double helix)
  buildParticleField() {
    const count = 350;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const c1 = new THREE.Color(0x06b6d4); // Cyan
    const c2 = new THREE.Color(0xf59e0b); // Amber Gold
    const c3 = new THREE.Color(0xec4899); // Pink Rose

    for (let i = 0; i < count; i++) {
      const t = (i / count) * Math.PI * 12;
      const radius = 2.0 + (i / count) * 8.0;
      const x = Math.cos(t) * radius + (Math.random() - 0.5) * 1.5;
      const y = Math.sin(t) * radius + (Math.random() - 0.5) * 1.5;
      const z = ((i / count) - 0.5) * 16.0 + (Math.random() - 0.5) * 1.5;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      this.particleBaseAngles.push({ angle: t, radius, z, speed: 0.005 + Math.random() * 0.008 });

      // Color palette
      const chosenColor = (i % 3 === 0) ? c1 : (i % 3 === 1) ? c2 : c3;
      colors[i * 3] = chosenColor.r;
      colors[i * 3 + 1] = chosenColor.g;
      colors[i * 3 + 2] = chosenColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.16,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });

    this.particleSystem = new THREE.Points(geometry, material);
    this.particlePositions = positions;
    this.scene.add(this.particleSystem);
  }

  setupEventListeners() {
    const dom = this.container;

    // Pointer Drag & FlowTouch
    dom.addEventListener('pointerdown', (e) => {
      this.isPointerDown = true;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.isPointerDown) return;
      const dx = e.clientX - this.pointerX;
      const dy = e.clientY - this.pointerY;
      this.pointerX = e.clientX;
      this.pointerY = e.clientY;

      this.targetRotY += dx * 0.007;
      this.targetRotX += dy * 0.007;
    });

    window.addEventListener('pointerup', () => {
      this.isPointerDown = false;
    });

    // Zoom
    dom.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.targetCameraDistance += e.deltaY * 0.01;
      this.targetCameraDistance = Math.max(5, Math.min(26, this.targetCameraDistance));
    }, { passive: false });

    // Resize
    window.addEventListener('resize', () => {
      const w = this.container.clientWidth || window.innerWidth;
      const h = this.container.clientHeight || window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    });
  }

  setZone(zoneName) {
    this.activeZone = zoneName;

    // Reset visibility
    this.lotusGroup.visible = (zoneName === 'nexus' || zoneName === 'fern');
    this.vaultGroup.visible = (zoneName === 'vault');
    this.kombuchaGroup.visible = (zoneName === 'kombucha');

    if (zoneName === 'nexus') {
      this.targetCameraPos.set(0, 0, 14);
      this.targetCameraDistance = 14;
    } else if (zoneName === 'vault') {
      this.targetCameraPos.set(0, 2, 10);
      this.targetCameraDistance = 11;
    } else if (zoneName === 'fern') {
      this.targetCameraPos.set(0, -3, 9);
      this.targetCameraDistance = 9;
    } else if (zoneName === 'kombucha') {
      this.targetCameraPos.set(0, 0, 8);
      this.targetCameraDistance = 8;
    }
  }

  animate() {
    this.animationFrameId = requestAnimationFrame(this.animate);

    const delta = this.clock.getDelta();
    const elapsedTime = this.clock.getElapsedTime();

    // 1. Audio Reactivity calculation
    const audioFreq = this.biometrics ? this.biometrics.getAverageFrequency() : 0;
    const freqFactor = (audioFreq / 255.0); // 0.0 .. 1.0

    // 2. Smooth rotation damping (FlowTouch inertia)
    this.currentRotX += (this.targetRotX - this.currentRotX) * 0.08;
    this.currentRotY += (this.targetRotY - this.currentRotY) * 0.08;

    // 3. Smooth Camera distance damping
    this.cameraDistance += (this.targetCameraDistance - this.cameraDistance) * 0.08;
    this.camera.position.z = this.cameraDistance;

    // 4. Infinity Knot Motion
    if (this.infinityMesh) {
      this.infinityMesh.rotation.x = this.currentRotX + elapsedTime * 0.15;
      this.infinityMesh.rotation.y = this.currentRotY + elapsedTime * 0.25;

      // Pulse knot scale with 432Hz audio frequency + breathing rhythm
      const breatheScale = 1.0 + Math.sin(elapsedTime * 0.8) * 0.06 + freqFactor * 0.22;
      this.infinityMesh.scale.set(breatheScale, breatheScale, breatheScale);
    }

    // 5. Lotus Nexus Petal Breathing
    if (this.lotusGroup && this.lotusGroup.visible) {
      this.lotusGroup.rotation.z = -elapsedTime * 0.12;
      const lotusBreathe = 1.0 + Math.cos(elapsedTime * 0.6) * 0.1 + freqFactor * 0.25;
      this.lotusGroup.scale.set(lotusBreathe, lotusBreathe, lotusBreathe);
    }

    // 6. Cryptographic Vault Cubes Orbiting
    if (this.vaultGroup && this.vaultGroup.visible) {
      this.vaultGroup.rotation.z = elapsedTime * 0.2;
      this.vaultGroup.children.forEach((box, idx) => {
        box.rotation.x += 0.02;
        box.rotation.y += 0.03;
      });
    }

    // 7. Kombucha Living Culture Micro-drops Swirl
    if (this.kombuchaGroup && this.kombuchaGroup.visible) {
      this.kombuchaGroup.rotation.y = elapsedTime * 0.35;
      this.kombuchaGroup.children.forEach((drop, i) => {
        const floatDelta = Math.sin(elapsedTime * 2.0 + i) * 0.008;
        drop.position.y += floatDelta;
      });
    }

    // 8. Particle Swarm Spiral Animation
    if (this.particleSystem && this.particlePositions) {
      const positions = this.particlePositions;
      for (let i = 0; i < this.particleBaseAngles.length; i++) {
        const p = this.particleBaseAngles[i];
        p.angle += p.speed * (1.0 + freqFactor * 3.0);
        positions[i * 3] = Math.cos(p.angle) * p.radius;
        positions[i * 3 + 1] = Math.sin(p.angle) * p.radius;
      }
      this.particleSystem.geometry.attributes.position.needsUpdate = true;
    }

    // 9. Dynamic Point Lights Orbit
    if (this.cyanLight) {
      this.cyanLight.position.x = Math.sin(elapsedTime * 0.7) * 7.0;
      this.cyanLight.position.y = Math.cos(elapsedTime * 0.7) * 7.0;
      this.cyanLight.intensity = 2.5 + freqFactor * 3.5;
    }
    if (this.amberLight) {
      this.amberLight.position.x = -Math.sin(elapsedTime * 0.5) * 7.0;
      this.amberLight.position.y = -Math.cos(elapsedTime * 0.5) * 7.0;
      this.amberLight.intensity = 2.5 + freqFactor * 3.5;
    }

    this.renderer.render(this.scene, this.camera);
  }

  destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    if (this.renderer && this.renderer.domElement) {
      this.container.removeChild(this.renderer.domElement);
      this.renderer.dispose();
    }
  }
}
