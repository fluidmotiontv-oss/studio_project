import React from 'react';
import { X, Sparkles, Gem, Film, Play, Star } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ApexPremiereModalProps {
  isOpen: boolean;
  onClose: () => void;
  stagedTitle: string;
}

export const ApexPremiereModal: React.FC<ApexPremiereModalProps> = ({
  isOpen,
  onClose,
  stagedTitle,
}) => {
  if (!isOpen) return null;

  const handleLaunchPremiere = () => {
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#FFD700', '#F27D26', '#00FF88', '#00E5FF', '#FF007F'],
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#111] border-2 border-[#FFD700] rounded-2xl max-w-lg w-full p-6 lg:p-8 shadow-[0_0_50px_rgba(255,215,0,0.4)] relative text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#FFD700]/20 border-2 border-[#FFD700] text-[#FFD700] mb-4 animate-bounce">
          <Gem className="w-8 h-8" />
        </div>

        <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
          DRAGON 9 APEX PREMIERE STAGE
        </h2>
        <p className="text-xs font-mono text-[#FFD700] mt-1 uppercase tracking-widest">
          18-Minute Solar Window · Sovereign Broadcast Node
        </p>

        <div className="my-6 bg-[#050505] border border-[#262626] rounded-xl p-5 space-y-2">
          <span className="text-[10px] font-mono text-[#00FF88] uppercase font-bold block">
            STAGED PREMIERE TITLE
          </span>
          <h3 className="text-xl font-bold font-heading text-white">
            "{stagedTitle || 'PEE DUB COASTAL REEL PREMIERE'}"
          </h3>
          <p className="text-xs font-mono text-neutral-400">
            Broadcasting live across the Port Waikato node to all sovereign creators!
          </p>
        </div>

        <button
          onClick={handleLaunchPremiere}
          className="w-full bg-gradient-to-r from-[#FFD700] to-[#F27D26] hover:from-[#ebc400] hover:to-[#e06d19] text-black font-extrabold py-3.5 rounded-xl text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(255,215,0,0.5)] transition-transform active:scale-95 flex items-center justify-center gap-2"
        >
          <Sparkles className="w-5 h-5" />
          <span>BROADCAST APEX PREMIERE NOW 🤙</span>
        </button>
      </div>
    </div>
  );
};
