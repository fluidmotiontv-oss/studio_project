import React, { useState, useEffect, useRef } from 'react';
import { Flame, MessageCircle, Sparkles, X, Minimize2, Maximize2, Wand2 } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';

interface DragonBuddyOverlayProps {
  childName: string;
}

const DRAGON_QUIPS = [
  "Kia ora! Look at those thick lines, perfect for crayons!",
  "Chur bro! Keep speaking your truth—free speech is pure sovereign gold!",
  "Did you know 528Hz vibrates at the frequency of love and DNA repair?",
  "Watch out! My plasma puffs are calibrated to Dragon 9 time parameters!",
  "Sweet as! That molecular machine mandala is looking prime!",
];

export const DragonBuddyOverlay: React.FC<DragonBuddyOverlayProps> = ({ childName }) => {
  const [quipIndex, setQuipIndex] = useState(0);
  const [showQuip, setShowQuip] = useState(true);
  const [customQuip, setCustomQuip] = useState<string | null>(null);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isMagicActive, setIsMagicActive] = useState(false);
  const [plasmaSparks, setPlasmaSparks] = useState<{ id: number; x: number; y: number }[]>([]);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });

  const dragonRef = useRef<HTMLDivElement>(null);

  // Dynamic cursor tracking for the dragon's eyes
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!dragonRef.current) return;
      const rect = dragonRef.current.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const deltaX = e.clientX - centerX;
      const deltaY = e.clientY - centerY;
      const dist = Math.sqrt(deltaX * deltaX + deltaY * deltaY) || 1;

      // Max eye pupils movement
      const maxOffset = 4;
      setEyeOffset({
        x: (deltaX / dist) * maxOffset,
        y: (deltaY / dist) * maxOffset,
      });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Cycle quips
  useEffect(() => {
    const interval = setInterval(() => {
      if (!customQuip) {
        setQuipIndex((prev) => (prev + 1) % DRAGON_QUIPS.length);
        setShowQuip(true);
      }
    }, 9000);
    return () => clearInterval(interval);
  }, [customQuip]);

  const handleSpitPlasma = () => {
    audioEngine.playPlasmaBlast();
    const newSparks = Array.from({ length: 12 }).map((_, i) => ({
      id: Date.now() + i,
      x: (Math.random() - 0.5) * 120,
      y: (Math.random() - 0.8) * 120,
    }));
    setPlasmaSparks((prev) => [...prev, ...newSparks]);
    setTimeout(() => {
      setPlasmaSparks([]);
    }, 700);
  };

  // Cosmic Magic Dragon Nine Celebration!
  const handleCastMagic = () => {
    audioEngine.playMagicDragonNineChord();
    setIsMagicActive(true);
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.85, x: 0.9 },
      colors: ['#fbbf24', '#f43f5e', '#38bdf8', '#34d399', '#a855f7'],
    });

    setCustomQuip(
      `✨ IT'S MAGIC DRAGON NINE, BRO! ✨ The fluid motion of the future is alive! Free speech, sovereign imagination, and 528Hz cosmic love! Chur!`
    );
    setShowQuip(true);

    handleSpitPlasma();
    setTimeout(() => {
      setIsMagicActive(false);
      setTimeout(() => setCustomQuip(null), 8000);
    }, 2000);
  };

  return (
    <div
      ref={dragonRef}
      className="fixed bottom-6 right-6 z-40 flex flex-col items-end pointer-events-auto select-none"
    >
      {/* Speech Quip Bubble */}
      {showQuip && !isMinimized && (
        <div
          className={`mb-2 max-w-[240px] backdrop-blur-md p-3.5 rounded-2xl rounded-br-none border shadow-2xl text-xs font-sans relative animate-fade-in ${
            isMagicActive || customQuip
              ? 'bg-gradient-to-br from-amber-950 via-slate-900 to-rose-950 border-amber-400 text-amber-200'
              : 'bg-slate-900/95 border-emerald-500/40 text-slate-100'
          }`}
        >
          <div className="flex items-center justify-between mb-1">
            <span
              className={`text-[10px] font-bold font-mono ${
                isMagicActive || customQuip ? 'text-amber-300' : 'text-emerald-400'
              }`}
            >
              SUPER PUFF 🐲
            </span>
            <button
              onClick={() => {
                setShowQuip(false);
                setCustomQuip(null);
              }}
              className="text-slate-400 hover:text-white text-[10px]"
            >
              ✕
            </button>
          </div>
          <p className="leading-snug">{customQuip || DRAGON_QUIPS[quipIndex]}</p>
        </div>
      )}

      {/* Floating Magic Dragon Action Bar */}
      <div className="flex items-center space-x-2 mb-2">
        <button
          onClick={handleCastMagic}
          className="px-3 py-1.5 bg-gradient-to-r from-amber-400 via-rose-500 to-cyan-400 hover:from-amber-500 hover:to-cyan-500 text-slate-950 font-black text-[11px] rounded-full shadow-lg shadow-amber-500/30 flex items-center space-x-1.5 transition-all transform hover:scale-105 active:scale-95"
          title="It's Magic Dragon Nine!"
        >
          <Sparkles className="w-3.5 h-3.5 animate-spin-slow" />
          <span>It's Magic Dragon 9!</span>
        </button>
      </div>

      {/* Dragon Character Floating Body */}
      <div className="relative">
        {/* Plasma Sparks Burst */}
        {plasmaSparks.map((spark) => (
          <div
            key={spark.id}
            style={{
              transform: `translate(${spark.x}px, ${spark.y}px)`,
            }}
            className="absolute top-4 left-4 w-3.5 h-3.5 rounded-full bg-gradient-to-r from-amber-400 to-rose-500 pointer-events-none animate-ping"
          />
        ))}

        <div className="relative group">
          {/* Main Dragon Avatar Card */}
          <div
            onClick={handleCastMagic}
            className={`w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 border-2 shadow-2xl flex items-center justify-center cursor-pointer transition-all hover:scale-110 active:scale-95 ${
              isMagicActive
                ? 'border-amber-400 ring-4 ring-amber-400/40 shadow-amber-500/50 scale-110'
                : 'border-emerald-300 shadow-emerald-500/30'
            }`}
            title="Desktop Dragon Buddy: Click for Dragon 9 Magic!"
          >
            {/* Dragon Eyes with Dynamic Pupil tracking */}
            <div className="relative w-10 h-7 flex items-center justify-between px-1">
              {/* Left Eye */}
              <div className="w-3.5 h-3.5 rounded-full bg-amber-300 border border-slate-900 flex items-center justify-center overflow-hidden">
                <div
                  style={{
                    transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
                  }}
                  className="w-1.5 h-1.5 rounded-full bg-slate-950 transition-transform"
                />
              </div>

              {/* Little Snout Horn */}
              <div className="w-1.5 h-2 bg-yellow-400 rounded-t-sm" />

              {/* Right Eye */}
              <div className="w-3.5 h-3.5 rounded-full bg-amber-300 border border-slate-900 flex items-center justify-center overflow-hidden">
                <div
                  style={{
                    transform: `translate(${eyeOffset.x}px, ${eyeOffset.y}px)`,
                  }}
                  className="w-1.5 h-1.5 rounded-full bg-slate-950 transition-transform"
                />
              </div>
            </div>

            {/* Little wings flapping behind */}
            <div className="absolute -left-2 -top-1 w-3 h-4 bg-purple-500 rounded-tl-full -rotate-45 -z-10 group-hover:rotate-12 transition-transform" />
            <div className="absolute -right-2 -top-1 w-3 h-4 bg-purple-500 rounded-tr-full rotate-45 -z-10 group-hover:-rotate-12 transition-transform" />
          </div>

          {/* Quick Action Badges */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleSpitPlasma();
            }}
            className="absolute -top-2 -right-2 p-1 bg-rose-500 hover:bg-rose-600 text-white rounded-full shadow-lg text-[10px] border border-white"
            title="Spit plasma puff"
          >
            <Flame className="w-3 h-3 animate-pulse" />
          </button>
        </div>
      </div>
    </div>
  );
};

