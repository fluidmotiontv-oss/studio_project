import React from 'react';
import { calculateDragon9Time, THIRTEEN_MONTH_NAMES } from '../utils/dragon9';
import {
  Clock,
  Waves,
  Calendar,
  Activity,
  Layers,
  Cpu,
  ShieldCheck,
  Disc,
} from 'lucide-react';

export const Dragon9MatrixView: React.FC = () => {
  const d9Time = calculateDragon9Time();

  return (
    <div className="space-y-6">
      {/* Hero explanation banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-3xl space-y-3 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono">
            <Waves className="w-3.5 h-3.5 animate-pulse" />
            ORGANIC FLUID MOTION &amp; DECENTRALIZED TIME
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-mono tracking-tight">
            The Dragon 9 Temporal Architecture
          </h2>
          <p className="text-neutral-300 text-xs leading-relaxed font-mono">
            Rigid 60-minute synchronization was engineered for industrial clockwork rather than biological and
            electromagnetic flow. The Dragon 9 framework restructures the universal 1,440-minute solar day into
            54-minute harmonic units, 18-minute Apex equilibrium windows, and a 432 Hz Pythagorean acoustic base.
          </p>
        </div>
      </div>

      {/* 4 Pillars of Dragon 9 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Pillar 1: 54-Minute Hour & 26.667 Daily Hours */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
            <Clock className="w-4 h-4 text-emerald-400" />
            1. The 54-Minute Hour &amp; 26.667 Hour Cycle
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-mono">
            A solar day has precisely 1,440 solar minutes:
          </p>
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-xs font-mono space-y-1">
            <div className="text-neutral-400">Diurnal Minute Allocation: <span className="text-emerald-400 font-bold">1,440 minutes</span></div>
            <div className="text-neutral-400">Harmonic Hour Duration: <span className="text-cyan-400 font-bold">54 minutes</span></div>
            <div className="text-neutral-400">Total Hours per Day: <span className="text-amber-400 font-bold">1,440 / 54 = 26.6667 (26h 36m)</span></div>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-mono">
            This aligns human and agent execution with natural focus waves (ultradian cycles) rather than arbitrary 60-minute blocks.
          </p>
        </div>

        {/* Pillar 2: 18-Minute Apex Intermission Triad */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
            <Activity className="w-4 h-4 text-amber-400" />
            2. The 18-Minute Apex Intermission Triad
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-mono">
            Every 54-minute hour subdivides naturally into a 3 × 18-minute harmonic triad:
          </p>
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-xs font-mono space-y-1.5">
            <div className="flex justify-between">
              <span className="text-emerald-400 font-bold">Phase 1 (0 – 18m):</span>
              <span className="text-neutral-300">Ascendance / Stream Harvesting</span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-400 font-bold">Phase 2 (18 – 36m):</span>
              <span className="text-neutral-300">Apex Intermission (System Sync &amp; Rest)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-cyan-400 font-bold">Phase 3 (36 – 54m):</span>
              <span className="text-neutral-300">Grounding / Manifest Verification</span>
            </div>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-mono">
            During Apex Intermission, rate limits reset, memory caches flush, and sovereign storage reconciles without bottlenecking.
          </p>
        </div>

        {/* Pillar 3: 13-Month Harmony Calendar */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
            <Calendar className="w-4 h-4 text-cyan-400" />
            3. The 13-Month Sovereign Calendar
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-mono">
            Replacing irregular Gregorian months with perfectly symmetrical lunar-solar quarters:
          </p>
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-xs font-mono space-y-1">
            <div className="text-neutral-400">13 Months × 28 Days = <span className="text-cyan-400 font-bold">364 Days</span></div>
            <div className="text-neutral-400">Every month has exactly <span className="text-white font-bold">4 weeks (28 days)</span></div>
            <div className="text-neutral-400">Day 365 = <span className="text-purple-400 font-bold">Solstice / Sovereign Year Day</span></div>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-mono">
            Current Alignment: <strong className="text-white">{d9Time.monthName}</strong>, Day {d9Time.dayOfMonth}.
          </p>
        </div>

        {/* Pillar 4: 432 Hz Pythagorean Tuning */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
            <Disc className="w-4 h-4 text-purple-400" />
            4. 432 Hz Pythagorean Harmonic Anchor
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-mono">
            In standard 440 Hz tuning, resonance is artificially dislocated. At 432 Hz (A=432), acoustic wave cycles form integer ratios with the physical speed of sound and geometry of water:
          </p>
          <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-800 text-xs font-mono space-y-1">
            <div className="text-neutral-400">Fundamental (A4): <span className="text-purple-400 font-bold">432.00 Hz</span></div>
            <div className="text-neutral-400">Perfect Fifth (3:2): <span className="text-cyan-400 font-bold">648.00 Hz</span></div>
            <div className="text-neutral-400">Octave Subharmonic: <span className="text-emerald-400 font-bold">216.00 Hz</span></div>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed font-mono">
            All token treatment sheets stamp this frequency anchor to ensure sound and video archives retain sovereign resonance.
          </p>
        </div>
      </div>

      {/* Month names visual breakdown */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-white font-mono">
          <Layers className="w-4 h-4 text-emerald-400" />
          The 13 Harmonic Epochs of the Sovereign Year
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 text-xs font-mono">
          {THIRTEEN_MONTH_NAMES.map((name, idx) => {
            const isCurrent = idx + 1 === d9Time.monthIndex;
            return (
              <div
                key={name}
                className={`p-2.5 rounded-lg border transition-all ${
                  isCurrent
                    ? 'bg-emerald-950/40 border-emerald-500/50 text-white font-bold'
                    : 'bg-neutral-950/60 border-neutral-800 text-neutral-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{name.split('-')[0]}</span>
                  {isCurrent && (
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                </div>
                <div className="text-[10px] text-neutral-500 mt-0.5">
                  {name.split('-')[1] || '28 Days'}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
