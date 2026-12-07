import React, { useRef, useState, useEffect } from 'react';
import { ColoringBook, ColoringPageData } from '../types';
import { generatePageSVG, generateCoverSVG } from '../utils/lineArtTemplates';
import { audioEngine } from '../utils/audioEngine';
import { svgToDataURL, generateColoringBookPDF } from '../utils/pdfGenerator';
import confetti from 'canvas-confetti';
import {
  Paintbrush,
  PaintBucket,
  Eraser,
  Sparkles,
  Undo2,
  Redo2,
  Download,
  Printer,
  Wand2,
  RotateCcw,
  ZoomIn,
  CheckCircle2,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Flame,
  Layers,
  Image as ImageIcon,
  Cpu,
  Loader2,
  Eye,
  GripVertical,
  ArrowLeftRight,
} from 'lucide-react';

interface ColoringStudioProps {
  book: ColoringBook;
  activePageIndex: number;
  onSelectPage: (idx: number) => void;
  onUpdatePageColoredImage: (pageIndex: number, dataUrl: string) => void;
  onGenerateAIImage: (pageNumber: number, size: '1K' | '2K' | '4K') => Promise<void>;
  isGeneratingAI: boolean;
  onOpenGiftShare: () => void;
  onOpenPrintPreview?: () => void;
  onReorderPages?: (newPages: ColoringPageData[]) => void;
}

const PALETTE = [
  // Classic Bright
  '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16', '#10b981',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1', '#8b5cf6', '#d946ef',
  '#ec4899', '#f43f5e',
  // Neon Cyber / Plasma
  '#39ff14', '#00ffff', '#ff073a', '#ffff00', '#ff00ff', '#ff5f1f',
  // Earth & Cosmic
  '#1e293b', '#64748b', '#94a3b8', '#ffffff', '#78350f', '#b45309',
];

