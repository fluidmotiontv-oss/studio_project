import React, { useState, useEffect } from 'react';
import { ColoringBook, ColoringPageData } from './types';
import { generatePageSVG, generateCoverSVG } from './utils/lineArtTemplates';
import { ColoringStudio } from './components/ColoringStudio';
import { Horizon3DViewer } from './components/Horizon3DViewer';
import { LotusNexus } from './components/LotusNexus';
import { SuperPuffChat } from './components/SuperPuffChat';
import { ARStreamTriage } from './components/ARStreamTriage';
import { DragonBuddyOverlay } from './components/DragonBuddyOverlay';
import { LedgerBadge } from './components/LedgerBadge';
import { GiftShareModal } from './components/GiftShareModal';
import { GrandparentsHub } from './components/GrandparentsHub';
import { ParentalGuidanceHub } from './components/ParentalGuidanceHub';
import { SovereignISPNodeHub } from './components/SovereignISPNodeHub';
import { PrintPreviewOverlay } from './components/PrintPreviewOverlay';
import { MumsChannelAndVoiceHub } from './components/MumsChannelAndVoiceHub';
import { BigMummasTalkbackStudio } from './components/BigMummasTalkbackStudio';
import { Sovereign18MinuteFlowModal } from './components/Sovereign18MinuteFlowModal';
import { build13Pages } from './utils/monthCalendarData';
import { audioEngine } from './utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  BookOpen,
  Box,
  Flower2,
  MessageSquare,
  Glasses,
  Volume2,
  VolumeX,
  Sparkles,
  Wand2,
  Download,
  Share2,
  Radio,
  Flame,
  ShieldCheck,
  RotateCw,
  Gift,
  Mail,
  Shield,
  Server,
  Zap,
  Eye,
  Heart,
  Tv,
  Clock,
  Calendar,
} from 'lucide-react';

