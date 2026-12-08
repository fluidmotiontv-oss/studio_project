import React, { useState } from 'react';
import { GuestUser } from '../types';
import confetti from 'canvas-confetti';
import { Sparkles, Heart, Waves, Award } from 'lucide-react';

interface GuestWelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  guestUser: GuestUser;
  onUpdateGuest: (updated: GuestUser) => void;
}

const PRESET_SURFERS = [
  { name: 'Kāhu the Wave Carver', avatar: '🏄‍♂️', title: 'Port Waikato Sovereign', color: '#F27D26' },
  { name: 'Tāne of Pee Dub', avatar: '🌊', title: 'Sunset Bar Navigator', color: '#00E5FF' },
  { name: 'Waiuka Wave Rider', avatar: '🤙', title: 'Aotearoa Sound Pioneer', color: '#00FF88' },
  { name: 'Manaia Coastal Creator', avatar: '🎨', title: 'Cyber Vector Alchemist', color: '#FFD700' },
];

export const GuestWelcomeModal: React.FC<GuestWelcomeModalProps> = ({
  isOpen,
  onClose,
  guestUser,
  onUpdateGuest,
}) => {
  const [customName, setCustomName] = useState(guestUser.name);
  const [selectedColor, setSelectedColor] = useState(guestUser.surfboardColor || '#F27D26');

  if (!isOpen) return null;

  const handleSelectPreset = (preset: typeof PRESET_SURFERS[0]) => {
    setCustomName(preset.name);
    setSelectedColor(preset.color);
  };

  const handleConfirmHomecoming = () => {
    // Fire celebration confetti!
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#F27D26', '#00FF88', '#00E5FF', '#FFD700', '#FF007F'],
    });

    onUpdateGuest({
      ...guestUser,
      name: customName || 'Honored Guest',
      surfboardColor: selectedColor,
      welcomedAt: new Date().toLocaleDateString(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#111] border-2 border-[#F27D26] rounded-xl max-w-lg w-full p-6 shadow-[0_0_40px_rgba(242,125,38,0.3)] relative overflow-hidden">
        {/* Coastal Background Glow */}
        <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#F27D26]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -top-10 w-48 h-48 bg-[#00E5FF]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#F27D26]/20 border border-[#F27D26] text-[#F27D26] mb-3">
            <Heart className="w-6 h-6 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
            GUEST TREASURE DOCTRINE
          </h2>
          <p className="text-xs font-mono text-[#00E5FF] mt-1 tracking-widest uppercase">
            "He tāngata, he tāngata, he tāngata"
          </p>
          <p className="text-sm text-neutral-300 mt-2">
            Every visitor is a treasure, never a transaction. Welcome to your home on the Port Waikato swell!
          </p>
        </div>

        {/* Quick Surfer Avatar Presets */}
        <div className="space-y-2 mb-5">
          <label className="text-xs font-mono uppercase text-neutral-400 block font-semibold">
            Choose Your Surfer Persona
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PRESET_SURFERS.map((preset) => (
              <button
                key={preset.name}
                onClick={() => handleSelectPreset(preset)}
                className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-all ${
                  customName === preset.name
                    ? 'border-[#00FF88] bg-[#00FF88]/10 text-white shadow-[0_0_10px_rgba(0,255,136,0.2)]'
                    : 'border-[#262626] bg-[#161616] text-neutral-300 hover:border-neutral-500'
                }`}
              >
                <span className="text-xl">{preset.avatar}</span>
                <div className="overflow-hidden">
                  <div className="text-xs font-bold truncate">{preset.name}</div>
                  <div className="text-[10px] text-neutral-400 font-mono truncate">{preset.title}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Custom Name Input */}
        <div className="mb-5 space-y-1">
          <label className="text-xs font-mono uppercase text-neutral-400 block font-semibold">
            Or Claim Your Sovereign Name
          </label>
          <input
            type="text"
            value={customName}
            onChange={(e) => setCustomName(e.target.value)}
            placeholder="Enter your name or surf callsign..."
            className="w-full bg-[#161616] border border-[#333] focus:border-[#F27D26] text-white px-3.5 py-2.5 rounded-lg text-sm font-mono focus:outline-none"
          />
        </div>

        {/* Surfboard Accent Color */}
        <div className="mb-6 space-y-1">
          <label className="text-xs font-mono uppercase text-neutral-400 block font-semibold">
            Custom Surfboard Accent
          </label>
          <div className="flex items-center gap-3">
            {['#F27D26', '#00FF88', '#00E5FF', '#FFD700', '#FF007F', '#7000FF'].map((color) => (
              <button
                key={color}
                onClick={() => setSelectedColor(color)}
                className={`w-8 h-8 rounded-full border-2 transition-transform ${
                  selectedColor === color ? 'border-white scale-110 shadow-md' : 'border-transparent hover:scale-105'
                }`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Action Button */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleConfirmHomecoming}
            className="w-full bg-gradient-to-r from-[#F27D26] to-[#FFD700] hover:from-[#e06d19] hover:to-[#ebc400] text-black font-extrabold py-3 rounded-lg text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(242,125,38,0.4)] transition-all active:scale-95 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>ENTER STUDIO AI (ONE-TAP HOMECOMING) 🤙</span>
          </button>
        </div>

        <p className="text-[11px] text-center text-neutral-500 font-mono mt-3">
          Zero sign-up friction · No password needed · You are our treasure
        </p>
      </div>
    </div>
  );
};
