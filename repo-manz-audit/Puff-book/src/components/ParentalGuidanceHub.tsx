import React, { useState } from 'react';
import { ColoringBook, SovereignDigitalID } from '../types';
import { jsPDF } from 'jspdf';
import { svgToDataURL } from '../utils/pdfGenerator';
import { audioEngine } from '../utils/audioEngine';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  Lock,
  Download,
  CheckCircle2,
  Key,
  Cpu,
  HeartHandshake,
  FileText,
  AlertTriangle,
  Lightbulb,
  Share2,
  Printer,
  Sparkles,
} from 'lucide-react';

interface ParentalGuidanceHubProps {
  book: ColoringBook;
}

export const ParentalGuidanceHub: React.FC<ParentalGuidanceHubProps> = ({ book }) => {
  const [guardianName, setGuardianName] = useState('Parent / Guardian');
  const [isExportingID, setIsExportingID] = useState(false);
  const [isExportingGuide, setIsExportingGuide] = useState(false);
  const [activeTab, setActiveTab] = useState<'principles' | 'digital_id' | 'checklist'>('digital_id');

  const digitalId: SovereignDigitalID = {
    did: `did:sovereign:dragon9:${book.cover.ledgerHash.slice(0, 16)}`,
    holderName: book.childName,
    guardianName: guardianName,
    meshNodeId: 'antiX-SovereignNode-D9-4092',
    issuanceDate: new Date().toLocaleDateString(),
    cryptographicFingerprint: book.cover.ledgerHash,
    sovereignRightsDeclared: [
      'Universal Right to Own All Creative Output & Artwork',
      'Absolute Freedom of Speech, Thought & Playful Inquiry',
      'Zero-Knowledge Privacy: Immune from Corporate Data Scraping',
      'Right to Sovereign Communication on Decentralized Mesh Tunnels',
      'Right to Emotional & Acoustic Balance (432Hz/528Hz Resonance)',
    ],
  };

  // Generate Printable Sovereign Digital ID Card SVG
  const generateDigitalIDCardSVG = (): string => {
    return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%">
  <defs>
    <linearGradient id="card-grad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#090d16" />
      <stop offset="50%" stop-color="#0f172a" />
      <stop offset="100%" stop-color="#1e1b4b" />
    </linearGradient>
    <linearGradient id="gold-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f59e0b" />
      <stop offset="50%" stop-color="#fbbf24" />
      <stop offset="100%" stop-color="#f43f5e" />
    </linearGradient>
  </defs>

  <!-- Credit Card Shape -->
  <rect width="800" height="500" rx="28" fill="url(#card-grad)" stroke="url(#gold-stroke)" stroke-width="5" />

  <!-- Security Hologram Pattern Lines -->
  <circle cx="700" cy="100" r="160" stroke="#06b6d4" stroke-width="1.5" stroke-dasharray="10,6" fill="none" opacity="0.3" />
  <circle cx="700" cy="100" r="120" stroke="#ec4899" stroke-width="1.5" stroke-dasharray="8,6" fill="none" opacity="0.2" />

  <!-- Header -->
  <g transform="translate(50, 60)">
    <text x="0" y="0" font-family="'Space Grotesk', sans-serif" font-size="14" font-weight="bold" fill="#38bdf8" letter-spacing="3">
      SOVEREIGN CHILD DIGITAL IDENTITY CARD
    </text>
    <text x="0" y="22" font-family="'JetBrains Mono', monospace" font-size="11" fill="#94a3b8">
      FLUID MOTION MESH • DRAGON 9 CONSENSUS NETWORK
    </text>
  </g>

  <!-- Dragon 9 Seal Emblem -->
  <g transform="translate(710, 70)">
    <circle cx="0" cy="0" r="32" fill="#0f172a" stroke="#f59e0b" stroke-width="2" />
    <text x="0" y="8" text-anchor="middle" font-size="24">🐲</text>
  </g>

  <!-- Smart Chip Simulation -->
  <g transform="translate(50, 120)">
    <rect x="0" y="0" width="70" height="50" rx="8" fill="#fbbf24" stroke="#d97706" stroke-width="2" />
    <line x1="0" y1="25" x2="70" y2="25" stroke="#92400e" stroke-width="1.5" />
    <line x1="35" y1="0" x2="35" y2="50" stroke="#92400e" stroke-width="1.5" />
    <circle cx="35" cy="25" r="8" fill="none" stroke="#92400e" stroke-width="1.5" />
  </g>

  <!-- Holder & Guardian Info -->
  <g transform="translate(145, 135)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="11" fill="#64748b">SOVEREIGN HOLDER:</text>
    <text x="0" y="24" font-family="'Fredoka', sans-serif" font-size="28" font-weight="bold" fill="#ffffff">
      ${book.childName}
    </text>
  </g>

  <g transform="translate(50, 240)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="10" fill="#64748b">GUARDIAN TRUSTEE:</text>
    <text x="0" y="20" font-family="'Space Grotesk', sans-serif" font-size="16" font-weight="bold" fill="#38bdf8">
      ${guardianName}
    </text>
  </g>

  <g transform="translate(360, 240)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="10" fill="#64748b">DECENTRALIZED ID (DID):</text>
    <text x="0" y="20" font-family="'JetBrains Mono', monospace" font-size="13" font-weight="bold" fill="#facc15">
      ${digitalId.did}
    </text>
  </g>

  <g transform="translate(50, 310)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="10" fill="#64748b">MESH NODE / TIME SYNC:</text>
    <text x="0" y="18" font-family="'JetBrains Mono', monospace" font-size="12" fill="#cbd5e1">
      ${digitalId.meshNodeId} (Dragon 9 Synchronised)
    </text>
  </g>

  <g transform="translate(360, 310)">
    <text x="0" y="0" font-family="'JetBrains Mono', monospace" font-size="10" fill="#64748b">ISSUANCE DATE:</text>
    <text x="0" y="18" font-family="'JetBrains Mono', monospace" font-size="12" fill="#cbd5e1">
      ${digitalId.issuanceDate}
    </text>
  </g>

  <!-- Cryptographic Fingerprint Barcode simulation -->
  <g transform="translate(50, 390)">
    <rect x="0" y="0" width="700" height="55" rx="10" fill="#020617" stroke="#334155" stroke-width="1.5" />
    <text x="20" y="24" font-family="'JetBrains Mono', monospace" font-size="11" fill="#38bdf8">
      KEY FINGERPRINT: ${digitalId.cryptographicFingerprint}
    </text>
    <text x="20" y="42" font-family="'Space Grotesk', sans-serif" font-size="10" fill="#a7f3d0">
      ★ Verified on Sovereign Peer-to-Peer Ledger • Zero Corporate Telemetry Guaranteed ★
    </text>
  </g>
</svg>`;
  };

  // Download Printable Digital ID Card PDF
  const handleDownloadDigitalIDPDF = async () => {
    try {
      setIsExportingID(true);
      audioEngine.playPlasmaBlast();
      confetti({ particleCount: 75, spread: 60, origin: { y: 0.6 } });

      const doc = new jsPDF({
        orientation: 'landscape',
        unit: 'pt',
        format: [850, 550],
      });

      const cardSvg = generateDigitalIDCardSVG();
      const cardDataUrl = await svgToDataURL(cardSvg, 1600, 1000);
      doc.addImage(cardDataUrl, 'PNG', 25, 25, 800, 500);

      doc.save(`Sovereign_Digital_ID_${book.childName}.pdf`);
    } catch (err) {
      console.error('Error generating Digital ID PDF:', err);
    } finally {
      setIsExportingID(false);
    }
  };

  // Download Full Printable Handbook for Parents
  const handleDownloadHandbookPDF = () => {
    try {
      setIsExportingGuide(true);
      audioEngine.playPlasmaBlast();

      const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
      const pw = doc.internal.pageSize.getWidth();
      const ph = doc.internal.pageSize.getHeight();

      // Title Page
      doc.setFillColor(15, 23, 42);
      doc.rect(0, 0, pw, ph, 'F');

      doc.setTextColor(250, 204, 21);
      doc.setFontSize(24);
      doc.text('PARENTAL GUIDANCE HANDBOOK:', pw / 2, 100, { align: 'center' });

      doc.setTextColor(56, 189, 248);
      doc.setFontSize(18);
      doc.text('The Digital Future & Why Owning Your Child’s Digital ID Matters', pw / 2, 130, { align: 'center' });

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.text(`Prepared for: ${guardianName} & ${book.childName}`, pw / 2, 170, { align: 'center' });

      doc.setTextColor(203, 213, 225);
      doc.setFontSize(11);
      const text = [
        '1. THE THREAT OF CORPORATE IDENTITY EXTRACTION',
        'Traditional platforms assign your child a shadow commercial profile before they can even speak.',
        'Their drawings, voice recordings, and cognitive responses are scraped to train proprietary corporate models.',
        '',
        '2. THE SOVEREIGN ALTERNATIVE: SELF-SOVEREIGN IDENTITY (SSI)',
        'By claiming a Decentralized ID (DID) on a local sovereign mesh network, you establish a cryptographic boundary.',
        'Your child’s creative output (such as their Super Puff coloring book) belongs exclusively to them.',
        '',
        '3. ZERO-KNOWLEDGE PROOFS FOR KIDS',
        'Your child can prove ownership and authenticity of their artwork without ever leaking their real-world location,',
        'school, or biometric records to third parties.',
        '',
        '4. BUILDING IMMUNITY AGAINST ALGORITHMIC MANIPULATION',
        'Our Ruthless Logic Arena teaches children to identify cognitive biases and logical fallacies early.',
        'This mental resilience protects them from algorithmic rage-bait and dopamine traps as they grow into digital adults.',
        '',
        '5. FAMILY ROOTS & MESH CONNECTION',
        'Connect directly with grandparents and trusted community peers via antiX Linux local mesh tunnels.',
        'No corporate gatekeepers, no tracking cookies, no surveillance.',
      ];

      doc.text(text, 60, 220);

      doc.setTextColor(52, 211, 153);
      doc.setFontSize(11);
      doc.text(`★ Issued by Dragon 9 Sovereign Mesh • Certified Unique: ${book.cover.ledgerHash.slice(0, 24)}... ★`, pw / 2, 780, { align: 'center' });

      doc.save(`Parental_Guidance_Sovereign_Digital_Future_${book.childName}.pdf`);
    } catch (err) {
      console.error('Error generating handbook:', err);
    } finally {
      setIsExportingGuide(false);
    }
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-xl p-6 sm:p-8 rounded-3xl border border-cyan-500/20 shadow-2xl space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-cyan-500/20 pb-5">
        <div>
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/30">
              🛡️
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-100 font-['Fredoka']">
              Parental Guidance: The Digital Future & Owning Your Digital ID
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Empower your family with self-sovereign digital identity. Protect {book.childName}'s creative autonomy, understand cryptographic ownership, and resist corporate algorithmic surveillance.
          </p>
        </div>

        <button
          onClick={handleDownloadHandbookPDF}
          disabled={isExportingGuide}
          className="px-4 py-2.5 bg-gradient-to-r from-amber-400 to-rose-500 hover:from-amber-500 hover:to-rose-600 text-slate-950 font-bold text-xs rounded-xl flex items-center space-x-2 shadow-md transition-all active:scale-95 shrink-0"
        >
          <FileText className="w-4 h-4" />
          <span>Download Parents' Handbook (PDF)</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('digital_id')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'digital_id'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          🪪 Child Sovereign Digital ID
        </button>

        <button
          onClick={() => setActiveTab('principles')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'principles'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          🧭 5 Sovereign Digital Pillars
        </button>

        <button
          onClick={() => setActiveTab('checklist')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'checklist'
              ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/30'
              : 'bg-slate-900 text-slate-400 hover:text-slate-200'
          }`}
        >
          ✅ Family Sovereignty Checklist
        </button>
      </div>

      {/* TAB 1: CHILD SOVEREIGN DIGITAL ID CARD GENERATOR */}
      {activeTab === 'digital_id' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Input & Details */}
            <div className="lg:col-span-5 bg-slate-950/80 p-6 rounded-3xl border border-cyan-500/30 space-y-4">
              <span className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider block">
                Configure Sovereign Digital Identity
              </span>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Child's Name (Holder):
                </label>
                <input
                  type="text"
                  value={book.childName}
                  disabled
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-cyan-300 opacity-80"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400 block mb-1">
                  Parent / Guardian Trustee:
                </label>
                <input
                  type="text"
                  value={guardianName}
                  onChange={(e) => setGuardianName(e.target.value)}
                  placeholder="e.g. Mama, Dad, Guardian Name"
                  className="w-full bg-slate-900 border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-amber-300 font-bold focus:outline-none"
                />
              </div>

              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">DID Scheme:</span>
                  <span className="text-cyan-400">did:sovereign:dragon9</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mesh Security:</span>
                  <span className="text-emerald-400">Quantum-Resistant Hash</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Platform Extraction:</span>
                  <span className="text-rose-400 font-bold">BLOCKED (0%)</span>
                </div>
              </div>

              <button
                onClick={handleDownloadDigitalIDPDF}
                disabled={isExportingID}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 hover:from-cyan-600 hover:to-emerald-600 text-slate-950 font-black text-xs rounded-xl shadow-lg shadow-cyan-500/25 flex items-center justify-center space-x-2 transition-all active:scale-98"
              >
                <Download className="w-4 h-4" />
                <span>Download Printable Wallet Card (PDF)</span>
              </button>
            </div>

            {/* Right: Live Interactive Card Preview */}
            <div className="lg:col-span-7 flex flex-col items-center">
              <div className="w-full max-w-[520px] aspect-[16/10] bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 rounded-3xl p-6 border-2 border-amber-400 shadow-2xl relative flex flex-col justify-between overflow-hidden">
                {/* Glow ring */}
                <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none" />

                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-cyan-400 tracking-widest block">
                      SOVEREIGN CHILD DIGITAL ID
                    </span>
                    <span className="text-[9px] font-mono text-slate-400">
                      FLUID MOTION • DRAGON 9 MESH
                    </span>
                  </div>
                  <div className="w-9 h-9 rounded-full bg-slate-900 border border-amber-400 flex items-center justify-center text-lg">
                    🐲
                  </div>
                </div>

                <div className="flex items-center space-x-3 my-2">
                  <div className="w-12 h-9 rounded-md bg-amber-400/90 border border-amber-600 flex items-center justify-center text-amber-950 text-xs font-bold font-mono">
                    CHIP
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-slate-500 block">HOLDER:</span>
                    <h4 className="text-xl font-bold text-white font-['Fredoka']">
                      {book.childName}
                    </h4>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div>
                    <span className="text-slate-500 block">GUARDIAN TRUSTEE:</span>
                    <span className="text-cyan-300 font-bold">{guardianName}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">DECENTRALIZED ID:</span>
                    <span className="text-amber-400 font-bold">{digitalId.did}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[9px] font-mono text-slate-400">
                  <span className="truncate max-w-[280px]">
                    HASH: {book.cover.ledgerHash.slice(0, 24)}...
                  </span>
                  <span className="text-emerald-400 font-bold">VERIFIED SOVEREIGN</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: THE 5 SOVEREIGN DIGITAL PILLARS */}
      {activeTab === 'principles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-slate-950/80 p-5 rounded-2xl border border-cyan-500/30 space-y-2">
            <span className="text-2xl">🔒</span>
            <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
              1. Own the Digital ID First
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              If parents do not provide their children with a self-sovereign digital identifier, commercial platforms will assign them a shadow advertising tracking profile. Own the cryptographic keys early.
            </p>
          </div>

          <div className="bg-slate-950/80 p-5 rounded-2xl border border-amber-500/30 space-y-2">
            <span className="text-2xl">🎨</span>
            <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
              2. Creative Asset Sovereignty
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Every coloring page and digital drawing your child produces should carry cryptographic provenance. Big tech platforms should not be allowed to train models on your kids' art without consent.
            </p>
          </div>

          <div className="bg-slate-950/80 p-5 rounded-2xl border border-rose-500/30 space-y-2">
            <span className="text-2xl">⚔️</span>
            <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
              3. Neural Autonomy & Critical Thinking
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Children must be taught to identify logical fallacies (strawman, false dichotomy, appeal to authority) early. Super Puff's Ruthless Logic Arena makes critical thinking exciting and empowering.
            </p>
          </div>

          <div className="bg-slate-950/80 p-5 rounded-2xl border border-pink-500/30 space-y-2">
            <span className="text-2xl">🌸</span>
            <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
              4. Harmonic Acoustic Hygiene
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Algorithmic social media exploits short attention loops and auditory stress. Incorporating natural frequencies (432Hz mental peace, 528Hz creative restoration) resets developing nervous systems.
            </p>
          </div>

          <div className="bg-slate-950/80 p-5 rounded-2xl border border-emerald-500/30 space-y-2">
            <span className="text-2xl">🏡</span>
            <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
              5. The Grandparent Anchor
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Technology should never isolate generations. By bridging children's digital creations with grandparents' oral histories, we keep children grounded in real human heritage and timeless values.
            </p>
          </div>

          <div className="bg-slate-950/80 p-5 rounded-2xl border border-purple-500/30 space-y-2">
            <span className="text-2xl">📡</span>
            <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
              6. Decentralized Mesh Infrastructure
            </h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Local antiX Linux nodes and sovereign mesh ISP tunnels allow families to communicate directly peer-to-peer. True free speech requires sovereign, uncensorable transmission pipes.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: FAMILY SOVEREIGNTY CHECKLIST */}
      {activeTab === 'checklist' && (
        <div className="bg-slate-950/80 p-6 rounded-3xl border border-emerald-500/30 space-y-4">
          <h4 className="text-sm font-bold text-slate-100 font-['Fredoka']">
            Actionable Family Checklist for the Digital Future
          </h4>

          <div className="space-y-3">
            {[
              {
                title: 'Print your child’s Sovereign Digital ID Wallet Card',
                desc: 'Keep a physical card in their keepsake or wallet as a badge of honor.',
              },
              {
                title: 'Export and backup all 5 coloring pages locally',
                desc: 'Ensure creative assets are saved as raw PDF/SVG files on a sovereign drive, not trapped in a walled garden.',
              },
              {
                title: 'Send a personalized letter to Nana and Grandad',
                desc: 'Encourage your child to share what they learned about freedom of speech and simple science.',
              },
              {
                title: 'Engage in a friendly 5-minute debate in the Ruthless Logic Arena',
                desc: 'Challenge premises together with Kiwi humor to sharpen critical discernment.',
              },
              {
                title: 'Relax with the Lotus Nexus 528Hz tone before bedtime',
                desc: 'Establish healthy acoustic habits away from high-stimulus corporate notifications.',
              },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start space-x-3 p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h5 className="text-xs font-bold text-slate-200">{item.title}</h5>
                  <p className="text-[11px] text-slate-400">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
