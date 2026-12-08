import { MasterTuningHz, PetalNote, DrumStep, BassStep, VocalTake, ProductionSuitePreset, TwoPinPolarity, AutoTuneConfig, AutoTuneScale } from '../types';

// 35 Petals for Lotus Flower Piano (5 Octaves x 7 Pentatonic/Harmonic Scale Steps)
// Scale: Pentatonic Major across Octaves 2, 3, 4, 5, 6 (C, D, E, G, A) + 2 high resolving petals
const PENTATONIC_INTERVALS = [0, 2, 4, 7, 9]; // Semitones from root C
const NOTE_NAMES = ['C', 'D', 'E', 'G', 'A'];
const PETAL_COLORS = [
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#3b82f6', // Blue
  '#f43f5e', // Rose
];

export function generate35LotusPetals(masterTuning: MasterTuningHz = 432): PetalNote[] {
  const petals: PetalNote[] = [];
  const tuningRatio = masterTuning / 440; // 432 / 440 = 0.981818

  // 35 petals: 7 petals per ring/cycle across 5 tiers
  for (let i = 0; i < 35; i++) {
    const octave = Math.floor(i / 5) + 2; // Octaves 2 to 7
    const noteInOctave = i % 5;
    const semitonesFromA4 = (octave - 4) * 12 + PENTATONIC_INTERVALS[noteInOctave] - 9; // C4 is 9 semitones below A4

    const freq440 = 440 * Math.pow(2, semitonesFromA4 / 12);
    const freq432 = 432 * Math.pow(2, semitonesFromA4 / 12);
    const freq528 = (528 / 523.25) * freq440; // Tuned around 528Hz Solfeggio C5

    const ring = i < 7 ? 1 : i < 21 ? 2 : 3;

    // Keybindings for the first 15 petals
    const keyBinds = ['1', '2', '3', '4', '5', 'q', 'w', 'e', 'r', 't', 'a', 's', 'd', 'f', 'g'];

    petals.push({
      id: i + 1,
      name: `${NOTE_NAMES[noteInOctave]}${octave}`,
      octave,
      baseFreq440: parseFloat(freq440.toFixed(2)),
      freq432: parseFloat(freq432.toFixed(2)),
      freq528: parseFloat(freq528.toFixed(2)),
      petalNumber: i + 1,
      color: PETAL_COLORS[i % PETAL_COLORS.length],
      ring,
      keyBind: keyBinds[i] || undefined,
    });
  }

  return petals;
}

// 4-String Ukulele Standard Tuning (G4, C4, E4, A4)
export interface UkuleleString {
  stringIndex: number;
  name: string;
  octave: number;
  freq432: number;
  freq440: number;
  freq528: number;
}

export const UKULELE_STRINGS: UkuleleString[] = [
  { stringIndex: 4, name: 'G4', octave: 4, freq432: 384.87, freq440: 392.00, freq528: 395.56 },
  { stringIndex: 3, name: 'C4', octave: 4, freq432: 256.87, freq440: 261.63, freq528: 264.00 },
  { stringIndex: 2, name: 'E4', octave: 4, freq432: 323.63, freq440: 329.63, freq528: 332.62 },
  { stringIndex: 1, name: 'A4', octave: 4, freq432: 432.00, freq440: 440.00, freq528: 444.00 },
];

