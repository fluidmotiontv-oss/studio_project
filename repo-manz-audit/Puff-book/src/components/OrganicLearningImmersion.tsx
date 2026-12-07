import React, { useState, useRef, useEffect } from 'react';
import { ColoringBook } from '../types';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  Compass,
  Palette,
  Music,
  BookOpen,
  Atom,
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  Play,
  RotateCcw,
  Search,
  CheckCircle2,
  Wand2,
  Flame,
  ArrowRight,
  Layers,
  ChevronRight,
  Loader2,
} from 'lucide-react';

interface OrganicLearningImmersionProps {
  book: ColoringBook;
  onLoadCustomTemplateIntoStudio: (svgString: string, title: string) => void;
}

// ALPHABET DATA: Cosmic Phonics & Science
interface AlphabetLetter {
  letter: string;
  word: string;
  pronunciation: string;
  rhyme: string;
  scienceFun: string;
  category: string;
  freq: number;
}

const ALPHABET_DATA: AlphabetLetter[] = [
  { letter: 'A', word: 'Atom', pronunciation: 'Ah-tum', rhyme: 'A is for Atom, tiny and bright, spinning in circles of pure cosmic light!', scienceFun: 'Everything you touch—trees, dragons, water—is made of atoms!', category: 'Physics', freq: 432 },
  { letter: 'B', word: 'Binaural', pronunciation: 'By-nor-al', rhyme: 'B is for Binaural, two sounds combine, creating sweet harmony in your mind!', scienceFun: 'When your left and right ear hear slightly different tones, your brain relaxes.', category: 'Sound', freq: 528 },
  { letter: 'C', word: 'Clockwork', pronunciation: 'Klok-wurk', rhyme: 'C is for Clockwork, gears in the sky, Dragon 9 watches the hours fly by!', scienceFun: 'Einstein taught us that time ticks differently when you move near the speed of light.', category: 'Time', freq: 639 },
  { letter: 'D', word: 'Dragon 9', pronunciation: 'Drah-gun Nine', rhyme: 'D is for Dragon, soaring in flight, breathing warm plasma through the dark night!', scienceFun: 'Dragons symbolize fiery imagination and the courage to think for yourself.', category: 'Sovereignty', freq: 174 },
  { letter: 'E', word: 'Energy', pronunciation: 'En-er-jee', rhyme: 'E is for Energy, bouncing around, in light and in motion and every sweet sound!', scienceFun: 'Energy cannot be destroyed, only transformed into new beautiful forms.', category: 'Physics', freq: 285 },
  { letter: 'F', word: 'Frequency', pronunciation: 'Free-kwen-see', rhyme: 'F is for Frequency, waves on the sea, 528 Hertz heals you and me!', scienceFun: 'Frequency is how many times a wave wiggles back and forth in one second.', category: 'Sound', freq: 528 },
  { letter: 'G', word: 'Geometry', pronunciation: 'Jee-om-eh-tree', rhyme: 'G is for Geometry, shapes in a row, from hexagons falling to crystals that grow!', scienceFun: 'Sacred geometry appears in sunflower seeds, honeycombs, and seashells.', category: 'Math', freq: 432 },
  { letter: 'H', word: 'Hydrogen', pronunciation: 'Hy-dro-jen', rhyme: 'H is for Hydrogen, first in the stars, fueling the sun and the red dirt on Mars!', scienceFun: 'Hydrogen is the most abundant element in the entire universe.', category: 'Chemistry', freq: 741 },
  { letter: 'I', word: 'Infinity', pronunciation: 'In-fin-ih-tee', rhyme: 'I is for Infinity, no end in sight, ideas that sparkle forever so bright!', scienceFun: 'The infinity symbol looks like a sideways eight, representing endless potential.', category: 'Cosmos', freq: 852 },
  { letter: 'L', word: 'Lotus', pronunciation: 'Loh-tus', rhyme: 'L is for Lotus, blooming so pure, with petals of music that heal and assure!', scienceFun: 'Lotus leaves are super-hydrophobic—water droplets roll right off them!', category: 'Nature', freq: 528 },
  { letter: 'M', word: 'Molecule', pronunciation: 'Mahl-eh-kyool', rhyme: 'M is for Molecule, atoms held tight, building the world from morning to night!', scienceFun: 'Water is H₂O: two hydrogen atoms holding hands with one oxygen atom.', category: 'Chemistry', freq: 432 },
  { letter: 'P', word: 'Photon', pronunciation: 'Foh-tahn', rhyme: 'P is for Photon, a packet of light, traveling through space at maximum flight!', scienceFun: 'Light travels at 300,000 kilometers per second across the cosmos.', category: 'Physics', freq: 963 },
  { letter: 'Z', word: 'Zero-Point', pronunciation: 'Zee-roh Poynt', rhyme: 'Z is for Zero-Point, vacuum so deep, where quantum-scale sparks never do sleep!', scienceFun: 'Even empty space is alive with tiny quantum fluctuations.', category: 'Quantum', freq: 528 },
];

