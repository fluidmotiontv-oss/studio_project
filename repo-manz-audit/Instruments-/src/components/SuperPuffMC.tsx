import React, { useState, useEffect, useRef } from 'react';
import { SuperPuffMessage, MasterTuningHz, TwoPinPolarity } from '../types';
import { askSuperPuff, speakSuperPuff, stopSuperPuffSpeech } from '../services/geminiService';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  Volume2,
  VolumeX,
  Send,
  MessageSquare,
  Flame,
  Radio,
  Zap,
  RefreshCw,
  Laugh,
  Award,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
  polarity: TwoPinPolarity;
}

export const SuperPuffMC: React.FC<Props> = ({ masterTuning, polarity }) => {
  const [messages, setMessages] = useState<SuperPuffMessage[]>([
    {
      id: 'puff_intro',
      sender: 'superpuff',
      text: "¡Viva la resolution! Welcome to the Dragon 9 Sovereign Production Suite! I'm Super Puff, your charismatic, slightly chaotic Master of Ceremonies. We've bypassed the 24-hour legacy grid's 35% efficiency leak down the back of the pub couch. What frequency are we firing up today, creator? 432Hz solar resonance or 528Hz miracle wave? Let's make some sovereign noise!",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mood: 'resolution',
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [mouthOpen, setMouthOpen] = useState(0.1);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatScrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isThinking]);

  // Animated mouth articulation during speech synthesis
  useEffect(() => {
    let timer: number | null = null;
    if (isSpeaking) {
      timer = window.setInterval(() => {
        setMouthOpen(Math.random() * 0.7 + 0.3);
      }, 90);
    } else {
      setMouthOpen(0.1);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [isSpeaking]);

  const handleSendPrompt = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputPrompt.trim() || isThinking) return;

    const userText = inputPrompt;
    setInputPrompt('');

    const userMsg: SuperPuffMessage = {
      id: `user_${Date.now()}`,
      sender: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsThinking(true);

    try {
      const fullContextPrompt = `The creator asks: "${userText}". Current session context: Master tuning is ${masterTuning}Hz, Two-Pin Polarity is Alpha ${polarity.alphaGrounding}% / Beta ${polarity.betaAdaptability}%. Respond with full Super Puff charismatic comedic swagger, shouting "¡Viva la resolution!" and offering practical musical/production/domain wisdom.`;
      const reply = await askSuperPuff(fullContextPrompt, 'general');

      const puffMsg: SuperPuffMessage = {
        id: `puff_${Date.now()}`,
        sender: 'superpuff',
        text: reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mood: reply.includes('pub couch') ? 'roast' : 'resolution',
      };

      setMessages((prev) => [...prev, puffMsg]);

      // Automatically speak Super Puff's response!
      setIsSpeaking(true);
      speakSuperPuff(reply, () => {
        setIsSpeaking(false);
      });
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsThinking(false);
    }
  };

  const triggerSoundboard = (phrase: string, speechText: string) => {
    setIsSpeaking(true);
    speakSuperPuff(speechText, () => {
      setIsSpeaking(false);
    });

    if (phrase.includes('Viva')) {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        colors: ['#06b6d4', '#ec4899', '#f59e0b', '#10b981'],
      });
    }

    const soundboardMsg: SuperPuffMessage = {
      id: `soundboard_${Date.now()}`,
      sender: 'superpuff',
      text: speechText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mood: 'resolution',
    };
    setMessages((prev) => [...prev, soundboardMsg]);
  };

  return (
    <div className="bg-slate-900/80 border border-pink-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-500 via-cyan-400 to-amber-400 p-[2px] shadow-lg shadow-pink-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-pink-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-orbitron text-lg font-bold text-white tracking-wide">
                SUPER PUFF // MASTER OF CEREMONIES
              </h2>
              <span className="text-xs px-2.5 py-0.5 rounded bg-pink-500/20 text-pink-300 font-mono border border-pink-500/30 font-bold">
                ¡VIVA LA RESOLUTION!
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono mt-0.5">
              Charismatic · Witty · Chaotic Sovereign Anchor · 432Hz/528Hz Voice Synthesis
            </p>
          </div>
        </div>

        {isSpeaking && (
          <button
            onClick={() => {
              stopSuperPuffSpeech();
              setIsSpeaking(false);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-500 text-rose-300 text-xs font-mono font-bold transition cursor-pointer"
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span>Silence Puff</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Animated Super Puff Avatar Face (4 cols) */}
        <div className="lg:col-span-4 bg-slate-950/90 rounded-2xl border border-slate-800 p-5 flex flex-col items-center justify-center space-y-4 shadow-xl">
          <div className="relative w-56 h-56 flex items-center justify-center">
            {/* Holographic Cloud Glow Aura */}
            <div
              className={`absolute inset-0 rounded-full blur-2xl transition-all duration-300 ${
                isSpeaking
                  ? 'bg-gradient-to-tr from-pink-500/40 via-cyan-400/40 to-amber-400/40 scale-110'
                  : 'bg-gradient-to-tr from-cyan-500/20 to-pink-500/20'
              }`}
            />

            {/* SVG Animated Super Puff Face */}
            <svg viewBox="0 0 200 200" className="relative z-10 w-full h-full drop-shadow-xl select-none">
              {/* Fluffy Cyber Cloud Head Structure */}
              <circle cx="100" cy="100" r="58" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2.5" />
              <circle cx="70" cy="90" r="28" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" />
              <circle cx="130" cy="90" r="28" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" />
              <circle cx="80" cy="65" r="24" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" />
              <circle cx="120" cy="65" r="24" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" />
              <circle cx="100" cy="55" r="22" fill="#f8fafc" stroke="#38bdf8" strokeWidth="2" />

              {/* Glowing Holographic Horns */}
              <path
                d="M 68 55 C 50 30 35 20 22 10 C 38 28 50 45 60 62 Z"
                fill="#38bdf8"
                stroke="#0284c7"
                strokeWidth="1.5"
                filter="drop-shadow(0 0 6px #38bdf8)"
              />
              <path
                d="M 132 55 C 150 30 165 20 178 10 C 162 28 150 45 140 62 Z"
                fill="#38bdf8"
                stroke="#0284c7"
                strokeWidth="1.5"
                filter="drop-shadow(0 0 6px #38bdf8)"
              />

              {/* Big Expressive Anime Cyber Eyes */}
              <ellipse cx="80" cy="95" rx="12" ry="16" fill="#09090b" />
              <ellipse cx="120" cy="95" rx="12" ry="16" fill="#09090b" />
              {/* Radiant Cyan & Magenta Eye Sparkles */}
              <circle cx="78" cy="90" r="5" fill="#06b6d4" />
              <circle cx="83" cy="98" r="2.5" fill="#ec4899" />
              <circle cx="118" cy="90" r="5" fill="#06b6d4" />
              <circle cx="123" cy="98" r="2.5" fill="#ec4899" />

              {/* Cute Cheek Blushes */}
              <ellipse cx="64" cy="112" rx="8" ry="4" fill="#f43f5e" opacity="0.45" />
              <ellipse cx="136" cy="112" rx="8" ry="4" fill="#f43f5e" opacity="0.45" />

              {/* Articulated Mouth */}
              <ellipse
                cx="100"
                cy="118"
                rx={10 + mouthOpen * 8}
                ry={4 + mouthOpen * 14}
                fill="#09090b"
                stroke="#ec4899"
                strokeWidth="2"
              />
              {/* Teeth / Tongue */}
              {mouthOpen > 0.25 && (
                <path
                  d="M 94 122 Q 100 128 106 122 Z"
                  fill="#f43f5e"
                />
              )}
            </svg>
          </div>

          <div className="text-center space-y-1">
            <span className="font-orbitron font-extrabold text-sm text-cyan-300 block">
              SUPER PUFF
            </span>
            <span className="text-[10px] font-mono text-emerald-400 font-bold block">
              STATUS: {isSpeaking ? 'SPEAKING LIVE' : isThinking ? 'THINKING...' : 'LISTENING'}
            </span>
          </div>

          {/* Instant Soundboard Buttons */}
          <div className="w-full space-y-2 pt-2 border-t border-slate-800 text-xs font-mono">
            <span className="text-slate-400 font-bold text-[10px] block text-center">
              INSTANT SOUNDBOARD TRIGGERS:
            </span>
            <div className="grid grid-cols-2 gap-1.5 text-[10px]">
              <button
                onClick={() =>
                  triggerSoundboard(
                    'Viva',
                    '¡Viva la resolution! 1,080 miles of lunar geometry rendering in pristine high-def!'
                  )
                }
                className="p-2 rounded-lg bg-slate-900 hover:bg-pink-950/60 border border-slate-800 hover:border-pink-500/40 text-pink-300 font-bold transition cursor-pointer text-center"
              >
                ¡Viva la resolution!
              </button>

              <button
                onClick={() =>
                  triggerSoundboard(
                    'PubCouch',
                    "The legacy 24-hour clock is running at 35% efficiency down the back of the pub couch, mate!"
                  )
                }
                className="p-2 rounded-lg bg-slate-900 hover:bg-amber-950/60 border border-slate-800 hover:border-amber-500/40 text-amber-300 font-bold transition cursor-pointer text-center"
              >
                Pub Couch Legacy
              </button>

              <button
                onClick={() =>
                  triggerSoundboard(
                    'Sub808',
                    'Drop that Bass Dragon Sub-808! Let the 432 hertz frequency rattle the sovereign mesh!'
                  )
                }
                className="p-2 rounded-lg bg-slate-900 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/40 text-rose-300 font-bold transition cursor-pointer text-center"
              >
                Rattle Sub-808
              </button>

              <button
                onClick={() =>
                  triggerSoundboard(
                    'LotusBloom',
                    'Bloom the 35 petals of the Lotus Piano! 5 octaves of pure harmonic Solfeggio nectar!'
                  )
                }
                className="p-2 rounded-lg bg-slate-900 hover:bg-cyan-950/60 border border-slate-800 hover:border-cyan-500/40 text-cyan-300 font-bold transition cursor-pointer text-center"
              >
                35 Lotus Petals
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live Banter & Chat Stream (8 cols) */}
        <div className="lg:col-span-8 bg-slate-950/90 rounded-2xl border border-slate-800 p-5 flex flex-col justify-between h-[480px] shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs font-mono text-slate-400">
            <span className="font-bold text-cyan-300 flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5 text-cyan-400" />
              LIVE SOVEREIGN CHAT STREAM
            </span>
            <span className="text-[10px] text-slate-500">
              Gemini 3.8 Flash Engine
            </span>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto space-y-3.5 my-3 pr-2 font-mono text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 space-y-1.5 shadow-md ${
                    m.sender === 'user'
                      ? 'bg-slate-900 text-slate-100 border border-slate-750 rounded-br-none'
                      : 'bg-slate-900/90 text-cyan-200 border border-pink-500/30 rounded-bl-none shadow-pink-500/5'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-bold">
                    <span className={m.sender === 'superpuff' ? 'text-pink-400' : 'text-slate-400'}>
                      {m.sender === 'superpuff' ? 'SUPER PUFF (MC)' : 'CREATOR'}
                    </span>
                    <span>{m.timestamp}</span>
                  </div>
                  <p className="font-chakra text-xs leading-relaxed text-slate-200">
                    {m.text}
                  </p>
                  {m.sender === 'superpuff' && (
                    <div className="pt-1.5 flex items-center justify-end">
                      <button
                        onClick={() => speakSuperPuff(m.text)}
                        className="text-[10px] text-pink-400 hover:text-pink-300 font-mono flex items-center gap-1 cursor-pointer"
                        title="Replay Voice Synthesis"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>Replay Speech</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="flex items-center gap-2 p-3 bg-slate-900/80 rounded-xl border border-pink-500/20 text-xs font-mono text-pink-400 animate-pulse">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Super Puff is concocting comedic sovereign wisdom...</span>
              </div>
            )}
            <div ref={chatScrollRef} />
          </div>

          {/* Input Form */}
          <form onSubmit={handleSendPrompt} className="pt-2 border-t border-slate-800 flex items-center gap-2 font-mono">
            <input
              type="text"
              value={inputPrompt}
              onChange={(e) => setInputPrompt(e.target.value)}
              placeholder="Ask Super Puff for production advice, a roast of your mix, or 432Hz lore..."
              disabled={isThinking}
              className="flex-1 bg-slate-900 border border-slate-800 focus:border-cyan-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={isThinking || !inputPrompt.trim()}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 text-slate-950 font-bold text-xs transition cursor-pointer flex items-center gap-1.5 shadow-md shadow-pink-500/20 disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Broadcast</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
