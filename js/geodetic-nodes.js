/**
 * Harmonic Geodetic Field & Planetary Grid Nodes
 * Adapted from harmonic-geodetic-field-simulator (cathiePhysics.ts)
 */

export const GEODETIC_CONSTANTS = {
  circleArcMinutes: 21600,
  earthHarmonicRadiusNm: 21600 / (2 * Math.PI),
  cathieGridRatio: 9 / 8,
  gridSecondsPerDay: 86400 * (9 / 8), // 97,200 grid seconds
  theoreticalMaxLightGridNm: 144000,
  observedLightGridSurfaceNm: 143795.77,
};

export const GEODETIC_NODES = [
  { id: 'wc-nz', name: 'West Coast, NZ (Tauranganui)', lat: -37.47, lon: 174.71, hz: 432.0, color: 0x00f0ff },
  { id: 'auckland', name: 'Auckland / Pukekohe Nexus', lat: -37.20, lon: 174.90, hz: 144.0, color: 0x38bdf8 },
  { id: 'giza', name: 'Great Pyramid of Giza', lat: 29.9792, lon: 31.1342, hz: 432.0, color: 0xfbbf24 },
  { id: 'bermuda', name: 'Bermuda Triangle Vertex', lat: 25.00, lon: -71.00, hz: 288.0, color: 0x34d399 },
  { id: 'dragons', name: 'Dragons Triangle (Japan)', lat: 25.00, lon: 137.00, hz: 288.0, color: 0xa78bfa },
  { id: 'stonehenge', name: 'Stonehenge / Avebury Node', lat: 51.1789, lon: -1.8262, hz: 216.0, color: 0x22d3ee },
  { id: 'nazca', name: 'Nazca Plateau Center', lat: -14.73, lon: -75.13, hz: 144.0, color: 0xf59e0b },
  { id: 'rapanui', name: 'Easter Island (Rapa Nui)', lat: -27.1127, lon: -109.3497, hz: 360.0, color: 0x60a5fa },
  { id: 'kailash', name: 'Mount Kailash Axis', lat: 31.067, lon: 81.312, hz: 576.0, color: 0xf472b6 },
  { id: 'tunguska', name: 'Tunguska Harmonic Node', lat: 60.917, lon: 101.95, hz: 695.0, color: 0xf43f5e },
];

export function latLonToVector3(latDeg, lonDeg, radius = 1) {
  const phi = (90 - latDeg) * (Math.PI / 180);
  const theta = (lonDeg + 180) * (Math.PI / 180);
  return {
    x: -(radius * Math.sin(phi) * Math.cos(theta)),
    y: radius * Math.cos(phi),
    z: radius * Math.sin(phi) * Math.sin(theta),
  };
}
