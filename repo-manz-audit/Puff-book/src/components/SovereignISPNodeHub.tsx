import React, { useState, useEffect } from 'react';
import { ColoringBook, SovereignLicense, ISPNodeConfig, PlayToEarnProgress } from '../types';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  Server,
  Radio,
  Zap,
  ShieldCheck,
  Download,
  Copy,
  CheckCircle2,
  Users,
  Gift,
  Key,
  Globe,
  Terminal,
  Activity,
  Sparkles,
  Lock,
  ArrowRight,
  RefreshCw,
  Coins,
  Cpu,
} from 'lucide-react';

interface SovereignISPNodeHubProps {
  book: ColoringBook;
  onApplyLicense: (tier: 'single_creator' | 'group_share' | 'play_to_earn_gift', key: string) => void;
}

export const SovereignISPNodeHub: React.FC<SovereignISPNodeHubProps> = ({
  book,
  onApplyLicense,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'licenses' | 'servernode' | 'play_to_earn'>('licenses');
  const [groupSeats, setGroupSeats] = useState<number>(5);
  const [copiedScript, setCopiedScript] = useState<boolean>(false);
  const [browserNodeActive, setBrowserNodeActive] = useState<boolean>(true);
  const [simulatedPing, setSimulatedPing] = useState<number>(1.2);

  // Play to earn state
  const [p2eProgress, setP2EProgress] = useState<PlayToEarnProgress>(() => {
    // Check if pages are colored
    const coloredCount = book.pages.filter((p) => p.coloredDataUrl).length;
    const initialSparks = 85 + coloredCount * 25;
    return {
      creatorSparks: initialSparks,
      pagesColoredCount: coloredCount,
      customAssetsCreatedCount: 3,
      debatesWonCount: 1,
      freeGiftingLicensesAvailable: initialSparks >= 100 ? 1 : 0,
    };
  });

  const [activeLicenseKey, setActiveLicenseKey] = useState<string>(
    book.licenseKey || 'D9-SOV-9904-7712'
  );
  const [activatedTier, setActivatedTier] = useState<string>(
    book.licenseTier || 'single_creator'
  );
  const [successBanner, setSuccessBanner] = useState<string>('');

  // Node telemetry live simulation
  const [nodeConfig, setNodeConfig] = useState<ISPNodeConfig>({
    nodeId: 'antiX-Node-D9-Auckland',
    antiXHostname: 'mesh-sovereign-node9.local',
    ipAddress: '10.9.0.42 (Mesh VPN)',
    tunnelDomain: 'mesh.sovereign.dragon9.network',
    encryptionProtocol: 'Quantum-Resistant Falcon-512 + WireGuard',
    status: 'ONLINE_ACTIVE',
    latencyMs: 1.2,
    connectedPeersCount: 9,
    consensusHeight: 904229,
    bandwidthUsageMb: 142.8,
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setSimulatedPing(Number((1.0 + Math.random() * 0.5).toFixed(1)));
      setNodeConfig((prev) => ({
        ...prev,
        consensusHeight: prev.consensusHeight + 1,
        latencyMs: Number((1.0 + Math.random() * 0.4).toFixed(1)),
      }));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // One-click install script for antiX Linux & ServerNode
  const oneClickScript = `curl -sL https://sovereign.dragon9.network/setup.sh | sudo bash -s -- --node-id "${nodeConfig.nodeId}" --license "${activeLicenseKey}" --channel 9`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(oneClickScript);
    setCopiedScript(true);
    audioEngine.playBubblePop();
    setTimeout(() => setCopiedScript(false), 2500);
  };

  const handleDownloadNodeConfig = () => {
    audioEngine.playPlasmaBlast();
    const configContent = `#!/bin/bash
# ==============================================================================
# DRAGON 9 SOVEREIGN SERVERNODE & ISP MESH INSTALLER (antiX Linux / Debian)
# Philosophy: One-Click, Zero Corporate Lock-In, Quantum-Resistant Tunnels
# ==============================================================================
NODE_ID="${nodeConfig.nodeId}"
LICENSE_KEY="${activeLicenseKey}"
CREATOR="${book.childName}"
TUNNEL_DOMAIN="${nodeConfig.tunnelDomain}"
ENCRYPTION="Falcon-512+Ed25519"
TIME_SYNC="Dragon9-Synchronised-Pulse"

echo "[1/4] Initializing Sovereign antiX Linux Node: $NODE_ID..."
echo "[2/4] Binding Cloudflare Quantum Tunnel to $TUNNEL_DOMAIN..."
echo "[3/4] Registering Creative Ledger Asset Proof for $CREATOR..."
echo "[4/4] Sovereign ISP Mesh Connected. Channel 1-9 Triage Activated! Chur!"
`;
    const blob = new Blob([configContent], { type: 'text/x-shellscript' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dragon9_sovereign_servernode_setup.sh`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Purchase / Activate $9 Single Creator License
  const handleActivateSingle = () => {
    audioEngine.playPlasmaBlast();
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    const newKey = `D9-SOV-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
    setActiveLicenseKey(newKey);
    setActivatedTier('single_creator');
    onApplyLicense('single_creator', newKey);
    setSuccessBanner('★ $9 Sovereign Creator License Activated! Full 3D WebGL and Ledger Rights Verified.');
    setTimeout(() => setSuccessBanner(''), 4500);
  };

  // Purchase / Activate $3 Group Share License
  const handleActivateGroup = () => {
    audioEngine.playPlasmaBlast();
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.5 } });
    const newKey = `D9-GRP-${groupSeats}SEATS-${Math.floor(1000 + Math.random() * 9000)}`;
    setActiveLicenseKey(newKey);
    setActivatedTier('group_share');
    onApplyLicense('group_share', newKey);
    setSuccessBanner(`★ $3 Group Share Pack Activated (${groupSeats} seats = $${groupSeats * 3})! Ready for classroom & family mesh sharing.`);
    setTimeout(() => setSuccessBanner(''), 4500);
  };

  // Claim Free Gifting License with Earned Sparks (Play-to-Earn)
  const handleClaimEarnedLicense = () => {
    if (p2eProgress.creatorSparks < 100) return;
    audioEngine.playPlasmaBlast();
    confetti({ particleCount: 100, spread: 90, origin: { y: 0.4 } });

    const freeKey = `D9-GIFT-EARNED-${Math.floor(1000 + Math.random() * 9000)}`;
    setP2EProgress((prev) => ({
      ...prev,
      creatorSparks: prev.creatorSparks - 100,
      freeGiftingLicensesAvailable: prev.freeGiftingLicensesAvailable + 1,
    }));
    setActiveLicenseKey(freeKey);
    setActivatedTier('play_to_earn_gift');
    onApplyLicense('play_to_earn_gift', freeKey);
    setSuccessBanner('★ Congratulations! You earned a FREE $9 Gifting License by creating assets! Pass it forward!');
    setTimeout(() => setSuccessBanner(''), 5000);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-amber-500/20 shadow-2xl space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-amber-500/20 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-500 to-cyan-500 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-amber-500/30">
              ⚡
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 font-['Fredoka']">
              Sovereign Licenses, Easy ISP & ServerNode Setup
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            $9 Single Creator License, Play-to-Earn Gifting Licenses (make assets to unlock free gifts), or $3 Group Share packs. Includes our 1-click sovereign servernode and mesh ISP connector.
          </p>
        </div>

        {/* Live Active License Badge */}
        <div className="bg-slate-950/90 px-4 py-2 rounded-2xl border border-amber-500/40 flex items-center space-x-3">
          <Key className="w-5 h-5 text-amber-400" />
          <div>
            <span className="text-[10px] font-mono text-slate-400 block uppercase">
              Active Sovereign License:
            </span>
            <span className="text-xs font-mono font-bold text-amber-300">
              {activeLicenseKey}
            </span>
          </div>
          <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
            {activatedTier === 'single_creator' ? '$9 SINGLE' : activatedTier === 'group_share' ? '$3 GROUP' : 'EARNED GIFT'}
          </span>
        </div>
      </div>

      {successBanner && (
        <div className="p-4 bg-gradient-to-r from-emerald-950 to-teal-950 border-2 border-emerald-400 text-emerald-200 text-xs rounded-2xl flex items-center space-x-3 shadow-xl">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="font-bold">{successBanner}</span>
        </div>
      )}

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveSubTab('licenses')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'licenses'
              ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          💳 $9 License & $3 Group Share
        </button>

        <button
          onClick={() => setActiveSubTab('play_to_earn')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'play_to_earn'
              ? 'bg-gradient-to-r from-rose-500 to-amber-400 text-white shadow-md'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Coins className="w-3.5 h-3.5 text-yellow-300" />
          <span>Play-to-Earn Gifting Forge ({p2eProgress.creatorSparks} Sparks)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('servernode')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeSubTab === 'servernode'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Server className="w-3.5 h-3.5" />
          <span>1-Click Sovereign ServerNode & ISP Setup</span>
        </button>
      </div>

      {/* TAB 1: LICENSES ($9 SINGLE VS $3 GROUP SHARE) */}
      {activeSubTab === 'licenses' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: $9 Single Creator License */}
          <div className="bg-slate-950/80 p-6 rounded-3xl border-2 border-amber-400/40 relative flex flex-col justify-between space-y-5 shadow-2xl">
            <div className="absolute -top-3 right-6 bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
              POPULAR SOVEREIGN CHOICE
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <h3 className="text-xl font-black text-slate-100 font-['Fredoka']">
                  Single Creator License
                </h3>
                <span className="text-3xl font-black font-['Fredoka'] text-amber-400">
                  $9 <span className="text-xs font-mono text-slate-400 font-normal">/ licence</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Full individual creator rights. Generates 5 distinct printable thick-line coloring pages, personalized cover, 3D WebGL bundle, and verifiable blockchain ledger ownership.
              </p>

              <div className="space-y-2.5 text-xs text-slate-300 font-sans">
                {[
                  '100% Unique Blockchain Ledger Provenance & SHA-256 Hash',
                  'Download Combined 5-Page Printable PDF (A4 / Letter)',
                  'Standalone 3D WebGL Capsule (.html) Named for Your Child',
                  'Gemini 3 Pro Image AI Generation (1K, 2K & 4K options)',
                  'Includes 1-Click Sovereign antiX Linux ServerNode Setup Script',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleActivateSingle}
              className="w-full py-3.5 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 font-black text-xs rounded-2xl shadow-xl shadow-amber-500/25 flex items-center justify-center space-x-2 transition-all active:scale-98"
            >
              <Zap className="w-4 h-4" />
              <span>Claim / Activate $9 Single Creator License</span>
            </button>
          </div>

          {/* Card 2: $3 Group Share Community Pack */}
          <div className="bg-slate-950/80 p-6 rounded-3xl border-2 border-cyan-400/40 relative flex flex-col justify-between space-y-5 shadow-2xl">
            <div className="absolute -top-3 right-6 bg-cyan-500 text-slate-950 font-black text-[10px] px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
              COLLABORATIVE VALUE PACK
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-2">
                <h3 className="text-xl font-black text-slate-100 font-['Fredoka']">
                  Group Share Pack
                </h3>
                <span className="text-3xl font-black font-['Fredoka'] text-cyan-400">
                  $3 <span className="text-xs font-mono text-slate-400 font-normal">/ seat</span>
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed mb-4">
                Designed for families, classrooms, art circles, and street reporter teams. Share creative assets collaboratively and distribute peer licenses across the mesh.
              </p>

              {/* Seat Slider */}
              <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-1.5 mb-4">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-400">Group Seats Needed:</span>
                  <span className="text-cyan-300 font-bold">{groupSeats} Seats (${groupSeats * 3} Total)</span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="20"
                  value={groupSeats}
                  onChange={(e) => setGroupSeats(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>

              <div className="space-y-2.5 text-xs text-slate-300 font-sans">
                {[
                  `Includes ${groupSeats} Individual Gifting Licenses ($3 each)`,
                  'Collaborative Mesh Peer Asset Synchronization',
                  'Shared antiX ServerNode Access for the Whole Group',
                  'Kids & Students can remix and build on each other’s coloring pages',
                  'Ideal for Classrooms, Grandparent Family Pods & Scouts',
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleActivateGroup}
              className="w-full py-3.5 bg-gradient-to-r from-cyan-500 via-teal-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-950 font-black text-xs rounded-2xl shadow-xl shadow-cyan-500/25 flex items-center justify-center space-x-2 transition-all active:scale-98"
            >
              <Users className="w-4 h-4" />
              <span>Activate Group Share Pack (${groupSeats * 3} for {groupSeats} Seats)</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: PLAY-TO-EARN GIFTING LICENSES (EARN BY MAKING) */}
      {activeSubTab === 'play_to_earn' && (
        <div className="space-y-6">
          <div className="bg-slate-950/80 p-6 rounded-3xl border border-rose-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="flex items-center space-x-2">
                <span className="text-2xl">⚡</span>
                <h3 className="text-lg font-bold text-slate-100 font-['Fredoka']">
                  Play-to-Earn: Make Assets & Unlock Free $9 Gifting Licenses
                </h3>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                We believe creative engagement should be rewarded. When children and creators color pages, design custom assets, or exercise critical thinking in the Ruthless Logic Arena, they earn <span className="text-amber-400 font-bold">Creator Sparks</span>. 100 Sparks unlocks a full free $9 Gifting License to pass forward!
              </p>
            </div>

            {/* Sparks Meter */}
            <div className="bg-slate-900 p-5 rounded-2xl border border-amber-500/40 text-center min-w-[200px]">
              <span className="text-[10px] font-mono text-slate-400 block uppercase">
                Your Creator Sparks:
              </span>
              <span className="text-4xl font-black font-['Fredoka'] text-amber-400 my-1 block">
                {p2eProgress.creatorSparks} / 100
              </span>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mt-2">
                <div
                  className="bg-gradient-to-r from-amber-400 to-rose-500 h-full transition-all duration-500"
                  style={{ width: `${Math.min(100, p2eProgress.creatorSparks)}%` }}
                />
              </div>
              <span className="text-[10px] font-mono text-cyan-300 mt-2 block">
                {p2eProgress.creatorSparks >= 100
                  ? '★ 1 FREE $9 LICENSE READY TO CLAIM!'
                  : `${100 - p2eProgress.creatorSparks} sparks needed for next gift license`}
              </span>
            </div>
          </div>

          {/* Ways to Earn Sparks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs font-mono font-bold text-amber-400">+25 Sparks</span>
              <h4 className="text-xs font-bold text-slate-200">Color a Complete Page</h4>
              <p className="text-[11px] text-slate-400">Paint with brush, flood fill, or neon plasma in the studio.</p>
            </div>

            <div className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs font-mono font-bold text-rose-400">+50 Sparks</span>
              <h4 className="text-xs font-bold text-slate-200">Win Logic Arena Debate</h4>
              <p className="text-[11px] text-slate-400">Stress-test reasoning with Super Puff and spot fallacies.</p>
            </div>

            <div className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs font-mono font-bold text-cyan-400">+35 Sparks</span>
              <h4 className="text-xs font-bold text-slate-200">Synthesize 4K AI Line Art</h4>
              <p className="text-[11px] text-slate-400">Use gemini-3-pro-image-preview at 4K resolution.</p>
            </div>

            <div className="p-4 bg-slate-950/70 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs font-mono font-bold text-emerald-400">+15 Sparks</span>
              <h4 className="text-xs font-bold text-slate-200">Play Lotus Nexus Chimes</h4>
              <p className="text-[11px] text-slate-400">Engage with 528Hz Solfeggio acoustic resonance.</p>
            </div>
          </div>

          <div className="flex justify-center pt-2">
            <button
              onClick={handleClaimEarnedLicense}
              disabled={p2eProgress.creatorSparks < 100}
              className="px-6 py-3.5 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 disabled:opacity-40 text-white font-black text-xs rounded-2xl shadow-xl flex items-center space-x-2 transition-all"
            >
              <Gift className="w-4 h-4" />
              <span>Claim Free $9 Gifting License & Keep Cycle Going</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: ONE-CLICK SOVEREIGN SERVERNODE & ISP SETUP */}
      {activeSubTab === 'servernode' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: 1-Click Terminal & Script Setup */}
            <div className="lg:col-span-7 bg-slate-950/90 p-6 rounded-3xl border border-cyan-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Terminal className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-slate-100 font-mono">
                    1-Click Sovereign Node Philosophy (antiX Linux / Bash)
                  </h3>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded border border-cyan-800">
                  ZERO TELEMETRY
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed font-sans">
                Run this single command on any local antiX Linux machine, Raspberry Pi, VPS, or laptop to join the Dragon 9 sovereign mesh network with encrypted Cloudflare tunnel.
              </p>

              {/* Terminal Code Snippet Box */}
              <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 relative font-mono text-xs text-cyan-300 overflow-x-auto">
                <code>{oneClickScript}</code>
                <button
                  onClick={handleCopyScript}
                  className="absolute top-3 right-3 p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs flex items-center space-x-1"
                  title="Copy command"
                >
                  {copiedScript ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedScript ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* Download standalone .sh script */}
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-slate-400 font-sans">
                  Prefer a standalone shell script?
                </span>
                <button
                  onClick={handleDownloadNodeConfig}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-bold flex items-center space-x-2 active:scale-95 transition-all"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download .sh Setup Script</span>
                </button>
              </div>
            </div>

            {/* Right: Live ServerNode Health & Mesh Monitor */}
            <div className="lg:col-span-5 bg-slate-950/90 p-6 rounded-3xl border border-emerald-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span>Live Mesh Node Status</span>
                </span>
                <span className="text-[10px] font-mono text-slate-400">{simulatedPing}ms Ping</span>
              </div>

              <div className="space-y-2.5 font-mono text-xs text-slate-300">
                <div className="flex justify-between p-2 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-slate-500">Node Identifier:</span>
                  <span className="text-slate-200 font-bold">{nodeConfig.nodeId}</span>
                </div>

                <div className="flex justify-between p-2 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-slate-500">Node State:</span>
                  <span className="text-emerald-400 font-bold">● {nodeConfig.status}</span>
                </div>

                <div className="flex justify-between p-2 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-slate-500">Encrypted Tunnel:</span>
                  <span className="text-cyan-300 truncate max-w-[170px]">{nodeConfig.tunnelDomain}</span>
                </div>

                <div className="flex justify-between p-2 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-slate-500">Consensus Height:</span>
                  <span className="text-amber-400 font-bold">#{nodeConfig.consensusHeight}</span>
                </div>

                <div className="flex justify-between p-2 bg-slate-900/60 rounded-xl border border-slate-800">
                  <span className="text-slate-500">Sovereign Peers:</span>
                  <span className="text-cyan-400">{nodeConfig.connectedPeersCount} antiX Nodes Synced</span>
                </div>
              </div>

              {/* 1-Click Browser Mesh Node Toggle */}
              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-200 block">
                    In-Browser Sovereign Relay
                  </span>
                  <span className="text-[10px] text-slate-400">
                    Route packets locally via WebRTC
                  </span>
                </div>

                <button
                  onClick={() => {
                    audioEngine.playBubblePop();
                    setBrowserNodeActive(!browserNodeActive);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    browserNodeActive
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400 shadow-sm'
                      : 'bg-slate-900 text-slate-500 border-slate-800'
                  }`}
                >
                  {browserNodeActive ? 'ACTIVE (1-CLICK)' : 'STANDBY'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
