import React, { useState, useRef } from 'react';
import { VectorArtElement } from '../types';
import { Palette, Sparkles, Download, Layers, ShieldCheck, RefreshCw, Send, Move, Plus, Trash2, Sun, Waves, Square, Circle } from 'lucide-react';

interface VectorArtStudioProps {
  onSendToComic?: (elementTitle: string) => void;
  onPassTreasureTest: (title: string, type: string, desc: string) => void;
}

const COASTAL_NEON_PALETTE = ['#F27D26', '#00FF88', '#00E5FF', '#FFD700', '#FF007F', '#7000FF', '#050505', '#FFFFFF'];

// SURF SLANG PROFANITY FILTER PRESET
function autoSurfProfanityFilter(text: string): string {
  const badWords: Record<string, string> = {
    hate: 'wipe out on',
    damn: 'holy tubes',
    shit: 'heavy drop',
    fuck: 'gnarly wave',
    stupid: 'kookish',
    bad: 'choppy',
  };
  let cleaned = text;
  Object.entries(badWords).forEach(([bad, surf]) => {
    const reg = new RegExp(`\\b${bad}\\b`, 'gi');
    cleaned = cleaned.replace(reg, surf);
  });
  return cleaned;
}

export const VectorArtStudio: React.FC<VectorArtStudioProps> = ({ onSendToComic, onPassTreasureTest }) => {
  const [viewportFormat, setViewportFormat] = useState<'1:1' | '9:16'>('1:1');
  const [artTitle, setArtTitle] = useState<string>('PEE DUB NEON WAVE');
  const [elements, setElements] = useState<VectorArtElement[]>([
    { id: '1', type: 'rect', x: 0, y: 0, width: 500, height: 500, fill: '#050505' },
    { id: '2', type: 'sunburst', x: 250, y: 200, radius: 90, fill: '#F27D26' },
    { id: '3', type: 'path', x: 0, y: 280, fill: '#00E5FF', text: 'M0,320 Q125,240 250,300 T500,280 L500,500 L0,500 Z' },
    { id: '4', type: 'surfboard', x: 250, y: 350, width: 40, height: 120, fill: '#FFD700' },
    { id: '5', type: 'text', x: 250, y: 440, fill: '#00FF88', text: 'PORT WAIKATO BAR' },
  ]);
  const [selectedColor, setSelectedColor] = useState<string>('#F27D26');
  const [activeTool, setActiveTool] = useState<'sunburst' | 'wave' | 'surfboard' | 'text' | 'circle'>('sunburst');
  const [aiPromptInput, setAiPromptInput] = useState<string>('');
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const canvasWidth = 500;
  const canvasHeight = viewportFormat === '1:1' ? 500 : 888; // 9:16 ratio height

  const handleTitleChange = (val: string) => {
    setArtTitle(autoSurfProfanityFilter(val));
  };

  const handleAddElement = () => {
    const newId = Date.now().toString();
    if (activeTool === 'sunburst') {
      setElements((prev) => [
        ...prev,
        { id: newId, type: 'sunburst', x: canvasWidth / 2, y: canvasHeight / 3, radius: 70, fill: selectedColor },
      ]);
    } else if (activeTool === 'wave') {
      const yPos = canvasHeight * 0.6;
      setElements((prev) => [
        ...prev,
        {
          id: newId,
          type: 'path',
          x: 0,
          y: yPos,
          fill: selectedColor,
          text: `M0,${yPos} Q125,${yPos - 60} 250,${yPos + 20} T500,${yPos} L500,${canvasHeight} L0,${canvasHeight} Z`,
        },
      ]);
    } else if (activeTool === 'surfboard') {
      setElements((prev) => [
        ...prev,
        { id: newId, type: 'surfboard', x: canvasWidth / 2, y: canvasHeight * 0.7, width: 45, height: 130, fill: selectedColor },
      ]);
    } else if (activeTool === 'circle') {
      setElements((prev) => [
        ...prev,
        { id: newId, type: 'circle', x: canvasWidth / 2, y: canvasHeight / 2, radius: 50, fill: selectedColor },
      ]);
    } else if (activeTool === 'text') {
      setElements((prev) => [
        ...prev,
        { id: newId, type: 'text', x: canvasWidth / 2, y: canvasHeight * 0.85, fill: selectedColor, text: 'RIDE THE WAVE 🤙' },
      ]);
    }
  };

  const handleRemoveElement = (id: string) => {
    setElements((prev) => prev.filter((el) => el.id !== id));
  };

  const handleAiGenerate = async () => {
    if (!aiPromptInput.trim()) return;
    setIsAiGenerating(true);

    try {
      const res = await fetch('/api/gemini/vector-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPromptInput, format: viewportFormat }),
      });
      const data = await res.json();

      if (data.data) {
        setArtTitle(autoSurfProfanityFilter(data.data.title || 'NEON COASTAL VECTOR'));
        // Generate coastal neon elements based on AI response
        const newEls: VectorArtElement[] = [
          { id: 'bg', type: 'rect', x: 0, y: 0, width: canvasWidth, height: canvasHeight, fill: '#050505' },
          { id: 'sun', type: 'sunburst', x: canvasWidth / 2, y: canvasHeight * 0.3, radius: 100, fill: data.data.colorPalette?.[0] || '#F27D26' },
          {
            id: 'wave1',
            type: 'path',
            x: 0,
            y: canvasHeight * 0.55,
            fill: data.data.colorPalette?.[1] || '#00FF88',
            text: `M0,${canvasHeight * 0.55} Q125,${canvasHeight * 0.45} 250,${canvasHeight * 0.58} T500,${canvasHeight * 0.55} L500,${canvasHeight} L0,${canvasHeight} Z`,
          },
          {
            id: 'wave2',
            type: 'path',
            x: 0,
            y: canvasHeight * 0.68,
            fill: data.data.colorPalette?.[2] || '#00E5FF',
            text: `M0,${canvasHeight * 0.68} Q180,${canvasHeight * 0.6} 360,${canvasHeight * 0.7} T500,${canvasHeight * 0.68} L500,${canvasHeight} L0,${canvasHeight} Z`,
          },
          { id: 'board', type: 'surfboard', x: canvasWidth / 2, y: canvasHeight * 0.75, width: 45, height: 130, fill: data.data.colorPalette?.[3] || '#FFD700' },
          { id: 'txt', type: 'text', x: canvasWidth / 2, y: canvasHeight * 0.9, fill: '#FFFFFF', text: data.data.title || 'PORT WAIKATO' },
        ];
        setElements(newEls);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiGenerating(false);
    }
  };

  const handleDownloadSVG = () => {
    if (!svgRef.current) return;
    const svgData = new XMLSerializer().serializeToString(svgRef.current);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const svgUrl = URL.createObjectURL(svgBlob);
    const downloadLink = document.createElement('a');
    downloadLink.href = svgUrl;
    downloadLink.download = `${artTitle.toLowerCase().replace(/\s+/g, '-')}-${viewportFormat.replace(':', 'x')}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
  };

  return (
    <div className="space-y-8">
      {/* Studio Header & Viewport Controls */}
      <div className="bg-[#111] border border-[#262626] rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-black font-heading text-white tracking-wide uppercase">
              VECTOR ART STUDIO
            </h2>
            <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-[#F27D26]/20 border border-[#F27D26] text-[#F27D26] font-bold">
              PG SURF FILTER ACTIVE
            </span>
          </div>
          <p className="text-xs font-mono text-neutral-400 mt-1">
            Coastal Neon Palette · 1:1 Square & 9:16 Reel Outputs · Sovereign Pee Dub Art Engine
          </p>
        </div>

        {/* Viewport Format Switcher (1:1 vs 9:16) */}
        <div className="flex items-center gap-1.5 bg-[#050505] p-1.5 rounded-xl border border-[#262626]">
          <button
            onClick={() => setViewportFormat('1:1')}
            className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
              viewportFormat === '1:1'
                ? 'bg-[#F27D26] text-black shadow-[0_0_12px_rgba(242,125,38,0.4)]'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Square className="w-3.5 h-3.5" />
            <span>1:1 SQUARE (POST)</span>
          </button>
          <button
            onClick={() => setViewportFormat('9:16')}
            className={`px-4 py-2 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-1.5 ${
              viewportFormat === '9:16'
                ? 'bg-[#00E5FF] text-black shadow-[0_0_12px_rgba(0,229,255,0.4)]'
                : 'text-neutral-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>9:16 STORY / REEL</span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Canvas Display Viewport */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[#050505] border-2 border-[#262626] rounded-2xl p-4 lg:p-6 shadow-inner relative overflow-hidden">
          {/* Title Edit Bar */}
          <div className="w-full mb-4 flex items-center gap-2">
            <span className="text-xs font-mono text-neutral-400 uppercase font-semibold">Title:</span>
            <input
              type="text"
              value={artTitle}
              onChange={(e) => handleTitleChange(e.target.value)}
              className="flex-1 bg-[#161616] border border-[#333] focus:border-[#F27D26] text-white px-3 py-1.5 rounded text-xs font-mono font-bold uppercase focus:outline-none"
            />
          </div>

          {/* SVG Canvas Container */}
          <div
            className="border-2 border-[#333] rounded-xl shadow-2xl overflow-hidden bg-black transition-all flex items-center justify-center relative"
            style={{
              width: '100%',
              maxWidth: viewportFormat === '1:1' ? '450px' : '340px',
              aspectRatio: viewportFormat === '1:1' ? '1/1' : '9/16',
            }}
          >
            <svg
              ref={svgRef}
              viewBox={`0 0 ${canvasWidth} ${canvasHeight}`}
              className="w-full h-full"
            >
              {/* Background Rect */}
              <rect x="0" y="0" width={canvasWidth} height={canvasHeight} fill="#050505" />

              {/* Render Elements */}
              {elements.map((el) => {
                if (el.type === 'sunburst') {
                  return (
                    <g key={el.id}>
                      <circle cx={el.x} cy={el.y} r={el.radius || 70} fill={el.fill} opacity="0.85" />
                      {Array.from({ length: 12 }).map((_, i) => (
                        <line
                          key={i}
                          x1={el.x}
                          y1={el.y}
                          x2={el.x + Math.cos((i * Math.PI) / 6) * ((el.radius || 70) + 30)}
                          y2={el.y + Math.sin((i * Math.PI) / 6) * ((el.radius || 70) + 30)}
                          stroke={el.fill}
                          strokeWidth="3"
                          opacity="0.6"
                        />
                      ))}
                    </g>
                  );
                }
                if (el.type === 'path') {
                  return <path key={el.id} d={el.text} fill={el.fill} opacity="0.85" />;
                }
                if (el.type === 'surfboard') {
                  return (
                    <g key={el.id}>
                      <ellipse
                        cx={el.x}
                        cy={el.y}
                        rx={(el.width || 40) / 2}
                        ry={(el.height || 120) / 2}
                        fill={el.fill}
                        stroke="#050505"
                        strokeWidth="3"
                      />
                      <line
                        x1={el.x}
                        y1={el.y - (el.height || 120) / 2 + 5}
                        x2={el.x}
                        y2={el.y + (el.height || 120) / 2 - 5}
                        stroke="#050505"
                        strokeWidth="2"
                      />
                    </g>
                  );
                }
                if (el.type === 'circle') {
                  return <circle key={el.id} cx={el.x} cy={el.y} r={el.radius || 40} fill={el.fill} opacity="0.8" />;
                }
                if (el.type === 'text') {
                  return (
                    <text
                      key={el.id}
                      x={el.x}
                      y={el.y}
                      fill={el.fill}
                      fontSize="24"
                      fontWeight="900"
                      fontFamily="Outfit, sans-serif"
                      textAnchor="middle"
                      letterSpacing="2"
                    >
                      {el.text}
                    </text>
                  );
                }
                return null;
              })}
            </svg>
          </div>

          {/* Canvas Export & Action Bar */}
          <div className="w-full flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-[#262626]">
            <button
              onClick={handleDownloadSVG}
              className="bg-[#161616] hover:bg-[#222] border border-[#333] text-white px-4 py-2.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-4 h-4 text-[#00FF88]" />
              <span>EXPORT SVG</span>
            </button>

            {onSendToComic && (
              <button
                onClick={() => onSendToComic(artTitle)}
                className="bg-[#00E5FF]/20 hover:bg-[#00E5FF]/30 border border-[#00E5FF] text-[#00E5FF] px-4 py-2.5 rounded-lg text-xs font-mono font-bold flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>SEND TO COMIC BUILDER</span>
              </button>
            )}

            <button
              onClick={() =>
                onPassTreasureTest(
                  artTitle,
                  'Vector Artwork',
                  `Crafted a stunning ${viewportFormat} coastal neon vector art piece with ${elements.length} elements!`
                )
              }
              className="bg-[#F27D26] hover:bg-[#e06d19] text-black px-4 py-2.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 shadow-[0_0_15px_rgba(242,125,38,0.3)]"
            >
              <Sparkles className="w-4 h-4" />
              <span>PASS TREASURE TEST 🤙</span>
            </button>
          </div>
        </div>

        {/* Tools & AI Vector Prompt Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          {/* AI Vector Prompt Generator */}
          <div className="bg-[#111] border-2 border-[#00E5FF]/40 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#00E5FF]" />
              <h3 className="font-extrabold text-sm text-white uppercase font-heading">
                AI VECTOR PROMPT GENERATOR
              </h3>
            </div>
            <p className="text-xs text-neutral-400 font-mono">
              Describe your coastal vibe. Studio AI will craft neon shapes and surf palettes.
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                value={aiPromptInput}
                onChange={(e) => setAiPromptInput(e.target.value)}
                placeholder="e.g. Sunset barrel wave at Port Waikato bar..."
                className="flex-1 bg-[#161616] border border-[#333] focus:border-[#00E5FF] text-white px-3 py-2 rounded-lg text-xs font-mono focus:outline-none"
              />
              <button
                onClick={handleAiGenerate}
                disabled={isAiGenerating}
                className="bg-[#00E5FF] hover:bg-[#00b8cc] text-black font-extrabold px-4 py-2 rounded-lg text-xs uppercase flex items-center gap-1 transition-transform active:scale-95 disabled:opacity-50"
              >
                {isAiGenerating ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'GENERATE'}
              </button>
            </div>
          </div>

          {/* Coastal Neon Palette Selector */}
          <div className="bg-[#111] border border-[#262626] rounded-2xl p-5 space-y-3">
            <label className="text-xs font-mono text-neutral-400 uppercase font-semibold block">
              Coastal Neon Palette
            </label>
            <div className="flex items-center gap-2.5">
              {COASTAL_NEON_PALETTE.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded-full border-2 transition-transform ${
                    selectedColor === color ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Shape & Tool Palette */}
          <div className="bg-[#111] border border-[#262626] rounded-2xl p-5 space-y-4">
            <label className="text-xs font-mono text-neutral-400 uppercase font-semibold block">
              Vector Shape Tools
            </label>

            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'sunburst', label: 'Sunburst', icon: Sun },
                { id: 'wave', label: 'Neon Wave', icon: Waves },
                { id: 'surfboard', label: 'Surfboard', icon: Layers },
                { id: 'circle', label: 'Circle', icon: Circle },
                { id: 'text', label: 'Text Badge', icon: Square },
              ].map((tool) => (
                <button
                  key={tool.id}
                  onClick={() => setActiveTool(tool.id as any)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-mono transition-all ${
                    activeTool === tool.id
                      ? 'border-[#F27D26] bg-[#F27D26]/10 text-[#F27D26] font-bold'
                      : 'border-[#262626] bg-[#161616] text-neutral-400 hover:text-white'
                  }`}
                >
                  <tool.icon className="w-5 h-5" />
                  <span>{tool.label}</span>
                </button>
              ))}
            </div>

            <button
              onClick={handleAddElement}
              className="w-full bg-[#00FF88] hover:bg-[#00cc6e] text-black font-extrabold py-3 rounded-lg text-xs uppercase flex items-center justify-center gap-2 shadow-[0_0_12px_rgba(0,255,136,0.3)] transition-transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>ADD {activeTool.toUpperCase()} TO CANVAS</span>
            </button>
          </div>

          {/* Canvas Layers Inspector */}
          <div className="bg-[#111] border border-[#262626] rounded-2xl p-5 space-y-3">
            <label className="text-xs font-mono text-neutral-400 uppercase font-semibold block">
              Canvas Elements ({elements.length})
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {elements.map((el, i) => (
                <div
                  key={el.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-[#050505] border border-[#222] text-xs font-mono"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: el.fill }} />
                    <span className="text-white uppercase font-bold">
                      {i + 1}. {el.type}
                    </span>
                  </div>
                  {el.id !== '1' && (
                    <button
                      onClick={() => handleRemoveElement(el.id)}
                      className="text-neutral-500 hover:text-red-400 p-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
