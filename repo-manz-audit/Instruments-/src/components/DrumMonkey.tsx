import React, { useState, useEffect } from 'react';
import { DrumStep, MasterTuningHz } from '../types';
import { masterAudioEngine } from '../services/audioEngine';
import {
  Sparkles,
  Play,
  RotateCw,
  Sliders,
  Volume2,
  Wand2,
  RefreshCw,
  Shuffle,
  Music,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
  isPlaying: boolean;
}

export type GrooveStyle = 'reggae_dub' | 'cyber_dnb' | 'sovereign_trap' | 'tribal_432' | 'lofi_chill';

export const DrumMonkey: React.FC<Props> = ({ masterTuning, isPlaying }) => {
  const [pattern, setPattern] = useState<DrumStep[]>(masterAudioEngine.drumPattern);
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [activeStyle, setActiveStyle] = useState<GrooveStyle>('reggae_dub');
  const [swingAmount, setSwingAmount] = useState<number>(20);

  // Sync with master step tick
  useEffect(() => {
    const unsubscribe = masterAudioEngine.onStep((step) => {
      setActiveStepIndex(step);
    });
    return () => unsubscribe();
  }, []);

  // Listen to preset load events
  useEffect(() => {
    const unsub = masterAudioEngine.onPresetLoaded((preset) => {
      if (preset.drumMonkey) {
        setPattern(preset.drumMonkey.pattern.map((s) => ({ ...s })));
        if (preset.drumMonkey.activeStyle) {
          setActiveStyle(preset.drumMonkey.activeStyle as GrooveStyle);
        }
        if (preset.drumMonkey.swingAmount !== undefined) {
          setSwingAmount(preset.drumMonkey.swingAmount);
        }
      }
    });
    return () => unsub();
  }, []);

  const toggleDrumHit = (stepIdx: number, instrument: keyof DrumStep) => {
    const updated = [...pattern];
    updated[stepIdx] = {
      ...updated[stepIdx],
      [instrument]: !updated[stepIdx][instrument],
    };
    setPattern(updated);
    masterAudioEngine.drumPattern = updated;

    // Trigger hit preview
    if (updated[stepIdx][instrument]) {
      if (instrument === 'kick') masterAudioEngine.playKick();
      if (instrument === 'snare') masterAudioEngine.playSnare();
      if (instrument === 'hihatClosed') masterAudioEngine.playHihat(false);
      if (instrument === 'hihatOpen') masterAudioEngine.playHihat(true);
      if (instrument === 'perc') masterAudioEngine.playPerc();
    }
  };

  // Algorithmic Procedural Pattern Generator
  const generateProceduralGroove = (style: GrooveStyle) => {
    setActiveStyle(style);
    const newPattern: DrumStep[] = Array.from({ length: 16 }, () => ({
      kick: false,
      snare: false,
      hihatClosed: false,
      hihatOpen: false,
      perc: false,
    }));

    switch (style) {
      case 'reggae_dub':
        // Dub One-Drop: Kick on step 8 (beat 3), snare on 8, skank hihats
        for (let i = 0; i < 16; i++) {
          newPattern[i].hihatClosed = i % 2 !== 0; // Offbeat skank
          if (i === 8) {
            newPattern[i].kick = true;
            newPattern[i].snare = true;
          }
          if (i === 2 || i === 14) newPattern[i].perc = true;
          if (i === 6) newPattern[i].hihatOpen = true;
        }
        masterAudioEngine.setBpm(76);
        break;

      case 'cyber_dnb':
        // Fast Amen / D&B breakbeat: Kick on 0 & 10, Snare on 4 & 12
        for (let i = 0; i < 16; i++) {
          newPattern[i].hihatClosed = true;
          if (i === 0 || i === 10) newPattern[i].kick = true;
          if (i === 4 || i === 12) newPattern[i].snare = true;
          if (i === 6 || i === 14) newPattern[i].perc = true;
          if (i === 15) newPattern[i].hihatOpen = true;
        }
        masterAudioEngine.setBpm(174);
        break;

      case 'sovereign_trap':
        // 808 Trap: Kick on 0, 7, 8; Snare on 4, 12; Fast hats
        for (let i = 0; i < 16; i++) {
          newPattern[i].hihatClosed = i % 2 === 0 || i === 11 || i === 15;
          if (i === 0 || i === 7 || i === 8) newPattern[i].kick = true;
          if (i === 4 || i === 12) newPattern[i].snare = true;
          if (i === 2 || i === 14) newPattern[i].perc = true;
          if (i === 6) newPattern[i].hihatOpen = true;
        }
        masterAudioEngine.setBpm(138);
        break;

      case 'tribal_432':
        // Polyrhythmic tribal percs
        for (let i = 0; i < 16; i++) {
          if (i === 0 || i === 6 || i === 12) newPattern[i].kick = true;
          if (i === 8) newPattern[i].snare = true;
          if (i % 3 === 0) newPattern[i].perc = true;
          if (i % 2 === 0) newPattern[i].hihatClosed = true;
        }
        masterAudioEngine.setBpm(108);
        break;

      case 'lofi_chill':
        // Laid back boom-bap
        for (let i = 0; i < 16; i++) {
          newPattern[i].hihatClosed = i % 2 === 0;
          if (i === 0 || i === 10) newPattern[i].kick = true;
          if (i === 4 || i === 12) newPattern[i].snare = true;
          if (i === 2) newPattern[i].perc = true;
          if (i === 14) newPattern[i].hihatOpen = true;
        }
        masterAudioEngine.setBpm(84);
        break;
    }

    setPattern(newPattern);
    masterAudioEngine.drumPattern = newPattern;
  };

  // Mutate Fill Generator
  const mutateRandomFill = () => {
    const updated = [...pattern];
    // Fill the last 4 steps (12-15) with energetic snare / perc rolls
    for (let i = 12; i < 16; i++) {
      updated[i].snare = Math.random() > 0.3;
      updated[i].perc = Math.random() > 0.4;
      updated[i].hihatOpen = i === 15;
    }
    setPattern(updated);
    masterAudioEngine.drumPattern = updated;
  };

  const INSTRUMENTS: { key: keyof DrumStep; label: string; color: string; trigger: () => void }[] = [
    { key: 'kick', label: 'Kick Drum', color: '#f43f5e', trigger: () => masterAudioEngine.playKick() },
    { key: 'snare', label: 'Snare Snap', color: '#06b6d4', trigger: () => masterAudioEngine.playSnare() },
    { key: 'hihatClosed', label: 'Closed Hat', color: '#10b981', trigger: () => masterAudioEngine.playHihat(false) },
    { key: 'hihatOpen', label: 'Open Hat', color: '#f59e0b', trigger: () => masterAudioEngine.playHihat(true) },
    { key: 'perc', label: 'Solfeggio Perc', color: '#a855f7', trigger: () => masterAudioEngine.playPerc() },
  ];

  return (
    <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl space-y-5">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wide flex items-center gap-2">
              DRUM MONKEY ORHAN
              <span className="text-xs px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono border border-emerald-500/30">
                PROCEDURAL GROOVE ENGINE
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Algorithmic Groove Generation · Dub Skank · Cyber D&amp;B · Sovereign Trap · 432Hz Tribal
          </p>
        </div>

        {/* Mutate & Fill Action Buttons */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <button
            onClick={mutateRandomFill}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-900 border border-emerald-500/40 text-emerald-300 font-bold transition cursor-pointer"
            title="Inject procedural drum fill into steps 12-16"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>Mutate Fill</span>
          </button>
        </div>
      </div>

      {/* Preset Style Selector */}
      <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
        <span className="text-slate-500 mr-1 text-[11px]">ALGORITHMIC PRESETS:</span>
        {[
          { id: 'reggae_dub', label: 'Reggae/Dub Skank' },
          { id: 'cyber_dnb', label: 'Cyberpunk D&B (174)' },
          { id: 'sovereign_trap', label: 'Sovereign Trap' },
          { id: 'tribal_432', label: 'Solfeggio Tribal' },
          { id: 'lofi_chill', label: 'Lo-Fi Chillwave' },
        ].map((style) => (
          <button
            key={style.id}
            onClick={() => generateProceduralGroove(style.id as GrooveStyle)}
            className={`px-3 py-1.5 rounded-xl border transition cursor-pointer font-bold ${
              activeStyle === style.id
                ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-500/20'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white hover:border-slate-700'
            }`}
          >
            {style.label}
          </button>
        ))}
      </div>

      {/* 5-Lane 16-Step Drum Grid */}
      <div className="space-y-2 bg-slate-950/80 p-3.5 rounded-xl border border-slate-800">
        {/* Step Numbers Header */}
        <div className="grid grid-cols-16 gap-1 pl-28 pr-1 text-center font-mono text-[9px] text-slate-500">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className={isPlaying && activeStepIndex === i ? 'text-emerald-400 font-bold' : ''}
            >
              {i + 1}
            </span>
          ))}
        </div>

        {/* Instrument Rows */}
        {INSTRUMENTS.map((inst) => (
          <div key={inst.key} className="flex items-center gap-2">
            {/* Instrument Trigger / Label Button */}
            <button
              onClick={inst.trigger}
              className="w-26 px-2 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-left font-mono text-xs transition cursor-pointer shrink-0 truncate"
              style={{ color: inst.color }}
              title={`Preview ${inst.label}`}
            >
              {inst.label}
            </button>

            {/* 16 Step Buttons */}
            <div className="grid grid-cols-16 gap-1 flex-1">
              {pattern.map((step, stepIdx) => {
                const isHit = step[inst.key];
                const isCurrentTick = isPlaying && activeStepIndex === stepIdx;

                return (
                  <button
                    key={stepIdx}
                    onClick={() => toggleDrumHit(stepIdx, inst.key)}
                    className={`h-9 rounded-md transition-all duration-75 cursor-pointer border ${
                      isHit
                        ? isCurrentTick
                          ? 'bg-white border-white scale-110 shadow-lg z-10'
                          : 'border-transparent shadow-sm'
                        : isCurrentTick
                        ? 'bg-slate-800 border-slate-600'
                        : stepIdx % 4 === 0
                        ? 'bg-slate-900/90 border-slate-800/80 hover:border-slate-700'
                        : 'bg-slate-950/80 border-slate-850 hover:border-slate-800'
                    }`}
                    style={{
                      backgroundColor: isHit && !isCurrentTick ? inst.color : undefined,
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
