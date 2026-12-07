import React, { useState, useEffect } from 'react';
import { BassStep, MasterTuningHz } from '../types';
import { masterAudioEngine } from '../services/audioEngine';
import {
  Flame,
  Volume2,
  Sliders,
  Zap,
  Play,
  RotateCcw,
  Activity,
  Layers,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
  isPlaying: boolean;
}

export const Sub808Bass: React.FC<Props> = ({ masterTuning, isPlaying }) => {
  const [pattern, setPattern] = useState<BassStep[]>(masterAudioEngine.bassPattern);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [driveLevel, setDriveLevel] = useState<number>(65); // 0-100%
  const [subHz, setSubHz] = useState<number>(42); // 42Hz root sub-bass
  const [glideTimeMs, setGlideTimeMs] = useState<number>(120);

  // Listen to step ticks from master engine
  useEffect(() => {
    const unsubscribe = masterAudioEngine.onStep((step) => {
      setActiveStepIndex(step);
    });
    return () => unsubscribe();
  }, []);

  // Listen to preset load events
  useEffect(() => {
    const unsub = masterAudioEngine.onPresetLoaded((preset) => {
      if (preset.bassDragon) {
        setPattern(preset.bassDragon.pattern.map((s) => ({ ...s })));
        if (preset.bassDragon.subHz !== undefined) setSubHz(preset.bassDragon.subHz);
        if (preset.bassDragon.driveLevel !== undefined) setDriveLevel(preset.bassDragon.driveLevel);
        if (preset.bassDragon.glideTimeMs !== undefined) setGlideTimeMs(preset.bassDragon.glideTimeMs);
      }
    });
    return () => unsub();
  }, []);

  const toggleStepActive = (stepIdx: number) => {
    const updated = [...pattern];
    updated[stepIdx].active = !updated[stepIdx].active;
    setPattern(updated);
    masterAudioEngine.bassPattern = updated;

    if (updated[stepIdx].active) {
      masterAudioEngine.playSub808(subHz, updated[stepIdx].glide, updated[stepIdx].accent);
    }
  };

  const toggleStepGlide = (stepIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = [...pattern];
    updated[stepIdx].glide = !updated[stepIdx].glide;
    setPattern(updated);
    masterAudioEngine.bassPattern = updated;
  };

  const toggleStepAccent = (stepIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = [...pattern];
    updated[stepIdx].accent = !updated[stepIdx].accent;
    setPattern(updated);
    masterAudioEngine.bassPattern = updated;
  };

  const changeStepNote = (stepIdx: number, noteIdx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = [...pattern];
    updated[stepIdx].noteIndex = (updated[stepIdx].noteIndex + 1) % 4;
    setPattern(updated);
    masterAudioEngine.bassPattern = updated;
  };

  const handleManualHit = (freq: number) => {
    masterAudioEngine.playSub808(freq, false, true);
  };

  const BASS_FREQS = [
    { name: 'C1 Root', freq: 32.7 },
    { name: 'D1 Harmonic', freq: 36.7 },
    { name: 'E1 Solar', freq: 41.2 },
    { name: 'F1 Power', freq: 43.65 },
    { name: 'G1 Fifth', freq: 49.0 },
    { name: 'A1 54Hz Sub', freq: 54.0 },
  ];

  return (
    <div className="bg-slate-900/80 border border-rose-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl space-y-5">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wide flex items-center gap-2">
              BASS DRAGON SUB-808
              <span className="text-xs px-2.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-mono border border-rose-500/30">
                PUNCH &amp; GLIDE ENGINE
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Tunable 27Hz–54Hz Sub-Oscillator · Saturation Drive · Pitch Glide Envelope
          </p>
        </div>

        {/* Live Sub Frequency & Preset Selector */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <div className="flex items-center gap-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800">
            <Flame className="w-4 h-4 text-rose-400" />
            <span className="text-slate-400">SUB TONE:</span>
            <span className="text-rose-300 font-bold">{subHz}Hz</span>
          </div>
        </div>
      </div>

      {/* 16-Step Pattern Grid */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>16-STEP 808 SEQUENCER GRID</span>
          <span className="text-[11px] text-slate-500">
            [Click step to toggle] · [G: Glide] · [A: Accent]
          </span>
        </div>

        <div className="grid grid-cols-8 sm:grid-cols-16 gap-1.5">
          {pattern.map((step, idx) => {
            const isCurrentTick = isPlaying && activeStepIndex === idx;
            const noteNames = ['Root', 'Min3', 'Fifth', 'Octv'];

            return (
              <div
                key={idx}
                onClick={() => toggleStepActive(idx)}
                className={`group relative h-24 rounded-xl border flex flex-col justify-between p-1.5 transition-all cursor-pointer ${
                  step.active
                    ? isCurrentTick
                      ? 'bg-rose-500 border-white text-slate-950 shadow-lg shadow-rose-500/70 scale-105 z-10'
                      : 'bg-rose-950/60 border-rose-500/60 text-rose-200'
                    : isCurrentTick
                    ? 'bg-slate-800/80 border-slate-600 text-slate-300'
                    : 'bg-slate-950/80 border-slate-850 text-slate-600 hover:border-slate-700'
                }`}
              >
                {/* Step number */}
                <div className="flex items-center justify-between text-[9px] font-mono">
                  <span className={step.active ? 'font-bold' : 'text-slate-600'}>
                    {idx + 1}
                  </span>
                  {step.accent && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Accented step" />
                  )}
                </div>

                {/* Note Indicator */}
                {step.active && (
                  <div
                    onClick={(e) => changeStepNote(idx, step.noteIndex, e)}
                    className="text-[9px] font-mono font-bold text-center px-1 py-0.5 rounded bg-black/40 hover:bg-black/80"
                    title="Click to shift pitch"
                  >
                    {noteNames[step.noteIndex % 4]}
                  </div>
                )}

                {/* Sub Controls: Glide & Accent */}
                {step.active && (
                  <div className="flex items-center justify-between gap-0.5 pt-1 border-t border-rose-900/40 text-[8px] font-mono">
                    <button
                      onClick={(e) => toggleStepGlide(idx, e)}
                      className={`px-1 py-0.2 rounded ${step.glide ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400'}`}
                      title="Toggle Portamento Glide"
                    >
                      GL
                    </button>
                    <button
                      onClick={(e) => toggleStepAccent(idx, e)}
                      className={`px-1 py-0.2 rounded ${step.accent ? 'bg-amber-400 text-black font-bold' : 'text-slate-400'}`}
                      title="Toggle Dynamic Accent"
                    >
                      AC
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Manual Bass Pad Triggers & Synth Tuning Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-800 text-xs font-mono">
        {/* Quick Pitch Pads */}
        <div className="space-y-2">
          <span className="text-slate-400 block font-bold">MANUAL 808 SUB TRIGGERS:</span>
          <div className="grid grid-cols-3 gap-2">
            {BASS_FREQS.map((bf) => (
              <button
                key={bf.name}
                onClick={() => {
                  setSubHz(bf.freq);
                  handleManualHit(bf.freq);
                }}
                className="p-2.5 rounded-xl bg-slate-950 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-500/50 text-slate-200 hover:text-white transition cursor-pointer flex flex-col items-center text-center"
              >
                <span className="font-bold font-orbitron">{bf.name}</span>
                <span className="text-[10px] text-rose-400 mt-0.5">{bf.freq} Hz</span>
              </button>
            ))}
          </div>
        </div>

        {/* Saturation Drive & Glide Sliders */}
        <div className="space-y-3 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
          <div>
            <div className="flex justify-between mb-1 text-slate-300">
              <span className="text-rose-400 font-bold flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5" />
                Saturation Drive
              </span>
              <span className="font-bold">{driveLevel}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={driveLevel}
              onChange={(e) => setDriveLevel(Number(e.target.value))}
              className="w-full accent-rose-500 cursor-pointer h-1.5 bg-slate-800 rounded"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1 text-slate-300">
              <span className="text-cyan-400 font-bold flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5" />
                Glide Time (Portamento)
              </span>
              <span className="font-bold">{glideTimeMs}ms</span>
            </div>
            <input
              type="range"
              min={30}
              max={400}
              step={10}
              value={glideTimeMs}
              onChange={(e) => setGlideTimeMs(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
