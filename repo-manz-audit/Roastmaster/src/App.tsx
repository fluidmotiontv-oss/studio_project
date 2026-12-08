import React, { useState, useEffect, useRef } from 'react';
import {
  Terminal,
  Cpu,
  Flame,
  Clock,
  Radio,
  Volume2,
  VolumeX,
  Sparkles,
  ShieldAlert,
  Activity,
  FileText,
  Layers,
  Settings,
  RefreshCw,
  Zap,
  Play,
  Pause,
  MessageSquare,
  CheckCircle,
  AlertTriangle,
  Compass,
  Code,
  Upload,
  FileCode,
  X
} from 'lucide-react';

interface RoastResult {
  headline: string;
  roast: string;
  dragonScore: number;
  prescription: string;
}

const ASSETS = [
  {
    id: 'tablet_blender',
    title: 'Tablet & Blender Terminal Node',
    path: '/public/assets/aistudio/1789679303404_8a791794.png',
    category: 'Hardware & Prototyping',
    description: 'Running proot-distro login ubuntu with blender 4.1 and rendering pipeline in 30 FPS sync.'
  },
  {
    id: 'ecosystem_v4',
    title: 'Synchronized Future Ecosystem v4.0',
    path: '/public/assets/aistudio/1789689917310_b89ec75d.png',
    category: 'Architecture Diagram',
    description: 'Global submarine ISP infrastructure connected via secure quantum-resistant data transport layer to 3D web book interface.'
  },
  {
    id: 'avatar_control',
    title: 'Avatar Control // D9 Cyber Dragon',
    path: '/public/assets/aistudio/1789647697501__1__d0b34e57.png',
    category: 'Interface & Telemetry',
    description: 'Voice input active at 432Hz harmonic base with optical and jaw mechanics telemetry monitoring.'
  },
  {
    id: 'flowchart_v3',
    title: '3D Book Project Flowchart v3.0',
    path: '/public/assets/aistudio/1789689516889_78986047.png',
    category: 'Workflow & Pipeline',
    description: 'Asset aggregation hub feeding Horizon Engine, Lotus Nexus flower piano, and creative music generation loop.'
  },
  {
    id: 'cyber_dragon_head',
    title: 'Fluid Motion Cyber Dragon Head',
    path: '/public/assets/aistudio/1789642627001_d2c2c754.png',
    category: 'Character Asset',
    description: 'Deep blue and purple metallic scales laced with glowing neon cyan circuitry and binary data streams.'
  },
  {
    id: 'animation_guide',
    title: 'Fluidmotion Animation Guide v4',
    path: '/public/assets/aistudio/1789642571558_f9a8c577.png',
    category: 'Animation & Rigging',
    description: 'Initial formation, fluid dynamics particle flow at 75%, and full 30 FPS state verification.'
  }
];

