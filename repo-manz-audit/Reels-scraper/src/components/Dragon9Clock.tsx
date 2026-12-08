import React, { useEffect, useState } from 'react';
import { calculateDragon9Time, Dragon9TimeState } from '../utils/dragon9';
import { Clock, Activity, Calendar, Zap, Sparkles } from 'lucide-react';

export const Dragon9Clock: React.FC = () => {
  const [d9State, setD9State] = useState<Dragon9TimeState>(calculateDragon9Time());

  useEffect(() => {
    const timer = setInterval(() => {
      setD9State(calculateDragon9Time());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const apexMins = Math.floor(d9State.apexCountdownSeconds / 60);
  const apexSecs = d9State.apexCountdownSeconds % 60;
  const progressInHour = (d9State.minuteInHour / 54) * 100;

  return (
    <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
      {/* Background ambient wave glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
        {/* Left: Current D9 Hour & Progress */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-medium tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              DRAGON 9 TEMPORAL VECTOR
            </span>
            <span className="text-xs text-neutral-400 font-mono">1,440m Diurnal Budget</span>
          </div>

          <div className="flex items-baseline gap-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight font-mono text-white">
              Hour {d9State.d9HourIndex}
              <span className="text-neutral-500 text-xl font-normal"> / 26.667</span>
            </h2>
            <div className="text-sm font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
              {d9State.minuteInHour.toString().padStart(2, '0')}:
              {d9State.secondInMinute.toString().padStart(2, '0')} / 54:00m
            </div>
          </div>

          <p className="text-xs text-neutral-400 max-w-md">
            Decentralized natural time. Replaces rigid 60-minute synchronization with organic 54-minute harmonic resonance.
          </p>

          {/* 54-minute Progress Bar */}
          <div className="w-full max-w-md">
            <div className="flex justify-between text-[10px] text-neutral-500 font-mono mb-1">
              <span>0m Ascendance</span>
              <span className={d9State.isApexIntermission ? 'text-amber-400 font-semibold' : ''}>18m Apex Window</span>
              <span>36m Grounding</span>
              <span>54m Cycle End</span>
            </div>
            <div className="h-2 w-full bg-neutral-800 rounded-full overflow-hidden relative">
              {/* Apex window indicator mark (18m to 36m = 33.3% to 66.6%) */}
              <div className="absolute left-[33.33%] width-[33.33%] h-full bg-amber-500/20" />
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 rounded-full transition-all duration-1000 ease-linear"
                style={{ width: `${progressInHour}%` }}
              />
            </div>
          </div>
        </div>

        {/* Center: Apex Intermission Status */}
        <div className="flex-1 max-w-sm w-full bg-neutral-900/80 border border-neutral-800/80 rounded-xl p-3.5 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1.5 font-mono">
            <span className="flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              Apex Triad Window (18m)
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                d9State.isApexIntermission
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse'
                  : 'bg-neutral-800 text-neutral-400'
              }`}
            >
              {d9State.apexPhase}
            </span>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-xs text-neutral-400">Current Window Remaining:</span>
            <span className="font-mono text-lg font-bold text-amber-400">
              {apexMins.toString().padStart(2, '0')}:{apexSecs.toString().padStart(2, '0')}
            </span>
          </div>

          <p className="text-[11px] text-neutral-400 mt-1">
            {d9State.isApexIntermission
              ? 'Active Apex Intermission: System sync and manifest verification in harmonic equilibrium.'
              : 'Active Cycle: Continuous browser extraction and video stream harvesting.'}
          </p>
        </div>

        {/* Right: 13-Month Calendar & 432 Hz Baseline */}
        <div className="grid grid-cols-2 gap-3 w-full lg:w-auto">
          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-xl p-3 font-mono">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
              <Calendar className="w-3.5 h-3.5 text-cyan-400" />
              <span>13-Month Harmony</span>
            </div>
            <div className="text-sm font-bold text-white truncate max-w-[140px]">
              {d9State.monthName.split('-')[0]}
            </div>
            <div className="text-[11px] text-cyan-400">
              Day {d9State.dayOfMonth} / 28
            </div>
          </div>

          <div className="bg-neutral-900/80 border border-neutral-800/80 rounded-xl p-3 font-mono">
            <div className="flex items-center gap-1.5 text-xs text-neutral-400 mb-1">
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>Harmonic Tuning</span>
            </div>
            <div className="text-sm font-bold text-white">
              {d9State.frequencyHz} Hz
            </div>
            <div className="text-[11px] text-purple-400">
              Pythagorean Base
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
