// Web Audio API Synthesizer & Sound Effects Generator

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioCtxClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// 1. KICK DRUM
export function playKick() {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.frequency.setValueAtTime(130, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);

    gain.gain.setValueAtTime(1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
  } catch (e) {
    // Ignore audio context errors before user gesture
  }
}

// 2. SNARE DRUM
export function playSnare() {
  try {
    const ctx = getAudioContext();
    
    // Noise buffer
    const bufferSize = ctx.sampleRate * 0.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'highpass';
    noiseFilter.frequency.value = 1000;

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.8, ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    // Osc tone
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(180, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    oscGain.gain.setValueAtTime(0.5, ctx.currentTime);
    oscGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    noise.start(ctx.currentTime);
    osc.start(ctx.currentTime);
    noise.stop(ctx.currentTime + 0.2);
    osc.stop(ctx.currentTime + 0.1);
  } catch (e) {}
}

// 3. HI-HAT
export function playHiHat() {
  try {
    const ctx = getAudioContext();
    const bufferSize = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 7000;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.4, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(ctx.currentTime);
    noise.stop(ctx.currentTime + 0.08);
  } catch (e) {}
}

// 4. DEEP BASSLINE
export function playBassNote(freq: number = 65, duration: number = 0.4) {
  try {
    const ctx = getAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(350, ctx.currentTime);

    gain.gain.setValueAtTime(0.7, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (e) {}
}

// 5. SURF WAVE FX
export function playSurfWaveFX() {
  try {
    const ctx = getAudioContext();
    const bufferSize = ctx.sampleRate * 1.5;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(300, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(2500, ctx.currentTime + 0.7);
    filter.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 1.5);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.01, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.4, ctx.currentTime + 0.7);
    gain.gain.linearRampToValueAtTime(0.001, ctx.currentTime + 1.5);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(ctx.currentTime);
    noise.stop(ctx.currentTime + 1.5);
  } catch (e) {}
}

// 6. DUB CHORD STAB
export function playDubChord() {
  try {
    const ctx = getAudioContext();
    const freqs = [174.61, 220.0, 261.63]; // F minor triad
    freqs.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, ctx.currentTime);

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.25);
    });
  } catch (e) {}
}

import type { SoundscapeMix, SoundscapePresetId } from '../types';

export interface SoundscapePresetMeta {
  id: SoundscapePresetId;
  name: string;
  location: string;
  vibe: string;
  tempoLabel: string;
  accentColor: string;
  chords: number[][];
  surfRateHz: number;
  surfBaseFreq: number;
  chordIntervalMs: number;
}

export const SOUNDSCAPE_PRESETS: SoundscapePresetMeta[] = [
  {
    id: 'sunset-bar-swell',
    name: 'Port Waikato Bar Swell',
    location: '37.3881° S · Outer Bar',
    vibe: 'Warm low-fi Rhodes wash over slow rolling Tasman swell',
    tempoLabel: '64 BPM Drift',
    accentColor: '#F27D26',
    chords: [
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [146.83, 174.61, 220.0, 261.63], // Dm7
      [196.0, 246.94, 293.66, 349.23], // G6/G7sus
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
    ],
    surfRateHz: 0.11,
    surfBaseFreq: 420,
    chordIntervalMs: 3750,
  },
  {
    id: 'black-sand-dusk',
    name: 'Black Sand Dusk Dub',
    location: '37.3904° S · Sunset Beach',
    vibe: 'Deep ironsand shorebreak with hazy tape-echo chords',
    tempoLabel: '58 BPM Haze',
    accentColor: '#00E5FF',
    chords: [
      [130.81, 155.56, 196.0, 233.08], // Cm7
      [116.54, 146.83, 174.61, 207.65], // Bbmaj7-ish
      [103.83, 130.81, 155.56, 196.0], // Abmaj7
      [98.0, 116.54, 146.83, 174.61], // Gm7
    ],
    surfRateHz: 0.085,
    surfBaseFreq: 340,
    chordIntervalMs: 4100,
  },
  {
    id: 'waikato-river-mouth',
    name: 'River Mouth Tide Drift',
    location: '37.3768° S · Waikato Heads',
    vibe: 'Estuary current lapping against gentle afternoon breeze',
    tempoLabel: '70 BPM Flow',
    accentColor: '#00FF88',
    chords: [
      [164.81, 196.0, 246.94, 293.66], // Em7
      [146.83, 185.0, 220.0, 261.63], // D6/9
      [130.81, 164.81, 196.0, 246.94], // Cmaj7
      [123.47, 146.83, 185.0, 220.0], // Bm7
    ],
    surfRateHz: 0.14,
    surfBaseFreq: 520,
    chordIntervalMs: 3400,
  },
  {
    id: 'apex-night-drift',
    name: 'Midnight Apex Lagoon',
    location: '37.3881° S · Pee Dub Channel',
    vibe: 'Nocturnal cosmic tide tuned for late-night studio sessions',
    tempoLabel: '52 BPM Still',
    accentColor: '#FFD700',
    chords: [
      [110.0, 164.81, 196.0, 246.94], // Am9
      [98.0, 146.83, 174.61, 220.0], // Gm9
      [87.31, 130.81, 164.81, 196.0], // Fmaj9
      [82.41, 123.47, 146.83, 196.0], // Em7
    ],
    surfRateHz: 0.065,
    surfBaseFreq: 280,
    chordIntervalMs: 4600,
  },
];

