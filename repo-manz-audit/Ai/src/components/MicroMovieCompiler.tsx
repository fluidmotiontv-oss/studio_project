import React, { useState } from 'react';
import { Film, Play, Sparkles, Download, Layers, Music, Video, Plus, Check } from 'lucide-react';

interface MicroMovieCompilerProps {
  onPassTreasureTest: (title: string, type: string, desc: string) => void;
}

export const MicroMovieCompiler: React.FC<MicroMovieCompilerProps> = ({ onPassTreasureTest }) => {
  const [movieTitle, setMovieTitle] = useState<string>('PEE DUB COASTAL REEL #1');
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '16:9'>('9:16');
  const [selectedBeat, setSelectedBeat] = useState<string>('SUNSET BAR DUB (78 BPM)');
  const [selectedVector, setSelectedVector] = useState<string>('PEE DUB NEON WAVE');
  const [transitionEffect, setTransitionEffect] = useState<'CYBER_FADE' | 'WAVE_WIPE' | 'NEON_FLASH'>('CYBER_FADE');
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  return (
    <div className="space-y-8">
      {/* Studio Header */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
            MICRO-MOVIE REEL COMPILER
          </h2>
          <p className="text-xs font-mono text-[#FF007F] mt-1">
            Assemble Vector Art + Dub Beats + Surf Captions into Sovereign Reels
          </p>
        </div>

        {/* Export & Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className="bg-[#00FF88] hover:bg-[#00cc6e] text-black font-extrabold px-4 py-2.5 rounded-lg text-xs font-mono flex items-center gap-1.5 shadow-[0_0_15px_rgba(0,255,136,0.3)]"
          >
            <Play className="w-4 h-4 fill-black" />
            <span>{isPlaying ? 'PAUSE PREVIEW' : 'PLAY REEL PREVIEW'}</span>
          </button>

          <button
            onClick={() =>
              onPassTreasureTest(
                movieTitle,
                'Micro-Movie Reel',
                `Compiled a sovereign ${aspectRatio} micro-movie reel with ${transitionEffect} transitions!`
              )
            }
            className="bg-[#F27D26] hover:bg-[#e06d19] text-black px-4 py-2.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shadow-[0_0_15px_rgba(242,125,38,0.3)]"
          >
            <Sparkles className="w-4 h-4" />
            <span>PASS TREASURE TEST 🤙</span>
          </button>
        </div>
      </div>

      {/* Compiler Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Reel Display Viewport */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#050505] border-2 border-[#262626] rounded-2xl p-6 shadow-2xl relative">
          <div className="w-full mb-4 flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400 uppercase font-semibold">Reel Title:</span>
            <input
              type="text"
              value={movieTitle}
              onChange={(e) => setMovieTitle(e.target.value)}
              className="flex-1 bg-[#161616] border border-[#333] focus:border-[#FF007F] text-white px-3 py-1.5 rounded text-xs font-mono font-bold uppercase focus:outline-none"
            />
          </div>

          {/* Reel Preview Player */}
          <div
            className={`border-2 border-[#333] rounded-xl shadow-2xl overflow-hidden bg-black relative flex flex-col justify-between p-4 transition-all ${
              isPlaying ? 'border-[#FF007F] shadow-[0_0_30px_rgba(255,0,127,0.3)]' : ''
            }`}
            style={{
              width: '100%',
              maxWidth: aspectRatio === '9:16' ? '320px' : '480px',
              aspectRatio: aspectRatio === '9:16' ? '9/16' : '16/9',
            }}
          >
            {/* Animated Canvas Layer */}
            <div className="absolute inset-0 bg-gradient-to-tr from-[#050505] via-[#240e02] to-[#f27d26]/40 flex items-center justify-center">
              <div
                className={`w-40 h-40 rounded-full border-4 border-[#00FF88] flex items-center justify-center ${
                  isPlaying ? 'animate-spin' : ''
                }`}
                style={{ animationDuration: '6s' }}
              >
                <div className="w-24 h-24 rounded-full border-2 border-[#00E5FF] flex items-center justify-center">
                  <Film className="w-10 h-10 text-[#FFD700]" />
                </div>
              </div>
            </div>

            {/* Top Reel Overlay */}
            <div className="z-10 flex justify-between text-[10px] font-mono text-[#00E5FF]">
              <span>D9 REEL ENGINE</span>
              <span>{aspectRatio} · {transitionEffect}</span>
            </div>

            {/* Bottom Caption Overlay */}
            <div className="z-10 bg-black/80 backdrop-blur-xs p-3 rounded-xl border border-white/20">
              <div className="text-xs font-bold text-white font-heading">{movieTitle}</div>
              <div className="text-[10px] text-[#00FF88] font-mono mt-0.5">AUDIO: {selectedBeat}</div>
            </div>
          </div>
        </div>

        {/* Timeline & Asset Controls */}
        <div className="lg:col-span-5 space-y-6">
          {/* Reel Aspect Ratio */}
          <div className="bg-[#111] border border-[#262626] rounded-2xl p-5 space-y-3">
            <label className="text-xs font-mono text-neutral-400 uppercase font-semibold block">
              Reel Aspect Ratio
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setAspectRatio('9:16')}
                className={`py-2.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                  aspectRatio === '9:16'
                    ? 'border-[#FF007F] bg-[#FF007F]/10 text-[#FF007F]'
                    : 'border-[#262626] bg-[#161616] text-neutral-400'
                }`}
              >
                9:16 REEL / STORY
              </button>
              <button
                onClick={() => setAspectRatio('16:9')}
                className={`py-2.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                  aspectRatio === '16:9'
                    ? 'border-[#00E5FF] bg-[#00E5FF]/10 text-[#00E5FF]'
                    : 'border-[#262626] bg-[#161616] text-neutral-400'
                }`}
              >
                16:9 CINEMATIC
              </button>
            </div>
          </div>

          {/* Asset Selectors */}
          <div className="bg-[#111] border border-[#262626] rounded-2xl p-5 space-y-4">
            <div>
              <label className="text-xs font-mono text-neutral-400 uppercase font-semibold block mb-1">
                Select Audio Beat Track:
              </label>
              <select
                value={selectedBeat}
                onChange={(e) => setSelectedBeat(e.target.value)}
                className="w-full bg-[#161616] border border-[#333] text-white p-2.5 rounded-lg text-xs font-mono focus:outline-none"
              >
                <option value="SUNSET BAR DUB (78 BPM)">SUNSET BAR DUB (78 BPM)</option>
                <option value="PORT WAIKATO HIGH TIDE (92 BPM)">PORT WAIKATO HIGH TIDE (92 BPM)</option>
                <option value="FLUID MOTION OVERDRIVE (124 BPM)">FLUID MOTION OVERDRIVE (124 BPM)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-mono text-neutral-400 uppercase font-semibold block mb-1">
                Select Vector Art Visual:
              </label>
              <select
                value={selectedVector}
                onChange={(e) => setSelectedVector(e.target.value)}
                className="w-full bg-[#161616] border border-[#333] text-white p-2.5 rounded-lg text-xs font-mono focus:outline-none"
              >
                <option value="PEE DUB NEON WAVE">PEE DUB NEON WAVE</option>
                <option value="CYBER BARREL RIDGE">CYBER BARREL RIDGE</option>
                <option value="PORT WAIKATO SUNSET SUN">PORT WAIKATO SUNSET SUN</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-mono text-neutral-400 uppercase font-semibold block mb-1">
                Transition Style:
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {(['CYBER_FADE', 'WAVE_WIPE', 'NEON_FLASH'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTransitionEffect(t)}
                    className={`py-2 rounded text-[10px] font-mono font-bold border transition-all ${
                      transitionEffect === t
                        ? 'border-[#00FF88] bg-[#00FF88]/10 text-[#00FF88]'
                        : 'border-[#262626] bg-[#161616] text-neutral-400'
                    }`}
                  >
                    {t.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
