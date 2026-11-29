const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = process.env.PORT || 8080;

app.use(express.json());
app.use(express.static(path.join(__dirname, '../dist')));

// Static local repository endpoint manifest
const endpoints = [
  { id: 'repo-core', name: 'fluidmotiontv-oss', path: '/core', status: 'active', telemetry: { requestRate: 42, latencyMs: 12, activeConnections: 3 }, coordinates: [0, 0, 0] },
  { id: 'repo-telemetry', name: 'dragon9-telemetry', path: '/telemetry', status: 'active', telemetry: { requestRate: 18, latencyMs: 8, activeConnections: 2 }, coordinates: [3, 1, -2] },
  { id: 'repo-store', name: 'sovereign-storefront', path: '/store', status: 'syncing', telemetry: { requestRate: 85, latencyMs: 24, activeConnections: 7 }, coordinates: [-3, -1, 2] },
  { id: 'repo-audio', name: '432hz-soundscape', path: '/audio', status: 'active', telemetry: { requestRate: 29, latencyMs: 5, activeConnections: 4 }, coordinates: [-2, 2, -3] }
];

app.get('/api/constellation/endpoints', (req, res) => {
  res.json(endpoints);
});

app.get('/api/constellation/telemetry', (req, res) => {
  const liveTelemetry = {};
  endpoints.forEach(ep => {
    liveTelemetry[ep.id] = {
      requestRate: Math.floor(ep.telemetry.requestRate + (Math.random() * 10 - 5)),
      latencyMs: Math.max(2, Math.floor(ep.telemetry.latencyMs + (Math.random() * 4 - 2))),
      activeConnections: ep.telemetry.activeConnections
    };
  });
  res.json(liveTelemetry);
});

// WebSocket live packet telemetry stream
wss.on('connection', (ws) => {
  console.log('[Constellation WS] Client connected to telemetry stream.');
  
  const interval = setInterval(() => {
    const packet = {
      timestamp: Date.now(),
      metrics: endpoints.map(ep => ({
        id: ep.id,
        requestRate: Math.floor(ep.telemetry.requestRate + (Math.random() * 12 - 6)),
        status: ep.status
      }))
    };
    ws.send(JSON.stringify(packet));
  }, 2000);

  ws.on('close', () => {
    clearInterval(interval);
    console.log('[Constellation WS] Client disconnected.');
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Constellation Server] Running on http://0.0.0.0:${PORT}`);
});
