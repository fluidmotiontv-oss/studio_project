import React from 'react';
import { DomainPath, MasterTuningHz } from '../types';
import {
  Globe,
  Cpu,
  Radio,
  ExternalLink,
  CheckCircle2,
  Download,
  BookOpen,
  Tv,
  Sparkles,
  Wifi,
  HardDrive,
  ShieldCheck,
} from 'lucide-react';

interface Props {
  currentDomain: DomainPath;
  onSelectDomain: (d: DomainPath) => void;
  masterTuning: MasterTuningHz;
}

export const ThreePathMatrix: React.FC<Props> = ({
  currentDomain,
  onSelectDomain,
  masterTuning,
}) => {
  const DOMAIN_DATA: {
    id: DomainPath;
    domain: string;
    label: string;
    title: string;
    badge: string;
    color: string;
    border: string;
    icon: typeof Globe;
    tagline: string;
    features: string[];
    technicalProtocol: string;
    storageLayer: string;
  }[] = [
    {
      id: 'site',
      domain: 'fluidmotiontv.site',
      label: 'PWA HUBS & LOCAL NODE MESH',
      title: 'The Sovereign Node & PWA Hub',
      badge: 'OFFLINE CAPABLE',
      color: '#06b6d4',
      border: 'border-cyan-500/40',
      icon: Globe,
      tagline: 'Zero-trust Progressive Web Application caching and peer-to-peer mesh execution.',
      features: [
        'Standalone PWA installation to phone or desktop home screens',
        'Termux and antiX Linux offline audio generation and local caching',
        'Direct Web Audio API 432Hz synthesis with zero server round-trips',
        'Sovereign WireGuard VPN peer interconnect protocols',
      ],
      technicalProtocol: 'PWA ServiceWorker / CacheStorage API / WebSockets',
      storageLayer: 'Local IndexedDB & Offline Static Pin Vectors',
    },
    {
      id: 'tech',
      domain: 'fluidmotiontv.tech',
      label: 'E-BOOK STOREFRONT & LIVING MATH',
      title: 'Digital Publishing & Technical Specs',
      badge: 'SMART OBJECTS',
      color: '#f59e0b',
      border: 'border-amber-500/40',
      icon: Cpu,
      tagline: 'Interactive digital storefront, 54-minute hour guides, and living math blueprints.',
      features: [
        'Payhip & Gumroad interactive smart component widgets',
        '54-minute hour and 26.66-hour daily cycle complete manuals',
        'Living math deconstruction: 1,080-mile lunar radius = 1080p geometry',
        'Modular skin builder specifications and Blender 3D rig exporter guides',
      ],
      technicalProtocol: '<cyber-dragon-avatar> Custom Web Component & Shadow DOM',
      storageLayer: 'Static Publishing Blueprint & Markdown Chronicles',
    },
    {
      id: 'online',
      domain: 'dragon9.online',
      label: 'THE BROADCAST THEATER & 1080p STAGE',
      title: 'Live 1080p Theater & Performance Stage',
      badge: '60 FPS STAGE',
      color: '#ec4899',
      border: 'border-pink-500/40',
      icon: Radio,
      tagline: 'High-throughput 1080p lunar resolution broadcast theater and interactive teleprompter feed.',
      features: [
        '3D WebGL audio-reactive visualizer stages in 1080p lunar resolution',
        'Live teleprompter feed with real-time speech synthesis',
        'Super Puff live interactive master of ceremonies audience banter',
        'Multi-track live audio stream destination for OBS Studio & Twitch',
      ],
      technicalProtocol: 'Three.js WebGL2 / MediaStream Destination / OBS Browser Source',
      storageLayer: 'High-Throughput Live Ring Buffers',
    },
  ];

  return (
    <div className="bg-slate-900/80 border border-cyan-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wide flex items-center gap-2">
              THE 3x3 CHOICE MATRIX
              <span className="text-xs px-2.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono border border-cyan-500/30">
                SOVEREIGN DOMAIN ARCHITECTURE
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Seamless multi-domain navigation across .site, .tech, and .online
          </p>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs">
          <span className="text-slate-500">Active Domain:</span>
          <span className="px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-cyan-500/40 font-bold">
            {DOMAIN_DATA.find((d) => d.id === currentDomain)?.domain}
          </span>
        </div>
      </div>

      {/* 3 Domain Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 font-mono text-xs">
        {DOMAIN_DATA.map((d) => {
          const Icon = d.icon;
          const isSelected = currentDomain === d.id;

          return (
            <div
              key={d.id}
              onClick={() => onSelectDomain(d.id)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-4 relative ${
                isSelected
                  ? 'bg-slate-950 border-cyan-400 shadow-xl shadow-cyan-500/10'
                  : 'bg-slate-950/70 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
              }`}
            >
              {/* Card Header */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded border"
                    style={{
                      color: d.color,
                      borderColor: `${d.color}40`,
                      backgroundColor: `${d.color}15`,
                    }}
                  >
                    {d.badge}
                  </span>

                  {isSelected && (
                    <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      ACTIVE DOMAIN
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="p-1.5 rounded-lg border"
                    style={{
                      backgroundColor: `${d.color}20`,
                      borderColor: d.color,
                      color: d.color,
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-orbitron font-extrabold text-sm text-white">
                      {d.domain}
                    </h3>
                    <span className="text-[10px] text-slate-500 block">
                      {d.label}
                    </span>
                  </div>
                </div>

                <p className="text-slate-300 font-sans text-xs mt-3 leading-relaxed">
                  {d.tagline}
                </p>
              </div>

              {/* Feature Checklist */}
              <div className="space-y-1.5 pt-3 border-t border-slate-900 text-[11px] text-slate-400 font-sans">
                {d.features.map((feat, idx) => (
                  <div key={idx} className="flex items-start gap-1.5">
                    <span className="text-cyan-400 font-bold shrink-0">✓</span>
                    <span>{feat}</span>
                  </div>
                ))}
              </div>

              {/* Protocol Specs */}
              <div className="space-y-1 pt-2 border-t border-slate-900 text-[10px] text-slate-500">
                <div>
                  <strong className="text-slate-400">Protocol:</strong> {d.technicalProtocol}
                </div>
                <div>
                  <strong className="text-slate-400">Storage:</strong> {d.storageLayer}
                </div>
              </div>

              {/* Action Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectDomain(d.id);
                }}
                className="w-full py-2.5 px-3 rounded-xl font-bold text-xs font-mono transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md"
                style={{
                  backgroundColor: isSelected ? d.color : '#0f172a',
                  color: isSelected ? '#020617' : d.color,
                  border: `1px solid ${d.color}50`,
                }}
              >
                <span>{isSelected ? 'CURRENTLY VIEWING' : `SWITCH TO ${d.domain.toUpperCase()}`}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
