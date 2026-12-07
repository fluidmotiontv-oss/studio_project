import React, { useState, useEffect, useRef } from 'react';
import { ColoringBook, TalkbackPanelist, RadioBroadcastSegment } from '../types';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  Radio,
  Tv,
  Volume2,
  VolumeX,
  Sparkles,
  PhoneCall,
  PhoneOff,
  Flame,
  Crown,
  Heart,
  Coins,
  Send,
  Play,
  Pause,
  MessageSquare,
  Award,
  Layers,
  Wand2,
} from 'lucide-react';

interface BigMummasTalkbackStudioProps {
  book: ColoringBook;
  onRewardSparks?: (sparks: number) => void;
  onApplyNewTheme?: (theme: string) => void;
}

const CELEBRITY_PANEL: TalkbackPanelist[] = [
  {
    id: 'big_mumma',
    name: 'Big Mumma Dragon',
    role: 'Lead Sovereign Matriarch & Host',
    avatarEmoji: '👑',
    badge: 'QUEEN OF THE AIRWAVES',
    accentColor: 'from-amber-400 via-rose-500 to-pink-500',
    catchphrase: "Honey, you are the sovereign queen of your household! Own your digital ID and love your babies!",
    voicePitch: 0.85,
    voiceRate: 0.95,
  },
  {
    id: 'super_puff',
    name: 'Super Puff',
    role: 'Cheeky Kiwi Comic Co-Host',
    avatarEmoji: '🐲',
    badge: 'KIWI DRAGON BUDDY',
    accentColor: 'from-emerald-400 to-teal-500',
    catchphrase: "Chur bro! Spitting plasma puffs and making thick lines easy for the young fullas! It's Dragon 9 time!",
    voicePitch: 1.35,
    voiceRate: 1.1,
  },
  {
    id: 'sir_nigel',
    name: 'Sir Nigel Featherstone',
    role: 'Hollywood Film & Art Critic',
    avatarEmoji: '🎩',
    badge: 'HOLLYWOOD ACADEMY',
    accentColor: 'from-indigo-400 to-purple-600',
    catchphrase: "Darling! This coloring composition has cinematic majesty! Pure Hollywood grandeur on standard A4 cardstock!",
    voicePitch: 1.15,
    voiceRate: 0.9,
  },
  {
    id: 'ziggy',
    name: 'Ziggy Stardust Dragon',
    role: 'Glam Rock & 528Hz Acoustic Guru',
    avatarEmoji: '🎸',
    badge: 'SOLFEGGIO ROCKSTAR',
    accentColor: 'from-pink-500 to-rose-600',
    catchphrase: "Tune your frequency to 528Hz, baby! Feel the molecular harmonics flow through the room!",
    voicePitch: 0.95,
    voiceRate: 1.05,
  },
  {
    id: 'auntie_connie',
    name: 'Auntie Connie',
    role: 'Street-Smart Fact Checker',
    avatarEmoji: '🕵️‍♀️',
    badge: 'MESH TRUTH DETECTIVE',
    accentColor: 'from-cyan-400 to-blue-600',
    catchphrase: "Big Tech tried to put tracking cookies on my apple pie! I said 'Honey, no way! We run on antiX Linux now!'",
    voicePitch: 1.05,
    voiceRate: 1.0,
  },
];

