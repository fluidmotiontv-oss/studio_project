import React, { useState, useEffect, useRef } from 'react';
import { FlowSessionConfig, FlowPhase, ColoringBook } from '../types';
import { DEFAULT_18_MINUTE_FLOW, DEFAULT_13_MONTHS } from '../utils/monthCalendarData';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Volume2,
  Calendar,
  Edit3,
  Check,
  X,
  Award,
  Sliders,
  Heart,
  ChevronRight,
} from 'lucide-react';

interface Sovereign18MinuteFlowModalProps {
  isOpen: boolean;
  onClose: () => void;
  book: ColoringBook;
  onUpdateMonthNames: (monthNames: { [pageIndex: number]: string }) => void;
  onRewardSparks?: (sparks: number) => void;
}

export const Sovereign18MinuteFlowModal: React.FC<Sovereign18MinuteFlowModalProps> = ({
  isOpen,
  onClose,
  book,
  onUpdateMonthNames,
  onRewardSparks,
}) => {
  const [activeTab, setActiveTab] = useState<'timer' | 'months_customizer'>('timer');
  const [sessionConfig, setSessionConfig] = useState<FlowSessionConfig>(DEFAULT_18_MINUTE_FLOW);

  // Timer state (seconds remaining)
  const [totalSecondsRemaining, setTotalSecondsRemaining] = useState<number>(18 * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  // Month names state (dictionary pageNumber 1..13 -> custom name)
  const [customMonthNames, setCustomMonthNames] = useState<{ [key: number]: string }>(() => {
    const initial: { [key: number]: string } = {};
    book.pages.forEach((p, idx) => {
      initial[idx + 1] = p.monthName || DEFAULT_13_MONTHS[idx]?.defaultMonthName || `Month ${idx + 1}`;
    });
    return initial;
  });

  const timerRef = useRef<any>(null);

  // Calculate current phase
  const elapsedMinutes = (18 * 60 - totalSecondsRemaining) / 60;
  let accumulated = 0;
  let currentPhaseIndex = 0;
  for (let i = 0; i < sessionConfig.phases.length; i++) {
    accumulated += sessionConfig.phases[i].durationMinutes;
    if (elapsedMinutes < accumulated) {
      currentPhaseIndex = i;
      break;
    }
  }

  // Timer interval
  useEffect(() => {
    if (isRunning && totalSecondsRemaining > 0) {
      timerRef.current = setInterval(() => {
        setTotalSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            handleCompleteSession();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isRunning, totalSecondsRemaining]);

  const handleStartPause = () => {
    const next = !isRunning;
    setIsRunning(next);
    audioEngine.playBubblePop();

    if (next && !isPlayingAudio) {
      audioEngine.startFrequencyTone(sessionConfig.backgroundFreq, 'sine', 'flow_freq');
      setIsPlayingAudio(true);
    } else if (!next && isPlayingAudio) {
      audioEngine.stopFrequencyTone('flow_freq');
      setIsPlayingAudio(false);
    }
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setTotalSecondsRemaining(sessionConfig.totalMinutes * 60);
    setIsCompleted(false);
    if (isPlayingAudio) {
      audioEngine.stopFrequencyTone('flow_freq');
      setIsPlayingAudio(false);
    }
    audioEngine.playBubblePop();
  };

  const handleCompleteSession = () => {
    setIsRunning(false);
    setIsCompleted(true);
    if (isPlayingAudio) {
      audioEngine.stopFrequencyTone('flow_freq');
      setIsPlayingAudio(false);
    }
    audioEngine.playMagicDragonNineChord();
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
    if (onRewardSparks) {
      onRewardSparks(180);
    }
  };

  const handleSaveMonthNames = () => {
    onUpdateMonthNames(customMonthNames);
    audioEngine.playPlasmaBlast();
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
    onClose();
  };

  if (!isOpen) return null;

  const minutes = Math.floor(totalSecondsRemaining / 60);
  const seconds = totalSecondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-2xl flex items-center justify-center p-4 overflow-y-auto animate-fade-in text-slate-100">
      <div className="bg-slate-900 border border-amber-500/30 rounded-3xl w-full max-w-3xl overflow-hidden shadow-2xl flex flex-col my-auto">
        {/* Header */}
        <div className="bg-slate-950/90 border-b border-slate-800 p-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-rose-500 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-amber-500/25">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black font-['Fredoka'] text-white flex items-center gap-2">
                <span>18-Minute Flow Session & 13 Months</span>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-950 text-amber-300 rounded border border-amber-800 font-bold">
                  DRAGON 9 TIME
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Synchronise your family creative rhythm and personalize all 13 lunar calendar months
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (isPlayingAudio) audioEngine.stopFrequencyTone('flow_freq');
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sub Navigation */}
        <div className="flex items-center space-x-2 px-6 pt-4 border-b border-slate-800 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('timer')}
            className={`px-4 py-2 rounded-t-xl text-xs font-bold font-mono transition-all flex items-center space-x-1.5 ${
              activeTab === 'timer'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>18-Minute Flow Timer</span>
          </button>

          <button
            onClick={() => setActiveTab('months_customizer')}
            className={`px-4 py-2 rounded-t-xl text-xs font-bold font-mono transition-all flex items-center space-x-1.5 ${
              activeTab === 'months_customizer'
                ? 'bg-amber-400 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Customise 13 Months (Name Your Own)</span>
          </button>
        </div>

        {/* TAB 1: 18-MINUTE FLOW SESSION TIMER */}
        {activeTab === 'timer' && (
          <div className="p-6 sm:p-8 space-y-6">
            {/* Big Countdown Timer Circle */}
            <div className="flex flex-col items-center justify-center p-6 bg-slate-950/80 rounded-3xl border border-amber-500/20 shadow-inner relative">
              <span className="text-[11px] font-mono text-amber-300 font-bold uppercase tracking-widest mb-1">
                {sessionConfig.phases[currentPhaseIndex]?.name.toUpperCase() || 'SOVEREIGN FLOW'}
              </span>

              <div className="text-6xl sm:text-7xl font-black font-mono tracking-tight text-white my-2">
                {formattedTime}
              </div>

              <p className="text-xs text-slate-400 text-center max-w-md font-sans">
                {sessionConfig.phases[currentPhaseIndex]?.recommendedActivity}
              </p>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 mt-6">
                <button
                  onClick={handleStartPause}
                  className={`px-6 py-3 rounded-2xl font-black text-sm flex items-center space-x-2 shadow-xl transition-all active:scale-95 ${
                    isRunning
                      ? 'bg-rose-500 hover:bg-rose-600 text-white'
                      : 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950'
                  }`}
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  <span>{isRunning ? 'Pause 18-Min Flow' : 'Start 18-Min Flow'}</span>
                </button>

                <button
                  onClick={handleResetTimer}
                  className="p-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-2xl border border-slate-700 active:scale-95"
                  title="Reset 18 Minutes"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              {/* Harmonic Background Frequency Selector */}
              <div className="mt-4 flex items-center space-x-2 text-[11px] font-mono">
                <span className="text-slate-400">Background Tone:</span>
                {[528, 432, 639, 174].map((freq) => (
                  <button
                    key={freq}
                    onClick={() => {
                      setSessionConfig((prev) => ({ ...prev, backgroundFreq: freq }));
                      if (isPlayingAudio) {
                        audioEngine.startFrequencyTone(freq, 'sine', 'flow_freq');
                      }
                      audioEngine.playBubblePop();
                    }}
                    className={`px-2 py-0.5 rounded border ${
                      sessionConfig.backgroundFreq === freq
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {freq}Hz
                  </button>
                ))}
              </div>
            </div>

            {/* 4 Phases Timeline */}
            <div>
              <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block mb-3">
                18-Minute Custom Stage Breakdown:
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
                {sessionConfig.phases.map((phase, idx) => {
                  const isCurrent = currentPhaseIndex === idx && isRunning;
                  return (
                    <div
                      key={phase.id}
                      className={`p-3 rounded-2xl border transition-all ${
                        isCurrent
                          ? 'bg-amber-500/20 border-amber-400 shadow-md ring-2 ring-amber-400/40'
                          : 'bg-slate-950/60 border-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                        <span className="text-slate-400">STAGE {idx + 1}</span>
                        <span className="font-bold text-amber-300">{phase.durationMinutes} MIN</span>
                      </div>
                      <h4 className="text-xs font-bold font-['Fredoka'] text-white mb-1">
                        {phase.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2">
                        {phase.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {isCompleted && (
              <div className="p-4 bg-gradient-to-r from-emerald-950 to-teal-950 rounded-2xl border border-emerald-500/40 text-center space-y-1">
                <span className="text-2xl">🎉</span>
                <h4 className="text-base font-bold font-['Fredoka'] text-emerald-300">
                  18-Minute Sovereign Flow Session Completed!
                </h4>
                <p className="text-xs text-emerald-100">
                  +180 Creator Sparks added to your Sovereign Vault! Creative cycle refreshed!
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: 13 MONTHS CUSTOMIZER (NAME YOUR OWN MONTHS) */}
        {activeTab === 'months_customizer' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold font-['Fredoka'] text-white">
                  Name Your 13 Sovereign Months (Lunar Harmonised)
                </h4>
                <p className="text-xs text-slate-400">
                  Customize the calendar month names for all 13 pages of your book. These will appear on each page, in the storyboard, and on the printable PDF.
                </p>
              </div>

              <button
                onClick={() => {
                  const reset: { [key: number]: string } = {};
                  DEFAULT_13_MONTHS.forEach((m) => {
                    reset[m.monthIndex] = m.defaultMonthName;
                  });
                  setCustomMonthNames(reset);
                  audioEngine.playBubblePop();
                }}
                className="text-xs font-mono text-slate-400 hover:text-white underline"
              >
                Reset Defaults
              </button>
            </div>

            {/* Grid of 13 Month Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[360px] overflow-y-auto pr-1">
              {DEFAULT_13_MONTHS.map((m) => (
                <div key={m.monthIndex} className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-amber-400 font-bold">MONTH {m.monthIndex}</span>
                    <span className="text-slate-500">{m.seasonLabel.split(' ')[2]}</span>
                  </div>

                  <input
                    type="text"
                    value={customMonthNames[m.monthIndex] || ''}
                    onChange={(e) =>
                      setCustomMonthNames((prev) => ({
                        ...prev,
                        [m.monthIndex]: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl px-2.5 py-1.5 text-xs text-white font-['Fredoka'] focus:outline-none"
                    placeholder={`e.g. ${m.defaultMonthName}`}
                  />
                  <span className="text-[9px] text-slate-500 truncate block">
                    Default: {m.defaultMonthName}
                  </span>
                </div>
              ))}
            </div>

            {/* Save Button */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
              <span className="text-xs text-slate-400 font-mono">
                13 Lunar Months • Synchronise Time Framework
              </span>

              <button
                onClick={handleSaveMonthNames}
                className="px-6 py-2.5 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 font-black text-xs rounded-xl shadow-lg flex items-center space-x-2 transition-all active:scale-95"
              >
                <Check className="w-4 h-4" />
                <span>Save 13 Month Names to Book</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
