/**
 * services/transcoder.js
 * FFmpeg video processing service:
 * - 16:9 Master Video (1920x1080, H.264/AAC, optimized web playback)
 * - 9:16 Vertical Reel (1080x1920) with blurred background overlay
 * - Metadata extraction via ffprobe
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

/**
 * Extract video metadata using ffprobe
 */
export async function getMediaInfo(inputPath) {
  if (!fs.existsSync(inputPath)) {
    throw new Error(`Input file does not exist: ${inputPath}`);
  }

  const cmd = `ffprobe -v quiet -print_format json -show_format -show_streams "${inputPath}"`;
  const { stdout } = await execAsync(cmd);
  const data = JSON.parse(stdout);

  const videoStream = data.streams?.find(s => s.codec_type === 'video') || {};
  const audioStream = data.streams?.find(s => s.codec_type === 'audio') || {};

  const width = parseInt(videoStream.width || 0, 10);
  const height = parseInt(videoStream.height || 0, 10);

  return {
    filename: path.basename(inputPath),
    durationSeconds: parseFloat(data.format?.duration || 0),
    bitrate: parseInt(data.format?.bit_rate || 0, 10),
    sizeBytes: parseInt(data.format?.size || 0, 10),
    video: {
      codec: videoStream.codec_name || 'unknown',
      width,
      height,
      aspectRatio: height > 0 ? (width / height).toFixed(2) : '1.78',
      fps: eval(videoStream.r_frame_rate || '30')
    },
    audio: {
      codec: audioStream.codec_name || 'none',
      sampleRate: parseInt(audioStream.sample_rate || 0, 10),
      channels: audioStream.channels || 0
    }
  };
}

/**
 * Transcode 16:9 Master Video (1920x1080)
 */
export async function transcodeMaster16x9(inputPath, outputPath, options = {}) {
  const crf = options.crf || 22;
  const preset = options.preset || 'medium';

  const filter = `scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2:black`;

  const cmd = `ffmpeg -y -i "${inputPath}" -vf "${filter}" -c:v libx264 -preset ${preset} -crf ${crf} -c:a aac -b:a 192k -movflags +faststart "${outputPath}"`;

  console.log(`[Transcoder] Processing 16:9 Master: ${path.basename(outputPath)}`);
  const { stdout, stderr } = await execAsync(cmd, { maxBuffer: 1024 * 1024 * 50 });
  return { outputPath, type: '16:9_master', success: true };
}

/**
 * Transcode 9:16 Vertical Reel (1080x1920) with Blurred Background
 */
export async function transcodeVerticalReel9x16(inputPath, outputPath, options = {}) {
  const crf = options.crf || 23;
  const preset = options.preset || 'fast';
  const blurAmount = options.blur || 40;

  // FFmpeg filter complex:
  // 1. Scale input to fill 1080x1920 and apply Gaussian blur for background
  // 2. Scale input to fit inside 1080x1920 preserving original ratio for foreground
  // 3. Overlay foreground over blurred background centered
  const filterComplex = `[0:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,gblur=sigma=${blurAmount}[bg];[0:v]scale=1080:1920:force_original_aspect_ratio=decrease[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2[v]`;

  const cmd = `ffmpeg -y -i "${inputPath}" -filter_complex "${filterComplex}" -map "[v]" -map 0:a? -c:v libx264 -preset ${preset} -crf ${crf} -c:a aac -b:a 160k -movflags +faststart "${outputPath}"`;

  console.log(`[Transcoder] Processing 9:16 Vertical Reel (Blurred BG): ${path.basename(outputPath)}`);
  const { stdout, stderr } = await execAsync(cmd, { maxBuffer: 1024 * 1024 * 50 });
  return { outputPath, type: '9:16_vertical_reel', success: true };
}

/**
 * Batch Process Input Media -> Generates both 16:9 Master and 9:16 Reel
 */
export async function transcodeMedia(inputPath, outputDir = '/media/single_terror_bite/enigma_renders') {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const baseName = path.parse(inputPath).name;
  const masterPath = path.join(outputDir, `${baseName}_16x9_master.mp4`);
  const reelPath = path.join(outputDir, `${baseName}_9x16_reel.mp4`);


  const meta = await getMediaInfo(inputPath);

  const [masterRes, reelRes] = await Promise.all([
    transcodeMaster16x9(inputPath, masterPath),
    transcodeVerticalReel9x16(inputPath, reelPath)
  ]);

  return {
    original: meta,
    renders: {
      master16x9: masterRes.outputPath,
      reel9x16: reelRes.outputPath
    }
  };
}
