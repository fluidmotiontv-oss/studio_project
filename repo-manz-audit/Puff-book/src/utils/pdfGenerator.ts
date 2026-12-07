import { jsPDF } from 'jspdf';
import { ColoringBook, PDFExportOptions } from '../types';
import { generateCoverSVG, generatePageSVG } from './lineArtTemplates';

// Helper to convert SVG string to Canvas data URL
export async function svgToDataURL(svgString: string, width = 800, height = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        return reject(new Error('Canvas context not available'));
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/png'));
    };

    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };

    img.src = url;
  });
}

// Generate Personalized Gift Dedication SVG
export function generateDedicationSVG(childName: string, giverName: string, message: string): string {
  const safeChild = childName || 'Little Creator';
  const safeGiver = giverName || 'A Sovereign Friend';
  const safeMsg = message || 'Keep the creative cycle going! Speak your truth, color your dreams, and illuminate the world!';

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#fdfbf7" />
  <style>
    .thick-line { stroke: #0f172a; stroke-width: 6; stroke-linecap: round; stroke-linejoin: round; fill: #ffffff; }
    .gold-border { stroke: #d97706; stroke-width: 6; fill: none; }
    .label { font-family: 'Fredoka', 'Comic Sans MS', sans-serif; font-weight: bold; fill: #0f172a; }
  </style>

  <!-- Ornate Decorative Gifting Frame -->
  <rect x="35" y="35" width="730" height="930" rx="24" class="gold-border" stroke-dasharray="16,10" />
  <rect x="50" y="50" width="700" height="900" rx="18" stroke="#0f172a" stroke-width="3" fill="none" />

  <!-- Corner Stars -->
  <polygon points="70,60 74,72 86,72 76,80 80,92 70,84 60,92 64,80 54,72 66,72" fill="#f59e0b" />
  <polygon points="730,60 734,72 746,72 736,80 740,92 730,84 720,92 724,80 714,72 726,72" fill="#f59e0b" />
  <polygon points="70,920 74,932 86,932 76,940 80,952 70,944 60,952 64,940 54,932 66,932" fill="#f59e0b" />
  <polygon points="730,920 734,932 746,932 736,940 740,952 730,944 720,952 724,940 714,932 726,932" fill="#f59e0b" />

  <!-- Gift Ribbon Top Banner -->
  <g transform="translate(400, 130)">
    <path d="M -220,-30 L 220,-30 L 200,30 L -200,30 Z" fill="#fef08a" stroke="#ca8a04" stroke-width="3" />
    <text x="0" y="8" text-anchor="middle" font-size="22" class="label" fill="#854d0e">
      ★ A SOVEREIGN GIFT FOR YOU ★
    </text>
  </g>

  <!-- Recipient Name -->
  <g transform="translate(400, 240)">
    <text x="0" y="0" text-anchor="middle" font-size="22" font-family="'Space Grotesk', sans-serif" fill="#64748b">
      PRESENTED WITH LOVE TO:
    </text>
    <text x="0" y="65" text-anchor="middle" font-size="54" class="label" fill="#0284c7">
      ${safeChild.toUpperCase()}
    </text>
  </g>

  <!-- Super Puff with Gift Box Illustration -->
  <g transform="translate(400, 480)">
    <!-- Dragon Head & Wings -->
    <path d="M -60,-80 Q -90,-140 -40,-130 Q -60,-90 -40,-70 Z" class="thick-line" fill="#10b981" />
    <path d="M 60,-80 Q 90,-140 40,-130 Q 60,-90 40,-70 Z" class="thick-line" fill="#10b981" />
    
    <circle cx="0" cy="-60" r="50" class="thick-line" fill="#10b981" />
    <!-- Eyes -->
    <circle cx="-18" cy="-65" r="10" fill="#facc15" stroke="#000000" stroke-width="2" />
    <circle cx="-16" cy="-65" r="5" fill="#000000" />
    <circle cx="18" cy="-65" r="10" fill="#facc15" stroke="#000000" stroke-width="2" />
    <circle cx="16" cy="-65" r="5" fill="#000000" />
    <!-- Snout & Smile -->
    <ellipse cx="0" cy="-42" rx="22" ry="14" fill="#fef08a" stroke="#000000" stroke-width="3" />
    <path d="M -10,-40 Q 0,-30 10,-40" stroke="#000000" stroke-width="3" fill="none" />

    <!-- Big Gift Box in Dragon's paws -->
    <rect x="-80" y="0" width="160" height="130" rx="10" fill="#f43f5e" stroke="#0f172a" stroke-width="5" />
    <!-- Gift Ribbon -->
    <rect x="-18" y="0" width="36" height="130" fill="#fef08a" stroke="#0f172a" stroke-width="3" />
    <rect x="-80" y="45" width="160" height="30" fill="#fef08a" stroke="#0f172a" stroke-width="3" />
    <!-- Bow -->
    <path d="M 0,0 C -50,-50 -60,0 0,-10 C 60,0 50,-50 0,0 Z" fill="#fbbf24" stroke="#0f172a" stroke-width="4" />
    <!-- Sparkles -->
    <circle cx="-110" cy="40" r="12" fill="#38bdf8" />
    <circle cx="110" cy="40" r="12" fill="#38bdf8" />
  </g>

  <!-- Personal Dedication Message Box -->
  <g transform="translate(400, 710)">
    <rect x="-280" y="-40" width="560" height="110" rx="16" fill="#ffffff" stroke="#94a3b8" stroke-width="2" />
    <text x="0" y="-10" text-anchor="middle" font-size="14" font-family="'Space Grotesk', sans-serif" font-weight="bold" fill="#475569">
      DEDICATION MESSAGE:
    </text>
    <text x="0" y="20" text-anchor="middle" font-size="18" font-family="'Fredoka', sans-serif" font-style="italic" fill="#0f172a">
      "${safeMsg}"
    </text>
    <text x="0" y="50" text-anchor="middle" font-size="16" font-family="'Fredoka', sans-serif" font-weight="bold" fill="#0284c7">
      — Gifted with pride by: ${safeGiver}
    </text>
  </g>

  <!-- Keep the Cycle Going Footer Stamp -->
  <g transform="translate(400, 890)">
    <rect x="-240" y="-20" width="480" height="40" rx="20" fill="#0f172a" />
    <text x="0" y="5" text-anchor="middle" font-size="14" font-family="'Space Grotesk', sans-serif" font-weight="bold" fill="#38bdf8" letter-spacing="1">
      ★ KEEP THE CYCLE GOING: REMIX & SHARE ★
    </text>
  </g>
</svg>`;
}

// Generate Official Blockchain Certificate of Ownership SVG
export function generateCertificateSVG(book: ColoringBook): string {
  const hash = book.cover.ledgerHash;
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="100%" height="100%">
  <rect width="800" height="1000" fill="#0b1120" />
  <style>
    .gold-line { stroke: #f59e0b; stroke-width: 4; fill: none; }
    .cyan-text { fill: #38bdf8; font-family: 'Space Grotesk', sans-serif; }
    .mono-text { fill: #94a3b8; font-family: 'JetBrains Mono', monospace; }
  </style>

  <!-- Outer Certificate Border -->
  <rect x="30" y="30" width="740" height="940" rx="20" stroke="#f59e0b" stroke-width="4" fill="none" />
  <rect x="42" y="42" width="716" height="916" rx="14" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="10,6" fill="none" />

  <!-- Certificate Seal Header -->
  <g transform="translate(400, 140)">
    <circle cx="0" cy="0" r="50" fill="#0f172a" stroke="#f59e0b" stroke-width="3" />
    <polygon points="0,-35 24,-24 35,0 24,24 0,35 -24,24 -35,0 -24,-24" fill="none" stroke="#38bdf8" stroke-width="2" />
    <text x="0" y="8" text-anchor="middle" font-size="28">🐲</text>
  </g>

  <text x="400" y="240" text-anchor="middle" font-size="28" font-family="'Fredoka', sans-serif" font-weight="bold" fill="#facc15" letter-spacing="2">
    CERTIFICATE OF VERIFIABLE OWNERSHIP
  </text>
  <text x="400" y="275" text-anchor="middle" font-size="14" class="cyan-text" letter-spacing="3">
    SOVEREIGN MESH NETWORK CREATIVE LEDGER
  </text>

  <!-- Content Box -->
  <g transform="translate(400, 520)">
    <rect x="-300" y="-200" width="600" height="400" rx="16" fill="#0f172a" stroke="#1e293b" stroke-width="2" />

    <text x="-260" y="-140" font-size="14" class="mono-text">ASSET TITLE:</text>
    <text x="-260" y="-115" font-size="20" font-family="'Fredoka', sans-serif" font-weight="bold" fill="#ffffff">
      Super Puff tells the TIME: It's Dragon 9
    </text>

    <text x="-260" y="-60" font-size="14" class="mono-text">REGISTERED CREATOR:</text>
    <text x="-260" y="-35" font-size="24" font-family="'Fredoka', sans-serif" font-weight="bold" fill="#38bdf8">
      ${book.childName}
    </text>

    <text x="-260" y="20" font-size="14" class="mono-text">THEME & CONTENT BLUEPRINT:</text>
    <text x="-260" y="45" font-size="16" class="cyan-text">
      ${book.theme} (5 Distinct Molecular & Free-Speech Pages)
    </text>

    <text x="-260" y="95" font-size="14" class="mono-text">CRYPTOGRAPHIC ASSET FINGERPRINT:</text>
    <text x="-260" y="125" font-size="12" class="mono-text" fill="#f59e0b">
      ${hash}
    </text>

    <text x="-260" y="165" font-size="12" class="mono-text">
      BLOCK CONSENSUS: #904,218 • TIMESTAMP: ${new Date().toLocaleDateString()}
    </text>
  </g>

  <!-- Sovereign Seal Guarantee -->
  <g transform="translate(400, 840)">
    <rect x="-280" y="-35" width="560" height="70" rx="14" fill="#022c22" stroke="#059669" stroke-width="1.5" />
    <text x="0" y="-8" text-anchor="middle" font-size="13" class="cyan-text" font-weight="bold">
      IMMUTABLE CREATOR SOVEREIGNTY GUARANTEED
    </text>
    <text x="0" y="16" text-anchor="middle" font-size="11" class="mono-text" fill="#a7f3d0">
      Every coloring page is permanently unique to ${book.childName}. Keep the cycle going!
    </text>
  </g>
</svg>`;
}

// Generate single downloadable PDF combining Custom Dedication + Cover + 5 distinct pages + Certificate
export async function generateColoringBookPDF(
  book: ColoringBook,
  options?: PDFExportOptions
): Promise<void> {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4', // 595.28 x 841.89 pt
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  const printMode = options?.printMode || 'colored_masterpiece';

  // 1. Optional Dedication Page (Page 1 of Gift Edition)
  if (options?.includeDedication) {
    const dedicationSvg = generateDedicationSVG(
      book.childName,
      options.giverName || book.giverName || 'A Sovereign Friend',
      options.dedicationMessage || book.dedicationMessage || 'Keep the creative cycle going!'
    );
    const dedicationDataUrl = await svgToDataURL(dedicationSvg, 1200, 1500);
    doc.addImage(dedicationDataUrl, 'PNG', 0, 0, pageWidth, pageHeight);
    doc.addPage();
  }

  // 2. Render Custom Cover Page
  let coverDataUrl = book.cover.coverImageUrl;
  if (!coverDataUrl) {
    const coverSvg = generateCoverSVG(book.childName, book.theme);
    coverDataUrl = await svgToDataURL(coverSvg, 1200, 1500);
  }
  doc.addImage(coverDataUrl, 'PNG', 0, 0, pageWidth, pageHeight);

  // 3. Render 5 Distinct Coloring Pages
  for (let i = 0; i < book.pages.length; i++) {
    doc.addPage();
    const page = book.pages[i];

    let pageImgUrl = '';
    if (printMode === 'blank_for_crayons') {
      // Force clean printable thick-line art
      const pageSvg = page.svgTemplate || generatePageSVG(page.pageNumber, book.childName, book.theme);
      pageImgUrl = await svgToDataURL(pageSvg, 1200, 1500);
    } else {
      // Colored masterpiece priority
      if (page.coloredDataUrl) {
        pageImgUrl = page.coloredDataUrl;
      } else if (page.imageUrl) {
        pageImgUrl = page.imageUrl;
      } else {
        const pageSvg = page.svgTemplate || generatePageSVG(page.pageNumber, book.childName, book.theme);
        pageImgUrl = await svgToDataURL(pageSvg, 1200, 1500);
      }
    }

    doc.addImage(pageImgUrl, 'PNG', 0, 0, pageWidth, pageHeight);
  }

  // 4. Optional Certificate of Sovereign Ownership (Final Page)
  if (options?.includeCertificate !== false) {
    doc.addPage();
    const certSvg = generateCertificateSVG(book);
    const certDataUrl = await svgToDataURL(certSvg, 1200, 1500);
    doc.addImage(certDataUrl, 'PNG', 0, 0, pageWidth, pageHeight);
  }

  // Save PDF with clear customized name
  const safeFilename = `SuperPuff_Dragon9_${book.childName.replace(/[^a-zA-Z0-9]/g, '_')}_SovereignGift_ColoringBook.pdf`;
  doc.save(safeFilename);
}
