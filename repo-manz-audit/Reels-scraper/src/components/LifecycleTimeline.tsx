import React from 'react';
import { ReelToken } from '../types';
import { generateTreatmentSheetFromToken } from '../utils/dragon9';
import {
  Clock,
  Download,
  Cpu,
  Hash,
  ShieldCheck,
  Archive,
  CheckCircle2,
  AlertCircle,
  Snowflake,
  HardDrive,
  Sparkles,
  ArrowRight,
  ExternalLink,
  FileCode,
} from 'lucide-react';

export type LifecycleStageKey =
  | 'pending_download'
  | 'downloading'
  | 'transcoding'
  | 'hashing'
  | 'cataloged'
  | 'cold_storage_ready';

export interface LifecycleStageConfig {
  key: LifecycleStageKey;
  stepNumber: number;
  label: string;
  shortLabel: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  activeColor: string;
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
}

export const LIFECYCLE_STAGES: LifecycleStageConfig[] = [
  {
    key: 'pending_download',
    stepNumber: 1,
    label: 'Pending Download',
    shortLabel: '1. Queue',
    description: 'Permapoint detected & validated. Awaiting worker stream assignment.',
    icon: Clock,
    activeColor: 'text-amber-400 bg-amber-500/20 border-amber-500/40',
    badgeBg: 'bg-amber-500/10',
    badgeText: 'text-amber-300',
    badgeBorder: 'border-amber-500/30',
  },
  {
    key: 'downloading',
    stepNumber: 2,
    label: 'Stream Ingestion',
    shortLabel: '2. Ingest',
    description: 'Acquiring direct original media stream via yt-dlp cookie-bridge.',
    icon: Download,
    activeColor: 'text-cyan-400 bg-cyan-500/20 border-cyan-500/40',
    badgeBg: 'bg-cyan-500/10',
    badgeText: 'text-cyan-300',
    badgeBorder: 'border-cyan-500/30',
  },
  {
    key: 'transcoding',
    stepNumber: 3,
    label: 'WebM Forge (AV1/VP9)',
    shortLabel: '3. WebM',
    description: 'Transcoding into open-standard WebM 10-bit + Opus 432 Hz Pythagorean audio.',
    icon: Cpu,
    activeColor: 'text-purple-400 bg-purple-500/20 border-purple-500/40',
    badgeBg: 'bg-purple-500/10',
    badgeText: 'text-purple-300',
    badgeBorder: 'border-purple-500/30',
  },
  {
    key: 'hashing',
    stepNumber: 4,
    label: 'Being Hashed (SHA-256)',
    shortLabel: '4. Hashing',
    description: 'Streaming 64KB blocks through SHA-256 engine to establish permanent D9 token ID.',
    icon: Hash,
    activeColor: 'text-fuchsia-400 bg-fuchsia-500/20 border-fuchsia-500/40',
    badgeBg: 'bg-fuchsia-500/10',
    badgeText: 'text-fuchsia-300',
    badgeBorder: 'border-fuchsia-500/30',
  },
  {
    key: 'cold_storage_ready',
    stepNumber: 5,
    label: 'Ready for Cold Storage',
    shortLabel: '5. Cold Vault',
    description: 'Cryptographically sealed in sovereign local storage. Air-gap & P2P backup ready.',
    icon: Archive,
    activeColor: 'text-emerald-400 bg-emerald-500/20 border-emerald-500/40',
    badgeBg: 'bg-emerald-500/10',
    badgeText: 'text-emerald-300',
    badgeBorder: 'border-emerald-500/30',
  },
];

/**
 * Maps a ReelToken to its effective LifecycleStageKey
 */
export function getTokenLifecycleStage(token: ReelToken): LifecycleStageKey {
  if (token.lifecycle_stage) return token.lifecycle_stage;
  if (token.status === 'pending') return 'pending_download';
  if (token.status === 'downloading') return 'downloading';
  if (token.status === 'transcoding') return 'transcoding';
  if (token.status === 'hashed') return 'hashing';
  if (token.status === 'webm_archived') return 'cold_storage_ready';
  if (token.status === 'cataloged') return 'cold_storage_ready';
  return 'pending_download';
}

