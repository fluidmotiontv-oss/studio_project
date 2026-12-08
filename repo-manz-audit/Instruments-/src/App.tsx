import React, { useState, useEffect } from 'react';
import {
  DomainPath,
  MasterTuningHz,
  TwoPinPolarity,
  SuiteTheme,
} from './types';
import { masterAudioEngine } from './services/audioEngine';
import { applyThemeToCssVariables } from './constants/themes';
import { TemporalPolarityHeader } from './components/TemporalPolarityHeader';
import { LotusPiano } from './components/LotusPiano';
import { Sub808Bass } from './components/Sub808Bass';
import { DrumMonkey } from './components/DrumMonkey';
import { UkuleleTuner } from './components/UkuleleTuner';
import { VocalRecorder } from './components/VocalRecorder';
import { ShaderStage } from './components/ShaderStage';
import { ExportCenter } from './components/ExportCenter';
import { SuperPuffMC } from './components/SuperPuffMC';
import { ThreePathMatrix } from './components/ThreePathMatrix';
import {
  Music,
  Mic,
  Film,
  Download,
  Sparkles,
  Layers,
  Flame,
  Radio,
  Sliders,
  Play,
  Square,
  Globe,
  Cpu,
  Tv,
} from 'lucide-react';

export default function App() {
  // Domain Path
  const [currentDomain, setCurrentDomain] = useState<DomainPath>('site');

  // Theme State: 'cyber-neon' | 'deep-space-void' | 'golden-solfeggio'
  const [currentTheme, setCurrentTheme] = useState<SuiteTheme>(() => {
    try {
      const saved = localStorage.getItem('dragon9_theme');
      if (saved === 'cyber-neon' || saved === 'deep-space-void' || saved === 'golden-solfeggio') {
        return saved;
      }
    } catch (e) {}
    return 'cyber-neon';
  });

  // Apply theme to document CSS variables on mount and whenever changed
  useEffect(() => {
    applyThemeToCssVariables(currentTheme);
  }, [currentTheme]);

  // Master Audio Settings
  const [masterTuning, setMasterTuning] = useState<MasterTuningHz>(432);
  const [bpm, setBpm] = useState<number>(88);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Two-Pin Polarity Core
  const [polarity, setPolarity] = useState<TwoPinPolarity>({
    alphaGrounding: 60, // Static Reference (Invariants, 432Hz math, Vector DB)
    betaAdaptability: 40, // Dynamic Reactor (Mutation, Creative improvisation)
    autoHomeostasis: true,
    equilibriumRatio: 1.5,
  });

  // Active Main Navigation Module
  const [activeModule, setActiveModule] = useState<string>('music_suite');

  // Sub-tab for Music Suite
  const [activeMusicSubTab, setActiveMusicSubTab] = useState<'all' | 'lotus' | 'bass808' | 'drums' | 'ukulele'>('all');

  // Handle master play toggle
  const handleTogglePlay = () => {
    if (isPlaying) {
      masterAudioEngine.stopTransport();
      setIsPlaying(false);
    } else {
      masterAudioEngine.setBpm(bpm);
      masterAudioEngine.startTransport();
      setIsPlaying(true);
    }
  };

  const handleChangeTuning = (hz: MasterTuningHz) => {
    setMasterTuning(hz);
    masterAudioEngine.setMasterTuning(hz);
  };

  const handleChangeBpm = (newBpm: number) => {
    setBpm(newBpm);
    masterAudioEngine.setBpm(newBpm);
  };

  return (
    <div
      className="min-h-screen text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200 transition-colors duration-300"
      style={{
        backgroundColor: 'var(--theme-bg, #030712)',
        color: 'var(--theme-text-primary, #f8fafc)',
      }}
    >
      {/* Universal Top Header with Dragon 9 Clock, Polarity Core, Theme Switcher, Domain Selector & Transport */}
      <TemporalPolarityHeader
        currentDomain={currentDomain}
        onSelectDomain={setCurrentDomain}
        masterTuning={masterTuning}
        onChangeTuning={handleChangeTuning}
        polarity={polarity}
        onChangePolarity={setPolarity}
        bpm={bpm}
        onChangeBpm={handleChangeBpm}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        activeModule={activeModule}
        onSelectModule={setActiveModule}
        currentTheme={currentTheme}
        onChangeTheme={setCurrentTheme}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        {/* ========================================================
            MODULE 1: MULTI-TRACK MUSIC SUITE
            (Lotus Piano 35 Petals, Bass Dragon Sub-808, Drum Monkey, Ukulele)
            ======================================================== */}
        {activeModule === 'music_suite' && (
          <div className="space-y-6">
            {/* Music Suite Sub-Navigator */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/60 p-2.5 rounded-2xl border border-slate-800 font-mono text-xs">
              <div className="flex items-center gap-1.5">
                <Music className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-slate-300">MULTI-TRACK INSTRUMENTS:</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: 'all', label: 'All 4 Instruments' },
                  { id: 'lotus', label: 'Lotus Piano (35 Petals)' },
                  { id: 'bass808', label: 'Bass Dragon Sub-808' },
                  { id: 'drums', label: 'Drum Monkey Orhan' },
                  { id: 'ukulele', label: 'Solfeggio Ukulele' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveMusicSubTab(tab.id as any)}
                    className={`px-3 py-1.5 rounded-xl border transition cursor-pointer font-bold ${
                      activeMusicSubTab === tab.id
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Instrument Panels */}
            {(activeMusicSubTab === 'all' || activeMusicSubTab === 'lotus') && (
              <LotusPiano masterTuning={masterTuning} isPlaying={isPlaying} />
            )}

            {(activeMusicSubTab === 'all' || activeMusicSubTab === 'bass808') && (
              <Sub808Bass masterTuning={masterTuning} isPlaying={isPlaying} />
            )}

            {(activeMusicSubTab === 'all' || activeMusicSubTab === 'drums') && (
              <DrumMonkey masterTuning={masterTuning} isPlaying={isPlaying} />
            )}

            {(activeMusicSubTab === 'all' || activeMusicSubTab === 'ukulele') && (
              <UkuleleTuner masterTuning={masterTuning} />
            )}
          </div>
        )}

        {/* ========================================================
            MODULE 2: SOVEREIGN VOCAL RECORDER
            (Live Mic Capture, Stem Alignment, Frequency Filtering)
            ======================================================== */}
        {activeModule === 'vocal_recorder' && (
          <VocalRecorder masterTuning={masterTuning} />
        )}

        {/* ========================================================
            MODULE 3: 3D SHADER & VIDEO PIPELINE
            (Lotus Core, Lunar Grid 1080p, WireGuard Mesh, Vortex 808)
            ======================================================== */}
        {activeModule === 'shader_3d' && (
          <ShaderStage masterTuning={masterTuning} />
        )}

        {/* ========================================================
            MODULE 4: EXPORT CENTER & PRESET MANAGER
            (Preset Manager, Multi-Track MIDI, Master Video, Audio Stems, Project JSON)
            ======================================================== */}
        {activeModule === 'export_center' && (
          <ExportCenter
            masterTuning={masterTuning}
            bpm={bpm}
            polarity={polarity}
            currentDomain={currentDomain}
            onTuningChange={handleChangeTuning}
            onBpmChange={handleChangeBpm}
            onPolarityChange={setPolarity}
          />
        )}

        {/* ========================================================
            MODULE 5: SUPER PUFF MC // MASTER OF CEREMONIES
            (Animated Face, Live Banter, ¡Viva la resolution!, Soundboard)
            ======================================================== */}
        {activeModule === 'super_puff_mc' && (
          <SuperPuffMC masterTuning={masterTuning} polarity={polarity} />
        )}

        {/* ========================================================
            MODULE 6: THE 3x3 CHOICE MATRIX
            (fluidmotiontv.site, fluidmotiontv.tech, dragon9.online)
            ======================================================== */}
        {activeModule === 'matrix_3x3' && (
          <ThreePathMatrix
            currentDomain={currentDomain}
            onSelectDomain={setCurrentDomain}
            masterTuning={masterTuning}
          />
        )}
      </main>

      {/* Global Sovereign Footer */}
      <footer
        className="border-t py-4 px-6 text-xs font-mono mt-auto transition-colors duration-300"
        style={{
          backgroundColor: 'var(--theme-surface, #030712)',
          borderColor: 'var(--theme-border, rgba(6, 182, 212, 0.2))',
          color: 'var(--theme-text-muted, #94a3b8)',
        }}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-pulse"
              style={{ backgroundColor: 'var(--theme-primary, #06b6d4)' }}
            />
            <span className="text-slate-200 font-bold font-orbitron">
              DRAGON 9 SOVEREIGN FULL PRODUCTION SUITE
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-pink-400 font-bold">¡VIVA LA RESOLUTION!</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] text-slate-400">
            <span>fluidmotiontv.site</span>
            <span>·</span>
            <span>fluidmotiontv.tech</span>
            <span>·</span>
            <span>dragon9.online</span>
            <span>·</span>
            <span className="text-cyan-400">{masterTuning}Hz Solfeggio Lock</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
