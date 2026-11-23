/**
 * routes/enigmaUpload.js
 * Express & Native Node API Router with Architect Authorization:
 * - Architect Authorization Middleware (X-Architect-Auth-Token / Bearer token)
 * - Media Upload & Ingestion Endpoint (/api/v1/enigma/upload)
 * - Triggers SocialDispatcher Orchestration (Transcoder -> Kimi QC -> FB & YT Dispatch)
 * - Pipeline Status & Health Telemetry Endpoint (/api/v1/enigma/status)
 */

import fs from 'fs';
import path from 'path';
import { SocialDispatcherOrchestrator } from '../services/socialDispatcher.js';
import { runDriveAudit } from '../services/driveAuditor.js';

// Default Master Architect Authorization Token
export const ARCHITECT_MASTER_TOKEN = process.env.ARCHITECT_AUTH_TOKEN || 'AGY-ARCHITECT-MASTER-KEY-2026';

const orchestrator = new SocialDispatcherOrchestrator();
const uploadsDir = '/media/single_terror_bite/enigma_renders/uploads';

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}


/**
 * Architect Authorization Middleware
 */
export function validateArchitectAuth(req) {
  const token = req.headers['x-architect-auth-token'] || 
                req.headers['authorization']?.replace('Bearer ', '') ||
                new URL(req.url, 'http://localhost').searchParams.get('auth_token');

  if (!token || token !== ARCHITECT_MASTER_TOKEN) {
    return {
      authorized: false,
      error: 'Unauthorized: Missing or invalid Architect Authorization token'
    };
  }

  return { authorized: true, token };
}

/**
 * Handle POST /api/v1/enigma/upload (Upload media payload & trigger pipeline)
 */
export async function handleUploadRoute(req, res) {
  const auth = validateArchitectAuth(req);
  if (!auth.authorized) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: false, error: auth.error }));
  }

  try {
    const filename = `upload_${Date.now()}_${Math.floor(Math.random() * 1000)}.mp4`;
    const targetPath = path.join(uploadsDir, filename);

    // Write binary request stream to disk
    const fileStream = fs.createWriteStream(targetPath);
    req.pipe(fileStream);

    await new Promise((resolve, reject) => {
      fileStream.on('finish', resolve);
      fileStream.on('error', reject);
    });

    console.log(`[EnigmaUploadRoute] File uploaded by Authorized Architect: ${targetPath}`);

    // Execute Social Dispatcher Ingestion Pipeline
    const report = await orchestrator.ingestAndDispatch(targetPath);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      success: true,
      message: 'Media payload ingested and dispatched successfully',
      architectAuth: 'VERIFIED',
      uploadPath: targetPath,
      report
    }, null, 2));

  } catch (err) {
    console.error(`[EnigmaUploadRoute] Error:`, err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      success: false,
      error: err.message
    }));
  }
}

/**
 * Handle GET /api/v1/enigma/status (Pipeline Status & Telemetry)
 */
export function handleStatusRoute(req, res) {
  const auth = validateArchitectAuth(req);
  if (!auth.authorized) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: false, error: auth.error }));
  }

  res.writeHead(200, { 'Content-Type': 'application/json' });
  return res.end(JSON.stringify({
    success: true,
    status: 'PIPELINE_OPERATIONAL',
    system: 'Enigma System Architect Subsystem v2.4.0',
    timestamp: new Date().toISOString(),
    authLevel: 'ARCHITECT_MASTER',
    services: {
      transcoder: 'ONLINE (FFmpeg)',
      kimiAudioQC: 'ONLINE (VolumeDetect & EBUR128)',
      facebookDispatcher: 'ONLINE (fluidmotion.nz)',
      youtubeDispatcher: 'ONLINE (SuperShows & Shorts)',
      driveAuditor: 'ONLINE (~/Videos, ~/Radio-Recordings, ~/Downloads)'
    }
  }, null, 2));
}

/**
 * Handle GET /api/v1/enigma/audit (Recursive Target Directory Audit & Inventory)
 */
export async function handleAuditRoute(req, res) {
  const auth = validateArchitectAuth(req);
  if (!auth.authorized) {
    res.writeHead(401, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ success: false, error: auth.error }));
  }

  try {
    const auditReport = await runDriveAudit();

    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      success: true,
      message: 'Drive audit completed successfully',
      architectAuth: 'VERIFIED',
      inventoryFile: './storage/audit_inventory.json',
      report: auditReport
    }, null, 2));

  } catch (err) {
    console.error(`[EnigmaAuditRoute] Error:`, err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      success: false,
      error: err.message
    }));
  }
}

