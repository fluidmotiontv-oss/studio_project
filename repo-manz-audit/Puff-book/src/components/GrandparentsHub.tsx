import React, { useState } from 'react';
import { ColoringBook, GrandparentLetter, VIPStoryPack } from '../types';
import { audioEngine } from '../utils/audioEngine';
import { jsPDF } from 'jspdf';
import { svgToDataURL } from '../utils/pdfGenerator';
import confetti from 'canvas-confetti';
import {
  Heart,
  Send,
  Download,
  Copy,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Mail,
  PenTool,
  Printer,
  Gift,
  Volume2,
  Calendar,
  Layers,
} from 'lucide-react';

interface GrandparentsHubProps {
  book: ColoringBook;
}

const VIP_PACKS: VIPStoryPack[] = [
  {
    id: 'vip-1',
    title: 'Super Puff & The Quantum Clockwork Tree',
    subtitle: 'A Cross-Generational Bedtime Science Tale',
    badge: 'FREE VIP PACK #01',
    synopsis: 'Super Puff takes Nana and Grandad on a ride through the ancient Clockwork Tree where every ring records an act of kindness and love across time.',
    scienceTheme: 'Relativity of Memory & Dendrochronology',
    audioFrequency: 432,
    pagesCount: 5,
    coverEmoji: '🌳',
  },
  {
    id: 'vip-2',
    title: 'Grandparents’ Cosmic Porch: Tales of Time & Truth',
    subtitle: 'Passing the Sovereign Flame of Free Speech',
    badge: 'FREE VIP PACK #02',
    synopsis: 'Pops and Grandma share real stories from their childhood on the cosmic porch, teaching the grandchild why speaking your sovereign truth is humanity’s superpower.',
    scienceTheme: 'Acoustic Resonance & Oral History Transmission',
    audioFrequency: 528,
    pagesCount: 5,
    coverEmoji: '🏡',
  },
  {
    id: 'vip-3',
    title: 'The Little Sovereign Mesh Cadet',
    subtitle: 'Connecting Grandparents to the Decentralized Future',
    badge: 'FREE VIP PACK #03',
    synopsis: 'No confusing big-tech jargon—just simple peer-to-peer radio waves connecting family directly without corporate advertisements or eavesdropping algorithms.',
    scienceTheme: 'Decentralized Mesh Networking for All Ages',
    audioFrequency: 639,
    pagesCount: 5,
    coverEmoji: '📡',
  },
  {
    id: 'vip-4',
    title: 'Dragon 9 & The Solfeggio Hummingbirds',
    subtitle: 'Harmonic Lullabies for Deep Rest & Peace',
    badge: 'FREE VIP PACK #04',
    synopsis: 'A tranquil bedtime coloring expedition through misty mountain valleys where hummingbirds beat their wings at natural 432Hz and 528Hz frequencies.',
    scienceTheme: 'Bio-Acoustics & Circadian Harmony',
    audioFrequency: 174,
    pagesCount: 5,
    coverEmoji: '🌸',
  },
];

