import { useState } from 'react';

const TRACK = {
  id: 'uA11RKlXTAw',
  title: 'Children of smoke Vol. 3 Gypsies Cypress Hill Style 2026',
  subtitle: 'California Vibes West Coast Rap Music',
  artist: 'STILLFORMS',
  channelUrl: 'https://www.youtube.com/@STILLFORMS',
  thumbnail: 'https://i.ytimg.com/vi/uA11RKlXTAw/hqdefault.jpg',
  tags: ['West Coast', 'Cypress Hill Style', 'Vol. 3'],
  ingested: '2026-08-08',
};

export default function BroadcastCue() {
  const [playing, setPlaying] = useState(false);
  const [queued, setQueued] = useState(false);

  return (
    <div className="w-full max-w-xl mx-auto bg-[#0a0a1a] rounded-2xl p-5 border border-[#333] shadow-[0_0_40px_rgba(233,69,96,0.15)] font-mono text-[#e94560]">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 bg-[#e94560] rounded-full shadow-[0_0_10px_#e94560] animate-pulse" />
          <span className="text-[11px] text-[#888] uppercase tracking-[2px]">
            Module 09 // Broadcast Cue
          </span>
        </div>
        <span className="text-[10px] text-[#4ecca3] border border-[#4ecca3] px-2 py-0.5 rounded">
          LIVE
        </span>
      </div>

      <div className="relative rounded-xl overflow-hidden border border-[#222] mb-4 bg-black">
        {playing ? (
          <div className="relative pt-[56.25%]">
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${TRACK.id}?autoplay=1`}
              title={TRACK.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        ) : (
          <div className="relative pt-[56.25%]">
            <img
              src={TRACK.thumbnail}
              alt={TRACK.title}
              className="absolute inset-0 w-full h-full object-cover opacity-70"
            />
            <button
              onClick={() => setPlaying(true)}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-[#e94560]/90 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(233,69,96,0.5)] hover:scale-110 transition-transform cursor-pointer"
            >
              <span className="text-white text-2xl ml-1">▶</span>
            </button>
            <div className="absolute bottom-2 right-3 bg-black/80 px-2 py-0.5 rounded text-[11px] text-white">
              YouTube Embed
            </div>
          </div>
        )}
        <div className="p-4">
          <h3 className="text-[15px] text-white font-bold leading-tight mb-1">
            {TRACK.title}
          </h3>
          <p className="text-xs text-[#888] mb-3">
            {TRACK.subtitle} // {TRACK.artist}
          </p>
          <div className="flex gap-2 flex-wrap">
            {TRACK.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] text-[#e94560] border border-[#e94560]/40 px-2.5 py-1 rounded-full"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-4">
        <button
          onClick={() => setPlaying(!playing)}
          className="bg-[#e94560]/15 border border-[#e94560]/40 text-[#e94560] py-2.5 rounded-lg text-[11px] uppercase tracking-wider hover:bg-[#e94560]/25 transition-colors cursor-pointer"
        >
          {playing ? '⏸ Pause' : '▶ Play'}
        </button>
        <button
          onClick={() => setPlaying(false)}
          className="bg-[#4ecca3]/15 border border-[#4ecca3]/40 text-[#4ecca3] py-2.5 rounded-lg text-[11px] uppercase tracking-wider hover:bg-[#4ecca3]/25 transition-colors cursor-pointer"
        >
          ⏏ Eject
        </button>
        <button
          onClick={() => setQueued(!queued)}
          className={`py-2.5 rounded-lg text-[11px] uppercase tracking-wider transition-colors cursor-pointer border ${
            queued
              ? 'bg-[#ffc107]/25 border-[#ffc107]/60 text-[#ffc107]'
              : 'bg-[#ffc107]/15 border-[#ffc107]/40 text-[#ffc107]'
          }`}
        >
          {queued ? '✓ Queued' : '📡 Queue'}
        </button>
      </div>

      <div className="bg-[#0f0f1a] rounded-lg p-3 border border-[#222]">
        <div className="text-[10px] text-[#555] uppercase tracking-[2px] mb-2">
          Track Metadata
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[11px]">
          <span className="text-[#666]">Video ID:</span>
          <span className="text-[#4ecca3]">{TRACK.id}</span>
          <span className="text-[#666]">Channel:</span>
          <a
            href={TRACK.channelUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[#ccc] hover:text-[#e94560] transition-colors"
          >
            @{TRACK.artist}
          </a>
          <span className="text-[#666]">Source:</span>
          <span className="text-[#ccc]">YouTube</span>
          <span className="text-[#666]">Ingested:</span>
          <span className="text-[#ccc]">{TRACK.ingested}</span>
        </div>
      </div>
    </div>
  );
}
