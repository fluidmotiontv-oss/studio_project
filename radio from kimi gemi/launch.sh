#!/bin/bash
PROJECT_DIR="/home/tim/studio_project/radio from kimi gemi"
MP3_DIR="$PROJECT_DIR/stillformsgood/mp3s"

echo "[1/3] Updating server-wt.js with audio control & sync routes..."
cat << 'SERVER_EOF' > "$PROJECT_DIR/server-wt.js"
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
  exec('pkill -f launch.sh; pkill -f "node server-wt.js"; pkill -f mpv; pkill -f ffplay');
  res.json({ status: "stopping" });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`[Radio Visualizer Server] Running on http://localhost:${PORT}`);
});
SERVER_EOF

echo "[2/3] Writing control scripts (toggle_mute.sh & stop.sh)..."
cat << 'MUTE_EOF' > "$PROJECT_DIR/toggle_mute.sh"
#!/bin/bash
if pgrep -f "node server-wt.js" > /dev/null; then
  curl -s -X POST http://localhost:3000/api/toggle-mute > /dev/null
  echo "[Fluid Motion TV] Audio playback toggled (Mute / Unmute)."
else
  echo "[Fluid Motion TV] Server offline. Starting station..."
  "/home/tim/studio_project/radio from kimi gemi/launch.sh" &
fi
MUTE_EOF

cat << 'STOP_EOF' > "$PROJECT_DIR/stop.sh"
#!/bin/bash
pkill -f "launch.sh" 2>/dev/null
pkill -f "node server-wt.js" 2>/dev/null
pkill -f "mpv" 2>/dev/null
pkill -f "ffplay" 2>/dev/null
echo "[Fluid Motion TV] All radio processes stopped successfully."
STOP_EOF

chmod +x "$PROJECT_DIR/toggle_mute.sh"
chmod +x "$PROJECT_DIR/stop.sh"

if [ -d "$HOME/Desktop" ]; then
  cp "$PROJECT_DIR/toggle_mute.sh" "$HOME/Desktop/Radio-Toggle.sh"
  cp "$PROJECT_DIR/stop.sh" "$HOME/Desktop/Radio-Stop.sh"
  chmod +x "$HOME/Desktop/Radio-Toggle.sh"
  chmod +x "$HOME/Desktop/Radio-Stop.sh"
fi

echo "[3/3] Restarting server and starting audio engine..."
cd "$PROJECT_DIR"
pkill -f "node server-wt.js" 2>/dev/null
pkill -f "mpv" 2>/dev/null
node server-wt.js &
sleep 2

LOCAL_IP=$(hostname -I | awk '{print $1}')
echo "================================================="
echo " Visualizer active at: http://localhost:3000"
echo " Mobile stream URL:   http://${LOCAL_IP}:3000"
echo "================================================="

while true; do
  shopt -s nullglob
  for file in "$MP3_DIR"/*.{mp3,webm,m4a,wav,flac,mkv}; do
    [ -e "$file" ] || continue
    filename=$(basename "$file")
    title="${filename%.*}"
    
    echo "--> Playing Live: $title"
    
    curl -s -X POST http://localhost:3000/api/nowplaying \
      -H "Content-Type: application/json" \
      -d "{\"title\": \"$title\", \"artist\": \"Fluid Motion TV\", \"genre\": \"electronic\", \"file\": \"$filename\"}" > /dev/null
    
    if command -v mpv &> /dev/null; then
      mpv --no-video "$file"
    elif command -v ffplay &> /dev/null; then
      ffplay -nodisp -autoexit "$file"
    fi
  done
  sleep 1
done
