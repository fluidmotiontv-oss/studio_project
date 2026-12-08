import React, { useState, useEffect, useRef } from 'react';
import { RadioTrack } from '../types';
import { RadioSynthStream } from '../utils/audioSynth';
import { Radio, Play, Pause, Share2, MessageSquare, Volume2, Signal, Disc, Sparkles, Check, Music2, Video, Heart } from 'lucide-react';

interface D9RadioReelsVaultProps {
  onPassTreasureTest: (title: string, type: string, desc: string) => void;
}

const DEFAULT_TRACKS: RadioTrack[] = [
  {
    id: '1',
    title: 'PEE DUB SUNSET BAR DUB',
    artist: 'KIMI × TIMI',
    bpm: 78,
    genre: 'Dub / Reggae',
    duration: '03:42',
    isLive: true,
    status: 'ON AIR',
    plays: 1404,
    likes: 512,
  },
  {
    id: '2',
    title: 'PORT WAIKATO HIGH TIDE FLOW',
    artist: 'STUDIO AI SESSIONS',
    bpm: 92,
    genre: 'Trip-Hop Coastal',
    duration: '04:15',
    isLive: false,
    status: 'ON AIR',
    plays: 980,
    likes: 342,
  },
  {
    id: '3',
    title: 'FLUID MOTION OVERDRIVE',
    artist: 'PEE DUB ALL-STARS',
    bpm: 124,
    genre: 'Funky House',
    duration: '05:08',
    isLive: false,
    status: 'ON AIR',
    plays: 2150,
    likes: 890,
  },
];

