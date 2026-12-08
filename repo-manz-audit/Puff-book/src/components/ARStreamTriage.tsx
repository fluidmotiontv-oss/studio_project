import React, { useState, useEffect } from 'react';
import { Radio, Glasses, Tv, Eye, Sparkles, CheckCircle2, Volume2, ShieldAlert, Cpu } from 'lucide-react';
import { audioEngine } from '../utils/audioEngine';

interface Channel {
  id: number;
  name: string;
  category: string;
  status: 'LIVE' | 'STANDBY' | 'SYNCING';
  viewers: number;
  summary: string;
}

const CHANNELS: Channel[] = [
  { id: 1, name: 'Dragon 9 Synchronise Time', category: 'Temporal Physics', status: 'LIVE', viewers: 1420, summary: 'Real-time quantum clock pulse across antiX Linux sovereign nodes.' },
  { id: 2, name: 'Sovereign Art Ledger Proofs', category: 'Verifiable Media', status: 'LIVE', viewers: 890, summary: 'Broadcasting unique cryptographic signatures for every colored page.' },
  { id: 3, name: 'Free Speech Street Reporter Alpha', category: 'Decentralized Press', status: 'LIVE', viewers: 3120, summary: 'Live Kiwi augmented reality commentary from street reporters wearing smart glasses.' },
  { id: 4, name: 'Molecular Mechanics & Sacred Lab', category: 'Quantum Science', status: 'LIVE', viewers: 670, summary: 'Interactive simulations of overlapping lotus wheels & molecular engines.' },
  { id: 5, name: 'Lotus Nexus 528Hz Sound Healing', category: 'Harmonic Audio', status: 'LIVE', viewers: 2450, summary: 'Continuous Solfeggio acoustic resonance and flower piano chimes.' },
  { id: 6, name: 'Fluid Motion Mesh ISP Backbone', category: 'Sovereign Net', status: 'LIVE', viewers: 1105, summary: 'Decentralized peer-to-peer tunnels without corporate gatekeepers.' },
  { id: 7, name: 'Kiwi Humour Comedy & Dragon Tales', category: 'Cultural Satire', status: 'LIVE', viewers: 4210, summary: 'Super Puff roasting logical fallacies with no-filter Kiwi wit.' },
  { id: 8, name: 'Young Creators Coloring Showcase', category: 'Children & Community', status: 'LIVE', viewers: 1840, summary: 'Celebrating custom 5-page printable books colored by kids worldwide.' },
  { id: 9, name: 'Sovereign Master Broadcast Triage', category: 'Triage Core', status: 'LIVE', viewers: 5600, summary: 'Triage hub routing smart glasses street feeds to verified channels.' },
];

const KIWI_COMMENTARY_SAMPLES = [
  "Kia ora team! Smart glasses AR lens tracking 528Hz harmonic resonance on the pavement. Sweet as!",
  "Oi! Free speech sensor is pegged at 100%! No censorship detected in this sovereign quadrant, bro.",
  "Super Puff spotted overhead spitting plasma sparks at the corporate telecommunication tower. Chur!",
  "Street reporter checking in: Kids are coloring molecular machines on the sidewalk and verifying hashes on the mesh.",
  "Warning: High levels of critical thinking detected. Strawman fallacy intercepted and vaporized in the arena!",
];

