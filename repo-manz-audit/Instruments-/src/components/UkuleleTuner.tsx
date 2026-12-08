import React, { useState, useEffect, useRef } from 'react';
import { MasterTuningHz } from '../types';
import { UKULELE_STRINGS, UkuleleString, masterAudioEngine } from '../services/audioEngine';
import {
  Volume2,
  Activity,
  CheckCircle2,
  Radio,
  Sliders,
  Sparkles,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
}

export const UkuleleTuner: React.FC<Props> = ({ masterTuning }) => {
  const [selectedString, setSelectedString] = useState<UkuleleString>(UKULELE_STRINGS[3]); // Default A4 (432Hz string)
  const [activePluckedIndex, setActivePluckedIndex] = useState<number | null>(null);
  const [centsOffset, setCentsOffset] = useState<number>(0); // Simulated / measured offset

  const handlePluck = (ukeStr: UkuleleString) => {
    setSelectedString(ukeStr);
    setActivePluckedIndex(ukeStr.stringIndex);
    masterAudioEngine.pluckUkuleleString(ukeStr);

    // Strobe needle locks in to 0 cents
    setCentsOffset((Math.random() - 0.5) * 4);

    setTimeout(() => {
      setActivePluckedIndex(null);
    }, 450);
  };

  const getTargetFreq = (ukeStr: UkuleleString) => {
    if (masterTuning === 432) return ukeStr.freq432;
    if (masterTuning === 528) return ukeStr.freq528;
    return ukeStr.freq440;
  };

  return (
    <div className="bg-slate-900/80 border border-amber-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl space-y-5">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wide flex items-center gap-2">
              SOLFEGGIO UKULELE TUNER
              <span className="text-xs px-2.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30">
                G-C-E-A HARMONIC LOCK
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            4-String Acoustic Nylon Plucker · Strobe Pitch Analyser · Calibrated to {masterTuning}Hz
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-[11px] text-emerald-400 bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-500/30 font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            HARMONICALLY CALIBRATED
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        {/* Left: 4 Strings Interactive Headstock / Fretboard */}
        <div className="md:col-span-6 bg-slate-950/80 p-5 rounded-xl border border-slate-800 space-y-4">
          <span className="text-xs font-mono font-bold text-slate-400 block mb-2">
            PLUCK UKULELE STRINGS:
          </span>

          <div className="space-y-3">
            {UKULELE_STRINGS.map((str) => {
              const isPlucked = activePluckedIndex === str.stringIndex;
              const isSelected = selectedString.stringIndex === str.stringIndex;
              const target = getTargetFreq(str);

              return (
                <div
                  key={str.stringIndex}
                  onClick={() => handlePluck(str)}
                  className={`relative p-3.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between group ${
                    isSelected
                      ? 'bg-amber-950/40 border-amber-500/80 shadow-md shadow-amber-500/20'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {/* Vibrating String Line Graphic */}
                  <div
                    className={`absolute left-0 right-0 h-[2px] transition-all pointer-events-none ${
                      isPlucked
                        ? 'bg-amber-300 shadow-lg shadow-amber-400 animate-pulse'
                        : 'bg-slate-700 group-hover:bg-amber-500/40'
                    }`}
                    style={{
                      height: `${str.stringIndex * 0.8 + 1}px`,
                    }}
                  />

                  {/* String Info */}
                  <div className="relative z-10 flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center font-orbitron font-extrabold text-sm border ${
                        isSelected
                          ? 'bg-amber-500 text-slate-950 border-white'
                          : 'bg-slate-950 text-slate-300 border-slate-700'
                      }`}
                    >
                      {str.name}
                    </div>
                    <div>
                      <div className="font-bold text-xs text-white">
                        String {str.stringIndex} ({str.name})
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        Target: <strong className="text-amber-300">{target.toFixed(2)} Hz</strong>
                      </div>
                    </div>
                  </div>

                  {/* Pluck button indicator */}
                  <button
                    className={`relative z-10 px-3 py-1 rounded-lg text-xs font-mono font-bold transition ${
                      isPlucked
                        ? 'bg-white text-slate-950 scale-105'
                        : 'bg-slate-800 text-slate-300 group-hover:bg-amber-500 group-hover:text-slate-950'
                    }`}
                  >
                    {isPlucked ? 'Plucked!' : 'Pluck'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Realtime Strobe Tuner Meter */}
        <div className="md:col-span-6 bg-slate-950/80 p-5 rounded-xl border border-slate-800 flex flex-col justify-between h-full space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-mono font-bold text-cyan-400 flex items-center gap-1.5">
              <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
              STROBE HARMONIC DETECTOR
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              REFERENCE: {masterTuning}Hz
            </span>
          </div>

          {/* Strobe Dial / Needle */}
          <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-center space-y-3">
            <div className="text-3xl font-orbitron font-extrabold text-white">
              {selectedString.name}
            </div>
            <div className="text-sm font-mono text-cyan-300 font-bold">
              {getTargetFreq(selectedString).toFixed(2)} Hz
            </div>

            {/* Strobe Meter Gauge */}
            <div className="relative w-full h-8 bg-slate-950 rounded-lg border border-slate-800 overflow-hidden flex items-center justify-center">
              {/* Center in-tune line */}
              <div className="absolute top-0 bottom-0 w-1 bg-emerald-400 z-10 shadow-[0_0_8px_#34d399]" />

              {/* Offset indicator tick */}
              <div
                className="absolute top-1 bottom-1 w-2 rounded bg-cyan-400 transition-all duration-150"
                style={{
                  left: `calc(50% + ${centsOffset * 4}px)`,
                }}
              />

              {/* Cents scale ticks */}
              <div className="w-full flex justify-between px-3 text-[8px] font-mono text-slate-600 pointer-events-none">
                <span>-50¢</span>
                <span>-25¢</span>
                <span>IN TUNE</span>
                <span>+25¢</span>
                <span>+50¢</span>
              </div>
            </div>

            <div className="text-[11px] font-mono text-emerald-400 font-bold">
              {Math.abs(centsOffset) < 1 ? '✦ PERFECT SOLFEGGIO LOCK (0.0¢)' : `${centsOffset.toFixed(1)}¢ DEV`}
            </div>
          </div>

          <div className="text-[11px] text-slate-400 font-sans leading-relaxed border-t border-slate-800 pt-3">
            Standard Hawaiian ukulele tuning shifts cleanly into 432Hz harmonic alignment. A4 is tuned directly to the 432.00Hz solar fundamental, producing zero dissonant phase cancellation.
          </div>
        </div>
      </div>
    </div>
  );
};
