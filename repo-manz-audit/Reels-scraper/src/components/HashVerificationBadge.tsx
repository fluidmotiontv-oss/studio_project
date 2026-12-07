import React from 'react';
import { ReelToken, HashVerificationStatus } from '../types';
import { getHashVerificationBadgeConfig } from '../utils/hashVerifier';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Clock,
  RotateCw,
  Search,
  HardDrive,
  CheckCircle2,
} from 'lucide-react';

interface Props {
  token: ReelToken;
  isVerifying?: boolean;
  onVerify: (tokenId: string, simulateCorrupted?: boolean) => void;
  onInspect: (token: ReelToken) => void;
  compact?: boolean;
}

export const HashVerificationBadge: React.FC<Props> = ({
  token,
  isVerifying,
  onVerify,
  onInspect,
  compact = false,
}) => {
  const status: HashVerificationStatus = isVerifying
    ? 'verifying'
    : token.hash_verification?.status || 'unverified';

  const config = getHashVerificationBadgeConfig(status);

  const renderIcon = () => {
    if (status === 'verifying') {
      return <RotateCw className="w-3 h-3 text-cyan-400 animate-spin" />;
    }
    if (status === 'verified_match') {
      return <ShieldCheck className="w-3 h-3 text-emerald-400" />;
    }
    if (status === 'mismatch_corrupted') {
      return <AlertTriangle className="w-3 h-3 text-rose-400 animate-pulse" />;
    }
    if (status === 'file_missing') {
      return <ShieldAlert className="w-3 h-3 text-amber-400" />;
    }
    return <Clock className="w-3 h-3 text-neutral-400" />;
  };

  return (
    <div className="flex items-center gap-1.5 font-mono">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onInspect(token);
        }}
        title={`Click to view SHA-256 cryptographic proof: ${config.description}`}
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-all cursor-pointer hover:brightness-110 active:scale-95 ${config.bg} ${config.text} ${config.border}`}
      >
        <span className="relative flex h-2 w-2 items-center justify-center">
          {status === 'verified_match' && (
            <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
          )}
          <span className={`inline-block h-1.5 w-1.5 rounded-full ${config.dot}`} />
        </span>
        {renderIcon()}
        <span>{compact ? config.shortLabel : config.label}</span>
      </button>

      {/* Quick Action Button for single-click verification */}
      {status !== 'verifying' && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onVerify(token.asset_id);
          }}
          title={status === 'unverified' ? 'Verify SHA-256 against file on disk' : 'Re-verify SHA-256'}
          className="text-[10px] p-1 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-cyan-300 border border-neutral-800 transition-colors"
        >
          <RotateCw className="w-2.5 h-2.5" />
        </button>
      )}
    </div>
  );
};
