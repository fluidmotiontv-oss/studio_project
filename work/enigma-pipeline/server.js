/**
 * server.js
 * Enigma Pipeline System Architect Server
 * Serves the Web Dashboard & API Endpoints:
 * - /api/v1/enigma/upload (POST - Architect Authorized File Ingestion & Social Dispatch)
 * - /api/v1/enigma/status (GET - Architect Authorized System Status)
 * - /api/v1/enigma/health (GET - Public Healthcheck)
 * - / (Static Web Dashboard)
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { handleUploadRoute, handleStatusRoute, handleAuditRoute, validateArchitectAuth, ARCHITECT_MASTER_TOKEN } from './routes/enigmaUpload.js';

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.resolve('.');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4'
};

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // CORS Headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Architect-Auth-Token');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  console.log(`[Server] ${req.method} ${pathname}`);

  // API Routes
  if (pathname === '/api/v1/enigma/upload' && req.method === 'POST') {
    return handleUploadRoute(req, res);
  }

  if (pathname === '/api/v1/enigma/status' && req.method === 'GET') {
    return handleStatusRoute(req, res);
  }

  if (pathname === '/api/v1/enigma/audit' && req.method === 'GET') {
    return handleAuditRoute(req, res);
  }


  if (pathname === '/api/v1/enigma/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({
      status: 'HEALTHY',
      service: 'Enigma Pipeline Express Server',
      architectMasterToken: `${ARCHITECT_MASTER_TOKEN.substring(0, 8)}...`
    }));
  }

  // Static File Server (Serving Web Dashboard)
  let filePath = path.join(PUBLIC_DIR, pathname === '/' ? 'index.html' : pathname);

  // Security check to prevent directory traversal
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Forbidden' }));
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: '404 Not Found' }));
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    fs.createReadStream(filePath).pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`🌐 [Enigma Server] RUNNING ON http://localhost:${PORT}`);
  console.log(`🔐 Architect Master Token: ${ARCHITECT_MASTER_TOKEN}`);
  console.log(`======================================================\n`);
});
