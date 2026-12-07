import React, { useState, useEffect } from 'react';
import {
  DomainPath,
  MasterTuningHz,
  TwoPinPolarity,
  Dragon9ClockState,
  SuiteTheme,
} from '../types';
import { masterAudioEngine } from '../services/audioEngine';
import { applyThemeToCssVariables, SUITE_THEMES } from '../constants/themes';
import {
  Clock,
  Radio,
  Play,
  Square,
  Volume2,
  Sliders,
  Globe,
  Compass,
  Cpu,
  Layers,
  Sparkles,
  Zap,
  Scale,
  RefreshCw,
  Palette,
  Moon,
  Sun,
} from 'lucide-react';

interface Props {
  currentDomain: DomainPath;
  onSelectDomain: (d: DomainPath) => void;
  masterTuning: MasterTuningHz;
  onChangeTuning: (hz: MasterTuningHz) => void;
  polarity: TwoPinPolarity;
  onChangePolarity: (p: TwoPinPolarity) => void;
  bpm: number;
  onChangeBpm: (bpm: number) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  activeModule: string;
  onSelectModule: (m: string) => void;
  currentTheme: SuiteTheme;
  onChangeTheme: (theme: SuiteTheme) => void;
}

export const TemporalPolarityHeader: React.FC<Props> = ({
  currentDomain,
  onSelectDomain,
  masterTuning,
  onChangeTuning,
  polarity,
  onChangePolarity,
  bpm,
  onChangeBpm,
  isPlaying,
  onTogglePlay,
  activeModule,
  onSelectModule,
  currentTheme,
  onChangeTheme,
}) => {
  // Real-time Dragon 9 Clock
  const [clockState, setClockState] = useState<Dragon9ClockState>({
    d9Hour: 0,
    d9Minute: 0,
    d9Second: 0,
    utcTime: '',
    harmonicHz: 432,
    cycleName: 'Solar Harmonic Dawn',
    cyclePercent: 0,
  });

  const [showPolarityModal, setShowPolarityModal] = useState(false);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const utc = now.toISOString().substring(11, 19);

      // 54-minute hour calculation
      const totalMinutes = now.getHours() * 60 + now.getMinutes();
      const d9Hour = Math.floor(totalMinutes / 54);
      const d9Minute = totalMinutes % 54;
      const d9Second = now.getSeconds();

      const cyclePercent = ((d9Hour * 54 + d9Minute) / 1440) * 100;
      let cycleName = 'Solar Harmonic Dawn (Phase I)';
      if (cyclePercent > 25 && cyclePercent <= 50) {
        cycleName = 'Midday Apex Combustion (Phase II)';
      } else if (cyclePercent > 50 && cyclePercent <= 75) {
        cycleName = 'Egress Twilight Descent (Phase III)';
      } else if (cyclePercent > 75) {
        cycleName = 'Sovereign Night Mesh (Phase IV)';
      }

      setClockState({
        d9Hour,
        d9Minute,
        d9Second,
        utcTime: utc,
        harmonicHz: masterTuning,
        cycleName,
        cyclePercent,
      });
    };

    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, [masterTuning]);

  const handleAlphaChange = (val: number) => {
    if (polarity.autoHomeostasis) {
      // Balance equilibrium
      onChangePolarity({
        ...polarity,
        alphaGrounding: val,
        betaAdaptability: 100 - val,
        equilibriumRatio: parseFloat((val / (100 - val || 1)).toFixed(2)),
      });
    } else {
      onChangePolarity({
        ...polarity,
        alphaGrounding: val,
      });
    }
  };

  const handleBetaChange = (val: number) => {
    if (polarity.autoHomeostasis) {
      onChangePolarity({
        ...polarity,
        betaAdaptability: val,
        alphaGrounding: 100 - val,
        equilibriumRatio: parseFloat(((100 - val) / (val || 1)).toFixed(2)),
      });
    } else {
      onChangePolarity({
        ...polarity,
        betaAdaptability: val,
      });
    }
  };

  return (
    <header
      className="backdrop-blur-md sticky top-0 z-40 transition-all border-b"
      style={{
        backgroundColor: 'var(--theme-surface, rgba(3, 7, 18, 0.9))',
        borderColor: 'var(--theme-border, rgba(6, 182, 212, 0.2))',
      }}
    >
      {/* Top Banner Status Bar: Dragon 9 Temporal Clock & Two-Pin Equilibrium */}
      <div className="max-w-7xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between text-xs font-mono text-slate-400 gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 font-bold text-cyan-400 tracking-wider">
            <Radio className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="font-orbitron font-extrabold text-[11px] text-white">DRAGON 9</span>
            <span className="text-slate-500">//</span>
            <span className="text-emerald-400">SOVEREIGN SUITE</span>
          </div>

          <span className="text-slate-600 hidden sm:inline">|</span>

          {/* Temporal Clock */}
          <div className="flex items-center gap-1.5 text-slate-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-500">D9 CLOCK:</span>
            <span className="text-amber-300 font-bold font-mono">
              {String(clockState.d9Hour).padStart(2, '0')}:{String(clockState.d9Minute).padStart(2, '0')}:{String(clockState.d9Second).padStart(2, '0')}
            </span>
            <span className="text-[10px] text-slate-500 hidden md:inline">
              (54m/h · UTC {clockState.utcTime})
            </span>
          </div>
        </div>

        {/* Polarity & Tuning Controls */}
        <div className="flex items-center gap-2 sm:gap-4 text-[11px]">
          {/* Two-Pin Polarity Indicator Pill */}
          <button
            onClick={() => setShowPolarityModal(!showPolarityModal)}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-200 transition-all cursor-pointer"
            title="Configure Two-Pin Polarity Core Homeostasis"
          >
            <Scale className="w-3.5 h-3.5 text-cyan-400" />
            <span>CORE POLARITY:</span>
            <span className="text-cyan-300 font-bold">α:{polarity.alphaGrounding}%</span>
            <span className="text-slate-600">/</span>
            <span className="text-pink-400 font-bold">β:{polarity.betaAdaptability}%</span>
          </button>

          {/* Harmonic Frequency Selector */}
          <div className="flex items-center gap-1 bg-slate-900 p-0.5 rounded border border-slate-800">
            {([432, 528, 440] as MasterTuningHz[]).map((hz) => (
              <button
                key={hz}
                onClick={() => onChangeTuning(hz)}
                className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono transition cursor-pointer ${
                  masterTuning === hz
                    ? hz === 432
                      ? 'bg-cyan-500 text-slate-950 shadow-sm'
                      : hz === 528
                      ? 'bg-emerald-500 text-slate-950 shadow-sm'
                      : 'bg-slate-700 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
                title={`Lock acoustic oscillators to ${hz}Hz reference frequency`}
              >
                {hz}Hz
              </button>
            ))}
          </div>

          {/* Theme Switcher: Cyber-Neon, Deep Space Void, Golden Solfeggio */}
          <div className="flex items-center gap-1 bg-slate-900/90 p-0.5 rounded-lg border border-slate-800">
            {[
              { id: 'cyber-neon', label: 'Cyber-Neon', icon: Sparkles, color: '#06b6d4' },
              { id: 'deep-space-void', label: 'Deep Space Void', icon: Moon, color: '#a855f7' },
              { id: 'golden-solfeggio', label: 'Golden Solfeggio', icon: Sun, color: '#f59e0b' },
            ].map((t) => {
              const Icon = t.icon;
              const isActive = currentTheme === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    onChangeTheme(t.id as SuiteTheme);
                    applyThemeToCssVariables(t.id as SuiteTheme);
                  }}
                  className={`flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold font-mono transition cursor-pointer ${
                    isActive
                      ? 'shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                  style={{
                    backgroundColor: isActive ? `${t.color}25` : undefined,
                    color: isActive ? t.color : undefined,
                    border: isActive ? `1px solid ${t.color}60` : '1px solid transparent',
                  }}
                  title={`Switch theme to ${t.label}`}
                >
                  <Icon className="w-3 h-3" style={{ color: t.color }} />
                  <span className="hidden sm:inline">{t.label}</span>
                </button>
              );
            })}
          </div>

          {/* Catchphrase Pill */}
          <span className="hidden xl:inline text-[10px] font-orbitron font-extrabold text-cyan-300 px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30">
            ¡VIVA LA RESOLUTION!
          </span>
        </div>
      </div>

      {/* Main Bar: 3-Path Domain Selector, Transport Controls & Suite Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3 border-t border-slate-800/80">
        {/* Domain Switcher */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-widest hidden sm:inline">
            3-PATH DOMAIN:
          </span>
          <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 text-xs font-mono">
            <button
              onClick={() => onSelectDomain('site')}
              className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                currentDomain === 'site'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="fluidmotiontv.site (PWA Hubs & Local Node Mesh)"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>.site</span>
              <span className="text-[9px] opacity-75 font-normal">(PWA Hub)</span>
            </button>

            <button
              onClick={() => onSelectDomain('tech')}
              className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                currentDomain === 'tech'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="fluidmotiontv.tech (E-book Storefront & Technical Manuals)"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>.tech</span>
              <span className="text-[9px] opacity-75 font-normal">(Storefront)</span>
            </button>

            <button
              onClick={() => onSelectDomain('online')}
              className={`px-2.5 py-1 rounded-lg font-bold transition flex items-center gap-1.5 cursor-pointer ${
                currentDomain === 'online'
                  ? 'bg-pink-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
              title="dragon9.online (The Broadcast Theater & 1080p Live Stream)"
            >
              <Radio className="w-3.5 h-3.5" />
              <span>.online</span>
              <span className="text-[9px] opacity-75 font-normal">(Theater)</span>
            </button>
          </div>
        </div>

        {/* Master Transport & Module Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Transport Bar */}
          <div className="flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 font-mono text-xs">
            <button
              onClick={onTogglePlay}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg font-bold transition cursor-pointer ${
                isPlaying
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-md shadow-rose-500/30 animate-pulse'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/30'
              }`}
              title="Play/Stop Multi-Track Master Transport"
            >
              {isPlaying ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlaying ? 'STOP' : 'PLAY LOOP'}</span>
            </button>

            <div className="flex items-center gap-1.5 pl-2 border-l border-slate-800">
              <span className="text-slate-400 text-[10px]">BPM:</span>
              <input
                type="number"
                min={40}
                max={240}
                value={bpm}
                onChange={(e) => onChangeBpm(Number(e.target.value))}
                className="w-12 bg-slate-950 border border-slate-800 rounded px-1.5 py-0.5 text-center text-xs font-bold text-cyan-400 focus:outline-none focus:border-cyan-500"
              />
            </div>
          </div>

          {/* Module Tabs */}
          <nav className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800 font-mono text-xs">
            {[
              { id: 'music_suite', label: 'Music Suite' },
              { id: 'vocal_recorder', label: 'Vocal Studio' },
              { id: 'shader_3d', label: '3D Shader & Video' },
              { id: 'export_center', label: 'Export Center' },
              { id: 'super_puff_mc', label: 'Super Puff MC' },
              { id: 'matrix_3x3', label: '3x3 Matrix' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => onSelectModule(tab.id)}
                className={`px-2.5 py-1 rounded-lg font-medium transition cursor-pointer ${
                  activeModule === tab.id
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Two-Pin Polarity Modal Dropdown */}
      {showPolarityModal && (
        <div className="absolute top-full left-0 right-0 bg-slate-950/95 border-b border-cyan-500/30 p-4 shadow-2xl backdrop-blur-xl z-50">
          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            {/* Alpha Pin */}
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-cyan-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-cyan-400 uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-cyan-400" />
                  Alpha Pin: Static Reference (Stability & Grounding)
                </span>
                <span className="text-white font-bold">{polarity.alphaGrounding}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={polarity.alphaGrounding}
                onChange={(e) => handleAlphaChange(Number(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
              />
              <p className="text-[11px] text-slate-400 font-sans">
                Anchors invariant rules, 432Hz fundamental math, and persistent vector logs.
              </p>
            </div>

            {/* Beta Pin */}
            <div className="bg-slate-900/80 p-3.5 rounded-xl border border-pink-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-pink-400 uppercase flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-pink-400" />
                  Beta Pin: Dynamic Reactor (Mutation & Adaptability)
                </span>
                <span className="text-white font-bold">{polarity.betaAdaptability}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={polarity.betaAdaptability}
                onChange={(e) => handleBetaChange(Number(e.target.value))}
                className="w-full accent-pink-400 cursor-pointer h-1.5 bg-slate-800 rounded"
              />
              <p className="text-[11px] text-slate-400 font-sans">
                Governs creative improvisation, procedural Drum Monkey swing, and live frequency shifts.
              </p>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
