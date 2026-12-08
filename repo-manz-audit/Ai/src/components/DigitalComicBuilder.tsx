import React, { useState } from 'react';
import { ComicPanelData } from '../types';
import { BookOpen, Sparkles, Gem, Send, Plus, Trash2, Volume2, Award, RefreshCw } from 'lucide-react';

interface DigitalComicBuilderProps {
  onPassTreasureTest: (title: string, type: string, desc: string) => void;
  onStageForApexPremiere: (title: string) => void;
}

const JEWEL_SLOTS = [
  { name: 'Emerald Barrel', color: '#00FF88', desc: 'Mastered the deep tube' },
  { name: 'Solar Apex', color: '#FFD700', desc: 'Staged at D9 Midday Apex' },
  { name: 'Cyan Tide', color: '#00E5FF', desc: 'Port Waikato flow state' },
  { name: 'Ruby Carve', color: '#FF007F', desc: 'Heavy line across black sand' },
];

export const DigitalComicBuilder: React.FC<DigitalComicBuilderProps> = ({
  onPassTreasureTest,
  onStageForApexPremiere,
}) => {
  const [comicTitle, setComicTitle] = useState<string>('THE LEGEND OF PEE DUB BARREL');
  const [panels, setPanels] = useState<ComicPanelData[]>([
    {
      id: '1',
      speaker: 'KĀHU',
      speechText: 'The D9 Apex Wedge is opening! Time to drop in!',
      caption: 'PORT WAIKATO BAR — 11:51 AM',
      artworkType: 'neon-sunset',
      jewelSlot: 'Emerald Barrel',
      soundEffect: 'BARREL!',
    },
    {
      id: '2',
      speaker: 'STUDIO AI',
      speechText: 'Hold your rail clean! That wave is pure fluid motion!',
      caption: 'INSIDE THE NEON TUBE',
      artworkType: 'cyber-barrel',
      jewelSlot: 'Solar Apex',
      soundEffect: 'STOKED!',
    },
    {
      id: '3',
      speaker: 'TĀNE',
      speechText: 'We passed the Treasure Test, legends! Pure magic!',
      caption: 'PEE DUB LIGHTHOUSE REEL',
      artworkType: 'pee-dub-lighthouse',
      jewelSlot: 'Cyan Tide',
      soundEffect: 'SHAKA!',
    },
  ]);

  const [stagedForApex, setStagedForApex] = useState<boolean>(false);
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);

  const handleUpdatePanel = (index: number, updated: Partial<ComicPanelData>) => {
    setPanels((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], ...updated };
      return copy;
    });
  };

  const handleAddPanel = () => {
    if (panels.length >= 4) return;
    setPanels((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        speaker: 'SURFER',
        speechText: 'Charging another heavy set!',
        caption: `PANEL ${prev.length + 1}`,
        artworkType: 'surf-warrior',
        jewelSlot: JEWEL_SLOTS[prev.length % JEWEL_SLOTS.length].name,
        soundEffect: 'KA-POW!',
      },
    ]);
  };

  const handleRemovePanel = (index: number) => {
    if (panels.length <= 1) return;
    setPanels((prev) => prev.filter((_, i) => i !== index));
  };

  const handleStageApex = () => {
    setStagedForApex(true);
    onStageForApexPremiere(comicTitle);
  };

  return (
    <div className="space-y-8">
      {/* Studio Header */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
            DIGITAL COMIC BUILDER
          </h2>
          <p className="text-xs font-mono text-[#FFD700] mt-1">
            Jewel Slots Enabled · Apex Premiere Staging · Sovereign Port Waikato Stories
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleStageApex}
            className={`px-4 py-2.5 rounded-lg text-xs font-mono font-extrabold flex items-center gap-1.5 transition-all ${
              stagedForApex
                ? 'bg-[#FFD700] text-black shadow-[0_0_20px_rgba(255,215,0,0.5)]'
                : 'bg-[#161616] hover:bg-[#222] border border-[#FFD700] text-[#FFD700]'
            }`}
          >
            <Gem className="w-4 h-4 text-[#FFD700]" />
            <span>{stagedForApex ? 'STAGED FOR APEX PREMIERE ✨' : 'STAGE FOR APEX PREMIERE'}</span>
          </button>

          <button
            onClick={() =>
              onPassTreasureTest(
                comicTitle,
                'Digital Comic Strip',
                `Created a ${panels.length}-panel digital comic strip with embedded jewel slots!`
              )
            }
            className="bg-[#F27D26] hover:bg-[#e06d19] text-black px-4 py-2.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shadow-[0_0_15px_rgba(242,125,38,0.3)]"
          >
            <Sparkles className="w-4 h-4" />
            <span>PASS TREASURE TEST 🤙</span>
          </button>
        </div>
      </div>

      {/* Comic Title Input */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-4 flex items-center gap-3">
        <span className="text-xs font-mono text-neutral-400 uppercase font-semibold">Comic Title:</span>
        <input
          type="text"
          value={comicTitle}
          onChange={(e) => setComicTitle(e.target.value)}
          className="flex-1 bg-[#050505] border border-[#333] focus:border-[#FFD700] text-white px-3.5 py-2 rounded-lg text-sm font-mono font-extrabold uppercase focus:outline-none"
        />
        {panels.length < 4 && (
          <button
            onClick={handleAddPanel}
            className="bg-[#00FF88] hover:bg-[#00cc6e] text-black font-extrabold px-3.5 py-2 rounded-lg text-xs font-mono flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>ADD PANEL ({panels.length}/4)</span>
          </button>
        )}
      </div>

      {/* Comic Strip Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6">
        {panels.map((panel, idx) => (
          <div
            key={panel.id}
            className="bg-[#050505] border-2 border-[#262626] hover:border-[#FFD700]/60 rounded-2xl p-4 flex flex-col justify-between relative shadow-xl space-y-4"
          >
            {/* Jewel Slot Badge */}
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-neutral-400 font-bold uppercase">
                {panel.caption}
              </span>
              <div className="flex items-center gap-1 bg-[#161616] border border-[#333] px-2 py-0.5 rounded-full">
                <Gem className="w-3 h-3 text-[#FFD700]" />
                <span className="text-[10px] font-mono text-[#FFD700] font-bold">
                  {panel.jewelSlot}
                </span>
              </div>
            </div>

            {/* Comic Panel Canvas Artwork Simulation */}
            <div className="w-full aspect-[4/3] bg-[#111] rounded-xl border border-[#333] relative overflow-hidden flex flex-col justify-between p-3">
              {/* Decorative Vector Artwork Backdrop */}
              <div className="absolute inset-0 opacity-40 bg-gradient-to-tr from-[#F27D26]/30 via-[#00FF88]/20 to-[#00E5FF]/30 pointer-events-none" />

              {/* Sound Effect Visual Sticker */}
              <div className="self-end z-10">
                <span className="bg-[#FF007F] text-white font-black text-xs font-heading px-2 py-1 rounded tracking-widest shadow-[0_0_10px_#FF007F] transform rotate-3 inline-block">
                  {panel.soundEffect}
                </span>
              </div>

              {/* Speech Bubble */}
              <div className="z-10 bg-white text-black p-3 rounded-2xl rounded-bl-none shadow-xl border-2 border-black max-w-[90%] self-start">
                <div className="text-[10px] font-mono font-black text-[#F27D26] uppercase">
                  {panel.speaker}:
                </div>
                <p className="text-xs font-bold leading-tight font-sans text-neutral-900 mt-0.5">
                  "{panel.speechText}"
                </p>
              </div>

              {/* Panel Speaker Indicator */}
              <div className="self-end text-[9px] font-mono text-neutral-400 z-10 bg-black/60 px-2 py-0.5 rounded">
                ART: PORT WAIKATO NODE
              </div>
            </div>

            {/* Panel Editor Controls */}
            <div className="space-y-2 pt-2 border-t border-[#1a1a1a]">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-mono text-neutral-400 block mb-0.5 font-semibold">
                    Speaker:
                  </label>
                  <input
                    type="text"
                    value={panel.speaker}
                    onChange={(e) => handleUpdatePanel(idx, { speaker: e.target.value })}
                    className="w-full bg-[#161616] border border-[#333] text-white px-2.5 py-1.5 rounded text-xs font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono text-neutral-400 block mb-0.5 font-semibold">
                    Sound FX:
                  </label>
                  <input
                    type="text"
                    value={panel.soundEffect}
                    onChange={(e) => handleUpdatePanel(idx, { soundEffect: e.target.value })}
                    className="w-full bg-[#161616] border border-[#333] text-white px-2.5 py-1.5 rounded text-xs font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-neutral-400 block mb-0.5 font-semibold">
                  Dialogue Speech:
                </label>
                <input
                  type="text"
                  value={panel.speechText}
                  onChange={(e) => handleUpdatePanel(idx, { speechText: e.target.value })}
                  className="w-full bg-[#161616] border border-[#333] text-white px-2.5 py-1.5 rounded text-xs font-mono focus:outline-none"
                />
              </div>

              {panels.length > 1 && (
                <button
                  onClick={() => handleRemovePanel(idx)}
                  className="text-neutral-500 hover:text-red-400 text-[11px] font-mono flex items-center gap-1 pt-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove Panel</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