export const D9RadioReelsVault: React.FC<D9RadioReelsVaultProps> = ({ onPassTreasureTest }) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [activeStep, setActiveStep] = useState<number>(0);
  const [customMp3Url, setCustomMp3Url] = useState<string>('');
  const [copiedToast, setCopiedToast] = useState<boolean>(false);
  const [likesCount, setLikesCount] = useState<number>(DEFAULT_TRACKS[0].likes);
  const synthRef = useRef<RadioSynthStream | null>(null);

  const currentTrack = DEFAULT_TRACKS[currentTrackIndex];

  useEffect(() => {
    synthRef.current = new RadioSynthStream();
    return () => {
      if (synthRef.current) {
        synthRef.current.stop();
      }
    };
  }, []);

  const togglePlay = () => {
    if (!synthRef.current) return;
    if (isPlaying) {
      synthRef.current.stop();
      setIsPlaying(false);
    } else {
      synthRef.current.start((step) => {
        setActiveStep(step);
      });
      setIsPlaying(true);
    }
  };

  const handleShareSignal = async () => {
    const shareText = `Ride the signal on D9 RADIO — KIMI × TIMI (Port Waikato Node, Pee Dub)! 🌊 Track: ${currentTrack.title}`;
    const shareUrl = window.location.href;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'D9 RADIO — KIMI × TIMI',
          text: shareText,
          url: shareUrl,
        });
        return;
      } catch (err) {}
    }

    // Fallback to clipboard
    navigator.clipboard.writeText(`${shareText} ${shareUrl}`);
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2500);
  };

  const handleTextIt = () => {
    const smsBody = encodeURIComponent(
      `Check out D9 RADIO — KIMI × TIMI live at Port Waikato (Pee Dub)! 🤙 ${currentTrack.title}: ${window.location.href}`
    );
    window.location.href = `sms:?body=${smsBody}`;
  };

  return (
    <div className="space-y-8">
      {/* 1. VIRAL RELEASE HEADER: "D9 RADIO — KIMI × TIMI" */}
      <div className="bg-[#111] border-2 border-[#00FF88]/50 rounded-2xl p-6 lg:p-8 shadow-[0_0_30px_rgba(0,255,136,0.15)] relative overflow-hidden">
        {/* Animated Background Pulse */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#00FF88]/5 rounded-full blur-3xl pointer-events-none" />

        {/* Top Status Strip */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-[#262626]">
          <div className="flex items-center gap-3">
            {/* LIVE Badge */}
            <div className="flex items-center gap-2 bg-[#00FF88]/15 border border-[#00FF88] text-[#00FF88] px-3 py-1 rounded-full text-xs font-mono font-bold animate-neon-glow">
              <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-ping" />
              <span>LIVE ON AIR</span>
            </div>
            <span className="text-xs font-mono text-neutral-400">
              FREQ: <span className="text-white font-bold">1404.9 MHz (PEE DUB NODE)</span>
            </span>
          </div>

          {/* Status Strip: ON AIR / AWAITING MP3 LINK */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400 uppercase">STATUS:</span>
            <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-[#161616] border border-[#333] text-[#00E5FF]">
              {customMp3Url ? 'CUSTOM MP3 LINK LOADED' : 'ON AIR — KIMI × TIMI TRANSMITTING'}
            </span>
          </div>
        </div>

        {/* Main Radio Dial & Track Info Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Big Interactive Play Dial */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center">
            <div className="relative group cursor-pointer" onClick={togglePlay}>
              {/* Outer Rotating Neon Dial */}
              <div
                className={`w-52 h-52 lg:w-64 lg:h-64 rounded-full border-4 border-[#00FF88] flex items-center justify-center p-4 transition-all ${
                  isPlaying ? 'shadow-[0_0_40px_rgba(0,255,136,0.5)] scale-105' : 'hover:scale-102 hover:border-[#00E5FF]'
                }`}
                style={{
                  transform: isPlaying ? `rotate(${activeStep * 22.5}deg)` : 'rotate(0deg)',
                  transition: 'transform 0.15s ease-out',
                }}
              >
                {/* Inner Disc Core */}
                <div className="w-full h-full rounded-full bg-[#050505] border-2 border-[#262626] flex items-center justify-center relative overflow-hidden">
                  <Disc className={`w-28 h-28 text-[#F27D26] ${isPlaying ? 'animate-spin' : ''}`} />
                  
                  {/* Play / Pause Overlay Button */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/20 transition-colors">
                    <div className="w-16 h-16 rounded-full bg-[#F27D26] text-black flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                      {isPlaying ? <Pause className="w-8 h-8 fill-black" /> : <Play className="w-8 h-8 fill-black ml-1" />}
                    </div>
                  </div>
                </div>
              </div>

              {/* Dial Angle Indicator Tag */}
              <div className="text-center mt-3 font-mono text-xs text-neutral-400">
                CLICK DIAL TO {isPlaying ? 'PAUSE SIGNAL' : 'TRANSMIT LIVE SIGNAL'} 🤙
              </div>
            </div>
          </div>

          {/* Track Details & Action Buttons */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="text-xs font-mono text-[#F27D26] tracking-widest uppercase mb-1">
                VIRAL RELEASE MODULE // D9 RADIO
              </div>
              <h2 className="text-2xl lg:text-3xl font-black font-heading text-white tracking-wide">
                D9 RADIO — KIMI × TIMI
              </h2>
              <div className="text-lg font-bold text-[#00FF88] font-mono mt-1">
                {currentTrack.title}
              </div>
              <p className="text-xs text-neutral-400 font-mono mt-2">
                GENRE: {currentTrack.genre} · TEMPO: {currentTrack.bpm} BPM · LOCATION: Port Waikato Bar, Pee Dub
              </p>
            </div>

            {/* Step Sequencer Visualizer Bar */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] font-mono text-neutral-400">
                <span>SYNTH WAVEFORM BEAT SIGNAL</span>
                <span>STEP {activeStep + 1} / 16</span>
              </div>
              <div className="grid grid-cols-16 gap-1 h-8 bg-[#050505] p-1.5 rounded-lg border border-[#262626]">
                {Array.from({ length: 16 }).map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-full rounded transition-all ${
                      activeStep === idx && isPlaying
                        ? 'bg-[#00FF88] shadow-[0_0_8px_#00FF88]'
                        : idx % 4 === 0
                        ? 'bg-[#F27D26]/40'
                        : 'bg-[#1a1a1a]'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Custom MP3 / Stream Link Input */}
            <div className="space-y-1">
              <label className="text-xs font-mono text-neutral-400 uppercase font-semibold">
                Direct Stream / Custom Audio URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customMp3Url}
                  onChange={(e) => setCustomMp3Url(e.target.value)}
                  placeholder="Paste audio URL (e.g., https://.../wave.mp3)"
                  className="flex-1 bg-[#161616] border border-[#333] focus:border-[#00FF88] text-white px-3 py-2 rounded-lg text-xs font-mono focus:outline-none"
                />
                <button
                  onClick={() => setCustomMp3Url('https://actions.google.com/sounds/v1/water/ocean_waves.ogg')}
                  className="bg-[#1c1c1c] hover:bg-[#262626] border border-[#333] text-neutral-300 px-3 py-2 rounded-lg text-xs font-mono whitespace-nowrap"
                >
                  Load Sea Loop
                </button>
              </div>
            </div>

            {/* Share & Text Buttons Bar */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={handleShareSignal}
                className="flex-1 bg-[#F27D26] hover:bg-[#e06d19] text-black font-extrabold py-3 px-4 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(242,125,38,0.3)] transition-transform active:scale-95"
              >
                {copiedToast ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                <span>{copiedToast ? 'SIGNAL COPIED TO CLIPBOARD!' : 'SHARE THE SIGNAL'}</span>
              </button>

              <button
                onClick={handleTextIt}
                className="bg-[#00E5FF] hover:bg-[#00b8cc] text-black font-extrabold py-3 px-5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(0,229,255,0.3)] transition-transform active:scale-95"
              >
                <MessageSquare className="w-4 h-4" />
                <span>TEXT IT 📱</span>
              </button>

              <button
                onClick={() => setLikesCount((prev) => prev + 1)}
                className="bg-[#161616] hover:bg-[#222] border border-[#333] text-[#FF007F] font-bold py-3 px-4 rounded-lg text-xs flex items-center gap-1.5 transition-colors"
              >
                <Heart className="w-4 h-4 fill-[#FF007F]" />
                <span>{likesCount}</span>
              </button>

              <button
                onClick={() =>
                  onPassTreasureTest(
                    currentTrack.title,
                    'D9 Radio Signal',
                    'Guest passed the Treasure Test by transmitting high-energy radio signals from Port Waikato!'
                  )
                }
                className="bg-[#FFD700]/20 hover:bg-[#FFD700]/30 border border-[#FFD700] text-[#FFD700] font-bold py-3 px-4 rounded-lg text-xs font-mono flex items-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>TREASURE TEST 🏆</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. REELS & AUDIO VAULT BROWSER */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-black font-heading text-white tracking-wide uppercase">
              PEE DUB REELS & AUDIO VAULT
            </h3>
            <p className="text-xs font-mono text-neutral-400 mt-0.5">
              Sovereign coastal release archives · Port Waikato node recordings
            </p>
          </div>
          <div className="text-xs font-mono text-[#00FF88] bg-[#00FF88]/10 border border-[#00FF88]/30 px-3 py-1.5 rounded-md">
            {DEFAULT_TRACKS.length} REELS VAULTED
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {DEFAULT_TRACKS.map((track, idx) => (
            <div
              key={track.id}
              onClick={() => {
                setCurrentTrackIndex(idx);
                if (!isPlaying) togglePlay();
              }}
              className={`p-4 rounded-xl border transition-all cursor-pointer ${
                currentTrackIndex === idx
                  ? 'border-[#00FF88] bg-[#161616] shadow-[0_0_15px_rgba(0,255,136,0.15)]'
                  : 'border-[#262626] bg-[#080808] hover:border-neutral-600'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-mono font-bold text-[#F27D26] uppercase">
                  {track.genre}
                </span>
                <span className="text-[10px] font-mono text-neutral-400">
                  {track.duration}
                </span>
              </div>
              <h4 className="font-bold text-sm text-white font-heading truncate mb-1">
                {track.title}
              </h4>
              <p className="text-xs text-neutral-400 font-mono mb-3">{track.artist}</p>

              <div className="flex items-center justify-between text-xs font-mono pt-3 border-t border-[#222]">
                <div className="flex items-center gap-1 text-[#00E5FF]">
                  <Play className="w-3.5 h-3.5" />
                  <span>{track.plays} STREAMS</span>
                </div>
                <span className="text-neutral-400">{track.bpm} BPM</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
