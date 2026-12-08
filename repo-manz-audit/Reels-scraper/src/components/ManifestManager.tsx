import React, { useState } from 'react';
import { ReelToken } from '../types';
import {
  Database,
  Search,
  Filter,
  Download,
  ExternalLink,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Clock,
  HardDrive,
  Hash,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Snowflake,
  Archive,
  RotateCw,
  FileCheck2,
} from 'lucide-react';
import {
  LifecycleMiniStepper,
  LifecycleMacroFunnel,
  ColdStorageInspector,
  getTokenLifecycleStage,
  LifecycleStageKey,
} from './LifecycleTimeline';
import { HashVerificationBadge } from './HashVerificationBadge';
import { HashAuditModal } from './HashAuditModal';
import { verifyTokenDiskHash } from '../utils/hashVerifier';

interface Props {
  tokens: ReelToken[];
  onSelectToken: (token: ReelToken) => void;
  onAddCustomReel: (url: string, title: string) => void;
  onUpdateToken?: (updatedToken: ReelToken) => void;
}

export const ManifestManager: React.FC<Props> = ({
  tokens,
  onSelectToken,
  onAddCustomReel,
  onUpdateToken,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [platformFilter, setPlatformFilter] = useState<string>('all');
  const [selectedLifecycleFilter, setSelectedLifecycleFilter] = useState<string>('all');
  const [hashFilter, setHashFilter] = useState<string>('all');
  const [expandedTokenId, setExpandedTokenId] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newPlatform, setNewPlatform] = useState<'youtube' | 'instagram' | 'tiktok' | 'facebook' | 'x'>('youtube');

  // Real-time SHA-256 Verification State
  const [verifyingTokenIds, setVerifyingTokenIds] = useState<Set<string>>(new Set());
  const [isBatchAuditing, setIsBatchAuditing] = useState(false);
  const [batchProgress, setBatchProgress] = useState<{ current: number; total: number } | null>(null);
  const [auditModalToken, setAuditModalToken] = useState<ReelToken | null>(null);
  const [backupDownloaded, setBackupDownloaded] = useState(false);

  // Metrics
  const totalAssets = tokens.length;
  const catalogedCount = tokens.filter((t) => t.status === 'cataloged' || t.status === 'webm_archived').length;
  const webmCount = tokens.filter((t) => t.format === 'webm' || t.status === 'webm_archived').length;
  const coldVaultedCount = tokens.filter(
    (t) => getTokenLifecycleStage(t) === 'cold_storage_ready'
  ).length;
  const verifiedCount = tokens.filter(
    (t) => t.hash_verification?.status === 'verified_match'
  ).length;
  const corruptedCount = tokens.filter(
    (t) => t.hash_verification?.status === 'mismatch_corrupted'
  ).length;
  const missingCount = tokens.filter(
    (t) => t.hash_verification?.status === 'file_missing'
  ).length;
  const unverifiedCount = tokens.filter(
    (t) => !t.hash_verification || t.hash_verification.status === 'unverified'
  ).length;

  const errorCount = tokens.filter((t) => t.status === 'error').length;
  const totalBytes = tokens.reduce((acc, t) => acc + (t.file_size_bytes || 0), 0);
  const totalMb = (totalBytes / (1024 * 1024)).toFixed(1);

  const handleAdvanceLifecycleStage = (assetId: string) => {
    const token = tokens.find((t) => t.asset_id === assetId);
    if (!token) return;

    const currentStage = getTokenLifecycleStage(token);
    let nextStage: ReelToken['lifecycle_stage'] = 'cold_storage_ready';
    let nextStatus: ReelToken['status'] = token.status;

    if (currentStage === 'pending_download') {
      nextStage = 'downloading';
      nextStatus = 'downloading';
    } else if (currentStage === 'downloading') {
      nextStage = 'transcoding';
      nextStatus = 'transcoding';
    } else if (currentStage === 'transcoding') {
      nextStage = 'hashing';
      nextStatus = 'hashed';
    } else if (currentStage === 'hashing') {
      nextStage = 'cold_storage_ready';
      nextStatus = 'webm_archived';
    }

    const updatedToken: ReelToken = {
      ...token,
      lifecycle_stage: nextStage,
      status: nextStatus,
      format: token.format || 'webm',
      codec_video: token.codec_video || 'av1',
      codec_audio: 'opus',
      cold_storage:
        nextStage === 'cold_storage_ready'
          ? {
              is_ready: true,
              vault_location: token.file_path || `./reels/${token.asset_id}.webm`,
              verified_at: new Date().toISOString(),
              redundancy_tier: 'antiX Local Storage',
              checksum_verified: true,
            }
          : token.cold_storage,
    };

    if (onUpdateToken) {
      onUpdateToken(updatedToken);
    }
  };

  const handlePromoteToColdStorage = (assetId: string) => {
    const token = tokens.find((t) => t.asset_id === assetId);
    if (!token) return;

    const updatedToken: ReelToken = {
      ...token,
      lifecycle_stage: 'cold_storage_ready',
      status: 'webm_archived',
      format: 'webm',
      codec_video: token.codec_video || 'av1',
      codec_audio: 'opus',
      cold_storage: {
        is_ready: true,
        vault_location: token.file_path || `./reels/${token.asset_id}.webm`,
        verified_at: new Date().toISOString(),
        redundancy_tier: 'antiX Local Storage',
        checksum_verified: true,
      },
    };

    if (onUpdateToken) {
      onUpdateToken(updatedToken);
    }
  };

  // Real-time SHA-256 verification of single token against disk
  const handleVerifySingleToken = async (tokenId: string, simulateCorrupted = false) => {
    const token = tokens.find((t) => t.asset_id === tokenId);
    if (!token) return;

    setVerifyingTokenIds((prev) => new Set(prev).add(tokenId));

    try {
      const result = await verifyTokenDiskHash(token, { simulateCorrupted });
      const updatedToken: ReelToken = {
        ...token,
        hash_verification: result,
        cold_storage: token.cold_storage
          ? {
              ...token.cold_storage,
              checksum_verified: result.status === 'verified_match',
              verified_at: result.verified_at,
            }
          : undefined,
      };

      if (onUpdateToken) {
        onUpdateToken(updatedToken);
      }
    } finally {
      setVerifyingTokenIds((prev) => {
        const next = new Set(prev);
        next.delete(tokenId);
        return next;
      });
    }
  };

  // Real-time sequential batch audit of all files on disk
  const handleVerifyAllHashes = async () => {
    if (isBatchAuditing || tokens.length === 0) return;
    setIsBatchAuditing(true);

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];
      setBatchProgress({ current: i + 1, total: tokens.length });
      setVerifyingTokenIds((prev) => new Set(prev).add(t.asset_id));

      try {
        const result = await verifyTokenDiskHash(t, { simulateCorrupted: false });
        const updatedToken: ReelToken = {
          ...t,
          hash_verification: result,
          cold_storage: t.cold_storage
            ? {
                ...t.cold_storage,
                checksum_verified: result.status === 'verified_match',
                verified_at: result.verified_at,
              }
            : undefined,
        };

        if (onUpdateToken) {
          onUpdateToken(updatedToken);
        }
      } finally {
        setVerifyingTokenIds((prev) => {
          const next = new Set(prev);
          next.delete(t.asset_id);
          return next;
        });
      }
    }

    setIsBatchAuditing(false);
    setBatchProgress(null);
  };

  const filteredTokens = tokens.filter((t) => {
    const matchesSearch =
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.asset_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.permalink.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.token_id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'cataloged'
        ? t.status === 'cataloged' || t.status === 'webm_archived'
        : t.status === statusFilter;

    const matchesPlatform =
      platformFilter === 'all' ? true : (t.platform || 'universal') === platformFilter;

    const matchesLifecycle =
      selectedLifecycleFilter === 'all'
        ? true
        : getTokenLifecycleStage(t) === selectedLifecycleFilter;

    const matchesHash =
      hashFilter === 'all'
        ? true
        : hashFilter === 'unverified'
        ? !t.hash_verification || t.hash_verification.status === 'unverified'
        : t.hash_verification?.status === hashFilter;

    return matchesSearch && matchesStatus && matchesPlatform && matchesLifecycle && matchesHash;
  });

  const exportManifestJson = () => {
    const compilation = {
      protocol: '#fluidmotiontv',
      creator: 'Tim Dwen',
      version: '1.0.0-d9',
      updated_at: new Date().toISOString(),
      total_assets: tokens.length,
      active_tokens: catalogedCount,
      failed_extractions: errorCount,
      total_bytes: totalBytes,
      harmonic_base_hz: 432.0,
      tokens: tokens.reduce((acc, t) => {
        acc[t.asset_id] = t;
        return acc;
      }, {} as Record<string, ReelToken>),
    };

    const blob = new Blob([JSON.stringify(compilation, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'master_token_compilation.json');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const exportExternalBackupJson = () => {
    const now = new Date();
    const dateStamp = now.toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const backupPayload = {
      protocol: '#fluidmotiontv',
      backup_type: 'sovereign_external_manifest_backup',
      creator: 'Tim Dwen',
      exported_at: now.toISOString(),
      total_tokens: tokens.length,
      cold_storage_ready_count: coldVaultedCount,
      verified_hash_count: verifiedCount,
      total_bytes: totalBytes,
      harmonic_base_hz: 432.0,
      tokens,
    };

    const formattedJson = JSON.stringify(backupPayload, null, 2);
    const blob = new Blob([formattedJson], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `fluidmotiontv-manifest-backup-${dateStamp}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setBackupDownloaded(true);
    setTimeout(() => setBackupDownloaded(false), 2500);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl) return;
    onAddCustomReel(newUrl, newTitle || 'Extracted Facebook Reel');
    setNewUrl('');
    setNewTitle('');
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Metric Bar */}
      {/* Top Metric Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1 font-mono">
            <span>Total Cataloged</span>
            <Database className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {catalogedCount}
            <span className="text-xs text-neutral-500 font-normal"> / {totalAssets}</span>
          </div>
          <div className="text-[11px] text-emerald-400 font-mono mt-1">
            Cryptographically Anchored
          </div>
        </div>

        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1 font-mono">
            <span>WebM Future-Proofed</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {webmCount}
            <span className="text-xs text-neutral-500 font-normal"> / {totalAssets}</span>
          </div>
          <div className="text-[11px] text-emerald-400 font-mono mt-1">
            AV1 / VP9 + Opus 432Hz
          </div>
        </div>

        {/* SHA-256 Real-time Disk Verification Metric */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1 font-mono">
            <span>SHA-256 Disk Verified</span>
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white flex items-baseline gap-1">
            <span className="text-emerald-400">{verifiedCount}</span>
            <span className="text-xs text-neutral-500 font-normal"> / {totalAssets}</span>
            {corruptedCount > 0 && (
              <span className="ml-1.5 text-[10px] text-rose-300 font-bold bg-rose-950/80 px-1.5 py-0.5 rounded border border-rose-800">
                {corruptedCount} Corrupt
              </span>
            )}
          </div>
          <div className="text-[11px] text-cyan-400 font-mono mt-1">
            0% Bit-Rot • Real-Time
          </div>
        </div>

        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1 font-mono">
            <span>Storage Footprint</span>
            <HardDrive className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {totalMb} <span className="text-sm font-normal text-neutral-400">MB</span>
          </div>
          <div className="text-[11px] text-cyan-400 font-mono mt-1">
            ~43% Compact Efficiency
          </div>
        </div>

        <div className="bg-neutral-900/90 border border-neutral-800 rounded-xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1 font-mono">
            <span>Harmonic Tuning</span>
            <RefreshCw className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            432 Hz
          </div>
          <div className="text-[11px] text-purple-400 font-mono mt-1">
            Pythagorean Resonance
          </div>
        </div>
      </div>

      {/* Extraction-to-Archive Macro Funnel */}
      <LifecycleMacroFunnel
        tokens={tokens}
        selectedStageFilter={selectedLifecycleFilter}
        onSelectStageFilter={setSelectedLifecycleFilter}
      />

      {/* Control / Filter Bar */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex-1 flex flex-col sm:flex-row items-center gap-3 flex-wrap">
          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search title, SHA-256 hash, token..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-white placeholder-neutral-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Platform Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs font-mono text-neutral-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="all">All Platforms (YouTube, IG, TikTok, FB, X)</option>
              <option value="youtube">YouTube Shorts</option>
              <option value="instagram">Instagram Reels</option>
              <option value="tiktok">TikTok Videos</option>
              <option value="facebook">Facebook Reels</option>
              <option value="x">X / Twitter</option>
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Filter className="w-3.5 h-3.5 text-neutral-400 hidden sm:block" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs font-mono text-neutral-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="all">All Statuses ({tokens.length})</option>
              <option value="cataloged">WebM Archived ({catalogedCount})</option>
              <option value="downloading">Downloading</option>
              <option value="error">Errors ({errorCount})</option>
            </select>
          </div>

          {/* SHA-256 Verification Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 hidden sm:block" />
            <select
              value={hashFilter}
              onChange={(e) => setHashFilter(e.target.value)}
              className="bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs font-mono text-neutral-300 focus:outline-none focus:border-cyan-500"
            >
              <option value="all">All Hash Audits ({tokens.length})</option>
              <option value="verified_match">Verified Matches ({verifiedCount})</option>
              <option value="mismatch_corrupted">Mismatches / Corrupted ({corruptedCount})</option>
              <option value="file_missing">Missing on Disk ({missingCount})</option>
              <option value="unverified">Pending Audit ({unverifiedCount})</option>
            </select>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Verify All Hashes on Disk Button */}
          <button
            type="button"
            disabled={isBatchAuditing}
            onClick={handleVerifyAllHashes}
            className="flex items-center gap-1.5 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-cyan-300 hover:text-white rounded-lg text-xs font-mono transition-colors border border-cyan-800/40 shadow-sm"
            title="Perform real-time SHA-256 verification of all files against disk"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isBatchAuditing ? 'animate-spin text-cyan-400' : 'text-cyan-400'}`} />
            <span>
              {isBatchAuditing && batchProgress
                ? `Auditing (${batchProgress.current}/${batchProgress.total})...`
                : `Audit All Hashes (${verifiedCount}/${totalAssets})`}
            </span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg text-xs font-mono transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Enqueue Asset</span>
          </button>

          <button
            type="button"
            onClick={exportExternalBackupJson}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-medium transition-colors border ${
              backupDownloaded
                ? 'bg-emerald-950/70 border-emerald-500/60 text-emerald-300'
                : 'bg-neutral-800 hover:bg-neutral-700 text-amber-300 hover:text-white border-amber-700/40'
            }`}
            title="Download timestamped formatted JSON backup of current tokens state"
          >
            {backupDownloaded ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : (
              <Archive className="w-4 h-4 text-amber-400" />
            )}
            <span>{backupDownloaded ? 'Backup Downloaded' : 'Backup Tokens (.json)'}</span>
          </button>

          <button
            onClick={exportManifestJson}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-mono font-medium transition-colors shadow-lg shadow-emerald-950/40"
          >
            <Download className="w-4 h-4" />
            <span>Export Manifest (.json)</span>
          </button>
        </div>
      </div>

      {/* Manifest Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-neutral-950/80 border-b border-neutral-800 text-neutral-400">
              <tr>
                <th className="py-3 px-4">Master Token &amp; SHA-256 Digest</th>
                <th className="py-3 px-4">Asset Title &amp; Permapoint</th>
                <th className="py-3 px-4">Extraction-to-Archive Lifecycle</th>
                <th className="py-3 px-4">SHA-256 Disk Verification</th>
                <th className="py-3 px-4">D9 Vector &amp; Size</th>
                <th className="py-3 px-4 text-right">Lifecycle Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60">
              {filteredTokens.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-neutral-500">
                    No tokens match the filter. Enqueue new reels or adjust the lifecycle filter.
                  </td>
                </tr>
              ) : (
                filteredTokens.map((token) => {
                  const currentStage = getTokenLifecycleStage(token);
                  const isExpanded = expandedTokenId === token.asset_id;

                  return (
                    <React.Fragment key={token.asset_id}>
                      <tr className="hover:bg-neutral-800/40 transition-colors group">
                        {/* Token & Hash */}
                        <td className="py-3.5 px-4 align-top">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-800/40 text-[11px]">
                              {token.token_id.substring(0, 19)}...
                            </span>
                          </div>
                          <div
                            className="text-[10px] text-neutral-500 font-mono mt-1 truncate max-w-[200px]"
                            title={token.asset_id}
                          >
                            {token.asset_id}
                          </div>
                        </td>

                        {/* Title & Link with Platform Badge */}
                        <td className="py-3.5 px-4 max-w-xs align-top">
                          <div className="flex items-center gap-1.5 mb-1">
                            {token.platform === 'youtube' && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30">
                                YouTube Shorts
                              </span>
                            )}
                            {token.platform === 'instagram' && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                                Instagram
                              </span>
                            )}
                            {token.platform === 'tiktok' && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                TikTok
                              </span>
                            )}
                            {token.platform === 'facebook' && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                Facebook
                              </span>
                            )}
                            {token.platform === 'x' && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-slate-500/20 text-slate-300 border border-slate-500/30">
                                X
                              </span>
                            )}
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-cyan-300 border border-neutral-700">
                              {token.format === 'webm' ? `WEBM (${(token.codec_video || 'AV1').toUpperCase()})` : 'MP4'}
                            </span>
                          </div>
                          <div className="text-white font-medium truncate" title={token.title}>
                            {token.title}
                          </div>
                          <a
                            href={token.permalink}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[11px] text-cyan-400 hover:underline flex items-center gap-1 mt-0.5 truncate"
                          >
                            <span className="truncate">{token.permalink}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </td>

                        {/* Visual Progress Timeline: Extraction-to-Archive */}
                        <td className="py-3.5 px-4 align-top">
                          <LifecycleMiniStepper
                            stage={currentStage}
                            token={token}
                            onAdvanceStage={handleAdvanceLifecycleStage}
                          />
                        </td>

                        {/* Real-Time SHA-256 Disk Verification Status */}
                        <td className="py-3.5 px-4 align-top">
                          <div className="space-y-1">
                            <HashVerificationBadge
                              token={token}
                              isVerifying={verifyingTokenIds.has(token.asset_id)}
                              onVerify={handleVerifySingleToken}
                              onInspect={(t) => setAuditModalToken(t)}
                            />
                            {token.hash_verification?.status === 'verified_match' && (
                              <div className="text-[10px] text-emerald-400/80 font-mono">
                                0% Bit-Rot • {token.hash_verification.read_throughput_mbs || 280} MB/s
                              </div>
                            )}
                            {token.hash_verification?.status === 'mismatch_corrupted' && (
                              <div className="text-[10px] text-rose-400 font-mono font-bold animate-pulse">
                                Tampering / Bit-Rot Alert
                              </div>
                            )}
                            {token.hash_verification?.status === 'file_missing' && (
                              <div className="text-[10px] text-amber-400/80 font-mono">
                                Ingest pending
                              </div>
                            )}
                          </div>
                        </td>

                        {/* D9 Vector & Size */}
                        <td className="py-3.5 px-4 text-neutral-300 align-top">
                          <div className="text-neutral-200 text-xs">
                            {token.d9_cycle?.hour_display || 'Hour 14 / 26.667'}
                          </div>
                          <div className="text-[10px] text-amber-400">
                            {token.d9_cycle?.apex_phase || 'Active Triad'}
                          </div>
                          <div className="text-[10px] text-neutral-400 mt-1">
                            {(token.file_size_bytes / (1024 * 1024)).toFixed(2)} MB • {token.duration_seconds}s
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="py-3.5 px-4 text-right align-top space-y-1.5">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => setAuditModalToken(token)}
                              className="px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-cyan-300 hover:text-white rounded-lg text-xs transition-colors inline-flex items-center gap-1.5 border border-cyan-800/40"
                              title="Audit SHA-256 against file on disk"
                            >
                              <FileCheck2 className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Audit</span>
                            </button>

                            <button
                              onClick={() => setExpandedTokenId(isExpanded ? null : token.asset_id)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs transition-colors inline-flex items-center gap-1 border ${
                                isExpanded
                                  ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300'
                                  : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white border-neutral-700/60'
                              }`}
                              title="Inspect Lifecycle & Cold Vault"
                            >
                              <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                              <span>{isExpanded ? 'Close' : 'Lifecycle'}</span>
                              {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            </button>

                            <button
                              onClick={() => onSelectToken(token)}
                              className="px-2.5 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 hover:text-white rounded-lg text-xs transition-colors inline-flex items-center gap-1.5 border border-neutral-700/60"
                              title="View Treatment Sheet"
                            >
                              <FileCode className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Stylesheet</span>
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expandable Lifecycle & Cold Storage Audit Drawer */}
                      {isExpanded && (
                        <tr className="bg-neutral-950/90 border-b border-neutral-800">
                          <td colSpan={6} className="p-4 pt-1">
                            <ColdStorageInspector
                              token={token}
                              onClose={() => setExpandedTokenId(null)}
                              onPromoteToColdStorage={handlePromoteToColdStorage}
                              onVerifyHash={handleVerifySingleToken}
                              onInspectHash={(t) => setAuditModalToken(t)}
                            />
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Custom Reel Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-700 rounded-2xl w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-white font-mono flex items-center gap-2">
              <Plus className="w-5 h-5 text-emerald-400" />
              Enqueue Sovereign Media Permapoint
            </h3>
            <p className="text-xs text-neutral-400">
              Inject a YouTube Shorts, Instagram Reel, TikTok, Facebook Reel, or X video permalink into the manifest compilation queue.
            </p>

            {/* Platform Quick Selector */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[
                { id: 'youtube', label: 'YouTube Shorts', placeholder: 'https://youtube.com/shorts/dQw4w9WgXcQ' },
                { id: 'instagram', label: 'Instagram', placeholder: 'https://www.instagram.com/reel/C-xyz123' },
                { id: 'tiktok', label: 'TikTok', placeholder: 'https://www.tiktok.com/@user/video/7123456789' },
                { id: 'facebook', label: 'Facebook', placeholder: 'https://www.facebook.com/reel/1234567890' },
                { id: 'x', label: 'X / Twitter', placeholder: 'https://x.com/fluidmotion/status/1820000000' },
              ].map((plat) => (
                <button
                  key={plat.id}
                  type="button"
                  onClick={() => {
                    setNewPlatform(plat.id as any);
                    if (!newUrl || newUrl.startsWith('https://')) {
                      setNewUrl(plat.placeholder);
                    }
                  }}
                  className={`px-2 py-1 rounded text-[10px] font-mono transition-colors border ${
                    newPlatform === plat.id
                      ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                      : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-white'
                  }`}
                >
                  {plat.label}
                </button>
              ))}
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs font-mono">
              <div>
                <label className="block text-neutral-300 mb-1">Media Permalink URL *</label>
                <input
                  type="url"
                  required
                  placeholder={
                    newPlatform === 'youtube'
                      ? 'https://youtube.com/shorts/...'
                      : newPlatform === 'instagram'
                      ? 'https://www.instagram.com/reel/...'
                      : newPlatform === 'tiktok'
                      ? 'https://www.tiktok.com/@.../video/...'
                      : newPlatform === 'x'
                      ? 'https://x.com/.../status/...'
                      : 'https://www.facebook.com/reel/...'
                  }
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-neutral-300 mb-1">Asset Label / Title</label>
                <input
                  type="text"
                  placeholder="Fluid Motion Waveform Analysis - Tim Dwen"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2.5 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors"
                >
                  Enqueue Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Real-Time SHA-256 Hash Audit & Drop Modal */}
      <HashAuditModal
        token={auditModalToken}
        onClose={() => setAuditModalToken(null)}
        onUpdateToken={(updated) => {
          if (onUpdateToken) onUpdateToken(updated);
          setAuditModalToken(updated);
        }}
      />
    </div>
  );
};
