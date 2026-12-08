import React, { useState } from 'react';
import { ExportSettings, MasterTuningHz, TwoPinPolarity } from '../types';
import { masterAudioEngine, generate35LotusPetals } from '../services/audioEngine';
import { generateMidiFileBlob, MidiTrackData, MidiNoteEvent } from '../services/midiGenerator';
import { PresetManager } from './PresetManager';
import confetti from 'canvas-confetti';
import {
  Download,
  Film,
  Music,
  FileCode,
  Layers,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Clock,
  Radio,
  FileSpreadsheet,
  FolderOpen,
  Sliders,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
  bpm: number;
  polarity: TwoPinPolarity;
  currentDomain: string;
  onTuningChange?: (tuning: MasterTuningHz) => void;
  onBpmChange?: (bpm: number) => void;
  onPolarityChange?: (polarity: TwoPinPolarity) => void;
}

export const ExportCenter: React.FC<Props> = ({
  masterTuning,
  bpm,
  polarity,
  currentDomain,
  onTuningChange,
  onBpmChange,
  onPolarityChange,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'presets' | 'exports'>('presets');

  const [exportSettings, setExportSettings] = useState<ExportSettings>({
    includeLotus: true,
    includeBass808: true,
    includeDrums: true,
    includeVocals: true,
    exportFormat: 'midi',
    tempoBpm: bpm,
  });

  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  // 1. Multi-Track MIDI Export
  const handleExportMidi = () => {
    setIsExporting(true);
    setExportStatus('Compiling Multi-Track MIDI Event Matrix...');

    setTimeout(() => {
      try {
        const tracks: MidiTrackData[] = [];
        const petals = generate35LotusPetals(masterTuning);

        // Track 1: Lotus Flower Piano
        if (exportSettings.includeLotus) {
          const lotusEvents: MidiNoteEvent[] = [];
          masterAudioEngine.lotusPattern.forEach((petalIdx, step) => {
            if (petalIdx >= 0 && petals[petalIdx]) {
              const p = petals[petalIdx];
              const midiPitch = (p.octave + 1) * 12 + (p.id % 12);
              lotusEvents.push({
                midiPitch,
                step,
                durationSteps: 2,
                velocity: 96,
              });
            }
          });

          tracks.push({
            trackName: `Lotus_Piano_${masterTuning}Hz`,
            channel: 0,
            events: lotusEvents,
          });
        }

        // Track 2: Bass Dragon Sub-808
        if (exportSettings.includeBass808) {
          const bassEvents: MidiNoteEvent[] = [];
          const bassPitches = [36, 38, 41, 43]; // C2, D2, F2, G2

          masterAudioEngine.bassPattern.forEach((bStep, step) => {
            if (bStep.active) {
              const pitch = bassPitches[bStep.noteIndex % bassPitches.length];
              bassEvents.push({
                midiPitch: pitch,
                step,
                durationSteps: bStep.glide ? 4 : 2,
                velocity: bStep.accent ? 120 : 90,
              });
            }
          });

          tracks.push({
            trackName: 'Bass_Dragon_Sub808',
            channel: 1,
            events: bassEvents,
          });
        }

        // Track 3: Drum Monkey Orhan
        if (exportSettings.includeDrums) {
          const drumEvents: MidiNoteEvent[] = [];
          masterAudioEngine.drumPattern.forEach((dStep, step) => {
            if (dStep.kick) drumEvents.push({ midiPitch: 36, step, durationSteps: 1, velocity: 110 });
            if (dStep.snare) drumEvents.push({ midiPitch: 38, step, durationSteps: 1, velocity: 100 });
            if (dStep.hihatClosed) drumEvents.push({ midiPitch: 42, step, durationSteps: 1, velocity: 85 });
            if (dStep.hihatOpen) drumEvents.push({ midiPitch: 46, step, durationSteps: 2, velocity: 90 });
            if (dStep.perc) drumEvents.push({ midiPitch: 56, step, durationSteps: 1, velocity: 95 });
          });

          tracks.push({
            trackName: 'Drum_Monkey_Percussion',
            channel: 9, // Channel 10
            events: drumEvents,
          });
        }

        const midiBlob = generateMidiFileBlob(tracks, bpm);
        const url = URL.createObjectURL(midiBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Dragon9_Session_${masterTuning}Hz_${bpm}BPM.mid`;
        link.click();
        URL.revokeObjectURL(url);

        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#06b6d4', '#10b981', '#f59e0b'],
        });

        setExportStatus('Multi-Track MIDI File Exported Successfully!');
      } catch (err: any) {
        console.error(err);
        setExportStatus(`Export Error: ${err.message}`);
      } finally {
        setIsExporting(false);
      }
    }, 600);
  };

  // 2. Audio Stem WAV Export
  const handleExportStems = async (stemType: 'lotus' | 'bass' | 'drums' | 'master') => {
    setIsExporting(true);
    setExportStatus(`Rendering 432Hz ${stemType.toUpperCase()} Stem Audio (WAV)...`);

    try {
      const wavBlob = await masterAudioEngine.renderStemWav(stemType);
      const url = URL.createObjectURL(wavBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `Dragon9_${stemType.toUpperCase()}_Stem_${masterTuning}Hz.wav`;
      link.click();
      URL.revokeObjectURL(url);

      confetti({
        particleCount: 40,
        spread: 50,
        origin: { y: 0.7 },
        colors: ['#3b82f6', '#ec4899', '#10b981'],
      });

      setExportStatus(`${stemType.toUpperCase()} Stem WAV Downloaded!`);
    } catch (err: any) {
      console.error(err);
      setExportStatus(`Stem render error: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  // 3. Project Manifest JSON Export
  const handleExportProjectJson = () => {
    const projectBundle = {
      projectTitle: 'Dragon 9 Sovereign Media Suite Composition',
      masterTuningHz: masterTuning,
      tempoBpm: bpm,
      twoPinPolarity: polarity,
      activeDomain: currentDomain,
      timestamp: new Date().toISOString(),
      patterns: {
        lotusPattern: masterAudioEngine.lotusPattern,
        bass808Pattern: masterAudioEngine.bassPattern,
        drumMonkeyPattern: masterAudioEngine.drumPattern,
      },
      exportDirective: '¡Viva la resolution!',
    };

    const blob = new Blob([JSON.stringify(projectBundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Dragon9_Project_Bundle_${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);

    setExportStatus('Project Bundle JSON Downloaded!');
  };

  return (
    <div className="bg-slate-900/80 border border-cyan-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wide flex items-center gap-2">
              EXPORT CENTER &amp; PRESET MANAGER
              <span className="text-xs px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
                SOVEREIGN PIPELINE
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Save and load Lotus Piano, Bass Dragon, and Drum Monkey JSON presets · Multi-Track MIDI · 432Hz Audio Stems
          </p>
        </div>

        {/* Sub-Tab Navigation for Export Center */}
        <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800 font-mono text-xs">
          <button
            onClick={() => setActiveSubTab('presets')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'presets'
                ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Preset Manager (JSON)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('exports')}
            className={`px-3 py-1.5 rounded-lg font-bold transition cursor-pointer flex items-center gap-1.5 ${
              activeSubTab === 'exports'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Pipelines (MIDI/Audio)</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <div className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950/60 px-3 py-1.5 rounded-xl border border-emerald-500/30 flex items-center justify-between">
          <span>{exportStatus}</span>
          <button
            onClick={() => setExportStatus(null)}
            className="text-[10px] text-slate-400 hover:text-white font-normal"
          >
            dismiss
          </button>
        </div>
      )}

      {/* SECTION 1: PRESET MANAGER (Prominently displayed) */}
      {activeSubTab === 'presets' && (
        <PresetManager
          masterTuning={masterTuning}
          bpm={bpm}
          polarity={polarity}
          onTuningChange={onTuningChange}
          onBpmChange={onBpmChange}
          onPolarityChange={onPolarityChange}
        />
      )}

      {/* SECTION 2: 4 DEDICATED EXPORT CHANNELS */}
      {activeSubTab === 'exports' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
            {/* 1. Multi-Track MIDI Card */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-cyan-400 font-bold mb-1">
                  <Music className="w-4 h-4" />
                  <span>Multi-Track MIDI</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Generates a standard .mid file with separate channels for Lotus Piano, Bass Dragon 808, and Drum Monkey.
                </p>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                <div>• Lotus Piano (Ch 1)</div>
                <div>• Bass Dragon 808 (Ch 2)</div>
                <div>• Drum Monkey (Ch 10)</div>
              </div>

              <button
                onClick={handleExportMidi}
                disabled={isExporting}
                className="w-full py-2.5 px-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .MID</span>
              </button>
            </div>

            {/* 2. Audio Stems WAV Card */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-emerald-400 font-bold mb-1">
                  <Layers className="w-4 h-4" />
                  <span>432Hz Audio Stems</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Export high-fidelity uncompressed 16-bit 44.1kHz WAV stems tuned to {masterTuning}Hz.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-slate-900 text-[10px]">
                <button
                  onClick={() => handleExportStems('lotus')}
                  disabled={isExporting}
                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-850 text-cyan-300 border border-slate-800 transition cursor-pointer"
                >
                  Piano Stem
                </button>
                <button
                  onClick={() => handleExportStems('bass')}
                  disabled={isExporting}
                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-850 text-rose-300 border border-slate-800 transition cursor-pointer"
                >
                  808 Bass
                </button>
                <button
                  onClick={() => handleExportStems('drums')}
                  disabled={isExporting}
                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-850 text-amber-300 border border-slate-800 transition cursor-pointer"
                >
                  Drums Stem
                </button>
                <button
                  onClick={() => handleExportStems('master')}
                  disabled={isExporting}
                  className="p-1.5 rounded bg-slate-900 hover:bg-slate-850 text-emerald-300 border border-slate-800 transition cursor-pointer"
                >
                  Master Mix
                </button>
              </div>

              <button
                onClick={() => handleExportStems('master')}
                disabled={isExporting}
                className="w-full py-2.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Master WAV</span>
              </button>
            </div>

            {/* 3. Master Video Recording */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-pink-400 font-bold mb-1">
                  <Film className="w-4 h-4" />
                  <span>Master Video (.webm)</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Captures the 3D Shader Stage in 1080p synchronized with live multi-track audio playback.
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                <div>• Resolution: 1080p Lunar Grid</div>
                <div>• Audio Sync: {masterTuning}Hz Locked</div>
              </div>

              <button
                onClick={() => {
                  alert('Video Recording Stream Ready: Switch to 3D Shader tab and click "Snapshot" or capture via OBS Studio direct browser source.');
                }}
                className="w-full py-2.5 px-3 rounded-lg bg-pink-500 hover:bg-pink-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-pink-500/20"
              >
                <Film className="w-3.5 h-3.5" />
                <span>Record Stage Video</span>
              </button>
            </div>

            {/* 4. Project Manifest JSON */}
            <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center gap-2 text-amber-400 font-bold mb-1">
                  <FileCode className="w-4 h-4" />
                  <span>Sovereign JSON Bundle</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                  Export complete session bundle including patterns, Two-Pin polarity, and domain specs.
                </p>
              </div>

              <div className="space-y-1 pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                <div>• Cross-node mesh compatible</div>
                <div>• Termux &amp; antiX Linux ready</div>
              </div>

              <button
                onClick={handleExportProjectJson}
                className="w-full py-2.5 px-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/20"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .JSON</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