export default function App() {
  const [childName, setChildName] = useState('Leo');
  const [theme, setTheme] = useState('Space Dinosaurs');
  const [activeTab, setActiveTab] = useState<'studio' | '3d' | 'nexus' | 'chat' | 'ar' | 'grandparents' | 'parents' | 'isp_licenses' | 'mums_channel' | 'big_mumma'>('studio');
  const [activePageIndex, setActivePageIndex] = useState<number>(1); // 0 = Cover, 1..13 = pages
  const [isMuted, setIsMuted] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [isPrintPreviewOpen, setIsPrintPreviewOpen] = useState(false);
  const [isFlowModalOpen, setIsFlowModalOpen] = useState(false);
  const [receivedGiftFrom, setReceivedGiftFrom] = useState<string | null>(null);

  // Check URL params on mount for incoming gifts
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const childParam = params.get('child');
      const themeParam = params.get('theme');
      const giverParam = params.get('giver');

      if (childParam || themeParam || giverParam) {
        if (childParam) setChildName(childParam);
        if (themeParam) setTheme(themeParam);
        if (giverParam) setReceivedGiftFrom(giverParam);

        confetti({ particleCount: 80, spread: 70, origin: { y: 0.4 } });
      }
    } catch (_) {}
  }, []);

  // Initialize initial 13-page Sovereign Lunar Calendar book
  const [book, setBook] = useState<ColoringBook>(() => {
    const initialPages: ColoringPageData[] = build13Pages('Leo', 'Space Dinosaurs');

    return {
      id: `book-${Date.now()}`,
      childName: 'Leo',
      theme: 'Space Dinosaurs',
      imageSize: '1K',
      createdAt: new Date().toISOString(),
      cover: {
        title: "Super Puff tells the TIME: It's Dragon 9",
        subtitle: "Starring Leo across 13 Sovereign Months",
        tagline: "13-Month Lunar Calendar & 18-Min Flow Edition",
        childName: 'Leo',
        theme: 'Space Dinosaurs',
        ledgerHash: '0x18a4bc703e91d84f280129bcfe3452109ab76ef32091',
        createdTimestamp: new Date().toLocaleDateString(),
      },
      pages: initialPages,
    };
  });

  // Re-generate book on childName or theme submit
  const handleRegenerateBook = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    audioEngine.playPlasmaBlast();

    confetti({
      particleCount: 70,
      spread: 60,
      origin: { y: 0.5 },
    });

    const newPages: ColoringPageData[] = build13Pages(childName, theme);

    setBook({
      id: `book-${Date.now()}`,
      childName,
      theme,
      imageSize: book.imageSize,
      createdAt: new Date().toISOString(),
      cover: {
        title: "Super Puff tells the TIME: It's Dragon 9",
        subtitle: `Starring ${childName} across 13 Sovereign Months`,
        tagline: `13-Month Lunar Calendar & 18-Min Flow Edition`,
        childName,
        theme,
        ledgerHash: `0x${Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
        createdTimestamp: new Date().toLocaleDateString(),
      },
      pages: newPages,
    });
  };

  // Update custom month names across all 13 pages
  const handleUpdateMonthNames = (monthNamesMap: { [key: number]: string }) => {
    setBook((prev) => ({
      ...prev,
      pages: prev.pages.map((p, idx) => ({
        ...p,
        monthName: monthNamesMap[idx + 1] || p.monthName,
      })),
    }));
  };

  // Update colored data URL from canvas
  const handleUpdatePageColoredImage = (pageIdx: number, dataUrl: string) => {
    setBook((prev) => {
      const updatedPages = [...prev.pages];
      if (updatedPages[pageIdx]) {
        updatedPages[pageIdx] = {
          ...updatedPages[pageIdx],
          coloredDataUrl: dataUrl,
        };
      }
      return { ...prev, pages: updatedPages };
    });
  };

  // Generate AI Image with Gemini 3 Pro (1K, 2K, 4K)
  const handleGenerateAIImage = async (pageNumber: number, size: '1K' | '2K' | '4K') => {
    setIsGeneratingAI(true);
    try {
      const isColoringPage = pageNumber > 0;
      const targetPrompt = isColoringPage
        ? `Clean crisp black and white coloring book page for children, pure thick black outlines, zero shading, zero grayscale, pure white background, easy to color inside the lines. Subject: Super Puff Dragon 9 telling the time, cosmic clock gears, fun stars, friendly dragon, theme of "${theme}", child-friendly cartoon art style, bold lines.`
        : `Vibrant colorful children's book cover illustration, Title text banner "Super Puff tells the TIME: It's Dragon 9" featuring child "${childName}", theme of ${theme}, sovereign glowing dragon, cosmic clockwork, magical neon nebula.`;

      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: targetPrompt,
          imageSize: size,
          aspectRatio: '3:4',
          isColoringPage,
          childName,
          pageNumber,
          theme,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate AI image');
      }

      if (pageNumber === 0) {
        // Update cover
        setBook((prev) => ({
          ...prev,
          cover: { ...prev.cover, coverImageUrl: data.imageUrl },
        }));
      } else {
        // Update specific page
        setBook((prev) => {
          const updatedPages = [...prev.pages];
          if (updatedPages[pageNumber - 1]) {
            updatedPages[pageNumber - 1] = {
              ...updatedPages[pageNumber - 1],
              imageUrl: data.imageUrl,
            };
          }
          return { ...prev, pages: updatedPages };
        });
      }

      confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
      audioEngine.playBubblePop();
    } catch (err: any) {
      console.error('AI Image generation error:', err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleUpdateDedication = (giver: string, msg: string) => {
    setBook((prev) => ({
      ...prev,
      giverName: giver,
      dedicationMessage: msg,
      cover: {
        ...prev.cover,
        giverName: giver,
        dedicationMessage: msg,
      },
    }));
  };

  const handleApplyLicense = (
    tier: 'single_creator' | 'group_share' | 'play_to_earn_gift',
    key: string
  ) => {
    setBook((prev) => ({
      ...prev,
      licenseTier: tier,
      licenseKey: key,
    }));
  };

  const handleReorderPages = (newPages: ColoringPageData[]) => {
    setBook((prev) => ({
      ...prev,
      pages: newPages,
    }));
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    audioEngine.setMute(next);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-slate-950">
      {/* Received Gift Welcoming Notification Banner */}
      {receivedGiftFrom && (
        <div className="bg-gradient-to-r from-amber-500 via-rose-500 to-cyan-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-between shadow-lg">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-base">🎁</span>
              <span>
                Kia ora! You received a Sovereign Gift from <span className="underline">{receivedGiftFrom}</span>! Color, explore in 3D, and keep the creative cycle going!
              </span>
            </div>
            <button
              onClick={() => setReceivedGiftFrom(null)}
              className="text-slate-950 hover:opacity-75 font-mono ml-4"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Top Sovereign Navigation Header */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-xl border-b border-cyan-500/20">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Logo & Core Title */}
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-500 to-cyan-500 flex items-center justify-center text-xl shadow-lg shadow-cyan-500/20">
              🐲
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-base sm:text-lg font-black tracking-tight text-white font-['Fredoka']">
                  Super Puff tells the TIME: <span className="text-amber-400">It's Dragon 9</span>
                </h1>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded border border-cyan-800 hidden sm:inline">
                  v9.0 SOVEREIGN
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">
                Children's Coloring Book Generator • Free Speech & Simple Science • 3D Horizon Engine
              </p>
            </div>
          </div>

          {/* Quick Creator Inputs: Theme & Child Name */}
          <form
            onSubmit={handleRegenerateBook}
            className="flex items-center space-x-2 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800"
          >
            <div className="flex items-center space-x-1.5 px-2">
              <span className="text-xs text-slate-400 font-mono">Child:</span>
              <input
                type="text"
                value={childName}
                onChange={(e) => setChildName(e.target.value)}
                placeholder="Child's name"
                className="w-20 sm:w-24 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center space-x-1.5 px-2 border-l border-slate-800">
              <span className="text-xs text-slate-400 font-mono">Theme:</span>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="e.g. Space Dinosaurs"
                className="w-28 sm:w-36 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-cyan-300 font-bold focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 font-black text-xs rounded-xl shadow-md transition-all flex items-center space-x-1"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Update Book</span>
            </button>
          </form>

          {/* Top Actions: Gift & Share Hub + Print Preview + 18-Min Flow & Audio Mute */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsFlowModalOpen(true)}
              className="px-3 py-2 bg-gradient-to-r from-amber-400 via-yellow-500 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 font-black text-xs rounded-xl shadow-md shadow-amber-500/20 flex items-center space-x-1.5 transition-all transform active:scale-95"
              title="18-Minute Flow Timer & 13-Month Customizer"
            >
              <Clock className="w-4 h-4 text-slate-950" />
              <span className="hidden sm:inline">18-Min Flow & 13 Months</span>
            </button>

            <button
              onClick={() => setIsPrintPreviewOpen(true)}
              className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition-all shadow-md active:scale-95"
              title="A4 / US Letter Print Preview"
            >
              <Eye className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline">Print Preview</span>
            </button>

            <button
              onClick={() => setIsGiftModalOpen(true)}
              className="px-3 py-2 bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 hover:from-amber-500 hover:to-pink-600 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-rose-500/25 flex items-center space-x-1.5 transition-all transform active:scale-95"
              title="Gift & Share Hub: Custom PDF & 3D WebGL"
            >
              <Gift className="w-4 h-4" />
              <span className="hidden sm:inline">Gift & Share</span>
            </button>

            <button
              onClick={toggleMute}
              className={`p-2 rounded-xl border text-xs flex items-center transition-all ${
                isMuted
                  ? 'bg-slate-900 text-slate-500 border-slate-800'
                  : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm shadow-cyan-500/20'
              }`}
              title={isMuted ? 'Unmute Solfeggio soundscapes' : 'Mute soundscapes'}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Ecosystem Module Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 overflow-x-auto flex items-center space-x-2 pb-2.5 pt-1 no-scrollbar">
          <button
            onClick={() => setActiveTab('studio')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'studio'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>5-Page Coloring Studio</span>
          </button>

          <button
            onClick={() => setActiveTab('3d')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === '3d'
                ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 shadow-lg shadow-amber-500/20'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>Horizon 3D Room & Sacred Mandala</span>
          </button>

          <button
            onClick={() => setActiveTab('nexus')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'nexus'
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-slate-950 shadow-lg shadow-pink-500/20'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Flower2 className="w-4 h-4" />
            <span>Lotus Nexus & 528Hz Healer</span>
          </button>

          <button
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Super Puff Chat & Logic Arena</span>
          </button>

          <button
            onClick={() => setActiveTab('ar')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'ar'
                ? 'bg-gradient-to-r from-cyan-400 to-teal-400 text-slate-950 shadow-lg shadow-cyan-400/20'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Glasses className="w-4 h-4" />
            <span>Smart Glasses AR & 9-Channel Triage</span>
          </button>

          <button
            onClick={() => setActiveTab('grandparents')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'grandparents'
                ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-slate-950 shadow-lg shadow-rose-500/20'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Write to Grandparents & VIP Packs</span>
          </button>

          <button
            onClick={() => setActiveTab('parents')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'parents'
                ? 'bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 text-slate-950 shadow-lg shadow-indigo-500/20'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Parental Guidance & Digital ID</span>
          </button>

          <button
            onClick={() => setActiveTab('isp_licenses')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'isp_licenses'
                ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 shadow-lg shadow-amber-400/25'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Zap className="w-4 h-4 text-yellow-400" />
            <span>$9 Licenses & 1-Click ISP Node</span>
          </button>

          <button
            onClick={() => setActiveTab('mums_channel')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'mums_channel'
                ? 'bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 text-white shadow-lg shadow-pink-500/25'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Heart className="w-4 h-4 text-pink-300" />
            <span>Mums' Channel & Voice Hub</span>
          </button>

          <button
            onClick={() => setActiveTab('big_mumma')}
            className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
              activeTab === 'big_mumma'
                ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 text-slate-950 shadow-lg shadow-rose-500/25'
                : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Radio className="w-4 h-4 text-amber-300 animate-pulse" />
            <span>"Big Mumma's Time" Talkback (Watch & Earn)</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Sovereign Ledger Verification Top Badge */}
        <LedgerBadge book={book} activePageIndex={activePageIndex} />

        {/* Tab 1: Coloring Studio (Digital Canvas + 5-Page Thick-Line Art + PDF Export) */}
        {activeTab === 'studio' && (
          <ColoringStudio
            book={book}
            activePageIndex={activePageIndex}
            onSelectPage={(idx) => setActivePageIndex(idx)}
            onUpdatePageColoredImage={handleUpdatePageColoredImage}
            onGenerateAIImage={handleGenerateAIImage}
            isGeneratingAI={isGeneratingAI}
            onOpenGiftShare={() => setIsGiftModalOpen(true)}
            onOpenPrintPreview={() => setIsPrintPreviewOpen(true)}
            onReorderPages={handleReorderPages}
          />
        )}

        {/* Tab 2: Horizon Engine 3D Spatial Experience (Three.js WebGL) */}
        {activeTab === '3d' && (
          <div className="space-y-4">
            <Horizon3DViewer
              book={book}
              activePageIndex={activePageIndex}
              onSelectPage={(idx) => setActivePageIndex(idx)}
              onOpenGiftShare={() => setIsGiftModalOpen(true)}
            />
            <div className="p-4 bg-slate-900/80 rounded-2xl border border-cyan-500/20 text-xs text-slate-300 flex items-center justify-between">
              <span className="font-mono text-cyan-400">
                ★ 3D "Keys to the Book" Pedestal: Flipping pages mapped to "{book.childName}'s {book.theme}"
              </span>
              <span className="text-[11px] text-slate-400 font-sans">
                Sacred Molecular Geometry pulsed at 528Hz & Dragon 9 Synchronise Time
              </span>
            </div>
          </div>
        )}

        {/* Tab 3: Lotus Nexus & Frequency Healer */}
        {activeTab === 'nexus' && <LotusNexus />}

        {/* Tab 4: Gemini Multi-Turn Chatbot & Ruthless Logic Arena */}
        {activeTab === 'chat' && <SuperPuffChat childName={childName} theme={theme} />}

        {/* Tab 5: Smart Glasses AR Commentary & 9-Channel Triage */}
        {activeTab === 'ar' && <ARStreamTriage />}

        {/* Tab 6: Write to Grandparents & Free VIP Story Packs */}
        {activeTab === 'grandparents' && <GrandparentsHub book={book} />}

        {/* Tab 7: Parental Guidance & Sovereign Digital ID */}
        {activeTab === 'parents' && <ParentalGuidanceHub book={book} />}

        {/* Tab 8: $9 Licenses, $3 Group Share, Play-to-Earn & 1-Click ServerNode */}
        {activeTab === 'isp_licenses' && (
          <SovereignISPNodeHub book={book} onApplyLicense={handleApplyLicense} />
        )}

        {/* Tab 9: Mums' Channel, Baby Translator & Voice Commands */}
        {activeTab === 'mums_channel' && (
          <MumsChannelAndVoiceHub
            book={book}
            onUpdateChildName={(name) => {
              setChildName(name);
              setBook((prev) => ({
                ...prev,
                childName: name,
                cover: { ...prev.cover, childName: name },
              }));
            }}
            onUpdateTheme={(newTheme) => {
              setTheme(newTheme);
              setBook((prev) => ({
                ...prev,
                theme: newTheme,
                cover: { ...prev.cover, theme: newTheme },
              }));
            }}
            onSelectPage={setActivePageIndex}
            onOpenPrintPreview={() => setIsPrintPreviewOpen(true)}
          />
        )}

        {/* Tab 10: "Big Mumma's Time" Talkback Radio & Hollywood Panel (Watch & Earn) */}
        {activeTab === 'big_mumma' && (
          <BigMummasTalkbackStudio
            book={book}
            onApplyNewTheme={(t) => {
              setTheme(t);
              setBook((prev) => ({
                ...prev,
                theme: t,
                cover: { ...prev.cover, theme: t },
              }));
            }}
          />
        )}
      </main>

      {/* Print Preview Overlay (Standard A4 & US Letter Paper Simulator) */}
      <PrintPreviewOverlay
        book={book}
        isOpen={isPrintPreviewOpen}
        onClose={() => setIsPrintPreviewOpen(false)}
      />

      {/* Gift & Share Hub Modal (Custom Printable PDF & Named 3D WebGL Capsule) */}
      <GiftShareModal
        book={book}
        isOpen={isGiftModalOpen}
        onClose={() => setIsGiftModalOpen(false)}
        onUpdateDedication={handleUpdateDedication}
      />

      {/* 18-Minute Flow Session & 13 Months Customizer Modal */}
      <Sovereign18MinuteFlowModal
        isOpen={isFlowModalOpen}
        onClose={() => setIsFlowModalOpen(false)}
        book={book}
        onUpdateMonthNames={handleUpdateMonthNames}
        onRewardSparks={(sparks) => {
          confetti({ particleCount: 100, spread: 80, origin: { y: 0.5 } });
        }}
      />

      {/* Desktop Dragon Buddy Screen-Crawling Overlay with Dynamic Cursor Tracking */}
      <DragonBuddyOverlay childName={childName} />

      {/* Sovereign Footer */}
      <footer className="mt-auto border-t border-slate-900 bg-slate-950/80 py-4 px-6 text-center text-xs text-slate-500 font-mono">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Dragon 9 Sovereign Ecosystem • antiX Linux Mesh Nodes • Verifiable Creative Ledger
          </span>
          <span className="text-cyan-400">
            "Free Speech & Sovereign Imagination for Every Young Creator"
          </span>
        </div>
      </footer>
    </div>
  );
}
