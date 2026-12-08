import React, { useState, useRef, useEffect } from 'react';
import { Eye, ThumbsUp, Camera, Video, Sparkles, Layers, Sliders, ShieldCheck } from 'lucide-react';

interface ARBeachOverlayProps {
  onPassTreasureTest: (title: string, type: string, desc: string) => void;
}

interface OverlayItem {
  id: string;
  name: string;
  category: string;
  votes: number;
  description: string;
}

const INITIAL_OVERLAYS: OverlayItem[] = [
  { id: '1', name: 'CYBER SUNSET GRID 20%', category: 'SOLAR HUD', votes: 1404, description: 'Geometric sunburst & tide vectors tuned for Port Waikato' },
  { id: '2', name: 'PEE DUB NODE MAP', category: 'GEO SPATIAL', votes: 912, description: 'Coastal node coordinates & black sand wave telemetry' },
  { id: '3', name: 'MARINE BIO-GRID GAUGE', category: 'SURF TELEMETRY', votes: 680, description: 'Swell frequency & tide alignment radar HUD' },
];

export const ARBeachOverlay: React.FC<ARBeachOverlayProps> = ({ onPassTreasureTest }) => {
  const [overlays, setOverlays] = useState<OverlayItem[]>(INITIAL_OVERLAYS);
  const [activeOverlayId, setActiveOverlayId] = useState<string>('1');
  const [opacity, setOpacity] = useState<number>(20); // 20% default opacity requirement!
  const [useCameraFeed, setUseCameraFeed] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const activeOverlay = overlays.find((o) => o.id === activeOverlayId) || overlays[0];

  const handleVote = (id: string) => {
    setOverlays((prev) =>
      prev.map((o) => (o.id === id ? { ...o, votes: o.votes + 1 } : o))
    );
  };

  // Handle webcam feed activation
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (useCameraFeed) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        })
        .catch((err) => {
          console.log('Camera permission denied or unavailable, using beach backdrop');
          setUseCameraFeed(false);
        });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [useCameraFeed]);

  return (
    <div className="space-y-8">
      {/* Studio Header */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
            AR BEACH OVERLAY STUDIO
          </h2>
          <p className="text-xs font-mono text-[#00E5FF] mt-1">
            20% Opacity Translucent Cyber-Coastal HUD · Community Voted (Zero Currency)
          </p>
        </div>

        {/* Toggle Camera Stream vs Sunset Canvas */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setUseCameraFeed(!useCameraFeed)}
            className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold flex items-center gap-2 transition-all ${
              useCameraFeed
                ? 'bg-[#00FF88] text-black shadow-[0_0_15px_rgba(0,255,136,0.4)]'
                : 'bg-[#161616] hover:bg-[#222] border border-[#333] text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>{useCameraFeed ? 'WEBCAM FEED ACTIVE' : 'USE WEBCAM FEED'}</span>
          </button>
        </div>
      </div>

      {/* Main Viewport Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* AR Viewport Window */}
        <div className="lg:col-span-8 flex flex-col items-center justify-center bg-[#050505] border-2 border-[#262626] rounded-2xl p-4 lg:p-6 shadow-2xl relative overflow-hidden">
          {/* Opacity Slider Control */}
          <div className="w-full flex items-center justify-between gap-4 mb-4 pb-3 border-b border-[#262626]">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-[#00E5FF]" />
              <span className="text-xs font-mono text-neutral-400 font-bold uppercase">HUD OPACITY:</span>
              <span className="text-sm font-mono font-bold text-[#00E5FF]">{opacity}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="50"
              value={opacity}
              onChange={(e) => setOpacity(parseInt(e.target.value))}
              className="w-48 accent-[#00E5FF] cursor-pointer"
            />
          </div>

          {/* AR Camera / Video Display Box */}
          <div className="w-full aspect-video bg-black rounded-xl border-2 border-[#333] relative overflow-hidden flex items-center justify-center shadow-2xl">
            {useCameraFeed ? (
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            ) : (
              /* Fallback High-Res Port Waikato Beach Sunset Canvas Backdrop */
              <div className="w-full h-full bg-gradient-to-t from-[#050505] via-[#240e02] to-[#f27d26]/40 relative flex items-center justify-center">
                {/* Simulated Ocean Sunburst */}
                <div className="w-48 h-48 rounded-full bg-[#F27D26]/60 blur-2xl absolute top-10" />
                <div className="absolute bottom-0 inset-x-0 h-1/2 bg-[#050505]/70 backdrop-blur-xs" />
                <span className="absolute bottom-4 left-4 text-xs font-mono text-neutral-400">
                  PORT WAIKATO BAR · SIMULATED BEACH SWELL BACKDROP
                </span>
              </div>
            )}

            {/* 20% OPACITY TRANSLUCENT AR OVERLAY LAYER */}
            <div
              className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6 transition-opacity duration-300"
              style={{ opacity: opacity / 100 }}
            >
              {/* Top HUD Telemetry Header */}
              <div className="flex justify-between items-start border-b border-[#00E5FF]/60 pb-2">
                <div>
                  <div className="text-xs font-mono font-bold text-[#00E5FF] tracking-widest">
                    PEE DUB AR NODE // {activeOverlay.category}
                  </div>
                  <div className="text-[10px] font-mono text-[#00FF88]">
                    LAT: 37.3881° S · LON: 174.7214° E
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-mono font-extrabold text-[#FFD700]">
                    D9 APEX SYNC 100%
                  </div>
                  <div className="text-[10px] font-mono text-[#00E5FF]">OPACITY: {opacity}%</div>
                </div>
              </div>

              {/* Center Cyber Reticle / Grid */}
              <div className="self-center my-auto flex flex-col items-center justify-center relative">
                {activeOverlayId === '1' && (
                  <div className="w-64 h-64 border border-[#F27D26]/80 rounded-full flex items-center justify-center relative animate-spin" style={{ animationDuration: '40s' }}>
                    <div className="w-48 h-48 border border-dashed border-[#00FF88] rounded-full flex items-center justify-center">
                      <div className="w-32 h-32 border border-[#00E5FF] rounded-full" />
                    </div>
                  </div>
                )}
                {activeOverlayId === '2' && (
                  <div className="w-80 h-48 border-2 border-[#00E5FF] rounded-xl p-3 flex flex-col justify-between bg-black/30">
                    <div className="flex justify-between text-[10px] font-mono text-[#00E5FF]">
                      <span>BARRIER BAR: ACTIVE</span>
                      <span>SWELL: 1.8M @ 12S</span>
                    </div>
                    <div className="text-center text-xs font-mono font-bold text-[#FFD700]">
                      PEE DUB NODE BEACON ONLINE
                    </div>
                  </div>
                )}
                {activeOverlayId === '3' && (
                  <div className="w-72 h-72 border border-[#00FF88] rounded-full p-4 relative flex items-center justify-center">
                    <div className="w-full h-0.5 bg-[#00FF88]/60 absolute" />
                    <div className="h-full w-0.5 bg-[#00FF88]/60 absolute" />
                    <div className="text-xs font-mono text-[#00FF88] font-bold z-10 bg-black/80 px-2 py-1 rounded">
                      BIO-GRID SCAN OK
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Telemetry Footer */}
              <div className="flex justify-between items-end border-t border-[#00E5FF]/60 pt-2 text-[10px] font-mono text-[#00E5FF]">
                <span>TIDE: HIGH INCOMING (88%)</span>
                <span>FLUID MOTION FUTURE v9.0</span>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="w-full flex items-center justify-between gap-4 mt-5 pt-4 border-t border-[#262626]">
            <span className="text-xs font-mono text-neutral-400">
              CURRENT OVERLAY: <strong className="text-white">{activeOverlay.name}</strong>
            </span>

            <button
              onClick={() =>
                onPassTreasureTest(
                  activeOverlay.name,
                  'AR Beach Overlay',
                  `Deployed a community-voted ${opacity}% opacity AR beach HUD overlay for Port Waikato!`
                )
              }
              className="bg-[#F27D26] hover:bg-[#e06d19] text-black px-4 py-2.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shadow-[0_0_15px_rgba(242,125,38,0.3)]"
            >
              <Sparkles className="w-4 h-4" />
              <span>PASS TREASURE TEST 🤙</span>
            </button>
          </div>
        </div>

        {/* Community Overlay Voting & Selection Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#111] border border-[#262626] rounded-2xl p-5">
            <h3 className="font-extrabold text-sm text-white uppercase font-heading mb-1">
              COMMUNITY-VOTED OVERLAYS
            </h3>
            <p className="text-xs text-neutral-400 font-mono mb-4">
              Zero currency · Hype votes only · Curated for Pee Dub surfers
            </p>

            <div className="space-y-3">
              {overlays.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setActiveOverlayId(item.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    activeOverlayId === item.id
                      ? 'border-[#00E5FF] bg-[#161616] shadow-[0_0_15px_rgba(0,229,255,0.15)]'
                      : 'border-[#262626] bg-[#080808] hover:border-neutral-600'
                  }`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <span className="font-bold text-xs text-white font-mono uppercase">{item.name}</span>
                    <span className="text-[10px] font-mono text-[#00FF88] bg-[#00FF88]/10 px-2 py-0.5 rounded border border-[#00FF88]/30">
                      {item.category}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-400 font-mono mb-3">{item.description}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-[#222]">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleVote(item.id);
                      }}
                      className="bg-[#161616] hover:bg-[#222] border border-[#333] text-[#00FF88] px-3 py-1 rounded text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{item.votes} HYPE VOTES</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
