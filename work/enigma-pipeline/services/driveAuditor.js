/**
 * services/driveAuditor.js
 * High-Performance Drive Auditor & Media Inventory Subsystem:
 * Recursively scans target directories (~/Videos, ~/Radio-Recordings, ~/Downloads, and /media/single_terror_bite),
 * logs all .mp4, .mov, .mkv, .avi, .wav, and .mp3 media files, extracts file sizes & FFmpeg durations,
 * and saves an indexed inventory report to ./storage/audit_inventory.json.
 */

import fs from 'fs';
import path from 'path';
import os from 'os';
import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

const DEFAULT_TARGET_DIRS = [
  path.join(os.homedir(), 'Videos'),
  path.join(os.homedir(), 'Radio-Recordings'),
  path.join(os.homedir(), 'Downloads'),
  '/media/single_terror_bite',
  '/media/external_drive'
];

const ALLOWED_EXTENSIONS = new Set(['.mp4', '.mov', '.mkv', '.avi', '.wav', '.mp3']);
const STORAGE_DIR = path.resolve('./storage');
const INVENTORY_FILE = path.join(STORAGE_DIR, 'audit_inventory.json');

function formatBytes(bytes) {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function formatDuration(sec) {
  if (!sec || isNaN(sec)) return '00:00:00';
  const seconds = Math.floor(sec);
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h, m, s].map(v => String(v).padStart(2, '0')).join(':');
}

/**
 * Extract media duration & details using ffprobe
 */
async function inspectMediaFile(filePath) {
  try {
    const stats = fs.statSync(filePath);
    const cmd = `ffprobe -v quiet -print_format json -show_format -show_streams "${filePath}"`;
    const { stdout } = await execAsync(cmd, { timeout: 8000 });
    const data = JSON.parse(stdout);

    const durationSeconds = parseFloat(data.format?.duration || 0);
    const videoStream = data.streams?.find(s => s.codec_type === 'video');
    const audioStream = data.streams?.find(s => s.codec_type === 'audio');

    return {
      filePath,
      fileName: path.basename(filePath),
      extension: path.extname(filePath).toLowerCase(),
      sizeBytes: stats.size,
      sizeFormatted: formatBytes(stats.size),
      modifiedTime: stats.mtime.toISOString(),
      durationSeconds: parseFloat(durationSeconds.toFixed(2)),
      durationFormatted: formatDuration(durationSeconds),
      codec: {
        video: videoStream ? videoStream.codec_name : null,
        audio: audioStream ? audioStream.codec_name : null,
        resolution: videoStream ? `${videoStream.width || 0}x${videoStream.height || 0}` : null
      }
    };
  } catch (err) {
    let size = 0;
    let mtime = new Date().toISOString();
    try {
      const stats = fs.statSync(filePath);
      size = stats.size;
      mtime = stats.mtime.toISOString();
    } catch (_) {}

    return {
      filePath,
      fileName: path.basename(filePath),
      extension: path.extname(filePath).toLowerCase(),
      sizeBytes: size,
      sizeFormatted: formatBytes(size),
      modifiedTime: mtime,
      durationSeconds: 0,
      durationFormatted: '00:00:00',
      error: `ffprobe inspection failed: ${err.message}`
    };
  }
}

/**
 * Recursively find all matching media files
 */
function scanDirectoryRecursive(dirPath, fileList = [], depth = 0) {
  if (depth > 12) return fileList;
  if (!fs.existsSync(dirPath)) return fileList;

  try {
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      const name = entry.name;
      if (name.startsWith('.') || name.startsWith('$') || name === 'node_modules' || name === 'System Volume Information') {
        continue;
      }

      const fullPath = path.join(dirPath, name);
      try {
        if (entry.isDirectory()) {
          scanDirectoryRecursive(fullPath, fileList, depth + 1);
        } else if (entry.isFile()) {
          const ext = path.extname(name).toLowerCase();
          if (ALLOWED_EXTENSIONS.has(ext)) {
            fileList.push(fullPath);
          }
        }
      } catch (_) {}
    }
  } catch (err) {
    console.warn(`[DriveAuditor] Warning reading directory ${dirPath}: ${err.message}`);
  }

  return fileList;
}

/**
 * Execute Drive Audit Scan with Concurrency Batching
 */
export async function runDriveAudit(customTargets = null) {
  const targetDirs = customTargets || DEFAULT_TARGET_DIRS;
  console.log(`\n======================================================`);
  console.log(`🔍 [DriveAuditor] STARTING MEDIA AUDIT SCAN (1 TB & TARGET DRIVES)`);
  console.log(`📁 Target Directories:`, targetDirs);
  console.log(`======================================================\n`);

  const startTime = Date.now();
  const discoveredFiles = [];

  for (const dir of targetDirs) {
    if (fs.existsSync(dir)) {
      scanDirectoryRecursive(dir, discoveredFiles);
    }
  }

  console.log(`[DriveAuditor] Discovered ${discoveredFiles.length} media files across target drives.`);
  console.log(`[DriveAuditor] Extracting FFmpeg metadata (batch concurrency = 20)...`);

  const mediaInventory = [];
  let totalSizeBytes = 0;
  let totalDurationSec = 0;
  const countsByExt = {};

  const BATCH_SIZE = 20;
  for (let i = 0; i < discoveredFiles.length; i += BATCH_SIZE) {
    const batch = discoveredFiles.slice(i, i + BATCH_SIZE);
    if (i % 200 === 0) {
      console.log(`[DriveAuditor] Progress: ${i}/${discoveredFiles.length} files indexed...`);
    }

    const batchResults = await Promise.all(batch.map(file => inspectMediaFile(file)));
    for (const info of batchResults) {
      mediaInventory.push(info);
      totalSizeBytes += info.sizeBytes;
      totalDurationSec += info.durationSeconds;
      const ext = info.extension;
      countsByExt[ext] = (countsByExt[ext] || 0) + 1;
    }
  }

  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }

  const executionTimeMs = Date.now() - startTime;

  const auditReport = {
    auditVersion: 'v2.4.0-STABLE',
    scanTimestamp: new Date().toISOString(),
    executionTimeSeconds: (executionTimeMs / 1000).toFixed(2),
    scannedDirectories: targetDirs.filter(d => fs.existsSync(d)),
    summary: {
      totalFilesCount: mediaInventory.length,
      totalStorageSize: formatBytes(totalSizeBytes),
      totalStorageSizeBytes: totalSizeBytes,
      totalDurationFormatted: formatDuration(totalDurationSec),
      totalDurationSeconds: parseFloat(totalDurationSec.toFixed(2)),
      fileCountsByExtension: countsByExt
    },
    inventory: mediaInventory
  };

  // Save report to ./storage/audit_inventory.json
  fs.writeFileSync(INVENTORY_FILE, JSON.stringify(auditReport, null, 2), 'utf-8');
  console.log(`[DriveAuditor] ✅ Audit inventory catalog saved to ${INVENTORY_FILE}`);

  return auditReport;
}

if (process.argv[1] && process.argv[1].endsWith('driveAuditor.js')) {
  runDriveAudit()
    .then(report => console.log(JSON.stringify(report.summary, null, 2)))
    .catch(err => console.error(err));
}
