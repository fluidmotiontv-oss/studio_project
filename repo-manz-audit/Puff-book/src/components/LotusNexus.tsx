import React, { useState, useEffect, useRef } from 'react';
import { audioEngine } from '../utils/audioEngine';
import { Volume2, VolumeX, Sparkles, Activity, Play, Square, Compass, Flower2 } from 'lucide-react';

interface SolfeggioFreq {
  freq: number;
  name: string;
  solfege: string;
  color: string;
  benefit: string;
}

const SOLFEGGIO_FREQS: SolfeggioFreq[] = [
  { freq: 432, name: 'Universal Baseline', solfege: 'High Do', color: '#38bdf8', benefit: 'Mathematical harmony, mental clarity & deep peace' },
  { freq: 528, name: 'Miracle & DNA Restoration', solfege: 'Mi', color: '#22c55e', benefit: 'Cellular repair, creative flow & positive transformation' },
  { freq: 639, name: 'Harmonic Connection', solfege: 'Fa', color: '#a855f7', benefit: 'Interpersonal resonance, empathy & sovereign unity' },
  { freq: 174, name: 'Earth Grounding', solfege: 'Ut', color: '#f59e0b', benefit: 'Stress relief, physical tension release & centeredness' },
  { freq: 285, name: 'Cognitive Reset', solfege: 'Re', color: '#ec4899', benefit: 'Neural synchronization and sensory regeneration' },
  { freq: 741, name: 'Intuition Awakening', solfege: 'Sol', color: '#06b6d4', benefit: 'Free self-expression, truth vocalization & clarity' },
  { freq: 852, name: 'Spiritual Order', solfege: 'La', color: '#6366f1', benefit: 'Higher pattern recognition and creative intuition' },
  { freq: 963, name: 'Crown Transcendence', solfege: 'Si', color: '#eab308', benefit: 'Pure cosmic consciousness & Dragon 9 time alignment' },
];

