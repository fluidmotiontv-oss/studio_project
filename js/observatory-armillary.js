import * as THREE from './three.module.js';

export function computeLocalSiderealTimeDeg(dateObj, lonDeg = 174.72) {
  const safeDate = dateObj instanceof Date ? dateObj : new Date();
  const safeLon = Number.isFinite(lonDeg) ? lonDeg : 174.72;
  const jd = safeDate.getTime() / 86400000 + 2440587.5;
  const d = jd - 2451545.0;
  let gmst = 280.46061837 + 360.98564736629 * d;
  gmst = ((gmst % 360) + 360) % 360;
  return (((gmst + safeLon) % 360) + 360) % 360;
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
      const safeDate = nowDate instanceof Date ? nowDate : new Date();
      const safeLat = Number.isFinite(latDeg) ? latDeg : -37.38;
      const safeLon = Number.isFinite(lonDeg) ? lonDeg : 174.72;
      const uniforms = u || (latDeg && latDeg.uTime ? latDeg : null);
      const telem = computeStarTelemetry(safeDate, safeLat, safeLon);
      const lstRad = THREE.MathUtils.degToRad(telem.lstDeg);
      const bass = uniforms && uniforms.uBass ? uniforms.uBass.value : 0;
      const mid = uniforms && uniforms.uMid ? uniforms.uMid.value : 0;

      armillaryGroup.rotation.y = lstRad * 0.25 + (uniforms && uniforms.uTime ? uniforms.uTime.value * 0.12 : 0);
      eclipticRing.rotation.z = 0.15 + mid * 0.25;
      innerDeclination.rotation.x = bass * 0.45;
      observatoryStar.scale.setScalar(1.0 + bass * 0.35);
      starField.rotation.y = lstRad * 0.08;

      return telem;
    }
  };
}