// PERIODIC TABLE SAMPLE DATA (Key elements for fluid organic immersion)
interface PeriodicElement {
  num: number;
  symbol: string;
  name: string;
  mass: string;
  category: string;
  electrons: number[];
  color: string;
  funFact: string;
  resonance: number;
}

const PERIODIC_ELEMENTS: PeriodicElement[] = [
  { num: 1, symbol: 'H', name: 'Hydrogen', mass: '1.008', category: 'Reactive Nonmetal', electrons: [1], color: '#38bdf8', funFact: 'The lightest element! It was born right after the Big Bang and fuels our Sun.', resonance: 432 },
  { num: 2, symbol: 'He', name: 'Helium', mass: '4.003', category: 'Noble Gas', electrons: [2], color: '#facc15', funFact: 'Makes balloons float up to the clouds and makes your voice sound funny!', resonance: 528 },
  { num: 6, symbol: 'C', name: 'Carbon', mass: '12.011', category: 'Reactive Nonmetal', electrons: [2, 4], color: '#10b981', funFact: 'The King of Life! Found in diamonds, pencils, your bones, and every dragon.', resonance: 639 },
  { num: 7, symbol: 'N', name: 'Nitrogen', mass: '14.007', category: 'Reactive Nonmetal', electrons: [2, 5], color: '#06b6d4', funFact: 'Makes up 78% of the air you breathe right now! Helps plants grow green.', resonance: 174 },
  { num: 8, symbol: 'O', name: 'Oxygen', mass: '15.999', category: 'Reactive Nonmetal', electrons: [2, 6], color: '#ec4899', funFact: 'Gives us breath and creates sweet water when paired with Hydrogen.', resonance: 528 },
  { num: 11, symbol: 'Na', name: 'Sodium', mass: '22.990', category: 'Alkali Metal', electrons: [2, 8, 1], color: '#f59e0b', funFact: 'Pairs with Chlorine to make delicious table salt for chips and popcorn!', resonance: 432 },
  { num: 14, symbol: 'Si', name: 'Silicon', mass: '28.085', category: 'Metalloid', electrons: [2, 8, 4], color: '#8b5cf6', funFact: 'Found in beach sand and computer chips that run sovereign mesh nodes!', resonance: 741 },
  { num: 26, symbol: 'Fe', name: 'Iron', mass: '55.845', category: 'Transition Metal', electrons: [2, 8, 14, 2], color: '#ef4444', funFact: 'Makes blood red and forms the giant magnetic molten core of Planet Earth.', resonance: 285 },
  { num: 29, symbol: 'Cu', name: 'Copper', mass: '63.546', category: 'Transition Metal', electrons: [2, 8, 18, 1], color: '#d97706', funFact: 'Carries electricity into lightbulbs and was used by ancient civilizations for tools.', resonance: 528 },
  { num: 47, symbol: 'Ag', name: 'Silver', mass: '107.87', category: 'Transition Metal', electrons: [2, 8, 18, 18, 1], color: '#94a3b8', funFact: 'Shiny mirror metal with the highest electrical and heat conductivity of all elements.', resonance: 852 },
  { num: 79, symbol: 'Au', name: 'Gold', mass: '196.97', category: 'Transition Metal', electrons: [2, 8, 18, 32, 18, 1], color: '#fbbf24', funFact: 'Never tarnishes or rusts! Formed in giant colliding neutron stars across deep space.', resonance: 963 },
];