const LIVE_DIALOGUES: RadioBroadcastSegment[] = [
  {
    id: 'seg-1',
    speakerId: 'big_mumma',
    speakerName: 'Big Mumma Dragon',
    dialogue: "Welcome back to 'IT'S BIG MUMMA'S TIME' live on the Dragon 9 Sovereign Mesh! To all the mums rocking strollers, wiping sticky fingers, or having five minutes of peace with a warm cuppa: You are doing divine work!",
    topic: 'Mothers: The Sovereign Anchors of Civilization',
    audioFreq: 528,
  },
  {
    id: 'seg-2',
    speakerId: 'super_puff',
    speakerName: 'Super Puff',
    dialogue: "Kia ora Big Mumma! Mate, I'm looking at Leo's coloring book right now—the lines are so crisp you could cut kumara with them! And it's synchronised to Dragon 9 time!",
    topic: 'Art Review: Thick Lines for Crayons',
    soundEffect: 'plasma',
  },
  {
    id: 'seg-3',
    speakerId: 'sir_nigel',
    speakerName: 'Sir Nigel Featherstone',
    dialogue: "If I may interject, Mumma! In all my years reviewing cinema from Cannes to Hollywood Boulevard, I have never seen such breathtaking use of the 528Hz Flower Piano alongside molecular physics. It’s an emotional tour de force!",
    topic: 'Hollywood Film Critic Roundtable',
  },
  {
    id: 'seg-4',
    speakerId: 'ziggy',
    speakerName: 'Ziggy Stardust Dragon',
    dialogue: "Right on, Nigel! That 528Hz chord resets the nervous system like a fresh guitar string. When babies hear natural acoustic harmony, their whole spirit smiles!",
    topic: 'Harmonic Frequency Therapy',
    audioFreq: 528,
  },
  {
    id: 'seg-5',
    speakerId: 'auntie_connie',
    speakerName: 'Auntie Connie',
    dialogue: "And let's not forget the best part: zero corporate tracking! No algorithms spying on our toddlers. We run this show on our own antiX Linux node with peer-to-peer love!",
    topic: 'Digital Sovereignty & Free Speech',
  },
];

const PRESET_CALLER_QUESTIONS = [
  "Big Mumma, how do I get my toddler to sleep without tablet tantrums?",
  "Sir Nigel, what's your Hollywood review of our Space Dinosaur coloring book?",
  "Ziggy, what Solfeggio tune should I play when the house is chaotic?",
  "Auntie Connie, how do I explain Digital IDs to my homeschooling group?",
];

