import React from 'react';
import { Dragon9State } from '../utils/dragon9';
import { X, Sun, Compass, Sparkles, Clock } from 'lucide-react';

interface Dragon9DialModalProps {
  isOpen: boolean;
  onClose: () => void;
  d9State: Dragon9State;
}

export const Dragon9DialModal: React.FC<Dragon9DialModalProps> = ({
  isOpen,
  onClose,
  d9State,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-[#111] border-2 border-[#00E5FF] rounded-2xl max-w-md w-full p-6 shadow-[0_0_40px_rgba(0,229,255,0.3)] relative text-center">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-neutral-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="mb-4">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#00E5FF]/20 border border-[#00E5FF] text-[#00E5FF] mb-2">
            <Sun className="w-6 h-6 animate-spin" style={{ animationDuration: '20s' }} />
          </div>
          <h3 className="text-xl font-black font-heading text-white uppercase tracking-wide">
            DRAGON 9 SOLAR DIAL ENGINE
          </h3>
          <p className="text-xs font-mono text-[#00E5FF] mt-0.5">
            1,440-Minute Solar Day · 26 Operational Hours × 54 Min · 2 Apex Wedges
          </p>
        </div>

        {/* 360° Interactive Dial Graphic */}
        <div className="my-6 flex flex-col items-center justify-center">
          <div className="w-56 h-56 rounded-full border-4 border-[#00E5FF]/60 bg-[#050505] relative flex items-center justify-center shadow-inner">
            {/* Hour Markers */}
            {Array.from({ length: 26 }).map((_, i) => {
              const angle = (i * 360) / 26;
              return (
                <div
                  key={i}
                  className="absolute w-full h-full flex items-start justify-center pointer-events-none"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <div className="w-0.5 h-3 bg-neutral-600 mt-1" />
                </div>
              );
            })}

            {/* Apex Wedges Highlight Markers (13th hour & 26th hour) */}
            <div
              className="absolute w-full h-full flex items-start justify-center pointer-events-none"
              style={{ transform: `rotate(${ (13 * 360) / 26 }deg)` }}
            >
              <div className="w-2 h-4 bg-[#FFD700] rounded mt-1 shadow-[0_0_8px_#FFD700]" />
            </div>

            {/* Dial Needle */}
            <div
              className="w-1 h-24 bg-gradient-to-t from-transparent to-[#F27D26] rounded-full absolute bottom-1/2 transform origin-bottom transition-transform duration-500 shadow-[0_0_10px_#F27D26]"
              style={{ transform: `rotate(${d9State.dialAngle}deg)` }}
            />

            {/* Center Dial Hub */}
            <div className="w-20 h-20 rounded-full bg-[#111] border-2 border-[#00E5FF] flex flex-col items-center justify-center z-10 shadow-lg">
              <span className="text-lg font-black font-mono text-white">
                {d9State.dialAngle.toFixed(0)}°
              </span>
              <span className="text-[9px] font-mono text-[#00E5FF]">DIAL ANGLE</span>
            </div>
          </div>

          <p className="text-xs font-mono text-neutral-300 mt-2">
            Formula: 2 cycles/day · 1° = 2 min · 0° at 06:00
          </p>
        </div>

        {/* Temporal Stats */}
        <div className="grid grid-cols-2 gap-3 text-left bg-[#050505] p-3 rounded-xl border border-[#262626] font-mono text-xs">
          <div>
            <span className="text-neutral-500 block text-[10px]">CURRENT D9 HOUR</span>
            <span className="text-white font-bold">HR {d9State.currentHour} / 26 ({d9State.minuteInHour}/54 min)</span>
          </div>
          <div>
            <span className="text-neutral-500 block text-[10px]">NEXT APEX WEDGE</span>
            <span className="text-[#FFD700] font-bold">{d9State.formattedCountdown}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
