import * as THREE from './three.module.js';
import { LocalAudioShaderBus } from './audio-shader-bus.js';
import { computeStarTelemetry } from './observatory-armillary.js';
import { PRODUCTS, ZONES } from './catalog.js';
import { GEODETIC_NODES, latLonToVector3 } from './geodetic-nodes.js';

function createCloudTexture(size = 256) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const puffs = [
    [0.30, 0.55, 0.22, 0.52],
    [0.50, 0.44, 0.28, 0.68],
    [0.68, 0.54, 0.22, 0.55],
    [0.44, 0.62, 0.24, 0.45],
  ];
  for (const [px, py, pr, alpha] of puffs) {
    const g = ctx.createRadialGradient(
      size * px, size * py, size * pr * 0.08,
      size * px, size * py, size * pr
    );
    g.addColorStop(0, `rgba(224, 242, 254, ${alpha})`);
    g.addColorStop(0.65, `rgba(56, 189, 248, ${alpha * 0.25})`);
    g.addColorStop(1, 'rgba(4, 8, 18, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(size * px, size * py, size * pr, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function createParticleSprite(size = 64) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 1, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(103,232,249,0.75)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function makeLandmarkGeometry(shape) {
  switch (shape) {
    case 'arch':
    case 'ring':
      return new THREE.TorusGeometry(0.28, 0.075, 14, 32);
    case 'pedestal':
      return new THREE.CylinderGeometry(0.22, 0.29, 0.48, 18);
    case 'shaft':
      return new THREE.BoxGeometry(0.28, 0.95, 0.28);
    case 'monolith':
      return new THREE.BoxGeometry(0.28, 0.72, 0.14);
    case 'vault':
      return new THREE.DodecahedronGeometry(0.28, 0);
    case 'board':
      return new THREE.CapsuleGeometry(0.11, 0.46, 6, 12);
    case 'stage':
      return new THREE.ConeGeometry(0.32, 0.56, 4);
    default:
      return new THREE.OctahedronGeometry(0.28, 0);
  }
}

export class FlowTouchMaxEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.onSelectProduct = options.onSelectProduct || (() => {});
    this.onSelectZone = options.onSelectZone || (() => {});
    this.onHoverChange = options.onHoverChange || (() => {});
    this.onTelemetry = options.onTelemetry || (() => {});

    this.quality = options.quality || 'ultra'; // 'ultra' | 'balanced' | 'lite'
    this.lat = -37.47;
    this.lon = 174.71;
    this.selectedZoneIdx = 0;
    this.selectedProductIdx = 1;

    this.yaw = 0.0;
    this.pitch = 0.18;
    this.dist = 10.6;
    this.targetYaw = 0.0;
    this.targetPitch = 0.18;
    this.targetDist = 10.6;
    this.targetLook = new THREE.Vector3(0, 0.65, 0);
    this.currentLook = new THREE.Vector3(0, 0.65, 0);
    this.preset = 'showcase';

    this.dragging = false;
    this.moved = false;
    this.lastX = 0;
    this.lastY = 0;
    this.pointerNDC = new THREE.Vector2(-9, -9);
    this.ripplePos = new THREE.Vector2(0, 0);
    this.rippleStrength = 0;

    this.bus = new LocalAudioShaderBus(256);
    this.synthPlaying = false;
    this.synthNodes = [];
    this.synthFreq = 432;

    this.initRenderer();
    this.initPostFX();
    this.initScene();
    this.bindEvents();
    this.resize();

    this.clockStart = performance.now();
    this.prevTime = this.clockStart;
    this.rafId = requestAnimationFrame((t) => this.loop(t));
  }

  initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    const maxDpr = this.quality === 'lite' ? 1.25 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x030916, 0.014);

    this.camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / window.innerHeight,
      0.1,
      260
    );
  }

  initPostFX() {
    this.postScene = new THREE.Scene();
    this.postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const quadGeo = new THREE.PlaneGeometry(2, 2);

    this.rtScene = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
    });
    this.rtBloomA = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });
    this.rtBloomB = new THREE.WebGLRenderTarget(1, 1, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
    });

    this.brightMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uThreshold: { value: 0.58 },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float uThreshold;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(tDiffuse, vUv);
          float luma = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
          float knee = smoothstep(uThreshold - 0.15, uThreshold + 0.35, luma);
          gl_FragColor = vec4(c.rgb * knee, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });

    this.blurMat = new THREE.ShaderMaterial({
      uniforms: {
        tDiffuse: { value: null },
        uTexel: { value: new THREE.Vector2(1 / 512, 1 / 512) },
        uDir: { value: new THREE.Vector2(1, 0) },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform vec2 uTexel;
        uniform vec2 uDir;
        varying vec2 vUv;
        void main() {
          vec2 off = uDir * uTexel * 2.2;
          vec3 col = texture2D(tDiffuse, vUv).rgb * 0.227027;
          col += texture2D(tDiffuse, vUv + off * 1.0).rgb * 0.1945946;
          col += texture2D(tDiffuse, vUv - off * 1.0).rgb * 0.1945946;
          col += texture2D(tDiffuse, vUv + off * 2.0).rgb * 0.1216216;
          col += texture2D(tDiffuse, vUv - off * 2.0).rgb * 0.1216216;
          col += texture2D(tDiffuse, vUv + off * 3.0).rgb * 0.054054;
          col += texture2D(tDiffuse, vUv - off * 3.0).rgb * 0.054054;
          col += texture2D(tDiffuse, vUv + off * 4.0).rgb * 0.016216;
          col += texture2D(tDiffuse, vUv - off * 4.0).rgb * 0.016216;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });

    this.compositeMat = new THREE.ShaderMaterial({
      uniforms: {
        tScene: { value: null },
        tBloom: { value: null },
        uBloomStrength: { value: 0.75 },
        uBass: { value: 0 },
      },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`,
      fragmentShader: `
        uniform sampler2D tScene;
        uniform sampler2D tBloom;
        uniform float uBloomStrength;
        uniform float uBass;
        varying vec2 vUv;
        void main() {
          vec2 center = vUv - 0.5;
          float dist = length(center);
          float ca = (0.0014 + uBass * 0.0022) * dist;
          float r = texture2D(tScene, vUv + center * ca).r;
          float g = texture2D(tScene, vUv).g;
          float b = texture2D(tScene, vUv - center * ca).b;
          vec3 base = vec3(r, g, b);
          vec3 bloom = texture2D(tBloom, vUv).rgb * (uBloomStrength + uBass * 0.35);
          vec3 col = base + bloom;
          float vig = smoothstep(1.18, 0.32, dist);
          col *= mix(0.72, 1.0, vig);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
    });

    this.postQuad = new THREE.Mesh(quadGeo, this.compositeMat);
    this.postScene.add(this.postQuad);
  }

  initScene() {
    const u = this.bus.uniforms;
    const sunDir = new THREE.Vector3(0.42, 0.32, -0.85).normalize();

    this.scene.add(new THREE.HemisphereLight(0x7dd3fc, 0x050b18, 1.25));
    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.3);
    keyLight.position.copy(sunDir).multiplyScalar(40);
    this.scene.add(keyLight);

    const cyanLight = new THREE.PointLight(0x00f0ff, 4.5, 28);
    cyanLight.position.set(-4, 4, 4);
    this.scene.add(cyanLight);

    const goldLight = new THREE.PointLight(0xf59e0b, 3.8, 28);
    goldLight.position.set(4, 3.5, -2);
    this.scene.add(goldLight);

    // 1. Sky Dome with 432Hz/528Hz Aurora + Solar Corona
    this.skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTime: u.uTime,
        uBass: u.uBass,
        uMid: u.uMid,
        uSunDir: { value: sunDir },
      },
      vertexShader: `
        varying vec3 vDir;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vDir = normalize(wp.xyz);
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBass;
        uniform float uMid;
        uniform vec3 uSunDir;
        varying vec3 vDir;
        void main() {
          vec3 d = normalize(vDir);
          float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
          float horizon = pow(1.0 - abs(d.y), 3.5);
          vec3 zenith = vec3(0.015, 0.035, 0.095);
          vec3 midCol = vec3(0.04, 0.22, 0.42);
          vec3 horCol = vec3(0.08, 0.58, 0.78);
          vec3 col = mix(zenith, midCol, smoothstep(0.42, 0.65, 1.0 - h));
          col = mix(col, horCol, horizon * 0.78);

          // Aurora ribbons
          float waveA = sin(d.x * 7.0 + uTime * 0.35 + cos(d.z * 5.0 - uTime * 0.2)) * 0.5 + 0.5;
          float aurBand = smoothstep(0.05, 0.42, d.y) * smoothstep(0.75, 0.25, d.y);
          vec3 aurCol = mix(vec3(0.06, 0.92, 0.68), vec3(0.58, 0.35, 0.98), waveA);
          col += aurCol * pow(waveA, 2.2) * aurBand * (0.28 + uMid * 0.45);

          // Solar corona
          float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
          float corona = pow(sunDot, 14.0) * (0.45 + uMid * 0.35);
          float disc = smoothstep(0.9985, 0.9996, sunDot) * (2.2 + uBass * 1.1);
          col += vec3(1.0, 0.86, 0.62) * (corona + disc);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(new THREE.SphereGeometry(120, 32, 24), this.skyMat));

    // 2. Drifting Clouds
    const cloudTex = createCloudTexture(256);
    this.clouds = [];
    for (let i = 0; i < 14; i++) {
      const ang = (i / 14) * Math.PI * 2;
      const rad = 36 + (i % 3) * 12;
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(14 + (i % 4) * 3.5, 6.5 + (i % 3) * 1.8),
        new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.42, depthWrite: false })
      );
      m.position.set(Math.cos(ang) * rad, 11 + (i % 4) * 2.5, Math.sin(ang) * rad - 12);
      m.lookAt(0, m.position.y, 0);
      this.clouds.push({ m, ang, rad, speed: 0.012 + (i % 5) * 0.003 });
      this.scene.add(m);
    }

    // 3. 4-Octave Gerstner / FBM Tauranganui Ocean
    this.oceanUniforms = {
      uTime: u.uTime,
      uBass: u.uBass,
      uMid: u.uMid,
      uHigh: u.uHigh,
      uSunDir: { value: sunDir },
      uRipplePos: { value: this.ripplePos },
      uRippleStrength: { value: 0 },
    };
    const oceanMat = new THREE.ShaderMaterial({
      uniforms: this.oceanUniforms,
      transparent: true,
      vertexShader: `
        uniform float uTime;
        uniform float uBass;
        uniform float uMid;
        uniform vec2 uRipplePos;
        uniform float uRippleStrength;
        varying vec3 vWorldPos;
        varying float vHeight;

        float wave(vec2 p, float t, float bass, float mid) {
          float w = 0.0;
          w += sin(p.x * 0.30 + p.y * 0.20 + t * 1.45) * (0.42 + bass * 0.55);
          w += cos(p.x * -0.22 + p.y * 0.44 + t * 1.15) * (0.28 + mid * 0.35);
          w += sin((p.x + p.y) * 0.78 - t * 2.15) * (0.12 + bass * 0.18);
          w += cos(p.x * 1.25 - p.y * 0.95 + t * 2.65) * 0.06;
          float d = length(p - uRipplePos);
          w += sin(d * 2.2 - t * 8.0) * exp(-d * 0.25) * uRippleStrength * 0.45;
          return w;
        }

        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          float h = wave(wp.xz, uTime, uBass, uMid);
          wp.y += h;
          vHeight = h;
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uBass;
        uniform float uHigh;
        uniform vec3 uSunDir;
        varying vec3 vWorldPos;
        varying float vHeight;

        void main() {
          vec2 p = vWorldPos.xz;
          float eps = 0.22;
          float hL = sin((p.x - eps) * 0.30 + p.y * 0.20 + uTime * 1.45) * (0.42 + uBass * 0.55);
          float hR = sin((p.x + eps) * 0.30 + p.y * 0.20 + uTime * 1.45) * (0.42 + uBass * 0.55);
          float hD = cos(p.x * -0.22 + (p.y - eps) * 0.44 + uTime * 1.15) * 0.32;
          float hU = cos(p.x * -0.22 + (p.y + eps) * 0.44 + uTime * 1.15) * 0.32;
          vec3 n = normalize(vec3(hL - hR, 2.0 * eps, hD - hU));

          vec3 v = normalize(cameraPosition - vWorldPos);
          float fresnel = pow(1.0 - max(dot(v, n), 0.0), 3.4);

          vec3 deepCol = vec3(0.015, 0.08, 0.17);
          vec3 midCol  = vec3(0.03, 0.45, 0.68);
          vec3 foamCol = vec3(0.68, 0.96, 1.0);

          float t = clamp(vHeight * 0.45 + 0.5, 0.0, 1.0);
          vec3 water = mix(deepCol, midCol, t);
          float crest = smoothstep(0.38, 1.05, vHeight + uBass * 0.25);
          water = mix(water, foamCol, clamp(crest * 0.58 + fresnel * 0.42, 0.0, 0.92));

          vec3 halfV = normalize(normalize(uSunDir) + v);
          float spec = pow(max(dot(n, halfV), 0.0), 72.0) * (0.85 + uHigh * 0.9);
          water += vec3(1.0, 0.92, 0.72) * spec;

          float distFade = smoothstep(95.0, 28.0, length(vWorldPos.xz));
          gl_FragColor = vec4(water, 0.94 * distFade);
        }
      `,
    });
    const oceanGeo = new THREE.PlaneGeometry(180, 180, 128, 128);
    oceanGeo.rotateX(-Math.PI / 2);
    this.oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
    this.oceanMesh.position.set(0, -1.65, -18);
    this.scene.add(this.oceanMesh);

    // 4. Central Sanctuary Deck & Harmonic Torus Knot Core
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x071326,
      roughness: 0.22,
      metalness: 0.78,
      transparent: true,
      opacity: 0.88,
    });
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.2, 0.24, 64), deckMat);
    deck.position.set(0, -0.58, 0);
    this.scene.add(deck);

    this.deckRing = new THREE.Mesh(
      new THREE.TorusGeometry(6.0, 0.045, 16, 128),
      new THREE.MeshBasicMaterial({ color: 0x00f0ff })
    );
    this.deckRing.rotation.x = Math.PI / 2;
    this.deckRing.position.set(0, -0.46, 0);
    this.scene.add(this.deckRing);

    this.innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(3.2, 0.03, 12, 96),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    this.innerRing.rotation.x = Math.PI / 2;
    this.innerRing.position.set(0, -0.45, 0);
    this.scene.add(this.innerRing);

    this.coreKnot = new THREE.Mesh(
      new THREE.TorusKnotGeometry(0.68, 0.16, 128, 24),
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 0.65,
        metalness: 0.85,
        roughness: 0.15,
      })
    );
    this.coreKnot.position.set(0, 2.5, -3.4);
    this.scene.add(this.coreKnot);

    // 5. Interactive 3D Textured eBook & Data-Pack Pedestals
    const texLoader = new THREE.TextureLoader();
    const showcaseProducts = PRODUCTS.slice(0, 12); // 6 eBooks + 6 Data Packs
    this.productStations = [];
    this.clickableMeshes = [];

    const holoPedShader = new THREE.ShaderMaterial({
      uniforms: { uTime: u.uTime, uBass: u.uBass },
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
      fragmentShader: `
        uniform float uTime;
        uniform float uBass;
        varying vec2 vUv;
        void main() {
          float ring = smoothstep(0.18, 0.5, vUv.x) * (0.65 + 0.35 * sin(uTime * 4.5 + vUv.y * 20.0));
          vec3 col = mix(vec3(0.0, 0.94, 1.0), vec3(0.98, 0.75, 0.15), uBass);
          gl_FragColor = vec4(col * 1.25, ring * 0.85);
        }
      `,
    });

    showcaseProducts.forEach((prod, idx) => {
      const total = showcaseProducts.length;
      const spreadAngle = ((idx - (total - 1) / 2) / (total - 1)) * Math.PI * 1.32;
      const radius = 4.35;
      const x = Math.sin(spreadAngle) * radius;
      const z = Math.cos(spreadAngle) * radius - 1.3;

      const grp = new THREE.Group();
      grp.position.set(x, 0, z);
      grp.lookAt(0, 0, 2.2);

      const base = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.52, 0.22, 24),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.7, roughness: 0.25 })
      );
      base.position.y = -0.35;
      grp.add(base);

      const ring = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.55, 36), holoPedShader);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = -0.23;
      grp.add(ring);

      const coverTex = texLoader.load(prod.cover);
      coverTex.colorSpace = THREE.SRGBColorSpace;

      let artifact;
      if (prod.category === 'ebooks') {
        const spineMat = new THREE.MeshStandardMaterial({
          color: prod.colorHex,
          emissive: prod.colorHex,
          emissiveIntensity: 0.35,
          roughness: 0.3,
          metalness: 0.6,
        });
        const faceMat = new THREE.MeshStandardMaterial({
          map: coverTex,
          emissive: 0xffffff,
          emissiveMap: coverTex,
          emissiveIntensity: 0.28,
          roughness: 0.25,
          metalness: 0.15,
        });
        artifact = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.18, 0.14), [
          spineMat, spineMat, spineMat, spineMat, faceMat, faceMat,
        ]);
      } else {
        // Data Pack faceted holo-crystal + cover badge
        const crystalGroup = new THREE.Group();
        const crystal = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.46, 0),
          new THREE.MeshStandardMaterial({
            color: prod.colorHex,
            emissive: prod.colorHex,
            emissiveIntensity: 0.55,
            roughness: 0.12,
            metalness: 0.9,
            transparent: true,
            opacity: 0.85,
          })
        );
        const wire = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.52, 0),
          new THREE.MeshBasicMaterial({ color: 0xe0f2fe, wireframe: true, transparent: true, opacity: 0.45 })
        );
        const badge = new THREE.Mesh(
          new THREE.PlaneGeometry(0.56, 0.56),
          new THREE.MeshBasicMaterial({ map: coverTex, side: THREE.DoubleSide })
        );
        badge.position.z = 0.48;
        crystalGroup.add(crystal, wire, badge);
        artifact = crystal;
        grp.add(wire, badge);
      }

      artifact.position.y = 0.68;
      artifact.userData = { type: 'product', product: prod, index: idx };
      grp.add(artifact);

      this.scene.add(grp);
      this.clickableMeshes.push(artifact);
      this.productStations.push({ grp, artifact, ring, prod, baseY: 0.68 });
    });

    // 6. 14-Zone FlowTouch Spatial Ring
    this.zoneMeshes = [];
    ZONES.forEach((z, idx) => {
      const ang = (idx / ZONES.length) * Math.PI * 2;
      const r = 7.4;
      const x = Math.cos(ang) * r;
      const zz = Math.sin(ang) * r;
      const y = -0.05 + ((idx % 3) - 1) * 0.25;
      const mat = new THREE.MeshStandardMaterial({
        color: z.color,
        emissive: z.color,
        emissiveIntensity: 0.45,
        roughness: 0.25,
        metalness: 0.7,
      });
      const mesh = new THREE.Mesh(makeLandmarkGeometry(z.shape), mat);
      mesh.position.set(x, y, zz);
      mesh.userData = { type: 'zone', zoneIndex: idx, baseY: y };
      this.scene.add(mesh);
      this.clickableMeshes.push(mesh);
      this.zoneMeshes.push(mesh);
    });

    // 7. Upper Observatory Deck & Armillary Globe
    this.obsGroup = new THREE.Group();
    this.obsGroup.position.set(0, 11.5, -11);

    const obsDeck = new THREE.Mesh(
      new THREE.CylinderGeometry(3.8, 4.2, 0.25, 48),
      new THREE.MeshStandardMaterial({ color: 0x0b172e, metalness: 0.8, roughness: 0.25 })
    );
    obsDeck.position.y = -2.0;
    this.obsGroup.add(obsDeck);

    const liftBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.05, 0.05, 11.5, 12),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 })
    );
    liftBeam.position.set(3.2, -7.8, 3.2);
    this.obsGroup.add(liftBeam);

    this.armillary = new THREE.Group();
    const ringSpecs = [
      [1.9, 0.028, 0xf59e0b, 0, Math.PI / 2, 0],
      [1.68, 0.024, 0x38bdf8, Math.PI / 2, 0, 0],
      [1.46, 0.02, 0xa78bfa, 0.42, 0.2, 0.15],
      [1.2, 0.018, 0x22d3ee, 0, 0.65, 0.35],
    ];
    ringSpecs.forEach(([rad, tube, col, rx, ry, rz]) => {
      const rMesh = new THREE.Mesh(
        new THREE.TorusGeometry(rad, tube, 14, 96),
        new THREE.MeshBasicMaterial({ color: col })
      );
      rMesh.rotation.set(rx, ry, rz);
      this.armillary.add(rMesh);
    });
    this.obsStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.48, 1),
      new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.4,
        roughness: 0.1,
      })
    );
    this.armillary.add(this.obsStar);

    // Cathie Harmonic Geodetic Wireframe Earth Grid & Planetary Ley Nodes
    const geoSphere = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.02, 1),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, wireframe: true, transparent: true, opacity: 0.28 })
    );
    this.armillary.add(geoSphere);

    GEODETIC_NODES.forEach((node) => {
      const p = latLonToVector3(node.lat, node.lon, 1.05);
      const nMesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.06, 12, 12),
        new THREE.MeshBasicMaterial({ color: node.color })
      );
      nMesh.position.set(p.x, p.y, p.z);
      nMesh.userData = { type: 'geodetic', node };
      this.armillary.add(nMesh);
      this.clickableMeshes.push(nMesh);
    });

    this.obsGroup.add(this.armillary);
    this.scene.add(this.obsGroup);

    // 8. Bioluminescent Starfield & Particle Vortex
    const pCount = 900;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      const a = i * 2.39996;
      const rad = 2.2 + (i % 45) * 0.48;
      pPos[i * 3] = Math.cos(a) * rad;
      pPos[i * 3 + 1] = ((i % 31) - 6) * 0.48;
      pPos[i * 3 + 2] = Math.sin(a) * rad;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    this.particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({
        size: 0.24,
        map: createParticleSprite(),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        opacity: 0.85,
        color: 0x67e8f9,
      })
    );
    this.scene.add(this.particles);
  }

  bindEvents() {
    this.raycaster = new THREE.Raycaster();

    this.canvas.addEventListener('pointerdown', (e) => {
      this.dragging = true;
      this.moved = false;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
    });

    window.addEventListener('pointerup', () => {
      this.dragging = false;
    });

    window.addEventListener('pointermove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      // Subtle ocean ripple at pointer projection
      this.ripplePos.set(this.pointerNDC.x * 12, -this.pointerNDC.y * 12);
      this.rippleStrength = Math.min(1.0, this.rippleStrength + 0.35);

      if (this.dragging) {
        const dx = e.clientX - this.lastX;
        const dy = e.clientY - this.lastY;
        if (Math.abs(dx) + Math.abs(dy) > 4) this.moved = true;
        this.targetYaw -= dx * 0.0065;
        this.targetPitch = THREE.MathUtils.clamp(this.targetPitch + dy * 0.0055, -0.35, 1.05);
        this.lastX = e.clientX;
        this.lastY = e.clientY;
      } else {
        this.raycaster.setFromCamera(this.pointerNDC, this.camera);
        const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
        if (hits.length > 0) {
          this.canvas.style.cursor = 'pointer';
          const ud = hits[0].object.userData;
          this.onHoverChange(ud);
        } else {
          this.canvas.style.cursor = 'grab';
          this.onHoverChange(null);
        }
      }
    });

    this.canvas.addEventListener('pointerup', (e) => {
      if (this.moved) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(this.pointerNDC, this.camera);
      const hits = this.raycaster.intersectObjects(this.clickableMeshes, false);
      if (hits.length > 0) {
        const ud = hits[0].object.userData;
        if (ud.type === 'product') {
          this.focusProduct(ud.index);
          this.onSelectProduct(ud.product);
        } else if (ud.type === 'zone') {
          this.focusZone(ud.zoneIndex);
          this.onSelectZone(ud.zoneIndex);
        } else if (ud.type === 'geodetic') {
          this.lat = ud.node.lat;
          this.lon = ud.node.lon;
          this.onHoverChange(ud);
        }
      }
    });

    this.canvas.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        this.targetDist = THREE.MathUtils.clamp(this.targetDist + e.deltaY * 0.006, 4.2, 22);
      },
      { passive: false }
    );

    window.addEventListener('resize', () => this.resize());
  }

  attachAudioIds(ids) {
    this.bus.attachByIds(ids);
  }

  toggleHarmonicSynth(freq = 432, forceOn = false) {
    const ctx = this.bus.ensureContext();
    if (!ctx || !this.bus.analyser) return false;
    if (this.synthPlaying) {
      this.synthNodes.forEach((n) => {
        try { n.stop ? n.stop() : n.disconnect(); } catch (_) {}
      });
      this.synthNodes = [];
      this.synthPlaying = false;
      if (!forceOn) return false;
    }
    this.synthFreq = freq;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.085, ctx.currentTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(2400, freq * 3.2), ctx.currentTime);
    filter.Q.setValueAtTime(2.4, ctx.currentTime);

    const delay = ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.375, ctx.currentTime);
    const delayFeedback = ctx.createGain();
    delayFeedback.gain.setValueAtTime(0.28, ctx.currentTime);

    master.connect(filter);
    filter.connect(this.bus.analyser);
    filter.connect(delay);
    delay.connect(delayFeedback);
    delayFeedback.connect(delay);
    delay.connect(this.bus.analyser);

    const ratios = [0.25, 0.5, 1.0, 1.5]; // Sub-octave, octave, fundamental, Pythagorean fifth
    ratios.forEach((ratio, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sine' : i === 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * ratio, ctx.currentTime);
      g.gain.setValueAtTime(i === 0 ? 0.45 : 0.22 / (i + 1), ctx.currentTime);
      osc.connect(g);
      g.connect(master);
      osc.start();
      this.synthNodes.push(osc, g);
    });
    this.synthNodes.push(master, filter, delay, delayFeedback);
    this.synthPlaying = true;
    return true;
  }

  setQuality(mode) {
    this.quality = mode;
    const maxDpr = mode === 'lite' ? 1.25 : 2;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
    this.resize();
  }

  setCameraPreset(preset) {
    this.preset = preset;
    if (preset === 'showcase') {
      this.targetYaw = 0;
      this.targetPitch = 0.18;
      this.targetDist = 10.6;
      this.targetLook.set(0, 0.65, 0);
    } else if (preset === 'ocean') {
      this.targetYaw = 0.25;
      this.targetPitch = 0.06;
      this.targetDist = 14.5;
      this.targetLook.set(0, 0.1, -6);
    } else if (preset === 'observatory') {
      this.targetYaw = 0.15;
      this.targetPitch = 0.24;
      this.targetDist = 7.4;
      this.targetLook.set(0, 11.8, -11);
    } else if (preset === 'zones') {
      this.targetYaw = 0.4;
      this.targetPitch = 0.58;
      this.targetDist = 15.8;
      this.targetLook.set(0, 0.1, 0);
    }
  }

  focusProduct(idx) {
    this.selectedProductIdx = idx;
    const st = this.productStations[idx];
    if (!st) return;
    const p = st.grp.position;
    this.targetLook.set(p.x * 0.65, 0.65, p.z * 0.65);
    this.targetYaw = Math.atan2(p.x, p.z + 2.2) * 0.55;
    this.targetPitch = 0.14;
    this.targetDist = 7.2;
  }

  focusZone(idx) {
    this.selectedZoneIdx = idx;
    const m = this.zoneMeshes[idx];
    if (!m) return;
    this.targetLook.set(m.position.x * 0.35, 0.2, m.position.z * 0.35);
    this.targetYaw = Math.atan2(m.position.x, m.position.z);
    this.targetPitch = 0.24;
    this.targetDist = 11.2;
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);

    const dpr = this.renderer.getPixelRatio();
    const rw = Math.max(1, Math.floor(w * dpr));
    const rh = Math.max(1, Math.floor(h * dpr));
    this.rtScene.setSize(rw, rh);

    const bw = Math.max(1, Math.floor(rw * 0.35));
    const bh = Math.max(1, Math.floor(rh * 0.35));
    this.rtBloomA.setSize(bw, bh);
    this.rtBloomB.setSize(bw, bh);
    this.blurMat.uniforms.uTexel.value.set(1 / bw, 1 / bh);
  }

  loop(now) {
    this.rafId = requestAnimationFrame((t) => this.loop(t));
    const dt = Math.min(0.05, (now - this.prevTime) / 1000);
    const elapsed = (now - this.clockStart) / 1000;
    this.prevTime = now;

    // Update audio uniforms (add gentle synth fallback pulse when synth is active)
    const u = this.bus.update(elapsed, dt);
    if (this.synthPlaying && u.uBass.value < 0.08) {
      u.uBass.value = 0.22 + Math.sin(elapsed * 2.8) * 0.08;
      u.uMid.value = 0.3 + Math.cos(elapsed * 2.1) * 0.1;
      u.uHigh.value = 0.2 + Math.sin(elapsed * 4.2) * 0.06;
    }

    const bass = u.uBass.value;
    const mid = u.uMid.value;

    // Ripple decay
    this.rippleStrength *= Math.exp(-dt * 2.5);
    this.oceanUniforms.uRippleStrength.value = this.rippleStrength;

    // Clouds drift
    this.clouds.forEach((c) => {
      c.ang += c.speed * dt;
      c.m.position.x = Math.cos(c.ang) * c.rad;
      c.m.position.z = Math.sin(c.ang) * c.rad - 12;
      c.m.lookAt(0, c.m.position.y, 0);
    });

    // Core torus knot
    this.coreKnot.rotation.x = elapsed * 0.32;
    this.coreKnot.rotation.y = elapsed * 0.48 + bass * 0.5;
    this.coreKnot.scale.setScalar(1.0 + bass * 0.28);

    // Pedestals & 3D Books / Crystals
    this.productStations.forEach((st, idx) => {
      const isSelected = idx === this.selectedProductIdx;
      const hoverBoost = isSelected ? 1.14 : 0.96;
      st.artifact.position.y = st.baseY + Math.sin(elapsed * 1.9 + idx) * 0.08 + bass * 0.12;
      st.artifact.rotation.y = Math.sin(elapsed * 0.55 + idx) * 0.35 + (st.prod.category === 'datapacks' ? elapsed * 0.6 : 0);
      st.artifact.scale.lerp(new THREE.Vector3(hoverBoost, hoverBoost, hoverBoost), 0.12);
      st.ring.scale.setScalar(1.0 + bass * 0.18 + (isSelected ? 0.15 : 0));
    });

    // 14 Zones
    this.zoneMeshes.forEach((m, idx) => {
      const active = idx === this.selectedZoneIdx;
      const s = active ? 1.45 + bass * 0.2 : 1.0;
      m.scale.lerp(new THREE.Vector3(s, s, s), 0.12);
      m.rotation.y = elapsed * 0.55 + idx;
      m.position.y = m.userData.baseY + Math.sin(elapsed * 2.0 + idx) * 0.1;
    });

    // Observatory Star Telemetry
    const telem = computeStarTelemetry(new Date(), this.lat, this.lon);
    this.armillary.rotation.y = THREE.MathUtils.degToRad(telem.lstDeg) * 0.25 + elapsed * 0.1;
    this.obsStar.scale.setScalar(1.0 + bass * 0.32);
    this.obsStar.rotation.y = elapsed * 0.6 + mid * 0.5;
    this.onTelemetry(telem);

    // Particles gentle vortex
    this.particles.rotation.y = elapsed * 0.04;

    // Smooth camera damping
    this.yaw += (this.targetYaw - this.yaw) * 0.08;
    this.pitch += (this.targetPitch - this.pitch) * 0.08;
    this.dist += (this.targetDist - this.dist) * 0.08;
    this.currentLook.lerp(this.targetLook, 0.08);

    this.camera.position.set(
      this.currentLook.x + this.dist * Math.cos(this.pitch) * Math.sin(this.yaw),
      this.currentLook.y + this.dist * Math.sin(this.pitch),
      this.currentLook.z + this.dist * Math.cos(this.pitch) * Math.cos(this.yaw)
    );
    this.camera.lookAt(this.currentLook);

    // Render: Ultra uses Dual-Pass Bloom + Chromatic Composite
    if (this.quality === 'ultra') {
      this.renderer.setRenderTarget(this.rtScene);
      this.renderer.render(this.scene, this.camera);

      // Bright pass -> rtBloomA
      this.postQuad.material = this.brightMat;
      this.brightMat.uniforms.tDiffuse.value = this.rtScene.texture;
      this.renderer.setRenderTarget(this.rtBloomA);
      this.renderer.render(this.postScene, this.postCam);

      // Horizontal blur -> rtBloomB
      this.postQuad.material = this.blurMat;
      this.blurMat.uniforms.tDiffuse.value = this.rtBloomA.texture;
      this.blurMat.uniforms.uDir.value.set(1, 0);
      this.renderer.setRenderTarget(this.rtBloomB);
      this.renderer.render(this.postScene, this.postCam);

      // Vertical blur -> rtBloomA
      this.blurMat.uniforms.tDiffuse.value = this.rtBloomB.texture;
      this.blurMat.uniforms.uDir.value.set(0, 1);
      this.renderer.setRenderTarget(this.rtBloomA);
      this.renderer.render(this.postScene, this.postCam);

      // Final composite -> Screen
      this.postQuad.material = this.compositeMat;
      this.compositeMat.uniforms.tScene.value = this.rtScene.texture;
      this.compositeMat.uniforms.tBloom.value = this.rtBloomA.texture;
      this.compositeMat.uniforms.uBass.value = bass;
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.postScene, this.postCam);
    } else {
      this.renderer.setRenderTarget(null);
      this.renderer.render(this.scene, this.camera);
    }
  }
}