export const GrandparentsHub: React.FC<GrandparentsHubProps> = ({ book }) => {
  const [grandparentTitle, setGrandparentTitle] = useState('Nana & Grandad');
  const [letterMessage, setLetterMessage] = useState(
    `Dear ${grandparentTitle},\n\nI made this special coloring book for you called "Super Puff tells the TIME: It's Dragon 9"! Look at the page I colored—Super Puff told me that time is a cosmic clock and my voice is my superpower. I love you so much and can't wait to color together soon!\n\nLove, ${book.childName} ❤️`
  );
  const [selectedArtworkPage, setSelectedArtworkPage] = useState<number>(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isExportingLetter, setIsExportingLetter] = useState(false);
  const [unlockedPacks, setUnlockedPacks] = useState<{ [id: string]: boolean }>({ 'vip-1': true, 'vip-2': true });

  const activeArtwork =
    book.pages[selectedArtworkPage - 1]?.coloredDataUrl ||
    book.pages[selectedArtworkPage - 1]?.imageUrl ||
    null;

  // Handle title change and auto-update greeting
  const handleTitleChange = (newTitle: string) => {
    setGrandparentTitle(newTitle);
    setLetterMessage((prev) =>
      prev.replace(/^Dear [^,\n]+,/, `Dear ${newTitle},`)
    );
  };

  // Generate SVG for Printable Grandparent Letter
  const generateLetterSVG = (): string => {
    const safeMsgLines = letterMessage.split('\n').filter((l) => l.trim().length > 0);
    const msgXml = safeMsgLines
      .map((line, idx) => `<text x="70" y="${380 + idx * 30}" font-size="18" font-family="'Fredoka', sans-serif" fill="#1e293b">${line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</text>`)
      .join('\n');

    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#fdfcf7" />
  <style>
    .thick-line { stroke: #0f172a; stroke-width: 5; fill: none; }
    .gold-border { stroke: #d97706; stroke-width: 4; fill: none; }
  </style>

  <!-- Airmail Border Edges -->
  <rect x="25" y="25" width="750" height="950" rx="20" stroke="#0f172a" stroke-width="4" fill="none" />
  <rect x="35" y="35" width="730" height="930" rx="14" stroke="#d97706" stroke-width="2" stroke-dasharray="14,10" fill="none" />

  <!-- Postmark & Stamp -->
  <g transform="translate(620, 70)">
    <rect x="0" y="0" width="110" height="130" rx="8" fill="#fef08a" stroke="#ca8a04" stroke-width="3" />
    <circle cx="55" cy="55" r="35" fill="#fde047" stroke="#ca8a04" stroke-width="2" />
    <text x="55" y="65" text-anchor="middle" font-size="34">🐲</text>
    <text x="55" y="112" text-anchor="middle" font-family="'Space Grotesk', sans-serif" font-size="11" font-weight="bold" fill="#713f12">SOVEREIGN AIRMAIL</text>

    <!-- Postmark circle -->
    <circle cx="-30" cy="70" r="45" stroke="#ef4444" stroke-width="2.5" fill="none" opacity="0.8" />
    <text x="-30" y="65" text-anchor="middle" font-family="monospace" font-size="10" fill="#dc2626">NODE 9 MESH</text>
    <text x="-30" y="80" text-anchor="middle" font-family="monospace" font-size="9" fill="#dc2626">${new Date().toLocaleDateString()}</text>
  </g>

  <!-- Letter Title & Ribbon -->
  <g transform="translate(70, 90)">
    <text x="0" y="0" font-family="'Fredoka', cursive, sans-serif" font-size="36" font-weight="bold" fill="#0284c7">
      A SPECIAL LETTER FOR ${grandparentTitle.toUpperCase()}!
    </text>
    <text x="0" y="32" font-family="'Space Grotesk', sans-serif" font-size="14" fill="#64748b">
      From your grandchild: <tspan fill="#f59e0b" font-weight="bold">${book.childName}</tspan> • Dragon 9 Sovereign Mesh Edition
    </text>
  </g>

  <!-- Golden Divider -->
  <line x1="70" y1="160" x2="570" y2="160" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" />

  <!-- Heart and Super Puff Mascot -->
  <g transform="translate(560, 240)">
    <circle cx="0" cy="0" r="45" fill="#e0f2fe" stroke="#0284c7" stroke-width="2" />
    <text x="0" y="12" text-anchor="middle" font-size="36">❤️</text>
  </g>

  <!-- Handwritten Style Body Message -->
  ${msgXml}

  <!-- Grandparent Wisdom Stamp -->
  <g transform="translate(70, 780)">
    <rect x="0" y="0" width="660" height="130" rx="14" fill="#ffffff" stroke="#cbd5e1" stroke-width="2" />
    <text x="30" y="35" font-family="'Fredoka', sans-serif" font-size="16" font-weight="bold" fill="#0284c7">
      ★ A Note From Super Puff & The Sovereign Mesh:
    </text>
    <text x="30" y="65" font-family="'Space Grotesk', sans-serif" font-size="13" fill="#475569">
      "Grandparents carry the timeless wisdom of truth, patience, and love. By sharing this story,
    </text>
    <text x="30" y="90" font-family="'Space Grotesk', sans-serif" font-size="13" fill="#475569">
      ${book.childName} is preserving family sovereignty and passing the creative torch forward!"
    </text>
  </g>

  <!-- Bottom Ledger Verification -->
  <text x="400" y="955" text-anchor="middle" font-family="monospace" font-size="11" fill="#94a3b8">
    Verified Peer-to-Peer Family Message • Immutable Asset Hash: ${book.cover.ledgerHash.slice(0, 24)}...
  </text>
</svg>`;
  };

  // Export Printable PDF of the Grandparent Letter
  const handleDownloadLetterPDF = async () => {
    try {
      setIsExportingLetter(true);
      audioEngine.playPlasmaBlast();
      confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });

      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'pt',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();

      // Page 1: The Personalized Grandparent Letter
      const letterSvg = generateLetterSVG();
      const letterDataUrl = await svgToDataURL(letterSvg, 1200, 1500);
      doc.addImage(letterDataUrl, 'PNG', 0, 0, pageWidth, pageHeight);

      // Page 2: The Child's Selected Artwork Page (for Grandparents to frame or hang on fridge!)
      doc.addPage();
      const page = book.pages[selectedArtworkPage - 1];
      const pageImgUrl =
        page.coloredDataUrl ||
        page.imageUrl ||
        (await svgToDataURL(page.svgTemplate || '', 1200, 1500));

      doc.addImage(pageImgUrl, 'PNG', 0, 0, pageWidth, pageHeight);

      const safeFilename = `Letter_To_${grandparentTitle.replace(/[^a-zA-Z0-9]/g, '_')}_From_${book.childName}.pdf`;
      doc.save(safeFilename);
    } catch (err) {
      console.error('Error generating letter PDF:', err);
    } finally {
      setIsExportingLetter(false);
    }
  };

  // Copy shareable link for Grandparents
  const handleCopyGrandparentLink = () => {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('child', book.childName);
    url.searchParams.set('theme', book.theme);
    url.searchParams.set('giver', book.childName);
    navigator.clipboard.writeText(url.toString());
    setCopiedLink(true);
    audioEngine.playBubblePop();
    setTimeout(() => setCopiedLink(false), 2500);
  };

  // Send a free VIP story pack
  const handleSendVIPPack = (pack: VIPStoryPack) => {
    audioEngine.playPianoNote(pack.audioFrequency);
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 } });

    // Download instant PDF bundle of the VIP story pack
    const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    const pw = doc.internal.pageSize.getWidth();
    const ph = doc.internal.pageSize.getHeight();

    // Cover for VIP pack
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pw, ph, 'F');
    doc.setTextColor(250, 204, 21);
    doc.setFontSize(28);
    doc.text(pack.title, pw / 2, 220, { align: 'center' });
    doc.setTextColor(56, 189, 248);
    doc.setFontSize(16);
    doc.text(pack.subtitle, pw / 2, 260, { align: 'center' });

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text(`Special Free VIP Edition for ${grandparentTitle}`, pw / 2, 360, { align: 'center' });
    doc.text(`From: ${book.childName} • Frequency Tuned: ${pack.audioFrequency} Hz`, pw / 2, 390, { align: 'center' });

    doc.setTextColor(148, 163, 184);
    doc.setFontSize(12);
    const splitSynopsis = doc.splitTextToSize(pack.synopsis, 420);
    doc.text(splitSynopsis, pw / 2, 450, { align: 'center' });

    doc.save(`${pack.title.replace(/[^a-zA-Z0-9]/g, '_')}_For_${grandparentTitle}.pdf`);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-rose-500/20 shadow-2xl space-y-8">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-rose-500/20 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-400 flex items-center justify-center text-white shadow-lg shadow-rose-500/30">
              💌
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 font-['Fredoka']">
              Write to Grandparents & Free VIP Story Packs
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Bridge the generations! Compose a heartfelt letter to Nana & Grandad, attach {book.childName}'s coloring artwork, and send free VIP story packs to cherish together.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleCopyGrandparentLink}
            className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-rose-300 border border-rose-500/40 rounded-xl text-xs font-bold flex items-center space-x-2 transition-all active:scale-95"
          >
            {copiedLink ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedLink ? 'Link Copied!' : 'Copy Grandparent Gift Link'}</span>
          </button>
        </div>
      </div>

      {/* SECTION 1: WRITE TO GRANDPARENTS COMPOSER & POSTCARD PREVIEW */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Message Editor */}
        <div className="lg:col-span-6 bg-slate-950/80 p-5 sm:p-6 rounded-3xl border border-rose-500/30 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-rose-300 uppercase tracking-wider flex items-center gap-1.5">
              <PenTool className="w-4 h-4 text-rose-400" />
              <span>Compose Letter to Grandparents</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400">Printable Postcard Format</span>
          </div>

          {/* Title Selector */}
          <div>
            <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
              Who are you writing to?
            </label>
            <div className="flex flex-wrap gap-2">
              {['Nana & Grandad', 'Grandma & Pops', 'Nana', 'Grandpa', 'Oma & Opa', 'Abuela & Abuelo'].map(
                (title) => (
                  <button
                    key={title}
                    onClick={() => handleTitleChange(title)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                      grandparentTitle === title
                        ? 'bg-rose-500/20 text-rose-300 border-rose-400 shadow-md shadow-rose-500/20'
                        : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {title}
                  </button>
                )
              )}
            </div>
          </div>

          {/* Letter Message Area */}
          <div>
            <label className="text-[11px] font-mono text-slate-400 block mb-1">
              Personal Message from {book.childName}:
            </label>
            <textarea
              value={letterMessage}
              onChange={(e) => setLetterMessage(e.target.value)}
              rows={6}
              className="w-full bg-slate-900 border border-slate-700 focus:border-rose-400 rounded-2xl p-4 text-xs font-['Fredoka'] text-slate-200 focus:outline-none leading-relaxed"
            />
          </div>

          {/* Select which artwork page to attach for Grandma & Grandpa */}
          <div>
            <label className="text-[11px] font-mono text-slate-400 block mb-1.5">
              Attach Coloring Page Artwork for them to frame:
            </label>
            <div className="grid grid-cols-5 gap-2">
              {[1, 2, 3, 4, 5].map((pageNum) => (
                <button
                  key={pageNum}
                  onClick={() => setSelectedArtworkPage(pageNum)}
                  className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all flex flex-col items-center ${
                    selectedArtworkPage === pageNum
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>Page {pageNum}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Export Action */}
          <button
            onClick={handleDownloadLetterPDF}
            disabled={isExportingLetter}
            className="w-full py-3.5 bg-gradient-to-r from-rose-500 to-amber-500 hover:from-rose-600 hover:to-amber-600 text-white font-black text-xs rounded-xl shadow-lg shadow-rose-500/25 flex items-center justify-center space-x-2 transition-all active:scale-98"
          >
            <Download className="w-4 h-4" />
            <span>Download Printable Letter & Artwork PDF</span>
          </button>
        </div>

        {/* Right: Live Postcard Preview */}
        <div className="lg:col-span-6 flex flex-col">
          <div className="bg-amber-50 rounded-3xl p-6 border-4 border-amber-200 text-slate-900 shadow-2xl relative flex-1 flex flex-col justify-between">
            {/* Airmail header */}
            <div className="flex items-start justify-between border-b-2 border-dashed border-amber-300 pb-3 mb-3">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-rose-600 font-bold uppercase">
                  PAR AVION // SOVEREIGN AIRMAIL
                </span>
                <h3 className="text-lg font-bold font-['Fredoka'] text-sky-800">
                  To: {grandparentTitle}
                </h3>
              </div>

              {/* Decorative Stamp */}
              <div className="w-16 h-20 bg-yellow-200 border-2 border-amber-500 rounded-lg flex flex-col items-center justify-center p-1 text-center shadow-sm">
                <span className="text-xl">🐲</span>
                <span className="text-[8px] font-black text-amber-900">AIRMAIL</span>
                <span className="text-[7px] text-amber-800 font-mono">D9-NODE</span>
              </div>
            </div>

            {/* Letter Body Preview */}
            <div className="flex-1 py-2 font-['Fredoka'] text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">
              {letterMessage}
            </div>

            {/* Attached Thumbnail Indicator */}
            <div className="mt-4 pt-3 border-t border-amber-200 flex items-center justify-between text-xs text-slate-500 font-mono">
              <span className="flex items-center gap-1.5 text-rose-700 font-bold">
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                Attached: Page {selectedArtworkPage} ({book.pages[selectedArtworkPage - 1]?.title})
              </span>
              <span>{book.childName}'s Signature ✓</span>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 2: SEND FREE VIP STORY PACKS */}
      <div className="space-y-4 pt-4 border-t border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-100 font-['Fredoka'] flex items-center gap-2">
              <span>🌟 Free VIP Story Packs for Grandparents & Family</span>
            </h3>
            <p className="text-xs text-slate-400">
              Curated cross-generational storybooks designed to foster deep conversations, calm bedtime routines, and digital sovereignty.
            </p>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 bg-amber-950 text-amber-300 rounded-lg border border-amber-700">
            100% FREE SOVEREIGN GIFT
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VIP_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="bg-slate-950/80 p-5 rounded-2xl border border-cyan-500/20 hover:border-cyan-500/50 transition-all flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800">
                    {pack.badge}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{pack.audioFrequency} Hz Solfeggio</span>
                  </span>
                </div>

                <div className="flex items-start space-x-3">
                  <span className="text-3xl shrink-0 p-2 bg-slate-900 rounded-xl border border-slate-800">
                    {pack.coverEmoji}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
                      {pack.title}
                    </h4>
                    <span className="text-[11px] text-amber-300 font-sans block mb-1">
                      {pack.subtitle}
                    </span>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {pack.synopsis}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-500">
                  Theme: {pack.scienceTheme}
                </span>

                <button
                  onClick={() => handleSendVIPPack(pack)}
                  className="px-3.5 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-slate-950 font-bold text-xs rounded-xl flex items-center space-x-1.5 shadow-md shadow-cyan-500/20 active:scale-95 transition-all"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Free to {grandparentTitle}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
