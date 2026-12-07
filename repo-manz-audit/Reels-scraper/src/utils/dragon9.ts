/**
 * Dragon 9 Temporal Framework & Harmonic Resonance Engine
 * Evaluates the 1,440-minute solar day restructured into:
 * - 54-minute hours (26.667 hours per day cycle)
 * - 18-minute Apex Intermission cadence (54m = 3 x 18m triad)
 * - 13-Month Sovereign Calendar (13 months x 28 days = 364 + 1 Year Day)
 * - 432 Hz Pythagorean harmonic baseline
 */

import { ReelToken } from '../types';

export interface Dragon9TimeState {
  solarMinutesElapsed: number; // 0 - 1439
  totalSolarMinutes: number; // 1440
  d9HourIndex: number; // 1 - 27 (26.667)
  d9HourFloat: number; // 0.0 - 26.667
  minuteInHour: number; // 0 - 53
  secondInMinute: number; // 0 - 59
  apexPhase: 'Ascendance' | 'Apex Intermission (18m)' | 'Grounding';
  isApexIntermission: boolean;
  apexCountdownSeconds: number; // seconds left in current 18-minute window
  monthName: string;
  monthIndex: number; // 1 - 13
  dayOfMonth: number; // 1 - 28
  yearDay: boolean;
  frequencyHz: number; // 432.00
  harmonicSubdivisionHz: number;
}

export const THIRTEEN_MONTH_NAMES = [
  'Sol - Genesis (Month 1)',
  'Lumin - Fluidity (Month 2)',
  'Aura - Resonance (Month 3)',
  'Vortex - Motion (Month 4)',
  'Apex - Equilibrium (Month 5)',
  'Zenith - Radiant (Month 6)',
  'Solstice - Crown (Month 7)',
  'Harmon - Cadence (Month 8)',
  'Chronos - Sovereign (Month 9)',
  'Aether - Clarity (Month 10)',
  'Tide - Waveform (Month 11)',
  'Pulse - Continuum (Month 12)',
  'Omni - Synthesis (Month 13)',
];

