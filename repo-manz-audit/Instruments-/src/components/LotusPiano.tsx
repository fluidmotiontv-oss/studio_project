import React, { useState, useEffect } from 'react';
import { PetalNote, MasterTuningHz } from '../types';
import { generate35LotusPetals, masterAudioEngine } from '../services/audioEngine';
import {
  Sparkles,
  Music,
  RotateCw,
  Play,
  Volume2,
  Square,
  Activity,
  Maximize2,
  Layers,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
  isPlaying: boolean;
}

export const LotusPiano: React.FC<Props> = ({ masterTuning, isPlaying }) => {
  const [petals, setPetals] = useState<PetalNote[]>([]);
  const [activePetalId, setActivePetalId] = useState<number | null>(null);
  const [viewLayout, setViewLayout] = useState<'mandala' | 'keyboard'>('mandala');
  const [arpeggiatorOn, setArpeggiatorOn] = useState<boolean>(false);
  const [arpeggioSpeedMs, setArpeggioSpeedMs] = useState<number>(180);
  const [currentArpIndex, setCurrentArpIndex] = useState<number>(0);

  // Regenerate petals when master tuning shifts (432Hz / 528Hz / 440Hz)
  useEffect(() => {
    const list = generate35LotusPetals(masterTuning);
    setPetals(list);
  }, [masterTuning]);

  // Synchronize when a preset is loaded
  useEffect(() => {
    const unsub = masterAudioEngine.onPresetLoaded((preset) => {
      if (preset.lotus) {
        if (preset.lotus.arpeggiatorOn !== undefined) {
          setArpeggiatorOn(preset.lotus.arpeggiatorOn);
        }
        if (preset.lotus.arpeggioSpeedMs !== undefined) {
          setArpeggioSpeedMs(preset.lotus.arpeggioSpeedMs);
        }
      }
    });
    return () => unsub();
  }, []);

  // Arpeggiator Loop
  useEffect(() => {
    let timer: number | null = null;
    if (arpeggiatorOn && petals.length > 0) {
      timer = window.setInterval(() => {
        setCurrentArpIndex((prev) => {
          const next = (prev + 1) % 15; // Arpeggiate across first 15 petals
          if (petals[next]) {
            handleTriggerPetal(petals[next]);
          }
          return next;
        });
      }, arpeggioSpeedMs);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [arpeggiatorOn, arpeggioSpeedMs, petals]);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      const match = petals.find((p) => p.keyBind === key);
      if (match) {
        handleTriggerPetal(match);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [petals]);

  const handleTriggerPetal = (petal: PetalNote) => {
    setActivePetalId(petal.id);
    masterAudioEngine.playLotusPetal(petal, 0.85);

    setTimeout(() => {
      setActivePetalId((current) => (current === petal.id ? null : current));
    }, 280);
  };

  const getFreqForTuning = (petal: PetalNote) => {
    if (masterTuning === 432) return petal.freq432;
    if (masterTuning === 528) return petal.freq528;
    return petal.baseFreq440;
  };

  return (
    <div className="bg-slate-900/80 border border-cyan-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl space-y-5">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wide flex items-center gap-2">
              LOTUS FLOWER PIANO
              <span className="text-xs px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
                35 PENTATONIC PETALS
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            5 Octaves of Harmonic Pentatonic Resonance · Locked to {masterTuning}Hz Solfeggio Scale
          </p>
        </div>

        {/* View Layout & Arp Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <button
            onClick={() => setArpeggiatorOn(!arpeggiatorOn)}
            className={`px-3 py-1.5 rounded-xl border transition flex items-center gap-1.5 cursor-pointer font-bold ${
              arpeggiatorOn
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/30 animate-pulse'
                : 'bg-slate-950 text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>ARP: {arpeggiatorOn ? 'ACTIVE' : 'OFF'}</span>
          </button>

          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setViewLayout('mandala')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                viewLayout === 'mandala'
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Mandala
            </button>
            <button
              onClick={() => setViewLayout('keyboard')}
              className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                viewLayout === 'keyboard'
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Keys
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive Stage */}
      {viewLayout === 'mandala' ? (
        /* MANDALA CIRCULAR 35-PETAL DESIGN */
        <div className="relative w-full aspect-square max-w-[540px] mx-auto flex items-center justify-center p-4">
          {/* Ambient Center Core */}
          <div className="absolute w-28 h-28 rounded-full bg-slate-950 border border-cyan-500/40 flex flex-col items-center justify-center text-center z-10 shadow-xl shadow-cyan-500/10">
            <Sparkles className="w-5 h-5 text-cyan-400 animate-spin" style={{ animationDuration: '10s' }} />
            <span className="text-[10px] font-orbitron font-extrabold text-cyan-300 mt-1">
              {masterTuning}Hz CORE
            </span>
            <span className="text-[9px] font-mono text-slate-500">
              {activePetalId ? petals.find((p) => p.id === activePetalId)?.name : 'SOLFEGGIO'}
            </span>
          </div>

          {/* 3 Concentric Rings of Petals */}
          {/* Ring 1: Inner (Petals 1 to 7) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {petals.slice(0, 7).map((petal, i) => {
              const angle = (i / 7) * Math.PI * 2 - Math.PI / 2;
              const radius = 95; // px from center
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isActive = activePetalId === petal.id;

              return (
                <button
                  key={petal.id}
                  onClick={() => handleTriggerPetal(petal)}
                  style={{
                    transform: `translate(${x}px, ${y}px) rotate(${angle + Math.PI / 2}rad)`,
                  }}
                  className={`pointer-events-auto absolute w-14 h-16 rounded-t-full transition-all duration-150 cursor-pointer flex flex-col items-center justify-start pt-2 border shadow-lg ${
                    isActive
                      ? 'bg-white scale-125 border-cyan-300 shadow-cyan-400/80 z-20'
                      : 'bg-slate-900/90 border-cyan-500/40 text-cyan-300 hover:scale-110 hover:border-cyan-300'
                  }`}
                  title={`${petal.name} (${getFreqForTuning(petal)}Hz)`}
                >
                  <span className={`text-[11px] font-orbitron font-bold ${isActive ? 'text-slate-950' : 'text-white'}`}>
                    {petal.name}
                  </span>
                  <span className={`text-[8px] font-mono ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>
                    {petal.keyBind ? `[${petal.keyBind}]` : `#${petal.petalNumber}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Ring 2: Mid (Petals 8 to 21 - 14 petals) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {petals.slice(7, 21).map((petal, i) => {
              const angle = (i / 14) * Math.PI * 2 - Math.PI / 2;
              const radius = 170;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isActive = activePetalId === petal.id;

              return (
                <button
                  key={petal.id}
                  onClick={() => handleTriggerPetal(petal)}
                  style={{
                    transform: `translate(${x}px, ${y}px) rotate(${angle + Math.PI / 2}rad)`,
                  }}
                  className={`pointer-events-auto absolute w-11 h-14 rounded-t-full transition-all duration-150 cursor-pointer flex flex-col items-center justify-start pt-1.5 border shadow-md ${
                    isActive
                      ? 'bg-emerald-300 scale-125 border-white shadow-emerald-400/80 z-20'
                      : 'bg-slate-900/80 border-emerald-500/30 text-emerald-300 hover:scale-110 hover:border-emerald-300'
                  }`}
                  title={`${petal.name} (${getFreqForTuning(petal)}Hz)`}
                >
                  <span className={`text-[10px] font-orbitron font-bold ${isActive ? 'text-slate-950' : 'text-white'}`}>
                    {petal.name}
                  </span>
                  <span className={`text-[7px] font-mono ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>
                    {petal.keyBind ? `[${petal.keyBind}]` : `#${petal.petalNumber}`}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Ring 3: Outer (Petals 22 to 35 - 14 petals) */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {petals.slice(21, 35).map((petal, i) => {
              const angle = (i / 14) * Math.PI * 2 - Math.PI / 2 + Math.PI / 14;
              const radius = 235;
              const x = Math.cos(angle) * radius;
              const y = Math.sin(angle) * radius;
              const isActive = activePetalId === petal.id;

              return (
                <button
                  key={petal.id}
                  onClick={() => handleTriggerPetal(petal)}
                  style={{
                    transform: `translate(${x}px, ${y}px) rotate(${angle + Math.PI / 2}rad)`,
                  }}
                  className={`pointer-events-auto absolute w-9 h-12 rounded-t-full transition-all duration-150 cursor-pointer flex flex-col items-center justify-start pt-1 border shadow-md ${
                    isActive
                      ? 'bg-pink-400 scale-125 border-white shadow-pink-500/80 z-20'
                      : 'bg-slate-950/80 border-pink-500/30 text-pink-300 hover:scale-110 hover:border-pink-300'
                  }`}
                  title={`${petal.name} (${getFreqForTuning(petal)}Hz)`}
                >
                  <span className={`text-[9px] font-orbitron font-bold ${isActive ? 'text-slate-950' : 'text-white'}`}>
                    {petal.name}
                  </span>
                  <span className={`text-[7px] font-mono ${isActive ? 'text-slate-800' : 'text-slate-500'}`}>
                    #{petal.petalNumber}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* LINEAR KEYBOARD 35-KEY DESIGN */
        <div className="space-y-3">
          <div className="overflow-x-auto pb-2">
            <div className="flex gap-1 min-w-[760px] p-2 bg-slate-950 rounded-xl border border-slate-800">
              {petals.map((petal) => {
                const isActive = activePetalId === petal.id;
                return (
                  <button
                    key={petal.id}
                    onClick={() => handleTriggerPetal(petal)}
                    className={`flex-1 min-w-[20px] h-32 rounded-b-lg border transition-all duration-100 flex flex-col justify-between p-1 cursor-pointer text-center ${
                      isActive
                        ? 'bg-white border-cyan-400 shadow-lg shadow-cyan-500/50 scale-y-105'
                        : petal.ring === 1
                        ? 'bg-cyan-950/40 border-cyan-500/40 hover:bg-cyan-900/60'
                        : petal.ring === 2
                        ? 'bg-emerald-950/40 border-emerald-500/40 hover:bg-emerald-900/60'
                        : 'bg-pink-950/40 border-pink-500/40 hover:bg-pink-900/60'
                    }`}
                  >
                    <span className={`text-[8px] font-mono ${isActive ? 'text-slate-800' : 'text-slate-500'}`}>
                      {petal.keyBind ? `[${petal.keyBind}]` : `#${petal.petalNumber}`}
                    </span>
                    <div className="mb-1">
                      <span className={`text-[10px] font-orbitron font-bold block ${isActive ? 'text-slate-950' : 'text-white'}`}>
                        {petal.name}
                      </span>
                      <span className={`text-[8px] font-mono block ${isActive ? 'text-slate-700' : 'text-slate-400'}`}>
                        {Math.round(getFreqForTuning(petal))}Hz
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Quick Chord / Arpeggiator Helpers */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-slate-800 text-xs font-mono">
        <button
          onClick={() => {
            // Play C Major Pentatonic Chord (C3, E3, G3, A3, C4)
            const chord = [0, 2, 3, 4, 5];
            chord.forEach((idx, i) => {
              if (petals[idx]) {
                setTimeout(() => handleTriggerPetal(petals[idx]), i * 40);
              }
            });
          }}
          className="p-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-cyan-500/30 text-cyan-300 font-bold text-center transition cursor-pointer"
        >
          Chord: Root Pentatonic
        </button>

        <button
          onClick={() => {
            // High shimmer chord
            const chord = [10, 12, 14, 15, 17];
            chord.forEach((idx, i) => {
              if (petals[idx]) {
                setTimeout(() => handleTriggerPetal(petals[idx]), i * 45);
              }
            });
          }}
          className="p-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-emerald-500/30 text-emerald-300 font-bold text-center transition cursor-pointer"
        >
          Chord: Solar Shimmer
        </button>

        <button
          onClick={() => {
            // Solfeggio Cascade
            const chord = [0, 5, 10, 15, 20];
            chord.forEach((idx, i) => {
              if (petals[idx]) {
                setTimeout(() => handleTriggerPetal(petals[idx]), i * 60);
              }
            });
          }}
          className="p-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-amber-500/30 text-amber-300 font-bold text-center transition cursor-pointer"
        >
          Cascade: 5-Octave Bloom
        </button>

        <div className="flex items-center justify-between p-2 rounded-lg bg-slate-950 border border-slate-800 text-slate-400">
          <span>Arp Speed:</span>
          <span className="text-white font-bold">{arpeggioSpeedMs}ms</span>
          <input
            type="range"
            min={80}
            max={360}
            step={20}
            value={arpeggioSpeedMs}
            onChange={(e) => setArpeggioSpeedMs(Number(e.target.value))}
            className="w-16 accent-cyan-400 cursor-pointer h-1"
          />
        </div>
      </div>
    </div>
  );
};