export class MasterAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private masterLimiter: DynamicsCompressorNode | null = null;
  public masterAnalyser: AnalyserNode | null = null;

  // Individual Track Gains
  private lotusGain: GainNode | null = null;
  private bassGain: GainNode | null = null;
  private drumGain: GainNode | null = null;
  private ukeGain: GainNode | null = null;
  private vocalGain: GainNode | null = null;

  // Vocal live input & recording
  private micStream: MediaStream | null = null;
  private micSource: MediaStreamAudioSourceNode | null = null;
  private micFilter: BiquadFilterNode | null = null;
  private autoTuneResonator: BiquadFilterNode | null = null;
  private autoTuneGain: GainNode | null = null;
  public micAnalyser: AnalyserNode | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private recordedChunks: Blob[] = [];

  // Real-Time Auto-Tune Filter Configuration
  public autoTuneConfig: AutoTuneConfig = {
    enabled: true,
    scale: 'solfeggio',
    speedMs: 25,
    depth: 85,
    wetDry: 80,
  };


  // Tuning & Transport
  public currentTuning: MasterTuningHz = 432;
  public bpm: number = 88;
  public isPlaying: boolean = false;
  private currentStep: number = 0;
  private sequencerTimer: number | null = null;

  // Step listeners
  private onStepListeners: ((step: number) => void)[] = [];

  // Sequencer patterns
  public drumPattern: DrumStep[] = Array.from({ length: 16 }, (_, i) => ({
    kick: i === 0 || i === 8 || i === 14,
    snare: i === 4 || i === 12,
    hihatClosed: i % 2 === 0,
    hihatOpen: i === 10,
    perc: i === 6 || i === 15,
  }));

  public bassPattern: BassStep[] = Array.from({ length: 16 }, (_, i) => ({
    active: i === 0 || i === 6 || i === 8 || i === 14,
    noteIndex: i === 0 ? 0 : i === 6 ? 2 : i === 8 ? 0 : 3, // Root / 5th / Octave
    glide: i === 14,
    accent: i === 0,
  }));

  public lotusPattern: number[] = Array.from({ length: 16 }, (_, i) => {
    // Sparse melodic arpeggio for Lotus
    if (i === 0) return 10;
    if (i === 4) return 12;
    if (i === 8) return 14;
    if (i === 12) return 17;
    return -1; // -1 means rest
  });

  // Instrument Settings for Presets
  public bassSubHz: number = 42;
  public bassDriveLevel: number = 65;
  public bassGlideTimeMs: number = 120;
  public drumActiveStyle: string = 'reggae_dub';
  public drumSwingAmount: number = 20;
  public lotusArpeggiatorOn: boolean = false;
  public lotusArpeggioSpeedMs: number = 180;

  // Preset Loaded Event Listeners
  private onPresetLoadedListeners: ((preset: ProductionSuitePreset) => void)[] = [];

  // Master Audio Destination for video recording
  public streamDestination: MediaStreamAudioDestinationNode | null = null;

  constructor() {
    // Lazy initialize on first interaction
  }

  public onPresetLoaded(listener: (preset: ProductionSuitePreset) => void): () => void {
    this.onPresetLoadedListeners.push(listener);
    return () => {
      this.onPresetLoadedListeners = this.onPresetLoadedListeners.filter((l) => l !== listener);
    };
  }

  public loadPreset(preset: ProductionSuitePreset) {
    if (preset.lotus?.pattern) {
      this.lotusPattern = [...preset.lotus.pattern];
    }
    if (preset.lotus?.arpeggiatorOn !== undefined) {
      this.lotusArpeggiatorOn = preset.lotus.arpeggiatorOn;
    }
    if (preset.lotus?.arpeggioSpeedMs !== undefined) {
      this.lotusArpeggioSpeedMs = preset.lotus.arpeggioSpeedMs;
    }

    if (preset.bassDragon?.pattern) {
      this.bassPattern = preset.bassDragon.pattern.map((s) => ({ ...s }));
    }
    if (preset.bassDragon?.subHz !== undefined) {
      this.bassSubHz = preset.bassDragon.subHz;
    }
    if (preset.bassDragon?.driveLevel !== undefined) {
      this.bassDriveLevel = preset.bassDragon.driveLevel;
    }
    if (preset.bassDragon?.glideTimeMs !== undefined) {
      this.bassGlideTimeMs = preset.bassDragon.glideTimeMs;
    }

    if (preset.drumMonkey?.pattern) {
      this.drumPattern = preset.drumMonkey.pattern.map((s) => ({ ...s }));
    }
    if (preset.drumMonkey?.activeStyle !== undefined) {
      this.drumActiveStyle = preset.drumMonkey.activeStyle;
    }
    if (preset.drumMonkey?.swingAmount !== undefined) {
      this.drumSwingAmount = preset.drumMonkey.swingAmount;
    }

    if (preset.bpm) {
      this.setBpm(preset.bpm);
    }
    if (preset.tuningHz) {
      this.setMasterTuning(preset.tuningHz);
    }

    for (const listener of this.onPresetLoadedListeners) {
      listener(preset);
    }
  }

  public getCurrentPreset(name: string, description?: string, polarity?: TwoPinPolarity): ProductionSuitePreset {
    return {
      id: `preset_${Date.now()}`,
      name,
      description: description || 'Custom Dragon 9 sovereign configuration',
      createdAt: new Date().toISOString(),
      tuningHz: this.currentTuning,
      bpm: this.bpm,
      lotus: {
        pattern: [...this.lotusPattern],
        arpeggiatorOn: this.lotusArpeggiatorOn,
        arpeggioSpeedMs: this.lotusArpeggioSpeedMs,
      },
      bassDragon: {
        pattern: this.bassPattern.map((s) => ({ ...s })),
        subHz: this.bassSubHz,
        driveLevel: this.bassDriveLevel,
        glideTimeMs: this.bassGlideTimeMs,
      },
      drumMonkey: {
        pattern: this.drumPattern.map((s) => ({ ...s })),
        activeStyle: this.drumActiveStyle,
        swingAmount: this.drumSwingAmount,
      },
      polarity,
    };
  }


  public getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      // Master Limiter / Compressor to avoid digital clipping
      this.masterLimiter = this.ctx.createDynamicsCompressor();
      this.masterLimiter.threshold.setValueAtTime(-1.5, this.ctx.currentTime);
      this.masterLimiter.knee.setValueAtTime(4, this.ctx.currentTime);
      this.masterLimiter.ratio.setValueAtTime(12, this.ctx.currentTime);
      this.masterLimiter.attack.setValueAtTime(0.002, this.ctx.currentTime);
      this.masterLimiter.release.setValueAtTime(0.1, this.ctx.currentTime);

      // Master Analyser for 3D Shader reactivity
      this.masterAnalyser = this.ctx.createAnalyser();
      this.masterAnalyser.fftSize = 256;
      this.masterAnalyser.smoothingTimeConstant = 0.8;

      // Master Gain
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      // Stream destination for master video recording
      this.streamDestination = this.ctx.createMediaStreamDestination();

      // Track Gains
      this.lotusGain = this.ctx.createGain();
      this.lotusGain.gain.setValueAtTime(0.8, this.ctx.currentTime);

      this.bassGain = this.ctx.createGain();
      this.bassGain.gain.setValueAtTime(0.85, this.ctx.currentTime);

      this.drumGain = this.ctx.createGain();
      this.drumGain.gain.setValueAtTime(0.8, this.ctx.currentTime);

      this.ukeGain = this.ctx.createGain();
      this.ukeGain.gain.setValueAtTime(0.75, this.ctx.currentTime);

      this.vocalGain = this.ctx.createGain();
      this.vocalGain.gain.setValueAtTime(0.9, this.ctx.currentTime);

      // Connect sub-tracks to master limiter
      this.lotusGain.connect(this.masterLimiter);
      this.bassGain.connect(this.masterLimiter);
      this.drumGain.connect(this.masterLimiter);
      this.ukeGain.connect(this.masterLimiter);
      this.vocalGain.connect(this.masterLimiter);

      // Master Limiter -> Master Analyser -> Master Gain -> Audio Destination & Recording stream
      this.masterLimiter.connect(this.masterAnalyser);
      this.masterAnalyser.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.masterGain.connect(this.streamDestination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  public setMasterTuning(tuning: MasterTuningHz) {
    this.currentTuning = tuning;
  }

  // -------------------------------------------------------------
  // 1. LOTUS FLOWER PIANO SYNTHESIS (35 Pentatonic Petals)
  // -------------------------------------------------------------
  public playLotusPetal(petal: PetalNote, velocity: number = 0.8) {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const freq =
      this.currentTuning === 432
        ? petal.freq432
        : this.currentTuning === 528
        ? petal.freq528
        : petal.baseFreq440;

    // Primary Pure Sine / Bell Oscillator
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator(); // Shimmer harmonic overtone (octave + 5th)
    const voiceGain = ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now); // Octave overtone

    // Organic Bloom Envelope: fast strike, warm shimmer, exponential decay
    voiceGain.gain.setValueAtTime(0.001, now);
    voiceGain.gain.linearRampToValueAtTime(0.28 * velocity, now + 0.02);
    voiceGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

    // Filter to warm the chime
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 4, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 1.2);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(voiceGain);
    voiceGain.connect(this.lotusGain!);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 2.3);
    osc2.stop(now + 2.3);
  }

  // -------------------------------------------------------------
  // 2. BASS DRAGON SUB-808 SYNTHESIS
  // -------------------------------------------------------------
  public playSub808(noteFreq: number = 42, glide: boolean = false, accent: boolean = false) {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const tuningRatio = this.currentTuning / 440;
    const tunedFreq = noteFreq * tuningRatio;

    // 808 Pitch Drop Sweep
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';

    // Pitch drop: punch from 130Hz rapidly down to deep sub-bass note
    const startPitch = glide ? tunedFreq * 1.8 : 135;
    osc.frequency.setValueAtTime(startPitch, now);
    osc.frequency.exponentialRampToValueAtTime(tunedFreq, now + 0.055);

    // Drive filter
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(accent ? 350 : 220, now);
    filter.Q.setValueAtTime(1.5, now);

    // Volume envelope
    const maxGain = accent ? 0.42 : 0.32;
    gain.gain.setValueAtTime(0.01, now);
    gain.gain.linearRampToValueAtTime(maxGain, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (glide ? 1.4 : 0.9));

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.bassGain!);

    osc.start(now);
    osc.stop(now + 1.5);
  }

  // -------------------------------------------------------------
  // 3. DRUM MONKEY ORHAN PROCEDURAL GROOVE SYNTHESIS
  // -------------------------------------------------------------
  public playKick() {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Deep punch sweep 150Hz -> 38Hz
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.06);

    gain.gain.setValueAtTime(0.5, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.drumGain!);

    osc.start(now);
    osc.stop(now + 0.36);
  }

  public playSnare() {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    // 1. Tonal body
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185, now);
    osc.frequency.exponentialRampToValueAtTime(80, now + 0.08);

    oscGain.gain.setValueAtTime(0.28, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(oscGain);
    oscGain.connect(this.drumGain!);
    osc.start(now);
    osc.stop(now + 0.15);

    // 2. White noise snap
    const bufferSize = ctx.sampleRate * 0.18;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(900, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.32, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(this.drumGain!);

    noise.start(now);
    noise.stop(now + 0.19);
  }

  public playHihat(open: boolean = false) {
    const ctx = this.getContext();
    const now = ctx.currentTime;
    const duration = open ? 0.32 : 0.065;

    const bufferSize = ctx.sampleRate * duration;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(6500, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.drumGain!);

    noise.start(now);
    noise.stop(now + duration + 0.01);
  }

  public playPerc() {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(432 * 1.5, now); // 648Hz Solfeggio fifth
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.04);

    gain.gain.setValueAtTime(0.25, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(this.drumGain!);

    osc.start(now);
    osc.stop(now + 0.09);
  }

  // -------------------------------------------------------------
  // 4. SOLFEGGIO UKULELE TUNER & PLUCKER
  // -------------------------------------------------------------
  public pluckUkuleleString(stringObj: UkuleleString) {
    const ctx = this.getContext();
    const now = ctx.currentTime;

    const freq =
      this.currentTuning === 432
        ? stringObj.freq432
        : this.currentTuning === 528
        ? stringObj.freq528
        : stringObj.freq440;

    // Organic Nylon Pluck: fundamental + bright body transient
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 5, now);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.6);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.35, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.ukeGain!);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 1.85);
    osc2.stop(now + 1.85);
  }

  // -------------------------------------------------------------
  // 5. SOVEREIGN VOCAL RECORDER & MICROPHONE INGEST
  // -------------------------------------------------------------
  public async startMicrophoneCapture(): Promise<MediaStream> {
    const ctx = this.getContext();

    if (this.micStream) {
      return this.micStream;
    }

    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
      },
    });

    this.micStream = stream;
    this.micSource = ctx.createMediaStreamSource(stream);

    // 432Hz Resonator Peak Filter
    this.micFilter = ctx.createBiquadFilter();
    this.micFilter.type = 'peaking';
    this.micFilter.frequency.setValueAtTime(432, ctx.currentTime);
    this.micFilter.Q.setValueAtTime(3.5, ctx.currentTime);
    this.micFilter.gain.setValueAtTime(4.5, ctx.currentTime); // +4.5dB boost at 432Hz

    // Real-Time Auto-Tune Resonator Filter (locks onto target scale frequency)
    this.autoTuneResonator = ctx.createBiquadFilter();
    this.autoTuneResonator.type = 'bandpass';
    this.autoTuneResonator.frequency.setValueAtTime(432, ctx.currentTime);
    this.autoTuneResonator.Q.setValueAtTime(4.5, ctx.currentTime);

    this.autoTuneGain = ctx.createGain();
    this.autoTuneGain.gain.setValueAtTime(0.85, ctx.currentTime);

    this.micAnalyser = ctx.createAnalyser();
    this.micAnalyser.fftSize = 2048; // High resolution for pitch autocorrelation

    this.micSource.connect(this.micFilter);
    this.micFilter.connect(this.autoTuneResonator);
    this.autoTuneResonator.connect(this.autoTuneGain);
    this.autoTuneGain.connect(this.micAnalyser);
    this.micFilter.connect(this.micAnalyser);

    return stream;
  }

  public setAutoTuneResonance(targetFreq: number, depth: number = 85, speedMs: number = 25) {
    if (!this.autoTuneResonator || !this.ctx || targetFreq <= 0) return;
    const now = this.ctx.currentTime;
    const timeConstant = Math.max(0.005, speedMs / 1000);
    this.autoTuneResonator.frequency.setTargetAtTime(targetFreq, now, timeConstant);
    if (this.autoTuneGain) {
      const targetGain = (depth / 100) * 1.1;
      this.autoTuneGain.gain.setTargetAtTime(targetGain, now, 0.05);
    }
  }

  public updateAutoTuneConfig(cfg: Partial<AutoTuneConfig>) {
    this.autoTuneConfig = { ...this.autoTuneConfig, ...cfg };
  }

  public stopMicrophoneCapture() {
    if (this.micStream) {
      this.micStream.getTracks().forEach((track) => track.stop());
      this.micStream = null;
    }
    if (this.micSource) {
      this.micSource.disconnect();
      this.micSource = null;
    }
    if (this.autoTuneResonator) {
      this.autoTuneResonator.disconnect();
      this.autoTuneResonator = null;
    }
    if (this.autoTuneGain) {
      this.autoTuneGain.disconnect();
      this.autoTuneGain = null;
    }
  }

  public startRecordingVocalTake(): boolean {
    if (!this.micStream) return false;

    this.recordedChunks = [];
    try {
      this.mediaRecorder = new MediaRecorder(this.micStream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '',
      });

      this.mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          this.recordedChunks.push(e.data);
        }
      };

      this.mediaRecorder.start(100);
      return true;
    } catch (e) {
      console.error('MediaRecorder error:', e);
      return false;
    }
  }

  public stopRecordingVocalTake(): Promise<Blob | null> {
    return new Promise((resolve) => {
      if (!this.mediaRecorder || this.mediaRecorder.state === 'inactive') {
        resolve(null);
        return;
      }

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        this.recordedChunks = [];
        resolve(audioBlob);
      };

      this.mediaRecorder.stop();
    });
  }

  // -------------------------------------------------------------
  // 6. MASTER TRANSPORT & SEQUENCER CLOCK
  // -------------------------------------------------------------
  public startTransport() {
    this.getContext();
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.currentStep = 0;

    // Step duration for 16th notes: (60 / BPM) / 4 seconds
    const stepDurationMs = ((60 / this.bpm) / 4) * 1000;

    this.sequencerTimer = window.setInterval(() => {
      this.tickStep();
    }, stepDurationMs);
  }

  public stopTransport() {
    if (this.sequencerTimer) {
      clearInterval(this.sequencerTimer);
      this.sequencerTimer = null;
    }
    this.isPlaying = false;
    this.currentStep = 0;
    this.notifyStep(0);
  }

  private tickStep() {
    const step = this.currentStep;

    // 1. Trigger Drum Monkey steps
    const drum = this.drumPattern[step];
    if (drum) {
      if (drum.kick) this.playKick();
      if (drum.snare) this.playSnare();
      if (drum.hihatClosed) this.playHihat(false);
      if (drum.hihatOpen) this.playHihat(true);
      if (drum.perc) this.playPerc();
    }

    // 2. Trigger Bass Dragon 808 steps
    const bass = this.bassPattern[step];
    if (bass && bass.active) {
      const bassNotes = [38, 42, 49, 54]; // Deep root tones in Hz
      const noteFreq = bassNotes[bass.noteIndex % bassNotes.length];
      this.playSub808(noteFreq, bass.glide, bass.accent);
    }

    // 3. Trigger Lotus Petal step if programmed
    const petalIndex = this.lotusPattern[step];
    if (petalIndex >= 0 && petalIndex < 35) {
      const petals = generate35LotusPetals(this.currentTuning);
      if (petals[petalIndex]) {
        this.playLotusPetal(petals[petalIndex], 0.75);
      }
    }

    // Advance 16-step ring
    this.notifyStep(step);
    this.currentStep = (this.currentStep + 1) % 16;
  }

  public setBpm(newBpm: number) {
    this.bpm = Math.max(40, Math.min(240, newBpm));
    if (this.isPlaying) {
      this.stopTransport();
      this.startTransport();
    }
  }

  public onStep(listener: (step: number) => void) {
    this.onStepListeners.push(listener);
    return () => {
      this.onStepListeners = this.onStepListeners.filter((l) => l !== listener);
    };
  }

  private notifyStep(step: number) {
    for (const listener of this.onStepListeners) {
      listener(step);
    }
  }

  // -------------------------------------------------------------
  // 7. REALTIME AUDIO METRICS FOR 3D SHADER PIPELINE
  // -------------------------------------------------------------
  public getAudioMetrics(): {
    volume: number;
    bassEnergy: number;
    midEnergy: number;
    trebleEnergy: number;
    fftData: Uint8Array;
    waveform: Uint8Array;
  } {
    if (!this.masterAnalyser) {
      return {
        volume: 0,
        bassEnergy: 0,
        midEnergy: 0,
        trebleEnergy: 0,
        fftData: new Uint8Array(128),
        waveform: new Uint8Array(128),
      };
    }

    const bufferLength = this.masterAnalyser.frequencyBinCount;
    const freqData = new Uint8Array(bufferLength);
    const timeData = new Uint8Array(bufferLength);

    this.masterAnalyser.getByteFrequencyData(freqData);
    this.masterAnalyser.getByteTimeDomainData(timeData);

    // RMS Volume
    let sum = 0;
    for (let i = 0; i < bufferLength; i++) {
      const norm = (timeData[i] - 128) / 128;
      sum += norm * norm;
    }
    const volume = Math.sqrt(sum / bufferLength);

    // Bass (0 - 15 bins)
    let bassSum = 0;
    for (let i = 0; i < Math.min(15, bufferLength); i++) {
      bassSum += freqData[i] / 255;
    }
    const bassEnergy = bassSum / 15;

    // Mids (16 - 55 bins)
    let midSum = 0;
    for (let i = 16; i < Math.min(55, bufferLength); i++) {
      midSum += freqData[i] / 255;
    }
    const midEnergy = midSum / 39;

    // Treble (56 - 120 bins)
    let trebleSum = 0;
    for (let i = 56; i < Math.min(120, bufferLength); i++) {
      trebleSum += freqData[i] / 255;
    }
    const trebleEnergy = trebleSum / 64;

    return {
      volume: Math.min(1, volume * 2.2),
      bassEnergy: Math.min(1, bassEnergy * 1.5),
      midEnergy: Math.min(1, midEnergy * 1.4),
      trebleEnergy: Math.min(1, trebleEnergy * 1.3),
      fftData: freqData,
      waveform: timeData,
    };
  }

  // -------------------------------------------------------------
  // 8. AUDIO STEM GENERATION HELPER (Renders WAV Blob)
  // -------------------------------------------------------------
  public async renderStemWav(trackType: 'lotus' | 'bass' | 'drums' | 'master'): Promise<Blob> {
    const offlineCtx = new OfflineAudioContext(2, 44100 * 8, 44100); // 8-second 2-channel loop
    const stepDurationSec = (60 / this.bpm) / 4;

    // Render loop of 2 bars (32 steps)
    const petals = generate35LotusPetals(this.currentTuning);

    for (let s = 0; s < 32; s++) {
      const stepIndex = s % 16;
      const stepTime = s * stepDurationSec;

      if (trackType === 'lotus' || trackType === 'master') {
        const petalIdx = this.lotusPattern[stepIndex];
        if (petalIdx >= 0 && petals[petalIdx]) {
          const freq = this.currentTuning === 432 ? petals[petalIdx].freq432 : petals[petalIdx].freq528;
          const osc = offlineCtx.createOscillator();
          const gain = offlineCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, stepTime);
          gain.gain.setValueAtTime(0.001, stepTime);
          gain.gain.linearRampToValueAtTime(0.25, stepTime + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.0001, stepTime + 1.8);
          osc.connect(gain);
          gain.connect(offlineCtx.destination);
          osc.start(stepTime);
          osc.stop(stepTime + 1.9);
        }
      }

      if (trackType === 'bass' || trackType === 'master') {
        const bass = this.bassPattern[stepIndex];
        if (bass && bass.active) {
          const osc = offlineCtx.createOscillator();
          const gain = offlineCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(120, stepTime);
          osc.frequency.exponentialRampToValueAtTime(42, stepTime + 0.05);
          gain.gain.setValueAtTime(0.35, stepTime);
          gain.gain.exponentialRampToValueAtTime(0.0001, stepTime + 0.8);
          osc.connect(gain);
          gain.connect(offlineCtx.destination);
          osc.start(stepTime);
          osc.stop(stepTime + 0.85);
        }
      }

      if (trackType === 'drums' || trackType === 'master') {
        const drum = this.drumPattern[stepIndex];
        if (drum && drum.kick) {
          const osc = offlineCtx.createOscillator();
          const gain = offlineCtx.createGain();
          osc.frequency.setValueAtTime(140, stepTime);
          osc.frequency.exponentialRampToValueAtTime(38, stepTime + 0.06);
          gain.gain.setValueAtTime(0.45, stepTime);
          gain.gain.exponentialRampToValueAtTime(0.001, stepTime + 0.32);
          osc.connect(gain);
          gain.connect(offlineCtx.destination);
          osc.start(stepTime);
          osc.stop(stepTime + 0.33);
        }
      }
    }

    const renderedBuffer = await offlineCtx.startRendering();
    return audioBufferToWavBlob(renderedBuffer);
  }
}

