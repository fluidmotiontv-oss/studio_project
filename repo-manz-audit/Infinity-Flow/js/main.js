/**
 * Infinity Flow PWA Main Coordinator
 * Integrates 3D Engine, 432Hz Biometrics, Ecosystem Dock & Kombucha Easter Egg
 */

import { InfinityFlowEngine } from './InfinityFlowEngine.js';
import { InfinityFlowBiometrics } from './InfinityFlowBiometrics.js';

document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('canvas-container');
  const connectBtn = document.getElementById('connect-btn');

  // Initialize Biometrics & Audio Synthesizer
  const biometrics = new InfinityFlowBiometrics();

  // Initialize 3D Spatial Engine
  const engine = new InfinityFlowEngine(container, biometrics);

  // Build HUD Elements dynamically
  setupHUD(engine, biometrics, connectBtn);
});

function setupHUD(engine, biometrics, connectBtn) {
  // Top HUD Bar
  const topHud = document.createElement('div');
  topHud.id = 'top-hud';
  topHud.innerHTML = `
    <div class="hud-pill brand">
      <span class="pulse-indicator"></span>
      <span class="title">DRAGON 9 // INFINITY FLOW</span>
      <span class="version-tag">PWA v2.0</span>
    </div>
    <div class="hud-pill telemetry" id="telemetry-pill">
      <span id="bpm-val">-- BPM</span>
      <span class="divider">|</span>
      <span id="harmonic-val">432 Hz</span>
      <span class="divider">|</span>
      <span id="coherence-val">Coherence: 94%</span>
    </div>
  `;
  document.body.appendChild(topHud);

  // Zone Switcher Dock
  const zoneDock = document.createElement('div');
  zoneDock.id = 'zone-dock';
  zoneDock.innerHTML = `
    <button class="zone-btn active" data-zone="nexus">🌸 Lotus Nexus</button>
    <button class="zone-btn" data-zone="vault">💎 The Vault</button>
    <button class="zone-btn" data-zone="fern">🌿 Fern Entrance</button>
    <button class="zone-btn" data-zone="kombucha">🍵 Kombucha Stream</button>
    <button class="store-btn" id="open-store-btn">✨ Sovereign Tiers ($9-$54)</button>
  `;
  document.body.appendChild(zoneDock);

  // Cross-Link Ecosystem Dock
  const ecosystemDock = document.createElement('div');
  ecosystemDock.id = 'ecosystem-dock';
  ecosystemDock.innerHTML = `
    <div class="dock-title">SOVEREIGN ECOSYSTEM CROSS-LINK</div>
    <div class="dock-links">
      <a href="http://localhost:3000" target="_blank" class="dock-item" title="Dragon 9 Sovereign Studio & Coloring Hub">
        <span class="icon">🐲</span>
        <span class="name">Dragon 9 Suite</span>
      </a>
      <a href="http://localhost:3001" target="_blank" class="dock-item" title="Lotus Horizon 3D Audio Plasma Engine">
        <span class="icon">🌊</span>
        <span class="name">Lotus Horizon</span>
      </a>
      <a href="http://localhost:5173" target="_blank" class="dock-item" title="Sovereign ISP 2 Decentralized Mesh Network Hub">
        <span class="icon">📡</span>
        <span class="name">Sovereign ISP Hub</span>
      </a>
      <a href="http://localhost:5174" target="_blank" class="dock-item" title="FluidmotionTV Campaign Hub & Product Vault">
        <span class="icon">🚀</span>
        <span class="name">FluidmotionTV Hub</span>
      </a>
    </div>
  `;
  document.body.appendChild(ecosystemDock);

  // Living Kombucha Probiotic Easter Egg Bubble
  const kombuchaEgg = document.createElement('div');
  kombuchaEgg.id = 'kombucha-bubble';
  kombuchaEgg.innerHTML = `🍵 <span class="egg-tooltip">The Druid's Secret Lotion</span>`;
  document.body.appendChild(kombuchaEgg);

  let eggClicks = 0;
  kombuchaEgg.addEventListener('click', () => {
    eggClicks++;
    if (eggClicks >= 2) {
      eggClicks = 0;
      openEasterEggModal();
    }
  });

  // Zone Button Actions
  zoneDock.querySelectorAll('.zone-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      zoneDock.querySelectorAll('.zone-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const zone = btn.getAttribute('data-zone');
      engine.setZone(zone);
    });
  });

  // Biometrics Connect Toggle
  connectBtn.addEventListener('click', async () => {
    const isNowConnected = await biometrics.connect();
    if (isNowConnected) {
      connectBtn.innerText = 'Disconnect Biometrics (432Hz Active)';
      connectBtn.classList.add('connected');
    } else {
      connectBtn.innerText = 'Connect Biometrics';
      connectBtn.classList.remove('connected');
    }
  });

  // Storefront Modal Trigger
  document.getElementById('open-store-btn').addEventListener('click', () => {
    openStoreModal();
  });

  // Biometrics updates
  biometrics.subscribe((state) => {
    const bpmEl = document.getElementById('bpm-val');
    const harmEl = document.getElementById('harmonic-val');
    const cohEl = document.getElementById('coherence-val');

    if (state.isConnected) {
      if (bpmEl) bpmEl.innerText = `${state.bpm} BPM (${state.breathPhase.toUpperCase()})`;
      if (harmEl) harmEl.innerText = `${state.activeHarmonic} Hz`;
      if (cohEl) cohEl.innerText = `Coherence: ${state.coherence}%`;
    } else {
      if (bpmEl) bpmEl.innerText = '-- BPM';
      if (harmEl) harmEl.innerText = `${state.activeHarmonic} Hz`;
      if (cohEl) cohEl.innerText = 'Coherence: --';
    }
  });
}

function openStoreModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="modal-card">
      <div class="modal-header">
        <h3>Harmonic Pricing Tier Storefront</h3>
        <button class="close-btn" id="close-store">✕</button>
      </div>
      <p class="modal-subtitle">Direct sovereign acquisition via <strong>fluidmotion.tv@gmail.com</strong>. Cryptographically signed on Dragon 9.</p>
      
      <div class="tier-grid">
        <div class="tier-card">
          <div class="tier-price">$9 USD</div>
          <h4>Sovereign Mesh Node License</h4>
          <p>1-Click ISP node activation, P2P packet relay rights & Harmony Notes staking yield.</p>
          <a href="mailto:fluidmotion.tv@gmail.com?subject=Dragon%209%20Order%3A%20%249%20Sovereign%20Mesh%20Node%20License" class="tier-action">Acquire for $9</a>
        </div>
        <div class="tier-card featured">
          <span class="badge">Most Popular</span>
          <div class="tier-price">$18 USD</div>
          <h4>18-Minute Flow E-Book & Audio</h4>
          <p>Complete 13-month lunar calendar edition, 432Hz Solfeggio soundscapes & printable vector art.</p>
          <a href="mailto:fluidmotion.tv@gmail.com?subject=Dragon%209%20Order%3A%20%2418%20Flow%20E-Book%20and%20Audio" class="tier-action">Acquire for $18</a>
        </div>
        <div class="tier-card">
          <div class="tier-price">$27 USD</div>
          <h4>Creator VIP Commercial Pack</h4>
          <p>Full 3D WebGL exporter, unlimited 4K AI book generator access & parental guidance suite.</p>
          <a href="mailto:fluidmotion.tv@gmail.com?subject=Dragon%209%20Order%3A%20%2427%20VIP%20Commercial%20Pack" class="tier-action">Acquire for $27</a>
        </div>
        <div class="tier-card">
          <div class="tier-price">$54 USD</div>
          <h4>Dragon 9 Master Sovereign Suite</h4>
          <p>Lifetime access across all 21 studio modules, seedance cartoon pipeline & full mesh hub.</p>
          <a href="mailto:fluidmotion.tv@gmail.com?subject=Dragon%209%20Order%3A%20%2454%20Master%20Sovereign%20Suite" class="tier-action">Acquire for $54</a>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('#close-store').addEventListener('click', () => {
    document.body.removeChild(modal);
  });
}

function openEasterEggModal() {
  const modal = document.createElement('div');
  modal.className = 'modal-backdrop';
  modal.innerHTML = `
    <div class="modal-card kombucha-special">
      <div class="modal-header">
        <h3>🍵 The Druids Lotion of Kombucha unlocked!</h3>
        <button class="close-btn" id="close-egg">✕</button>
      </div>
      <div class="kombucha-body">
        <p><strong>Ancient Probiotic Wisdom x 432Hz Bio-Harmonics</strong></p>
        <p>You have unlocked the Living SCOBY Symbiosis module! Fluid Motion began with the ancient natural fermentation of kombucha: pure organic botanicals, energetic wild yeast, and clean structured water attuned to 432Hz sound waves.</p>
        <div class="formula-box">
          <code>Fermentation Frequency: 432.0 Hz • Vagal Tone: Optimal • SCOBY Resonant Matrix: Locked</code>
        </div>
        <p>Every bottle and every packet through the Dragon 9 mesh honors living biological intelligence and sovereign wellness.</p>
      </div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector('#close-egg').addEventListener('click', () => {
    document.body.removeChild(modal);
  });
}
