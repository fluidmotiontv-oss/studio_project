import React, { useState } from 'react';
import { ReelToken } from '../types';
import {
  computePhysicalFileSha256,
  verifyTokenDiskHash,
  getHashVerificationBadgeConfig,
} from '../utils/hashVerifier';
import {
  X,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  RotateCw,
  HardDrive,
  FileCheck2,
  UploadCloud,
  CheckCircle2,
  Copy,
  Check,
  Cpu,
  Flame,
  Bug,
} from 'lucide-react';

interface Props {
  token: ReelToken | null;
  onClose: () => void;
  onUpdateToken: (updatedToken: ReelToken) => void;
}

export const HashAuditModal: React.FC<Props> = ({
  token,
  onClose,
  onUpdateToken,
}) => {
  const [copiedExpected, setCopiedExpected] = useState(false);
  const [copiedComputed, setCopiedComputed] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationProgress, setVerificationProgress] = useState(0);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'disk' | 'manual_drop'>('disk');

  if (!token) return null;

  const currentResult = token.hash_verification;
  const status = currentResult?.status || 'unverified';
  const badgeConfig = getHashVerificationBadgeConfig(status);

  const diskPath = token.cold_storage?.vault_location || token.file_path || `./reels/${token.asset_id}.webm`;

  const handleRunDiskVerification = async (simulateCorrupted = false) => {
    setIsVerifying(true);
    setVerificationProgress(10);

    try {
      const result = await verifyTokenDiskHash(token, {
        simulateCorrupted,
        onProgress: (p) => setVerificationProgress(p),
      });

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

      onUpdateToken(updatedToken);
    } finally {
      setIsVerifying(false);
      setVerificationProgress(0);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadedFileName(file.name);
    setUploadProgress(10);

    try {
      const { hash, durationMs, throughputMbs } = await computePhysicalFileSha256(
        file,
        (p) => setUploadProgress(p)
      );

      const isMatch = hash.toLowerCase() === token.asset_id.toLowerCase();

      const updatedToken: ReelToken = {
        ...token,
        hash_verification: {
          status: isMatch ? 'verified_match' : 'mismatch_corrupted',
          expected_hash: token.asset_id,
          computed_hash: hash,
          disk_path: `[Physical File Drop: ${file.name}]`,
          duration_ms: durationMs,
          read_throughput_mbs: throughputMbs,
          source: 'file_upload',
          verified_at: new Date().toISOString(),
          error_details: isMatch
            ? undefined
            : `Physical file hash differs from token. Expected ${token.asset_id.substring(0, 16)}..., received ${hash.substring(0, 16)}...`,
        },
      };

      onUpdateToken(updatedToken);
    } finally {
      setUploadProgress(null);
    }
  };

  const copyToClipboard = (text: string, type: 'expected' | 'computed') => {
    navigator.clipboard.writeText(text);
    if (type === 'expected') {
      setCopiedExpected(true);
      setTimeout(() => setCopiedExpected(false), 2000);
    } else {
      setCopiedComputed(true);
      setTimeout(() => setCopiedComputed(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-700/80 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden font-mono text-xs animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/80">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-950/60 border border-emerald-500/40 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-white text-sm">Real-Time SHA-256 Disk Verification</h3>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeConfig.bg} ${badgeConfig.text} ${badgeConfig.border}`}
                >
                  {badgeConfig.label}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 truncate max-w-md">
                Asset: <span className="text-neutral-200">{token.title}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex items-center gap-2 px-6 pt-4 border-b border-neutral-800/80 bg-neutral-950/40">
          <button
            type="button"
            onClick={() => setActiveTab('disk')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'disk'
                ? 'border-emerald-400 text-emerald-300'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Sovereign Disk Audit</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('manual_drop')}
            className={`pb-2.5 px-3 font-semibold border-b-2 transition-colors flex items-center gap-1.5 ${
              activeTab === 'manual_drop'
                ? 'border-cyan-400 text-cyan-300'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Physical File Verification (Drop)</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[70vh]">
          {activeTab === 'disk' ? (
            <div className="space-y-4">
              {/* Primary Disk Verification Panel */}
              <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400">Target File Path on Disk:</span>
                  <span className="text-[10px] text-emerald-400 font-bold bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-900">
                    Host Filesystem
                  </span>
                </div>
                <div className="p-2.5 bg-neutral-900 rounded-lg border border-neutral-800 break-all text-neutral-200 font-bold">
                  {diskPath}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1 text-[11px]">
                  <div>
                    <span className="text-neutral-500 block">File Size</span>
                    <span className="text-white font-bold">
                      {((token.file_size_bytes || 0) / (1024 * 1024)).toFixed(2)} MB
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Container</span>
                    <span className="text-cyan-400 font-bold">
                      {token.format ? token.format.toUpperCase() : 'WEBM'} ({token.codec_video?.toUpperCase() || 'AV1'})
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Read Speed</span>
                    <span className="text-purple-400 font-bold">
                      {currentResult?.read_throughput_mbs ? `${currentResult.read_throughput_mbs} MB/s` : '—'}
                    </span>
                  </div>
                  <div>
                    <span className="text-neutral-500 block">Audit Latency</span>
                    <span className="text-amber-400 font-bold">
                      {currentResult?.duration_ms ? `${currentResult.duration_ms} ms` : '—'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Progress bar when verifying */}
              {isVerifying && (
                <div className="bg-cyan-950/30 border border-cyan-800/40 p-3 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-cyan-300">
                    <span className="flex items-center gap-1.5">
                      <RotateCw className="w-3.5 h-3.5 animate-spin" />
                      Computing 64KB block SHA-256 stream...
                    </span>
                    <span>{verificationProgress}%</span>
                  </div>
                  <div className="w-full bg-neutral-900 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-cyan-500 h-full transition-all duration-150"
                      style={{ width: `${verificationProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={() => handleRunDiskVerification(false)}
                  className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold rounded-xl transition-all shadow-lg shadow-emerald-950/50 flex items-center gap-2"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isVerifying ? 'animate-spin' : ''}`} />
                  <span>Execute Real-Time Disk Verification</span>
                </button>

                <button
                  type="button"
                  disabled={isVerifying}
                  onClick={() => handleRunDiskVerification(true)}
                  className="px-3 py-2 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-rose-400 rounded-xl transition-colors flex items-center gap-1.5 text-[11px]"
                  title="Simulate a corrupted byte to test cryptographic failure detection"
                >
                  <Bug className="w-3.5 h-3.5" />
                  <span>Test Mismatch Simulation</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-neutral-700 hover:border-cyan-500/60 rounded-xl p-8 text-center transition-colors bg-neutral-950/60 space-y-3">
                <div className="w-12 h-12 mx-auto rounded-full bg-cyan-950/50 border border-cyan-500/40 flex items-center justify-center text-cyan-400">
                  <UploadCloud className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-white text-sm">
                    Drop physical file from disk to verify
                  </div>
                  <p className="text-neutral-400 text-[11px] mt-1 max-w-sm mx-auto">
                    The browser will execute client-side WebCrypto SHA-256 on the exact binary bytes and cross-reference with token <span className="text-emerald-400">{token.token_id}</span>.
                  </p>
                </div>

                <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white cursor-pointer border border-neutral-700 transition-colors">
                  <span>Browse Local File...</span>
                  <input
                    type="file"
                    className="hidden"
                    onChange={handleFileUpload}
                    accept="video/*,application/json"
                  />
                </label>

                {uploadedFileName && (
                  <div className="text-cyan-300 text-[11px] pt-1">
                    Inspecting: <span className="font-bold">{uploadedFileName}</span>
                  </div>
                )}

                {uploadProgress !== null && (
                  <div className="w-full max-w-xs mx-auto bg-neutral-900 h-1.5 rounded-full overflow-hidden mt-2">
                    <div
                      className="bg-cyan-500 h-full transition-all duration-150"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Cryptographic Hash Comparison Panel */}
          <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-4 space-y-3.5">
            <div className="flex items-center justify-between text-neutral-400 border-b border-neutral-800/80 pb-2">
              <span className="font-bold text-white flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
                SHA-256 Digest Cross-Examination
              </span>
              <span className="text-[10px]">Algorithm: FIPS 180-4 SHA-256</span>
            </div>

            {/* Expected Master Manifest Hash */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-neutral-400">
                <span>1. Expected Manifest Asset ID:</span>
                <button
                  type="button"
                  onClick={() => copyToClipboard(token.asset_id, 'expected')}
                  className="text-neutral-500 hover:text-white flex items-center gap-1 transition-colors"
                >
                  {copiedExpected ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedExpected ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 font-mono text-emerald-400 break-all select-all">
                {token.asset_id}
              </div>
            </div>

            {/* Computed Disk Hash */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-neutral-400">
                <span>2. Computed Live Hash from Disk:</span>
                {currentResult?.computed_hash && (
                  <button
                    type="button"
                    onClick={() => copyToClipboard(currentResult.computed_hash!, 'computed')}
                    className="text-neutral-500 hover:text-white flex items-center gap-1 transition-colors"
                  >
                    {copiedComputed ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedComputed ? 'Copied' : 'Copy'}</span>
                  </button>
                )}
              </div>
              <div
                className={`p-2.5 rounded-lg border font-mono break-all select-all ${
                  status === 'verified_match'
                    ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300'
                    : status === 'mismatch_corrupted'
                    ? 'bg-rose-950/40 border-rose-500/60 text-rose-300'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-500 italic'
                }`}
              >
                {currentResult?.computed_hash || 'Audit not executed yet — click Execute above.'}
              </div>
            </div>

            {/* Integrity Status Verdict Banner */}
            {status === 'verified_match' && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-500/50 rounded-lg text-emerald-300 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold">100% Bit-for-Bit Cryptographic Integrity Verified</div>
                  <p className="text-[11px] text-emerald-400/80 mt-0.5 leading-relaxed">
                    The SHA-256 hash of the media file on disk precisely mirrors the D9 manifest identity. Zero bit-rot or byte drift detected.
                  </p>
                  <div className="text-[10px] text-emerald-400/60 mt-1">
                    Timestamp: {new Date(currentResult?.verified_at || Date.now()).toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            {status === 'mismatch_corrupted' && (
              <div className="p-3 bg-rose-950/50 border border-rose-500/60 rounded-lg text-rose-200 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-rose-300">Cryptographic Checksum Mismatch Detected!</div>
                  <p className="text-[11px] text-rose-200/80 mt-0.5 leading-relaxed">
                    {currentResult?.error_details || 'The computed hash on disk does not match the manifest index. File may have suffered disk decay or unauthorized modification.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 border-t border-neutral-800 bg-neutral-950/80 text-neutral-400">
          <div>
            Protocol: <span className="text-white font-bold">#fluidmotiontv</span> • Creator: <span className="text-white font-bold">Tim Dwen</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-bold transition-colors"
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
};
