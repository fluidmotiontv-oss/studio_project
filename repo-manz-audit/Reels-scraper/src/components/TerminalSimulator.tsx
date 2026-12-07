import React, { useState, useEffect, useRef } from 'react';
import { TerminalLogEntry, ReelToken } from '../types';
import {
  Terminal as TerminalIcon,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  HardDrive,
} from 'lucide-react';

interface Props {
  onNewTokenExtracted?: (token: ReelToken) => void;
}

const SIMULATED_STAGES: Array<{
  stage: TerminalLogEntry['stage'];
  message: string;
  delayMs: number;
  generatedToken?: Partial<ReelToken>;
}> = [
  {
    stage: 'LAUNCH',
    message: 'Initializing persistent Chromium context at: ~/.config/google-chrome/Default (Anti-detection mask active)',
    delayMs: 800,
  },
  {
    stage: 'AUTH',
    message: 'Navigating to Facebook Reels hub: https://www.facebook.com/tim.dwen/reels',
    delayMs: 1200,
  },
  {
    stage: 'AUTH',
    message: 'Session verified: Zero redirect wall detected. Authentic account session cookies active.',
    delayMs: 900,
  },
  {
    stage: 'SCROLL',
    message: 'Initiating infinite scroll feed traversal: Evaluating anchor permalinks and DOM video streams...',
    delayMs: 1400,
  },
  {
    stage: 'SCROLL',
    message: 'Discovered 18 unique reel permalinks. Applying human micro-jitter delay (2.84s pause)...',
    delayMs: 1500,
  },
  {
    stage: 'DOWNLOAD',
    message: 'Concurrent worker 1: Extracting media stream for Reel 1083921829482910 via yt-dlp cookie-bridge',
    delayMs: 1600,
  },
  {
    stage: 'DOWNLOAD',
    message: 'Stream captured from YouTube Shorts / Reels: ./reels/raw_temp_1083921829482910.mp4 [38.49 MB]',
    delayMs: 1100,
  },
  {
    stage: 'TRANSCODE',
    message: 'Transcoder active: Forging WebM container (AV1 libsvtav1 10-bit + Opus 432 Hz Pythagorean audio shift)',
    delayMs: 1300,
  },
  {
    stage: 'TRANSCODE',
    message: 'WebM transcode complete: 22.10 MB (-42.6% disk reduction) -> 100% royalty-free open standard',
    delayMs: 900,
  },
  {
    stage: 'HASH',
    message: 'Computing chunked SHA-256 cryptographic checksum for WebM sovereign asset...',
    delayMs: 900,
  },
  {
    stage: 'HASH',
    message: 'SHA-256: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069 -> Renamed to 7f83b165...webm',
    delayMs: 800,
  },
  {
    stage: 'STYLESHEET',
    message: 'Compiled Markdown treatment sheet with YAML frontmatter: ./stylesheets/7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069.md',
    delayMs: 700,
  },
  {
    stage: 'MANIFEST',
    message: 'Atomic commit completed: master_token_compilation.json updated with Token D9:7f83b1657ff1fc53 (WEBM/AV1)',
    delayMs: 900,
  },
  {
    stage: 'SCROLL',
    message: 'Feed expansion continued: 24 total reels identified. End of page reached after 5 continuous scroll checks.',
    delayMs: 1200,
  },
  {
    stage: 'DOWNLOAD',
    message: 'Concurrent worker 2: Extracting Reel 928472910837192 (Sovereign Movement Principles)',
    delayMs: 1400,
  },
  {
    stage: 'HASH',
    message: 'SHA-256: 9c4e201b1998f8047915ae9e248386347f0e9f0e11894d843ff42d8f99e32a67 (D9:9c4e201b1998f804)',
    delayMs: 800,
  },
  {
    stage: 'MANIFEST',
    message: 'Progress saved. All concurrent workers synchronized in Dragon 9 harmonic resonance.',
    delayMs: 1000,
  },
];