export const LotusNexus: React.FC = () => {
  const [activeFrequency, setActiveFrequency] = useState<number | null>(null);
  const [isPlayingHealer, setIsPlayingHealer] = useState<boolean>(false);
  const [spinnerAngle, setSpinnerAngle] = useState<number>(0);
  const [spinnerVelocity, setSpinnerVelocity] = useState<number>(0);
  const [lastPlayedPetal, setLastPlayedPetal] = useState<number | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number | null>(null);

  // Oscilloscope visualization
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const renderWave = () => {
      time += 0.04;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      ctx.lineWidth = 3;
      ctx.beginPath();

      const baseFreq = activeFrequency ? activeFrequency / 50 : 8;
      const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      gradient.addColorStop(0, '#06b6d4');
      gradient.addColorStop(0.5, '#ec4899');
      gradient.addColorStop(1, '#f59e0b');
      ctx.strokeStyle = gradient;

      for (let x = 0; x < canvas.width; x++) {
        const y =
          canvas.height / 2 +
          Math.sin(x * 0.03 * baseFreq + time) * (isPlayingHealer ? 26 : 10) +
          Math.sin(x * 0.015 * baseFreq - time * 0.5) * (isPlayingHealer ? 12 : 5);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      animFrameRef.current = requestAnimationFrame(renderWave);
    };

    renderWave();
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [activeFrequency, isPlayingHealer]);

  // Fidget spinner physics loop
  useEffect(() => {
    let frictionTimer: number;
    if (Math.abs(spinnerVelocity) > 0.1) {
      frictionTimer = window.setInterval(() => {
        setSpinnerAngle((a) => (a + spinnerVelocity) % 360);
        setSpinnerVelocity((v) => v * 0.975);
      }, 16);
    }
    return () => clearInterval(frictionTimer);
  }, [spinnerVelocity]);

  const handlePetalClick = (freqItem: SolfeggioFreq, idx: number) => {
    audioEngine.playPianoNote(freqItem.freq);
    setLastPlayedPetal(idx);
    setTimeout(() => setLastPlayedPetal(null), 600);
  };

  const handleToggleHealerTone = (freqItem: SolfeggioFreq) => {
    if (activeFrequency === freqItem.freq && isPlayingHealer) {
      audioEngine.stopFrequencyTone('healer');
      setIsPlayingHealer(false);
      setActiveFrequency(null);
    } else {
      audioEngine.startFrequencyTone(freqItem.freq, 'sine', 'healer');
      setIsPlayingHealer(true);
      setActiveFrequency(freqItem.freq);
    }
  };

  const handleSpinFidget = () => {
    audioEngine.playBubblePop();
    setSpinnerVelocity((v) => v + 25);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl p-6 rounded-3xl border border-cyan-500/20 shadow-2xl space-y-8">
      {/* Module Title & Philosophy */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan-500/20 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <Flower2 className="w-6 h-6 text-pink-400 animate-spin-slow" />
            <h2 className="text-xl font-bold text-slate-100 font-['Fredoka']">
              Lotus Nexus & Frequency Healer
            </h2>
            <span className="text-[10px] font-mono px-2 py-0.5 bg-pink-950 text-pink-300 rounded border border-pink-800">
              Web Audio Synthesis
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Acoustic resonance tuning on natural harmonic scales. Touch the Flower Piano petals to play therapeutic tones, activate pure Solfeggio drone sweeps, or spin the kinetic sovereign nexus.
          </p>
        </div>

        {/* Live Visual Wave Monitor */}
        <div className="bg-slate-950/90 p-3 rounded-2xl border border-cyan-500/30 w-full md:w-64">
          <div className="flex items-center justify-between text-[10px] font-mono text-cyan-300 mb-1">
            <span className="flex items-center space-x-1">
              <Activity className="w-3 h-3 text-cyan-400 animate-pulse" />
              <span>HARMONIC WAVE</span>
            </span>
            <span>{activeFrequency ? `${activeFrequency} Hz` : '432 Hz IDLE'}</span>
          </div>
          <canvas ref={canvasRef} width={220} height={40} className="w-full h-10 rounded-lg bg-slate-900/50" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: The Flower Piano (8 Petals) */}
        <div className="lg:col-span-7 flex flex-col items-center bg-slate-950/70 p-6 rounded-3xl border border-cyan-500/20">
          <div className="flex items-center justify-between w-full mb-4">
            <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
              Interactive Flower Piano
            </span>
            <span className="text-xs text-slate-400">Click petals to play</span>
          </div>

          {/* Radial Flower Piano Keys */}
          <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center my-4">
            {/* Center Core Node */}
            <div
              onClick={handleSpinFidget}
              className="absolute w-24 h-24 rounded-full bg-gradient-to-tr from-cyan-600 via-pink-600 to-amber-500 flex flex-col items-center justify-center z-20 cursor-pointer shadow-xl shadow-cyan-500/30 hover:scale-105 active:scale-95 transition-all text-center p-2"
              title="Click to spin the kinetic node!"
            >
              <Compass className="w-6 h-6 text-white mb-0.5 animate-spin" style={{ animationDuration: '8s' }} />
              <span className="text-[10px] font-bold text-white uppercase tracking-wider">NEXUS</span>
              <span className="text-[9px] text-yellow-200">Spin Me</span>
            </div>

            {/* 8 Blooming Petals */}
            {SOLFEGGIO_FREQS.map((item, idx) => {
              const angle = (idx * 360) / 8;
              const isSelected = lastPlayedPetal === idx;
              return (
                <button
                  key={item.freq}
                  onClick={() => handlePetalClick(item, idx)}
                  style={{
                    transform: `rotate(${angle}deg) translateY(-105px)`,
                  }}
                  className={`absolute w-16 h-28 rounded-t-full origin-bottom flex flex-col items-center justify-start pt-3 transition-all cursor-pointer shadow-lg ${
                    isSelected
                      ? 'scale-115 brightness-125 z-10 shadow-2xl ring-2 ring-white'
                      : 'hover:scale-105 hover:brightness-110 opacity-90'
                  }`}
                >
                  <div
                    className="w-full h-full rounded-t-full border border-white/20 flex flex-col items-center pt-2"
                    style={{ backgroundColor: item.color }}
                  >
                    <span
                      className="text-[11px] font-bold text-slate-950 font-mono"
                      style={{ transform: `rotate(${-angle}deg)` }}
                    >
                      {item.freq}
                    </span>
                    <span
                      className="text-[9px] font-black text-slate-900 uppercase"
                      style={{ transform: `rotate(${-angle}deg)` }}
                    >
                      {item.solfege}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-400 text-center mt-3 font-sans">
            Each petal triggers pure double-oscillator chime synthesis modeled after ancient crystal singing bowls.
          </p>
        </div>

        {/* Right: Solfeggio Continuous Frequency Healer & Kinetic Fidget */}
        <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
          <div className="bg-slate-950/70 p-5 rounded-3xl border border-cyan-500/20">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
                Solfeggio Frequency Drones
              </span>
              {isPlayingHealer && (
                <span className="text-[10px] font-mono px-2 py-0.5 bg-emerald-950 text-emerald-400 rounded-full border border-emerald-700 animate-pulse">
                  PLAYING TONE
                </span>
              )}
            </div>

            <div className="space-y-2">
              {SOLFEGGIO_FREQS.slice(0, 4).map((item) => {
                const isActive = activeFrequency === item.freq && isPlayingHealer;
                return (
                  <div
                    key={item.freq}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                      isActive
                        ? 'bg-cyan-950/50 border-cyan-400 shadow-md shadow-cyan-500/20'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold font-mono" style={{ color: item.color }}>
                          {item.freq} Hz
                        </span>
                        <span className="text-xs font-bold text-slate-200">{item.name}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.benefit}</p>
                    </div>

                    <button
                      onClick={() => handleToggleHealerTone(item)}
                      className={`p-2.5 rounded-xl font-bold transition-all shrink-0 ml-3 ${
                        isActive
                          ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                          : 'bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40'
                      }`}
                    >
                      {isActive ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Kinetic Fidget Spinner Box */}
          <div className="bg-slate-950/70 p-4 rounded-3xl border border-amber-500/20 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div
                onClick={handleSpinFidget}
                style={{ transform: `rotate(${spinnerAngle}deg)` }}
                className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-white cursor-pointer shadow-lg shadow-amber-500/20 transition-transform select-none"
              >
                ⚙️
              </div>
              <div>
                <span className="text-xs font-bold text-slate-200 block">
                  Kinetic Sovereign Spinner
                </span>
                <span className="text-[11px] text-slate-400">
                  Click or drag to spin • Velocity: {Math.round(spinnerVelocity)}
                </span>
              </div>
            </div>

            <button
              onClick={handleSpinFidget}
              className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold rounded-xl"
            >
              Spin +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
