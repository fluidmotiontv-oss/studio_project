const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const { exec } = require('child_process');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname)));
app.use(express.json());

app.use('/audio', express.static('/home/tim/studio_project/radio from kimi gemi/stillformsgood/mp3s/'));

let currentTrack = {
  title: "Cybernetic Pulse",
  artist: "Fluid Motion TV",
  albumArt: "",
  genre: "electronic",
  file: "",
  startTime: Date.now(),
  isMuted: false
};

function broadcastTrackUpdate() {
  const payload = JSON.stringify({ 
    ...currentTrack, 
    seekTo: (Date.now() - currentTrack.startTime) / 1000 
  });
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(payload);
    }
  });
}

wss.on('connection', (ws) => {
  const elapsed = (Date.now() - currentTrack.startTime) / 1000;
  ws.send(JSON.stringify({ ...currentTrack, seekTo: elapsed }));
});

app.post('/api/nowplaying', (req, res) => {
  const { title, artist, albumArt, genre, file } = req.body;
  if (title) currentTrack.title = title;
  if (artist) currentTrack.artist = artist;
  if (albumArt) currentTrack.albumArt = albumArt;
  if (genre) currentTrack.genre = genre;
  if (file) currentTrack.file = file;
  
  currentTrack.startTime = Date.now();
  broadcastTrackUpdate();
  res.json({ status: "success", currentTrack });
});

app.post('/api/toggle-mute', (req, res) => {
  currentTrack.isMuted = !currentTrack.isMuted;
  if (currentTrack.isMuted) {
    exec('pkill -STOP mpv || pkill -STOP ffplay');
  } else {
    exec('pkill -CONT mpv || pkill -CONT ffplay');
  }
  broadcastTrackUpdate();
  res.json({ status: "success", isMuted: currentTrack.isMuted });
});

app.post('/api/stop-all', (req, res) => {
  exec('pkill -f launch.sh; pkill -f "node server.js"; pkill -f mpv; pkill -f ffplay');
  res.json({ status: "stopping" });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`[Radio Visualizer Server] Running on http://localhost:${PORT}`);
});
