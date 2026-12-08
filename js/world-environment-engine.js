import * as THREE from './three.module.js';

function makeCloudTexture(size = 256) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const puffs = [
    [0.32, 0.55, 0.22, 0.55],
    [0.50, 0.45, 0.28, 0.72],
    [0.68, 0.54, 0.23, 0.60],
    [0.45, 0.62, 0.25, 0.48],
    [0.22, 0.60, 0.16, 0.38]
  ];
  for (const [px, py, pr, alpha] of puffs) {
    const g = ctx.createRadialGradient(
      size * px, size * py, size * pr * 0.1,
      size * px, size * py, size * pr
    );
    g.addColorStop(0, `rgba(255, 252, 245, ${alpha})`);
    g.addColorStop(0.65, `rgba(226, 238, 250, ${alpha * 0.45})`);
    g.addColorStop(1, 'rgba(226, 238, 250, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(size * px, size * py, size * pr, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

export function makeProceduralSurfaceTexture({ baseHex = '#1e293b', accentHex = '#38bdf8', repeat = 2 } = {}) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.16;
  ctx.lineWidth = 1;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  for (let n = 0; n < 450; n++) {
    const x = (n * 73) % size;
    const y = (n * 137) % size;
    ctx.globalAlpha = 0.08 + ((n % 5) * 0.02);
    ctx.fillStyle = n % 2 === 0 ? '#ffffff' : accentHex;
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.globalAlpha = 1.0;

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat, repeat);
  tex.needsUpdate = true;
  return tex;
}

export function buildWorldEnvironment(scene, audioUniforms) {
  const group = new THREE.Group();
  group.name = 'fmtv_world_environment';

  const sunDir = new THREE.Vector3(0.45, 0.36, -0.82).normalize();

  const hemiLight = new THREE.HemisphereLight(0xbae6fd, 0x0f172a, 1.05);
  hemiLight.position.set(0, 25, 0);
  group.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
  sunLight.position.copy(sunDir).multiplyScalar(32);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  group.add(sunLight);

  const skyUniforms = {
    uTime: audioUniforms.uTime,
    uBass: audioUniforms.uBass,
    uMid: audioUniforms.uMid,
    uSunDir: { value: sunDir.clone() },
    uZenithColor: { value: new THREE.Color(0x09192f) },
    uHorizonColor: { value: new THREE.Color(0x38bdf8) },
    uSunColor: { value: new THREE.Color(0xffedd5) }
  };

  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: skyUniforms,
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBass;
      uniform float uMid;
      uniform vec3 uSunDir;
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      varying vec3 vWorldDir;
      void main() {
        vec3 d = normalize(vWorldDir);
        float h = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);
        float horizonBand = pow(1.0 - abs(d.y), 3.0);
        vec3 col = mix(uZenithColor, uHorizonColor, horizonBand * 0.72 + (1.0 - h) * 0.25);

        float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
        float corona = pow(sunAmt, 12.0) * (0.35 + uMid * 0.35);
        float disc = smoothstep(0.9985, 0.9995, sunAmt) * (1.8 + uBass * 0.9);
        col += uSunColor * (corona + disc);

        gl_FragColor = vec4(col, 1.0);
      }
    `
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(85, 32, 24), skyMat);
  group.add(skyDome);

  const cloudTex = makeCloudTexture(256);
  const clouds = [];
  const cloudMatBase = new THREE.MeshBasicMaterial({
    map: cloudTex,
    transparent: true,
    opacity: 0.52,
    depthWrite: false
  });

  for (let i = 0; i < 12; i++) {
    const angle = (i / 12) * Math.PI * 2;
    const radius = 26 + (i % 3) * 9;
    const mat = cloudMatBase.clone();
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(11 + (i % 4) * 3, 5.5 + (i % 3) * 1.6), mat);
    mesh.position.set(
      Math.cos(angle) * radius,
      9.5 + (i % 4) * 2.4,
      Math.sin(angle) * radius - 14
    );
    mesh.lookAt(0, mesh.position.y, 0);
    clouds.push({ mesh, baseAngle: angle, radius, speed: 0.015 + (i % 5) * 0.004 });
    group.add(mesh);
  }

  const oceanUniforms = {
    uTime: audioUniforms.uTime,
    uBass: audioUniforms.uBass,
    uMid: audioUniforms.uMid,
    uHigh: audioUniforms.uHigh,
    uSunDir: { value: sunDir.clone() },
    uDeepColor: { value: new THREE.Color(0x041c2c) },
    uShallowColor: { value: new THREE.Color(0x0ea5e9) },
    uCrestColor: { value: new THREE.Color(0xe0f2fe) }
  };

  const oceanMat = new THREE.ShaderMaterial({
    uniforms: oceanUniforms,
    transparent: true,
    opacity: 0.92,
    vertexShader: `
      uniform float uTime;
      uniform float uBass;
      uniform float uMid;
      varying vec3 vWorldPos;
      varying float vWaveHeight;

      float waveFn(vec2 p, float t, float bass, float mid) {
        float w1 = sin(p.x * 0.35 + p.y * 0.22 + t * 1.45) * (0.45 + bass * 0.65);
        float w2 = cos(p.x * -0.24 + p.y * 0.48 + t * 1.15) * (0.30 + mid * 0.45);
        float w3 = sin((p.x + p.y) * 0.85 - t * 2.2) * (0.14 + bass * 0.25);
        return w1 + w2 + w3;
      }

      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        float h = waveFn(wp.xz, uTime, uBass, uMid);
        wp.y += h;
        vWaveHeight = h;
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uBass;
      uniform float uHigh;
      uniform vec3 uSunDir;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uCrestColor;
      varying vec3 vWorldPos;
      varying float vWaveHeight;

      void main() {
        vec2 p = vWorldPos.xz;
        float eps = 0.25;
        float hL = sin((p.x - eps) * 0.35 + p.y * 0.22 + uTime * 1.45) * (0.45 + uBass * 0.65);
        float hR = sin((p.x + eps) * 0.35 + p.y * 0.22 + uTime * 1.45) * (0.45 + uBass * 0.65);
        float hD = cos(p.x * -0.24 + (p.y - eps) * 0.48 + uTime * 1.15) * 0.35;
        float hU = cos(p.x * -0.24 + (p.y + eps) * 0.48 + uTime * 1.15) * 0.35;
        vec3 normal = normalize(vec3(hL - hR, 2.0 * eps, hD - hU));

        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);

        float crestMask = smoothstep(0.35, 1.15, vWaveHeight + uBass * 0.3);
        vec3 waterCol = mix(uDeepColor, uShallowColor, clamp(vWaveHeight * 0.4 + 0.5, 0.0, 1.0));
        waterCol = mix(waterCol, uCrestColor, clamp(crestMask * 0.65 + fresnel * 0.35, 0.0, 0.9));

        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 64.0) * (0.65 + uHigh * 0.8);
        waterCol += vec3(1.0, 0.95, 0.82) * spec;

        gl_FragColor = vec4(waterCol, 0.92);
      }
    `
  });

  const oceanGeo = new THREE.PlaneGeometry(140, 140, 96, 96);
  oceanGeo.rotateX(-Math.PI / 2);
  const oceanMesh = new THREE.Mesh(oceanGeo, oceanMat);
  oceanMesh.position.set(0, -1.6, -24);
  group.add(oceanMesh);

  scene.add(group);

  return {
    group,
    skyDome,
    oceanMesh,
    sunLight,
    hemiLight,
    update(elapsed, u) {
      const energyBoost = u ? (u.uBass.value * 0.4 + u.uMid.value * 0.25) : 0;
      sunLight.intensity = 2.1 + energyBoost * 1.1;
      for (const c of clouds) {
        const a = c.baseAngle + elapsed * (c.speed + energyBoost * 0.02);
        c.mesh.position.x = Math.cos(a) * c.radius;
        c.mesh.position.z = Math.sin(a) * c.radius - 14;
        c.mesh.lookAt(0, c.mesh.position.y, 0);
        c.mesh.material.opacity = Math.min(0.85, 0.48 + (u ? u.uMid.value * 0.25 : 0));
      }
    }
  };
}
