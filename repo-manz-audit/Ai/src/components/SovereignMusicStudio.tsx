import React, { useState, useEffect, useRef } from 'react';
import { playKick, playSnare, playHiHat, playBassNote, playDubChord, playSurfWaveFX } from '../utils/audioSynth';
import { Music, Play, Square as StopSquare, Sparkles, RefreshCw, Volume2, Sliders, Mic, Heart } from 'lucide-react';

interface SovereignMusicStudioProps {
  onPassTreasureTest: (title: string, type: string, desc: string) => void;
}

const GENRE_PRESETS = [
  { genre: 'Dub/Reggae', minBpm: 75, maxBpm: 85, defaultBpm: 78, desc: 'Deep sub-bass, heavy 3rd beat drop, coastal delay waves' },
  { genre: 'Trip-Hop', minBpm: 85, maxBpm: 100, defaultBpm: 92, desc: 'Atmospheric vinyl warmth, slow hypnotic Port Waikato chill' },
  { genre: 'Funky House', minBpm: 120, maxBpm: 125, defaultBpm: 124, desc: '4-on-the-floor coastal rhythm, energetic sunset bar groove' },
];

export const SovereignMusicStudio: React.FC<SovereignMusicStudioProps> = ({ onPassTreasureTest }) => {
  const [selectedGenreIndex, setSelectedGenreIndex] = useState<number>(0);
  const [bpm, setBpm] = useState<number>(78);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [trackTitle, setTrackTitle] = useState<string>('SUNSET BAR DUB SWELL');

  // 4 Tracks: 0: Kick, 1: Snare, 2: HiHat, 3: Bass/Dub Chord
  const [grid, setGrid] = useState<boolean[][]>([
    [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false], // Kick
    [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false], // Snare
    [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],             // HiHat
    [true, false, false, true, false, false, true, false, true, false, false, true, false, false, true, false],   // Bass/Chord
  ]);

  const [aiLyricHook, setAiLyricHook] = useState<string>(
    'Listen to the tide as it rolls on through / Pee Dub frequency calling me and you!'
  );
  const [aiMentorTip, setAiMentorTip] = useState<string>(
    'Lock into that heavy 78 BPM dub drop and let the delay waves carry the flow.'
  );
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);

  const currentGenre = GENRE_PRESETS[selectedGenreIndex];

  const handleSelectGenre = (idx: number) => {
    setSelectedGenreIndex(idx);
    setBpm(GENRE_PRESETS[idx].defaultBpm);
  };

  const toggleCell = (trackIdx: number, stepIdx: number) => {
    setGrid((prev) => {
      const copy = prev.map((row) => [...row]);
      copy[trackIdx][stepIdx] = !copy[trackIdx][stepIdx];
      return copy;
    });
  };

  // Step Sequencer Loop Engine
  useEffect(() => {
    if (isPlaying) {
      const intervalMs = (60 / bpm / 4) * 1000;
      timerRef.current = window.setInterval(() => {
        setCurrentStep((prev) => {
          const next = (prev + 1) % 16;
          // Play active sounds for next step
          if (grid[0][next]) playKick();
          if (grid[1][next]) playSnare();
          if (grid[2][next]) playHiHat();
          if (grid[3][next]) {
            if (selectedGenreIndex === 0) playDubChord();
            else if (selectedGenreIndex === 1) playBassNote(55, 0.4);
            else playBassNote(82, 0.2);
          }
          return next;
        });
      }, intervalMs);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, bpm, grid, selectedGenreIndex]);

  const handleFetchAiBeatIdea = async () => {
    setIsAiLoading(true);
    try {
      const res = await fetch('/api/gemini/beat-idea', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ genre: currentGenre.genre, bpm }),
      });
      const data = await res.json();
      if (data.data) {
        setTrackTitle(data.data.title || 'SOVEREIGN COASTAL GROOVE');
        setAiLyricHook(data.data.lyricHook || 'Riding high on the Port Waikato bar!');
        setAiMentorTip(data.data.mentorTip || 'Keep that rhythm clean and charged!');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Studio Header */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
            SOVEREIGN MUSIC STUDIO
          </h2>
          <p className="text-xs font-mono text-[#00E5FF] mt-1">
            Dub/Reggae (75–85 BPM) · Trip-Hop (85–100 BPM) · Funky House (120–125 BPM)
          </p>
        </div>

        {/* Play/Stop & BPM Bar */}
        <div className="flex items-center gap-4 bg-[#050505] p-2 rounded-xl border border-[#262626]">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all ${
              isPlaying
                ? 'bg-[#FF007F] text-white shadow-[0_0_20px_rgba(255,0,127,0.5)]'
                : 'bg-[#00FF88] text-black hover:bg-[#00cc6e]'
            }`}
          >
            {isPlaying ? <StopSquare className="w-6 h-6 fill-white" /> : <Play className="w-6 h-6 fill-black ml-1" />}
          </button>

          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-neutral-400" />
            <span className="text-xs font-mono text-neutral-400">BPM:</span>
            <span className="text-sm font-mono font-bold text-white w-8">{bpm}</span>
            <input
              type="range"
              min={currentGenre.minBpm}
              max={currentGenre.maxBpm}
              value={bpm}
              onChange={(e) => setBpm(parseInt(e.target.value))}
              className="w-24 accent-[#00E5FF] cursor-pointer"
            />
          </div>
        </div>
      </div>

      {/* Genre Selector Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {GENRE_PRESETS.map((preset, idx) => (
          <button
            key={preset.genre}
            onClick={() => handleSelectGenre(idx)}
            className={`p-4 rounded-xl border text-left transition-all ${
              selectedGenreIndex === idx
                ? 'border-[#00E5FF] bg-[#161616] shadow-[0_0_15px_rgba(0,229,255,0.2)]'
                : 'border-[#262626] bg-[#080808] hover:border-neutral-600'
            }`}
          >
            <div className="flex justify-between items-center mb-1">
              <span className="font-bold text-sm text-white font-heading uppercase">{preset.genre}</span>
              <span className="text-[10px] font-mono text-[#00E5FF]">
                {preset.minBpm}–{preset.maxBpm} BPM
              </span>
            </div>
            <p className="text-xs text-neutral-400 font-mono mt-1">{preset.desc}</p>
          </button>
        ))}
      </div>

      {/* 16-Step Beat Matrix Grid */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6 space-y-6">
        <div className="flex items-center justify-between">
          <input
            type="text"
            value={trackTitle}
            onChange={(e) => setTrackTitle(e.target.value)}
            className="bg-[#161616] border border-[#333] focus:border-[#00E5FF] text-white px-3 py-1.5 rounded text-sm font-mono font-bold uppercase focus:outline-none"
          />
          <span className="text-xs font-mono text-[#00FF88] uppercase font-bold">
            STEP {currentStep + 1} / 16
          </span>
        </div>

        {/* Grid Tracks */}
        <div className="space-y-3">
          {['1. KICK DRUM', '2. SNARE DRUM', '3. HI-HAT', '4. DUB BASS / CHORD'].map((trackName, trackIdx) => (
            <div key={trackName} className="space-y-1">
              <span className="text-xs font-mono text-neutral-400 font-bold block">{trackName}</span>
              <div className="grid grid-cols-16 gap-1">
                {grid[trackIdx].map((active, stepIdx) => (
                  <button
                    key={stepIdx}
                    onClick={() => toggleCell(trackIdx, stepIdx)}
                    className={`h-12 rounded-md transition-all font-mono text-[10px] flex items-center justify-center ${
                      currentStep === stepIdx && isPlaying
                        ? 'ring-2 ring-white scale-105 z-10'
                        : ''
                    } ${
                      active
                        ? trackIdx === 0
                          ? 'bg-[#F27D26] text-black font-bold shadow-[0_0_8px_rgba(242,125,38,0.5)]'
                          : trackIdx === 1
                          ? 'bg-[#00FF88] text-black font-bold shadow-[0_0_8px_rgba(0,255,136,0.5)]'
                          : trackIdx === 2
                          ? 'bg-[#00E5FF] text-black font-bold shadow-[0_0_8px_rgba(0,229,255,0.5)]'
                          : 'bg-[#FFD700] text-black font-bold shadow-[0_0_8px_rgba(255,215,0,0.5)]'
                        : stepIdx % 4 === 0
                        ? 'bg-[#1c1c1c] border border-[#333]'
                        : 'bg-[#0a0a0a] border border-[#1a1a1a]'
                    }`}
                  >
                    {active ? '●' : ''}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Sound FX Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={() => playSurfWaveFX()}
            className="bg-[#161616] hover:bg-[#222] border border-[#333] text-[#00E5FF] px-4 py-2 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5"
          >
            <Volume2 className="w-4 h-4" />
            <span>TRIGGER SURF WAVE FX 🌊</span>
          </button>

          <button
            onClick={() =>
              onPassTreasureTest(
                trackTitle,
                'Sovereign Beat Track',
                `Composed an epic ${currentGenre.genre} beat at ${bpm} BPM in the Sovereign Music Studio!`
              )
            }
            className="bg-[#F27D26] hover:bg-[#e06d19] text-black px-4 py-2 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shadow-[0_0_15px_rgba(242,125,38,0.3)] ml-auto"
          >
            <Sparkles className="w-4 h-4" />
            <span>PASS TREASURE TEST 🤙</span>
          </button>
        </div>
      </div>

      {/* AI Lyricist & Surf Beat Mentor */}
      <div className="bg-[#111] border-2 border-[#FFD700]/40 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-[#FFD700]" />
            <h3 className="font-extrabold text-sm text-white uppercase font-heading">
              AI LYRICIST & SURF BEAT MENTOR
            </h3>
          </div>
          <button
            onClick={handleFetchAiBeatIdea}
            disabled={isAiLoading}
            className="bg-[#FFD700] hover:bg-[#e0bd00] text-black font-extrabold px-4 py-2 rounded-lg text-xs uppercase flex items-center gap-1.5 transition-transform active:scale-95 disabled:opacity-50"
          >
            {isAiLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'GENERATE SURF LYRICS & RHYTHM TIP'}
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#050505] border border-[#262626] p-4 rounded-xl">
            <span className="text-[10px] font-mono text-[#FFD700] uppercase font-bold block mb-1">
              SURF LYRIC HOOK
            </span>
            <p className="text-sm font-semibold text-white italic">"{aiLyricHook}"</p>
          </div>

          <div className="bg-[#050505] border border-[#262626] p-4 rounded-xl">
            <span className="text-[10px] font-mono text-[#00FF88] uppercase font-bold block mb-1">
              MENTOR RHYTHM TIP
            </span>
            <p className="text-xs font-mono text-neutral-300">{aiMentorTip}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
