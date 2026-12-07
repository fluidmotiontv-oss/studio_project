export interface ColoringPageData {
  pageNumber: number;
  monthName?: string;
  title: string;
  storyRhyme: string;
  scienceFact: string;
  visualDescription: string;
  ledgerHash: string;
  imageUrl?: string;
  coloredDataUrl?: string;
  svgTemplate?: string;
}

export interface FlowPhase {
  id: string;
  name: string;
  durationMinutes: number;
  description: string;
  recommendedActivity: string;
  color: string;
}

export interface FlowSessionConfig {
  totalMinutes: number;
  sessionTitle: string;
  backgroundFreq: number;
  phases: FlowPhase[];
}

export interface BookCoverData {
  title: string;
  subtitle: string;
  tagline: string;
  childName: string;
  theme: string;
  coverImageUrl?: string;
  ledgerHash: string;
  createdTimestamp: string;
  giverName?: string;
  dedicationMessage?: string;
}

export interface ColoringBook {
  id: string;
  childName: string;
  theme: string;
  imageSize: '1K' | '2K' | '4K';
  createdAt: string;
  cover: BookCoverData;
  pages: ColoringPageData[];
  giverName?: string;
  dedicationMessage?: string;
  licenseTier?: 'single_creator' | 'group_share' | 'play_to_earn_gift';
  licenseKey?: string;
}

export interface PDFExportOptions {
  includeDedication?: boolean;
  giverName?: string;
  dedicationMessage?: string;
  printMode?: 'blank_for_crayons' | 'colored_masterpiece' | 'both';
  includeCertificate?: boolean;
  paperFormat?: 'a4' | 'letter';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  modelUsed?: string;
  mode?: 'companion' | 'ruthless_arena' | 'coloring_buddy';
}

export interface GrandparentLetter {
  id: string;
  grandparentTitle: string; // e.g. "Nana & Pop", "Grandma & Grandpa"
  childName: string;
  message: string;
  drawingDescription: string;
  signOff: string;
  selectedPageNumber: number;
  createdDate: string;
}

export interface VIPStoryPack {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  synopsis: string;
  scienceTheme: string;
  audioFrequency: number;
  pagesCount: number;
  coverEmoji: string;
}

export interface SovereignDigitalID {
  did: string;
  holderName: string;
  guardianName: string;
  meshNodeId: string;
  issuanceDate: string;
  cryptographicFingerprint: string;
  sovereignRightsDeclared: string[];
}

export interface SovereignLicense {
  id: string;
  tier: 'single_creator' | 'group_share' | 'play_to_earn_gift';
  name: string;
  pricePerLicense: number; // $9, $3, or $0 (earned)
  description: string;
  features: string[];
  isUnlocked: boolean;
  licenseKey: string;
  groupSeatsCount?: number;
}

export interface ISPNodeConfig {
  nodeId: string;
  antiXHostname: string;
  ipAddress: string;
  tunnelDomain: string;
  encryptionProtocol: string;
  status: 'ONLINE_ACTIVE' | 'SYNCING' | 'LOCAL_BROWSER_MESH';
  latencyMs: number;
  connectedPeersCount: number;
  consensusHeight: number;
  bandwidthUsageMb: number;
}

export interface PlayToEarnProgress {
  creatorSparks: number; // e.g. 100 sparks = 1 free $9 gifting license
  pagesColoredCount: number;
  customAssetsCreatedCount: number;
  debatesWonCount: number;
  freeGiftingLicensesAvailable: number;
}

export interface BabyTranslationRecord {
  id: string;
  babbleInput: string;
  interpretedMeaning: string;
  recommendedColorTheme: string;
  avatarInterpreter: 'super_puff' | 'aroha_kiwi' | 'captain_quantum';
  confidenceScore: number;
  timestamp: string;
}

export interface MumAffirmation {
  id: string;
  title: string;
  shortPoem: string;
  audioFreq: number;
  authorLabel: string;
}

export interface TalkbackPanelist {
  id: string;
  name: string;
  role: string;
  avatarEmoji: string;
  badge: string;
  accentColor: string;
  catchphrase: string;
  voicePitch: number;
  voiceRate: number;
}

export interface RadioBroadcastSegment {
  id: string;
  speakerId: string;
  speakerName: string;
  dialogue: string;
  topic: string;
  soundEffect?: string;
  audioFreq?: number;
}
