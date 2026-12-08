import React, { useState } from 'react';
import {
  PYTHON_AGENT_CODE,
  REQUIREMENTS_TXT,
  RUN_SCRIPT_SH,
} from '../utils/scriptTemplates';
import {
  Code2,
  Copy,
  Check,
  Download,
  Settings,
  Terminal,
  Shield,
  Layers,
  Cpu,
  Info,
} from 'lucide-react';

export const ScriptViewer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'python' | 'requirements' | 'shell' | 'guide'>('python');
  const [copied, setCopied] = useState(false);

  // Config parameters
  const [targetUrl, setTargetUrl] = useState('https://www.youtube.com/@fluidmotiontv/shorts');
  const [userDataDir, setUserDataDir] = useState('~/.config/google-chrome/Default');
  const [outputDir, setOutputDir] = useState('./reels');
  const [stylesheetsDir, setStylesheetsDir] = useState('./stylesheets');
  const [manifestPath, setManifestPath] = useState('./master_token_compilation.json');
  const [concurrency, setConcurrency] = useState(3);
  const [codec, setCodec] = useState<'av1' | 'vp9'>('av1');
  const [convertWebm, setConvertWebm] = useState(true);
  const [resample432hz, setResample432hz] = useState(true);
  const [headless, setHeadless] = useState(false);

  // Generate dynamic CLI command
  const cliCommand = `python3 fluidmotion_agent.py \\
  --url "${targetUrl}" \\
  --user-data-dir "${userDataDir}" \\
  --output "${outputDir}" \\
  --stylesheets "${stylesheetsDir}" \\
  --manifest "${manifestPath}" \\
  --concurrency ${concurrency} \\
  --codec ${codec}${!convertWebm ? ' \\\n  --no-webm' : ''}${!resample432hz ? ' \\\n  --no-432hz' : ''}${headless ? ' \\\n  --headless' : ''}`;

  const getActiveContent = () => {
    switch (activeTab) {
      case 'python':
        return PYTHON_AGENT_CODE;
      case 'requirements':
        return REQUIREMENTS_TXT;
      case 'shell':
        return RUN_SCRIPT_SH;
      default:
        return '';
    }
  };

  const getActiveFilename = () => {
    switch (activeTab) {
      case 'python':
        return 'fluidmotion_agent.py';
      case 'requirements':
        return 'requirements.txt';
      case 'shell':
        return 'run_extractor.sh';
      default:
        return 'script.txt';
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(getActiveContent());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const content = getActiveContent();
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', getActiveFilename());
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Parameter Customizer Bar */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center gap-2 mb-4 text-sm font-bold text-white font-mono">
          <Settings className="w-4 h-4 text-emerald-400" />
          Autonomous Agent Runtime Parameters
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs font-mono">
          <div className="lg:col-span-2">
            <label className="block text-neutral-400 mb-1">Target Media Feed / Profile URL</label>
            <input
              type="text"
              value={targetUrl}
              onChange={(e) => setTargetUrl(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-white focus:outline-none focus:border-cyan-500"
            />
            {/* Quick platform presets */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              <span className="text-[10px] text-neutral-500 py-0.5">Presets:</span>
              <button
                type="button"
                onClick={() => setTargetUrl('https://www.youtube.com/@fluidmotiontv/shorts')}
                className="px-2 py-0.5 bg-neutral-800 hover:bg-neutral-700 text-rose-300 rounded text-[10px]"
              >
                YouTube Shorts
              </button>
              <button
                type="button"
                onClick={() => setTargetUrl('https://www.instagram.com/tim.dwen/reels/')}
                className="px-2 py-0.5 bg-neutral-800 hover:bg-neutral-700 text-fuchsia-300 rounded text-[10px]"
              >
                Instagram Reels
              </button>
              <button
                type="button"
                onClick={() => setTargetUrl('https://www.tiktok.com/@fluidmotiontv')}
                className="px-2 py-0.5 bg-neutral-800 hover:bg-neutral-700 text-cyan-300 rounded text-[10px]"
              >
                TikTok
              </button>
              <button
                type="button"
                onClick={() => setTargetUrl('https://www.facebook.com/tim.dwen/reels')}
                className="px-2 py-0.5 bg-neutral-800 hover:bg-neutral-700 text-blue-300 rounded text-[10px]"
              >
                Facebook Reels
              </button>
            </div>
          </div>

          <div>
            <label className="block text-neutral-400 mb-1">Chrome User Data Profile</label>
            <input
              type="text"
              value={userDataDir}
              onChange={(e) => setUserDataDir(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-neutral-400 mb-1">Output Directory (Media)</label>
            <input
              type="text"
              value={outputDir}
              onChange={(e) => setOutputDir(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-neutral-400 mb-1">Treatment Sheets Directory</label>
            <input
              type="text"
              value={stylesheetsDir}
              onChange={(e) => setStylesheetsDir(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div>
            <label className="block text-neutral-400 mb-1">WebM Codec Standard</label>
            <select
              value={codec}
              onChange={(e) => setCodec(e.target.value as any)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-cyan-400 font-bold focus:outline-none focus:border-cyan-500"
            >
              <option value="av1">AV1 (libsvtav1, 10-bit) - Recommended</option>
              <option value="vp9">VP9 (libvpx-vp9) - Legacy Compatible</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <div>
              <label className="block text-neutral-400 mb-1">Concurrency</label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="1"
                  max="6"
                  value={concurrency}
                  onChange={(e) => setConcurrency(Number(e.target.value))}
                  className="w-20 accent-emerald-500"
                />
                <span className="text-white font-bold">{concurrency}</span>
              </div>
            </div>

            <label className="flex items-center gap-1.5 cursor-pointer pt-3">
              <input
                type="checkbox"
                checked={convertWebm}
                onChange={(e) => setConvertWebm(e.target.checked)}
                className="rounded bg-neutral-950 border-neutral-800 text-cyan-500 focus:ring-0"
              />
              <span className="text-neutral-300">WebM Forge</span>
            </label>

            <label className="flex items-center gap-1.5 cursor-pointer pt-3">
              <input
                type="checkbox"
                checked={resample432hz}
                onChange={(e) => setResample432hz(e.target.checked)}
                className="rounded bg-neutral-950 border-neutral-800 text-purple-500 focus:ring-0"
              />
              <span className="text-neutral-300">432 Hz Audio</span>
            </label>
          </div>
        </div>

        {/* Live CLI Snippet */}
        <div className="mt-4 pt-4 border-t border-neutral-800/80">
          <div className="text-[11px] text-neutral-500 font-mono mb-1.5 flex items-center gap-1.5">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            Synchronized CLI Execution Command:
          </div>
          <div className="bg-neutral-950 p-3 rounded-xl border border-neutral-800 flex items-center justify-between">
            <code className="text-xs font-mono text-emerald-400 whitespace-pre overflow-x-auto">
              {cliCommand}
            </code>
            <button
              onClick={() => {
                navigator.clipboard.writeText(cliCommand);
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              }}
              className="ml-3 px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded text-xs font-mono shrink-0 transition-colors"
            >
              Copy CLI
            </button>
          </div>
        </div>
      </div>

      {/* Code Viewer Box */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-neutral-800 bg-neutral-950/80">
          <div className="flex items-center gap-1 font-mono text-xs">
            <button
              onClick={() => setActiveTab('python')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'python'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              fluidmotion_agent.py (Async Playwright)
            </button>

            <button
              onClick={() => setActiveTab('requirements')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'requirements'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              requirements.txt
            </button>

            <button
              onClick={() => setActiveTab('shell')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'shell'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              run_extractor.sh
            </button>

            <button
              onClick={() => setActiveTab('guide')}
              className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-2 ${
                activeTab === 'guide'
                  ? 'bg-emerald-600 text-white font-bold'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Info className="w-3.5 h-3.5" />
              Deployment Guide
            </button>
          </div>

          {activeTab !== 'guide' && (
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-lg text-xs font-mono transition-colors flex items-center gap-1.5"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={handleDownload}
                className="px-3 py-1.5 bg-emerald-600/90 hover:bg-emerald-500 text-white rounded-lg text-xs font-mono font-medium transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          )}
        </div>

        {/* Tab Contents */}
        {activeTab === 'guide' ? (
          <div className="p-6 font-mono text-xs space-y-6 text-neutral-300 max-h-[680px] overflow-y-auto">
            <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
              <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-400" />
                1. Anti-Detection & Persistent Session Setup (Zero Login Redirect)
              </h4>
              <p className="text-neutral-400 leading-relaxed mb-3">
                Facebook enforces aggressive device profiling. By pointing Playwright's{' '}
                <code className="text-emerald-400">launch_persistent_context()</code> directly to your
                authentic browser profile directory, the script re-uses existing cookies, localStorage, and device
                tokens without needing manual login credentials or triggering 2FA/checkpoint walls.
              </p>
              <div className="space-y-1 text-neutral-300">
                <div>• <strong className="text-white">Linux:</strong> <code className="bg-neutral-900 px-1 py-0.5 rounded">~/.config/google-chrome/Default</code></div>
                <div>• <strong className="text-white">macOS:</strong> <code className="bg-neutral-900 px-1 py-0.5 rounded">~/Library/Application Support/Google/Chrome/Default</code></div>
                <div>• <strong className="text-white">Windows:</strong> <code className="bg-neutral-900 px-1 py-0.5 rounded">%LOCALAPPDATA%\\Google\\Chrome\\User Data\\Default</code></div>
                <div>• <strong className="text-white">Termux / Sovereign Node:</strong> Export cookies once to <code className="bg-neutral-900 px-1 py-0.5 rounded">session_cookies.json</code> and pass via <code className="text-emerald-400">--cookies</code> flag.</div>
              </div>
            </div>

            <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
              <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-cyan-400" />
                2. AntiX Linux & Termux Sovereign Local Execution
              </h4>
              <p className="text-neutral-400 leading-relaxed mb-3">
                This architecture was engineered specifically for low-footprint, decentralized operation without reliance on commercial cloud scrapers:
              </p>
              <pre className="bg-neutral-900 p-3 rounded-lg text-emerald-400 overflow-x-auto text-[11px]">
{`# 1. Clone or extract script to your sovereign device
mkdir -p ~/fluidmotion && cd ~/fluidmotion

# 2. Make runner executable and launch
chmod +x run_extractor.sh
./run_extractor.sh --url "https://www.facebook.com/tim.dwen/reels"`}
              </pre>
            </div>

            <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800">
              <h4 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                <Layers className="w-4 h-4 text-purple-400" />
                3. Dragon 9 Manifest & Treatment Compilation Pipeline
              </h4>
              <p className="text-neutral-400 leading-relaxed">
                For every downloaded MP4 video, the agent automatically:
              </p>
              <ol className="list-decimal pl-5 space-y-1 mt-2 text-neutral-300">
                <li>Streams 64KB chunks to calculate cryptographic SHA-256 digest.</li>
                <li>Assigns immutable token identifier: <code className="text-purple-400">D9:&#123;asset_id&#125;</code></li>
                <li>Calculates diurnal coordinate (54m hour + 18m Apex phase) and 432 Hz frequency vector.</li>
                <li>Generates YAML markdown treatment sheet in <code className="text-emerald-400">./stylesheets/&#123;asset_id&#125;.md</code></li>
                <li>Commits thread-safe atomic record to <code className="text-cyan-400">master_token_compilation.json</code>.</li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="p-4 bg-neutral-950 max-h-[680px] overflow-y-auto">
            <pre className="text-xs font-mono text-neutral-300 leading-relaxed selection:bg-emerald-500/30">
              <code>{getActiveContent()}</code>
            </pre>
          </div>
        )}

        {/* Footer info */}
        <div className="px-5 py-2.5 border-t border-neutral-800 bg-neutral-950/90 flex items-center justify-between text-xs font-mono text-neutral-400">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            Complete zero-omission production code
          </span>
          <span>Async IO + Playwright Chromium Engine</span>
        </div>
      </div>
    </div>
  );
};
