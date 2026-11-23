import { useState, useEffect } from 'react';

const PLAYLIST = [
  {
    id: 'uA11RKlXTAw',
    title: 'Children of Smoke Vol. 3',
    artist: 'STILLFORMS',
    duration: '3:42',
    thumbnail: 'https://i.ytimg.com/vi/uA11RKlXTAw/hqdefault.jpg',
    tags: ['West Coast', 'Cypress Hill Style'],
  },
  {
    id: 'dQw4w9WgXcQ',
    title: 'Never Gonna Give You Up',
    artist: 'Rick Astley',
    duration: '3:32',
    thumbnail: 'https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg',
    tags: ['Classic', 'Vibe'],
  },
  {
    id: 'fJ9rUzIMcZQ',
    title: 'Bohemian Rhapsody',
    artist: 'Queen',
    duration: '5:55',
    thumbnail: 'https://i.ytimg.com/vi/fJ9rUzIMcZQ/hqdefault.jpg',
    tags: ['Legendary', 'Chill'],
  },
];

const NOW_PLAYING = PLAYLIST[0];

export default function MarijuanaMusicChannel() {
  const [activeTrack, setActiveTrack] = useState(NOW_PLAYING);
  const [playing, setPlaying] = useState(false);
  const [viewerCount, setViewerCount] = useState(420);

  useEffect(() => {
    const interval = setInterval(() => {
      setViewerCount((v) => v + Math.floor(Math.random() * 7) - 3);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto bg-[#0a0a1a] rounded-2xl p-5 border border-[#2d5016] shadow-[0_0_40px_rgba(45,80,22,0.25)] font-mono text-[#7cb342]">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-[#7cb342] rounded-full shadow-[0_0_12px_#7cb342] animate-pulse" />
          <span className="text-[11px] text-[#558b2f] uppercase tracking-[2px]">
            Module 10 // Marijuana Music Channel
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[#7cb342] border border-[#7cb342]/40 px-2 py-0.5 rounded">
            🔴 LIVE
          </span>
          <span className="text-[10px] text-[#558b2f]">
            {viewerCount} tuning in
          </span>
        </div>
      </div>

      {/* Main Player */}
      <div className="relative rounded-xl overflow-hidden border border-[#1b5e20] mb-5 bg-black">
        {playing ? (
          <div className="relative pt-[56.25%]">
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${activeTrack.id}?autoplay=1`}
              title={activeTrack.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="relative pt-[56.25%]">
            <img
              src={activeTrack.thumbnail}
              alt={activeTrack.title}
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a1a] via-transparent to-transparent" />
            <button
              onClick={() => setPlaying(true)}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-20 h-20 bg-[#7cb342]/90 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(124,179,66,0.5)] hover:scale-110 transition-transform cursor-pointer"
            >
              <span className="text-white text-3xl ml-1">▶</span>
            </button>
            <div className="absolute bottom-4 left-4 right-4">
              <h3 className="text-lg text-white font-bold">{activeTrack.title}</h3>
              <p className="text-sm text-[#7cb342]">{activeTrack.artist} • {activeTrack.duration}</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-4 gap-2 mb-5">
        <button
          onClick={() => setPlaying(!playing)}
          className="bg-[#7cb342]/15 border border-[#7cb342]/40 text-[#7cb342] py-2.5 rounded-lg text-[11px] uppercase tracking-wider hover:bg-[#7cb342]/25 transition-colors cursor-pointer"
        >
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          onClick={() => setPlaying(false)}
          className="bg-[#558b2f]/15 border border-[#558b2f]/40 text-[#558b2f] py-2.5 rounded-lg text-[11px] uppercase tracking-wider hover:bg-[#558b2f]/25 transition-colors cursor-pointer"
        >
          ⏏ Stop
        </button>
        <button
          className="bg-[#33691e]/15 border border-[#33691e]/40 text-[#aed581] py-2.5 rounded-lg text-[11px] uppercase tracking-wider hover:bg-[#33691e]/25 transition-colors cursor-pointer"
        >
          🔊 88%
        </button>
        <button
          className="bg-[#2e7d32]/15 border border-[#2e7d32]/40 text-[#81c784] py-2.5 rounded-lg text-[11px] uppercase tracking-wider hover:bg-[#2e7d32]/25 transition-colors cursor-pointer"
        >
          📻 Broadcast
        </button>
      </div>

      {/* Playlist */}
      <div className="bg-[#0f0f1a] rounded-lg border border-[#1b5e20]/50 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#1b5e20]/30 flex justify-between items-center">
          <span className="text-[10px] text-[#558b2f] uppercase tracking-[2px]">Up Next</span>
          <span className="text-[10px] text-[#33691e]">{PLAYLIST.length} tracks</span>
        </div>
        <div className="divide-y divide-[#1b5e20]/20">
          {PLAYLIST.map((track, idx) => (
            <button
              key={track.id}
              onClick={() => { setActiveTrack(track); setPlaying(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors cursor-pointer ${
                activeTrack.id === track.id
                  ? 'bg-[#7cb342]/10'
                  : 'hover:bg-[#1b5e20]/10'
              }`}
            >
              <span className="text-[11px] text-[#558b2f] w-5">{idx + 1}</span>
              <img src={track.thumbnail} alt="" className="w-12 h-9 object-cover rounded opacity-70" />
              <div className="flex-1 min-w-0">
                <div className={`text-[12px] truncate ${activeTrack.id === track.id ? 'text-[#7cb342] font-bold' : 'text-[#ccc]'}`}>
                  {track.title}
                </div>
                <div className="text-[10px] text-[#558b2f]">{track.artist}</div>
              </div>
              <span className="text-[10px] text-[#33691e]">{track.duration}</span>
              {activeTrack.id === track.id && (
                <span className="text-[10px] text-[#7cb342]">▶</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 text-center">
        <span className="text-[10px] text-[#33691e] uppercase tracking-[3px]">
          🌿 Fluid Motion of the Future • Stay Elevated
        </span>
      </div>
    </div>
  );
}
