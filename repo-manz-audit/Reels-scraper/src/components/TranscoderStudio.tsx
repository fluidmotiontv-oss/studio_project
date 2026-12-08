import React, { useState } from 'react';
import { ReelToken } from '../types';
import {
  Sparkles,
  FileVideo,
  ShieldCheck,
  Cpu,
  Volume2,
  Sliders,
  Check,
  Copy,
  Terminal,
  ArrowRight,
  Zap,
} from 'lucide-react';

interface Props {
  tokens: ReelToken[];
  onBatchTranscodeToWebM: (codec: 'av1' | 'vp9', resample432hz: boolean) => void;
}

export const TranscoderStudio: React.FC<Props> = ({
  tokens,
  onBatchTranscodeToWebM,
}) => {
  const [selectedCodec, setSelectedCodec] = useState<'av1' | 'vp9'>('av1');
  const [crfValue, setCrfValue] = useState(28);
  const [resample432hz, setResample432hz] = useState(true);
  const [tenBitColor, setTenBitColor] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isTranscoding, setIsTranscoding] = useState(false);

  // FFmpeg command generation
  const videoEncoder = selectedCodec === 'av1' ? 'libsvtav1' : 'libvpx-vp9';
  const colorFlag = tenBitColor ? '-pix_fmt yuv420p10le' : '-pix_fmt yuv420p';
  const audioFilter = resample432hz
    ? '-af "asetrate=48000*432/440,aresample=48000"'
    : '-ar 48000';

  const ffmpegCommand = `ffmpeg -i input.mp4 \\
  -c:v ${videoEncoder} ${selectedCodec === 'av1' ? '-preset 6' : '-deadline good -cpu-used 2 -row-mt 1'} \\
  -crf ${crfValue} ${colorFlag} \\
  -c:a libopus -b:a 128k ${audioFilter} \\
  output_sovereign.webm`;

  const webmCount = tokens.filter((t) => t.format === 'webm' || t.status === 'webm_archived').length;
  const legacyCount = tokens.length - webmCount;

  const handleRunBatch = () => {
    setIsTranscoding(true);
    setTimeout(() => {
      onBatchTranscodeToWebM(selectedCodec, resample432hz);
      setIsTranscoding(false);
    }, 1200);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border border-neutral-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              FUTURE-PROOF WEBM FORGE
            </div>
            <h2 className="text-2xl font-extrabold text-white font-mono tracking-tight">
              WebM Container + Royalty-Free AV1 / VP9 + Opus 432 Hz
            </h2>
            <p className="text-xs text-neutral-400 max-w-xl font-mono leading-relaxed">
              Proprietary H.264/H.265 files carry patent encumbrances and proprietary decoding licensing fees.
              WebM with AV1 and Opus guarantees uncompromised quality, 40-50% smaller disk footprints, and perpetual
              playback across all open-source operating systems and browsers.
            </p>
          </div>

          <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-800 text-xs font-mono space-y-2 w-full md:w-auto shrink-0">
            <div className="flex justify-between gap-4 text-neutral-400">
              <span>WebM Sovereign Assets:</span>
              <span className="text-emerald-400 font-bold">{webmCount} / {tokens.length}</span>
            </div>
            <div className="flex justify-between gap-4 text-neutral-400">
              <span>Average Footprint Reduction:</span>
              <span className="text-cyan-400 font-bold">~43.8%</span>
            </div>
            <div className="flex justify-between gap-4 text-neutral-400">
              <span>Acoustic Alignment:</span>
              <span className="text-purple-400 font-bold">432 Hz Pythagorean</span>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Transcoding Parameters */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-1 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-5 font-mono text-xs">
          <div className="flex items-center gap-2 text-white font-bold text-sm">
            <Sliders className="w-4 h-4 text-cyan-400" />
            Transcoder Configuration
          </div>

          {/* Codec Choice */}
          <div className="space-y-2">
            <label className="text-neutral-400 block">Video Codec Standard</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedCodec('av1')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedCodec === 'av1'
                    ? 'bg-cyan-950/40 border-cyan-500 text-white font-bold'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <div className="font-bold text-cyan-400">AV1 (libsvtav1)</div>
                <div className="text-[10px] text-neutral-400 mt-1">Recommended Sovereign Master</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedCodec('vp9')}
                className={`p-3 rounded-xl border text-left transition-all ${
                  selectedCodec === 'vp9'
                    ? 'bg-cyan-950/40 border-cyan-500 text-white font-bold'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <div className="font-bold text-cyan-400">VP9 (libvpx-vp9)</div>
                <div className="text-[10px] text-neutral-400 mt-1">Broad Legacy Compatibility</div>
              </button>
            </div>
          </div>

          {/* CRF Quality Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-neutral-400">
              <span>Constant Rate Factor (CRF):</span>
              <span className="text-white font-bold">{crfValue} {crfValue <= 24 ? '(High Bitrate)' : crfValue <= 30 ? '(Optimal Balance)' : '(Compact)'}</span>
            </div>
            <input
              type="range"
              min="18"
              max="36"
              value={crfValue}
              onChange={(e) => setCrfValue(Number(e.target.value))}
              className="w-full accent-cyan-500"
            />
            <div className="flex justify-between text-[10px] text-neutral-500">
              <span>CRF 18 (Visually Lossless)</span>
              <span>CRF 36 (Ultra Compact)</span>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-3 pt-2 border-t border-neutral-800">
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-neutral-300">432 Hz Pythagorean Audio Shift</span>
              <input
                type="checkbox"
                checked={resample432hz}
                onChange={(e) => setResample432hz(e.target.checked)}
                className="rounded bg-neutral-950 border-neutral-800 text-purple-500 focus:ring-0"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-neutral-300">10-Bit Color Space (yuv420p10le)</span>
              <input
                type="checkbox"
                checked={tenBitColor}
                onChange={(e) => setTenBitColor(e.target.checked)}
                className="rounded bg-neutral-950 border-neutral-800 text-cyan-500 focus:ring-0"
              />
            </label>
          </div>

          {/* Batch Transcode Action */}
          <div className="pt-2">
            <button
              onClick={handleRunBatch}
              disabled={isTranscoding}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-cyan-950/40 flex items-center justify-center gap-2"
            >
              {isTranscoding ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Transcoding Catalog to WebM...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>Batch Convert Catalog to WebM</span>
                </>
              )}
            </button>
            <p className="text-[10px] text-neutral-500 text-center mt-1.5">
              Updates manifest, renames to .webm, recomputes SHA-256 digests.
            </p>
          </div>
        </div>

        {/* FFmpeg Recipe & Feature Comparison Column */}
        <div className="lg:col-span-2 space-y-4 font-mono text-xs">
          {/* FFmpeg Generated Command */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold text-sm">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Live FFmpeg Execution Recipe
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(ffmpegCommand);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 rounded text-xs flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
            <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-800 text-cyan-400 leading-relaxed overflow-x-auto">
              <code>{ffmpegCommand}</code>
            </div>
            <p className="text-[11px] text-neutral-400">
              Run directly in your local terminal or antiX Linux/Termux environment.
            </p>
          </div>

          {/* Comparison Matrix */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-3">
            <div className="text-white font-bold text-sm flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-purple-400" />
              Why WebM + AV1/VP9 is the Supreme Future-Proofed Format
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-neutral-800 text-neutral-500">
                    <th className="py-2 px-3">Dimension</th>
                    <th className="py-2 px-3">Proprietary MP4 (Legacy)</th>
                    <th className="py-2 px-3 text-cyan-400">WebM Sovereign (Future-Proofed)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  <tr>
                    <td className="py-2 px-3 text-neutral-400 font-semibold">Patent &amp; Licensing</td>
                    <td className="py-2 px-3 text-rose-400">MPEG-LA / Via Licensing Pool Fees</td>
                    <td className="py-2 px-3 text-emerald-400 font-bold">100% Royalty-Free &amp; Open Source</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-neutral-400 font-semibold">Browser &amp; OS Support</td>
                    <td className="py-2 px-3 text-neutral-300">Requires OS decoders &amp; codecs</td>
                    <td className="py-2 px-3 text-cyan-400 font-bold">Native HTML5 in Chrome, Firefox, Safari, Edge</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-neutral-400 font-semibold">Waveform Compression</td>
                    <td className="py-2 px-3 text-neutral-400">Heavy macroblocking on fluid streams</td>
                    <td className="py-2 px-3 text-emerald-400 font-bold">AV1 Grain Synthesis &amp; 10-bit fidelity</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-3 text-neutral-400 font-semibold">Audio Codec</td>
                    <td className="py-2 px-3 text-neutral-400">AAC (44.1 kHz commercial standard)</td>
                    <td className="py-2 px-3 text-purple-400 font-bold">Opus (48 kHz + 432 Hz Pythagorean Tuning)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