export const TerminalSimulator: React.FC<Props> = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [logs, setLogs] = useState<TerminalLogEntry[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isRunning) return;

    if (currentStep >= SIMULATED_STAGES.length) {
      setIsRunning(false);
      return;
    }

    const step = SIMULATED_STAGES[currentStep];
    const timer = setTimeout(() => {
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0];
      const newEntry: TerminalLogEntry = {
        id: `log-${Date.now()}-${Math.random()}`,
        timestamp: timeStr,
        stage: step.stage,
        message: step.message,
      };

      setLogs((prev) => [...prev, newEntry]);
      setCurrentStep((prev) => prev + 1);
    }, step.delayMs);

    return () => clearTimeout(timer);
  }, [isRunning, currentStep]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const handleStart = () => {
    if (currentStep >= SIMULATED_STAGES.length) {
      setLogs([]);
      setCurrentStep(0);
    }
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setCurrentStep(0);
    setLogs([]);
  };

  const getStageColor = (stage: TerminalLogEntry['stage']) => {
    switch (stage) {
      case 'LAUNCH':
        return 'text-blue-400 bg-blue-950/40 border-blue-800/40';
      case 'AUTH':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40';
      case 'SCROLL':
        return 'text-amber-400 bg-amber-950/40 border-amber-800/40';
      case 'DOWNLOAD':
        return 'text-cyan-400 bg-cyan-950/40 border-cyan-800/40';
      case 'TRANSCODE':
        return 'text-teal-300 bg-teal-950/40 border-teal-800/40';
      case 'HASH':
        return 'text-purple-400 bg-purple-950/40 border-purple-800/40';
      case 'MANIFEST':
        return 'text-emerald-400 bg-emerald-950/40 border-emerald-800/40';
      case 'STYLESHEET':
        return 'text-white bg-neutral-800 border-neutral-700';
      case 'ERROR':
        return 'text-rose-400 bg-rose-950/40 border-rose-800/40';
      default:
        return 'text-neutral-400 bg-neutral-900 border-neutral-800';
    }
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
      {/* Terminal Title Bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 bg-neutral-950/90 font-mono text-xs">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block" />
          </div>
          <span className="text-neutral-400 flex items-center gap-2">
            <TerminalIcon className="w-3.5 h-3.5 text-emerald-400" />
            <span>fluidmotion_agent.py (Async Playwright Runtime)</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!isRunning ? (
            <button
              onClick={handleStart}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg transition-colors font-medium shadow-md shadow-emerald-950/40"
            >
              <Play className="w-3.5 h-3.5" />
              <span>{logs.length > 0 ? 'Resume Agent' : 'Simulate Run'}</span>
            </button>
          ) : (
            <button
              onClick={handlePause}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 hover:bg-amber-500 text-white rounded-lg transition-colors font-medium"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          )}

          <button
            onClick={handleReset}
            className="p-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded-lg transition-colors"
            title="Reset Terminal"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Terminal Log Screen */}
      <div
        ref={scrollRef}
        className="p-4 bg-neutral-950 min-h-[380px] max-h-[500px] overflow-y-auto font-mono text-xs space-y-2 selection:bg-emerald-500/30"
      >
        <div className="text-neutral-500 border-b border-neutral-900 pb-2 mb-2">
          #fluidmotiontv Autonomous Browser Automation Agent v1.0.0-d9
          <br />
          Target: Tim Dwen Reels Profile | Engine: Playwright Async + yt-dlp
          <br />
          Harmonic Anchor: 432 Hz Pythagorean | Cycle: 54m Hour Cadence
        </div>

        {logs.length === 0 && (
          <div className="py-12 text-center text-neutral-600 space-y-2">
            <TerminalIcon className="w-8 h-8 mx-auto opacity-40 text-emerald-400" />
            <p>Agent standby. Click "Simulate Run" to witness the live extraction pipeline.</p>
            <p className="text-[10px] text-neutral-500">
              Or copy the production script from the "Python Script" tab to run locally.
            </p>
          </div>
        )}

        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-2.5 leading-relaxed animate-in fade-in duration-150">
            <span className="text-neutral-600 shrink-0 text-[11px]">[{log.timestamp}]</span>
            <span
              className={`px-1.5 py-0.2 rounded text-[10px] font-bold border shrink-0 ${getStageColor(
                log.stage
              )}`}
            >
              [{log.stage}]
            </span>
            <span className="text-neutral-300">{log.message}</span>
          </div>
        ))}

        {isRunning && (
          <div className="flex items-center gap-2 text-emerald-400 animate-pulse pt-2 text-[11px]">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Worker active... harvesting DOM nodes and streams...</span>
          </div>
        )}
      </div>

      {/* Bottom Status strip */}
      <div className="px-5 py-2.5 border-t border-neutral-800 bg-neutral-950/90 flex flex-wrap items-center justify-between text-xs font-mono text-neutral-400 gap-2">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Anti-Detection: Active (Persistent Profile)
          </span>
          <span className="flex items-center gap-1.5">
            <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
            Storage: ./reels/ (Atomic Renaming)
          </span>
        </div>
        <div>
          Step: {currentStep} / {SIMULATED_STAGES.length}
        </div>
      </div>
    </div>
  );
};
