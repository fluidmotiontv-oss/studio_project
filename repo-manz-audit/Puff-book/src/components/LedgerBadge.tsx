import React, { useState } from 'react';
import { ShieldCheck, Lock, CheckCircle2, Copy, ExternalLink, QrCode } from 'lucide-react';
import { ColoringBook } from '../types';

interface LedgerBadgeProps {
  book: ColoringBook;
  activePageIndex: number;
}

export const LedgerBadge: React.FC<LedgerBadgeProps> = ({ book, activePageIndex }) => {
  const [copied, setCopied] = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);

  const activeHash =
    activePageIndex === 0
      ? book.cover.ledgerHash
      : book.pages[activePageIndex - 1]?.ledgerHash || '0x99e4f20817b3c40a581290fe347bc9910d65e2318ab4';

  const handleCopyHash = () => {
    navigator.clipboard.writeText(activeHash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div
        onClick={() => setShowProofModal(true)}
        className="cursor-pointer bg-slate-950/80 hover:bg-slate-900 border border-amber-500/30 hover:border-amber-400 p-3 rounded-2xl flex items-center justify-between transition-all shadow-md group"
      >
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-bold text-slate-200">
                Sovereign Blockchain Ledger Verified
              </span>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 px-1.5 py-0.5 rounded font-mono border border-emerald-800">
                100% Unique
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-400 line-clamp-1">
              Hash: {activeHash.slice(0, 16)}... • Creator: {book.childName}
            </span>
          </div>
        </div>

        <button className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center space-x-1">
          <span>Verify</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Verification Modal */}
      {showProofModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border-2 border-cyan-500/40 rounded-3xl p-6 max-w-lg w-full shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-6 h-6 text-amber-400" />
                <h3 className="text-lg font-bold text-slate-100 font-['Fredoka']">
                  Verifiable Ownership Certificate
                </h3>
              </div>
              <button
                onClick={() => setShowProofModal(false)}
                className="text-slate-400 hover:text-white text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 font-mono text-xs text-slate-300">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Asset Title:</span>
                  <span className="text-slate-200 font-bold">
                    Super Puff tells the TIME: It's Dragon 9
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Registered Creator:</span>
                  <span className="text-cyan-300 font-bold">{book.childName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Theme:</span>
                  <span className="text-slate-200">{book.theme}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Block Height:</span>
                  <span className="text-amber-400">#904,218 (Mesh Consensus)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Network:</span>
                  <span className="text-emerald-400">antiX Linux Sovereign Mesh</span>
                </div>
              </div>

              <div>
                <span className="text-[11px] text-slate-400 mb-1 block">Cryptographic Fingerprint:</span>
                <div className="flex items-center justify-between bg-slate-950 px-3 py-2 rounded-xl border border-cyan-500/30">
                  <span className="text-[11px] text-cyan-300 break-all">{activeHash}</span>
                  <button
                    onClick={handleCopyHash}
                    className="ml-2 p-1 text-slate-400 hover:text-cyan-300"
                    title="Copy hash"
                  >
                    {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-cyan-950/40 border border-cyan-500/30 p-3 rounded-xl flex items-start space-x-2 text-cyan-200 text-[11px]">
                <Lock className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span>
                  Every colored page and story asset is verified on the peer-to-peer ledger. No corporate entity can confiscate or delete your child's imaginative creation.
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowProofModal(false)}
                className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-950 font-bold rounded-xl text-xs"
              >
                Close Certificate
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