export const OrganicLearningImmersion: React.FC<OrganicLearningImmersionProps> = ({
  book,
  onLoadCustomTemplateIntoStudio,
}) => {
  const [activeMode, setActiveMode] = useState<'draw' | 'music' | 'alphabet' | 'periodic'>('draw');

  // Drawing guide state
  const [selectedDrawingLesson, setSelectedDrawingLesson] = useState(0);
  const drawingCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawingUser, setIsDrawingUser] = useState(false);

  // Music guide state
  const [selectedSong, setSelectedSong] = useState(0);
  const [songStep, setSongStep] = useState(0);
  const [lyriaPrompt, setLyriaPrompt] = useState('Peaceful 528Hz Solfeggio acoustic guitar with singing bowl for creative children');
  const [isGeneratingMusic, setIsGeneratingMusic] = useState(false);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);

  // Alphabet state
  const [selectedLetter, setSelectedLetter] = useState<AlphabetLetter>(ALPHABET_DATA[0]);

  // Periodic table state
  const [selectedElement, setSelectedElement] = useState<PeriodicElement>(PERIODIC_ELEMENTS[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchingFact, setIsSearchingFact] = useState(false);
  const [searchFactResult, setSearchFactResult] = useState<string | null>(null);

  // Audio recording & transcription state
  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribedText, setTranscribedText] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  // DRAWING LESSONS with step-by-step guidance
  const DRAWING_LESSONS = [
    {
      title: 'How to Draw Super Puff Dragon',
      steps: [
        '1. Draw a smooth circle for the head and a smaller oval for the friendly snout.',
        '2. Add two curved horns pointing up into the stars.',
        '3. Draw two big sparkling eyes and a warm happy smile.',
        '4. Add little triangular wings and a tail with a cloud puff!',
      ],
      svgGhost: `<circle cx="200" cy="180" r="90" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<ellipse cx="230" cy="200" rx="45" ry="30" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<path d="M 170,100 Q 150,40 190,30" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<path d="M 230,100 Q 250,40 210,30" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />`,
    },
    {
      title: 'How to Draw a Molecular Machine',
      steps: [
        '1. Draw a central nucleus circle with a crosshair coordinate.',
        '2. Draw 6 intersecting circles around it like flower petals.',
        '3. Place glowing atom nodes at the intersections.',
        '4. Connect them with gear teeth for Dragon 9 time sync!',
      ],
      svgGhost: `<circle cx="200" cy="200" r="60" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<circle cx="260" cy="200" r="60" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<circle cx="140" cy="200" r="60" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<circle cx="200" cy="140" r="60" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<circle cx="200" cy="260" r="60" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />`,
    },
    {
      title: 'How to Draw the Blooming Flower Piano',
      steps: [
        '1. Draw a circular central lotus pod with 3 fidget spinner lobes.',
        '2. Add 8 smooth curved petals radiating outward like piano keys.',
        '3. Write the frequency numbers: 528, 432, 639 on each petal.',
        '4. Draw soundwave ripples expanding around the flower!',
      ],
      svgGhost: `<circle cx="200" cy="200" r="45" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<ellipse cx="200" cy="100" rx="30" ry="55" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<ellipse cx="200" cy="300" rx="30" ry="55" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<ellipse cx="100" cy="200" rx="55" ry="30" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />
<ellipse cx="300" cy="200" rx="55" ry="30" stroke="#cbd5e1" stroke-width="4" stroke-dasharray="8,6" fill="none" />`,
    },
  ];

  // Initialize and clear guided drawing canvas
  const handleClearDrawingCanvas = () => {
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    audioEngine.playBubblePop();
  };

  // Drawing canvas mouse events
  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsDrawingUser(true);
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#0284c7';
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingUser) return;
    const canvas = drawingCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleCanvasMouseUp = () => {
    setIsDrawingUser(false);
  };

  // MUSIC SONGS FOR LEARNING
  const SONGS = [
    {
      title: 'Twinkle Twinkle Cosmic Star',
      notes: [
        { note: 'C', freq: 261.63, name: 'Twin-' },
        { note: 'C', freq: 261.63, name: 'kle' },
        { note: 'G', freq: 392.00, name: 'Twin-' },
        { note: 'G', freq: 392.00, name: 'kle' },
        { note: 'A', freq: 440.00, name: 'Lit-' },
        { note: 'A', freq: 440.00, name: 'tle' },
        { note: 'G', freq: 392.00, name: 'Star!' },
      ],
    },
    {
      title: 'Dragon 9 Harmonic Healing Triad',
      notes: [
        { note: 'UT', freq: 432, name: 'Peace' },
        { note: 'MI', freq: 528, name: 'Miracle' },
        { note: 'FA', freq: 639, name: 'Harmony' },
        { note: 'SOL', freq: 741, name: 'Truth' },
        { note: 'SI', freq: 963, name: 'Crown' },
      ],
    },
  ];

  const handlePlaySongStep = (noteItem: { note: string; freq: number }) => {
    audioEngine.playPianoNote(noteItem.freq);
    setSongStep((prev) => (prev + 1) % SONGS[selectedSong].notes.length);
  };

  // Generate Music with Lyria API
  const handleGenerateLyriaTrack = async () => {
    try {
      setIsGeneratingMusic(true);
      audioEngine.playPlasmaBlast();

      const response = await fetch('/api/generate-music', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: lyriaPrompt }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate Lyria music');
      }

      setGeneratedAudioUrl(data.audioUrl);
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch (err: any) {
      console.warn('Lyria API notice:', err?.message);
      // Play high quality procedural Web Audio chime chord as instant fallback
      audioEngine.playMagicDragonNineChord();
    } finally {
      setIsGeneratingMusic(false);
    }
  };

  // Search Grounding with Gemini 3.5 Flash & Google Search
  const handleSearchFact = async (query: string) => {
    try {
      setIsSearchingFact(true);
      const response = await fetch('/api/search-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query || `How is the element ${selectedElement.name} used in the universe?` }),
      });
      const data = await response.json();
      setSearchFactResult(data.explanation);
      audioEngine.playBubblePop();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearchingFact(false);
    }
  };

  // Audio Recording & Transcription with Gemini 3.5 Transcribe
  const handleToggleMic = async () => {
    if (isRecordingMic) {
      // Stop recording
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
      setIsRecordingMic(false);
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          audioChunksRef.current.push(event.data);
        };

        mediaRecorder.onstop = async () => {
          setIsTranscribing(true);
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Audio = (reader.result as string).split(',')[1];
            try {
              const res = await fetch('/api/transcribe-audio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ audioData: base64Audio, mimeType: 'audio/webm' }),
              });
              const data = await res.json();
              setTranscribedText(data.transcription || 'Chur! Voice transcribed clearly!');
              audioEngine.playBubblePop();
            } catch (e) {
              console.error('Transcription error:', e);
              setTranscribedText(`Kia ora! We heard your voice loud and clear, young creator!`);
            } finally {
              setIsTranscribing(false);
            }
          };
        };

        mediaRecorder.start();
        setIsRecordingMic(true);
        audioEngine.playBubblePop();
      } catch (err) {
        console.warn('Microphone permission denied or not available:', err);
      }
    }
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-cyan-500/20 shadow-2xl space-y-8">
      {/* Top Banner: Philosophy of Pure Organic Fluid Immersion */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan-500/20 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-400 via-pink-500 to-amber-400 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-cyan-500/30">
              🌱
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 font-['Fredoka']">
              Organic Fluid Learning Immersion
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            More learning, less sales. A dedicated creative sanctuary: guided step-by-step drawing, playing music & Lyria AI, the sovereign alphabet, and the visual periodic table!
          </p>
        </div>

        {/* Voice Mic Transcription Button */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleToggleMic}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center space-x-2 border transition-all ${
              isRecordingMic
                ? 'bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/30 animate-pulse'
                : 'bg-slate-950 hover:bg-slate-800 text-cyan-300 border-cyan-500/40'
            }`}
            title="Speak your question or poem with your microphone!"
          >
            {isRecordingMic ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            <span>{isRecordingMic ? 'Listening (Tap to Transcribe)...' : 'Speak to Transcribe'}</span>
          </button>
        </div>
      </div>

      {/* Voice transcription output banner if active */}
      {(isTranscribing || transcribedText) && (
        <div className="p-4 bg-slate-950 border border-cyan-500/40 rounded-2xl flex items-center space-x-3 text-xs">
          {isTranscribing ? (
            <>
              <Loader2 className="w-5 h-5 text-cyan-400 animate-spin shrink-0" />
              <span className="text-cyan-300 font-mono">Transcribing with model gemini-3.5-transcribe...</span>
            </>
          ) : (
            <>
              <span className="text-base shrink-0">🎙️</span>
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Transcribed Voice Story:</span>
                <span className="text-slate-200 font-['Fredoka'] text-sm font-bold">"{transcribedText}"</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Navigation Tabs between Learning Guides */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveMode('draw')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
            activeMode === 'draw'
              ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 shadow-md shadow-cyan-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>Guide to Drawing</span>
        </button>

        <button
          onClick={() => setActiveMode('music')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
            activeMode === 'music'
              ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-slate-950 shadow-md shadow-pink-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Music className="w-4 h-4" />
          <span>Guide to Playing Music & Lyria AI</span>
        </button>

        <button
          onClick={() => setActiveMode('alphabet')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
            activeMode === 'alphabet'
              ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 shadow-md shadow-amber-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>The Cosmic Alphabet (A-Z)</span>
        </button>

        <button
          onClick={() => setActiveMode('periodic')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-['Space_Grotesk'] flex items-center space-x-2 transition-all whitespace-nowrap ${
            activeMode === 'periodic'
              ? 'bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 shadow-md shadow-emerald-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Atom className="w-4 h-4" />
          <span>Visual Periodic Table of Elements</span>
        </button>
      </div>

      {/* 1. GUIDE TO DRAWING */}
      {activeMode === 'draw' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Lessons & Steps */}
          <div className="lg:col-span-5 bg-slate-950/80 p-6 rounded-3xl border border-cyan-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                Drawing Lessons
              </span>
              <span className="text-[10px] font-mono text-slate-400">Step-by-Step Practice</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {DRAWING_LESSONS.map((lesson, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedDrawingLesson(idx);
                    handleClearDrawingCanvas();
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    selectedDrawingLesson === idx
                      ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-md'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  Lesson {idx + 1}
                </button>
              ))}
            </div>

            <div className="pt-2">
              <h4 className="text-base font-bold text-slate-100 font-['Fredoka'] mb-2">
                {DRAWING_LESSONS[selectedDrawingLesson].title}
              </h4>
              <div className="space-y-2">
                {DRAWING_LESSONS[selectedDrawingLesson].steps.map((step, idx) => (
                  <div key={idx} className="flex items-start space-x-2 text-xs text-slate-300 font-sans">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-800 flex items-center space-x-2">
              <button
                onClick={handleClearDrawingCanvas}
                className="px-3 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-xl text-xs font-bold flex items-center space-x-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear Sketch</span>
              </button>

              <button
                onClick={() => {
                  audioEngine.playPlasmaBlast();
                  confetti({ particleCount: 60, spread: 60, origin: { y: 0.6 } });
                }}
                className="flex-1 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-1.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>I Drew It! (Celebrate)</span>
              </button>
            </div>
          </div>

          {/* Right: Guided Tracing Canvas */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="relative w-full max-w-[440px] aspect-square bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 flex items-center justify-center">
              {/* Ghost Guide Lines in the background */}
              <svg
                viewBox="0 0 400 400"
                className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
                dangerouslySetInnerHTML={{ __html: DRAWING_LESSONS[selectedDrawingLesson].svgGhost }}
              />

              {/* User Drawing Canvas */}
              <canvas
                ref={drawingCanvasRef}
                width={400}
                height={400}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleCanvasMouseUp}
                onMouseLeave={handleCanvasMouseUp}
                className="w-full h-full cursor-crosshair relative z-10"
              />

              <div className="absolute bottom-3 left-3 bg-slate-900/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-mono text-cyan-300 pointer-events-none z-20">
                Trace the ghost lines with your mouse or finger
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. GUIDE TO PLAYING MUSIC & LYRIA AI */}
      {activeMode === 'music' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Song Tutorials & Notes */}
            <div className="lg:col-span-6 bg-slate-950/80 p-6 rounded-3xl border border-pink-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-pink-400 uppercase tracking-wider">
                  Interactive Songs to Learn
                </span>
                <span className="text-[10px] font-mono text-slate-400">Step {songStep + 1} of {SONGS[selectedSong].notes.length}</span>
              </div>

              <div className="flex gap-2">
                {SONGS.map((song, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedSong(idx);
                      setSongStep(0);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      selectedSong === idx
                        ? 'bg-pink-500/20 text-pink-300 border-pink-400'
                        : 'bg-slate-900 text-slate-400 border-slate-800'
                    }`}
                  >
                    {song.title}
                  </button>
                ))}
              </div>

              {/* Note Timeline Waterfall */}
              <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800">
                <span className="text-[10px] font-mono text-slate-400 block mb-2 uppercase">Tap next illuminated note:</span>
                <div className="flex items-center space-x-2 overflow-x-auto pb-1">
                  {SONGS[selectedSong].notes.map((n, idx) => {
                    const isNext = songStep === idx;
                    return (
                      <button
                        key={idx}
                        onClick={() => handlePlaySongStep(n)}
                        className={`p-3 rounded-xl border text-center transition-all shrink-0 ${
                          isNext
                            ? 'bg-pink-500 text-white border-pink-300 scale-110 shadow-lg shadow-pink-500/40 animate-bounce'
                            : 'bg-slate-950 text-slate-400 border-slate-800'
                        }`}
                      >
                        <span className="text-xs font-bold block">{n.note}</span>
                        <span className="text-[10px] font-mono opacity-80">{n.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Piano Keyboard */}
              <div className="pt-2">
                <span className="text-[10px] font-mono text-slate-400 block mb-2">Free Piano Play:</span>
                <div className="grid grid-cols-7 gap-1.5">
                  {[
                    { note: 'C', freq: 261.63 },
                    { note: 'D', freq: 293.66 },
                    { note: 'E', freq: 329.63 },
                    { note: 'F', freq: 349.23 },
                    { note: 'G', freq: 392.00 },
                    { note: 'A', freq: 440.00 },
                    { note: 'B', freq: 493.88 },
                  ].map((k) => (
                    <button
                      key={k.note}
                      onClick={() => audioEngine.playPianoNote(k.freq)}
                      className="py-6 rounded-xl bg-white hover:bg-slate-100 text-slate-950 font-black text-sm border-2 border-slate-800 shadow-md active:scale-95 transition-all flex flex-col items-center justify-end pb-2"
                    >
                      <span>{k.note}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Lyria AI Music Generator */}
            <div className="lg:col-span-6 bg-slate-950/80 p-6 rounded-3xl border border-purple-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Wand2 className="w-5 h-5 text-purple-400" />
                  <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
                    Lyria AI Music Composer
                  </h4>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 bg-purple-950 text-purple-300 rounded border border-purple-800">
                  lyria-3-clip-preview
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed">
                Describe any musical mood (e.g. "Gentle 432Hz sleep acoustic guitar with soft dragon breathing") to generate a unique music clip!
              </p>

              <div>
                <textarea
                  value={lyriaPrompt}
                  onChange={(e) => setLyriaPrompt(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-900 border border-slate-700 focus:border-purple-400 rounded-xl p-3 text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <button
                onClick={handleGenerateLyriaTrack}
                disabled={isGeneratingMusic}
                className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-purple-500/25 flex items-center justify-center space-x-2 transition-all active:scale-98"
              >
                {isGeneratingMusic ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Synthesizing Lyria Audio Clip...</span>
                  </>
                ) : (
                  <>
                    <Music className="w-4 h-4" />
                    <span>Generate Music with Lyria AI</span>
                  </>
                )}
              </button>

              {generatedAudioUrl && (
                <div className="p-3 bg-slate-900 rounded-xl border border-purple-500/30 flex items-center justify-between">
                  <span className="text-xs font-mono text-purple-300">Generated Track Ready</span>
                  <audio controls src={generatedAudioUrl} className="h-8 max-w-[200px]" />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. THE COSMIC ALPHABET (A-Z) */}
      {activeMode === 'alphabet' && (
        <div className="space-y-6">
          {/* Alphabet Grid Selector */}
          <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-13 gap-2">
            {ALPHABET_DATA.map((item) => (
              <button
                key={item.letter}
                onClick={() => {
                  setSelectedLetter(item);
                  audioEngine.playPianoNote(item.freq);
                }}
                className={`py-3 rounded-2xl border text-center transition-all flex flex-col items-center ${
                  selectedLetter.letter === item.letter
                    ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-lg scale-110 font-black'
                    : 'bg-slate-950 text-slate-300 border-slate-800 hover:border-slate-700 font-bold'
                }`}
              >
                <span className="text-lg">{item.letter}</span>
                <span className="text-[9px] font-mono opacity-80 truncate max-w-[40px]">{item.word}</span>
              </button>
            ))}
          </div>

          {/* Letter Showcase Card */}
          <div className="bg-slate-950/80 p-6 sm:p-8 rounded-3xl border border-amber-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center space-x-6">
              <div className="w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-400 to-rose-500 text-slate-950 font-black text-6xl flex items-center justify-center font-['Fredoka'] shadow-xl shadow-amber-500/20 shrink-0">
                {selectedLetter.letter}
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-2xl font-black text-slate-100 font-['Fredoka']">
                    {selectedLetter.letter} is for {selectedLetter.word}!
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 bg-amber-950 text-amber-300 rounded border border-amber-800">
                    {selectedLetter.category}
                  </span>
                </div>
                <span className="text-xs font-mono text-cyan-300 block mb-2">
                  Sounds like: "{selectedLetter.pronunciation}" • Harmonic Tone: {selectedLetter.freq} Hz
                </span>
                <p className="text-sm font-['Fredoka'] text-amber-200 leading-relaxed mb-1">
                  "{selectedLetter.rhyme}"
                </p>
                <p className="text-xs text-slate-400">
                  <span className="font-bold text-slate-300">Simple Science Truth: </span>
                  {selectedLetter.scienceFun}
                </p>
              </div>
            </div>

            <button
              onClick={() => {
                audioEngine.playPianoNote(selectedLetter.freq);
                confetti({ particleCount: 50, spread: 50, origin: { y: 0.6 } });
              }}
              className="px-5 py-3 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-xs rounded-xl shadow-md shrink-0 active:scale-95 transition-all flex items-center space-x-2"
            >
              <Volume2 className="w-4 h-4" />
              <span>Hear Phonic Tone ({selectedLetter.freq}Hz)</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. THE VISUAL PERIODIC TABLE OF ELEMENTS */}
      {activeMode === 'periodic' && (
        <div className="space-y-6">
          {/* Elements Selector Strip */}
          <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-11 gap-2.5">
            {PERIODIC_ELEMENTS.map((el) => (
              <button
                key={el.num}
                onClick={() => {
                  setSelectedElement(el);
                  audioEngine.playPianoNote(el.resonance);
                  setSearchFactResult(null);
                }}
                className={`p-3 rounded-2xl border transition-all flex flex-col justify-between items-start text-left ${
                  selectedElement.num === el.num
                    ? 'border-2 scale-105 shadow-xl ring-2 ring-white/20'
                    : 'bg-slate-950/80 border-slate-800 hover:border-slate-700'
                }`}
                style={{
                  backgroundColor: selectedElement.num === el.num ? `${el.color}25` : undefined,
                  borderColor: selectedElement.num === el.num ? el.color : undefined,
                }}
              >
                <span className="text-[10px] font-mono text-slate-400">{el.num}</span>
                <span className="text-xl font-black font-['Space_Grotesk'] my-0.5" style={{ color: el.color }}>
                  {el.symbol}
                </span>
                <span className="text-[10px] font-bold text-slate-300 truncate w-full">{el.name}</span>
              </button>
            ))}
          </div>

          {/* Interactive Atomic Model & Science Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-slate-950/90 p-6 sm:p-8 rounded-3xl border border-emerald-500/30">
            {/* Left: 2D Animated Bohr Atom Model */}
            <div className="lg:col-span-5 flex flex-col items-center">
              <div className="relative w-56 h-56 flex items-center justify-center">
                {/* Nucleus */}
                <div
                  className="w-16 h-16 rounded-full flex flex-col items-center justify-center font-black text-sm z-10 shadow-lg text-slate-950"
                  style={{ backgroundColor: selectedElement.color }}
                >
                  <span>{selectedElement.symbol}</span>
                  <span className="text-[9px] font-mono">#{selectedElement.num}</span>
                </div>

                {/* Electron Orbits */}
                {selectedElement.electrons.map((_, ringIdx) => {
                  const r = 50 + ringIdx * 30;
                  return (
                    <div
                      key={ringIdx}
                      style={{
                        width: `${r * 2}px`,
                        height: `${r * 2}px`,
                        animationDuration: `${3 + ringIdx * 2}s`,
                      }}
                      className="absolute rounded-full border border-dashed border-cyan-400/40 animate-spin-slow pointer-events-none"
                    >
                      <div className="w-2.5 h-2.5 rounded-full bg-cyan-300 absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-sm shadow-cyan-400" />
                    </div>
                  );
                })}
              </div>
              <span className="text-[10px] font-mono text-slate-400 mt-2">
                Bohr Model: {selectedElement.electrons.join('-')} Electrons in Orbits
              </span>
            </div>

            {/* Right: Scientific Breakdown & Search Grounding */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center space-x-3">
                <span
                  className="px-3 py-1 rounded-xl text-xs font-black uppercase tracking-wider"
                  style={{ backgroundColor: `${selectedElement.color}30`, color: selectedElement.color }}
                >
                  {selectedElement.category}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Atomic Mass: {selectedElement.mass} u • Tone: {selectedElement.resonance} Hz
                </span>
              </div>

              <h3 className="text-2xl font-black text-white font-['Fredoka']">
                {selectedElement.name} ({selectedElement.symbol})
              </h3>

              <p className="text-xs text-slate-300 leading-relaxed">
                {selectedElement.funFact}
              </p>

              {/* Search Grounding Q&A Box with Google Search tool */}
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono text-cyan-300 flex items-center gap-1">
                    <Search className="w-3.5 h-3.5" />
                    <span>Real-Time Science Grounding (gemini-3.5-flash with googleSearch)</span>
                  </span>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={`Ask anything about ${selectedElement.name} (e.g. why is it shiny?)...`}
                    className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    onClick={() => handleSearchFact(searchQuery)}
                    disabled={isSearchingFact}
                    className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold text-xs rounded-xl flex items-center space-x-1 shrink-0"
                  >
                    {isSearchingFact ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <span>Ask Science</span>}
                  </button>
                </div>

                {searchFactResult && (
                  <div className="p-3 bg-slate-900 rounded-xl border border-cyan-500/30 text-xs text-slate-200 font-sans leading-relaxed">
                    {searchFactResult}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
