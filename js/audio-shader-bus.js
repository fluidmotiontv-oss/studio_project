export class LocalAudioShaderBus {
  constructor(fftSize = 256) {
    this.fftSize = fftSize;
    this.ctx = null;
    this.analyser = null;
    this.data = new Uint8Array(fftSize / 2);
    this.connected = new WeakSet();
    this.uniforms = {
      uTime: { value: 0 },
      uBass: { value: 0 },
      uMid: { value: 0 },
      uHigh: { value: 0 },
      uEnergy: { value: 0 },
      uActive: { value: 0 }
    };
  }
  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = this.fftSize;
      this.analyser.smoothingTimeConstant = 0.82;
      this.data = new Uint8Array(this.analyser.frequencyBinCount);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }
  attachAudioElement(audioEl) {
    if (!audioEl || this.connected.has(audioEl)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.analyser) return;
    try {
      const src = ctx.createMediaElementSource(audioEl);
      src.connect(this.analyser);
      this.connected.add(audioEl);
    } catch (_) {}
  }
  attachByIds(ids = ["rawPowerAudio", "dawnAudio"]) {
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) {
        this.attachAudioElement(el);
        el.addEventListener("play", () => this.attachAudioElement(el), { passive: true });
      }
    }
  }
  avgRange(startRatio, endRatio) {
    const len = this.data.length;
    const s = Math.max(0, Math.floor(len * startRatio));
    const e = Math.min(len, Math.max(s + 1, Math.floor(len * endRatio)));
    let sum = 0;
    for (let i = s; i < e; i++) sum += this.data[i];
    return sum / ((e - s) * 255);
  }
  update(elapsedSeconds, dtSeconds = 0.016) {
    this.uniforms.uTime.value = elapsedSeconds;
    const playing =
      this.ctx &&
      this.ctx.state === "running" &&
      this.analyser &&
      Array.from(document.querySelectorAll("audio")).some((a) => !a.paused && !a.ended);
    if (playing) {
      this.analyser.getByteFrequencyData(this.data);
      const bass = this.avgRange(0.0, 0.14);
      const mid = this.avgRange(0.14, 0.5);
      const high = this.avgRange(0.5, 0.95);
      const energy = bass * 0.5 + mid * 0.3 + high * 0.2;
      this.uniforms.uBass.value += (bass - this.uniforms.uBass.value) * 0.35;
      this.uniforms.uMid.value += (mid - this.uniforms.uMid.value) * 0.35;
      this.uniforms.uHigh.value += (high - this.uniforms.uHigh.value) * 0.35;
      this.uniforms.uEnergy.value += (energy - this.uniforms.uEnergy.value) * 0.35;
      this.uniforms.uActive.value += (1.0 - this.uniforms.uActive.value) * 0.15;
    } else {
      const decay = Math.exp(-dtSeconds * 4.0);
      this.uniforms.uBass.value *= decay;
      this.uniforms.uMid.value *= decay;
      this.uniforms.uHigh.value *= decay;
      this.uniforms.uEnergy.value *= decay;
      this.uniforms.uActive.value *= decay;
    }
    return this.uniforms;
  }
}
