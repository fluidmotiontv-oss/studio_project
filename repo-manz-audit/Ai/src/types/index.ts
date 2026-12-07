export type ActiveTab = 'radio' | 'vector' | 'music' | 'comics' | 'ar' | 'weather' | 'compiler' | 'soundscapes' | 'profile';

export type SoundscapePresetId =
  | 'sunset-bar-swell'
  | 'black-sand-dusk'
  | 'waikato-river-mouth'
  | 'apex-night-drift';

export interface SoundscapeMix {
  surf: number; // 0 to 1
  pad: number;  // 0 to 1
  vinyl: number; // 0 to 1
}

export interface GuestUser {
  name: string;
  avatar: string;
  title: string;
  welcomedAt: string;
  surfboardColor: string;
  passedTreasureTestCount: number;
  creationsCount: number;
}

export interface RadioTrack {
  id: string;
  title: string;
  artist: string;
  bpm: number;
  genre: string;
  duration: string;
  audioUrl?: string;
  isLive: boolean;
  status: 'ON AIR' | 'AWAITING MP3 LINK' | 'ARCHIVED';
  plays: number;
  likes: number;
}

export interface VectorArtElement {
  id: string;
  type: 'path' | 'rect' | 'circle' | 'line' | 'text' | 'sunburst' | 'surfboard';
  x: number;
  y: number;
  width?: number;
  height?: number;
  radius?: number;
  fill: string;
  stroke?: string;
  strokeWidth?: number;
  text?: string;
}

export interface VectorArtCreation {
  id: string;
  title: string;
  format: '1:1' | '9:16';
  elements: VectorArtElement[];
  palette: string[];
  creatorName: string;
  createdAt: string;
  passedTreasureTest: boolean;
}

export interface ComicPanelData {
  id: string;
  caption: string;
  speaker: string;
  speechText: string;
  artworkType: 'neon-sunset' | 'cyber-barrel' | 'pee-dub-lighthouse' | 'surf-warrior';
  jewelSlot: string; // e.g. "Emerald Barrels", "Solar Apex", "Cyan Tide"
  soundEffect: string; // e.g. "BOOM!", "STOKED!", "SHAKA!"
}

export interface ComicStripCreation {
  id: string;
  title: string;
  panels: ComicPanelData[];
  jewelUnlocked: boolean;
  apexStaged: boolean;
  createdAt: string;
}

export interface BeatTrackCreation {
  id: string;
  title: string;
  genre: 'Dub/Reggae' | 'Trip-Hop' | 'Funky House';
  bpm: number;
  pattern: boolean[][]; // 4 tracks x 16 steps
  lyricHook: string;
  createdAt: string;
}

export interface AROverlayItem {
  id: string;
  name: string;
  category: 'TIDE_GAUGE' | 'SUNSET_GRID' | 'PEE_DUB_MAP' | 'BIO_GRID';
  svgPath: string;
  votes: number;
  opacity: number;
}

export interface DailyMission {
  id: string;
  title: string;
  description: string;
  category: 'RADIO' | 'VECTOR' | 'BEATS' | 'TREASURE';
  completed: boolean;
  rewardBadge: string;
}

export interface WeatherWatchData {
  tideStatus: string;
  swellHeight: string;
  swellPeriod: string;
  windSpeed: string;
  windDir: string;
  waterTemp: string;
  solarAlignment: string;
  surfGrade: string;
}

export interface NodePost {
  id: string;
  author: string;
  avatar: string;
  content: string;
  timestamp: string;
  category: 'SURF REPORT' | 'SIGNAL RELEASE' | 'ART DROP' | 'GUEST SHOUTOUT';
  likes: number;
}

export interface TreasureTestResult {
  passed: boolean;
  treasureTitle: string;
  critique: string;
  quote: string;
}
