export type DomainPath = 'site' | 'tech' | 'online';

export type MasterTuningHz = 432 | 528 | 440;

export type SuiteTheme = 'cyber-neon' | 'deep-space-void' | 'golden-solfeggio';

export interface ThemeConfig {
  id: SuiteTheme;
  name: string;
  badge: string;
  tagline: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    surface: string;
    cardBg: string;
    border: string;
    glow: string;
    textPrimary: string;
    textMuted: string;
    badgeBg: string;
    badgeBorder: string;
    badgeText: string;
  };
}

export interface TwoPinPolarity {
  alphaGrounding: number; // 0 - 100% (Static Reference / Stability / Invariants)
  betaAdaptability: number; // 0 - 100% (Dynamic Reactor / Mutation / Creative Spark)
  autoHomeostasis: boolean;
  equilibriumRatio: number;
}

export interface Dragon9ClockState {
  d9Hour: number;
  d9Minute: number;
  d9Second: number;
  utcTime: string;
  harmonicHz: number;
  cycleName: string;
  cyclePercent: number;
}

export interface PetalNote {
  id: number;
  name: string;
  octave: number;
  baseFreq440: number;
  freq432: number;
  freq528: number;
  petalNumber: number; // 1 to 35
  color: string;
  ring: number; // 1 (center), 2 (mid), 3 (outer)
  keyBind?: string;
}

export interface DrumStep {
  kick: boolean;
  snare: boolean;
  hihatClosed: boolean;
  hihatOpen: boolean;
  perc: boolean;
}

export interface BassStep {
  active: boolean;
  noteIndex: number; // index into bass note scale
  glide: boolean;
  accent: boolean;
}

export interface VocalTake {
  id: string;
  name: string;
  timestamp: string;
  durationSec: number;
  audioBlob?: Blob;
  audioUrl?: string;
  gain: number;
  muted: boolean;
  solo: boolean;
  offsetSec: number;
  waveformSample: number[];
  autoTunedScale?: string;
}

export type AutoTuneScale = 'solfeggio' | 'chromatic' | 'lotus_pentatonic' | 'minor_pentatonic';

export interface AutoTuneConfig {
  enabled: boolean;
  scale: AutoTuneScale;
  speedMs: number; // 0 to 100ms (0 = hard robotic snap, 50 = natural)
  depth: number; // 0 to 100%
  wetDry: number; // 0 to 100%
}


export interface SuperPuffMessage {
  id: string;
  sender: 'superpuff' | 'user';
  text: string;
  timestamp: string;
  mood?: 'hyped' | 'roast' | 'philosophical' | 'resolution' | 'kiwi';
  hasVoiceAudio?: boolean;
}

export type ShaderScenePreset = 'LOTUS_CORE' | 'LUNAR_GRID_1080P' | 'WIREGUARD_MESH' | 'PARTICLE_VORTEX_808';

export interface ExportSettings {
  includeLotus: boolean;
  includeBass808: boolean;
  includeDrums: boolean;
  includeVocals: boolean;
  exportFormat: 'midi' | 'audio_stems' | 'master_video' | 'project_bundle';
  tempoBpm: number;
}

export interface ProductionSuitePreset {
  id: string;
  name: string;
  author?: string;
  description?: string;
  createdAt: string;
  tuningHz: MasterTuningHz;
  bpm: number;
  lotus: {
    pattern: number[];
    arpeggiatorOn?: boolean;
    arpeggioSpeedMs?: number;
  };
  bassDragon: {
    pattern: BassStep[];
    subHz: number;
    driveLevel: number;
    glideTimeMs: number;
  };
  drumMonkey: {
    pattern: DrumStep[];
    activeStyle: string;
    swingAmount?: number;
  };
  polarity?: TwoPinPolarity;
}

