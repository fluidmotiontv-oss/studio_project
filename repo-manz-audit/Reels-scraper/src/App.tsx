import React, { useState } from 'react';
import { Dragon9Clock } from './components/Dragon9Clock';
import { Navigation, ActiveTab } from './components/Navigation';
import { ScriptViewer } from './components/ScriptViewer';
import { ManifestManager } from './components/ManifestManager';
import { TranscoderStudio } from './components/TranscoderStudio';
import { TerminalSimulator } from './components/TerminalSimulator';
import { Dragon9MatrixView } from './components/Dragon9MatrixView';
import { TreatmentSheetModal } from './components/TreatmentSheetModal';
import { INITIAL_MOCK_TOKENS } from './utils/scriptTemplates';
import { ReelToken } from './types';
import { calculateDragon9Time } from './utils/dragon9';
import {
  Waves,
  Shield,
  FileCode,
  Download,
  Terminal,
  ExternalLink,
  Cpu,
  Sparkles,
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('script');
  const [tokens, setTokens] = useState<ReelToken[]>(INITIAL_MOCK_TOKENS);
  const [selectedToken, setSelectedToken] = useState<ReelToken | null>(null);

  const d9Time = calculateDragon9Time();

  const handleBatchTranscodeToWebM = (codec: 'av1' | 'vp9', resample432hz: boolean) => {
    setTokens((prev) =>
      prev.map((t) => {
        const origSize = t.file_size_bytes;
        const reductionFactor = codec === 'av1' ? 0.56 : 0.64;
        const newSizeBytes = Math.round(origSize * reductionFactor);
        const webmHash = Array.from(t.asset_id)
          .reverse()
          .join('');

        return {
          ...t,
          status: 'webm_archived',
          format: 'webm',
          codec_video: codec,
          codec_audio: 'opus',
          compression_ratio: Math.round((1 - reductionFactor) * 100),
          file_path: t.file_path.replace(/\.[a-z0-9]+$/i, '.webm'),
          file_size_bytes: newSizeBytes,
          source_sha256: t.source_sha256 || t.asset_id,
          asset_id: webmHash,
          token_id: `D9:${webmHash}`,
        };
      })
    );
  };

  const handleAddCustomReel = (url: string, title: string) => {
    const rawId = url.split('/').filter(Boolean).pop() || `${Date.now()}`;
    const hashHex = Array.from(rawId + Date.now().toString())
      .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
      .join('')
      .padEnd(64, '0')
      .substring(0, 64);

    let platform: ReelToken['platform'] = 'universal';
    if (url.includes('youtube') || url.includes('youtu.be')) platform = 'youtube';
    else if (url.includes('instagram')) platform = 'instagram';
    else if (url.includes('tiktok')) platform = 'tiktok';
    else if (url.includes('facebook') || url.includes('fb.watch')) platform = 'facebook';
    else if (url.includes('x.com') || url.includes('twitter')) platform = 'x';

    const newToken: ReelToken = {
      asset_id: hashHex,
      token_id: `D9:${hashHex}`,
      source_sha256: hashHex,
      permalink: url,
      video_id: rawId,
      platform,
      format: 'webm',
      codec_video: 'av1',
      codec_audio: 'opus',
      compression_ratio: 44.5,
      title: title || `${platform.toUpperCase()} Reel ${rawId} - Tim Dwen`,
      status: 'webm_archived',
      file_path: `./reels/${hashHex}.webm`,
      file_size_bytes: 24500000,
      duration_seconds: 45.0,
      extracted_at: new Date().toISOString(),
      d9_cycle: {
        hour_index: d9Time.d9HourIndex,
        hour_display: `Hour ${d9Time.d9HourIndex} / 26.667`,
        minute_in_hour: d9Time.minuteInHour,
        apex_phase: d9Time.apexPhase as any,
        harmonic_hz: 432,
        calendar_month: d9Time.monthName,
      },
    };

    setTokens((prev) => [newToken, ...prev]);
  };

  const handleUpdateToken = (updatedToken: ReelToken) => {
    setTokens((prev) =>
      prev.map((t) => (t.asset_id === updatedToken.asset_id ? updatedToken : t))
    );
  };

  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col font-sans selection:bg-emerald-500/30 selection:text-white">
      {/* Top Header */}
      <header className="border-b border-neutral-800/80 bg-neutral-950/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-950/50">
              <Waves className="w-5 h-5 text-white" />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-mono font-extrabold text-base sm:text-lg tracking-tight text-white flex items-center gap-1.5">
                  <span>#fluidmotiontv</span>
                  <span className="text-emerald-400 font-normal">Extraction Agent</span>
                </h1>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hidden sm:inline-block">
                  Dragon 9 Core
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 font-mono">
                Creator: <span className="text-neutral-200 font-medium">Tim Dwen</span> • Universal Multi-Platform Engine (YouTube • IG • TikTok • FB • X) • WebM AV1 + Opus 432Hz
              </p>
            </div>
          </div>

          {/* Quick status pills */}
          <div className="flex items-center gap-2 font-mono text-xs">
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-cyan-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>WebM Sovereign Standard</span>
            </div>

            <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300">
              <Cpu className="w-3.5 h-3.5 text-cyan-400" />
              <span>antiX / Termux Node</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>D9 Hour {d9Time.d9HourIndex}/26.667</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Real-time Dragon 9 Clock Banner */}
        <Dragon9Clock />

        {/* Tab Navigation */}
        <Navigation
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          catalogedCount={tokens.filter((t) => t.status === 'cataloged' || t.status === 'webm_archived').length}
        />

        {/* Tab Content Panels */}
        <section className="transition-all duration-200">
          {activeTab === 'script' && <ScriptViewer />}

          {activeTab === 'manifest' && (
            <ManifestManager
              tokens={tokens}
              onSelectToken={setSelectedToken}
              onAddCustomReel={handleAddCustomReel}
              onUpdateToken={handleUpdateToken}
            />
          )}

          {activeTab === 'transcoder' && (
            <TranscoderStudio
              tokens={tokens}
              onBatchTranscodeToWebM={handleBatchTranscodeToWebM}
            />
          )}

          {activeTab === 'terminal' && <TerminalSimulator />}

          {activeTab === 'clock' && <Dragon9MatrixView />}
        </section>
      </main>

      {/* Modal for Treatment Sheet */}
      <TreatmentSheetModal
        token={selectedToken}
        onClose={() => setSelectedToken(null)}
      />

      {/* Footer */}
      <footer className="border-t border-neutral-800/80 bg-neutral-950/80 py-4 font-mono text-xs text-neutral-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            #fluidmotiontv Autonomous Browser Engine • Architected for Tim Dwen
          </div>
          <div className="flex items-center gap-4 text-[11px] text-neutral-400">
            <span>54m Hour Cadence</span>
            <span>•</span>
            <span>18m Apex Triad</span>
            <span>•</span>
            <span>432 Hz Pythagorean</span>
            <span>•</span>
            <span className="text-emerald-400">master_token_compilation.json</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
