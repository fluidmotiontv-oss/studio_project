import React, { useEffect, useRef } from 'react';
import { SoundscapeMix, SoundscapePresetId } from '../types';
import { SOUNDSCAPE_PRESETS } from '../utils/audioSynth';
import { Dragon9State } from '../utils/dragon9';
import { Waves, Play, Pause, Volume2, Sparkles, Sliders, Radio, Disc3, Compass } from 'lucide-react';

interface NodeSoundscapesProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  activePresetId: SoundscapePresetId;
  onSelectPreset: (presetId: SoundscapePresetId) => void;
  volume: number;
  onVolumeChange: (val: number) => void;
  mix: SoundscapeMix;
  onMixChange: (mix: SoundscapeMix) => void;
  getAnalyser: () => AnalyserNode | null;
  d9State: Dragon9State;
  onPassTreasureTest: (title: string, type: string, desc: string) => void;
}

export const NodeSoundscapes: React.FC<NodeSoundscapesProps> = ({
  isPlaying,
  onTogglePlay,
  activePresetId,
  onSelectPreset,
  volume,
  onVolumeChange,
  mix,
  onMixChange,
  getAnalyser,
  d9State,
  onPassTreasureTest,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activePreset =
    SOUNDSCAPE_PRESETS.find((p) => p.id === activePresetId) || SOUNDSCAPE_PRESETS[0];

  // Live Low-Fi Coastal Horizon Visualizer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let phase = 0;

    const renderFrame = () => {
      const width = canvas.width;
      const height = canvas.height;
      ctx.clearRect(0, 0, width, height);

      // Night coastal sky gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
      bgGrad.addColorStop(0, '#050505');
      bgGrad.addColorStop(0.65, '#0b1015');
      bgGrad.addColorStop(1, '#120a05');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle horizon sun/moon disc
      ctx.save();
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.45, 34, 0, Math.PI * 2);
      ctx.fillStyle = isPlaying ? `${activePreset.accentColor}26` : 'rgba(255,255,255,0.04)';
      ctx.fill();
      ctx.strokeStyle = isPlaying ? `${activePreset.accentColor}88` : 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();

      const analyser = getAnalyser();
      let avgEnergy = 0;
      let freqData: Uint8Array<ArrayBuffer> | null = null;

      if (isPlaying && analyser) {
        freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < freqData.length; i++) sum += freqData[i];
        avgEnergy = sum / (freqData.length * 255);
      }

      // Draw 3 layered low-fi wave ribbons
      const layers = [
        { amp: 14 + avgEnergy * 24, speed: 0.018, yOffset: 0.56, color: activePreset.accentColor, alpha: 0.75 },
        { amp: 10 + avgEnergy * 18, speed: 0.025, yOffset: 0.66, color: '#00E5FF', alpha: 0.45 },
        { amp: 8 + avgEnergy * 14, speed: 0.012, yOffset: 0.76, color: '#00FF88', alpha: 0.35 },
      ];

      layers.forEach((layer, idx) => {
        ctx.save();
        ctx.beginPath();
        const baseY = height * layer.yOffset;
        ctx.moveTo(0, height);

        for (let x = 0; x <= width; x += 6) {
          const binIdx = freqData ? Math.min(freqData.length - 1, Math.floor((x / width) * freqData.length)) : 0;
          const binBoost = freqData ? (freqData[binIdx] / 255) * 14 : 0;
          const wave =
            Math.sin(x * 0.014 + phase * (idx + 1) * 0.6 + idx) * (isPlaying ? layer.amp : 3) +
            Math.cos(x * 0.007 - phase * 0.4) * (isPlaying ? 6 + binBoost : 1.5);
          ctx.lineTo(x, baseY + wave);
        }

        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = `${layer.color}18`;
        ctx.fill();

        ctx.beginPath();
        for (let x = 0; x <= width; x += 6) {
          const binIdx = freqData ? Math.min(freqData.length - 1, Math.floor((x / width) * freqData.length)) : 0;
          const binBoost = freqData ? (freqData[binIdx] / 255) * 14 : 0;
          const wave =
            Math.sin(x * 0.014 + phase * (idx + 1) * 0.6 + idx) * (isPlaying ? layer.amp : 3) +
            Math.cos(x * 0.007 - phase * 0.4) * (isPlaying ? 6 + binBoost : 1.5);
          if (x === 0) ctx.moveTo(x, baseY + wave);
          else ctx.lineTo(x, baseY + wave);
        }
        ctx.strokeStyle = layer.color;
        ctx.globalAlpha = isPlaying ? layer.alpha : 0.25;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });

      phase += isPlaying ? 0.035 : 0.006;
      animId = requestAnimationFrame(renderFrame);
    };

    renderFrame();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, activePreset, getAnalyser]);

  return (
    <div className="space-y-8">
      {/* 1. HERO CONSOLE HEADER & VISUALIZER */}
      <div className="bg-[#111] border-2 border-[#00E5FF]/40 rounded-2xl p-6 lg:p-8 shadow-[0_0_30px_rgba(0,229,255,0.12)] relative overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-5 mb-6 border-b border-[#262626]">
          <div>
            <div className="flex items-center gap-2.5">
              <Waves className="w-5 h-5 text-[#00E5FF]" />
              <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
                PORT WAIKATO NODE SOUNDSCAPES
              </h2>
            </div>
            <p className="text-xs font-mono text-neutral-400 mt-1">
              Atmospheric low-fi coastal loops synthesized live for Pee Dub studio sessions
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onTogglePlay}
              className={`px-5 py-2.5 rounded-xl text-xs font-mono font-extrabold flex items-center gap-2 transition-all active:scale-95 ${
                isPlaying
                  ? 'bg-[#00FF88] text-black shadow-[0_0_20px_rgba(0,255,136,0.4)]'
                  : 'bg-[#F27D26] hover:bg-[#e06d19] text-black shadow-[0_0_16px_rgba(242,125,38,0.35)]'
              }`}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-black" /> : <Play className="w-4 h-4 fill-black" />}
              <span>{isPlaying ? 'PAUSE SOUNDSCAPE' : 'PLAY COASTAL LOOP'}</span>
            </button>

            <button
              onClick={() =>
                onPassTreasureTest(
                  activePreset.name,
                  'Node Soundscape Mix',
                  `Dialed in a custom Port Waikato low-fi coastal mix (${Math.round(mix.surf * 100)}% surf, ${Math.round(mix.pad * 100)}% pad, ${Math.round(mix.vinyl * 100)}% tape warmth) during D9 Hour ${d9State.currentHour}.`
                )
              }
              className="bg-[#161616] hover:bg-[#222] border border-[#FFD700]/60 text-[#FFD700] px-4 py-2.5 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>TREASURE TEST 🏆</span>
            </button>
          </div>
        </div>

        {/* Coastal Horizon Waveform Canvas + Active Loop Metadata */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 bg-[#050505] border border-[#262626] rounded-xl overflow-hidden relative flex flex-col">
            <canvas
              ref={canvasRef}
              width={720}
              height={240}
              className="w-full h-56 lg:h-64 block object-cover"
            />
            <div className="px-4 py-3 border-t border-[#1e1e1e] flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <div className="flex items-center gap-2 text-white">
                <Disc3 className={`w-4 h-4 ${isPlaying ? 'animate-spin text-[#00FF88]' : 'text-neutral-500'}`} />
                <span className="font-bold">{activePreset.name}</span>
                <span className="text-neutral-500">·</span>
                <span className="text-[#00E5FF]">{activePreset.location}</span>
              </div>
              <span className="text-[11px] text-neutral-400">
                {isPlaying ? 'STREAMING LIVE SYNTHESIS' : 'STANDBY — PRESS PLAY OR USE TOP BAR TOGGLE'}
              </span>
            </div>
          </div>

          {/* 3-Channel Low-Fi Atmospheric Mixer */}
          <div className="lg:col-span-4 bg-[#080808] border border-[#262626] rounded-xl p-5 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-[#F27D26]" />
                  <h3 className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                    Atmospheric Mixer
                  </h3>
                </div>
                <span className="text-[11px] font-mono text-[#00E5FF] tabular-nums">
                  {activePreset.tempoLabel}
                </span>
              </div>

              <div className="space-y-4">
                {/* Master Volume */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-neutral-300 flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-[#00FF88]" />
                      Master Output
                    </span>
                    <span className="text-[#00FF88] font-bold tabular-nums">{Math.round(volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                    className="w-full accent-[#00FF88] cursor-pointer"
                  />
                </div>

                {/* Ocean Surf Swell */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-neutral-300">Tasman Surf Swell</span>
                    <span className="text-[#00E5FF] font-bold tabular-nums">{Math.round(mix.surf * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={mix.surf}
                    onChange={(e) => onMixChange({ ...mix, surf: parseFloat(e.target.value) })}
                    className="w-full accent-[#00E5FF] cursor-pointer"
                  />
                </div>

                {/* Lo-Fi Warm Pad */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-neutral-300">Lo-Fi Rhodes Pad</span>
                    <span className="text-[#F27D26] font-bold tabular-nums">{Math.round(mix.pad * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={mix.pad}
                    onChange={(e) => onMixChange({ ...mix, pad: parseFloat(e.target.value) })}
                    className="w-full accent-[#F27D26] cursor-pointer"
                  />
                </div>

                {/* Tape & Vinyl Warmth */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-neutral-300">Tape &amp; Vinyl Crackle</span>
                    <span className="text-[#FFD700] font-bold tabular-nums">{Math.round(mix.vinyl * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={mix.vinyl}
                    onChange={(e) => onMixChange({ ...mix, vinyl: parseFloat(e.target.value) })}
                    className="w-full accent-[#FFD700] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1e1e1e] flex items-center justify-between text-[11px] font-mono text-neutral-400">
              <span className="flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-[#FFD700]" />
                D9 Sync: HR {d9State.currentHour.toString().padStart(2, '0')}
              </span>
              <span className="text-neutral-500">TopBar toggle synced</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. PORT WAIKATO COASTAL LOOP PRESETS */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h3 className="text-lg font-black font-heading text-white uppercase tracking-wide">
              PEE DUB COASTAL LOOP ARCHIVE
            </h3>
            <p className="text-xs font-mono text-neutral-400 mt-0.5">
              Select a Port Waikato soundscape to keep rolling in the background while you create
            </p>
          </div>
          <span className="text-xs font-mono text-[#00E5FF] flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5" />
            4 NODE CHANNELS READY
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {SOUNDSCAPE_PRESETS.map((preset) => {
            const isSelected = preset.id === activePresetId;
            return (
              <button
                key={preset.id}
                onClick={() => onSelectPreset(preset.id)}
                className={`p-4 rounded-xl border text-left transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? 'bg-[#161616] border-[#00E5FF] shadow-[0_0_18px_rgba(0,229,255,0.18)]'
                    : 'bg-[#080808] border-[#262626] hover:border-neutral-600'
                }`}
              >
                <div className="space-y-1.5 w-full">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-mono">
                    <span className="font-bold uppercase" style={{ color: preset.accentColor }}>
                      {preset.tempoLabel}
                    </span>
                    <span className="text-neutral-500 truncate">{preset.location}</span>
                  </div>
                  <h4 className="font-heading font-extrabold text-sm text-white">
                    {preset.name}
                  </h4>
                  <p className="text-xs font-mono text-neutral-400 leading-relaxed">
                    {preset.vibe}
                  </p>
                </div>

                <div className="w-full pt-2.5 border-t border-[#1e1e1e] flex items-center justify-between text-[11px] font-mono">
                  <span className={isSelected ? 'text-[#00FF88] font-bold' : 'text-neutral-400'}>
                    {isSelected && isPlaying
                      ? 'PLAYING NOW'
                      : isSelected
                      ? 'SELECTED'
                      : 'LOAD LOOP'}
                  </span>
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{
                      backgroundColor: isSelected ? preset.accentColor : '#2a2a2a',
                    }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