// 7. RADIO SYNTH GROOVE LOOP GENERATOR
export class RadioSynthStream {
  private ctx: AudioContext | null = null;
  private isPlaying: boolean = false;
  private timer: number | null = null;
  private step: number = 0;

  public start(onStep?: (step: number) => void) {
    this.isPlaying = true;
    this.step = 0;
    const loop = () => {
      if (!this.isPlaying) return;
      if (this.step % 4 === 0) playKick();
      if (this.step % 4 === 2) playSnare();
      if (this.step % 2 === 1) playHiHat();
      if (this.step === 0 || this.step === 8) playDubChord();
      if (this.step === 12) playSurfWaveFX();
      if (this.step % 4 === 3) playBassNote(this.step % 8 === 3 ? 65 : 73);

      if (onStep) onStep(this.step);
      this.step = (this.step + 1) % 16;
      this.timer = window.setTimeout(loop, 175); // ~85 BPM
    };
    loop();
  }

  public stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

// 8. PORT WAIKATO LOW-FI COASTAL SOUNDSCAPE ENGINE
export class CoastalSoundscapeEngine {
  private isPlaying = false;
  private presetId: SoundscapePresetId = 'sunset-bar-swell';
  private volume = 0.65;
  private mix: SoundscapeMix = { surf: 0.75, pad: 0.6, vinyl: 0.35 };

  private masterGain: GainNode | null = null;
  private surfGain: GainNode | null = null;
  private padGain: GainNode | null = null;
  private vinylGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;