/**
 * Compact inline timeline stepper rendered directly inside table rows
 */
export const LifecycleMiniStepper: React.FC<{
  stage: LifecycleStageKey;
  token: ReelToken;
  onAdvanceStage?: (tokenId: string) => void;
}> = ({ stage, token, onAdvanceStage }) => {
  const currentStageIndex = LIFECYCLE_STAGES.findIndex((s) => s.key === stage);
  const currentConfig = LIFECYCLE_STAGES[currentStageIndex] || LIFECYCLE_STAGES[0];
  const Icon = currentConfig.icon;

  return (
    <div className="space-y-1.5 min-w-[210px]">
      {/* Top Status Pill with Beacon */}
      <div className="flex items-center justify-between gap-1.5">
        <span
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${currentConfig.badgeBg} ${currentConfig.badgeText} ${currentConfig.badgeBorder}`}
        >
          {stage === 'cold_storage_ready' ? (
            <Snowflake className="w-3 h-3 text-emerald-400 animate-pulse" />
          ) : stage === 'hashing' ? (
            <Hash className="w-3 h-3 text-fuchsia-400 animate-spin" />
          ) : stage === 'pending_download' ? (
            <Clock className="w-3 h-3 text-amber-400" />
          ) : stage === 'transcoding' ? (
            <Cpu className="w-3 h-3 text-purple-400 animate-pulse" />
          ) : (
            <Download className="w-3 h-3 text-cyan-400 animate-pulse" />
          )}
          <span>{currentConfig.label}</span>
        </span>

        {/* Advance simulator button if not yet cold storage */}
        {onAdvanceStage && stage !== 'cold_storage_ready' && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onAdvanceStage(token.asset_id);
            }}
            className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors flex items-center gap-1 border border-neutral-700"
            title="Advance lifecycle stage"
          >
            <span>Advance</span>
            <ArrowRight className="w-2.5 h-2.5" />
          </button>
        )}
      </div>

      {/* Visual Multi-Node Track */}
      <div className="flex items-center gap-1">
        {LIFECYCLE_STAGES.map((s, idx) => {
          const isDone = idx < currentStageIndex;
          const isCurrent = idx === currentStageIndex;
          const isUpcoming = idx > currentStageIndex;

          return (
            <React.Fragment key={s.key}>
              {/* Node */}
              <div
                className={`relative group/node flex items-center justify-center w-5 h-5 rounded-full text-[9px] font-mono font-bold transition-all ${
                  isDone
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : isCurrent
                    ? `${s.activeColor} border ring-2 ring-emerald-500/20 animate-pulse`
                    : 'bg-neutral-950 text-neutral-600 border border-neutral-800'
                }`}
                title={`${s.label}: ${isDone ? 'Completed' : isCurrent ? 'Active Now' : 'Pending'}`}
              >
                {isDone ? (
                  <CheckCircle2 className="w-3 h-3 text-white" />
                ) : (
                  <span>{s.stepNumber}</span>
                )}
              </div>

              {/* Connecting Line */}
              {idx < LIFECYCLE_STAGES.length - 1 && (
                <div
                  className={`flex-1 h-0.5 rounded-full transition-all ${
                    idx < currentStageIndex
                      ? 'bg-emerald-500'
                      : idx === currentStageIndex
                      ? 'bg-gradient-to-r from-emerald-500 to-neutral-800'
                      : 'bg-neutral-800'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Macro Funnel at the top of Manifest Manager showing aggregate lifecycle counts
 */
export const LifecycleMacroFunnel: React.FC<{
  tokens: ReelToken[];
  selectedStageFilter: string;
  onSelectStageFilter: (stageKey: string) => void;
}> = ({ tokens, selectedStageFilter, onSelectStageFilter }) => {
  // Aggregate counts per stage
  const counts: Record<LifecycleStageKey, number> = {
    pending_download: 0,
    downloading: 0,
    transcoding: 0,
    hashing: 0,
    cataloged: 0,
    cold_storage_ready: 0,
  };

  tokens.forEach((t) => {
    const stage = getTokenLifecycleStage(t);
    counts[stage] = (counts[stage] || 0) + 1;
  });

  const totalVaulted = counts.cold_storage_ready;
  const vaultedPercent = tokens.length > 0 ? Math.round((totalVaulted / tokens.length) * 100) : 0;

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-xl space-y-3 font-mono text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800/80 pb-2.5">
        <div className="flex items-center gap-2 text-white font-bold text-sm">
          <HardDrive className="w-4 h-4 text-emerald-400" />
          <span>Extraction-to-Archive Lifecycle Pipeline</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            {vaultedPercent}% Cold Vaulted
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-neutral-400">
          <span>Click any phase to filter records:</span>
          {selectedStageFilter !== 'all' && (
            <button
              onClick={() => onSelectStageFilter('all')}
              className="text-cyan-400 hover:underline"
            >
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Stepper Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
        {LIFECYCLE_STAGES.map((s) => {
          const count = counts[s.key] || 0;
          const isSelected = selectedStageFilter === s.key;
          const Icon = s.icon;

          return (
            <button
              key={s.key}
              type="button"
              onClick={() => onSelectStageFilter(isSelected ? 'all' : s.key)}
              className={`p-3 rounded-xl border text-left transition-all relative overflow-hidden group ${
                isSelected
                  ? 'bg-neutral-800 border-emerald-500 shadow-lg ring-1 ring-emerald-500/40'
                  : 'bg-neutral-950/80 border-neutral-800/80 hover:border-neutral-700 hover:bg-neutral-900'
              }`}
            >
              {/* Highlight top border accent */}
              <div
                className={`absolute top-0 left-0 right-0 h-1 transition-colors ${
                  s.key === 'cold_storage_ready'
                    ? 'bg-emerald-500'
                    : s.key === 'hashing'
                    ? 'bg-fuchsia-500'
                    : s.key === 'pending_download'
                    ? 'bg-amber-500'
                    : s.key === 'transcoding'
                    ? 'bg-purple-500'
                    : 'bg-cyan-500'
                }`}
              />

              <div className="flex items-center justify-between text-neutral-400 mb-1">
                <span className="text-[10px] uppercase tracking-wider">{s.shortLabel}</span>
                <Icon className="w-3.5 h-3.5" />
              </div>

              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xl font-bold font-mono text-white">{count}</span>
                <span className="text-[10px] text-neutral-500">
                  {tokens.length > 0 ? `${Math.round((count / tokens.length) * 100)}%` : '0%'}
                </span>
              </div>

              <div className="text-[11px] text-neutral-300 font-medium truncate mt-0.5">
                {s.label}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Detailed Cold Storage & Lifecycle Inspection Drawer
 */
export const ColdStorageInspector: React.FC<{
  token: ReelToken;
  onClose: () => void;
  onPromoteToColdStorage: (tokenId: string) => void;
  onVerifyHash?: (tokenId: string) => void;
  onInspectHash?: (token: ReelToken) => void;
}> = ({ token, onClose, onPromoteToColdStorage, onVerifyHash, onInspectHash }) => {
  const stage = getTokenLifecycleStage(token);
  const currentStageIndex = LIFECYCLE_STAGES.findIndex((s) => s.key === stage);
  const isColdVaulted = stage === 'cold_storage_ready';

  const handleDownloadSheet = () => {
    const content = generateTreatmentSheetFromToken(token);
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${token.asset_id}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadJsonRecord = () => {
    const blob = new Blob([JSON.stringify(token, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `token-${token.asset_id.substring(0, 16)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 mt-3 space-y-4 font-mono text-xs animate-in fade-in duration-200">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-2.5">
        <div className="flex items-center gap-2">
          <HardDrive className="w-4 h-4 text-emerald-400" />
          <span className="font-bold text-white">Extraction-to-Archive Lifecycle Audit</span>
          <span className="text-[10px] text-neutral-400 hidden sm:inline">Asset: {token.asset_id.substring(0, 16)}...</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleDownloadSheet}
            className="px-2 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700 font-bold rounded-lg text-[10px] transition-colors flex items-center gap-1"
            title="Download Treatment Custody Sheet (.md)"
          >
            <FileCode className="w-3 h-3 text-emerald-400" />
            <span>Export Custody .md</span>
          </button>

          <button
            onClick={handleDownloadJsonRecord}
            className="px-2 py-1 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-700 font-bold rounded-lg text-[10px] transition-colors flex items-center gap-1"
            title="Download Sovereign JSON Asset Record"
          >
            <Download className="w-3 h-3 text-cyan-400" />
            <span>Vault JSON</span>
          </button>

          {!isColdVaulted && (
            <button
              onClick={() => onPromoteToColdStorage(token.asset_id)}
              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[10px] transition-colors flex items-center gap-1 shadow-md"
            >
              <Snowflake className="w-3 h-3" />
              <span>Seal in Cold Storage</span>
            </button>
          )}
        </div>
      </div>

      {/* Stepper Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
        {LIFECYCLE_STAGES.map((s, idx) => {
          const isDone = idx < currentStageIndex;
          const isCurrent = idx === currentStageIndex;
          const Icon = s.icon;

          return (
            <div
              key={s.key}
              className={`p-3 rounded-lg border text-left transition-all ${
                isCurrent
                  ? 'bg-neutral-900 border-cyan-500 shadow-md ring-1 ring-cyan-500/30'
                  : isDone
                  ? 'bg-neutral-900/60 border-emerald-900/40 text-neutral-300'
                  : 'bg-neutral-950 border-neutral-800/60 text-neutral-500 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold">Step {s.stepNumber}</span>
                {isDone ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : isCurrent ? (
                  <Icon className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                ) : (
                  <Icon className="w-3.5 h-3.5 text-neutral-600" />
                )}
              </div>
              <div className="font-bold text-white text-[11px] mb-1">{s.label}</div>
              <p className="text-[10px] text-neutral-400 leading-relaxed">{s.description}</p>
            </div>
          );
        })}
      </div>

      {/* Vault Status Specifications */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-neutral-900 p-3 rounded-lg border border-neutral-800 text-[11px]">
        <div>
          <span className="text-neutral-500 block">Cold Vault Storage Path:</span>
          <span className="text-white font-mono break-all">
            {token.cold_storage?.vault_location || token.file_path || `./reels/${token.asset_id}.webm`}
          </span>
        </div>

        <div>
          <span className="text-neutral-500 block">Redundancy & Air-Gap Tier:</span>
          <span className="text-cyan-400 font-bold">
            {token.cold_storage?.redundancy_tier || 'antiX Local Storage / Termux Node'}
          </span>
        </div>

        <div>
          <span className="text-neutral-500 block">Cryptographic Checksum Status:</span>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            {token.hash_verification?.status === 'verified_match' ? (
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Match (0% Bit-Rot)
              </span>
            ) : token.hash_verification?.status === 'mismatch_corrupted' ? (
              <span className="text-rose-400 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                Corrupted / Hash Mismatch
              </span>
            ) : token.hash_verification?.status === 'file_missing' ? (
              <span className="text-amber-400 font-bold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" />
                File Missing on Disk
              </span>
            ) : (
              <span className="text-neutral-400 font-bold flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                Pending Disk Audit
              </span>
            )}

            {onVerifyHash && (
              <button
                type="button"
                onClick={() => onVerifyHash(token.asset_id)}
                className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-cyan-300 border border-neutral-700 transition-colors"
              >
                Verify on Disk
              </button>
            )}

            {onInspectHash && (
              <button
                type="button"
                onClick={() => onInspectHash(token)}
                className="text-[10px] px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white border border-neutral-700 transition-colors"
              >
                Audit Log
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
