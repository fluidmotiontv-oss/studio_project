/**
 * services/socialDispatcher.js
 * Unified Social Dispatcher Orchestrator:
 * Orchestrates local media ingestion:
 * Ingress File -> Transcoder (16:9 & 9:16) -> Kimi Audio QC & Metadata -> Facebook & YouTube Multi-Platform Dispatch
 */

import { transcodeMedia, getMediaInfo } from './transcoder.js';
import { extractMetadata, analyzeAudioQC } from './kimiAdapter.js';
import { FacebookDispatcher } from './facebookDispatcher.js';
import { YouTubeSuperShowDispatcher } from './youtubeSuperShowDispatcher.js';
import fs from 'fs';
import path from 'path';

export class SocialDispatcherOrchestrator {
  constructor(config = {}) {
    this.fbDispatcher = new FacebookDispatcher(config.facebook);
    this.ytDispatcher = new YouTubeSuperShowDispatcher(config.youtube);
    this.outputDir = config.outputDir || '/media/single_terror_bite/enigma_renders';
  }


  /**
   * Execute full end-to-end zero-cost local media ingestion pipeline
   */
  async ingestAndDispatch(inputMediaPath, options = {}) {
    const startTime = Date.now();
    console.log(`\n======================================================`);
    console.log(`🚀 [SocialDispatcher] STARTING INGESTION PIPELINE`);
    console.log(`📁 Input File: ${inputMediaPath}`);
    console.log(`======================================================\n`);

    if (!fs.existsSync(inputMediaPath)) {
      throw new Error(`Input file does not exist: ${inputMediaPath}`);
    }

    // STAGE 1: FFmpeg Video Transcoding
    console.log(`[Stage 1/4] Running FFmpeg Transcoder (16:9 Master & 9:16 Vertical Reel)...`);
    const transcodeResults = await transcodeMedia(inputMediaPath, this.outputDir);
    console.log(`  ✓ 16:9 Master: ${transcodeResults.renders.master16x9}`);
    console.log(`  ✓ 9:16 Reel (Blurred BG): ${transcodeResults.renders.reel9x16}\n`);

    // STAGE 2: Kimi Local Audio QC & Metadata Extraction
    console.log(`[Stage 2/4] Running Kimi Audio QC & Metadata Adapter...`);
    const metadata = await extractMetadata(inputMediaPath);
    console.log(`  ✓ Title: ${metadata.title}`);
    console.log(`  ✓ Audio QC Status: [${metadata.qc.qcResult.status}] Score: ${metadata.qc.qcResult.score}/100`);
    console.log(`  ✓ Mean Volume: ${metadata.qc.metrics.meanVolumeDb} dB | Peak: ${metadata.qc.metrics.maxVolumeDb} dB\n`);

    if (metadata.qc.qcResult.status === 'FAIL' && !options.forceDispatch) {
      console.warn(`[SocialDispatcher] ⚠️ Audio QC failed. Aborting dispatch (use forceDispatch: true to override).`);
      return {
        success: false,
        stage: 'QC_FAILED',
        metadata,
        renders: transcodeResults.renders
      };
    }

    // STAGE 3: Facebook Dispatch (fluidmotion.nz)
    console.log(`[Stage 3/4] Dispatching to Facebook Page (fluidmotion.nz)...`);
    const [fbMasterRes, fbReelRes] = await Promise.all([
      this.fbDispatcher.postVideo(transcodeResults.renders.master16x9, {
        title: `${metadata.title} (Master 16:9)`,
        isReel: false
      }),
      this.fbDispatcher.postVideo(transcodeResults.renders.reel9x16, {
        title: `${metadata.title} (Reel 9:16)`,
        isReel: true
      })
    ]);
    console.log(`  ✓ Facebook 16:9 Video: ${fbMasterRes.permalink}`);
    console.log(`  ✓ Facebook 9:16 Reel:  ${fbReelRes.permalink}\n`);

    // STAGE 4: YouTube Super Show & Shorts Dispatch
    console.log(`[Stage 4/4] Dispatching to YouTube Data API (Super Shows & Shorts)...`);
    const [ytSuperShowRes, ytShortRes] = await Promise.all([
      this.ytDispatcher.uploadSuperShow(transcodeResults.renders.master16x9, {
        title: metadata.title,
        tags: metadata.tags
      }),
      this.ytDispatcher.uploadShort(transcodeResults.renders.reel9x16, {
        title: metadata.title,
        tags: metadata.tags
      })
    ]);
    console.log(`  ✓ YouTube Super Show (16:9): ${ytSuperShowRes.watchUrl}`);
    console.log(`  ✓ YouTube Short (9:16):       ${ytShortRes.watchUrl}\n`);

    const totalDuration = ((Date.now() - startTime) / 1000).toFixed(2);

    const report = {
      pipelineVersion: 'v2.4.0-STABLE',
      executionTimeSeconds: totalDuration,
      timestamp: new Date().toISOString(),
      inputFile: path.basename(inputMediaPath),
      mediaMetadata: metadata,
      renders: transcodeResults.renders,
      dispatchResults: {
        facebook: {
          master: fbMasterRes,
          reel: fbReelRes
        },
        youtube: {
          superShow: ytSuperShowRes,
          short: ytShortRes
        }
      }
    };

    console.log(`======================================================`);
    console.log(`✅ [SocialDispatcher] PIPELINE EXECUTION COMPLETED IN ${totalDuration}s`);
    console.log(`======================================================\n`);

    return report;
  }
}

/**
 * CLI Runner Entry Point
 */
if (process.argv[1] && process.argv[1].endsWith('socialDispatcher.js')) {
  const inputFile = process.argv[2];
  if (!inputFile) {
    console.log(`Usage: node services/socialDispatcher.js <input_media_file.mp4>`);
    process.exit(1);
  }

  const orchestrator = new SocialDispatcherOrchestrator();
  orchestrator.ingestAndDispatch(inputFile)
    .then(report => {
      console.log(JSON.stringify(report, null, 2));
    })
    .catch(err => {
      console.error(`Pipeline Execution Error:`, err);
      process.exit(1);
    });
}
