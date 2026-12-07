import React, { useMemo, useRef, useState } from 'react';
import {
  FileText,
  Upload,
  Plus,
  Trash2,
  Search,
  Eye,
  X,
  FolderCheck,
  AlertCircle,
  Download,
  FolderUp,
} from 'lucide-react';
import type { DocumentCategory, EvidenceDocument } from '../types/audit';
import { formatBytes } from '../utils/storage';

const CATEGORIES: DocumentCategory[] = [
  'Trust Deed & Variations',
  'Trustee Resolutions',
  'Bank Statements',
  'Financial Statements',
  'IRD & GST Tax Returns',
  'Invoices & Engagement Letters',
  'Email Threads & Correspondence',
  'Property & Valuation Records',
];

const STATUTORY_CORE_CHECKS: Array<{
  category: DocumentCategory;
  statutoryRef: string;
  label: string;
}> = [
  { category: 'Trust Deed & Variations', statutoryRef: 's 45(a)', label: 'Trust Deed & Variations' },
  { category: 'Trustee Resolutions', statutoryRef: 's 45(c)', label: 'Trustee Decisions & Resolutions' },
  { category: 'Bank Statements', statutoryRef: 's 45(b)', label: 'Bank Statements & Cash Records' },
  { category: 'Financial Statements', statutoryRef: 's 45(e)', label: 'Annual Financial Statements' },
  { category: 'IRD & GST Tax Returns', statutoryRef: 's 45(e)', label: 'IRD & GST Returns' },
  { category: 'Invoices & Engagement Letters', statutoryRef: 's 45(d)', label: 'Contracts, Invoices & Terms' },
  { category: 'Email Threads & Correspondence', statutoryRef: 'ss 49–55', label: 'Trustee & Advisor Correspondence' },
  { category: 'Property & Valuation Records', statutoryRef: 's 45(b)', label: 'Aka Aka / Pukekohe Property Records' },
];

function inferCategory(filename: string): DocumentCategory {
  const lower = filename.toLowerCase();
  if (lower.includes('deed') || lower.includes('variation') || lower.includes('settlement')) {
    return 'Trust Deed & Variations';
  }
  if (lower.includes('resolution') || lower.includes('minute')) {
    return 'Trustee Resolutions';
  }
  if (lower.includes('bank') || lower.includes('statement') || lower.endsWith('.csv')) {
    if (lower.includes('financial') || lower.includes('balance') || lower.includes('profit')) {
      return 'Financial Statements';
    }
    return 'Bank Statements';
  }
  if (lower.includes('financial') || lower.includes('accounts') || lower.includes('ledger')) {
    return 'Financial Statements';
  }
  if (lower.includes('ird') || lower.includes('gst') || lower.includes('ir6') || lower.includes('tax')) {
    return 'IRD & GST Tax Returns';
  }
  if (lower.includes('invoice') || lower.includes('fee') || lower.includes('engagement') || lower.includes('retainer')) {
    return 'Invoices & Engagement Letters';
  }
  if (lower.includes('email') || lower.includes('mail') || lower.includes('correspondence') || lower.endsWith('.eml')) {
    return 'Email Threads & Correspondence';
  }
  if (lower.includes('aka aka') || lower.includes('pukekohe') || lower.includes('valuation') || lower.includes('rates') || lower.includes('title')) {
    return 'Property & Valuation Records';
  }
  return 'Email Threads & Correspondence';
}

function isTextReadableMime(mime: string, filename: string): boolean {
  const lower = filename.toLowerCase();
  return (
    mime.startsWith('text/') ||
    mime === 'application/json' ||
    mime === 'message/rfc822' ||
    lower.endsWith('.txt') ||
    lower.endsWith('.csv') ||
    lower.endsWith('.eml') ||
    lower.endsWith('.md') ||
    lower.endsWith('.json')
  );
}

interface EvidenceVaultProps {
  documents: EvidenceDocument[];
  onAddDocument: (doc: EvidenceDocument) => Promise<void>;
  onUpdateCategory: (id: string, category: DocumentCategory) => Promise<void>;
  onDeleteDocument: (id: string) => Promise<void>;
  onExportCaseJson: () => void;
  onImportCaseJson: (file: File) => Promise<void>;
  onStartPhase1: () => void;
  isAuditing: boolean;
}

