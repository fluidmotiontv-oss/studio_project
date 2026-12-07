import React, { useState, useEffect, useRef } from 'react';
import { ColoringBook, BabyTranslationRecord, MumAffirmation } from '../types';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  Mic,
  MicOff,
  Volume2,
  Heart,
  Sparkles,
  Baby,
  Smile,
  Radio,
  BookOpen,
  Headphones,
  Play,
  Pause,
  MessageCircle,
  Wand2,
  Sun,
  Shield,
  CheckCircle2,
  Flame,
} from 'lucide-react';

interface MumsChannelAndVoiceHubProps {
  book: ColoringBook;
  onUpdateChildName: (name: string) => void;
  onUpdateTheme: (theme: string) => void;
  onSelectPage: (pageIdx: number) => void;
  onOpenPrintPreview: () => void;
}

const MUM_AFFIRMATIONS: MumAffirmation[] = [
  {
    id: 'mum-1',
    title: 'The Sovereign Anchor',
    shortPoem:
      'In a world of noise and flashing screens,\nYour gentle voice is what home means.\nHolding your child with sovereign grace,\nLove is the safest, truest place.',
    audioFreq: 528,
    authorLabel: 'Super Puff Mums Network',
  },
  {
    id: 'mum-2',
    title: 'Little Steps, Cosmic Clocks',
    shortPoem:
      'Tick-tock ticks the cosmic sky,\nBaby laughs as clouds roll by.\nNo hurry, no rush, just breath and peace,\nWhere motherly wonders never cease.',
    audioFreq: 432,
    authorLabel: 'Aroha Kiwi Sanctuary',
  },
  {
    id: 'mum-3',
    title: 'Pure Rest & Deep Slumber',
    shortPoem:
      'Close your sweet eyes, let worries fade,\nUnder the stars that love has made.\nDragon 9 watches through the night,\nWaking together with morning light.',
    audioFreq: 174,
    authorLabel: 'Harmonic Bedtime Triage',
  },
];

const SAMPLE_BABY_BABBLE = [
  {
    babble: 'Goo-goo ba-ba da puff!',
    meaning: 'Super Puff, blow rainbow bubbles up to the stars so I can fly!',
    theme: 'Rainbow Bubble Flying Dragons',
  },
  {
    babble: 'Ma-ma da dino roar ooo!',
    meaning: 'Mama look, a friendly sparkly dinosaur is eating glowing lunar strawberries!',
    theme: 'Cosmic Lunar Dinosaurs',
  },
  {
    babble: 'Beep beep zoom twinkle!',
    meaning: 'Zoom zoom rocket ship! Take me and teddy to the Clockwork Moon!',
    theme: 'Teddy Bear Rocket Adventure',
  },
  {
    babble: 'La-la yum piano flower!',
    meaning: 'I want to play the flower piano with pretty pink petals and sweet honey bells!',
    theme: 'Enchanted Flower Piano Forest',
  },
];

