import React, { useState } from 'react';
import { ColoringBook, PDFExportOptions } from '../types';
import { generateColoringBookPDF } from '../utils/pdfGenerator';
import { downloadNamed3DWebGLExperience } from '../utils/webglExporter';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  Gift,
  Download,
  Share2,
  Box,
  Printer,
  Copy,
  CheckCircle2,
  Sparkles,
  Heart,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Loader2,
  FileText,
} from 'lucide-react';

interface GiftShareModalProps {
  book: ColoringBook;
  isOpen: boolean;
  onClose: () => void;
  onUpdateDedication: (giver: string, message: string) => void;
}

export const GiftShareModal: React.FC<GiftShareModalProps> = ({
  book,
  isOpen,
  onClose,
  onUpdateDedication,
}) => {
  const [giverName, setGiverName] = useState(book.giverName || 'Sovereign Friend');
  const [dedicationMessage, setDedicationMessage] = useState(
    book.dedicationMessage ||
      'Keep the creative cycle going! Speak your truth boldly, explore advanced science, and add your light to our sovereign mesh!'
  );
  const [printMode, setPrintMode] = useState<'blank_for_crayons' | 'colored_masterpiece' | 'both'>('both');
  const [includeDedication, setIncludeDedication] = useState(true);
  const [includeCertificate, setIncludeCertificate] = useState(true);
  const [isExportingPDF, setIsExportingPDF] = useState(false);
  const [isExportingWebGL, setIsExportingWebGL] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [cycleCount, setCycleCount] = useState(42);

  if (!isOpen) return null;

  // Generate shareable link
  const getShareableGiftLink = () => {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('child', book.childName);
    url.searchParams.set('theme', book.theme);
    url.searchParams.set('giver', giverName);
    return url.toString();
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(getShareableGiftLink());
    setCopiedLink(true);
    audioEngine.playBubblePop();
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Export Custom PDF
  const handleExportCustomPDF = async (selectedMode: 'blank_for_crayons' | 'colored_masterpiece' | 'both') => {
    try {
      setIsExportingPDF(true);
      audioEngine.playPlasmaBlast();
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });

      const options: PDFExportOptions = {
        includeDedication,
        giverName,
        dedicationMessage,
        printMode: selectedMode,
        includeCertificate,
      };

      onUpdateDedication(giverName, dedicationMessage);
      await generateColoringBookPDF(book, options);
    } catch (err) {
      console.error('PDF export error:', err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  // Export 3D Named WebGL Bundle
  const handleExport3DWebGL = () => {
    try {
      setIsExportingWebGL(true);
      audioEngine.playPlasmaBlast();
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.5 } });

      onUpdateDedication(giverName, dedicationMessage);
      downloadNamed3DWebGLExperience(book, giverName, dedicationMessage);
      setCycleCount((c) => c + 1);
    } catch (err) {
      console.error('WebGL export error:', err);
    } finally {
      setIsExportingWebGL(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border-2 border-cyan-500/40 rounded-3xl p-6 sm:p-8 max-w-2xl w-full shadow-2xl relative my-8">
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-rose-500 to-cyan-500 flex items-center justify-center text-xl shadow-lg shadow-amber-500/20">
              🎁
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-black text-slate-100 font-['Fredoka']">
                Gift & Share Hub: Keep The Cycle Going
              </h3>
              <p className="text-xs text-slate-400 font-sans">
                Export custom printable PDFs, standalone 3D WebGL capsules, and collaborate on the mesh.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold transition-all"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6">
          {/* Personalized Gifting Dedication Box */}
          <div className="bg-slate-950/80 p-5 rounded-2xl border border-amber-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                <span>Personal Dedication for {book.childName}</span>
              </span>
              <span className="text-[10px] font-mono text-slate-400">Printed on Page 1 & 3D HUD</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Gifted To:</label>
                <input
                  type="text"
                  value={book.childName}
                  disabled
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-cyan-300 opacity-80"
                />
              </div>
              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">Gifted By (Your Name):</label>
                <input
                  type="text"
                  value={giverName}
                  onChange={(e) => setGiverName(e.target.value)}
                  placeholder="e.g. Grandma, Uncle Steve, Fluid Motion TV"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2 text-xs text-amber-300 font-bold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-[11px] font-mono text-slate-400 block mb-1">
                Dedication Message:
              </label>
              <textarea
                value={dedicationMessage}
                onChange={(e) => setDedicationMessage(e.target.value)}
                rows={2}
                placeholder="Write an inspiring sovereign note..."
                className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-xl p-3 text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-300">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeDedication}
                  onChange={(e) => setIncludeDedication(e.target.checked)}
                  className="accent-amber-400 rounded"
                />
                <span>Include Dedication Page</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeCertificate}
                  onChange={(e) => setIncludeCertificate(e.target.checked)}
                  className="accent-cyan-400 rounded"
                />
                <span>Include Blockchain Ownership Certificate</span>
              </label>
            </div>
          </div>

          {/* TWO MAIN EXPORT PATHWAYS: PRINTABLE PDF & 3D NAMED WEBGL */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* 1. Custom Export to Printable PDF */}
            <div className="bg-slate-950/80 p-5 rounded-2xl border border-cyan-500/30 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <Printer className="w-5 h-5 text-cyan-400" />
                  <h4 className="text-sm font-bold text-slate-100 font-['Space_Grotesk']">
                    Printable PDF Package
                  </h4>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  High-resolution print-ready A4/Letter booklet with custom cover, thick-line pages for crayons, and dedication.
                </p>
              </div>

              <div className="space-y-2">
                <button
                  onClick={() => handleExportCustomPDF('blank_for_crayons')}
                  disabled={isExportingPDF}
                  className="w-full py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 rounded-xl text-xs font-bold flex items-center justify-center space-x-2 transition-all active:scale-98"
                >
                  <FileText className="w-4 h-4" />
                  <span>Download Blank Coloring Book (For Crayons)</span>
                </button>

                <button
                  onClick={() => handleExportCustomPDF('colored_masterpiece')}
                  disabled={isExportingPDF}
                  className="w-full py-2.5 px-3 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-950 rounded-xl text-xs font-black flex items-center justify-center space-x-2 shadow-lg shadow-cyan-500/20 transition-all active:scale-98"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Masterpiece Edition (Preserve Colors)</span>
                </button>
              </div>
            </div>

            {/* 2. 3D Named WebGL for Gifting / Sharing */}
            <div className="bg-slate-950/80 p-5 rounded-2xl border border-rose-500/30 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center space-x-2 mb-1">
                  <Box className="w-5 h-5 text-rose-400" />
                  <h4 className="text-sm font-bold text-slate-100 font-['Space_Grotesk']">
                    3D Named WebGL Capsule
                  </h4>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Self-contained portable interactive 3D book file named for {book.childName}. Can be emailed or opened in any browser offline!
                </p>
              </div>

              <button
                onClick={handleExport3DWebGL}
                disabled={isExportingWebGL}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-black text-xs rounded-xl shadow-lg shadow-rose-500/30 flex items-center justify-center space-x-2 transition-all active:scale-98"
              >
                {isExportingWebGL ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Packing 3D WebGL Bundle...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Download {book.childName}'s 3D WebGL Capsule (.html)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* KEEP THE CYCLE GOING: SHAREABLE LINK & COLLABORATIVE MESH */}
          <div className="bg-gradient-to-r from-emerald-950/60 via-slate-950 to-teal-950/60 p-4 rounded-2xl border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                <RefreshCw className="w-5 h-5 animate-spin-slow" />
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold text-slate-200">
                    Keep The Sovereign Cycle Going
                  </span>
                  <span className="text-[10px] bg-emerald-950 text-emerald-300 font-mono px-2 py-0.5 rounded border border-emerald-800">
                    Cycle #{cycleCount}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Share this personalized link so family or friends can open {book.childName}'s book, remix it, and pass it forward.
                </p>
              </div>
            </div>

            <button
              onClick={handleCopyLink}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-xl text-xs flex items-center space-x-1.5 shrink-0 shadow-md shadow-emerald-500/20 transition-all active:scale-95"
            >
              {copiedLink ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-slate-950" />
                  <span>Link Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Gift Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