export const BigMummasTalkbackStudio: React.FC<BigMummasTalkbackStudioProps> = ({
  book,
  onRewardSparks,
  onApplyNewTheme,
}) => {
  const [isPlayingBroadcast, setIsPlayingBroadcast] = useState<boolean>(true);
  const [currentSegmentIndex, setCurrentSegmentIndex] = useState<number>(0);
  const [activeSpeakerId, setActiveSpeakerId] = useState<string>('big_mumma');
  const [earnedSparks, setEarnedSparks] = useState<number>(145);
  const [secondsWatched, setSecondsWatched] = useState<number>(38);
  const [isCallingIn, setIsCallingIn] = useState<boolean>(false);
  const [callerQuestion, setCallerQuestion] = useState<string>('');
  const [panelResponse, setPanelResponse] = useState<string | null>(null);
  const [isSpeakingAudio, setIsSpeakingAudio] = useState<boolean>(false);

  const activeSegment = LIVE_DIALOGUES[currentSegmentIndex];
  const activeSpeaker =
    CELEBRITY_PANEL.find((p) => p.id === activeSpeakerId) || CELEBRITY_PANEL[0];

  // Watch and Earn Ticker: every 8 seconds grants +10 Sparks!
  useEffect(() => {
    if (!isPlayingBroadcast) return;
    const interval = setInterval(() => {
      setSecondsWatched((s) => s + 1);
      if ((secondsWatched + 1) % 8 === 0) {
        setEarnedSparks((prev) => {
          const next = prev + 10;
          if (onRewardSparks) onRewardSparks(10);
          return next;
        });
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlayingBroadcast, secondsWatched, onRewardSparks]);

  // Dialogue Rotation Simulator
  useEffect(() => {
    if (!isPlayingBroadcast) return;
    const timer = setInterval(() => {
      setCurrentSegmentIndex((prev) => {
        const nextIdx = (prev + 1) % LIVE_DIALOGUES.length;
        const nextSpeaker = LIVE_DIALOGUES[nextIdx].speakerId;
        setActiveSpeakerId(nextSpeaker);
        return nextIdx;
      });
    }, 12000);
    return () => clearInterval(timer);
  }, [isPlayingBroadcast]);

  // Voice narration of broadcast segments via SpeechSynthesis
  const speakDialogue = (text: string, panelist: TalkbackPanelist) => {
    if (!('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = panelist.voicePitch;
      utterance.rate = panelist.voiceRate;
      utterance.onstart = () => setIsSpeakingAudio(true);
      utterance.onend = () => setIsSpeakingAudio(false);
      utterance.onerror = () => setIsSpeakingAudio(false);
      window.speechSynthesis.speak(utterance);
    } catch (_) {}
  };

  // Trigger segment speech
  const handlePlayActiveSegmentSpeech = () => {
    audioEngine.playBubblePop();
    speakDialogue(activeSegment.dialogue, activeSpeaker);
  };

  // Caller questions submission
  const handleCallInSubmit = (questionText: string) => {
    if (!questionText.trim()) return;
    audioEngine.playMagicDragonNineChord();
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });

    setIsCallingIn(false);
    setActiveSpeakerId('big_mumma');

    const response = `Big Mumma answers: "Oh baby, listen to Mama! For '${questionText}'—put down the noisy screens, put that sweet child in your lap with their Dragon 9 coloring book, and tune the speaker to 528Hz! Love, cuddles, and crayons heal every tantrum! And you just earned 50 bonus sparks for speaking truth on the airwaves!"`;

    setPanelResponse(response);
    setEarnedSparks((s) => s + 50);

    speakDialogue(response, CELEBRITY_PANEL[0]);
  };

  // Soundboard triggers
  const playSoundEffect = (type: 'applause' | 'plasma' | 'fanfare' | 'solfeggio') => {
    if (type === 'plasma') audioEngine.playPlasmaBlast();
    else if (type === 'solfeggio') audioEngine.playMagicDragonNineChord();
    else if (type === 'fanfare') {
      audioEngine.playPianoNote(528);
      setTimeout(() => audioEngine.playPianoNote(639), 200);
      setTimeout(() => audioEngine.playPianoNote(963), 400);
    } else {
      audioEngine.playBubblePop();
    }
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-2xl p-6 sm:p-8 rounded-3xl border border-amber-500/30 shadow-2xl space-y-8 text-slate-100">
      {/* Studio Header & "ON AIR" Live Broadcast Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-500/20 pb-5">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-500 to-pink-500 flex items-center justify-center text-slate-950 font-black text-2xl shadow-xl shadow-rose-500/30 animate-pulse">
            👑
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white font-mono font-bold text-[10px] tracking-widest animate-pulse flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                ON AIR • CHANNEL 9
              </span>
              <span className="text-xs font-mono text-amber-400 font-bold">
                SOVEREIGN TALKBACK NETWORK
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black font-['Fredoka'] text-white">
              It's Big Mumma's Time: Live Hollywood Dragon 9 Panel
            </h2>
          </div>
        </div>

        {/* Watch and Earn Sparks Live Counter */}
        <div className="bg-slate-950/90 p-3 rounded-2xl border border-amber-400/40 flex items-center space-x-4 shadow-xl">
          <div className="flex items-center space-x-2">
            <Coins className="w-5 h-5 text-yellow-400 animate-spin-slow" />
            <div>
              <span className="text-[9px] font-mono text-slate-400 uppercase block">
                Watch & Earn Vault:
              </span>
              <span className="text-base font-black font-['Fredoka'] text-amber-300">
                {earnedSparks} Sparks
              </span>
            </div>
          </div>

          <div className="border-l border-slate-800 pl-3">
            <span className="text-[9px] font-mono text-emerald-400 block">
              +10 Sparks / 8s Live
            </span>
            <span className="text-[10px] text-slate-400 font-mono">
              Watched: {secondsWatched}s
            </span>
          </div>
        </div>
      </div>

      {/* MAIN BROADCAST STAGE: THE CELEBRITY DRAGON PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Live Stage Visualizer & Panel Seats */}
        <div className="lg:col-span-8 bg-slate-950/90 rounded-3xl p-6 border-2 border-amber-500/30 flex flex-col justify-between space-y-6 shadow-2xl relative overflow-hidden">
          {/* Studio Stage Lighting Effect */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-96 h-48 bg-gradient-to-b from-amber-500/20 via-pink-500/10 to-transparent blur-3xl pointer-events-none" />

          {/* Top Panel Avatars Row */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-widest flex items-center gap-1.5">
                <Tv className="w-4 h-4 text-rose-400" />
                <span>Celebrity Avatar Panel</span>
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Topic: <strong className="text-cyan-300">{activeSegment.topic}</strong>
              </span>
            </div>

            {/* 5 Celebrity Avatar Seats */}
            <div className="grid grid-cols-5 gap-2 sm:gap-3">
              {CELEBRITY_PANEL.map((panelist) => {
                const isActive = panelist.id === activeSpeakerId;
                return (
                  <div
                    key={panelist.id}
                    onClick={() => {
                      setActiveSpeakerId(panelist.id);
                      audioEngine.playBubblePop();
                    }}
                    className={`cursor-pointer rounded-2xl p-2 sm:p-3 text-center transition-all flex flex-col items-center justify-between border ${
                      isActive
                        ? 'bg-gradient-to-b from-slate-800 to-slate-900 border-amber-400 scale-105 shadow-xl shadow-amber-500/30 ring-2 ring-amber-400/50'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <div className="relative">
                      <span className="text-3xl sm:text-4xl block mb-1">
                        {panelist.avatarEmoji}
                      </span>
                      {isActive && (
                        <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-slate-900 animate-ping" />
                      )}
                    </div>
                    <span className="text-[10px] sm:text-xs font-bold font-['Fredoka'] text-white truncate max-w-full block">
                      {panelist.name}
                    </span>
                    <span className="text-[8px] font-mono text-slate-400 truncate max-w-full block">
                      {panelist.role.split(' ')[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active Speaker Spotlight & Dialogue Bubble */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 p-5 rounded-2xl border border-amber-400/40 space-y-3 relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">{activeSpeaker.avatarEmoji}</span>
                <div>
                  <h4 className="text-sm font-bold font-['Fredoka'] text-amber-300">
                    {activeSpeaker.name}
                  </h4>
                  <span className="text-[10px] font-mono text-slate-400">
                    {activeSpeaker.badge}
                  </span>
                </div>
              </div>

              <button
                onClick={handlePlayActiveSegmentSpeech}
                className="px-3 py-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all shadow-md active:scale-95"
                title="Hear Avatar Voice Aloud"
              >
                <Volume2 className="w-4 h-4" />
                <span>Hear Voice</span>
              </button>
            </div>

            <p className="text-sm font-['Fredoka'] text-slate-100 leading-relaxed italic bg-slate-950/60 p-4 rounded-xl border border-slate-800">
              "{activeSegment.dialogue}"
            </p>

            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-1">
              <span>Catchphrase: "{activeSpeaker.catchphrase.slice(0, 48)}..."</span>
              <span className="text-emerald-400 font-bold">LIVE SYNC 528Hz</span>
            </div>
          </div>

          {/* If there's an active caller response */}
          {panelResponse && (
            <div className="p-4 bg-gradient-to-r from-amber-950 to-rose-950 rounded-2xl border border-amber-400 text-xs text-amber-100 font-['Fredoka'] leading-relaxed shadow-lg">
              <span className="font-bold text-amber-300 block mb-1">
                ★ LIVE CALLER TALKBACK EXCLUSIVE:
              </span>
              {panelResponse}
            </div>
          )}

          {/* Studio Audio Soundboard Bar */}
          <div className="border-t border-slate-800 pt-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-mono text-slate-400 uppercase">
              Studio Soundboard FX:
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => playSoundEffect('applause')}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-amber-300 border border-slate-800 rounded-lg text-xs font-mono font-bold"
              >
                👏 Applause
              </button>
              <button
                onClick={() => playSoundEffect('plasma')}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-rose-400 border border-slate-800 rounded-lg text-xs font-mono font-bold"
              >
                🔥 Plasma Puff
              </button>
              <button
                onClick={() => playSoundEffect('fanfare')}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-slate-800 rounded-lg text-xs font-mono font-bold"
              >
                🎺 Hollywood Fanfare
              </button>
              <button
                onClick={() => playSoundEffect('solfeggio')}
                className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-pink-300 border border-slate-800 rounded-lg text-xs font-mono font-bold"
              >
                ✨ 528Hz Chime
              </button>
            </div>
          </div>
        </div>

        {/* Right: Talkback Studio Call-In Line & Rewards Forge */}
        <div className="lg:col-span-4 space-y-5 flex flex-col justify-between">
          {/* Call-In Studio Hotline */}
          <div className="bg-slate-950/90 p-5 rounded-3xl border border-rose-500/30 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <PhoneCall className="w-5 h-5 text-rose-400 animate-bounce" />
                <h3 className="text-sm font-bold font-mono text-rose-300 uppercase">
                  Studio Talkback Hotline
                </h3>
              </div>
              <span className="text-[10px] font-mono bg-rose-950 text-rose-300 px-2 py-0.5 rounded border border-rose-800">
                LINE 1 OPEN
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Got a question for Big Mumma, Super Puff, or Sir Nigel? Call in to get parenting advice, book reviews, or a shoutout!
            </p>

            {/* Input for custom caller question */}
            <div className="space-y-2">
              <input
                type="text"
                value={callerQuestion}
                onChange={(e) => setCallerQuestion(e.target.value)}
                placeholder="Ask Big Mumma or the panel..."
                className="w-full bg-slate-900 border border-slate-700 focus:border-rose-400 rounded-xl px-3 py-2 text-xs text-white font-['Fredoka'] focus:outline-none"
              />

              <button
                onClick={() => handleCallInSubmit(callerQuestion)}
                className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-2 active:scale-95 transition-all"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Call In & Ask On Air (+50 Sparks)</span>
              </button>
            </div>

            {/* Preset Questions for quick tapping */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <span className="text-[10px] font-mono text-slate-400 block">
                Or tap a popular caller topic:
              </span>
              {PRESET_CALLER_QUESTIONS.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setCallerQuestion(q);
                    handleCallInSubmit(q);
                  }}
                  className="w-full text-left text-[11px] font-['Fredoka'] p-2 rounded-lg bg-slate-900/60 hover:bg-slate-900 text-slate-300 hover:text-white border border-slate-800 transition-all truncate"
                >
                  "{q}"
                </button>
              ))}
            </div>
          </div>

          {/* Watch and Earn Rewards Summary Box */}
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-amber-950/40 p-5 rounded-3xl border border-amber-400/30 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5 text-amber-400" />
                <h4 className="text-xs font-bold font-mono text-amber-300 uppercase">
                  Watch-to-Earn Vault
                </h4>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400">
                {earnedSparks} / 100
              </span>
            </div>

            {/* Progress bar to next free gift license */}
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-amber-400 to-rose-500 h-full transition-all duration-500"
                style={{ width: `${Math.min(100, earnedSparks)}%` }}
              />
            </div>

            <p className="text-[11px] text-slate-400 leading-snug">
              Every 8 seconds of watching earns +10 Sparks! At 100 Sparks, claim a free $9 Gifting License for another mum or grandparent.
            </p>

            <button
              onClick={() => {
                audioEngine.playMagicDragonNineChord();
                confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 } });
              }}
              disabled={earnedSparks < 100}
              className="w-full py-2.5 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 disabled:opacity-40 text-slate-950 font-black text-xs rounded-xl shadow-lg transition-all active:scale-95"
            >
              Claim Free Gifting License (100 Sparks)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