export const ColoringStudio: React.FC<ColoringStudioProps> = ({
  book,
  activePageIndex,
  onSelectPage,
  onUpdatePageColoredImage,
  onGenerateAIImage,
  isGeneratingAI,
  onOpenGiftShare,
  onOpenPrintPreview,
  onReorderPages,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selectedColor, setSelectedColor] = useState<string>('#3b82f6');
  const [activeTool, setActiveTool] = useState<'brush' | 'bucket' | 'neon' | 'eraser' | 'rainbow'>('brush');
  const [brushSize, setBrushSize] = useState<number>(14);
  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyStep, setHistoryStep] = useState<number>(-1);
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [selectedImageSize, setSelectedImageSize] = useState<'1K' | '2K' | '4K'>('1K');
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  // Drag and Drop Page Reordering State
  const [draggedPageIndex, setDraggedPageIndex] = useState<number | null>(null);
  const [dropTargetIndex, setDropTargetIndex] = useState<number | null>(null);
  const [isStoryboardOpen, setIsStoryboardOpen] = useState<boolean>(true);

  const activePage: ColoringPageData | null =
    activePageIndex > 0 ? book.pages[activePageIndex - 1] : null;

  // Load line art into canvas when active page changes
  useEffect(() => {
    loadPageToCanvas();
  }, [activePageIndex, activePage?.imageUrl, activePage?.svgTemplate]);

  const loadPageToCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    canvas.width = 800;
    canvas.height = 1000;

    // Background white
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (activePageIndex === 0) {
      // Cover preview
      let coverImgSrc = book.cover.coverImageUrl;
      if (!coverImgSrc) {
        const coverSvg = generateCoverSVG(book.childName, book.theme);
        coverImgSrc = await svgToDataURL(coverSvg, 800, 1000);
      }
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        saveState();
      };
      img.src = coverImgSrc;
      return;
    }

    // Coloring Page (1 to 5)
    let pageImgSrc = activePage?.coloredDataUrl || activePage?.imageUrl;
    if (!pageImgSrc) {
      const svg = activePage?.svgTemplate || generatePageSVG(activePageIndex, book.childName, book.theme);
      pageImgSrc = await svgToDataURL(svg, 800, 1000);
    }

    const img = new Image();
    img.onload = () => {
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      saveState();
    };
    img.src = pageImgSrc;
  };

  const saveState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const newHistory = history.slice(0, historyStep + 1);
    newHistory.push(imgData);
    setHistory(newHistory);
    setHistoryStep(newHistory.length - 1);

    // Sync colored data to parent
    if (activePageIndex > 0) {
      onUpdatePageColoredImage(activePageIndex - 1, canvas.toDataURL('image/png'));
    }
  };

  const handleUndo = () => {
    if (historyStep > 0) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      if (!canvas || !ctx) return;

      const prevStep = historyStep - 1;
      ctx.putImageData(history[prevStep], 0, 0);
      setHistoryStep(prevStep);
      audioEngine.playBubblePop();
    }
  };

  const handleRedo = () => {
    if (historyStep < history.length - 1) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d', { willReadFrequently: true });
      if (!canvas || !ctx) return;

      const nextStep = historyStep + 1;
      ctx.putImageData(history[nextStep], 0, 0);
      setHistoryStep(nextStep);
      audioEngine.playBubblePop();
    }
  };

  // Canvas Drawing & Flood Fill
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (activePageIndex === 0) return; // Cover is preview
    const { x, y } = getCanvasCoords(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;

    if (activeTool === 'bucket') {
      floodFill(Math.round(x), Math.round(y), selectedColor);
      audioEngine.playBubblePop();
      saveState();
      return;
    }

    setIsDrawing(true);
    ctx.beginPath();
    ctx.moveTo(x, y);

    applyBrushStyle(ctx);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || activePageIndex === 0 || activeTool === 'bucket') return;
    const { x, y } = getCanvasCoords(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { willReadFrequently: true });
    if (!canvas || !ctx) return;

    applyBrushStyle(ctx);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handleMouseUp = () => {
    if (isDrawing) {
      setIsDrawing(false);
      saveState();
      audioEngine.playBubblePop();
    }
  };

  const applyBrushStyle = (ctx: CanvasRenderingContext2D) => {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (activeTool === 'eraser') {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = brushSize * 1.5;
      ctx.shadowBlur = 0;
    } else if (activeTool === 'neon') {
      ctx.strokeStyle = selectedColor;
      ctx.lineWidth = brushSize;
      ctx.shadowColor = selectedColor;
      ctx.shadowBlur = 12;
    } else if (activeTool === 'rainbow') {
      const rainbowColors = ['#f43f5e', '#f59e0b', '#10b981', '#06b6d4', '#8b5cf6'];
      const randomColor = rainbowColors[Math.floor(Math.random() * rainbowColors.length)];
      ctx.strokeStyle = randomColor;
      ctx.lineWidth = brushSize;
      ctx.shadowBlur = 4;
      ctx.shadowColor = randomColor;
    } else {
      // standard brush
      ctx.strokeStyle = selectedColor;
      ctx.lineWidth = brushSize;
      ctx.shadowBlur = 0;
    }
  };

  // High-performance Flood Fill algorithm for thick-line coloring zones
  const floodFill = (startX: number, startY: number, fillColorHex: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imgData.data;
    const width = canvas.width;
    const height = canvas.height;

    // Convert hex to RGB
    const fillR = parseInt(fillColorHex.slice(1, 3), 16);
    const fillG = parseInt(fillColorHex.slice(3, 5), 16);
    const fillB = parseInt(fillColorHex.slice(5, 7), 16);

    const startPos = (startY * width + startX) * 4;
    const startR = data[startPos];
    const startG = data[startPos + 1];
    const startB = data[startPos + 2];

    // Don't fill if clicked directly on black line or already the same color
    if (startR < 50 && startG < 50 && startB < 50) return;
    if (Math.abs(startR - fillR) < 10 && Math.abs(startG - fillG) < 10 && Math.abs(startB - fillB) < 10) return;

    const colorMatch = (pos: number) => {
      const r = data[pos];
      const g = data[pos + 1];
      const b = data[pos + 2];
      // Tolerance check
      return (
        Math.abs(r - startR) < 35 &&
        Math.abs(g - startG) < 35 &&
        Math.abs(b - startB) < 35 &&
        // Protect black borders
        (r > 60 || g > 60 || b > 60)
      );
    };

    const pixelStack: [number, number][] = [[startX, startY]];
    const seen = new Uint8Array(width * height);

    while (pixelStack.length > 0) {
      const [curX, curY] = pixelStack.pop()!;
      let y1 = curY;
      while (y1 >= 0 && colorMatch((y1 * width + curX) * 4)) {
        y1--;
      }
      y1++;

      let spanLeft = false;
      let spanRight = false;

      while (y1 < height && colorMatch((y1 * width + curX) * 4)) {
        const pos = (y1 * width + curX) * 4;
        data[pos] = fillR;
        data[pos + 1] = fillG;
        data[pos + 2] = fillB;
        data[pos + 3] = 255;
        seen[y1 * width + curX] = 1;

        if (curX > 0) {
          if (colorMatch((y1 * width + curX - 1) * 4)) {
            if (!spanLeft && !seen[y1 * width + curX - 1]) {
              pixelStack.push([curX - 1, y1]);
              spanLeft = true;
            }
          } else if (spanLeft) {
            spanLeft = false;
          }
        }

        if (curX < width - 1) {
          if (colorMatch((y1 * width + curX + 1) * 4)) {
            if (!spanRight && !seen[y1 * width + curX + 1]) {
              pixelStack.push([curX + 1, y1]);
              spanRight = true;
            }
          } else if (spanRight) {
            spanRight = false;
          }
        }
        y1++;
      }
    }

    ctx.putImageData(imgData, 0, 0);
  };

  // Download printable PDF book
  const handleDownloadPDF = async () => {
    try {
      setIsExportingPDF(true);
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
      await generateColoringBookPDF(book, {
        printMode: 'colored_masterpiece',
        includeCertificate: true,
      });
    } catch (err) {
      console.error('Failed to generate PDF:', err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Reset page to pristine line art
  const handleReset = async () => {
    if (activePageIndex === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const svg = generatePageSVG(activePageIndex, book.childName, book.theme);
    const dataUrl = await svgToDataURL(svg, 800, 1000);
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      saveState();
      audioEngine.playPlasmaBlast();
    };
    img.src = dataUrl;
  };

  // Drag and Drop Page Reorder Handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedPageIndex(index);
    e.dataTransfer.setData('text/plain', String(index));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedPageIndex === null || draggedPageIndex === index) return;
    setDropTargetIndex(index);
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDragLeave = (_e: React.DragEvent) => {
    // Leave handler
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedPageIndex === null || draggedPageIndex === targetIndex) {
      setDraggedPageIndex(null);
      setDropTargetIndex(null);
      return;
    }

    const reordered = [...book.pages];
    const [removed] = reordered.splice(draggedPageIndex, 1);
    reordered.splice(targetIndex, 0, removed);

    // Renumber pageNumber 1..5
    const updated = reordered.map((p, idx) => ({
      ...p,
      pageNumber: idx + 1,
    }));

    if (onReorderPages) {
      onReorderPages(updated);
    }

    // Follow active page
    if (activePageIndex > 0) {
      if (activePageIndex - 1 === draggedPageIndex) {
        onSelectPage(targetIndex + 1);
      } else if (
        draggedPageIndex < activePageIndex - 1 &&
        targetIndex >= activePageIndex - 1
      ) {
        onSelectPage(activePageIndex - 1);
      } else if (
        draggedPageIndex > activePageIndex - 1 &&
        targetIndex <= activePageIndex - 1
      ) {
        onSelectPage(activePageIndex + 1);
      }
    }

    audioEngine.playBubblePop();
    setDraggedPageIndex(null);
    setDropTargetIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedPageIndex(null);
    setDropTargetIndex(null);
  };

  // Accessible Left / Right Nudge Movement
  const handleMovePage = (currentIndex: number, direction: 'left' | 'right') => {
    const targetIndex = direction === 'left' ? currentIndex - 1 : currentIndex + 1;
    if (targetIndex < 0 || targetIndex >= book.pages.length) return;

    const reordered = [...book.pages];
    const [removed] = reordered.splice(currentIndex, 1);
    reordered.splice(targetIndex, 0, removed);

    const updated = reordered.map((p, idx) => ({
      ...p,
      pageNumber: idx + 1,
    }));

    if (onReorderPages) {
      onReorderPages(updated);
    }

    if (activePageIndex - 1 === currentIndex) {
      onSelectPage(targetIndex + 1);
    }

    audioEngine.playBubblePop();
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 bg-slate-900/60 backdrop-blur-xl p-6 rounded-3xl border border-cyan-500/20 shadow-2xl">
      {/* Left Control Column: Tools, Colors & AI Image Generation */}
      <div className="w-full lg:w-80 flex flex-col gap-5">
        {/* Book Header & Page Selector */}
        <div className="bg-slate-950/80 p-4 rounded-2xl border border-cyan-500/30">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
              {activePageIndex === 0
                ? 'Custom Cover'
                : `Page ${activePageIndex} of ${book.pages.length}${
                    activePage?.monthName ? ` • ${activePage.monthName}` : ''
                  }`}
            </span>
            <span className="text-[11px] font-mono px-2 py-0.5 bg-slate-800 text-amber-400 rounded-md border border-amber-500/30">
              LEDGER VERIFIED
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-100 font-['Fredoka'] line-clamp-1 mb-1">
            {activePageIndex === 0 ? book.cover.title : activePage?.title}
          </h3>
          <p className="text-xs text-slate-400 font-sans line-clamp-2">
            {activePageIndex === 0 ? book.cover.subtitle : activePage?.storyRhyme.split('\n')[0]}
          </p>

          {/* Quick Page Picker Tabs (Dynamic 13 Months / Pages) */}
          <div className="flex flex-wrap gap-1 mt-4 max-h-28 overflow-y-auto pr-1">
            <button
              onClick={() => onSelectPage(0)}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-all ${
                activePageIndex === 0
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md shadow-cyan-500/40'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
              }`}
            >
              Cover
            </button>
            {book.pages.map((p, idx) => (
              <button
                key={p.ledgerHash || idx}
                onClick={() => onSelectPage(idx + 1)}
                className={`px-2 py-1 text-xs font-bold rounded-lg border transition-all ${
                  activePageIndex === idx + 1
                    ? 'bg-gradient-to-br from-amber-400 to-rose-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/30'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
                title={p.monthName ? `${p.monthName} (Page ${idx + 1})` : `Page ${idx + 1}`}
              >
                P{idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* AI High-Resolution Image Generator Affordance (gemini-3-pro-image-preview) */}
        <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-4 rounded-2xl border border-rose-500/30 shadow-lg">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-1.5">
              <Cpu className="w-4 h-4 text-rose-400 animate-pulse" />
              <span className="text-xs font-bold font-mono text-rose-300">
                GEMINI 3 PRO IMAGE AI
              </span>
            </div>
            <span className="text-[10px] bg-rose-950/80 text-rose-300 px-1.5 py-0.5 rounded border border-rose-800 font-mono">
              gemini-3-pro-image-preview
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            Generate state-of-the-art thick-line art using Gemini 3 Pro with custom resolution:
          </p>

          {/* Affordance for 1K, 2K, 4K Image Size */}
          <div className="flex items-center space-x-2 mb-3">
            <span className="text-[11px] font-mono text-slate-400">Size:</span>
            {(['1K', '2K', '4K'] as const).map((size) => (
              <button
                key={size}
                onClick={() => setSelectedImageSize(size)}
                className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold border transition-all ${
                  selectedImageSize === size
                    ? 'bg-rose-500/20 text-rose-300 border-rose-400 shadow-sm shadow-rose-500/30'
                    : 'bg-slate-900 text-slate-500 border-slate-800 hover:border-slate-700'
                }`}
              >
                {size}
              </button>
            ))}
          </div>

          <button
            onClick={() => onGenerateAIImage(activePageIndex, selectedImageSize)}
            disabled={isGeneratingAI}
            className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-rose-500/20 flex items-center justify-center space-x-2 transition-all disabled:opacity-50 active:scale-98"
          >
            {isGeneratingAI ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generating {selectedImageSize} Line Art...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4" />
                <span>Generate with Gemini 3 Pro ({selectedImageSize})</span>
              </>
            )}
          </button>
        </div>

        {/* Digital Coloring Tools (Only active for coloring pages 1-5) */}
        {activePageIndex > 0 && (
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-cyan-500/30 space-y-4">
            <span className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider block">
              Coloring Tools
            </span>

            {/* Tool Selection Buttons */}
            <div className="grid grid-cols-4 gap-2">
              <button
                onClick={() => setActiveTool('bucket')}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                  activeTool === 'bucket'
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
                title="Fill Bucket (tap inside line zones)"
              >
                <PaintBucket className="w-4 h-4 mb-1" />
                <span>Fill</span>
              </button>

              <button
                onClick={() => setActiveTool('brush')}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                  activeTool === 'brush'
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-md shadow-cyan-500/20'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
                title="Brush Marker"
              >
                <Paintbrush className="w-4 h-4 mb-1" />
                <span>Brush</span>
              </button>

              <button
                onClick={() => setActiveTool('neon')}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                  activeTool === 'neon'
                    ? 'bg-rose-500/20 text-rose-300 border-rose-400 shadow-md shadow-rose-500/20'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
                title="Glow Plasma Pen"
              >
                <Sparkles className="w-4 h-4 mb-1" />
                <span>Glow</span>
              </button>

              <button
                onClick={() => setActiveTool('eraser')}
                className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-medium transition-all ${
                  activeTool === 'eraser'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400 shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                }`}
                title="White Eraser"
              >
                <Eraser className="w-4 h-4 mb-1" />
                <span>Erase</span>
              </button>
            </div>

            {/* Brush Size Slider */}
            {activeTool !== 'bucket' && (
              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-[11px] font-mono text-slate-400">
                  <span>Stroke Width:</span>
                  <span>{brushSize}px</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="40"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                />
              </div>
            )}

            {/* Color Palette */}
            <div className="space-y-2 pt-2">
              <span className="text-[11px] font-mono text-slate-400 block">Color Palette:</span>
              <div className="grid grid-cols-7 gap-2">
                {PALETTE.map((color) => (
                  <button
                    key={color}
                    onClick={() => {
                      setSelectedColor(color);
                      if (activeTool === 'eraser') setActiveTool('brush');
                      audioEngine.playBubblePop();
                    }}
                    style={{ backgroundColor: color }}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      selectedColor === color
                        ? 'border-white scale-125 shadow-lg'
                        : 'border-slate-700 hover:scale-110'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Undo / Redo / Reset */}
            <div className="flex items-center space-x-2 pt-2">
              <button
                onClick={handleUndo}
                disabled={historyStep <= 0}
                className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-30 rounded-lg border border-slate-800 text-xs font-medium flex items-center justify-center space-x-1"
                title="Undo"
              >
                <Undo2 className="w-3.5 h-3.5" />
                <span>Undo</span>
              </button>
              <button
                onClick={handleRedo}
                disabled={historyStep >= history.length - 1}
                className="flex-1 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 disabled:opacity-30 rounded-lg border border-slate-800 text-xs font-medium flex items-center justify-center space-x-1"
                title="Redo"
              >
                <Redo2 className="w-3.5 h-3.5" />
                <span>Redo</span>
              </button>
              <button
                onClick={handleReset}
                className="p-1.5 bg-slate-900 hover:bg-rose-950/40 text-rose-400 rounded-lg border border-slate-800 hover:border-rose-800 text-xs"
                title="Reset to clean line art"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Big Action: Download Combined 5-Page PDF Book & Gifting */}
        <div className="mt-auto pt-2 space-y-2">
          {onOpenPrintPreview && (
            <button
              onClick={onOpenPrintPreview}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold text-xs rounded-xl flex items-center justify-center space-x-2 transition-all active:scale-98 shadow-sm"
              title="Inspect A4 or US Letter margins before downloading"
            >
              <Eye className="w-4 h-4 text-cyan-400" />
              <span>A4 / US Letter Print Preview</span>
            </button>
          )}

          <button
            onClick={onOpenGiftShare}
            className="w-full py-3 bg-gradient-to-r from-amber-400 via-rose-500 to-pink-500 hover:from-amber-500 hover:to-pink-600 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-rose-500/25 flex items-center justify-center space-x-2 transition-all transform active:scale-98"
          >
            <span>🎁</span>
            <span>Gift & Share: Custom PDF & 3D WebGL</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={isExportingPDF}
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-slate-950 font-black text-xs rounded-xl shadow-xl shadow-teal-500/25 flex items-center justify-center space-x-2 transition-all transform active:scale-98"
          >
            {isExportingPDF ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Compiling 5-Page PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Download Printable PDF Book</span>
              </>
            )}
          </button>
          <p className="text-[10px] text-center text-slate-400 font-mono">
            ★ Custom Cover + 5 Distinct Thick-Line Pages (A4/Letter)
          </p>
        </div>
      </div>

      {/* Right Column: Canvas Artwork Viewport */}
      <div className="flex-1 flex flex-col items-center">
        {/* Storyboard Drag-and-Drop Page Reorder Tray */}
        <div className="w-full max-w-[620px] mb-4 bg-slate-950/80 p-3 sm:p-4 rounded-2xl border border-cyan-500/30 space-y-2.5 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <ArrowLeftRight className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
                13-Month Sovereign Storyboard (Drag & Drop)
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] font-mono bg-emerald-950 text-emerald-300 px-2 py-0.5 rounded border border-emerald-800">
                13 Months Synced ✓
              </span>
              <button
                type="button"
                onClick={() => setIsStoryboardOpen(!isStoryboardOpen)}
                className="text-xs text-slate-400 hover:text-white font-mono"
              >
                {isStoryboardOpen ? 'Hide' : 'Show Tray'}
              </button>
            </div>
          </div>

          {isStoryboardOpen && (
            <div>
              <p className="text-[11px] text-slate-400 mb-2">
                Drag cards to re-sequence the 13 lunar calendar months before PDF export, or use ‹ / › buttons:
              </p>

              {/* 13 Reorderable Page Cards in a scrollable horizontal tray */}
              <div className="flex items-stretch gap-2 overflow-x-auto pb-2 no-scrollbar">
                {book.pages.map((p, idx) => {
                  const isCurrentActive = activePageIndex === idx + 1;
                  const isDragged = draggedPageIndex === idx;
                  const isDropTarget = dropTargetIndex === idx;

                  return (
                    <div
                      key={p.ledgerHash || idx}
                      draggable={true}
                      onDragStart={(e) => handleDragStart(e, idx)}
                      onDragOver={(e) => handleDragOver(e, idx)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, idx)}
                      onDragEnd={handleDragEnd}
                      onClick={() => onSelectPage(idx + 1)}
                      className={`relative cursor-grab active:cursor-grabbing p-1.5 rounded-xl border flex flex-col justify-between transition-all select-none group min-w-[96px] max-w-[108px] shrink-0 ${
                        isDragged
                          ? 'opacity-40 border-dashed border-amber-400 scale-95'
                          : isDropTarget
                          ? 'border-amber-400 ring-2 ring-amber-400/50 scale-105 bg-amber-500/20 shadow-lg'
                          : isCurrentActive
                          ? 'bg-slate-900 border-cyan-400 shadow-md shadow-cyan-500/20 ring-1 ring-cyan-400'
                          : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                      }`}
                      title={`Drag to reorder Month ${idx + 1}: ${p.monthName || p.title}`}
                    >
                      {/* Top Bar: Handle & Page Badge */}
                      <div className="flex items-center justify-between">
                        <GripVertical className="w-3.5 h-3.5 text-slate-500 group-hover:text-amber-400 shrink-0" />
                        <span
                          className={`text-[9px] font-mono font-bold px-1 rounded ${
                            isCurrentActive
                              ? 'bg-cyan-500 text-slate-950'
                              : 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          M{idx + 1}
                        </span>
                      </div>

                      {/* Mini Thumbnail */}
                      <div className="w-full aspect-[4/5] my-1 bg-white rounded-md overflow-hidden flex items-center justify-center p-0.5 border border-slate-700 pointer-events-none">
                        {p.coloredDataUrl || p.imageUrl ? (
                          <img
                            src={p.coloredDataUrl || p.imageUrl}
                            alt={p.title}
                            className="w-full h-full object-contain"
                          />
                        ) : p.svgTemplate ? (
                          <div
                            className="w-full h-full flex items-center justify-center scale-75"
                            dangerouslySetInnerHTML={{ __html: p.svgTemplate }}
                          />
                        ) : (
                          <span className="text-[8px] text-slate-400">P{idx + 1}</span>
                        )}
                      </div>

                      {/* Month Name & Short Title */}
                      <span className="text-[9px] font-['Fredoka'] text-amber-200 line-clamp-1 text-center font-bold">
                        {p.monthName || p.title.split(' ')[0]}
                      </span>

                      {/* Nudge Buttons */}
                      <div className="flex items-center justify-between mt-1 pt-1 border-t border-slate-800/80">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMovePage(idx, 'left');
                          }}
                          disabled={idx === 0}
                          className="p-0.5 text-slate-400 hover:text-white disabled:opacity-20 text-[11px] font-bold"
                          title="Move Left"
                        >
                          ‹
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleMovePage(idx, 'right');
                          }}
                          disabled={idx === book.pages.length - 1}
                          className="p-0.5 text-slate-400 hover:text-white disabled:opacity-20 text-[11px] font-bold"
                          title="Move Right"
                        >
                          ›
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Canvas Card Container */}
        <div className="relative w-full max-w-[620px] aspect-[4/5] bg-white rounded-2xl overflow-hidden shadow-2xl border-4 border-slate-800 flex items-center justify-center">
          <canvas
            ref={canvasRef}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            className={`w-full h-full object-contain ${
              activePageIndex === 0
                ? 'cursor-default'
                : activeTool === 'bucket'
                ? 'cursor-crosshair'
                : 'cursor-cell'
            }`}
          />

          {/* Loading overlay during AI generation */}
          {isGeneratingAI && (
            <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center z-20">
              <Loader2 className="w-12 h-12 text-rose-400 animate-spin mb-3" />
              <h4 className="text-lg font-bold text-white font-['Fredoka']">
                Synthesizing {selectedImageSize} Line Art...
              </h4>
              <p className="text-xs text-rose-200 mt-1 max-w-sm">
                Super Puff is drawing thick crisp outlines with model gemini-3-pro-image-preview. Synchronizing time...
              </p>
            </div>
          )}
        </div>

        {/* Page Science Fact & Cryptographic Ledger Proof Banner */}
        {activePageIndex > 0 && activePage && (
          <div className="w-full max-w-[620px] mt-4 bg-slate-950/90 p-4 rounded-xl border border-cyan-500/30 flex items-center justify-between">
            <div className="flex items-start space-x-3">
              <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-mono font-bold text-cyan-300 block">
                  SIMPLE ADVANCED SCIENCE:
                </span>
                <p className="text-xs text-slate-300">{activePage.scienceFact}</p>
                <span className="text-[10px] font-mono text-slate-500 mt-1 block">
                  Proof of Creation: {activePage.ledgerHash} • Sovereign Creator: {book.childName}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
