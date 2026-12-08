/**
 * InfinityFlowBiometrics - 432Hz Harmonic Synthesizer & Sovereign Biometric Engine
 * Part of the Fluid Motion and Dragon 9 Decentralized Ecosystem
 */

export class InfinityFlowBiometrics {
  constructor() {
    this.audioCtx = null;
    this.oscillator = null;
    this.subOscillator = null;
    this.harmonicOscillator = null;
    this.gainNode = null;
    this.analyser = null;
    this.freqData = null;

    this.isConnected = false;
    this.isMuted = true;
    this.bpm = 72;
    this.coherence = 94.6;
    this.activeHarmonic = 432; // Hz

    this.breathPhase = 'inhale'; // 'inhale' (4s) | 'hold' (7s) | 'exhale' (8s)
    this.breathSeconds = 0;
    this.breathTimer = null;

    this.listeners = new Set();
  }

  // Initialize Web Audio graph
  initAudio() {
    if (this.audioCtx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    this.audioCtx = new AudioContextClass();
    this.analyser = this.audioCtx.createAnalyser();
    this.analyser.fftSize = 256;
    this.analyser.smoothingTimeConstant = 0.85;
    this.freqData = new Uint8Array(this.analyser.frequencyBinCount);

    this.gainNode = this.audioCtx.createGain();
    this.gainNode.gain.setValueAtTime(0, this.audioCtx.currentTime);

    // Master 432Hz Pythagorean Harmonic Oscillator
    this.oscillator = this.audioCtx.createOscillator();
    this.oscillator.type = 'sine';
    this.oscillator.frequency.setValueAtTime(432, this.audioCtx.currentTime);

    // Sub-harmonic resonant 108Hz grounding bass
    this.subOscillator = this.audioCtx.createOscillator();
    this.subOscillator.type = 'sine';
    this.subOscillator.frequency.setValueAtTime(108, this.audioCtx.currentTime);

    // 528Hz Solfeggio Golden Ratio Transformation Overtone
    this.harmonicOscillator = this.audioCtx.createOscillator();
    this.harmonicOscillator.type = 'triangle';
    this.harmonicOscillator.frequency.setValueAtTime(528, this.audioCtx.currentTime);

    // Gain stages
    const subGain = this.audioCtx.createGain();
    subGain.gain.setValueAtTime(0.4, this.audioCtx.currentTime);

    const harmGain = this.audioCtx.createGain();
    harmGain.gain.setValueAtTime(0.18, this.audioCtx.currentTime);

    this.oscillator.connect(this.gainNode);
    this.subOscillator.connect(subGain);
    subGain.connect(this.gainNode);
    this.harmonicOscillator.connect(harmGain);
    harmGain.connect(this.gainNode);

    this.gainNode.connect(this.analyser);
    this.analyser.connect(this.audioCtx.destination);

    this.oscillator.start();
    this.subOscillator.start();
    this.harmonicOscillator.start();
  }

  // Connect biometrics & start 18-minute breathing flow
  async connect() {
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }
    this.initAudio();

    this.isConnected = !this.isConnected;
    if (this.isConnected) {
      this.unmute();
      this.startBreathingCadence();
      this.startBiometricSimulation();
    } else {
      this.mute();
      this.stopBreathingCadence();
    }

    this.notify();
    return this.isConnected;
  }

  unmute() {
    if (!this.gainNode || !this.audioCtx) return;
    this.isMuted = false;
    const now = this.audioCtx.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
    this.gainNode.gain.linearRampToValueAtTime(0.2, now + 1.2);
  }

  mute() {
    if (!this.gainNode || !this.audioCtx) return;
    this.isMuted = true;
    const now = this.audioCtx.currentTime;
    this.gainNode.gain.cancelScheduledValues(now);
    this.gainNode.gain.setValueAtTime(this.gainNode.gain.value, now);
    this.gainNode.gain.linearRampToValueAtTime(0.0001, now + 0.6);
  }

  // Set harmonic tuning (432Hz standard, 528Hz DNA repair, 639Hz connection, 741Hz intuition)
  setHarmonic(freq) {
    this.activeHarmonic = freq;
    if (this.oscillator && this.audioCtx) {
      const now = this.audioCtx.currentTime;
      this.oscillator.frequency.exponentialRampToValueAtTime(freq, now + 0.8);
      if (this.subOscillator) {
        this.subOscillator.frequency.exponentialRampToValueAtTime(freq / 4, now + 0.8);
      }
    }
    this.notify();
  }

  startBreathingCadence() {
    this.stopBreathingCadence();
    let tick = 0;
    // 4s inhale, 7s hold, 8s exhale (19s cycle = ~3.15 breaths/min for deep vagal tone)
    this.breathTimer = setInterval(() => {
      tick = (tick + 1) % 19;
      this.breathSeconds = tick;
      if (tick < 4) {
        this.breathPhase = 'inhale';
      } else if (tick < 11) {
        this.breathPhase = 'hold';
      } else {
        this.breathPhase = 'exhale';
      }
      this.notify();
    }, 1000);
  }

  stopBreathingCadence() {
    if (this.breathTimer) {
      clearInterval(this.breathTimer);
      this.breathTimer = null;
    }
  }

  startBiometricSimulation() {
    setInterval(() => {
      if (!this.isConnected) return;
      // Natural HRV fluctuation
      const delta = (Math.random() - 0.5) * 1.5;
      this.bpm = Math.min(84, Math.max(62, parseFloat((this.bpm + delta).toFixed(1))));
      this.coherence = Math.min(99.4, Math.max(88.0, parseFloat((this.coherence + (Math.random() - 0.48) * 0.8).toFixed(1))));
      this.notify();
    }, 2000);
  }

  getFrequencyData() {
    if (this.analyser && this.freqData) {
      this.analyser.getByteFrequencyData(this.freqData);
      return this.freqData;
    }
    return null;
  }

  getAverageFrequency() {
    const data = this.getFrequencyData();
    if (!data) return 0;
    let sum = 0;
    for (let i = 0; i < data.length; i++) sum += data[i];
    return sum / data.length;
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  notify() {
    const state = {
      isConnected: this.isConnected,
      isMuted: this.isMuted,
      bpm: this.bpm,
      coherence: this.coherence,
      activeHarmonic: this.activeHarmonic,
      breathPhase: this.breathPhase,
      breathSeconds: this.breathSeconds,
    };
    this.listeners.forEach((fn) => fn(state));
  }
}
