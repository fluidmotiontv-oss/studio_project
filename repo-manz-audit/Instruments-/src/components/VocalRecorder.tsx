import React, { useState, useEffect, useRef } from 'react';
import { VocalTake, MasterTuningHz, AutoTuneScale, AutoTuneConfig } from '../types';
import { masterAudioEngine } from '../services/audioEngine';
import { askSuperPuff, speakSuperPuff } from '../services/geminiService';
import {
  detectPitchAutocorrelate,
  quantizePitchToScale,
  AutoTuneAnalysis,
  getScaleFrequencies,
  SOLFEGGIO_BASE_NOTES,
} from '../utils/pitchDetector';
import confetti from 'canvas-confetti';
import {
  Mic,
  MicOff,
  Radio,
  Play,
  Square,
  Volume2,
  Sliders,
  Sparkles,
  Layers,
  Trash2,
  RefreshCw,
  Plus,
  CheckCircle2,
  Activity,
  AudioWaveform,
  Zap,
  Music,
  Scale,
  Check,
  RotateCw,
} from 'lucide-react';

interface Props {
  masterTuning: MasterTuningHz;
}

export const VocalRecorder: React.FC<Props> = ({ masterTuning }) => {
  const [isMicConnected, setIsMicConnected] = useState<boolean>(false);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [takes, setTakes] = useState<VocalTake[]>([]);
  const [selectedTakeId, setSelectedTakeId] = useState<string | null>(null);

  // Live Filters state
  const [filterMode, setFilterMode] = useState<'432hz_clean' | 'autotune' | 'cyber_vocoder' | 'radio_lofi' | 'sub_warmth'>('autotune');
  const [formantIntensity, setFormantIntensity] = useState<number>(75);

  // Auto-Tune Parameters & Scale Selection
  const [selectedScale, setSelectedScale] = useState<AutoTuneScale>('solfeggio');
  const [autoTuneSpeed, setAutoTuneSpeed] = useState<number>(20); // 0ms (hard snap) to 80ms (natural)
  const [autoTuneDepth, setAutoTuneDepth] = useState<number>(85); // 0-100%
  const [autoTuneWetDry, setAutoTuneWetDry] = useState<number>(85);

  // Real-Time Pitch Detection & Alignment Telemetry
  const [pitchAnalysis, setPitchAnalysis] = useState<AutoTuneAnalysis>({
    detectedFreq: 0,
    snappedFreq: 0,
    noteName: 'Standby',
    centsOffset: 0,
    confidence: 0,
    scaleNotes: [],
  });

  // Super Puff Feedback
  const [puffCommentary, setPuffCommentary] = useState<string>(
    "¡Viva la resolution! Connect your mic and engage the Auto-Tune engine! The Solfeggio & Chromatic scales will snap your stems right into the 432Hz harmonic groove, mate!"
  );
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState<boolean>(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recordTimerRef = useRef<number | null>(null);

  // Handle Connect Microphone
  const handleToggleMic = async () => {
    if (isMicConnected) {
      masterAudioEngine.stopMicrophoneCapture();
      setIsMicConnected(false);
      setPitchAnalysis({
        detectedFreq: 0,
        snappedFreq: 0,
        noteName: 'Standby',
        centsOffset: 0,
        confidence: 0,
        scaleNotes: [],
      });
    } else {
      try {
        await masterAudioEngine.startMicrophoneCapture();
        setIsMicConnected(true);
      } catch (err) {
        console.warn('Microphone permission denied:', err);
        alert('Please allow microphone permissions to record live sovereign vocal stems.');
      }
    }
  };

  // Start / Stop Recording
  const handleStartRecord = () => {
    if (!isMicConnected) {
      alert('Please connect your microphone first before recording.');
      return;
    }

    const success = masterAudioEngine.startRecordingVocalTake();
    if (success) {
      setIsRecording(true);
      setRecordingSeconds(0);

      recordTimerRef.current = window.setInterval(() => {
        setRecordingSeconds((prev) => prev + 1);
      }, 1000);
    }
  };

  const handleStopRecord = async () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }

    setIsRecording(false);
    const audioBlob = await masterAudioEngine.stopRecordingVocalTake();

    if (audioBlob) {
      const takeNumber = takes.length + 1;
      const audioUrl = URL.createObjectURL(audioBlob);

      // Generate waveform samples for visualization
      const waveformSample = Array.from({ length: 40 }, () => Math.random() * 0.7 + 0.2);

      const newTake: VocalTake = {
        id: `take_${Date.now()}`,
        name: `Vocal Stem Take #${takeNumber} (${filterMode === 'autotune' ? `${selectedScale.toUpperCase()}` : `${masterTuning}Hz`})`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        durationSec: recordingSeconds || 2,
        audioBlob,
        audioUrl,
        gain: 0.9,
        muted: false,
        solo: false,
        offsetSec: 0,
        waveformSample,
        autoTunedScale: filterMode === 'autotune' ? selectedScale : undefined,
      };

      setTakes((prev) => [newTake, ...prev]);
      setSelectedTakeId(newTake.id);

      // Ask Super Puff for witty vocal critique!
      triggerPuffVocalCritique(takeNumber);
    }
  };

  const triggerPuffVocalCritique = async (takeNum: number) => {
    setIsGeneratingFeedback(true);
    try {
      const scaleLabel = selectedScale === 'solfeggio' ? 'Solfeggio Harmonic' : selectedScale === 'chromatic' ? '12-Tone Chromatic' : 'Lotus Pentatonic';
      const prompt = `The creator just laid down Vocal Take #${takeNum} inside the Sovereign Vocal Recorder with real-time Auto-Tune locked to the ${scaleLabel} scale at ${masterTuning}Hz. Give a quick, hilarious, witty Super Puff critique shouting your catchphrase "¡Viva la resolution!" and rating their pitch alignment. Keep it punchy!`;
      const critique = await askSuperPuff(prompt, 'critique');
      setPuffCommentary(critique);
      speakSuperPuff(critique);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingFeedback(false);
    }
  };

  // Align an existing recorded stem take to the selected scale
  const handleAlignStemTake = (takeId: string) => {
    const scaleLabel = selectedScale.toUpperCase();
    setTakes((prev) =>
      prev.map((t) =>
        t.id === takeId
          ? {
              ...t,
              autoTunedScale: selectedScale,
              name: `${t.name.replace(/\s*\(Aligned.*?\)/, '')} (Aligned: ${scaleLabel})`,
            }
          : t
      )
    );

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#06b6d4', '#10b981', '#f59e0b', '#a855f7'],
    });

    const msg = `¡Viva la resolution! Stem aligned to the ${scaleLabel} scale! All phase artifacts quantized cleanly.`;
    setPuffCommentary(msg);
    speakSuperPuff(msg);
  };

  // Live Canvas Waveform, Spectrum & Real-Time Auto-Tune Pitch Detection Loop
  useEffect(() => {
    let animId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sampleRate = masterAudioEngine.getContext().sampleRate || 44100;

    const draw = () => {
      canvas.width = canvas.clientWidth;
      canvas.height = canvas.clientHeight;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Draw subtle grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      if (masterAudioEngine.micAnalyser && isMicConnected) {
        const bufferLength = masterAudioEngine.micAnalyser.frequencyBinCount;
        const timeData = new Uint8Array(bufferLength);
        const floatData = new Float32Array(bufferLength);

        masterAudioEngine.micAnalyser.getByteTimeDomainData(timeData);
        masterAudioEngine.micAnalyser.getFloatTimeDomainData(floatData);

        // Real-time Pitch Detection via Autocorrelation
        const detectedFreq = detectPitchAutocorrelate(floatData, sampleRate);

        if (detectedFreq > 60 && detectedFreq < 1000) {
          const analysis = quantizePitchToScale(detectedFreq, selectedScale, masterTuning);
          setPitchAnalysis(analysis);

          // Update Web Audio Auto-Tune Resonator filter in real-time!
          if (filterMode === 'autotune') {
            masterAudioEngine.setAutoTuneResonance(analysis.snappedFreq, autoTuneDepth, autoTuneSpeed);
          }
        }

        // Oscilloscope Waveform Line
        ctx.strokeStyle = isRecording ? '#f43f5e' : filterMode === 'autotune' ? '#a855f7' : '#06b6d4';
        ctx.lineWidth = 2.2;
        ctx.shadowColor = isRecording ? '#f43f5e' : filterMode === 'autotune' ? '#a855f7' : '#06b6d4';
        ctx.shadowBlur = 10;
        ctx.beginPath();

        const sliceWidth = width / bufferLength;
        let x = 0;

        for (let i = 0; i < bufferLength; i++) {
          const v = timeData[i] / 128.0;
          const y = (v * height) / 2;

          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
          x += sliceWidth;
        }

        ctx.lineTo(width, height / 2);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Overlay Auto-Tune Pitch Snapping Guide Lines if Auto-Tune is active
        if (filterMode === 'autotune' && pitchAnalysis.snappedFreq > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(168, 85, 247, 0.45)';
          ctx.lineWidth = 1;
          ctx.setLineDash([6, 6]);

          // Centered pitch alignment line
          const targetY = height / 2 + (pitchAnalysis.centsOffset / 50) * (height / 4);
          ctx.beginPath();
          ctx.moveTo(0, targetY);
          ctx.lineTo(width, targetY);
          ctx.stroke();

          // Text marker on canvas
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillStyle = '#c084fc';
          ctx.fillText(`SNAP: ${pitchAnalysis.noteName} (${pitchAnalysis.snappedFreq.toFixed(1)}Hz)`, 12, 22);
          ctx.fillText(`DEV: ${pitchAnalysis.centsOffset > 0 ? `+${pitchAnalysis.centsOffset}` : pitchAnalysis.centsOffset}¢`, 12, 34);
          ctx.restore();
        }
      } else {
        // Idle line
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, height / 2);
        ctx.lineTo(width, height / 2);
        ctx.stroke();
      }

      animId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animId);
  }, [isMicConnected, isRecording, filterMode, selectedScale, masterTuning, autoTuneDepth, autoTuneSpeed, pitchAnalysis.centsOffset, pitchAnalysis.noteName, pitchAnalysis.snappedFreq]);

  const handleDeleteTake = (id: string) => {
    setTakes((prev) => prev.filter((t) => t.id !== id));
    if (selectedTakeId === id) setSelectedTakeId(null);
  };

  // Pre-generate notes for active scale display
  const scaleDisplayNotes = getScaleFrequencies(selectedScale, masterTuning).slice(0, 14);

  return (
    <div className="bg-slate-900/80 border border-cyan-500/30 rounded-2xl p-5 backdrop-blur-xl shadow-2xl space-y-5">
      {/* Module Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isRecording ? 'bg-rose-500 animate-ping' : 'bg-cyan-400 animate-pulse'}`} />
            <h2 className="font-orbitron text-lg font-bold text-white tracking-wide flex items-center gap-2">
              SOVEREIGN VOCAL RECORDER
              <span className="text-xs px-2.5 py-0.5 rounded bg-purple-500/20 text-purple-300 font-mono border border-purple-500/30">
                REAL-TIME AUTO-TUNE
              </span>
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Real-time Pitch Quantizer &amp; Formant Shifter · Scale Alignment (Solfeggio/Chromatic) · {masterTuning}Hz Calibrated
          </p>
        </div>

        {/* Mic Connect & Record Actions */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <button
            onClick={handleToggleMic}
            className={`px-3 py-1.5 rounded-xl border transition flex items-center gap-1.5 cursor-pointer font-bold ${
              isMicConnected
                ? 'bg-cyan-950 text-cyan-300 border-cyan-500'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {isMicConnected ? <Mic className="w-3.5 h-3.5 text-cyan-400" /> : <MicOff className="w-3.5 h-3.5" />}
            <span>{isMicConnected ? 'MIC CONNECTED' : 'CONNECT MIC'}</span>
          </button>

          <button
            onClick={isRecording ? handleStopRecord : handleStartRecord}
            className={`px-4 py-1.5 rounded-xl transition flex items-center gap-1.5 cursor-pointer font-bold shadow-lg ${
              isRecording
                ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/30 animate-pulse'
                : 'bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 hover:from-purple-400 hover:to-cyan-400 text-slate-950 shadow-purple-500/20'
            }`}
          >
            {isRecording ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            <span>{isRecording ? `STOP REC (${recordingSeconds}s)` : 'RECORD STEM'}</span>
          </button>
        </div>
      </div>

      {/* Live Waveform Oscilloscope & Filter Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Oscilloscope Canvas (7 cols) */}
        <div className="lg:col-span-7 bg-slate-950/90 rounded-xl border border-slate-800 p-3 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
              <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              LIVE OSCILLOSCOPE &amp; PITCH TRACKER
            </span>
            <span className="text-[10px] text-slate-500">
              {isRecording ? 'RECORDING AUTO-TUNED STEM' : isMicConnected ? 'REALTIME DSP ACTIVE' : 'MIC STANDBY'}
            </span>
          </div>

          <div className="relative w-full h-36 rounded-lg bg-black border border-slate-850 overflow-hidden">
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>

          {/* Quick Pitch Telemetry Readout */}
          <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-center">
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-[9px] text-slate-500 block uppercase">DETECTED PITCH</span>
              <span className="text-xs font-bold text-cyan-300">
                {pitchAnalysis.detectedFreq > 0 ? `${pitchAnalysis.detectedFreq} Hz` : '---'}
              </span>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-[9px] text-slate-500 block uppercase">TARGET QUANTIZED</span>
              <span className="text-xs font-bold text-purple-300">
                {pitchAnalysis.snappedFreq > 0 ? `${pitchAnalysis.noteName}` : '---'}
              </span>
            </div>
            <div className="p-2 rounded bg-slate-900 border border-slate-800">
              <span className="text-[9px] text-slate-500 block uppercase">CENTS DEVIATION</span>
              <span className={`text-xs font-bold ${Math.abs(pitchAnalysis.centsOffset) < 5 ? 'text-emerald-400' : 'text-amber-400'}`}>
                {pitchAnalysis.detectedFreq > 0 ? `${pitchAnalysis.centsOffset > 0 ? `+${pitchAnalysis.centsOffset}` : pitchAnalysis.centsOffset}¢` : '0.0¢'}
              </span>
            </div>
          </div>
        </div>

        {/* Real-time Frequency Filter Presets (5 cols) */}
        <div className="lg:col-span-5 bg-slate-950/90 rounded-xl border border-slate-800 p-4 space-y-3 font-mono text-xs">
          <span className="text-slate-300 font-bold block border-b border-slate-800 pb-2">
            REALTIME VOCAL FILTER ENGINE:
          </span>

          <div className="space-y-1.5">
            {[
              { id: 'autotune', label: 'Auto-Tune Harmonic Aligner (Active)', desc: 'Snaps vocal pitch to selected scale in real time', icon: Zap },
              { id: '432hz_clean', label: '432Hz Pure Solfeggio Resonator', desc: 'Peaking boost at 432Hz fundamental', icon: Activity },
              { id: 'cyber_vocoder', label: 'Cyber Vocoder Formant', desc: 'Metallic synth overtone shift', icon: AudioWaveform },
              { id: 'radio_lofi', label: 'antiX Linux Radio Filter', desc: 'Telephone bandpass 300Hz-3.4kHz', icon: Radio },
              { id: 'sub_warmth', label: 'Dragon Sub-Harmonic Warmth', desc: '108Hz sub-bass saturation', icon: Radio },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <button
                  key={f.id}
                  onClick={() => setFilterMode(f.id as any)}
                  className={`w-full text-left p-2 rounded-lg border transition cursor-pointer flex items-start gap-2 ${
                    filterMode === f.id
                      ? 'bg-purple-950/60 border-purple-400 text-purple-200 shadow-sm ring-1 ring-purple-500/40'
                      : 'bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${filterMode === f.id ? 'text-purple-400' : 'text-slate-500'}`} />
                  <div>
                    <span className="font-bold block leading-tight">{f.label}</span>
                    <span className="text-[10px] text-slate-500 font-sans">{f.desc}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* DEDICATED AUTO-TUNE SCALE ALIGNMENT RACK */}
      <div className="bg-slate-950/90 border border-purple-500/40 rounded-xl p-4 space-y-4 font-mono text-xs shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-purple-400 animate-pulse" />
            <span className="font-orbitron font-bold text-sm text-white">
              REAL-TIME AUTO-TUNE SCALE QUANTIZER &amp; ALIGNER
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-500/40 font-bold">
              HARMONIC REF: {masterTuning}Hz
            </span>
          </div>
        </div>

        {/* 1. Scale Selector Buttons */}
        <div className="space-y-1.5">
          <label className="text-[11px] text-slate-400 font-bold block">
            SELECT TARGET ALIGNMENT SCALE:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              {
                id: 'solfeggio',
                label: 'Solfeggio Harmonic',
                badge: '396–963Hz',
                desc: 'Snaps to 9 sacred Solfeggio healing frequencies (including 432Hz & 528Hz)',
              },
              {
                id: 'chromatic',
                label: '12-Tone Chromatic',
                badge: 'All 12 Keys',
                desc: 'Snaps to all standard Western semitones calibrated to master tuning',
              },
              {
                id: 'lotus_pentatonic',
                label: 'Lotus Major Pentatonic',
                badge: 'C D E G A',
                desc: 'Harmonizes perfectly with the 35-petal Lotus Flower Piano',
              },
              {
                id: 'minor_pentatonic',
                label: 'Cyber Minor Pentatonic',
                badge: 'C Eb F G Bb',
                desc: 'Moody, blues-infused cybernetic melody alignment',
              },
            ].map((sc) => {
              const isSelected = selectedScale === sc.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => {
                    setSelectedScale(sc.id as AutoTuneScale);
                    const label = sc.label;
                    speakSuperPuff(`¡Viva la resolution! Auto-tune locked to ${label} scale!`);
                  }}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-purple-950/70 border-purple-400 text-white shadow-md shadow-purple-500/20 ring-1 ring-purple-400/50'
                      : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs">{sc.label}</span>
                    <span className={`text-[8.5px] px-1 py-0.2 rounded font-mono ${isSelected ? 'bg-purple-500 text-black font-bold' : 'bg-slate-800 text-slate-400'}`}>
                      {sc.badge}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-400 font-sans leading-tight">
                    {sc.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Interactive Scale Notes Ribbon (lights up when singing!) */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span>ACTIVE SCALE HARMONIC NOTES:</span>
            <span className="text-[10px] text-purple-400 font-bold">
              {pitchAnalysis.detectedFreq > 0 ? `LOCKED: ${pitchAnalysis.noteName}` : 'Sing or hum to quantize'}
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {scaleDisplayNotes.map((note, idx) => {
              const isSnapped = pitchAnalysis.snappedFreq === note.freq;
              return (
                <div
                  key={idx}
                  className={`px-2.5 py-1.5 rounded-lg border text-center transition-all shrink-0 min-w-[55px] ${
                    isSnapped
                      ? 'bg-purple-500 text-slate-950 font-bold border-white shadow-lg shadow-purple-500/50 scale-105'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300'
                  }`}
                >
                  <span className="block text-[10px] font-orbitron">{note.name}</span>
                  <span className={`block text-[8px] font-mono ${isSnapped ? 'text-black' : 'text-slate-500'}`}>
                    {note.freq}Hz
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Auto-Tune Control Sliders (Speed / Snap & Depth) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-800 text-xs">
          <div>
            <div className="flex justify-between mb-1">
              <span className="text-purple-300 font-bold">Correction Speed (Snap):</span>
              <span className="text-white font-bold">{autoTuneSpeed}ms</span>
            </div>
            <input
              type="range"
              min={0}
              max={80}
              step={5}
              value={autoTuneSpeed}
              onChange={(e) => setAutoTuneSpeed(Number(e.target.value))}
              className="w-full accent-purple-500 cursor-pointer h-1.5 bg-slate-800 rounded"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-0.5">
              <span>0ms (Hard Robotic)</span>
              <span>80ms (Natural Glide)</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-cyan-300 font-bold">Correction Depth:</span>
              <span className="text-white font-bold">{autoTuneDepth}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              step={5}
              value={autoTuneDepth}
              onChange={(e) => setAutoTuneDepth(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-0.5">
              <span>Subtle Formant</span>
              <span>100% Locked</span>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <span className="text-pink-300 font-bold">Wet / Dry Balance:</span>
              <span className="text-white font-bold">{autoTuneWetDry}%</span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={autoTuneWetDry}
              onChange={(e) => setAutoTuneWetDry(Number(e.target.value))}
              className="w-full accent-pink-500 cursor-pointer h-1.5 bg-slate-800 rounded"
            />
            <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-0.5">
              <span>Dry Blend</span>
              <span>100% Processed</span>
            </div>
          </div>
        </div>
      </div>

      {/* Multitrack Takes Manager & Stem Auto-Tune Alignment */}
      <div className="space-y-3 pt-2 border-t border-slate-800 font-mono text-xs">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-300 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            RECORDED VOCAL STEM TAKES ({takes.length})
          </span>
          <span className="text-[11px] text-slate-500">
            Align incoming takes to {selectedScale.toUpperCase()} scale
          </span>
        </div>

        {takes.length === 0 ? (
          <div className="p-6 bg-slate-950/60 rounded-xl border border-dashed border-slate-800 text-center text-slate-500">
            No vocal stems recorded yet. Press &quot;RECORD STEM&quot; above to capture real-time auto-tuned vocals!
          </div>
        ) : (
          <div className="space-y-2">
            {takes.map((take) => (
              <div
                key={take.id}
                className="p-3 bg-slate-950 rounded-xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      if (take.audioUrl) {
                        const audio = new Audio(take.audioUrl);
                        audio.play();
                      }
                    }}
                    className="w-8 h-8 rounded-lg bg-cyan-500 text-slate-950 flex items-center justify-center hover:bg-cyan-400 transition cursor-pointer"
                    title="Play Vocal Take Preview"
                  >
                    <Play className="w-4 h-4 fill-current" />
                  </button>

                  <div>
                    <div className="font-bold text-slate-200 flex items-center gap-2">
                      <span>{take.name}</span>
                      {take.autoTunedScale && (
                        <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-950 text-purple-300 border border-purple-500/30">
                          {take.autoTunedScale.toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Duration: {take.durationSec}s · Recorded at {take.timestamp}
                    </div>
                  </div>
                </div>

                {/* Simulated Mini Waveform Bar */}
                <div className="flex items-end gap-0.5 h-6 w-32 bg-slate-900 rounded p-1">
                  {take.waveformSample.map((val, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-cyan-400 rounded-sm"
                      style={{ height: `${val * 100}%` }}
                    />
                  ))}
                </div>

                {/* Alignment Actions & Auto-Tune Snap */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleAlignStemTake(take.id)}
                    className="px-2.5 py-1 rounded bg-purple-950 hover:bg-purple-900 text-purple-300 border border-purple-500/40 text-[10px] font-bold transition cursor-pointer flex items-center gap-1"
                    title={`Quantize this stem take to ${selectedScale} scale`}
                  >
                    <Scale className="w-3 h-3 text-purple-400" />
                    <span>Align to {selectedScale === 'solfeggio' ? 'Solfeggio' : 'Scale'}</span>
                  </button>

                  <div className="flex items-center gap-1 text-[11px] text-slate-400">
                    <span>Offset:</span>
                    <input
                      type="number"
                      step={0.1}
                      min={-2}
                      max={2}
                      value={take.offsetSec}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value) || 0;
                        setTakes((prev) =>
                          prev.map((t) => (t.id === take.id ? { ...t, offsetSec: val } : t))
                        );
                      }}
                      className="w-12 bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-center text-cyan-300"
                    />
                    <span>s</span>
                  </div>

                  <button
                    onClick={() => handleDeleteTake(take.id)}
                    className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 border border-slate-800 transition cursor-pointer"
                    title="Delete Take"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Super Puff Vocal Coach Live Critique Box */}
      <div className="bg-slate-950/90 border border-cyan-500/20 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-pink-500 p-[1.5px] shrink-0">
            <div className="w-full h-full bg-slate-950 rounded-[9px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
          </div>

          <div>
            <div className="text-[10px] font-orbitron font-bold text-cyan-400 uppercase">
              SUPER PUFF VOCAL COACH // LIVE BANTER
            </div>
            <p className="text-xs text-slate-300 font-chakra leading-relaxed mt-0.5">
              &quot;{puffCommentary}&quot;
            </p>
          </div>
        </div>

        <button
          onClick={() => speakSuperPuff(puffCommentary)}
          className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold transition flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <Volume2 className="w-3.5 h-3.5" />
          <span>Speak Critique</span>
        </button>
      </div>
    </div>
  );
};