// Helper: Convert AudioBuffer to 16-bit PCM WAV Blob
function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1; // PCM
  const bitDepth = 16;

  const numSamples = buffer.length * numChannels;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;

  const dataSize = numSamples * bytesPerSample;
  const headerSize = 44;
  const totalSize = headerSize + dataSize;

  const arrayBuffer = new ArrayBuffer(totalSize);
  const dataView = new DataView(arrayBuffer);

  function writeString(offset: number, str: string) {
    for (let i = 0; i < str.length; i++) {
      dataView.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  // RIFF chunk descriptor
  writeString(0, 'RIFF');
  dataView.setUint32(4, 36 + dataSize, true);
  writeString(8, 'WAVE');

  // "fmt " sub-chunk
  writeString(12, 'fmt ');
  dataView.setUint32(16, 16, true);
  dataView.setUint16(20, format, true);
  dataView.setUint16(22, numChannels, true);
  dataView.setUint32(24, sampleRate, true);
  dataView.setUint32(28, sampleRate * blockAlign, true);
  dataView.setUint16(32, blockAlign, true);
  dataView.setUint16(34, bitDepth, true);

  // "data" sub-chunk
  writeString(36, 'data');
  dataView.setUint32(40, dataSize, true);

  // Write interleaved PCM audio data
  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(channel)[i]));
      const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7fff;
      dataView.setInt16(offset, intSample, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export const masterAudioEngine = new MasterAudioEngine();

export const DEFAULT_SOVEREIGN_PRESETS: ProductionSuitePreset[] = [
  {
    id: 'preset-432-dub',
    name: '432Hz Solar Solfeggio Dub',
    author: 'Super Puff',
    description: 'Authentic reggae one-drop with heavy 42Hz sub-bass, offbeat hi-hat skank, and 5-tier pentatonic lotus bell chimes.',
    createdAt: '2026-11-01T12:00:00.000Z',
    tuningHz: 432,
    bpm: 76,
    lotus: {
      pattern: [0, -1, 2, -1, 3, -1, 4, -1, 5, -1, 7, -1, 9, -1, 10, -1],
      arpeggiatorOn: false,
      arpeggioSpeedMs: 180,
    },
    bassDragon: {
      pattern: [
        { active: true, noteIndex: 0, glide: false, accent: true },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 2, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 0, glide: false, accent: true },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 3, glide: true, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
      ],
      subHz: 42,
      driveLevel: 65,
      glideTimeMs: 140,
    },
    drumMonkey: {
      pattern: [
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: true, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: true, snare: true, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
      ],
      activeStyle: 'reggae_dub',
      swingAmount: 25,
    },
    polarity: {
      alphaGrounding: 70,
      betaAdaptability: 30,
      autoHomeostasis: true,
      equilibriumRatio: 2.33,
    },
  },
  {
    id: 'preset-cyber-dnb',
    name: 'Cyberpunk D&B (174 BPM)',
    author: 'Super Puff',
    description: 'Lightning-fast 174 BPM breakbeat with saturated sub-bass glides, rolling closed hats, and rapid arpeggiating lotus crystal notes.',
    createdAt: '2026-11-01T12:10:00.000Z',
    tuningHz: 432,
    bpm: 174,
    lotus: {
      pattern: [5, 7, 9, 10, 12, 14, 15, 17, 19, 21, 22, 24, 26, 28, 30, 32],
      arpeggiatorOn: true,
      arpeggioSpeedMs: 120,
    },
    bassDragon: {
      pattern: [
        { active: true, noteIndex: 0, glide: false, accent: true },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 1, glide: true, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 2, glide: true, accent: true },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 3, glide: true, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
      ],
      subHz: 49,
      driveLevel: 85,
      glideTimeMs: 180,
    },
    drumMonkey: {
      pattern: [
        { kick: true, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: true, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: true, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: true, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: true, perc: false },
      ],
      activeStyle: 'cyber_dnb',
      swingAmount: 10,
    },
    polarity: {
      alphaGrounding: 40,
      betaAdaptability: 60,
      autoHomeostasis: true,
      equilibriumRatio: 0.67,
    },
  },
  {
    id: 'preset-sovereign-trap',
    name: 'Sovereign 808 Trap Apex',
    author: 'Super Puff',
    description: '138 BPM bouncy trap groove with low 32Hz ground rumble, rolling hi-hat bursts, and syncopated minor pentatonic bells.',
    createdAt: '2026-11-01T12:20:00.000Z',
    tuningHz: 432,
    bpm: 138,
    lotus: {
      pattern: [2, -1, 4, -1, -1, 7, -1, 9, 2, -1, 4, -1, -1, 9, 11, -1],
      arpeggiatorOn: false,
      arpeggioSpeedMs: 160,
    },
    bassDragon: {
      pattern: [
        { active: true, noteIndex: 0, glide: false, accent: true },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 1, glide: true, accent: false },
        { active: true, noteIndex: 0, glide: false, accent: true },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 2, glide: true, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
      ],
      subHz: 32.7,
      driveLevel: 75,
      glideTimeMs: 150,
    },
    drumMonkey: {
      pattern: [
        { kick: true, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: true, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: true, perc: false },
        { kick: true, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: true, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: true, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
      ],
      activeStyle: 'sovereign_trap',
      swingAmount: 30,
    },
    polarity: {
      alphaGrounding: 55,
      betaAdaptability: 45,
      autoHomeostasis: true,
      equilibriumRatio: 1.22,
    },
  },
  {
    id: 'preset-528-dna',
    name: '528Hz Miracle DNA Harmonic',
    author: 'Super Puff',
    description: '528Hz Solfeggio miracle resonance, peaceful polyrhythmic tribal groove, and healing 54Hz sub-harmonic drone.',
    createdAt: '2026-11-01T12:30:00.000Z',
    tuningHz: 528,
    bpm: 108,
    lotus: {
      pattern: [0, 2, 4, 7, 9, 11, 14, 16, 18, 21, 23, 25, 28, 30, 32, 34],
      arpeggiatorOn: true,
      arpeggioSpeedMs: 220,
    },
    bassDragon: {
      pattern: [
        { active: true, noteIndex: 0, glide: false, accent: true },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 1, glide: true, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 2, glide: false, accent: true },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: true, noteIndex: 3, glide: true, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
        { active: false, noteIndex: 0, glide: false, accent: false },
      ],
      subHz: 54,
      driveLevel: 45,
      glideTimeMs: 200,
    },
    drumMonkey: {
      pattern: [
        { kick: true, snare: false, hihatClosed: true, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: true, snare: false, hihatClosed: true, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: false, snare: true, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: true, snare: false, hihatClosed: true, hihatOpen: false, perc: true },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: true, hihatOpen: false, perc: false },
        { kick: false, snare: false, hihatClosed: false, hihatOpen: true, perc: true },
      ],
      activeStyle: 'tribal_432',
      swingAmount: 20,
    },
    polarity: {
      alphaGrounding: 80,
      betaAdaptability: 20,
      autoHomeostasis: true,
      equilibriumRatio: 4.0,
    },
  },
];

