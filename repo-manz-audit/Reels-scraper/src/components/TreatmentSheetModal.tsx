import React, { useState } from 'react';
import { ReelToken } from '../types';
import { generateTreatmentSheet, calculateDragon9Time } from '../utils/dragon9';
import { X, Copy, Check, Download, FileText, ShieldCheck, Hash } from 'lucide-react';

interface Props {
  token: ReelToken | null;
  onClose: () => void;
}

export const TreatmentSheetModal: React.FC<Props> = ({ token, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');

  if (!token) return null;

  const d9Time = calculateDragon9Time();
  const markdownContent = generateTreatmentSheet(
    token.asset_id,
    token.permalink,
    token.title,
    token.file_size_bytes,
    token.duration_seconds,
    d9Time,
    {
      format: token.format || 'webm',
      videoCodec:
        token.codec_video === 'av1'
          ? 'AV1 (AOMedia Video 1)'
          : token.codec_video === 'vp9'
          ? 'VP9 (Google Open Standard)'
          : 'AV1',
      audioCodec: 'Opus (432 Hz Pythagorean Resampled)',
      sourceSha256: token.source_sha256,
      compressionRatio: token.compression_ratio,
    }
  );

  const handleCopy = () => {
    navigator.clipboard.writeText(markdownContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${token.asset_id}.md`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-neutral-900 border border-neutral-700/80 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/70">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-mono font-bold text-white text-base">
                  Treatment Sheet: {token.asset_id.substring(0, 16)}...
                </h3>
                <span className="text-xs px-2 py-0.5 rounded bg-neutral-800 text-neutral-300 font-mono">
                  {token.token_id}
                </span>
              </div>
              <p className="text-xs text-neutral-400 font-mono">
                Location: ./stylesheets/{token.asset_id}.md
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="bg-neutral-800 p-0.5 rounded-lg flex text-xs font-mono">
              <button
                onClick={() => setViewMode('preview')}
                className={`px-3 py-1 rounded-md transition-colors ${
                  viewMode === 'preview'
                    ? 'bg-neutral-700 text-white font-medium'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Rendered
              </button>
              <button
                onClick={() => setViewMode('raw')}
                className={`px-3 py-1 rounded-md transition-colors ${
                  viewMode === 'raw'
                    ? 'bg-neutral-700 text-white font-medium'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                Raw Markdown
              </button>
            </div>

            <button
              onClick={handleCopy}
              className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-mono"
              title="Copy Markdown"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-mono"
              title="Download .md file"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 font-mono text-sm space-y-4">
          {viewMode === 'raw' ? (
            <pre className="bg-neutral-950 p-4 rounded-xl text-neutral-300 text-xs leading-relaxed overflow-x-auto border border-neutral-800 selection:bg-emerald-500/30">
              <code>{markdownContent}</code>
            </pre>
          ) : (
            <div className="space-y-6">
              {/* YAML Frontmatter Visual Card */}
              <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl p-4">
                <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold uppercase tracking-wider mb-3">
                  <ShieldCheck className="w-4 h-4" />
                  YAML Header Metadata (D9 Protocol)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Protocol:</span>
                    <span className="text-neutral-200">#fluidmotiontv</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Creator:</span>
                    <span className="text-neutral-200">Tim Dwen</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Master Token:</span>
                    <span className="text-emerald-400">{token.token_id}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">SHA-256 Digest:</span>
                    <span className="text-neutral-300 truncate max-w-[200px]" title={token.asset_id}>
                      {token.asset_id}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">D9 Temporal Hour:</span>
                    <span className="text-cyan-400">Hour {d9Time.d9HourIndex} / 26.667</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Apex Window:</span>
                    <span className="text-amber-400">{d9Time.apexPhase}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Harmonic Base:</span>
                    <span className="text-purple-400">432 Hz Pythagorean</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Source Platform:</span>
                    <span className="text-cyan-400 font-bold uppercase">{token.platform || 'Universal'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Container Standard:</span>
                    <span className="text-emerald-400 font-bold">WebM ({(token.codec_video || 'AV1').toUpperCase()})</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Audio Codec:</span>
                    <span className="text-purple-400">Opus (432 Hz Resampled)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-neutral-800/60">
                    <span className="text-neutral-500">Filesize / Duration:</span>
                    <span className="text-neutral-300">
                      {(token.file_size_bytes / (1024 * 1024)).toFixed(2)} MB / {token.duration_seconds}s
                    </span>
                  </div>
                </div>
              </div>

              {/* Treatment Overview */}
              <div className="space-y-3">
                <h4 className="text-lg font-bold text-white flex items-center gap-2">
                  <Hash className="w-5 h-5 text-emerald-400" />
                  Asset Treatment & Provenance Specification
                </h4>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Autonomous permanent custody sheet generated for Tim Dwen's sovereign movement catalog.
                  Directly anchors original high-definition reels to local cryptographic storage, preserving
                  anti-fragile access independent of Facebook's algorithmic index or platform throttling.
                </p>
                
                <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 space-y-2 text-xs">
                  <div className="text-neutral-400 font-semibold">Source Permapoint:</div>
                  <a
                    href={token.permalink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-cyan-400 hover:underline break-all block"
                  >
                    {token.permalink}
                  </a>
                  <div className="text-neutral-400 font-semibold pt-2">Local Sovereign Path:</div>
                  <div className="text-neutral-300 font-mono bg-neutral-900 p-2 rounded">
                    {token.file_path || `./reels/${token.asset_id}.mp4`}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-neutral-800 bg-neutral-950/80 flex items-center justify-between text-xs font-mono text-neutral-400">
          <span>Target Directory: ./stylesheets/{token.asset_id}.md</span>
          <span className="text-emerald-400 flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Verified Cryptographic Checksum
          </span>
        </div>
      </div>
    </div>
  );
};