export function calculateDragon9Time(date: Date = new Date()): Dragon9TimeState {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const milliseconds = date.getMilliseconds();

  const totalMinutes = hours * 60 + minutes + (seconds + milliseconds / 1000) / 60;
  
  // 54-minute hour calculation
  const d9HourFloat = totalMinutes / 54;
  const d9HourIndex = Math.min(Math.floor(d9HourFloat) + 1, 27);
  const minuteInHour = Math.floor(totalMinutes % 54);
  const secondInMinute = seconds;

  // 18-minute triad (54 = 3 x 18m)
  // Phase 1: 0 - 17.99m (Ascendance)
  // Phase 2: 18 - 35.99m (Apex Intermission)
  // Phase 3: 36 - 53.99m (Grounding)
  let apexPhase: 'Ascendance' | 'Apex Intermission (18m)' | 'Grounding' = 'Ascendance';
  let isApexIntermission = false;
  let phaseElapsedSeconds = 0;

  if (minuteInHour >= 18 && minuteInHour < 36) {
    apexPhase = 'Apex Intermission (18m)';
    isApexIntermission = true;
    phaseElapsedSeconds = (minuteInHour - 18) * 60 + seconds;
  } else if (minuteInHour >= 36) {
    apexPhase = 'Grounding';
    phaseElapsedSeconds = (minuteInHour - 36) * 60 + seconds;
  } else {
    apexPhase = 'Ascendance';
    phaseElapsedSeconds = minuteInHour * 60 + seconds;
  }

  const apexCountdownSeconds = Math.max(0, 18 * 60 - phaseElapsedSeconds);

  // 13-month calendar calculation
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const dayOfYear = Math.floor((date.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  let monthIndex = 1;
  let dayOfMonth = 1;
  let yearDay = false;

  if (dayOfYear > 364) {
    yearDay = true;
    monthIndex = 13;
    dayOfMonth = 29;
  } else {
    monthIndex = Math.floor((dayOfYear - 1) / 28) + 1;
    dayOfMonth = ((dayOfYear - 1) % 28) + 1;
  }

  const monthName = yearDay ? 'Solstice - Day of Year' : THIRTEEN_MONTH_NAMES[monthIndex - 1] || 'Sovereign Alignment';

  // 432 Hz Pythagorean Tuning calculation
  const baseHz = 432;
  // Subharmonic pulse based on minute in 54m cycle (mod 9)
  const harmonicStep = (minuteInHour % 9) / 9;
  const harmonicSubdivisionHz = +(baseHz * (1 + harmonicStep * 0.125)).toFixed(2);

  return {
    solarMinutesElapsed: Math.floor(totalMinutes),
    totalSolarMinutes: 1440,
    d9HourIndex,
    d9HourFloat: +(d9HourFloat).toFixed(3),
    minuteInHour,
    secondInMinute,
    apexPhase,
    isApexIntermission,
    apexCountdownSeconds,
    monthName,
    monthIndex,
    dayOfMonth,
    yearDay,
    frequencyHz: 432.0,
    harmonicSubdivisionHz,
  };
}

/**
 * Format a D9 token identifier with SHA-256 hash
 */
export function formatD9Token(sha256Hash: string): string {
  const shortHash = sha256Hash.substring(0, 16);
  return `D9:${shortHash}`;
}

/**
 * Generate YAML Frontmatter for Treatment Sheet
 */
export function generateTreatmentSheet(
  assetId: string,
  permalink: string,
  videoTitle: string,
  fileSize: number,
  duration: number,
  d9Time: Dragon9TimeState,
  options?: {
    format?: 'webm' | 'mp4';
    videoCodec?: string;
    audioCodec?: string;
    sourceSha256?: string;
    compressionRatio?: number;
  }
): string {
  const token = formatD9Token(assetId);
  const now = new Date().toISOString();
  const mb = (fileSize / (1024 * 1024)).toFixed(2);
  const fmt = options?.format || 'webm';
  const vCodec = options?.videoCodec || 'AV1 (AOMedia Video 1)';
  const aCodec = options?.audioCodec || 'Opus (432 Hz Pythagorean Resampled)';
  const mediaMime = fmt === 'webm' ? 'video/webm; codecs="av01.0.08M.10, opus"' : 'video/mp4';

  return `---
protocol: "#fluidmotiontv"
creator: "Tim Dwen"
token: "${token}"
asset_id: "${assetId}"
${options?.sourceSha256 ? `source_original_sha256: "${options.sourceSha256}"\n` : ''}permalink: "${permalink}"
title: "${videoTitle.replace(/"/g, '\\"')}"
media_format: "${fmt}"
mime_type: "${mediaMime}"
video_codec: "${vCodec}"
audio_codec: "${aCodec}"
file_size_mb: ${mb}
${options?.compressionRatio ? `transcode_efficiency_gain: "${options.compressionRatio.toFixed(1)}% footprint reduction"\n` : ''}duration_seconds: ${duration}
captured_at: "${now}"
dragon9_temporal_hour: "Hour ${d9Time.d9HourIndex} of 26.667 (min ${d9Time.minuteInHour}/54)"
apex_intermission_phase: "${d9Time.apexPhase}"
sovereign_calendar: "${d9Time.monthName}, Day ${d9Time.dayOfMonth}"
harmonic_base_tuning: "432 Hz Pythagorean (Current: ${d9Time.harmonicSubdivisionHz} Hz)"
verification_proof: "SHA256:${assetId}"
future_proof_standard: "Open WebM / Royalty-Free AV1 + Sovereign Opus Audio"
sovereign_node_topology: "antiX / Termux Local Storage"
---

# #fluidmotiontv Media Treatment Sheet: ${videoTitle}

## 1. Asset Provenance & Future-Proofed Container
- **Master Sovereign Token:** \`${token}\`
- **Primary SHA-256 Checksum:** \`${assetId}\`
${options?.sourceSha256 ? `- **Original Ingestion Hash:** \`${options.sourceSha256}\`\n` : ''}- **Format Standard:** **WebM Container** (${vCodec} + ${aCodec})
- **Future-Proofing Rating:** **Tier 1 Sovereign** (Patent-unencumbered, open-source, HTML5 native, zero license expiry)
- **Container Footprint:** ${mb} MB (${fileSize} bytes)
- **Temporal Duration:** ${duration}s

## 2. Dragon 9 Alignment Vector
- **Solar Day Budget:** 1,440 solar minutes restructured into 54-minute harmonic hours.
- **Current D9 Cycle Coordinate:** Hour ${d9Time.d9HourIndex} / 26.667.
- **Apex Window:** ${d9Time.apexPhase} (18-minute equilibrium resonance).
- **Acoustic Fundamental:** 432 Hz Pythagorean harmonic base frequency (audio resampled to 432 Hz octave alignment).

## 3. Sovereign Motion Notes
Preserved in open-standard WebM format to ensure perpetual playback compatibility without proprietary H.264/H.265 patent gates or platform obsolescence.
`;
}

/**
 * Generate treatment sheet directly from a ReelToken object
 */
export function generateTreatmentSheetFromToken(token: ReelToken): string {
  const d9Time = calculateDragon9Time();
  return generateTreatmentSheet(
    token.asset_id,
    token.permalink,
    token.title,
    token.file_size_bytes || 0,
    token.duration_seconds || 45,
    d9Time,
    {
      format: token.format || 'webm',
      videoCodec:
        token.codec_video === 'av1'
          ? 'AV1 (AOMedia Video 1)'
          : token.codec_video === 'vp9'
          ? 'VP9 (Google Open Standard)'
          : token.codec_video || 'AV1',
      audioCodec: 'Opus (432 Hz Pythagorean Resampled)',
      sourceSha256: token.source_sha256,
      compressionRatio: token.compression_ratio,
    }
  );
}