export const EvidenceVault: React.FC<EvidenceVaultProps> = ({
  documents,
  onAddDocument,
  onUpdateCategory,
  onDeleteDocument,
  onExportCaseJson,
  onImportCaseJson,
  onStartPhase1,
  isAuditing,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const importCaseInputRef = useRef<HTMLInputElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [showPastePanel, setShowPastePanel] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteCategory, setPasteCategory] = useState<DocumentCategory>('Email Threads & Correspondence');
  const [pasteNotes, setPasteNotes] = useState('');
  const [pasteBody, setPasteBody] = useState('');
  const [previewDoc, setPreviewDoc] = useState<EvidenceDocument | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const readFiles = async (files: FileList | File[]) => {
    setUploadError(null);
    const list = Array.from(files);
    for (const file of list) {
      if (file.size > 20 * 1024 * 1024) {
        setUploadError(`"${file.name}" exceeds the 20 MB per-file limit.`);
        continue;
      }
      const category = inferCategory(file.name);
      const mimeType = file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'text/plain');
      const id = `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

      if (isTextReadableMime(mimeType, file.name)) {
        const textContent = await file.text();
        await onAddDocument({
          id,
          name: file.name,
          category,
          mimeType: mimeType || 'text/plain',
          sizeBytes: file.size,
          uploadedAt: new Date().toISOString(),
          textContent,
        });
      } else {
        const base64Data = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = String(reader.result || '');
            const idx = result.indexOf(',');
            resolve(idx >= 0 ? result.slice(idx + 1) : result);
          };
          reader.onerror = () => reject(reader.error);
          reader.readAsDataURL(file);
        });
        await onAddDocument({
          id,
          name: file.name,
          category,
          mimeType,
          sizeBytes: file.size,
          uploadedAt: new Date().toISOString(),
          base64Data,
        });
      }
    }
  };

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteBody.trim()) return;
    const title = pasteTitle.trim() || `Correspondence_Extract_${new Date().toISOString().slice(0, 10)}.txt`;
    const bytes = new Blob([pasteBody]).size;
    await onAddDocument({
      id: `doc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: title,
      category: pasteCategory,
      mimeType: 'text/plain',
      sizeBytes: bytes,
      uploadedAt: new Date().toISOString(),
      textContent: pasteBody,
      notes: pasteNotes.trim() || undefined,
    });
    setPasteTitle('');
    setPasteNotes('');
    setPasteBody('');
    setShowPastePanel(false);
  };

  const categoryCounts = useMemo(() => {
    const map = new Map<DocumentCategory, number>();
    for (const c of CATEGORIES) map.set(c, 0);
    for (const d of documents) {
      map.set(d.category, (map.get(d.category) ?? 0) + 1);
    }
    return map;
  }, [documents]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((d) => {
      if (filterCategory !== 'ALL' && d.category !== filterCategory) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        (d.textContent && d.textContent.toLowerCase().includes(q))
      );
    });
  }, [documents, searchQuery, filterCategory]);

  return (
    <div className="space-y-8">
      {/* Header & Primary Ingestion Actions */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Frank and Lorna Liefting Family Trust · Aka Aka, Pukekohe, New Zealand
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Trust Evidence Vault & Statutory Document Intake
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
            Ingest primary trust records (PDF deeds, scanned statements, CSV bank exports, IR6/GST filings, invoices, and email threads). Every audit finding cites exact source files, timestamps, and NZD amounts with zero speculation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={importCaseInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                void onImportCaseJson(file);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => importCaseInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <FolderUp className="w-3.5 h-3.5" />
            Load Case Dossier
          </button>
          <button
            type="button"
            onClick={onExportCaseJson}
            disabled={documents.length === 0}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Save Case Dossier
          </button>
          <button
            type="button"
            onClick={() => setShowPastePanel((prev) => !prev)}
            className="inline-flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Paste Email / Text
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload Documents
          </button>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.txt,.eml,.md,.json"
            className="hidden"
            onChange={(e) => {
              if (e.target.files) {
                void readFiles(e.target.files);
                e.target.value = '';
              }
            }}
          />
        </div>
      </div>

      {uploadError && (
        <div className="flex items-center justify-between gap-4 p-4 bg-red-50 border border-red-200 rounded-md text-sm text-red-800">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{uploadError}</span>
          </div>
          <button
            type="button"
            onClick={() => setUploadError(null)}
            className="text-xs font-medium text-red-700 hover:text-red-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Paste Correspondence Panel */}
      {showPastePanel && (
        <form
          onSubmit={handlePasteSubmit}
          className="p-6 bg-white border border-slate-200 rounded-md space-y-4"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Ingest Email Thread, Resolution, or Text Excerpt
            </h2>
            <button
              type="button"
              onClick={() => setShowPastePanel(false)}
              className="text-slate-400 hover:text-slate-700"
              aria-label="Close paste panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Document Reference Name
              </label>
              <input
                type="text"
                value={pasteTitle}
                onChange={(e) => setPasteTitle(e.target.value)}
                placeholder="e.g., Email Thread - Christine & Trustee Co (2023-2024)"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Record Category
              </label>
              <select
                value={pasteCategory}
                onChange={(e) => setPasteCategory(e.target.value as DocumentCategory)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Optional Provenance Note
              </label>
              <input
                type="text"
                value={pasteNotes}
                onChange={(e) => setPasteNotes(e.target.value)}
                placeholder="e.g., Exported from Gmail thread with Solicitor"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Full Verbatim Text (preserve timestamps, senders, and NZD figures)
            </label>
            <textarea
              rows={8}
              required
              value={pasteBody}
              onChange={(e) => setPasteBody(e.target.value)}
              placeholder="Paste complete email chain, bank transaction rows, or deed clauses here..."
              className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowPastePanel(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800"
            >
              Add to Evidence Vault
            </button>
          </div>
        </form>
      )}

      {/* Drag-and-Drop Intake Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          if (e.dataTransfer.files?.length) {
            void readFiles(e.dataTransfer.files);
          }
        }}
        className={`border border-dashed rounded-md p-6 text-center transition-colors ${
          isDragging
            ? 'border-slate-900 bg-slate-100'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
      >
        <p className="text-sm font-medium text-slate-800">
          Drop Trust Deeds, Bank Statements, Financial Statements, Invoices, Tax Returns, or Email Exports here
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Supported formats: PDF, PNG/JPG scans, CSV, EML, TXT, MD, JSON (max 20 MB per file). Stored locally in your browser IndexedDB.
        </p>
      </div>

      {/* Sections 45-48 Trusts Act 2019 Statutory Core Record Coverage */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Trusts Act 2019 (ss 45–48) Core Record Coverage
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {documents.length} file{documents.length === 1 ? '' : 's'} ingested
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STATUTORY_CORE_CHECKS.map((item) => {
            const count = categoryCounts.get(item.category) ?? 0;
            const present = count > 0;
            return (
              <div
                key={item.category}
                className="p-3.5 bg-white border border-slate-200 rounded-md flex flex-col justify-between gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-medium text-slate-900 leading-snug">
                    {item.label}
                  </span>
                  <span className="text-xs font-mono tabular-nums text-slate-500 shrink-0">
                    {item.statutoryRef}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className={present ? 'text-emerald-700 font-medium' : 'text-amber-700 font-medium'}>
                    {present ? `${count} on file` : 'Missing from vault'}
                  </span>
                  {present ? (
                    <FolderCheck className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Evidence Inventory Table */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3 flex-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search filenames or extracted text..."
                className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              <option value="ALL">All Categories ({documents.length})</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c} ({categoryCounts.get(c) ?? 0})
                </option>
              ))}
            </select>
          </div>

          {documents.length > 0 && (
            <button
              type="button"
              onClick={onStartPhase1}
              disabled={isAuditing}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
            >
              {isAuditing ? 'Executing Audit...' : 'Run Phase 1: Governance Map'}
            </button>
          )}
        </div>

        {documents.length === 0 ? (
          <div className="p-12 text-center">
            <FileText className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="mt-3 text-sm font-semibold text-slate-900">
              No Trust Documents Ingested
            </h3>
            <p className="mt-1 max-w-md mx-auto text-xs text-slate-500 leading-relaxed">
              Upload PDFs, bank CSVs, financial statements, or paste email threads above to begin Phase 1 of the forensic audit for the Frank and Lorna Liefting Family Trust.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800"
              >
                Upload First Document
              </button>
              <button
                type="button"
                onClick={() => setShowPastePanel(true)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50"
              >
                Paste Email Thread
              </button>
            </div>
          </div>
        ) : filteredDocs.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No documents match your current search or category filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-4">Document Name</th>
                  <th className="py-2.5 px-4">Classification</th>
                  <th className="py-2.5 px-4">Format</th>
                  <th className="py-2.5 px-4 text-right">Size</th>
                  <th className="py-2.5 px-4">Ingested</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-2.5 px-4 font-medium text-slate-900 max-w-xs truncate">
                      {doc.name}
                    </td>
                    <td className="py-2.5 px-4">
                      <select
                        value={doc.category}
                        onChange={(e) => void onUpdateCategory(doc.id, e.target.value as DocumentCategory)}
                        className="px-2 py-1 text-xs border border-slate-200 rounded bg-white text-slate-700 focus:outline-none focus:ring-1 focus:ring-slate-900"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-500">
                      {doc.mimeType}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600 text-right">
                      {formatBytes(doc.sizeBytes)}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-500">
                      {doc.uploadedAt.slice(0, 10)}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewDoc(doc)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
                          title="Inspect document"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void onDeleteDocument(doc.id)}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50"
                          title="Remove from vault"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Document Inspector Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-md w-full max-w-4xl max-h-[85vh] flex flex-col">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 truncate">
                  {previewDoc.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewDoc.category} · {previewDoc.mimeType} · {formatBytes(previewDoc.sizeBytes)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewDoc(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-auto flex-1 bg-slate-50">
              {previewDoc.textContent ? (
                <pre className="text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed">
                  {previewDoc.textContent}
                </pre>
              ) : previewDoc.base64Data && previewDoc.mimeType.startsWith('image/') ? (
                <img
                  src={`data:${previewDoc.mimeType};base64,${previewDoc.base64Data}`}
                  alt={previewDoc.name}
                  className="max-w-full mx-auto border border-slate-200"
                />
              ) : previewDoc.base64Data && previewDoc.mimeType === 'application/pdf' ? (
                <iframe
                  title={previewDoc.name}
                  src={`data:application/pdf;base64,${previewDoc.base64Data}`}
                  className="w-full h-[65vh] border border-slate-200 bg-white"
                />
              ) : (
                <p className="text-xs text-slate-500">
                  Binary document ingested and ready for Gemini forensic analysis.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
