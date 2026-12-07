import React, { useState } from 'react';
import { ColoringBook, PDFExportOptions } from '../types';
import { generateColoringBookPDF } from '../utils/pdfGenerator';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  Printer,
  Download,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  FileText,
  Sliders,
  Sparkles,
  BookOpen,
  Check,
  Eye,
  Scissors,
} from 'lucide-react';

interface PrintPreviewOverlayProps {
  book: ColoringBook;
  isOpen: boolean;
  onClose: () => void;
  initialFormat?: 'a4' | 'letter';
}

export const PrintPreviewOverlay: React.FC<PrintPreviewOverlayProps> = ({
  book,
  isOpen,
  onClose,
  initialFormat = 'a4',
}) => {
  const [paperFormat, setPaperFormat] = useState<'a4' | 'letter'>(initialFormat);
  const [activePageIndex, setActivePageIndex] = useState<number>(0); // 0 = Cover, 1..5 = Pages, 6 = Certificate
  const [showMargins, setShowMargins] = useState<boolean>(true);
  const [viewSpread, setViewSpread] = useState<boolean>(false);
  const [paperFinish, setPaperFinish] = useState<'white' | 'cream' | 'recycled'>('white');
  const [printMode, setPrintMode] = useState<'blank' | 'colored'>('colored');
  const [isExporting, setIsExporting] = useState<boolean>(false);

  if (!isOpen) return null;

  // Aspect ratio calculations:
  // A4: 210 / 297 = 0.707 (height / width = 1.414)
  // US Letter: 8.5 / 11 = 0.772 (height / width = 1.294)
  const isA4 = paperFormat === 'a4';
  const paperAspectClass = isA4 ? 'aspect-[210/297]' : 'aspect-[8.5/11]';

  // Paper finish styling
  const finishStyles = {
    white: 'bg-white text-slate-900 shadow-2xl',
    cream: 'bg-[#fdfaf2] text-amber-950 shadow-2xl border border-amber-100',
    recycled: 'bg-[#f5f2eb] text-slate-800 shadow-2xl border border-stone-200',
  };

  const handleDownloadPDF = async () => {
    try {
      setIsExporting(true);
      audioEngine.playPlasmaBlast();
      confetti({ particleCount: 75, spread: 70, origin: { y: 0.6 } });

      await generateColoringBookPDF(book, {
        printMode: printMode === 'blank' ? 'blank_for_crayons' : 'colored_masterpiece',
        includeCertificate: true,
        includeDedication: true,
        paperFormat: paperFormat,
      });
    } catch (err) {
      console.error('PDF Download failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  const handleBrowserPrint = () => {
    audioEngine.playBubblePop();
    window.print();
  };

  // Helper to render content for a specific page index
  const renderPageSheetContent = (pageIdx: number) => {
    if (pageIdx === 0) {
      // Cover page
      return (
        <div className="w-full h-full flex flex-col justify-between p-6 sm:p-8 select-none">
          <div className="text-center space-y-2">
            <span className="text-[10px] font-mono font-bold tracking-widest text-amber-600 uppercase">
              DRAGON 9 OFFICIAL PRINTABLE BOOKLET
            </span>
            <h1 className="text-2xl sm:text-3xl font-black font-['Fredoka'] text-sky-900 leading-tight">
              {book.cover.title}
            </h1>
            <p className="text-xs sm:text-sm font-bold text-amber-600 font-['Space_Grotesk']">
              {book.cover.subtitle}
            </p>
          </div>

          {/* Central Cover Illustration Preview */}
          <div className="my-auto flex flex-col items-center justify-center">
            {book.cover.coverImageUrl ? (
              <img
                src={book.cover.coverImageUrl}
                alt="Book Cover"
                className="max-h-56 sm:max-h-72 object-contain rounded-2xl shadow-md border-4 border-slate-900"
              />
            ) : (
              <div
                className="w-full max-w-[280px] h-48 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center p-2"
                dangerouslySetInnerHTML={{
                  __html: book.pages[0]?.svgTemplate || '',
                }}
              />
            )}
          </div>

          {/* Cover Footer & Dedication */}
          <div className="border-t-2 border-slate-800 pt-3 flex items-center justify-between text-[11px] font-mono text-slate-600">
            <div>
              <span className="block font-bold text-slate-900">
                Creator: {book.childName}
              </span>
              <span>Theme: {book.theme}</span>
            </div>
            <div className="text-right">
              <span className="block font-bold text-amber-700">
                {book.giverName ? `Gifted by: ${book.giverName}` : 'Sovereign Edition'}
              </span>
              <span className="text-[10px]">Standard {isA4 ? 'A4' : 'US Letter'} Format</span>
            </div>
          </div>
        </div>
      );
    }

    if (pageIdx >= 1 && pageIdx <= book.pages.length) {
      // Pages 1 to 13 (Months 1 to 13)
      const pageData = book.pages[pageIdx - 1];
      const pageImageSrc =
        printMode === 'colored'
          ? pageData.coloredDataUrl || pageData.imageUrl
          : null;

      return (
        <div className="w-full h-full flex flex-col justify-between p-6 sm:p-8 select-none">
          {/* Header Story Rhyme */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-500">
              <span>
                PAGE {pageData.pageNumber} OF {book.pages.length}
                {pageData.monthName ? ` • ${pageData.monthName.toUpperCase()}` : ''}
              </span>
              <span className="text-amber-600">DRAGON 9 TIME</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black font-['Fredoka'] text-slate-900">
              {pageData.title}
            </h2>
            <p className="text-xs sm:text-sm font-['Fredoka'] text-slate-700 whitespace-pre-line leading-relaxed italic bg-amber-50/80 p-2.5 rounded-xl border border-amber-200/60">
              "{pageData.storyRhyme}"
            </p>
          </div>

          {/* Center: High-contrast Line Art or Child's Colored Artwork */}
          <div className="my-auto flex items-center justify-center p-2">
            {pageImageSrc ? (
              <img
                src={pageImageSrc}
                alt={pageData.title}
                className="max-h-56 sm:max-h-72 object-contain rounded-xl shadow-md border-2 border-slate-900"
              />
            ) : pageData.svgTemplate ? (
              <div
                className="w-full max-w-[340px] h-60 rounded-xl overflow-hidden flex items-center justify-center"
                dangerouslySetInnerHTML={{ __html: pageData.svgTemplate }}
              />
            ) : (
              <div className="w-full h-48 border-2 border-dashed border-slate-400 rounded-xl flex items-center justify-center text-xs font-mono text-slate-400">
                Thick-line artwork vector ready for printing
              </div>
            )}
          </div>

          {/* Footer Simple Science Fact */}
          <div className="border-t-2 border-slate-900 pt-2.5 flex items-start justify-between text-[11px] font-mono text-slate-600">
            <div className="max-w-[80%]">
              <span className="font-bold text-sky-800 block">★ SIMPLE SCIENCE FACT:</span>
              <span className="text-[10px] text-slate-600 font-sans">{pageData.scienceFact}</span>
            </div>
            <span className="text-[9px] font-mono text-slate-400">{pageData.ledgerHash.slice(0, 10)}...</span>
          </div>
        </div>
      );
    }

    // Final Page: Ownership Certificate
    return (
      <div className="w-full h-full flex flex-col justify-between p-8 border-8 border-double border-amber-600 bg-amber-50/50 select-none text-slate-900">
        <div className="text-center space-y-1">
          <span className="text-3xl">🐲</span>
          <h2 className="text-2xl font-black font-['Fredoka'] text-amber-800 uppercase">
            Certificate of Verifiable Ownership
          </h2>
          <p className="text-xs font-mono text-slate-600">
            DRAGON 9 SOVEREIGN CREATIVE ASSET CONSENSUS
          </p>
        </div>

        <div className="text-center space-y-3 font-['Space_Grotesk'] my-auto">
          <p className="text-sm text-slate-700">This certifies that the 5-page original coloring book:</p>
          <div className="text-xl font-bold text-sky-900 font-['Fredoka']">
            "{book.childName}'s {book.theme}"
          </div>
          <p className="text-xs text-slate-600 max-w-sm mx-auto leading-relaxed">
            has been cryptographically authenticated with sovereign ownership rights. Ready to color, cherish, and pass the creative cycle forward!
          </p>

          <div className="p-3 bg-white rounded-xl border border-amber-300 max-w-xs mx-auto text-[10px] font-mono text-slate-600 space-y-1">
            <div>ASSET HASH: {book.cover.ledgerHash.slice(0, 24)}...</div>
            <div>MESH NODE: antiX-Dragon9-Node4092</div>
            <div>DATE: {new Date().toLocaleDateString()}</div>
          </div>
        </div>

        <div className="flex items-center justify-between border-t-2 border-amber-400 pt-3 text-xs font-mono">
          <span>Signed: Super Puff 🐲</span>
          <span>Guardian / Creator Verified ✓</span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-2xl flex flex-col overflow-hidden animate-fade-in text-slate-100">
      {/* Top Controls Toolbar */}
      <header className="bg-slate-900/90 border-b border-cyan-500/30 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-bold shadow-md shadow-cyan-500/30">
            <Eye className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black font-['Fredoka'] flex items-center gap-2">
              <span>Print Preview Simulator</span>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-cyan-950 text-cyan-300 rounded border border-cyan-800">
                {paperFormat.toUpperCase()} PAPER
              </span>
            </h2>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              Inspect physical margin boundaries, binding gutters, and print paper texture before downloading
            </p>
          </div>
        </div>

        {/* Paper Format Selector: A4 vs US Letter */}
        <div className="flex items-center space-x-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => {
              audioEngine.playBubblePop();
              setPaperFormat('a4');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all ${
              paperFormat === 'a4'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            A4 (210×297mm)
          </button>
          <button
            onClick={() => {
              audioEngine.playBubblePop();
              setPaperFormat('letter');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all ${
              paperFormat === 'letter'
                ? 'bg-cyan-500 text-slate-950 shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            US Letter (8.5×11")
          </button>
        </div>

        {/* Action Buttons: Print Direct & Download PDF */}
        <div className="flex items-center space-x-2">
          <button
            onClick={handleBrowserPrint}
            className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-bold flex items-center space-x-1.5 active:scale-95 transition-all"
            title="Browser Direct Print (Ctrl+P)"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Print Direct</span>
          </button>

          <button
            onClick={handleDownloadPDF}
            disabled={isExporting}
            className="px-4 py-2 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-amber-500/25 flex items-center space-x-1.5 active:scale-95 transition-all"
          >
            <Download className="w-4 h-4" />
            <span>{isExporting ? 'Generating...' : 'Download PDF'}</span>
          </button>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Sub-bar: Margin Guides, View Mode, Paper Finish */}
      <div className="bg-slate-900/60 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center space-x-3">
          {/* Margins Toggle */}
          <button
            onClick={() => setShowMargins(!showMargins)}
            className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] flex items-center gap-1.5 transition-all ${
              showMargins
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}
          >
            <Scissors className="w-3.5 h-3.5" />
            <span>{showMargins ? 'Print Margins ON' : 'Margins OFF'}</span>
          </button>

          {/* Blank Crayon vs Colored Masterpiece */}
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setPrintMode('blank')}
              className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                printMode === 'blank'
                  ? 'bg-slate-200 text-slate-950'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Blank (Crayons)
            </button>
            <button
              onClick={() => setPrintMode('colored')}
              className={`px-2.5 py-1 rounded text-[11px] font-bold ${
                printMode === 'colored'
                  ? 'bg-rose-500 text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Colored Art
            </button>
          </div>

          {/* Paper Finish simulator */}
          <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-lg border border-slate-800 font-mono text-[11px]">
            <span className="text-slate-500 px-1">Paper:</span>
            {(['white', 'cream', 'recycled'] as const).map((finish) => (
              <button
                key={finish}
                onClick={() => setPaperFinish(finish)}
                className={`px-2 py-0.5 rounded capitalize ${
                  paperFinish === finish
                    ? 'bg-slate-800 text-cyan-300 font-bold'
                    : 'text-slate-400'
                }`}
              >
                {finish}
              </button>
            ))}
          </div>
        </div>

        {/* Page Selector Pills (Cover + 13 Months + Certificate) */}
        <div className="flex items-center space-x-1 overflow-x-auto no-scrollbar max-w-full">
          {['Cover', ...book.pages.map((p, i) => p.monthName ? `M${i + 1}` : `P${i + 1}`), 'Cert'].map((label, idx) => (
            <button
              key={label}
              onClick={() => {
                audioEngine.playBubblePop();
                setActivePageIndex(idx);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold transition-all shrink-0 ${
                activePageIndex === idx
                  ? 'bg-gradient-to-r from-amber-400 to-rose-500 text-slate-950 shadow-md'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Preview Stage (Scaled Virtual Sheet of Paper) */}
      <main className="flex-1 overflow-auto p-4 sm:p-8 flex items-center justify-center bg-slate-950/95 relative">
        <div className="relative flex flex-col items-center">
          {/* The Physical Paper Simulation */}
          <div
            className={`w-[320px] sm:w-[460px] md:w-[540px] max-w-full ${paperAspectClass} ${finishStyles[paperFinish]} rounded-lg relative overflow-hidden transition-all duration-300`}
          >
            {/* Optional Safe Print Margin & Binding Gutter Guides */}
            {showMargins && (
              <div className="absolute inset-0 pointer-events-none z-20">
                {/* 0.5in Print Safe Boundary */}
                <div className="absolute inset-4 sm:inset-6 border-2 border-dashed border-cyan-500/40" />

                {/* Left Gutter / Binding Punch Hole Guide */}
                <div className="absolute top-0 bottom-0 left-0 w-8 sm:w-10 bg-cyan-500/5 border-r border-dashed border-cyan-500/30 flex flex-col justify-around items-center py-8">
                  <div className="w-2 h-2 rounded-full border border-cyan-500/60" />
                  <div className="w-2 h-2 rounded-full border border-cyan-500/60" />
                  <div className="w-2 h-2 rounded-full border border-cyan-500/60" />
                </div>

                <div className="absolute bottom-1 right-2 text-[8px] font-mono text-cyan-600 bg-white/80 px-1 rounded">
                  SAFE PRINT BOUNDARY (0.5" MARGIN)
                </div>
              </div>
            )}

            {/* Render Current Page Content */}
            <div className="w-full h-full relative z-10">
              {renderPageSheetContent(activePageIndex)}
            </div>
          </div>

          {/* Bottom Floating Page Switcher */}
          <div className="mt-4 flex items-center space-x-4 bg-slate-900/90 px-4 py-2 rounded-2xl border border-slate-800 backdrop-blur-md">
            <button
              onClick={() => {
                if (activePageIndex > 0) {
                  audioEngine.playBubblePop();
                  setActivePageIndex(activePageIndex - 1);
                }
              }}
              disabled={activePageIndex === 0}
              className="p-1.5 text-slate-300 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <span className="text-xs font-mono font-bold text-amber-300 text-center min-w-[200px]">
              {activePageIndex === 0
                ? 'Cover Page'
                : activePageIndex === book.pages.length + 1
                ? 'Certificate of Ownership'
                : `Month ${activePageIndex} of ${book.pages.length}: ${
                    book.pages[activePageIndex - 1]?.monthName || book.pages[activePageIndex - 1]?.title.slice(0, 16)
                  }`}
            </span>

            <button
              onClick={() => {
                if (activePageIndex < book.pages.length + 1) {
                  audioEngine.playBubblePop();
                  setActivePageIndex(activePageIndex + 1);
                }
              }}
              disabled={activePageIndex === book.pages.length + 1}
              className="p-1.5 text-slate-300 hover:text-white disabled:opacity-30 rounded-lg hover:bg-slate-800"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};
