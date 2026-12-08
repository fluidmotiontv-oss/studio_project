import React, { useState, useEffect } from 'react';
import { TreasureTestResult } from '../types';
import confetti from 'canvas-confetti';
import { X, Sparkles, Heart, Award, RefreshCw, Quote } from 'lucide-react';

interface TreasureEvaluationModalProps {
  isOpen: boolean;
  onClose: () => void;
  creationTitle: string;
  creationType: string;
  creationDesc: string;
  guestName: string;
  onTreasureApproved: () => void;
}

export const TreasureEvaluationModal: React.FC<TreasureEvaluationModalProps> = ({
  isOpen,
  onClose,
  creationTitle,
  creationType,
  creationDesc,
  guestName,
  onTreasureApproved,
}) => {
  const [result, setResult] = useState<TreasureTestResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetch('/api/gemini/treasure-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName,
          creationType,
          title: creationTitle,
          description: creationDesc,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.data) {
            setResult(data.data);
            // Fire celebratory confetti!
            confetti({
              particleCount: 120,
              spread: 80,
              origin: { y: 0.6 },
              colors: ['#F27D26', '#00FF88', '#00E5FF', '#FFD700', '#FF007F'],
            });
            onTreasureApproved();
          }
        })
        .catch(() => {
          setResult({
            passed: true,
            treasureTitle: 'Sovereign Wave Sculptor of Pee Dub',
            critique: `Kia ora ${guestName || 'Friend'}! This ${creationType} is pure magic! You dropped into a heavy barrel and rode it cleanly to the channel!`,
            quote: 'The best surfer out there is the one having the most fun.',
          });
          onTreasureApproved();
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#111] border-2 border-[#00FF88] rounded-2xl max-w-lg w-full p-6 lg:p-8 shadow-[0_0_50px_rgba(0,255,136,0.3)] relative text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#00FF88]/20 border-2 border-[#00FF88] text-[#00FF88] mb-3">
          <Heart className="w-8 h-8 animate-pulse" />
        </div>

        <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
          THE GUEST TREASURE TEST
        </h2>
        <p className="text-xs font-mono text-[#00E5FF] mt-1 uppercase tracking-widest">
          "He tāngata, he tāngata, he tāngata"
        </p>

        {isLoading ? (
          <div className="py-12 space-y-3">
            <RefreshCw className="w-8 h-8 text-[#00FF88] animate-spin mx-auto" />
            <p className="text-xs font-mono text-neutral-300">
              Studio AI Mentor evaluating creative treasure...
            </p>
          </div>
        ) : (
          <div className="my-6 space-y-4 text-left">
            <div className="bg-[#050505] border border-[#262626] p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-mono text-[#FFD700] uppercase font-bold">
                TREASURE HONORIFIC AWARDED
              </span>
              <div className="text-lg font-bold text-white font-heading">
                {result?.treasureTitle}
              </div>
            </div>

            <div className="bg-[#050505] border border-[#262626] p-4 rounded-xl space-y-1">
              <span className="text-[10px] font-mono text-[#00FF88] uppercase font-bold">
                STUDIO AI MENTOR CRITIQUE
              </span>
              <p className="text-xs font-mono text-neutral-200 leading-relaxed">
                {result?.critique}
              </p>
            </div>

            <div className="bg-[#161616] border border-[#333] p-3 rounded-xl flex items-start gap-2">
              <Quote className="w-4 h-4 text-[#F27D26] shrink-0 mt-0.5" />
              <p className="text-xs font-sans text-neutral-300 italic">
                "{result?.quote}"
              </p>
            </div>
          </div>
        )}

        <button
          onClick={onClose}
          className="w-full bg-[#00FF88] hover:bg-[#00cc6e] text-black font-extrabold py-3.5 rounded-xl text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(0,255,136,0.4)] transition-transform active:scale-95"
        >
          CLAIM TREASURE MOMENT 🤙
        </button>
      </div>
    </div>
  );
};