export const MumsChannelAndVoiceHub: React.FC<MumsChannelAndVoiceHubProps> = ({
  book,
  onUpdateChildName,
  onUpdateTheme,
  onSelectPage,
  onOpenPrintPreview,
}) => {
  const [activeTab, setActiveTab] = useState<'mums_channel' | 'voice_control' | 'baby_translator'>('mums_channel');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string>('Ready for voice command (e.g. "Change theme to Solar Bears")');
  const [activeAffirmationIndex, setActiveAffirmationIndex] = useState<number>(0);
  const [isPlayingCalmFreq, setIsPlayingCalmFreq] = useState<boolean>(false);
  const [selectedInterpreter, setSelectedInterpreter] = useState<'super_puff' | 'aroha_kiwi' | 'captain_quantum'>('super_puff');

  // Baby translation state
  const [babyInputText, setBabyInputText] = useState<string>('Goo-goo ba-ba da puff!');
  const [currentTranslation, setCurrentTranslation] = useState<BabyTranslationRecord>({
    id: 'bt-1',
    babbleInput: 'Goo-goo ba-ba da puff!',
    interpretedMeaning: 'Super Puff, blow rainbow bubbles up to the stars so I can fly with Mama!',
    recommendedColorTheme: 'Rainbow Bubble Flying Dragons',
    avatarInterpreter: 'super_puff',
    confidenceScore: 98,
    timestamp: 'Just now',
  });

  const recognitionRef = useRef<any>(null);

  // Initialize Web Speech Recognition if supported
  useEffect(() => {
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceFeedback('Listening... Speak your command now!');
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript.toLowerCase();
        handleExecuteVoiceCommand(transcript);
      };

      recognition.onerror = (err: any) => {
        console.warn('Speech recognition error:', err);
        setIsListening(false);
        setVoiceFeedback('Microphone paused. Click below to try speaking again.');
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  // Voice Command Parsing Engine
  const handleExecuteVoiceCommand = (command: string) => {
    setVoiceFeedback(`Heard: "${command}"`);
    audioEngine.playBubblePop();

    if (command.includes('child') || command.includes('name')) {
      const parts = command.split(/child|name/);
      const newName = parts[parts.length - 1].replace(/to|is/g, '').trim();
      if (newName) {
        onUpdateChildName(newName.charAt(0).toUpperCase() + newName.slice(1));
        setVoiceFeedback(`✓ Updated Child's Name to: ${newName}`);
      }
    } else if (command.includes('theme')) {
      const parts = command.split('theme');
      const newTheme = parts[parts.length - 1].replace(/to|is/g, '').trim();
      if (newTheme) {
        onUpdateTheme(newTheme.charAt(0).toUpperCase() + newTheme.slice(1));
        setVoiceFeedback(`✓ Updated Book Theme to: ${newTheme}`);
      }
    } else if (command.includes('page')) {
      if (command.includes('1')) onSelectPage(1);
      else if (command.includes('2')) onSelectPage(2);
      else if (command.includes('3')) onSelectPage(3);
      else if (command.includes('4')) onSelectPage(4);
      else if (command.includes('5')) onSelectPage(5);
      else if (command.includes('cover')) onSelectPage(0);
      setVoiceFeedback(`✓ Navigated page`);
    } else if (command.includes('print') || command.includes('preview')) {
      onOpenPrintPreview();
      setVoiceFeedback(`✓ Opened Print Preview`);
    } else if (command.includes('magic') || command.includes('dragon')) {
      audioEngine.playMagicDragonNineChord();
      confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
      setVoiceFeedback(`✨ Magic Dragon 9 activated by voice!`);
    } else {
      setVoiceFeedback(`Heard: "${command}". Try "Change theme to Deep Space" or "Open Print Preview".`);
    }
  };

  const toggleVoiceListening = () => {
    if (!recognitionRef.current) {
      // Fallback if browser doesn't support or blocks mic
      const sample = 'Change theme to Starry Crystal Garden';
      handleExecuteVoiceCommand(sample);
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
      } catch (err) {
        console.warn('Voice start error:', err);
      }
    }
  };

  // Baby Babble Translation Logic
  const handleTranslateBabble = (text: string) => {
    audioEngine.playPianoNote(528);
    const match =
      SAMPLE_BABY_BABBLE.find((b) => b.babble.toLowerCase() === text.toLowerCase()) || {
        babble: text,
        meaning: `"${text}" ➔ Super Puff says: The baby wants to explore a magical world with shiny stars, gentle music, and Mama's warm embrace!`,
        theme: `Baby's Dreamland: ${text.slice(0, 14)}`,
      };

    const newRecord: BabyTranslationRecord = {
      id: `bt-${Date.now()}`,
      babbleInput: text,
      interpretedMeaning: match.meaning,
      recommendedColorTheme: match.theme,
      avatarInterpreter: selectedInterpreter,
      confidenceScore: Math.floor(94 + Math.random() * 5),
      timestamp: 'Just now',
    };

    setCurrentTranslation(newRecord);

    // Speak translation out loud using SpeechSynthesis
    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(match.meaning);
        utterance.rate = 0.95;
        utterance.pitch = selectedInterpreter === 'super_puff' ? 1.2 : 1.05;
        window.speechSynthesis.speak(utterance);
      } catch (_) {}
    }
  };

  // Toggle Calm 528Hz Maternal Sanctuary frequency
  const toggleCalmSoundscape = () => {
    const next = !isPlayingCalmFreq;
    setIsPlayingCalmFreq(next);
    if (next) {
      audioEngine.startFrequencyTone(528, 'sine', 'mum_sanctuary');
    } else {
      audioEngine.stopFrequencyTone('mum_sanctuary');
    }
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-pink-500/20 shadow-2xl space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-pink-500/20 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 flex items-center justify-center text-white text-xl shadow-lg shadow-pink-500/30">
              🌸
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 font-['Fredoka']">
              Mums' Channel, Baby Translator & Voice Commands
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            A dedicated sanctuary channel for mums at home or anywhere. Control the book hands-free using voice commands, translate baby babbles into colorful stories, and relax with 528Hz calm harmonics.
          </p>
        </div>

        {/* Quick One-Handed 528Hz Calming Toggle for Mums */}
        <button
          onClick={toggleCalmSoundscape}
          className={`px-4 py-2.5 rounded-2xl border text-xs font-bold font-mono flex items-center space-x-2 transition-all active:scale-95 shadow-md ${
            isPlayingCalmFreq
              ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-pink-400 shadow-pink-500/30'
              : 'bg-slate-950 text-pink-300 border-pink-500/40 hover:bg-slate-900'
          }`}
          title="Toggle 528Hz Calming Sanctuary Frequency"
        >
          {isPlayingCalmFreq ? <Pause className="w-4 h-4 animate-pulse" /> : <Play className="w-4 h-4" />}
          <span>{isPlayingCalmFreq ? '528Hz Calm Playing' : 'Play 528Hz Calm for Mum & Baby'}</span>
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('mums_channel')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'mums_channel'
              ? 'bg-pink-500 text-white shadow-md shadow-pink-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Heart className="w-3.5 h-3.5" />
          <span>Mums' Sanctuary Channel</span>
        </button>

        <button
          onClick={() => setActiveTab('voice_control')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'voice_control'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Hands-Free Voice Commands</span>
        </button>

        <button
          onClick={() => setActiveTab('baby_translator')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'baby_translator'
              ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Baby className="w-3.5 h-3.5" />
          <span>Baby Translator & Avatar Interpreters</span>
        </button>
      </div>

      {/* TAB 1: MUMS' SANCTUARY CHANNEL (ONE-HANDED EASY CONTROLS & CALMING RHYMES) */}
      {activeTab === 'mums_channel' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Daily Mum Affirmation Card */}
            <div className="lg:col-span-7 bg-gradient-to-br from-slate-950 via-slate-900 to-pink-950/40 p-6 rounded-3xl border border-pink-500/30 space-y-4 shadow-xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-mono font-bold tracking-widest text-pink-400 uppercase">
                    DAILY SOVEREIGN MUM AFFIRMATION
                  </span>
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{MUM_AFFIRMATIONS[activeAffirmationIndex].audioFreq} Hz</span>
                  </span>
                </div>

                <h3 className="text-lg font-bold font-['Fredoka'] text-white mb-2">
                  {MUM_AFFIRMATIONS[activeAffirmationIndex].title}
                </h3>

                <p className="text-sm font-['Fredoka'] text-pink-100 whitespace-pre-line leading-relaxed italic bg-pink-950/30 p-4 rounded-2xl border border-pink-500/20">
                  "{MUM_AFFIRMATIONS[activeAffirmationIndex].shortPoem}"
                </p>
              </div>

              <div className="pt-4 border-t border-slate-800 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[11px]">
                  {MUM_AFFIRMATIONS[activeAffirmationIndex].authorLabel}
                </span>

                <div className="flex items-center space-x-1">
                  {MUM_AFFIRMATIONS.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveAffirmationIndex(idx)}
                      className={`w-2.5 h-2.5 rounded-full transition-all ${
                        activeAffirmationIndex === idx ? 'bg-pink-400 w-5' : 'bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Big One-Handed Mum Quick Buttons */}
            <div className="lg:col-span-5 bg-slate-950/90 p-6 rounded-3xl border border-slate-800 space-y-3">
              <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider block">
                One-Handed Quick Mum Controls (Holding Baby Mode)
              </span>

              <button
                onClick={onOpenPrintPreview}
                className="w-full py-4 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-950 font-black text-sm rounded-2xl shadow-lg flex items-center justify-center space-x-2 active:scale-98 transition-all"
              >
                <BookOpen className="w-5 h-5" />
                <span>Open A4 / Letter Print Preview</span>
              </button>

              <button
                onClick={() => {
                  audioEngine.playMagicDragonNineChord();
                  confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
                }}
                className="w-full py-4 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 font-black text-sm rounded-2xl shadow-lg flex items-center justify-center space-x-2 active:scale-98 transition-all"
              >
                <Sparkles className="w-5 h-5" />
                <span>It's Magic Dragon 9!</span>
              </button>

              <button
                onClick={toggleVoiceListening}
                className={`w-full py-4 rounded-2xl font-black text-sm shadow-lg flex items-center justify-center space-x-2 active:scale-98 transition-all ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700'
                }`}
              >
                <Mic className="w-5 h-5" />
                <span>{isListening ? 'Listening to Mum...' : 'Voice Command Mic'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: HANDS-FREE VOICE COMMANDS */}
      {activeTab === 'voice_control' && (
        <div className="bg-slate-950/90 p-6 sm:p-8 rounded-3xl border border-cyan-500/30 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold font-['Fredoka'] text-white flex items-center gap-2">
                <Mic className="w-5 h-5 text-cyan-400" />
                <span>Hands-Free Voice Command Console</span>
              </h3>
              <p className="text-xs text-slate-400">
                Adjust book names, story themes, navigate pages, and trigger print formats without touching the screen.
              </p>
            </div>

            <button
              onClick={toggleVoiceListening}
              className={`px-5 py-3 rounded-2xl text-xs font-black flex items-center space-x-2 shadow-lg transition-all active:scale-95 ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse shadow-rose-500/30'
                  : 'bg-cyan-500 text-slate-950 hover:bg-cyan-400 shadow-cyan-500/30'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              <span>{isListening ? 'Listening (Click to Stop)' : 'Start Voice Listening'}</span>
            </button>
          </div>

          {/* Voice Feedback Screen */}
          <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 font-mono text-xs text-cyan-300 min-h-[50px] flex items-center">
            <span>&gt; {voiceFeedback}</span>
          </div>

          {/* Spoken Command Shortcuts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {[
              { cmd: 'Change theme to Deep Space', desc: 'Updates current 5-page coloring storyline' },
              { cmd: 'Change child name to Emma', desc: 'Personalizes title cover and dedication' },
              { cmd: 'Open Print Preview', desc: 'Inspects A4 / US Letter paper format' },
              { cmd: 'Switch to page 3', desc: 'Navigates to Page 3 Molecular Machine' },
              { cmd: 'It\'s Magic Dragon Nine', desc: 'Plays Solfeggio triad & confetti fireworks' },
              { cmd: 'Format to A4', desc: 'Sets standard 210×297mm printing' },
            ].map((shortcut, idx) => (
              <div
                key={idx}
                onClick={() => handleExecuteVoiceCommand(shortcut.cmd)}
                className="p-3 bg-slate-900/60 hover:bg-slate-900 rounded-xl border border-slate-800 hover:border-cyan-500/50 cursor-pointer transition-all space-y-1"
              >
                <div className="flex items-center space-x-1.5 text-xs font-bold text-amber-300 font-mono">
                  <span>Say:</span>
                  <span className="text-white font-sans underline">"{shortcut.cmd}"</span>
                </div>
                <p className="text-[11px] text-slate-400">{shortcut.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: BABY TRANSLATOR & AVATAR INTERPRETERS AS A SERVICE */}
      {activeTab === 'baby_translator' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Input & Avatar Selector */}
            <div className="lg:col-span-6 bg-slate-950/90 p-6 rounded-3xl border border-amber-400/30 space-y-4">
              <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider block">
                Baby & Toddler Babble-to-Story Interpreter
              </span>

              {/* Avatar Persona Selector */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
                  Select Avatar Interpreter Persona:
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'super_puff', name: 'Super Puff', emoji: '🐲', desc: 'Playful Dragon' },
                    { id: 'aroha_kiwi', name: 'Aroha Kiwi', emoji: '🥝', desc: 'Gentle Maternal' },
                    { id: 'captain_quantum', name: 'Capt. Quantum', emoji: '🚀', desc: 'Wonder Explorer' },
                  ].map((avatar) => (
                    <button
                      key={avatar.id}
                      onClick={() => setSelectedInterpreter(avatar.id as any)}
                      className={`p-2.5 rounded-xl border text-xs font-bold transition-all flex flex-col items-center ${
                        selectedInterpreter === avatar.id
                          ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      <span className="text-xl mb-1">{avatar.emoji}</span>
                      <span>{avatar.name}</span>
                      <span className="text-[9px] opacity-80">{avatar.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Babble Input */}
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Baby Sounds / Toddler Words:
                </label>
                <input
                  type="text"
                  value={babyInputText}
                  onChange={(e) => setBabyInputText(e.target.value)}
                  placeholder="e.g. Goo goo ba-ba da puff!"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-white font-['Fredoka'] focus:outline-none"
                />
              </div>

              {/* Sample Babble Prompts */}
              <div>
                <span className="text-[10px] font-mono text-slate-400 block mb-1">
                  Or tap sample babbles:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_BABY_BABBLE.map((sample, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setBabyInputText(sample.babble);
                        handleTranslateBabble(sample.babble);
                      }}
                      className="text-[11px] font-['Fredoka'] px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-amber-200 border border-slate-800 rounded-lg transition-all"
                    >
                      "{sample.babble}"
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => handleTranslateBabble(babyInputText)}
                className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/25 flex items-center justify-center space-x-2 transition-all active:scale-98"
              >
                <Wand2 className="w-4 h-4" />
                <span>Translate with Avatar & Speak Aloud</span>
              </button>
            </div>

            {/* Right: Live Translation Output Card */}
            <div className="lg:col-span-6 bg-gradient-to-br from-amber-50 to-orange-50 rounded-3xl p-6 border-4 border-amber-300 text-slate-900 shadow-2xl flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b-2 border-dashed border-amber-300 pb-3 mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">
                      {selectedInterpreter === 'super_puff' ? '🐲' : selectedInterpreter === 'aroha_kiwi' ? '🥝' : '🚀'}
                    </span>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-amber-800 uppercase block">
                        AVATAR INTERPRETER AS A SERVICE
                      </span>
                      <h4 className="text-base font-bold font-['Fredoka'] text-sky-900">
                        Baby's Heart & Imagination Translation
                      </h4>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300 font-bold">
                    {currentTranslation.confidenceScore}% Joy Match
                  </span>
                </div>

                <div className="space-y-3 font-['Fredoka']">
                  <div className="text-xs text-slate-500 italic">
                    Baby Spoke: <span className="text-slate-900 font-bold not-italic">"{currentTranslation.babbleInput}"</span>
                  </div>

                  <div className="p-3.5 bg-white rounded-2xl border border-amber-200 shadow-sm text-sm text-slate-800 leading-relaxed">
                    "{currentTranslation.interpretedMeaning}"
                  </div>

                  <div className="p-2.5 bg-amber-100/60 rounded-xl border border-amber-300 text-xs text-amber-950 flex items-center justify-between">
                    <span>
                      Recommended Theme: <strong>{currentTranslation.recommendedColorTheme}</strong>
                    </span>
                  </div>
                </div>
              </div>

              {/* 1-Click Apply Theme to Coloring Book */}
              <div className="pt-4 border-t border-amber-200 mt-4">
                <button
                  onClick={() => {
                    onUpdateTheme(currentTranslation.recommendedColorTheme);
                    audioEngine.playPlasmaBlast();
                    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
                  }}
                  className="w-full py-3 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-2 active:scale-95 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Apply Baby's Theme to Coloring Book Live</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