export const ARStreamTriage: React.FC = () => {
  const [selectedChannelId, setSelectedChannelId] = useState<number>(3);
  const [arActive, setArActive] = useState<boolean>(true);
  const [commentaryIndex, setCommentaryIndex] = useState<number>(0);
  const [isRouting, setIsRouting] = useState<boolean>(false);
  const [routeSuccessMessage, setRouteSuccessMessage] = useState<string>('');

  useEffect(() => {
    const timer = setInterval(() => {
      setCommentaryIndex((prev) => (prev + 1) % KIWI_COMMENTARY_SAMPLES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  const handleTriageFeed = (channelId: number) => {
    audioEngine.playPlasmaBlast();
    setIsRouting(true);
    setTimeout(() => {
      setIsRouting(false);
      setSelectedChannelId(channelId);
      setRouteSuccessMessage(`Street Reporter AR Feed successfully routed to Channel ${channelId}: ${CHANNELS[channelId - 1].name}!`);
      setTimeout(() => setRouteSuccessMessage(''), 4000);
    }, 800);
  };

  const currentChannel = CHANNELS.find((c) => c.id === selectedChannelId) || CHANNELS[2];

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-cyan-500/20 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-cyan-500/20 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Glasses className="w-6 h-6 text-cyan-400" />
            <h2 className="text-xl font-bold text-slate-100 font-['Fredoka']">
              Smart Glasses AR Commentary & 9-Channel Triage
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded border border-cyan-800">
              Sovereign Mesh Broadcast
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Live augmented reality HUD for street reporters with witty Kiwi humour commentary, feeding directly into the 9 Sovereign Mesh channels after real-time triage.
          </p>
        </div>

        <button
          onClick={() => setArActive(!arActive)}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 border transition-all ${
            arActive
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-lg shadow-cyan-500/20'
              : 'bg-slate-900 text-slate-500 border-slate-800'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>{arActive ? 'AR Smart HUD: ACTIVE' : 'AR Smart HUD: OFF'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Smart Glasses Viewport Simulation */}
        <div className="lg:col-span-7 relative h-[420px] bg-slate-950 rounded-2xl overflow-hidden border-2 border-cyan-500/40 shadow-2xl flex flex-col justify-between p-4 font-mono select-none">
          {/* Cyberpunk Grid Background */}
          <div className="absolute inset-0 bg-[radial-gradient(#0891b2_1px,transparent_1px)] [background-size:20px_20px] opacity-20 pointer-events-none" />

          {/* AR Smart Glasses HUD Overlay Elements */}
          {arActive && (
            <>
              {/* Top AR Bar */}
              <div className="flex items-center justify-between text-[11px] text-cyan-400 z-10">
                <div className="flex items-center space-x-2 bg-slate-900/90 px-3 py-1 rounded-lg border border-cyan-500/30">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>KIWI AR LENS v9.4 // REC</span>
                </div>
                <div className="flex items-center space-x-3 bg-slate-900/90 px-3 py-1 rounded-lg border border-cyan-500/30">
                  <span>TIME: DRAGON 9 SYNC</span>
                  <span>BATTERY: 98%</span>
                </div>
              </div>

              {/* Center AR Crosshair & Free Speech Telemetry */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
                <div className="relative w-36 h-36 border border-cyan-500/30 rounded-full flex items-center justify-center animate-spin-slow">
                  <div className="w-28 h-28 border border-dashed border-rose-500/40 rounded-full" />
                  <div className="absolute top-0 w-1 h-3 bg-cyan-400" />
                  <div className="absolute bottom-0 w-1 h-3 bg-cyan-400" />
                  <div className="absolute left-0 w-3 h-1 bg-cyan-400" />
                  <div className="absolute right-0 w-3 h-1 bg-cyan-400" />
                </div>
                <span className="text-[10px] text-emerald-400 bg-slate-950/80 px-2 py-0.5 rounded mt-2 border border-emerald-500/30">
                  ★ FREE SPEECH INTEGRITY: 100% (SOVEREIGN) ★
                </span>
                <span className="text-[9px] text-cyan-300 mt-1">
                  TARGET: Mesh Node #09 • Latency: 1.2ms
                </span>
              </div>

              {/* Bottom Kiwi Commentary Ticker */}
              <div className="z-10 bg-slate-900/90 backdrop-blur-md p-3.5 rounded-xl border border-cyan-500/40">
                <div className="flex items-center space-x-2 text-rose-400 text-xs font-bold mb-1">
                  <span className="text-base">🎙️</span>
                  <span>LIVE KIWI HUMOUR COMMENTARY:</span>
                </div>
                <p className="text-xs text-slate-100 font-sans leading-relaxed">
                  "{KIWI_COMMENTARY_SAMPLES[commentaryIndex]}"
                </p>
                <div className="flex items-center justify-between mt-2 pt-1 border-t border-slate-800 text-[10px] text-slate-400">
                  <span>FEED: Street Reporter Alpha</span>
                  <span className="text-cyan-300 font-bold">TRIAGE ROUTE: CH-0{currentChannel.id}</span>
                </div>
              </div>
            </>
          )}

          {!arActive && (
            <div className="h-full flex items-center justify-center text-slate-600 font-sans text-xs">
              Smart Glasses HUD in standby mode. Click 'ACTIVE' to engage visual telemetry.
            </div>
          )}
        </div>

        {/* Right: The 9-Channel Triage Switcher */}
        <div className="lg:col-span-5 flex flex-col space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
              The 9 Sovereign Channels (Triage Switchboard)
            </span>
            <span className="text-[10px] text-slate-400 font-mono">Select to Triage</span>
          </div>

          {routeSuccessMessage && (
            <div className="p-3 bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs rounded-xl flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{routeSuccessMessage}</span>
            </div>
          )}

          <div className="max-h-[360px] overflow-y-auto space-y-2 pr-1">
            {CHANNELS.map((ch) => {
              const isSelected = selectedChannelId === ch.id;
              return (
                <div
                  key={ch.id}
                  onClick={() => handleTriageFeed(ch.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-950 to-slate-900 border-cyan-400 shadow-md shadow-cyan-500/20'
                      : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <span className="w-7 h-7 rounded-lg bg-slate-900 border border-slate-700 flex items-center justify-center text-xs font-mono font-bold text-cyan-400 shrink-0">
                      {ch.id}
                    </span>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-slate-200">{ch.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 line-clamp-1">{ch.summary}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end shrink-0 ml-2">
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">
                      ● {ch.status}
                    </span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {ch.viewers} peers
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
