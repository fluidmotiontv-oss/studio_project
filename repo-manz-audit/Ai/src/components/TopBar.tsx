import React, { useState } from 'react';
import { ActiveTab, GuestUser } from '../types';
import { Dragon9State, formatD9Display } from '../utils/dragon9';
import { Radio, Palette, Music, BookOpen, Eye, Compass, Film, Waves, Play, Pause, Flame, Sun } from 'lucide-react';

interface TopBarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  d9State: Dragon9State;
  guestUser: GuestUser;
  guestsTreasured: number;
  isSoundscapePlaying: boolean;
  activeSoundscapeName: string;
  onToggleSoundscape: () => void;
  onOpenTreasureModal: () => void;
  onOpenDialModal: () => void;
  onOpenMentorDrawer: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  setActiveTab,
  d9State,
  guestUser,
  guestsTreasured,
  isSoundscapePlaying,
  activeSoundscapeName,
  onToggleSoundscape,
  onOpenTreasureModal,
  onOpenDialModal,
  onOpenMentorDrawer,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#050505]/95 backdrop-blur-md border-b border-[#262626] px-4 lg:px-8 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Zone 1: Single Text Element Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={() => setActiveTab('radio')}
            className="text-left group flex items-center gap-2 cursor-pointer focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-[#F27D26] text-black font-extrabold flex items-center justify-center text-sm shadow-[0_0_12px_rgba(242,125,38,0.5)] group-hover:scale-105 transition-transform">
              S9
            </div>
            <div>
              <span className="text-base lg:text-lg font-black tracking-wider text-white whitespace-nowrap block font-heading">
                STUDIO AI <span className="text-[#F27D26]">//</span> PEE DUB
              </span>
              <span className="text-[10px] text-[#00E5FF] font-mono tracking-widest block -mt-1">
                PORT WAIKATO NODE · AOTEAROA
              </span>
            </div>
          </button>
        </div>

        {/* Zone 2: Navigation Links (Single-Line, 1-2 words) */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2 text-xs font-semibold uppercase tracking-wider overflow-x-auto py-1 scrollbar-none">
          <button
            onClick={() => setActiveTab('radio')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'radio'
                ? 'bg-[#161616] text-[#00FF88] border border-[#00FF88]/40 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#111]'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Radio & Vault</span>
          </button>

          <button
            onClick={() => setActiveTab('vector')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'vector'
                ? 'bg-[#161616] text-[#F27D26] border border-[#F27D26]/40 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#111]'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            <span>Vector Art</span>
          </button>

          <button
            onClick={() => setActiveTab('music')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'music'
                ? 'bg-[#161616] text-[#00E5FF] border border-[#00E5FF]/40 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#111]'
            }`}
          >
            <Music className="w-3.5 h-3.5" />
            <span>Beat Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('comics')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'comics'
                ? 'bg-[#161616] text-[#FFD700] border border-[#FFD700]/40 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#111]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Comic Builder</span>
          </button>

          <button
            onClick={() => setActiveTab('ar')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'ar'
                ? 'bg-[#161616] text-[#00E5FF] border border-[#00E5FF]/40 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#111]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>AR Beach</span>
          </button>

          <button
            onClick={() => setActiveTab('compiler')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'compiler'
                ? 'bg-[#161616] text-[#FF007F] border border-[#FF007F]/40 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#111]'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Reel Compiler</span>
          </button>

          <button
            onClick={() => setActiveTab('weather')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'weather'
                ? 'bg-[#161616] text-amber-400 border border-amber-400/40 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#111]'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Surf Watch</span>
          </button>

          <button
            onClick={() => setActiveTab('soundscapes')}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'soundscapes'
                ? 'bg-[#161616] text-[#00E5FF] border border-[#00E5FF]/40 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-[#111]'
            }`}
          >
            <Waves className="w-3.5 h-3.5" />
            <span>Soundscapes</span>
          </button>
        </nav>

        {/* Zone 3: Primary Action Controls & D9 Live Engine */}
        <div className="flex items-center gap-2 lg:gap-3 shrink-0">
          {/* Port Waikato Low-Fi Soundscape Play/Pause Toggle */}
          <button
            onClick={onToggleSoundscape}
            aria-label={isSoundscapePlaying ? `Pause ${activeSoundscapeName}` : `Play ${activeSoundscapeName}`}
            title={`${isSoundscapePlaying ? 'Pause' : 'Play'} Node Soundscape: ${activeSoundscapeName}`}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-bold border transition-all whitespace-nowrap shrink-0 cursor-pointer ${
              isSoundscapePlaying
                ? 'bg-[#00E5FF]/15 border-[#00E5FF] text-[#00E5FF] shadow-[0_0_12px_rgba(0,229,255,0.3)]'
                : 'bg-[#111] border-[#262626] text-neutral-300 hover:border-[#00E5FF]/60 hover:text-white'
            }`}
          >
            {isSoundscapePlaying ? (
              <Pause className="w-3.5 h-3.5 fill-[#00E5FF]" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current" />
            )}
            <Waves className="w-3.5 h-3.5 hidden sm:inline" />
            <span className="hidden 2xl:inline">
              {isSoundscapePlaying ? 'LO-FI ON' : 'LO-FI'}
            </span>
          </button>
          {/* Guest Treasure Doctrine Counter */}
          <button
            onClick={onOpenTreasureModal}
            className="hidden sm:flex items-center gap-1.5 bg-[#111] hover:bg-[#1c1c1c] border border-[#F27D26]/40 text-[#F27D26] px-2.5 py-1.5 rounded-md text-xs font-mono transition-colors"
            title="Guest Treasure Doctrine: Our guests are our treasures"
          >
            <Flame className="w-3.5 h-3.5 text-[#F27D26] animate-pulse" />
            <span>TREASURED:</span>
            <span className="font-extrabold text-white">{guestsTreasured.toLocaleString()}</span>
          </button>

          {/* Live Dragon 9 Engine Clock Widget */}
          <button
            onClick={onOpenDialModal}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-mono border transition-all ${
              d9State.isApexWedge
                ? 'bg-[#FFD700]/20 border-[#FFD700] text-[#FFD700] animate-pulse shadow-[0_0_15px_rgba(255,215,0,0.4)]'
                : 'bg-[#111] border-[#262626] text-white hover:border-[#00E5FF]/60 hover:text-[#00E5FF]'
            }`}
            title="Click to view Dragon 9 360° Solar Dial View"
          >
            <div className="flex items-center gap-1.5">
              <Sun className={`w-3.5 h-3.5 ${d9State.isApexWedge ? 'animate-spin text-[#FFD700]' : 'text-[#00E5FF]'}`} />
              <span className="font-bold tracking-wider">
                {d9State.isApexWedge ? 'APEX WEDGE LIVE!' : `D9 HR ${d9State.currentHour.toString().padStart(2, '0')}:${d9State.minuteInHour.toString().padStart(2, '0')}`}
              </span>
            </div>
            <span className="hidden xl:inline text-[10px] text-neutral-400 border-l border-neutral-700 pl-2">
              APEX IN {d9State.formattedCountdown}
            </span>
          </button>

          {/* User Profile Button */}
          <button
            onClick={() => setActiveTab('profile')}
            className="flex items-center gap-1.5 bg-[#161616] hover:bg-[#222] border border-[#333] hover:border-white text-white px-2.5 py-1.5 rounded-md text-xs transition-colors"
          >
            <div
              className="w-4 h-4 rounded-full border border-white/40"
              style={{ backgroundColor: guestUser.surfboardColor || '#F27D26' }}
            />
            <span className="hidden sm:inline truncate max-w-[90px] font-semibold">{guestUser.name.split(' ')[0]}</span>
          </button>

          {/* Ask Studio AI Mentor Button */}
          <button
            onClick={onOpenMentorDrawer}
            className="bg-[#00FF88] hover:bg-[#00cc6e] text-black font-extrabold px-3 py-1.5 rounded-md text-xs tracking-wider flex items-center gap-1 shadow-[0_0_12px_rgba(0,255,136,0.3)] transition-transform active:scale-95"
          >
            <span>MENTOR 🤙</span>
          </button>
        </div>
      </div>

      {/* Mobile Sub-Nav Row */}
      <div className="flex md:hidden items-center gap-2 overflow-x-auto pt-2 pb-1 text-[11px] font-semibold uppercase scrollbar-none border-t border-[#1a1a1a] mt-2">
        <button
          onClick={() => setActiveTab('radio')}
          className={`px-2.5 py-1 rounded shrink-0 ${activeTab === 'radio' ? 'text-[#00FF88] bg-[#111]' : 'text-neutral-400'}`}
        >
          Radio
        </button>
        <button
          onClick={() => setActiveTab('vector')}
          className={`px-2.5 py-1 rounded shrink-0 ${activeTab === 'vector' ? 'text-[#F27D26] bg-[#111]' : 'text-neutral-400'}`}
        >
          Vector
        </button>
        <button
          onClick={() => setActiveTab('music')}
          className={`px-2.5 py-1 rounded shrink-0 ${activeTab === 'music' ? 'text-[#00E5FF] bg-[#111]' : 'text-neutral-400'}`}
        >
          Beats
        </button>
        <button
          onClick={() => setActiveTab('comics')}
          className={`px-2.5 py-1 rounded shrink-0 ${activeTab === 'comics' ? 'text-[#FFD700] bg-[#111]' : 'text-neutral-400'}`}
        >
          Comics
        </button>
        <button
          onClick={() => setActiveTab('ar')}
          className={`px-2.5 py-1 rounded shrink-0 ${activeTab === 'ar' ? 'text-[#00E5FF] bg-[#111]' : 'text-neutral-400'}`}
        >
          AR Beach
        </button>
        <button
          onClick={() => setActiveTab('compiler')}
          className={`px-2.5 py-1 rounded shrink-0 ${activeTab === 'compiler' ? 'text-[#FF007F] bg-[#111]' : 'text-neutral-400'}`}
        >
          Reels
        </button>
        <button
          onClick={() => setActiveTab('weather')}
          className={`px-2.5 py-1 rounded shrink-0 ${activeTab === 'weather' ? 'text-amber-400 bg-[#111]' : 'text-neutral-400'}`}
        >
          Watch
        </button>
        <button
          onClick={() => setActiveTab('soundscapes')}
          className={`px-2.5 py-1 rounded shrink-0 ${activeTab === 'soundscapes' ? 'text-[#00E5FF] bg-[#111]' : 'text-neutral-400'}`}
        >
          Soundscapes
        </button>
      </div>
    </header>
  );
};