const ROLES = [
  'Resident Roastmaster',
  'Lead Spokesman',
  'Cyber Tech Reporter',
  'Educator'
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'stage' | 'roast' | 'temporal' | 'gallery' | 'terminal'>('stage');
  const [selectedRole, setSelectedRole] = useState<string>('Resident Roastmaster');
  
  // Live Stage State
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [spokenText, setSpokenText] = useState<string>("Greetings, carbon units. I am Super Puff Cyber Dragon, your unhinged V2 ecosystem governor. Ready to roast your buggy code and calibrate your 432Hz frequency.");
  const [chatMessages, setChatMessages] = useState<Array<{role: string; content: string}>>([
    { role: 'model', content: "Super Puff Cyber Dragon online. Locked to 30 FPS and 432 Hz. Ask me anything or feed me your worst code!" }
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  // Roast Arena State
  const [codeInput, setCodeInput] = useState<string>('// Paste your messy code or startup pitch here...\nconst spaghetti = () => {\n  while(true) {\n    console.log("Pray to the CPU gods");\n  }\n};');
  const [roastLoading, setRoastLoading] = useState<boolean>(false);
  const [roastResult, setRoastResult] = useState<RoastResult | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragFileStatus, setDragFileStatus] = useState<{ name: string; size: number } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // 432Hz Harmonic Sound Generator
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  // Temporal Clock State
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const toggle432Hz = () => {
    if (isPlayingAudio) {
      if (oscRef.current) {
        oscRef.current.stop();
        oscRef.current.disconnect();
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close();
      }
      setIsPlayingAudio(false);
    } else {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(432, ctx.currentTime); // 432 Hz Pythagorean harmonic base

        gain.gain.setValueAtTime(0.08, ctx.currentTime);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        oscRef.current = osc;
        gainRef.current = gain;
        setIsPlayingAudio(true);
      } catch (e) {
        console.error("Web Audio error:", e);
      }
    }
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg = chatInput.trim();
    setChatInput('');
    const newMessages = [...chatMessages, { role: 'user', content: userMsg }];
    setChatMessages(newMessages);
    setIsChatLoading(true);
    setIsSpeaking(true);
    setSpokenText("Analyzing your query with brutal honesty...");

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, role: selectedRole })
      });
      const data = await res.json();
      const reply = data.reply || "Systems nominal, but speech synthesis had a hiccup.";
      setChatMessages([...newMessages, { role: 'model', content: reply }]);
      setSpokenText(reply);
    } catch (err) {
      const errReply = "Connection dropped. Even my quantum router got embarrassed by that question.";
      setChatMessages([...newMessages, { role: 'model', content: errReply }]);
      setSpokenText(errReply);
    } finally {
      setIsChatLoading(false);
      setTimeout(() => setIsSpeaking(false), 4000);
    }
  };

  const handleRunRoast = async () => {
    if (!codeInput.trim() || roastLoading) return;
    setRoastLoading(true);
    try {
      const res = await fetch('/api/roast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: codeInput, role: selectedRole })
      });
      const data = await res.json();
      setRoastResult(data);
      setSpokenText(`Roast complete! ${data.headline}`);
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 5000);
    } catch (err) {
      console.error(err);
      setRoastResult({
        headline: "ROAST PIPELINE COLLAPSE",
        roast: "Your code was so cursed it triggered an immediate stack overflow in our fallback parser.",
        dragonScore: 1.0,
        prescription: "Rewrite everything from scratch using antiX Linux."
      });
    } finally {
      setRoastLoading(false);
    }
  };

  const handleFile = (file: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result;
      if (typeof content === 'string') {
        setCodeInput(content);
        setDragFileStatus({
          name: file.name,
          size: file.size
        });
        setSpokenText(`Payload ingested: ${file.name} (${(file.size / 1024).toFixed(1)} KB). Feed it to the Roastmaster!`);
        setIsSpeaking(true);
        setTimeout(() => setIsSpeaking(false), 3500);
      }
    };
    reader.onerror = () => {
      setSpokenText("Failed to read file payload. Even my quantum sensors can't parse corrupted bytes!");
      setIsSpeaking(true);
      setTimeout(() => setIsSpeaking(false), 3000);
    };
    reader.readAsText(file);
  };

  const handleDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (!isDragging) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleFile(file);
    } else {
      const droppedText = e.dataTransfer.getData('text');
      if (droppedText) {
        setCodeInput(droppedText);
        setDragFileStatus({
          name: 'Dropped snippet',
          size: new Blob([droppedText]).size
        });
        setSpokenText("Text snippet dropped into payload chamber!");
        setIsSpeaking(true);
        setTimeout(() => setIsSpeaking(false), 3000);
      }
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFile(e.target.files[0]);
    }
  };

  const clearFilePayload = () => {
    setCodeInput('');
    setDragFileStatus(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const loadSample = (sampleType: 'spaghetti' | 'async' | 'pitch') => {
    if (sampleType === 'spaghetti') {
      setCodeInput(`// Classic Spaghetti Architecture v0.9\nfunction processUserData(data) {\n  var temp = data;\n  for(var i = 0; i < 999; i++) {\n    if (i == 42) {\n      eval("var danger = true;");\n    }\n  }\n  return temp ? temp : (temp == null ? "undefined" : null);\n}`);
      setDragFileStatus({ name: 'spaghetti_core.js', size: 240 });
    } else if (sampleType === 'async') {
      setCodeInput(`// Unhandled Race Condition in Microservice\nasync function syncQuantumLedger() {\n  let balance = 1000;\n  [1, 2, 3].forEach(async (tx) => {\n    await new Promise(r => setTimeout(r, Math.random() * 500));\n    balance -= 100;\n  });\n  console.log("Final balance:", balance); // Always 1000!\n}`);
      setDragFileStatus({ name: 'async_race.ts', size: 310 });
    } else {
      setCodeInput(`// Pitch Deck: Web3 AI Quantum DAO on Solana\n"We are disrupting legacy enterprise timekeeping by minting fractionalized clock ticks as algorithmic meme-tokens backed by synthetic real-estate liquidity pools on an L3 subnet."`);
      setDragFileStatus({ name: 'dao_pitch.txt', size: 195 });
    }
  };

  // Dragon 9 Temporal calculations
  const totalMinutesToday = currentTime.getHours() * 60 + currentTime.getMinutes();
  // 54-minute hours (26.667-hour daily cycle equivalent)
  const dragonHour = Math.floor(totalMinutesToday / 54) + 1;
  const dragonMinute = totalMinutesToday % 54;
  const isApexIntermission = dragonMinute >= 36; // 18-minute Apex intermission per 54 min cycle

  return (
    <div className="min-h-screen bg-slate-950 text-cyan-100 font-sans selection:bg-cyan-500 selection:text-black">
      {/* Top Banner & Navigation */}
      <header className="border-b border-cyan-500/30 bg-slate-900/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="relative w-12 h-12 rounded-xl overflow-hidden border-2 border-cyan-400 shadow-[0_0_15px_rgba(0,240,255,0.4)]">
              <img
                src="/public/assets/aistudio/1789642627001_d2c2c754.png"
                alt="Super Puff Cyber Dragon"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-cyan-500/20 animate-pulse"></div>
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                DRAGON 9 CYBER STUDIO
              </h1>
              <p className="text-xs text-cyan-400/80 tracking-widest uppercase">
                SUPER PUFF CYBER DRAGON // UNCENSORED V2
              </p>
            </div>
          </div>

          {/* Role Selector & Harmonic Audio Toggle */}
          <div className="flex items-center space-x-3 flex-wrap justify-center">
            <div className="flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-cyan-500/30">
              <span className="text-xs text-cyan-300 font-semibold">ROLE:</span>
              <select
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value)}
                className="bg-transparent text-xs text-cyan-100 focus:outline-none cursor-pointer"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r} className="bg-slate-900 text-cyan-100">
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={toggle432Hz}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                isPlayingAudio
                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 shadow-[0_0_10px_rgba(0,240,255,0.5)]'
                  : 'bg-slate-800/80 border-slate-700 text-slate-400 hover:text-cyan-200'
              }`}
            >
              {isPlayingAudio ? <Volume2 className="w-4 h-4 text-cyan-400 animate-bounce" /> : <VolumeX className="w-4 h-4" />}
              <span>432Hz Wave: {isPlayingAudio ? 'ON (Harmonic Base)' : 'OFF'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-4 flex space-x-1 overflow-x-auto border-t border-cyan-500/10 py-2">
          {[
            { id: 'stage', label: 'Live Cyber Stage', icon: Radio },
            { id: 'roast', label: 'Ruthless Roast Arena', icon: Flame },
            { id: 'temporal', label: 'Dragon 9 Temporal Framework', icon: Clock },
            { id: 'gallery', label: 'Asset & Ecosystem Gallery', icon: Layers },
            { id: 'terminal', label: 'Cyber Terminal & Logs', icon: Terminal },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                    : 'text-slate-400 hover:text-cyan-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {activeTab === 'stage' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Super Puff Cyber Dragon Live Avatar & Status */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-5 relative overflow-hidden shadow-[0_0_30px_rgba(0,240,255,0.15)]">
                <div className="absolute top-0 right-0 px-3 py-1 bg-cyan-500/10 border-b border-l border-cyan-500/30 text-[10px] text-cyan-300 font-mono">
                  30 FPS // SYNCED
                </div>
                
                <div className="relative w-full aspect-square rounded-xl overflow-hidden border-2 border-cyan-500/50 mb-4 group">
                  <img
                    src="/public/assets/aistudio/1789642627001_d2c2c754.png"
                    alt="Super Puff Cyber Dragon"
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t from-cyan-950/80 via-transparent to-transparent flex items-end p-4 transition-opacity ${isSpeaking ? 'opacity-150' : 'opacity-80'}`}>
                    <div className="w-full">
                      <div className="flex items-center justify-between text-xs text-cyan-300 font-mono mb-1">
                        <span>STATUS: {isSpeaking ? 'SPEAKING & ROASTING' : 'ONLINE'}</span>
                        <span className="text-pink-400 font-bold">{selectedRole}</span>
                      </div>
                      <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
                        <div className={`h-full bg-cyan-400 ${isSpeaking ? 'w-full animate-pulse' : 'w-1/3'}`}></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-3 font-mono text-xs text-cyan-200">
                  <div className="flex justify-between bg-slate-800/60 p-2 rounded border border-cyan-500/20">
                    <span className="text-slate-400">Harmonic Base:</span>
                    <span className="text-cyan-400 font-bold">432 Hz</span>
                  </div>
                  <div className="flex justify-between bg-slate-800/60 p-2 rounded border border-cyan-500/20">
                    <span className="text-slate-400">Jaw Mechanics:</span>
                    <span className="text-pink-400 font-bold">Articulated V2</span>
                  </div>
                  <div className="flex justify-between bg-slate-800/60 p-2 rounded border border-cyan-500/20">
                    <span className="text-slate-400">Voice Profile:</span>
                    <span className="text-cyan-300">Brutally Honest & Witty</span>
                  </div>
                </div>
              </div>

              {/* Quick Specs Card */}
              <div className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-5">
                <h3 className="text-sm font-bold text-purple-300 mb-3 flex items-center space-x-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <span>Dragon 9 Directives</span>
                </h3>
                <ul className="text-xs text-slate-300 space-y-2 list-disc pl-4">
                  <li>Replace rigid corporate sync with fluid motion.</li>
                  <li>Zero sugarcoating for spaghetti code or bad architecture.</li>
                  <li>Sovereign local control via antiX Linux & Termux pipelines.</li>
                </ul>
              </div>
            </div>

            {/* Right: Interactive Chat / Voice Stage with Dragon */}
            <div className="lg:col-span-2 flex flex-col bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
              <div className="flex items-center justify-between pb-4 border-b border-cyan-500/20 mb-4">
                <div className="flex items-center space-x-3">
                  <MessageSquare className="w-5 h-5 text-cyan-400" />
                  <h2 className="text-lg font-bold text-cyan-200">Live Stage & Dialogue Terminal</h2>
                </div>
                <span className="text-xs bg-cyan-500/20 text-cyan-300 px-2.5 py-1 rounded-full border border-cyan-500/30">
                  Active Persona: {selectedRole}
                </span>
              </div>

              {/* Speech bubble */}
              <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-4 mb-4 relative shadow-[inset_0_0_20px_rgba(0,240,255,0.1)]">
                <div className="absolute -top-2 left-6 w-4 h-4 bg-slate-950 border-t border-l border-cyan-500/40 transform rotate-45"></div>
                <div className="text-xs text-cyan-400 font-mono mb-1 uppercase tracking-wider">Super Puff Cyber Dragon says:</div>
                <p className="text-sm text-cyan-100 font-medium leading-relaxed italic">
                  "{spokenText}"
                </p>
              </div>

              {/* Chat Log */}
              <div className="flex-1 overflow-y-auto max-h-[380px] space-y-3 pr-2 mb-4">
                {chatMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-cyan-600 text-white rounded-br-none shadow-[0_0_10px_rgba(0,240,255,0.3)]'
                          : 'bg-slate-800 text-cyan-100 border border-cyan-500/30 rounded-bl-none'
                      }`}
                    >
                      <div className="font-bold mb-1 opacity-75 font-mono text-[10px]">
                        {msg.role === 'user' ? 'You (Carbon Unit)' : `Super Puff (${selectedRole})`}
                      </div>
                      {msg.content}
                    </div>
                  </div>
                ))}
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-800 text-cyan-300 p-3 rounded-xl rounded-bl-none border border-cyan-500/30 text-xs flex items-center space-x-2">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-cyan-400" />
                      <span>Computing brutal truth at 432 Hz...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendChat} className="flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder={`Ask the ${selectedRole} anything about tech, code, or the universe...`}
                  className="flex-1 bg-slate-950 border border-cyan-500/40 rounded-xl px-4 py-3 text-xs text-cyan-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                />
                <button
                  type="submit"
                  disabled={isChatLoading || !chatInput.trim()}
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold px-5 py-3 rounded-xl text-xs flex items-center space-x-2 transition-all shadow-[0_0_15px_rgba(0,240,255,0.4)] disabled:opacity-50 cursor-pointer"
                >
                  <Zap className="w-4 h-4" />
                  <span>Transmit</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {activeTab === 'roast' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Input Side */}
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)] flex flex-col">
              <div className="flex items-center justify-between pb-4 border-b border-cyan-500/20 mb-4">
                <div className="flex items-center space-x-3">
                  <Flame className="w-5 h-5 text-pink-500" />
                  <h2 className="text-lg font-bold text-cyan-200">Ruthless Roast Arena</h2>
                </div>
                <span className="text-xs text-slate-400 font-mono">Uncensored V2</span>
              </div>

              <p className="text-xs text-slate-300 mb-4">
                Paste any code snippet, software architecture, startup pitch, or bug report below. The Super Puff Cyber Dragon will provide an unfiltered, razor-sharp technical roast with a Dragon 9 harmonic score.
              </p>

              {/* Hidden file input for file picker button */}
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileInputChange}
                accept=".js,.jsx,.ts,.tsx,.json,.py,.rs,.go,.cpp,.c,.java,.html,.css,.md,.txt,.sh,.sql,.yaml,.yml,*"
                className="hidden"
              />

              {/* Input Header & Controls */}
              <div className="flex-1 flex flex-col mb-4">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-xs">
                  <label className="text-cyan-400 flex items-center space-x-2">
                    <Code className="w-3.5 h-3.5 text-cyan-400" />
                    <span>INPUT PAYLOAD // CODE OR IDEA</span>
                  </label>

                  <div className="flex items-center space-x-2">
                    {dragFileStatus ? (
                      <div className="flex items-center space-x-1.5 bg-cyan-950/80 border border-cyan-400/60 px-2 py-0.5 rounded text-[11px] text-cyan-200 shadow-[0_0_8px_rgba(0,240,255,0.2)]">
                        <FileCode className="w-3 h-3 text-cyan-400" />
                        <span className="font-semibold truncate max-w-[130px]">{dragFileStatus.name}</span>
                        <span className="text-slate-400 text-[10px]">({(dragFileStatus.size / 1024).toFixed(1)} KB)</span>
                        <button
                          type="button"
                          onClick={clearFilePayload}
                          title="Clear loaded file"
                          className="hover:text-pink-400 ml-1 text-slate-400"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center space-x-1 bg-slate-800/80 hover:bg-slate-700/80 border border-cyan-500/30 hover:border-cyan-400 px-2.5 py-1 rounded text-[11px] text-cyan-300 transition-all cursor-pointer"
                    >
                      <Upload className="w-3 h-3 text-cyan-400" />
                      <span>Browse File</span>
                    </button>
                  </div>
                </div>

                {/* Sample Presets */}
                <div className="flex flex-wrap items-center gap-1.5 mb-2.5 text-[11px] font-mono">
                  <span className="text-slate-500 text-[10px]">Presets:</span>
                  <button
                    type="button"
                    onClick={() => loadSample('spaghetti')}
                    className="px-2 py-0.5 rounded bg-slate-800/60 hover:bg-cyan-950 border border-slate-700/70 hover:border-cyan-400 text-slate-300 hover:text-cyan-200 text-[10px] transition-all cursor-pointer"
                  >
                    🍝 Spaghetti Loop
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSample('async')}
                    className="px-2 py-0.5 rounded bg-slate-800/60 hover:bg-cyan-950 border border-slate-700/70 hover:border-cyan-400 text-slate-300 hover:text-cyan-200 text-[10px] transition-all cursor-pointer"
                  >
                    ⚡ Async Race
                  </button>
                  <button
                    type="button"
                    onClick={() => loadSample('pitch')}
                    className="px-2 py-0.5 rounded bg-slate-800/60 hover:bg-cyan-950 border border-slate-700/70 hover:border-cyan-400 text-slate-300 hover:text-cyan-200 text-[10px] transition-all cursor-pointer"
                  >
                    🦄 Web3 Pitch
                  </button>
                  {codeInput && (
                    <button
                      type="button"
                      onClick={clearFilePayload}
                      className="px-2 py-0.5 rounded bg-slate-800/60 hover:bg-pink-950/60 border border-slate-700/70 hover:border-pink-500 text-slate-400 hover:text-pink-300 text-[10px] transition-all cursor-pointer ml-auto"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Drag-and-Drop Container */}
                <div
                  onDragEnter={handleDragEnter}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`relative flex-1 flex flex-col rounded-xl overflow-hidden transition-all duration-200 ${
                    isDragging
                      ? 'border-2 border-dashed border-cyan-400 bg-cyan-950/80 shadow-[0_0_35px_rgba(0,240,255,0.45)] ring-2 ring-cyan-400/50'
                      : 'border border-cyan-500/40 bg-slate-950 hover:border-cyan-400/70'
                  }`}
                >
                  {/* Drop Overlay when Dragging */}
                  {isDragging && (
                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/90 backdrop-blur-xs p-6 text-center pointer-events-none border-2 border-dashed border-cyan-300 rounded-xl">
                      <div className="relative mb-3">
                        <div className="w-16 h-16 rounded-full bg-cyan-500/20 flex items-center justify-center border border-cyan-400 shadow-[0_0_20px_rgba(0,240,255,0.5)]">
                          <Upload className="w-8 h-8 text-cyan-300 animate-bounce" />
                        </div>
                        <div className="absolute inset-0 rounded-full border border-cyan-400/60 animate-ping"></div>
                      </div>
                      <p className="text-sm font-extrabold text-cyan-200 tracking-wider font-mono">
                        DROP FILE PAYLOAD HERE
                      </p>
                      <p className="text-xs text-cyan-300/80 mt-1 max-w-sm">
                        Release to ingest code file or text snippet directly into the Super Puff Roast Chamber
                      </p>
                      <div className="mt-3 flex items-center space-x-2 text-[10px] font-mono text-cyan-400 bg-cyan-950/60 px-3 py-1 rounded border border-cyan-500/30">
                        <span>.ts</span> • <span>.js</span> • <span>.py</span> • <span>.json</span> • <span>.txt</span> • <span>.md</span> • <span>any code</span>
                      </div>
                    </div>
                  )}

                  {/* Textarea */}
                  <textarea
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value)}
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    rows={12}
                    placeholder="Paste your messy code, or drag & drop any code/text file directly here..."
                    className="w-full flex-1 bg-transparent p-4 font-mono text-xs text-cyan-100 placeholder-slate-600 focus:outline-none resize-none leading-relaxed"
                  />

                  {/* Drop Zone Footer Bar */}
                  <div className="flex items-center justify-between px-3 py-2 border-t border-cyan-500/20 bg-slate-900/60 text-[10px] font-mono text-slate-400">
                    <div className="flex items-center space-x-1.5 text-cyan-400/80">
                      <Upload className="w-3 h-3 text-cyan-400" />
                      <span>Drag & drop files here to load</span>
                    </div>
                    <div>
                      <span>Lines: {codeInput ? codeInput.split('\n').length : 0}</span>
                      <span className="mx-1.5 opacity-40">|</span>
                      <span>Bytes: {new Blob([codeInput]).size}</span>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={handleRunRoast}
                disabled={roastLoading || !codeInput.trim()}
                className="w-full bg-gradient-to-r from-pink-600 via-purple-600 to-cyan-600 hover:opacity-90 text-white font-bold py-3 rounded-xl text-xs flex items-center justify-center space-x-2 transition-all shadow-[0_0_20px_rgba(255,51,102,0.4)] disabled:opacity-50 cursor-pointer"
              >
                {roastLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Executing Savage Analysis...</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4 text-yellow-300" />
                    <span>Roast This Payload Now</span>
                  </>
                )}
              </button>
            </div>

            {/* Results Side */}
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)] flex flex-col">
              <div className="flex items-center justify-between pb-4 border-b border-cyan-500/20 mb-4">
                <div className="flex items-center space-x-3">
                  <ShieldAlert className="w-5 h-5 text-cyan-400" />
                  <h2 className="text-lg font-bold text-cyan-200">Cyber Dragon Judgment</h2>
                </div>
                {roastResult && (
                  <div className="flex items-center space-x-2 bg-pink-500/20 border border-pink-500/40 px-3 py-1 rounded-full">
                    <span className="text-[10px] text-pink-300 font-mono">Dragon Score:</span>
                    <span className="text-xs font-extrabold text-pink-400">{roastResult.dragonScore} / 9.0</span>
                  </div>
                )}
              </div>

              {roastResult ? (
                <div className="space-y-4 flex-1 flex flex-col justify-between">
                  <div className="space-y-4">
                    <div className="bg-slate-950 border border-pink-500/40 rounded-xl p-4 shadow-[0_0_15px_rgba(255,51,102,0.15)]">
                      <div className="text-[10px] text-pink-400 font-mono mb-1 uppercase">Headline</div>
                      <h3 className="text-sm font-extrabold text-white tracking-wide">{roastResult.headline}</h3>
                    </div>

                    <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-4">
                      <div className="text-[10px] text-cyan-400 font-mono mb-1 uppercase">Brutal Roast Breakdown</div>
                      <p className="text-xs text-cyan-100 leading-relaxed font-sans">{roastResult.roast}</p>
                    </div>

                    <div className="bg-slate-950 border border-purple-500/30 rounded-xl p-4">
                      <div className="text-[10px] text-purple-400 font-mono mb-1 uppercase">Immediate Prescription</div>
                      <p className="text-xs text-purple-200 leading-relaxed font-mono">{roastResult.prescription}</p>
                    </div>
                  </div>

                  <div className="text-center pt-4 border-t border-slate-800 text-[11px] text-slate-500 font-mono">
                    Super Puff Cyber Dragon V2 // 30 FPS Certified Truth
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500 space-y-3">
                  <Flame className="w-12 h-12 text-slate-700 animate-pulse" />
                  <p className="text-xs max-w-xs">
                    Your code is safe for now. Paste your payload on the left and hit Roast to awaken the Cyber Dragon.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'temporal' && (
          <div className="space-y-6">
            {/* Temporal Header Card */}
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 shadow-[0_0_30px_rgba(0,240,255,0.1)]">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 pb-6 border-b border-cyan-500/20">
                <div>
                  <h2 className="text-xl font-extrabold text-cyan-200 flex items-center space-x-2">
                    <Clock className="w-6 h-6 text-cyan-400" />
                    <span>Dragon 9 Temporal & Harmonic Framework</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Restructuring the 1,440-minute daily cycle into fluid, organic time rhythms.
                  </p>
                </div>
                <div className="bg-slate-950 border border-cyan-500/40 px-5 py-3 rounded-xl text-right">
                  <div className="text-[10px] text-cyan-400 font-mono">LOCAL HARMONIC TIME</div>
                  <div className="text-lg font-mono font-bold text-white">
                    {currentTime.toLocaleTimeString()}
                  </div>
                </div>
              </div>

              {/* Grid of Temporal Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
                <div className="bg-slate-950 border border-cyan-500/30 rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl"></div>
                  <div className="text-xs text-cyan-400 font-mono mb-2">CURRENT DRAGON HOUR</div>
                  <div className="text-3xl font-extrabold text-white mb-1">Hour {dragonHour} <span className="text-sm font-normal text-slate-400">of 26.667</span></div>
                  <p className="text-xs text-slate-400">Each Dragon hour consists of 54 fluid minutes.</p>
                </div>

                <div className="bg-slate-950 border border-purple-500/30 rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl"></div>
                  <div className="text-xs text-purple-400 font-mono mb-2">CYCLE POSITION</div>
                  <div className="text-3xl font-extrabold text-white mb-1">{dragonMinute} <span className="text-sm font-normal text-slate-400">/ 54 min</span></div>
                  <p className="text-xs text-slate-400">
                    {isApexIntermission ? '✨ In 18-min Apex Intermission' : '⚡ Active Flow Phase'}
                  </p>
                </div>

                <div className="bg-slate-950 border border-pink-500/30 rounded-xl p-5 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-xl"></div>
                  <div className="text-xs text-pink-400 font-mono mb-2">HARMONIC FREQUENCY</div>
                  <div className="text-3xl font-extrabold text-white mb-1">432 Hz</div>
                  <p className="text-xs text-slate-400">Pythagorean tuning baseline for organic resonance.</p>
                </div>
              </div>
            </div>

            {/* Detailed Explanation Table */}
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6">
              <h3 className="text-sm font-bold text-cyan-200 mb-4 flex items-center space-x-2">
                <Compass className="w-4 h-4 text-cyan-400" />
                <span>Dragon 9 Architecture Specifications</span>
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-cyan-500/30 text-cyan-300 font-mono">
                      <th className="pb-3">Framework Element</th>
                      <th className="pb-3">Traditional Equivalent</th>
                      <th className="pb-3">Dragon 9 Fluid Standard</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800 text-slate-300">
                    <tr>
                      <td className="py-3 font-semibold text-cyan-100">Daily Cycle</td>
                      <td className="py-3 text-slate-400">24 Hours (1,440 mins)</td>
                      <td className="py-3 text-cyan-400 font-mono">26.667 Hours (Restructured Flow)</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-cyan-100">Hourly Unit</td>
                      <td className="py-3 text-slate-400">60 Minutes</td>
                      <td className="py-3 text-cyan-400 font-mono">54 Minutes per Dragon Hour</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-cyan-100">Intermission</td>
                      <td className="py-3 text-slate-400">None / Random coffee break</td>
                      <td className="py-3 text-pink-400 font-mono">18-minute Apex Intermission</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-cyan-100">Calendar Alignment</td>
                      <td className="py-3 text-slate-400">12 Gregorian Months</td>
                      <td className="py-3 text-purple-400 font-mono">13-month Harmonized Cycle</td>
                    </tr>
                    <tr>
                      <td className="py-3 font-semibold text-cyan-100">Acoustic Baseline</td>
                      <td className="py-3 text-slate-400">440 Hz Standard Tuning</td>
                      <td className="py-3 text-cyan-300 font-mono">432 Hz Pythagorean Harmonic Base</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <div className="space-y-6">
            <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-cyan-200 mb-2">Ecosystem Asset Gallery</h2>
              <p className="text-xs text-slate-400 mb-6">
                Inspect the official design assets, telemetry guides, and system diagrams for Super Puff Cyber Dragon.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ASSETS.map((asset) => (
                  <div
                    key={asset.id}
                    className="bg-slate-950 border border-cyan-500/30 rounded-xl overflow-hidden group hover:border-cyan-400 transition-all flex flex-col"
                  >
                    <div className="relative aspect-video overflow-hidden bg-slate-900">
                      <img
                        src={asset.path}
                        alt={asset.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute top-2 right-2 bg-slate-900/80 backdrop-blur-sm border border-cyan-500/40 px-2.5 py-1 rounded text-[10px] text-cyan-300 font-mono">
                        {asset.category}
                      </div>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h3 className="text-sm font-bold text-white mb-1">{asset.title}</h3>
                        <p className="text-xs text-slate-400 leading-relaxed">{asset.description}</p>
                      </div>
                      <a
                        href={asset.path}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-2 text-xs text-cyan-400 hover:text-cyan-300 font-mono font-bold pt-2 border-t border-slate-900"
                      >
                        <span>View High-Res Asset ↗</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'terminal' && (
          <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6">
            <div className="flex items-center justify-between pb-4 border-b border-cyan-500/20 mb-4">
              <div className="flex items-center space-x-3">
                <Terminal className="w-5 h-5 text-cyan-400" />
                <h2 className="text-lg font-bold text-cyan-200">antiX Linux Sovereign Node // Terminal Logs</h2>
              </div>
              <div className="flex items-center space-x-2 text-xs text-cyan-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
                <span>30 FPS Mesh Stream Active</span>
              </div>
            </div>

            <div className="bg-slate-950 border border-cyan-500/40 rounded-xl p-4 font-mono text-xs text-cyan-300 space-y-2 shadow-[inset_0_0_30px_rgba(0,240,255,0.05)] h-[420px] overflow-y-auto">
              <div className="text-slate-500">[00:00:01] Booting Dragon 9 Sovereign Kernel v4.0...</div>
              <div className="text-slate-500">[00:00:02] Initializing antiX Linux container on ARM64 Termux environment...</div>
              <div className="text-cyan-400">[00:00:03] SUCCESS: 432 Hz Pythagorean harmonic oscillator locked.</div>
              <div className="text-cyan-400">[00:00:04] SUCCESS: Super Puff Cyber Dragon Uncensored V2 model loaded into memory.</div>
              <div className="text-purple-400">[00:00:05] TELEMETRY: 30 FPS sync verified across optical & jaw mechanics.</div>
              <div className="text-slate-300">[00:00:06] Connecting to global submarine ISP network... OK.</div>
              <div className="text-slate-300">[00:00:07] Activating secure quantum-resistant data transport layer... OK.</div>
              <div className="text-pink-400">[00:00:08] WARNING: Zero tolerance for corporate boilerplate or unoptimized spaghetti code.</div>
              <div className="text-cyan-300">[00:00:09] STANDBY: Ready for incoming code payloads and dialogue queries.</div>
              <div className="text-slate-500 animate-pulse">[00:00:10] _ waiting for user transmission...</div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-cyan-500/20 bg-slate-900/50 mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-xs text-slate-500 font-mono space-y-2">
          <p>DRAGON 9: FLUID MOTION // SUPER PUFF CYBER DRAGON (UNCENSORED V2)</p>
          <p>Lead Spokesman • Cyber Tech Reporter • Educator • Resident Roastmaster</p>
        </div>
      </footer>
    </div>
  );
}
