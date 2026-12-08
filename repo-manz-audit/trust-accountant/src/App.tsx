import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpenCheck,
  Check,
  Download,
  FileSpreadsheet,
  FolderArchive,
  Gavel,
  Menu,
  Scale,
  SearchCode,
  ShieldAlert,
  X,
} from 'lucide-react';
import type {
  AuditState,
  DocumentCategory,
  EvidenceDocument,
  Phase1Result,
  Phase2Result,
  Phase3Result,
  Phase4Result,
} from './types/audit';
import {
  clearAllDocumentsFromDb,
  deleteDocumentFromDb,
  loadAuditStateFromDb,
  loadDocumentsFromDb,
  saveAuditStateToDb,
  saveDocumentToDb,
} from './utils/storage';
import { buildForensicMarkdownReport, downloadTextFile } from './utils/exportReport';
import { EvidenceVault } from './components/EvidenceVault';
import { Phase1View, Phase2View } from './components/PhaseOneTwo';
import { Phase3View, Phase4View } from './components/PhaseThreeFour';
import { ForensicQueryPanel } from './components/ForensicQueryPanel';

type ActiveTab = 'vault' | 'phase1' | 'phase2' | 'phase3' | 'phase4' | 'query';

const TAB_LABELS: Record<ActiveTab, string> = {
  vault: 'Evidence Vault',
  phase1: 'Phase 1 · Governance Map',
  phase2: 'Phase 2 · General Ledger',
  phase3: 'Phase 3 · Cross-Examination',
  phase4: 'Phase 4 · Verdict & s 51 Roadmap',
  query: 'Forensic Q&A',
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('vault');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [documents, setDocuments] = useState<EvidenceDocument[]>([]);
  const [auditState, setAuditState] = useState<AuditState>({
    phase1: null,
    phase2: null,
    phase3: null,
    phase4: null,
    lastUpdatedAt: null,
  });
  const [isHydrating, setIsHydrating] = useState(true);
  const [loadingPhase, setLoadingPhase] = useState<1 | 2 | 3 | 4 | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([loadDocumentsFromDb(), loadAuditStateFromDb()])
      .then(([docs, state]) => {
        if (!active) return;
        setDocuments(docs);
        setAuditState(state);
      })
      .catch((err) => {
        console.error('Failed to hydrate IndexedDB state:', err);
      })
      .finally(() => {
        if (active) setIsHydrating(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAddDocument = async (doc: EvidenceDocument) => {
    await saveDocumentToDb(doc);
    setDocuments((prev) => [...prev, doc]);
  };

  const handleUpdateCategory = async (id: string, category: DocumentCategory) => {
    const existing = documents.find((d) => d.id === id);
    if (!existing) return;
    const updated = { ...existing, category };
    await saveDocumentToDb(updated);
    setDocuments((prev) => prev.map((d) => (d.id === id ? updated : d)));
  };

  const handleDeleteDocument = async (id: string) => {
    await deleteDocumentFromDb(id);
    setDocuments((prev) => prev.filter((d) => d.id !== id));
  };

  const handleExportCaseJson = () => {
    const payload = {
      schemaVersion: 1,
      trustName: 'Frank and Lorna Liefting Family Trust',
      exportedAt: new Date().toISOString(),
      documents,
      auditState,
    };
    downloadTextFile(
      `Liefting_Trust_Case_Dossier_${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(payload, null, 2),
      'application/json'
    );
  };

  const handleImportCaseJson = async (file: File) => {
    try {
      setAuditError(null);
      const raw = await file.text();
      const parsed = JSON.parse(raw) as {
        documents?: EvidenceDocument[];
        auditState?: AuditState;
      };
      if (!Array.isArray(parsed.documents)) {
        throw new Error('Invalid Case Dossier JSON: missing documents array.');
      }
      await clearAllDocumentsFromDb();
      for (const doc of parsed.documents) {
        await saveDocumentToDb(doc);
      }
      const nextState: AuditState = parsed.auditState || {
        phase1: null,
        phase2: null,
        phase3: null,
        phase4: null,
        lastUpdatedAt: null,
      };
      await saveAuditStateToDb(nextState);
      setDocuments(parsed.documents);
      setAuditState(nextState);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : 'Failed to import Case Dossier JSON.');
    }
  };

  const handleResetSession = async () => {
    await clearAllDocumentsFromDb();
    const empty: AuditState = {
      phase1: null,
      phase2: null,
      phase3: null,
      phase4: null,
      lastUpdatedAt: null,
    };
    await saveAuditStateToDb(empty);
    setDocuments([]);
    setAuditState(empty);
    setConfirmReset(false);
    setActiveTab('vault');
  };

  const runPhase = async (phase: 1 | 2 | 3 | 4) => {
    if (documents.length === 0) {
      setAuditError('Please ingest at least one Trust document before running an audit phase.');
      return;
    }
    setAuditError(null);
    setLoadingPhase(phase);
    setActiveTab(`phase${phase}` as ActiveTab);

    try {
      const priorResults =
        phase === 1
          ? undefined
          : phase === 2
          ? { phase1: auditState.phase1 }
          : phase === 3
          ? { phase1: auditState.phase1, phase2: auditState.phase2 }
          : {
              phase1: auditState.phase1,
              phase2: auditState.phase2,
              phase3: auditState.phase3,
            };

      const res = await fetch('/api/audit/phase', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phase,
          documents,
          priorResults,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Phase ${phase} audit failed.`);
      }

      const nextState: AuditState = {
        ...auditState,
        lastUpdatedAt: data.generatedAt || new Date().toISOString(),
        ...(phase === 1 ? { phase1: data.result as Phase1Result } : {}),
        ...(phase === 2 ? { phase2: data.result as Phase2Result } : {}),
        ...(phase === 3 ? { phase3: data.result as Phase3Result } : {}),
        ...(phase === 4 ? { phase4: data.result as Phase4Result } : {}),
      };
      await saveAuditStateToDb(nextState);
      setAuditState(nextState);
    } catch (err) {
      setAuditError(err instanceof Error ? err.message : `Phase ${phase} audit encountered an error.`);
    } finally {
      setLoadingPhase(null);
    }
  };

  const handleExportMarkdown = () => {
    const md = buildForensicMarkdownReport(documents, auditState);
    downloadTextFile(
      `Liefting_Trust_Forensic_Audit_Report_${new Date().toISOString().slice(0, 10)}.md`,
      md,
      'text/markdown;charset=utf-8'
    );
  };

  const hasAnyCompletedPhase = Boolean(
    auditState.phase1 || auditState.phase2 || auditState.phase3 || auditState.phase4
  );

  const nextRunnablePhase: 1 | 2 | 3 | 4 | null = !auditState.phase1
    ? 1
    : !auditState.phase2
    ? 2
    : !auditState.phase3
    ? 3
    : !auditState.phase4
    ? 4
    : null;

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ReactNode;
    statusText: string;
    completed?: boolean;
  }> = [
    {
      id: 'vault',
      label: 'Evidence Vault',
      icon: <FolderArchive className="w-4 h-4 shrink-0" />,
      statusText: `${documents.length} file${documents.length === 1 ? '' : 's'}`,
    },
    {
      id: 'phase1',
      label: 'Phase 1 · Governance',
      icon: <Scale className="w-4 h-4 shrink-0" />,
      statusText: auditState.phase1 ? 'Complete' : 'Pending',
      completed: Boolean(auditState.phase1),
    },
    {
      id: 'phase2',
      label: 'Phase 2 · Ledger',
      icon: <FileSpreadsheet className="w-4 h-4 shrink-0" />,
      statusText: auditState.phase2 ? 'Complete' : 'Pending',
      completed: Boolean(auditState.phase2),
    },
    {
      id: 'phase3',
      label: 'Phase 3 · Cross-Exam',
      icon: <ShieldAlert className="w-4 h-4 shrink-0" />,
      statusText: auditState.phase3 ? 'Complete' : 'Pending',
      completed: Boolean(auditState.phase3),
    },
    {
      id: 'phase4',
      label: 'Phase 4 · Verdict',
      icon: <Gavel className="w-4 h-4 shrink-0" />,
      statusText: auditState.phase4 ? 'Complete' : 'Pending',
      completed: Boolean(auditState.phase4),
    },
    {
      id: 'query',
      label: 'Forensic Q&A',
      icon: <SearchCode className="w-4 h-4 shrink-0" />,
      statusText: 'Query',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar Navigation (260px on desktop) */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-0 z-40 flex' : 'hidden'
        } lg:static lg:flex lg:w-64 lg:shrink-0 flex-col bg-white border-r border-slate-200 no-print`}
      >
        <div className="p-5 border-b border-slate-200 flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-sm">
              <BookOpenCheck className="w-4 h-4 shrink-0 text-slate-900" />
              <span>Liefting Trust Audit</span>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Aka Aka, Pukekohe · NZ Trusts Act 2019
            </p>
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1 text-slate-500 hover:text-slate-900"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs rounded-md transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'text-slate-700 hover:bg-slate-100 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                <span
                  className={`font-mono tabular-nums text-[11px] shrink-0 flex items-center gap-1 ${
                    isActive
                      ? 'text-slate-300'
                      : item.completed
                      ? 'text-emerald-700'
                      : 'text-slate-400'
                  }`}
                >
                  {item.completed && <Check className="w-3 h-3" />}
                  {item.statusText}
                </span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 space-y-3 text-xs">
          <div className="space-y-1 text-slate-500">
            <p className="font-medium text-slate-700">Statutory Benchmarks</p>
            <p>Trusts Act 2019 ss 23–27, 29–38, 45–55</p>
            <p>IRD & NZ Accounting Standards</p>
          </div>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={documents.length === 0 && !hasAnyCompletedPhase}
              className="w-full py-1.5 px-2.5 text-xs font-medium text-slate-600 border border-slate-200 rounded hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              Clear Workspace
            </button>
          ) : (
            <div className="p-2.5 bg-red-50 border border-red-200 rounded space-y-2">
              <p className="text-[11px] text-red-800 font-medium">
                Remove all stored documents and audit phases?
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleResetSession()}
                  className="flex-1 py-1 text-[11px] font-semibold text-white bg-red-700 rounded hover:bg-red-800"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-1 text-[11px] font-medium text-slate-700 bg-white border border-slate-300 rounded"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: Breadcrumb Left / Primary Actions Right */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-6 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 text-slate-600 hover:text-slate-900 rounded hover:bg-slate-100"
              aria-label="Open navigation"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-slate-500 truncate">
              <span className="font-medium text-slate-700 whitespace-nowrap">
                Frank & Lorna Liefting Family Trust
              </span>
              <span aria-hidden="true">/</span>
              <span className="text-slate-900 font-semibold truncate">
                {TAB_LABELS[activeTab]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {hasAnyCompletedPhase && (
              <button
                type="button"
                onClick={handleExportMarkdown}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                Export Report (.md)
              </button>
            )}
            {documents.length > 0 && nextRunnablePhase !== null && (
              <button
                type="button"
                disabled={loadingPhase !== null}
                onClick={() => void runPhase(nextRunnablePhase)}
                className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
              >
                {loadingPhase !== null
                  ? `Running Phase ${loadingPhase}...`
                  : `Run Phase ${nextRunnablePhase}`}
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-6 lg:p-8 max-w-[1280px] w-full mx-auto space-y-6">
          {auditError && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-md flex items-start justify-between gap-4 text-xs text-red-800">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                <div>
                  <p className="font-semibold">Audit Execution Error</p>
                  <p className="mt-0.5">{auditError}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAuditError(null)}
                className="font-medium text-red-700 hover:text-red-900 shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {isHydrating ? (
            <div className="bg-white border border-slate-200 rounded-md p-8 space-y-3 animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-1/3" />
              <div className="h-4 bg-slate-100 rounded w-2/3" />
            </div>
          ) : activeTab === 'vault' ? (
            <EvidenceVault
              documents={documents}
              onAddDocument={handleAddDocument}
              onUpdateCategory={handleUpdateCategory}
              onDeleteDocument={handleDeleteDocument}
              onExportCaseJson={handleExportCaseJson}
              onImportCaseJson={handleImportCaseJson}
              onStartPhase1={() => void runPhase(1)}
              isAuditing={loadingPhase !== null}
            />
          ) : activeTab === 'phase1' ? (
            <Phase1View
              data={auditState.phase1}
              hasDocuments={documents.length > 0}
              isLoading={loadingPhase === 1}
              onRunPhase1={() => void runPhase(1)}
              onProceedPhase2={() => void runPhase(2)}
            />
          ) : activeTab === 'phase2' ? (
            <Phase2View
              data={auditState.phase2}
              hasPhase1={Boolean(auditState.phase1)}
              hasDocuments={documents.length > 0}
              isLoading={loadingPhase === 2}
              onRunPhase2={() => void runPhase(2)}
              onProceedPhase3={() => void runPhase(3)}
            />
          ) : activeTab === 'phase3' ? (
            <Phase3View
              data={auditState.phase3}
              hasPhase2={Boolean(auditState.phase2)}
              hasDocuments={documents.length > 0}
              isLoading={loadingPhase === 3}
              onRunPhase3={() => void runPhase(3)}
              onProceedPhase4={() => void runPhase(4)}
            />
          ) : activeTab === 'phase4' ? (
            <Phase4View
              data={auditState.phase4}
              hasPhase3={Boolean(auditState.phase3)}
              hasDocuments={documents.length > 0}
              isLoading={loadingPhase === 4}
              onRunPhase4={() => void runPhase(4)}
              onExportMarkdown={handleExportMarkdown}
            />
          ) : (
            <ForensicQueryPanel documents={documents} auditState={auditState} />
          )}
        </main>
      </div>
    </div>
  );
}
