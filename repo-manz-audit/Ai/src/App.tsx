import React, { useState, useEffect, useRef } from 'react';
import { ActiveTab, GuestUser, SoundscapeMix, SoundscapePresetId } from './types';
import { getDragon9State, Dragon9State } from './utils/dragon9';
import { CoastalSoundscapeEngine, SOUNDSCAPE_PRESETS } from './utils/audioSynth';
import { TopBar } from './components/TopBar';
import { GuestWelcomeModal } from './components/GuestWelcomeModal';
import { D9RadioReelsVault } from './components/D9RadioReelsVault';
import { VectorArtStudio } from './components/VectorArtStudio';
import { SovereignMusicStudio } from './components/SovereignMusicStudio';
import { DigitalComicBuilder } from './components/DigitalComicBuilder';
import { ARBeachOverlay } from './components/ARBeachOverlay';
import { WeatherWatchNodeFeed } from './components/WeatherWatchNodeFeed';
import { MicroMovieCompiler } from './components/MicroMovieCompiler';
import { NodeSoundscapes } from './components/NodeSoundscapes';
import { DailyMissionsProfile } from './components/DailyMissionsProfile';
import { MentorChatDrawer } from './components/MentorChatDrawer';
import { Dragon9DialModal } from './components/Dragon9DialModal';
import { ApexPremiereModal } from './components/ApexPremiereModal';
import { TreasureEvaluationModal } from './components/TreasureEvaluationModal';
import { Flame, Sparkles } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('radio');
  const [d9State, setD9State] = useState<Dragon9State>(getDragon9State());

  // Port Waikato Low-Fi Soundscapes State
  const soundscapeEngineRef = useRef<CoastalSoundscapeEngine | null>(null);
  const [isSoundscapePlaying, setIsSoundscapePlaying] = useState<boolean>(false);
  const [activeSoundscapeId, setActiveSoundscapeId] = useState<SoundscapePresetId>('sunset-bar-swell');
  const [soundscapeVolume, setSoundscapeVolume] = useState<number>(0.65);
  const [soundscapeMix, setSoundscapeMix] = useState<SoundscapeMix>({
    surf: 0.75,
    pad: 0.6,
    vinyl: 0.35,
  });

  // Guest User State
  const [guestUser, setGuestUser] = useState<GuestUser>({
    name: 'Kāhu the Wave Carver',
    avatar: '🏄‍♂️',
    title: 'Port Waikato Sovereign',
    welcomedAt: new Date().toLocaleDateString(),
    surfboardColor: '#F27D26',
    passedTreasureTestCount: 3,
    creationsCount: 7,
  });

  // Guest Treasure Counter
  const [guestsTreasured, setGuestsTreasured] = useState<number>(() => {
    const saved = localStorage.getItem('d9_guests_treasured');
    return saved ? parseInt(saved, 10) : 1404;
  });

  // Modals state
  const [isWelcomeModalOpen, setIsWelcomeModalOpen] = useState<boolean>(false);
  const [isDialModalOpen, setIsDialModalOpen] = useState<boolean>(false);
  const [isMentorDrawerOpen, setIsMentorDrawerOpen] = useState<boolean>(false);
  const [isApexModalOpen, setIsApexModalOpen] = useState<boolean>(false);
  const [isTreasureModalOpen, setIsTreasureModalOpen] = useState<boolean>(false);

  // Treasure evaluation context
  const [treasureContext, setTreasureContext] = useState({
    title: 'PEE DUB NEON WAVE',
    type: 'Vector Art',
    desc: 'Coastal neon vector composition for Port Waikato node',
  });

  const [stagedComicTitle, setStagedComicTitle] = useState<string>('PEE DUB BARREL CHRONICLES');

  // Live D9 Temporal Clock Tick (Updates every second)
  useEffect(() => {
    const timer = setInterval(() => {
      const newState = getDragon9State();
      setD9State(newState);

      // Auto trigger Apex Premiere Modal when Apex Wedge begins
      if (newState.isApexWedge && !d9State.isApexWedge) {
        setIsApexModalOpen(true);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [d9State.isApexWedge]);

  // Persist guests treasured count
  useEffect(() => {
    localStorage.setItem('d9_guests_treasured', guestsTreasured.toString());
  }, [guestsTreasured]);

  const handleOpenTreasureTest = (title: string, type: string, desc: string) => {
    setTreasureContext({ title, type, desc });
    setIsTreasureModalOpen(true);
  };

  const handleTreasureApproved = () => {
    setGuestsTreasured((prev) => prev + 1);
    setGuestUser((prev) => ({
      ...prev,
      passedTreasureTestCount: prev.passedTreasureTestCount + 1,
      creationsCount: prev.creationsCount + 1,
    }));
  };

  // Initialize and clean up CoastalSoundscapeEngine
  useEffect(() => {
    soundscapeEngineRef.current = new CoastalSoundscapeEngine();
    return () => {
      soundscapeEngineRef.current?.stop();
    };
  }, []);

  const handleToggleSoundscape = () => {
    const engine = soundscapeEngineRef.current;
    if (!engine) return;
    if (isSoundscapePlaying) {
      engine.stop();
      setIsSoundscapePlaying(false);
    } else {
      engine.start(activeSoundscapeId, soundscapeVolume, soundscapeMix);
      setIsSoundscapePlaying(true);
    }
  };

  const handleSelectSoundscape = (presetId: SoundscapePresetId) => {
    setActiveSoundscapeId(presetId);
    const engine = soundscapeEngineRef.current;
    if (engine) {
      engine.start(presetId, soundscapeVolume, soundscapeMix);
      setIsSoundscapePlaying(true);
    }
  };

  const handleSoundscapeVolumeChange = (val: number) => {
    setSoundscapeVolume(val);
    soundscapeEngineRef.current?.setVolume(val);
  };

  const handleSoundscapeMixChange = (nextMix: SoundscapeMix) => {
    setSoundscapeMix(nextMix);
    soundscapeEngineRef.current?.setMix(nextMix);
  };

  const activeSoundscapeName =
    SOUNDSCAPE_PRESETS.find((p) => p.id === activeSoundscapeId)?.name || 'Port Waikato Bar Swell';

  return (
    <div className="min-h-screen bg-[#050505] text-[#e5e5e5] font-mono selection:bg-[#F27D26] selection:text-black relative">
      {/* Top Bar Header */}
      <TopBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        d9State={d9State}
        guestUser={guestUser}
        guestsTreasured={guestsTreasured}
        isSoundscapePlaying={isSoundscapePlaying}
        activeSoundscapeName={activeSoundscapeName}
        onToggleSoundscape={handleToggleSoundscape}
        onOpenTreasureModal={() => setIsWelcomeModalOpen(true)}
        onOpenDialModal={() => setIsDialModalOpen(true)}
        onOpenMentorDrawer={() => setIsMentorDrawerOpen(true)}
      />

      {/* Main Content View Container */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-8 space-y-8">
        {/* Banner Kicker: Port Waikato Node Sovereign Status */}
        <div className="bg-[#111] border border-[#262626] rounded-xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00FF88] animate-ping" />
            <span className="text-neutral-300">
              NODE STATUS: <strong className="text-white">PORT WAIKATO (PEE DUB) ONLINE</strong>
            </span>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-neutral-400">
            <span>SOLAR DAY: 1,440 MIN (26 HR × 54 MIN)</span>
            <span className="text-[#00E5FF]">"THE FLUID MOTION OF THE FUTURE"</span>
          </div>
        </div>

        {/* Tab Modules */}
        {activeTab === 'radio' && (
          <D9RadioReelsVault onPassTreasureTest={handleOpenTreasureTest} />
        )}

        {activeTab === 'vector' && (
          <VectorArtStudio
            onSendToComic={(title) => {
              setStagedComicTitle(title);
              setActiveTab('comics');
            }}
            onPassTreasureTest={handleOpenTreasureTest}
          />
        )}

        {activeTab === 'music' && (
          <SovereignMusicStudio onPassTreasureTest={handleOpenTreasureTest} />
        )}

        {activeTab === 'comics' && (
          <DigitalComicBuilder
            onPassTreasureTest={handleOpenTreasureTest}
            onStageForApexPremiere={(title) => {
              setStagedComicTitle(title);
              setIsApexModalOpen(true);
            }}
          />
        )}

        {activeTab === 'ar' && (
          <ARBeachOverlay onPassTreasureTest={handleOpenTreasureTest} />
        )}

        {activeTab === 'compiler' && (
          <MicroMovieCompiler onPassTreasureTest={handleOpenTreasureTest} />
        )}

        {activeTab === 'weather' && (
          <WeatherWatchNodeFeed
            onPassTreasureTest={handleOpenTreasureTest}
            guestName={guestUser.name}
          />
        )}

        {activeTab === 'soundscapes' && (
          <NodeSoundscapes
            isPlaying={isSoundscapePlaying}
            onTogglePlay={handleToggleSoundscape}
            activePresetId={activeSoundscapeId}
            onSelectPreset={handleSelectSoundscape}
            volume={soundscapeVolume}
            onVolumeChange={handleSoundscapeVolumeChange}
            mix={soundscapeMix}
            onMixChange={handleSoundscapeMixChange}
            getAnalyser={() => soundscapeEngineRef.current?.getAnalyser() || null}
            d9State={d9State}
            onPassTreasureTest={handleOpenTreasureTest}
          />
        )}

        {activeTab === 'profile' && (
          <DailyMissionsProfile
            guestUser={guestUser}
            onUpdateGuest={setGuestUser}
            passedTreasureTestCount={guestUser.passedTreasureTestCount}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#1a1a1a] bg-[#050505] py-8 px-4 text-center font-mono text-xs text-neutral-500 space-y-2">
        <p>STUDIO AI &amp; FLUID MOTION UNIFIED STUDIO — PORT WAIKATO NODE (PEE DUB), AOTEAROA</p>
        <p className="text-[10px] text-neutral-600">
          Guest Treasure Doctrine: "Our guests are our treasures" — he tāngata, he tāngata, he tāngata. 🤙
        </p>
      </footer>

      {/* Modals & Drawers */}
      <GuestWelcomeModal
        isOpen={isWelcomeModalOpen}
        onClose={() => setIsWelcomeModalOpen(false)}
        guestUser={guestUser}
        onUpdateGuest={setGuestUser}
      />

      <Dragon9DialModal
        isOpen={isDialModalOpen}
        onClose={() => setIsDialModalOpen(false)}
        d9State={d9State}
      />

      <ApexPremiereModal
        isOpen={isApexModalOpen}
        onClose={() => setIsApexModalOpen(false)}
        stagedTitle={stagedComicTitle}
      />

      <TreasureEvaluationModal
        isOpen={isTreasureModalOpen}
        onClose={() => setIsTreasureModalOpen(false)}
        creationTitle={treasureContext.title}
        creationType={treasureContext.type}
        creationDesc={treasureContext.desc}
        guestName={guestUser.name}
        onTreasureApproved={handleTreasureApproved}
      />

      <MentorChatDrawer
        isOpen={isMentorDrawerOpen}
        onClose={() => setIsMentorDrawerOpen(false)}
        guestName={guestUser.name}
      />
    </div>
  );
}
