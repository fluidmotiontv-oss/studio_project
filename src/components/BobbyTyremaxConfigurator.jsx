import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const FITMENTS = [
  {
    id: 'street-18',
    name: 'Tyremax NZ — ProSport 18" Alloy + UHP',
    rimInches: 18,
    tyreSpec: '225/45 R18 95W',
    offset: '+42mm',
    rimColor: 0xbfc7d5,
    accentHex: '#00f0ff',
    notes: 'Balanced street grip and crisp steering response.'
  },
  {
    id: 'touring-19',
    name: 'Tyremax NZ — DriftLine 19" Matte Gunmetal',
    rimInches: 19,
    tyreSpec: '245/40 R19 98Y',
    offset: '+38mm',
    rimColor: 0x3b4252,
    accentHex: '#ffaa00',
    notes: 'Wide-shoulder performance fitment for West Coast highways.'
  },
  {
    id: 'allterrain-17',
    name: 'Tyremax NZ — Waikato AT 17" Beadlock',
    rimInches: 17,
    tyreSpec: '265/65 R17 112T',
    offset: '+20mm',
    rimColor: 0x1e242b,
    accentHex: '#39ff14',
    notes: 'Deep-tread all-terrain compound built for gravel and coastal access.'
  }
];

export default function BobbyTyremaxConfigurator() {
  const mountRef = useRef(null);
  const fitmentRef = useRef(FITMENTS[0]);
  const [selectedId, setSelectedId] = useState(FITMENTS[0].id);
  const [spinSpeed, setSpinSpeed] = useState(1.2);
  const spinRef = useRef(1.2);

  const activeFitment = FITMENTS.find((f) => f.id === selectedId) || FITMENTS[0];

  useEffect(() => {
    fitmentRef.current = activeFitment;
  }, [activeFitment]);

  useEffect(() => {
    spinRef.current = spinSpeed;
  }, [spinSpeed]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x06101c);

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(2.8, 1.6, 3.6);
    camera.lookAt(0, 0.2, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.85));
    const keyLight = new THREE.DirectionalLight(0x88e0ff, 1.6);
    keyLight.position.set(4, 6, 5);
    scene.add(keyLight);

    const grid = new THREE.GridHelper(10, 20, 0x00f0ff, 0x102840);
    grid.position.y = -1.25;
    scene.add(grid);

    const wheelGroup = new THREE.Group();
    scene.add(wheelGroup);

    // Rubber Tyre Torus
    const tyreGeo = new THREE.TorusGeometry(1.0, 0.34, 24, 48);
    const tyreMat = new THREE.MeshStandardMaterial({
      color: 0x14171a,
      roughness: 0.85,
      metalness: 0.1
    });
    const tyreMesh = new THREE.Mesh(tyreGeo, tyreMat);
    wheelGroup.add(tyreMesh);

    // Alloy Rim Barrel
    const rimGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.56, 32, 1, true);
    const rimMat = new THREE.MeshStandardMaterial({
      color: activeFitment.rimColor,
      metalness: 0.85,
      roughness: 0.2,
      side: THREE.DoubleSide
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = Math.PI / 2;
    wheelGroup.add(rimMesh);

    // 5-Spoke Star Pattern
    const spokeGroup = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const spokeGeo = new THREE.BoxGeometry(0.11, 1.36, 0.08);
      const spoke = new THREE.Mesh(spokeGeo, rimMat);
      spoke.rotation.z = (i * Math.PI) / 5;
      spokeGroup.add(spoke);
    }
    wheelGroup.add(spokeGroup);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let frameId;
    const clock = new THREE.Clock();

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      wheelGroup.rotation.z -= dt * spinRef.current;

      const targetScale = fitmentRef.current.rimInches / 18;
      wheelGroup.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
      rimMat.color.setHex(fitmentRef.current.rimColor);

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', onResize);
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: '#020810', color: '#e6f7ff', padding: '20px', fontFamily: 'system-ui, sans-serif' }}>
      <header style={{ borderBottom: '1px solid rgba(0,240,255,0.25)', paddingBottom: '12px' }}>
        <h1 style={{ margin: 0, fontSize: '1.45rem', color: '#00f0ff', letterSpacing: '1.5px' }}>
          BOBBY&apos;S TYRES — 3D TYREMAX NZ CONFIGURATOR
        </h1>
        <p style={{ margin: '4px 0 0', opacity: 0.75, fontSize: '0.88rem' }}>
          1 Madill Street, Tuakau, Waikato • Glenn &amp; Noah Showroom Build • Zero Tracking
        </p>
      </header>

      <div
        ref={mountRef}
        style={{
          width: '100%',
          height: '340px',
          marginTop: '18px',
          borderRadius: '14px',
          overflow: 'hidden',
          border: '1px solid rgba(0,240,255,0.3)'
        }}
      />

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '14px' }}>
        <span style={{ fontSize: '0.85rem', opacity: 0.8 }}>Wheel Rotation Speed:</span>
        <input
          type="range"
          min="0"
          max="6"
          step="0.2"
          value={spinSpeed}
          onChange={(e) => setSpinSpeed(parseFloat(e.target.value))}
          style={{ accentColor: '#00f0ff' }}
        />
        <span style={{ fontSize: '0.85rem', color: '#00f0ff' }}>{spinSpeed.toFixed(1)} rad/s</span>
      </div>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px', marginTop: '20px' }}>
        {FITMENTS.map((item) => {
          const active = item.id === selectedId;
          return (
            <div
              key={item.id}
              onClick={() => setSelectedId(item.id)}
              style={{
                cursor: 'pointer',
                padding: '18px',
                borderRadius: '12px',
                background: active ? 'rgba(0,240,255,0.12)' : 'rgba(255,255,255,0.03)',
                border: `1px solid ${active ? item.accentHex : 'rgba(255,255,255,0.12)'}`
              }}
            >
              <div style={{ fontSize: '0.75rem', color: item.accentHex, fontWeight: 700 }}>
                {item.rimInches}&quot; FITMENT • OFFSET {item.offset}
              </div>
              <h2 style={{ margin: '8px 0 4px', fontSize: '1.1rem' }}>{item.name}</h2>
              <div style={{ fontSize: '0.85rem', opacity: 0.85, marginBottom: '8px' }}>Tyre: {item.tyreSpec}</div>
              <p style={{ margin: 0, fontSize: '0.86rem', opacity: 0.8 }}>{item.notes}</p>
            </div>
          );
        })}
      </section>
    </div>
  );
}