  private activeSources: AudioScheduledSourceNode[] = [];
  private chordTimer: number | null = null;
  private chordIndex = 0;

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public start(
    presetId?: SoundscapePresetId,
    volume?: number,
    mix?: SoundscapeMix
  ) {
    if (presetId) this.presetId = presetId;
    if (typeof volume === 'number') this.volume = volume;
    if (mix) this.mix = mix;

    this.stop();

    const ctx = getAudioContext();
    const preset =
      SOUNDSCAPE_PRESETS.find((p) => p.id === this.presetId) ||
      SOUNDSCAPE_PRESETS[0];

    this.masterGain = ctx.createGain();
    this.masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.masterGain.gain.exponentialRampToValueAtTime(
      Math.max(0.001, this.volume * 0.7),
      ctx.currentTime + 0.8
    );

    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 128;

    this.masterGain.connect(this.analyser);
    this.analyser.connect(ctx.destination);

    // 1. Ocean Surf Swell Layer (Pink-ish noise modulated by slow LFO wave crest)
    this.surfGain = ctx.createGain();
    this.surfGain.gain.value = this.mix.surf * 0.45;
    this.surfGain.connect(this.masterGain);

    const surfBufferSize = ctx.sampleRate * 4;
    const surfBuffer = ctx.createBuffer(1, surfBufferSize, ctx.sampleRate);
    const surfData = surfBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < surfBufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      surfData[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
      b6 = white * 0.115926;
    }

    const surfSource = ctx.createBufferSource();
    surfSource.buffer = surfBuffer;
    surfSource.loop = true;

    const surfFilter = ctx.createBiquadFilter();
    surfFilter.type = 'lowpass';
    surfFilter.frequency.value = preset.surfBaseFreq;
    surfFilter.Q.value = 0.8;

    const surfLfo = ctx.createOscillator();
    surfLfo.type = 'sine';
    surfLfo.frequency.value = preset.surfRateHz;

    const surfLfoGain = ctx.createGain();
    surfLfoGain.gain.value = preset.surfBaseFreq * 0.65;

    surfLfo.connect(surfLfoGain);
    surfLfoGain.connect(surfFilter.frequency);

    surfSource.connect(surfFilter);
    surfFilter.connect(this.surfGain);

    surfSource.start();
    surfLfo.start();
    this.activeSources.push(surfSource, surfLfo);

    // 2. Lo-Fi Tape & Vinyl Warmth Layer (subtle warm crackle + tape air)
    this.vinylGain = ctx.createGain();
    this.vinylGain.gain.value = this.mix.vinyl * 0.22;
    this.vinylGain.connect(this.masterGain);

    const vinylBufferSize = ctx.sampleRate * 3;
    const vinylBuffer = ctx.createBuffer(1, vinylBufferSize, ctx.sampleRate);
    const vinylData = vinylBuffer.getChannelData(0);
    for (let i = 0; i < vinylBufferSize; i++) {
      const rand = Math.random();
      // Occasional soft vinyl dust pops + quiet tape floor
      const pop = rand > 0.9985 ? (Math.random() * 2 - 1) * 0.65 : 0;
      vinylData[i] = (Math.random() * 2 - 1) * 0.025 + pop;
    }

    const vinylSource = ctx.createBufferSource();
    vinylSource.buffer = vinylBuffer;
    vinylSource.loop = true;

    const vinylFilter = ctx.createBiquadFilter();
    vinylFilter.type = 'bandpass';
    vinylFilter.frequency.value = 1800;
    vinylFilter.Q.value = 0.7;

    vinylSource.connect(vinylFilter);
    vinylFilter.connect(this.vinylGain);
    vinylSource.start();
    this.activeSources.push(vinylSource);

    // 3. Warm Lo-Fi Pad Chords Layer
    this.padGain = ctx.createGain();
    this.padGain.gain.value = this.mix.pad * 0.35;

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 950;

    this.padGain.connect(padFilter);
    padFilter.connect(this.masterGain);

    this.isPlaying = true;
    this.chordIndex = 0;

    const triggerChord = () => {
      if (!this.isPlaying || !this.padGain) return;
      const now = ctx.currentTime;
      const chord = preset.chords[this.chordIndex % preset.chords.length];
      const dur = preset.chordIntervalMs / 1000;

      chord.forEach((freq, idx) => {
        if (!this.padGain) return;
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();

        // Warm lo-fi blend of triangle and sine with slight analog detune
        osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.detune.setValueAtTime((Math.random() - 0.5) * 14, now);

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.linearRampToValueAtTime(0.14 / chord.length, now + 0.9);
        noteGain.gain.setValueAtTime(0.14 / chord.length, now + dur * 0.6);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.5);

        osc.connect(noteGain);
        noteGain.connect(this.padGain);

        osc.start(now);
        osc.stop(now + dur + 0.6);
      });

      this.chordIndex = (this.chordIndex + 1) % preset.chords.length;
    };

    triggerChord();
    this.chordTimer = window.setInterval(triggerChord, preset.chordIntervalMs);
  }

  public setVolume(volume: number) {
    this.volume = volume;
    if (this.masterGain && audioCtx) {
      this.masterGain.gain.setTargetAtTime(
        Math.max(0.001, volume * 0.7),
        audioCtx.currentTime,
        0.08
      );
    }
  }

  public setMix(mix: SoundscapeMix) {
    this.mix = mix;
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    if (this.surfGain) {
      this.surfGain.gain.setTargetAtTime(mix.surf * 0.45, now, 0.08);
    }
    if (this.padGain) {
      this.padGain.gain.setTargetAtTime(mix.pad * 0.35, now, 0.08);
    }
    if (this.vinylGain) {
      this.vinylGain.gain.setTargetAtTime(mix.vinyl * 0.22, now, 0.08);
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.chordTimer !== null) {
      clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    this.activeSources.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already stopped sources
      }
    });
    this.activeSources = [];
    if (this.masterGain) {
      try {
        this.masterGain.disconnect();
      } catch {}
      this.masterGain = null;
    }
    this.surfGain = null;
    this.padGain = null;
    this.vinylGain = null;
    this.analyser = null;
  }
}
