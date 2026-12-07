export interface ReelToken {
  asset_id: string; // SHA-256 hash
  token_id: string; // e.g., D9:7f83b1...
  permalink: string;
  video_id: string;
  title: string;
  status: 'pending' | 'downloading' | 'hashed' | 'cataloged' | 'transcoding' | 'webm_archived' | 'error';
  platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x' | 'universal';
  format?: 'mp4' | 'webm';
  codec_video?: 'av1' | 'vp9' | 'h264';
  codec_audio?: 'opus' | 'aac';
  source_sha256?: string;
  webm_sha256?: string;
  compression_ratio?: number;
  file_path: string;
  file_size_bytes: number;
  duration_seconds: number;
  extracted_at: string;
  error_message?: string;
  // Lifecycle Stage: Extraction-to-Archive
  lifecycle_stage?: 'pending_download' | 'downloading' | 'transcoding' | 'hashing' | 'cataloged' | 'cold_storage_ready';
  cold_storage?: {
    is_ready: boolean;
    vault_location: string;
    verified_at?: string;
    redundancy_tier?: 'antiX Local Storage' | 'Termux Sovereign Node' | 'Cold Vault Air-Gap';
    checksum_verified?: boolean;
  };
  // Real-Time SHA-256 Disk Verification
  hash_verification?: HashVerificationResult;
  // Dragon 9 Temporal Metadata
  d9_cycle: {
    hour_index: number; // 1 to 27 (26.667)
    hour_display: string; // e.g. "Hour 14 / 26.667"
    minute_in_hour: number; // 0 to 53
    apex_phase: 'Active Cycle' | 'Apex Intermission (18m)' | 'Harmonic Rest';
    harmonic_hz: number; // 432 Hz baseline
    calendar_month: string; // 13-month alignment (e.g. Month 11 - Sol)
  };
}

export type HashVerificationStatus =
  | 'unverified'
  | 'verifying'
  | 'verified_match'
  | 'mismatch_corrupted'
  | 'file_missing';

export interface HashVerificationResult {
  status: HashVerificationStatus;
  verified_at?: string;
  expected_hash: string;
  computed_hash?: string;
  disk_path?: string;
  read_throughput_mbs?: number;
  duration_ms?: number;
  source: 'disk_audit' | 'file_upload' | 'crypto_subtle';
  error_details?: string;
  progress_percent?: number;
}

export interface ManifestCompilation {
  protocol: string;
  creator: string;
  version: string;
  updated_at: string;
  total_assets: number;
  active_tokens: number;
  failed_extractions: number;
  total_bytes: number;
  harmonic_base_hz: number;
  tokens: Record<string, ReelToken>;
}

export interface ExtractorConfig {
  targetUrl: string;
  targetPlatform: 'auto' | 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x';
  outputFormat: 'webm' | 'mp4';
  videoCodec: 'av1' | 'vp9';
  resample432hz: boolean;
  crfQuality: number;
  userDataDir: string;
  outputDir: string;
  stylesheetsDir: string;
  manifestPath: string;
  maxConcurrent: number;
  minScrollDelay: number;
  maxScrollDelay: number;
  headless: boolean;
  useYtDlpBridge: boolean;
  customCookiesFile: string;
}

export interface TerminalLogEntry {
  id: string;
  timestamp: string;
  stage: 'LAUNCH' | 'AUTH' | 'SCROLL' | 'STREAM' | 'DOWNLOAD' | 'TRANSCODE' | 'HASH' | 'MANIFEST' | 'STYLESHEET' | 'ERROR';
  message: string;
  details?: string;
}

// RepoMan Repository Management & Master Hub Types
export type RepoCategory = 'Core Protocols' | 'Spatial Engines' | 'Creative Suites' | 'Tools';

export interface RepoEntry {
  id: string;
  name: string;
  repo_url: string;
  app_url?: string;
  category: RepoCategory;
  description: string;
  visibility: 'public' | 'private' | 'internal';
  topics: string[];
  readme_status: 'complete' | 'needs_update' | 'missing';
  license: string;
  last_audited: string;
  stars?: number;
  open_issues?: number;
}

