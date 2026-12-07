import React, { useState, useEffect, useRef } from 'react';
import {
  ProductionSuitePreset,
  MasterTuningHz,
  TwoPinPolarity,
} from '../types';
import {
  masterAudioEngine,
  DEFAULT_SOVEREIGN_PRESETS,
} from '../services/audioEngine';
import { askSuperPuff, speakSuperPuff } from '../services/geminiService';
import confetti from 'canvas-confetti';
import {
  Save,
  Upload,
  Download,
  FolderOpen,
  Trash2,
  Check,
  Copy,
  Sparkles,
  FileCode,
  Music,
  Sliders,
  Flame,
  Radio,
  Clock,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
  bpm: number;
  polarity: TwoPinPolarity;
  onTuningChange?: (tuning: MasterTuningHz) => void;
  onBpmChange?: (bpm: number) => void;
  onPolarityChange?: (polarity: TwoPinPolarity) => void;
}

const LOCAL_STORAGE_KEY = 'dragon9_sovereign_presets';

export const PresetManager: React.FC<Props> = ({
  masterTuning,
  bpm,
  polarity,
  onTuningChange,
  onBpmChange,
  onPolarityChange,
}) => {
  // Preset name and description inputs for saving
  const [newPresetName, setNewPresetName] = useState('');
  const [newPresetDesc, setNewPresetDesc] = useState('');
  const [authorName, setAuthorName] = useState('Super Puff Producer');

  // List of user-saved presets in localStorage
  const [userPresets, setUserPresets] = useState<ProductionSuitePreset[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.warn('Failed to read presets from localStorage:', e);
    }
    return [];
  });

  // Active / Selected Preset
  const [activePresetId, setActivePresetId] = useState<string>('preset-432-dub');
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [showJsonInspector, setShowJsonInspector] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Clear notification after 4 seconds
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(() => {
      setNotification(null);
    }, 4000);
    return () => clearTimeout(timer);
  }, [notification]);

  // Combined presets: defaults + user saved
  const allPresets = [...DEFAULT_SOVEREIGN_PRESETS, ...userPresets];

  // Save current preset to Local Library and optionally download JSON
  const handleSavePreset = (downloadAsJson: boolean = false) => {
    const name = newPresetName.trim() || `Dragon9_Preset_${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
    const currentPreset = masterAudioEngine.getCurrentPreset(name, newPresetDesc.trim(), polarity);
    currentPreset.author = authorName.trim() || 'Sovereign Producer';

    // Save to user presets in localStorage
    const updatedUserPresets = [currentPreset, ...userPresets.filter((p) => p.name !== name)];
    setUserPresets(updatedUserPresets);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedUserPresets));
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }

    setActivePresetId(currentPreset.id);

    // If requested, download JSON file
    if (downloadAsJson) {
      downloadPresetJsonFile(currentPreset);
    }

    confetti({
      particleCount: 45,
      spread: 60,
      origin: { y: 0.65 },
      colors: ['#06b6d4', '#10b981', '#f59e0b', '#ec4899'],
    });

    setNotification({
      type: 'success',
      message: `Preset "${name}" saved ${downloadAsJson ? '& downloaded as JSON file!' : 'to local library!'}`,
    });

    setNewPresetName('');
    setNewPresetDesc('');
  };

  // Helper to trigger browser download of JSON file
  const downloadPresetJsonFile = (preset: ProductionSuitePreset) => {
    const jsonString = JSON.stringify(preset, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeFileName = preset.name.toLowerCase().replace(/[^a-z0-9_-]/g, '_');
    link.href = url;
    link.download = `${safeFileName}.dragon9-preset.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Load a preset into Master Audio Engine and notify UI
  const handleLoadPreset = (preset: ProductionSuitePreset) => {
    try {
      masterAudioEngine.loadPreset(preset);
      setActivePresetId(preset.id);

      if (preset.tuningHz && onTuningChange) {
        onTuningChange(preset.tuningHz);
      }
      if (preset.bpm && onBpmChange) {
        onBpmChange(preset.bpm);
      }
      if (preset.polarity && onPolarityChange) {
        onPolarityChange(preset.polarity);
      }

      confetti({
        particleCount: 50,
        spread: 70,
        origin: { y: 0.7 },
        colors: ['#06b6d4', '#10b981', '#f59e0b', '#ec4899'],
      });

      setNotification({
        type: 'success',
        message: `Preset "${preset.name}" loaded! Lotus Piano, Bass Dragon, and Drum Monkey synchronized.`,
      });

      // Quick Super Puff announcement
      const announcement = `¡Viva la resolution! Preset "${preset.name}" loaded into the sovereign core at ${preset.tuningHz} hertz!`;
      speakSuperPuff(announcement);
    } catch (err: any) {
      console.error(err);
      setNotification({
        type: 'error',
        message: `Failed to load preset: ${err.message}`,
      });
    }
  };

  // Handle JSON file upload from user's filesystem
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text);

        // Validation of required structures
        if (!parsed.lotus || !parsed.bassDragon || !parsed.drumMonkey) {
          throw new Error('Invalid Dragon 9 preset file: missing lotus, bassDragon, or drumMonkey configurations.');
        }

        const importedPreset: ProductionSuitePreset = {
          id: parsed.id || `preset_imported_${Date.now()}`,
          name: parsed.name || file.name.replace(/\.[^/.]+$/, ''),
          author: parsed.author || 'Imported File',
          description: parsed.description || 'Imported from local JSON file',
          createdAt: parsed.createdAt || new Date().toISOString(),
          tuningHz: parsed.tuningHz || 432,
          bpm: parsed.bpm || 88,
          lotus: {
            pattern: Array.isArray(parsed.lotus?.pattern) ? parsed.lotus.pattern : masterAudioEngine.lotusPattern,
            arpeggiatorOn: parsed.lotus?.arpeggiatorOn ?? false,
            arpeggioSpeedMs: parsed.lotus?.arpeggioSpeedMs ?? 180,
          },
          bassDragon: {
            pattern: Array.isArray(parsed.bassDragon?.pattern) ? parsed.bassDragon.pattern : masterAudioEngine.bassPattern,
            subHz: parsed.bassDragon?.subHz ?? 42,
            driveLevel: parsed.bassDragon?.driveLevel ?? 65,
            glideTimeMs: parsed.bassDragon?.glideTimeMs ?? 120,
          },
          drumMonkey: {
            pattern: Array.isArray(parsed.drumMonkey?.pattern) ? parsed.drumMonkey.pattern : masterAudioEngine.drumPattern,
            activeStyle: parsed.drumMonkey?.activeStyle ?? 'reggae_dub',
            swingAmount: parsed.drumMonkey?.swingAmount ?? 20,
          },
          polarity: parsed.polarity || polarity,
        };

        // Add to user presets
        const updated = [importedPreset, ...userPresets.filter((p) => p.name !== importedPreset.name)];
        setUserPresets(updated);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
        } catch (err) {
          console.warn('Failed to save imported preset to localStorage:', err);
        }

        // Apply immediately
        handleLoadPreset(importedPreset);
      } catch (err: any) {
        console.error(err);
        setNotification({
          type: 'error',
          message: `JSON Import Error: ${err.message}`,
        });
      }
    };
    reader.readAsText(file);

    // Reset file input so same file can be reloaded if edited
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Delete custom preset
  const handleDeleteUserPreset = (id: string, name: string) => {
    const updated = userPresets.filter((p) => p.id !== id);
    setUserPresets(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {}

    setNotification({
      type: 'success',
      message: `Preset "${name}" removed from local library.`,
    });
  };

  // Current active preset object for raw inspection
  const activePreset = allPresets.find((p) => p.id === activePresetId) || masterAudioEngine.getCurrentPreset('Current Unsaved State', 'Active live settings', polarity);

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(activePreset, null, 2));
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  return (
    <div className="bg-slate-950 p-5 rounded-2xl border border-cyan-500/30 space-y-5 font-mono text-xs">
      {/* Module Title & Quick Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
            <h3 className="font-orbitron text-base font-bold text-white tracking-wide flex items-center gap-2">
              PRESET MANAGER
              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono border border-amber-500/30 font-bold">
                JSON CONFIG ENGINE
              </span>
            </h3>
          </div>
          <p className="text-xs text-slate-400 font-sans mt-0.5">
            Save, name, and load configurations for Lotus Piano, Bass Dragon, and Drum Monkey as sovereign JSON files.
          </p>
        </div>

        {/* Load JSON File Trigger */}
        <div className="flex items-center gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json,application/json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/40 text-cyan-300 font-bold transition cursor-pointer text-xs"
            title="Load a .json preset file from your computer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Load JSON File</span>
          </button>
        </div>
      </div>

      {/* Feedback Notification Banner */}
      {notification && (
        <div
          className={`p-3 rounded-xl border flex items-center justify-between gap-2 transition-all ${
            notification.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-200'
              : 'bg-rose-950/70 border-rose-500/50 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            )}
            <span className="font-sans text-xs">{notification.message}</span>
          </div>
          <span className="text-[10px] opacity-75 font-mono">auto-closing</span>
        </div>
      )}

      {/* Save Current Configuration Panel */}
      <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-300 font-bold">
          <span className="flex items-center gap-2 text-amber-300">
            <Save className="w-4 h-4" />
            SAVE CURRENT SUITE CONFIGURATION
          </span>
          <span className="text-[10px] text-slate-500 font-normal">
            Captures 35-petal Lotus, Bass Dragon 808, and Drum Monkey patterns
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-4">
            <label className="text-[10px] text-slate-400 block mb-1">Preset Name:</label>
            <input
              type="text"
              value={newPresetName}
              onChange={(e) => setNewPresetName(e.target.value)}
              placeholder="e.g. My 432Hz Solar Dub Master"
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-5">
            <label className="text-[10px] text-slate-400 block mb-1">Description / Notes:</label>
            <input
              type="text"
              value={newPresetDesc}
              onChange={(e) => setNewPresetDesc(e.target.value)}
              placeholder="e.g. Fast breakbeats, 42Hz sub punch, major pentatonic"
              className="w-full bg-slate-950 border border-slate-800 focus:border-amber-500 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3 flex items-end gap-1.5">
            <button
              onClick={() => handleSavePreset(false)}
              className="flex-1 py-1.5 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold border border-amber-500/30 text-xs transition cursor-pointer text-center"
              title="Save to browser library"
            >
              Save to Library
            </button>
            <button
              onClick={() => handleSavePreset(true)}
              className="py-1.5 px-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1 shadow-md shadow-amber-500/20"
              title="Save and download as a .json file immediately"
            >
              <Download className="w-3.5 h-3.5" />
              <span>.JSON</span>
            </button>
          </div>
        </div>
      </div>

      {/* Preset Library Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span className="font-bold text-slate-200 flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-cyan-400" />
            CONFIGURED SOVEREIGN PRESET VAULT ({allPresets.length})
          </span>
          <span className="text-[10px] text-slate-500">
            Click &quot;Load&quot; to apply all settings across the music suite
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
          {allPresets.map((preset) => {
            const isCurrentlyActive = activePresetId === preset.id;
            const isDefault = DEFAULT_SOVEREIGN_PRESETS.some((dp) => dp.id === preset.id);

            // Compute summary statistics
            const lotusActiveSteps = (preset.lotus?.pattern || []).filter((idx) => idx >= 0).length;
            const bassActiveSteps = (preset.bassDragon?.pattern || []).filter((b) => b.active).length;
            const drumKicks = (preset.drumMonkey?.pattern || []).filter((d) => d.kick).length;
            const drumSnares = (preset.drumMonkey?.pattern || []).filter((d) => d.snare).length;

            return (
              <div
                key={preset.id}
                className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2.5 transition-all ${
                  isCurrentlyActive
                    ? 'bg-slate-900 border-cyan-400/80 shadow-lg shadow-cyan-500/10 ring-1 ring-cyan-500/30'
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Header row */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-orbitron font-bold text-xs text-white truncate max-w-[200px]">
                      {preset.name}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-cyan-300 font-mono">
                        {preset.tuningHz || 432}Hz
                      </span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-slate-800 text-amber-300 font-mono">
                        {preset.bpm || 88} BPM
                      </span>
                      {isDefault && (
                        <span className="text-[8px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-mono uppercase">
                          SOVEREIGN
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-400 font-sans leading-tight line-clamp-2">
                    {preset.description || 'Custom sovereign configuration.'}
                  </p>
                </div>

                {/* Subsystem Telemetry Badges */}
                <div className="grid grid-cols-3 gap-1.5 py-1.5 border-y border-slate-800/80 text-[10px] text-slate-400">
                  <div className="bg-slate-900/60 p-1.5 rounded border border-slate-850">
                    <span className="text-cyan-400 font-bold block">Lotus Piano</span>
                    <span className="text-[9px] text-slate-400">
                      {lotusActiveSteps} notes · {preset.lotus?.arpeggiatorOn ? 'Arp ON' : 'Arp OFF'}
                    </span>
                  </div>

                  <div className="bg-slate-900/60 p-1.5 rounded border border-slate-850">
                    <span className="text-rose-400 font-bold block">Bass 808</span>
                    <span className="text-[9px] text-slate-400">
                      {bassActiveSteps} steps · {preset.bassDragon?.subHz || 42}Hz
                    </span>
                  </div>

                  <div className="bg-slate-900/60 p-1.5 rounded border border-slate-850">
                    <span className="text-emerald-400 font-bold block">Drum Monkey</span>
                    <span className="text-[9px] text-slate-400 truncate block">
                      {preset.drumMonkey?.activeStyle || 'Groove'} · {drumKicks}K/{drumSnares}S
                    </span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-[9px] text-slate-500 font-mono truncate">
                    By {preset.author || 'Super Puff'}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => downloadPresetJsonFile(preset)}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-850 text-slate-300 text-[10px] font-mono border border-slate-800 transition cursor-pointer flex items-center gap-1"
                      title="Download this preset as a JSON file"
                    >
                      <Download className="w-3 h-3 text-cyan-400" />
                      <span>JSON</span>
                    </button>

                    {!isDefault && (
                      <button
                        onClick={() => handleDeleteUserPreset(preset.id, preset.name)}
                        className="p-1 rounded bg-slate-900 hover:bg-rose-950 text-slate-500 hover:text-rose-400 border border-slate-800 transition cursor-pointer"
                        title="Delete from custom library"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}

                    <button
                      onClick={() => handleLoadPreset(preset)}
                      className={`px-3 py-1 rounded-lg text-xs font-bold font-mono transition cursor-pointer flex items-center gap-1 ${
                        isCurrentlyActive
                          ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                          : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40'
                      }`}
                    >
                      {isCurrentlyActive ? <Check className="w-3 h-3" /> : <RotateCcw className="w-3 h-3" />}
                      <span>{isCurrentlyActive ? 'ACTIVE' : 'LOAD'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Raw JSON Code Inspector (Collapsible) */}
      <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
        <button
          onClick={() => setShowJsonInspector(!showJsonInspector)}
          className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
        >
          <span className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-cyan-400" />
            <span>INSPECT RAW PRESET JSON PAYLOAD: {activePreset.name}</span>
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-500 font-normal">
              {showJsonInspector ? 'Hide Code' : 'View Code'}
            </span>
            {showJsonInspector ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </div>
        </button>

        {showJsonInspector && (
          <div className="p-3 border-t border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono">
              <span>Ready for copy or external node deployment:</span>
              <button
                onClick={handleCopyJson}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-slate-700 cursor-pointer"
              >
                {copiedJson ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedJson ? 'COPIED!' : 'COPY JSON'}</span>
              </button>
            </div>
            <pre className="p-3 bg-slate-950 rounded-lg text-cyan-300 text-[10.5px] font-mono leading-relaxed max-h-48 overflow-y-auto border border-slate-850 select-all">
              {JSON.stringify(activePreset, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
};
