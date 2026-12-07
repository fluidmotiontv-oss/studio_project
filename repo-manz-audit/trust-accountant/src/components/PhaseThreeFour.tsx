import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  Info,
  RefreshCw,
} from 'lucide-react';
import type {
  FindingStatus,
  Phase3Result,
  Phase4Result,
} from '../types/audit';
import { formatNZD } from '../utils/storage';

const FINDING_STATUSES: Array<'ALL' | FindingStatus> = [
  'ALL',
  'POTENTIAL BREACH OF TRUST',
  'RED FLAG / REQUIRES EXPLANATION',
  'EXPLAINED / MINOR DISCREPANCY',
  'VERIFIED COMPLIANT',
];

function StatusIndicator({ status }: { status: FindingStatus }) {
  if (status === 'VERIFIED COMPLIANT') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        [VERIFIED COMPLIANT]
      </span>
    );
  }
  if (status === 'EXPLAINED / MINOR DISCREPANCY') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
        <Info className="w-3.5 h-3.5 shrink-0 text-slate-500" />
        [EXPLAINED / MINOR DISCREPANCY]
      </span>
    );
  }
  if (status === 'RED FLAG / REQUIRES EXPLANATION') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0 text-amber-600" />
        [RED FLAG / REQUIRES EXPLANATION]
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
      <AlertOctagon className="w-3.5 h-3.5 shrink-0 text-red-600" />
      [POTENTIAL BREACH OF TRUST]
    </span>
  );
}

interface Phase3ViewProps {
  data: Phase3Result | null;
  hasPhase2: boolean;
  hasDocuments: boolean;
  isLoading: boolean;
  onRunPhase3: () => void;
  onProceedPhase4: () => void;
}

export const Phase3View: React.FC<Phase3ViewProps> = ({
  data,
  hasPhase2,
  hasDocuments,
  isLoading,
  onRunPhase3,
  onProceedPhase4,
}) => {
  const [statusFilter, setStatusFilter] = useState<'ALL' | FindingStatus>('ALL');

  const filteredFindings = useMemo(() => {
    if (!data) return [];
    if (statusFilter === 'ALL') return data.findings;
    return data.findings.filter((f) => f.status === statusFilter);
  }, [data, statusFilter]);

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Clock className="w-4 h-4 text-slate-600" />
          <span>Running Phase 3: Cross-Examining Emails Against Financial Transactions & Trusts Act 2019...</span>
        </div>
        <div className="space-y-2.5 animate-pulse">
          <div className="h-14 bg-slate-100 rounded w-full" />
          <div className="h-24 bg-slate-100 rounded w-full" />
          <div className="h-24 bg-slate-100 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-10 text-center space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Phase 3: Forensic Anomaly & Email Cross-Examination
        </h2>
        <p className="max-w-xl mx-auto text-xs text-slate-600 leading-relaxed">
          Cross-checks email correspondence against actual ledger transactions, invoices, and Trust Deed rules to substantiate or exonerate fee escalations, conflicts of interest, s 51 disclosure obstruction, and unauthorized transactions.
        </p>
        <div className="pt-2">
          <button
            type="button"
            disabled={!hasDocuments || !hasPhase2}
            onClick={onRunPhase3}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-40"
          >
            {!hasDocuments
              ? 'Ingest Documents First'
              : !hasPhase2
              ? 'Complete & Confirm Phase 2 First'
              : 'Execute Phase 3 Cross-Examination'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Phase 3 Complete · Trusts Act 2019 ss 23–55 Cross-Examination
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Forensic Anomaly & Email Cross-Examination
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
            {data.crossExamSummary}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRunPhase3}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-run Phase 3
          </button>
          <button
            type="button"
            onClick={onProceedPhase4}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 whitespace-nowrap"
          >
            Confirm & Proceed to Phase 4
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Status Distribution Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-md divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-4">
          <p className="text-xs text-emerald-700 font-medium">Verified Compliant</p>
          <p className="mt-1 text-xl font-mono font-semibold tabular-nums text-slate-900">
            {data.statusCounts.verifiedCompliant}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-600 font-medium">Explained / Minor Discrepancy</p>
          <p className="mt-1 text-xl font-mono font-semibold tabular-nums text-slate-900">
            {data.statusCounts.explainedMinorDiscrepancy}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-amber-800 font-medium">Red Flag / Requires Explanation</p>
          <p className="mt-1 text-xl font-mono font-semibold tabular-nums text-amber-800">
            {data.statusCounts.redFlagRequiresExplanation}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-red-700 font-medium">Potential Breach of Trust</p>
          <p className="mt-1 text-xl font-mono font-semibold tabular-nums text-red-700">
            {data.statusCounts.potentialBreachOfTrust}
          </p>
        </div>
      </div>

      {/* Interactive Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md w-fit">
        {FINDING_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              statusFilter === st
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {st === 'ALL' ? `All Findings (${data.findings.length})` : st}
          </button>
        ))}
      </div>

      {/* Findings List */}
      <div className="space-y-4">
        {filteredFindings.map((f) => (
          <article
            key={f.findingId}
            className="bg-white border border-slate-200 rounded-md p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono font-semibold text-slate-700">{f.findingId}</span>
                  <span aria-hidden="true">·</span>
                  <span>{f.domain}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">{f.trustsActBenchmark}</span>
                </div>
                <h3 className="mt-1 text-base font-semibold text-slate-900">
                  {f.title}
                </h3>
              </div>
              <div className="flex flex-col sm:items-end gap-1 shrink-0">
                <StatusIndicator status={f.status} />
                {f.dollarImpactNZD !== null && (
                  <span className="text-xs font-mono tabular-nums text-slate-700">
                    Quantified Impact: {formatNZD(f.dollarImpactNZD)}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs leading-relaxed">
              <div className="space-y-2">
                <div>
                  <span className="font-semibold text-slate-900">Involved Parties: </span>
                  <span className="text-slate-700">{f.involvedParties}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Documentary Proof: </span>
                  <span className="font-mono text-slate-700">{f.documentaryProof}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div>
                  <span className="font-semibold text-slate-900">Email vs. Ledger Cross-Check: </span>
                  <span className="text-slate-700">{f.emailVsLedgerAnalysis}</span>
                </div>
                <div>
                  <span className="font-semibold text-slate-900">Objective Determination: </span>
                  <span className="text-slate-800">{f.objectiveConclusion}</span>
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

interface Phase4ViewProps {
  data: Phase4Result | null;
  hasPhase3: boolean;
  hasDocuments: boolean;
  isLoading: boolean;
  onRunPhase4: () => void;
  onExportMarkdown: () => void;
}

export const Phase4View: React.FC<Phase4ViewProps> = ({
  data,
  hasPhase3,
  hasDocuments,
  isLoading,
  onRunPhase4,
  onExportMarkdown,
}) => {
  const [copiedDemand, setCopiedDemand] = useState(false);

  const copySection51Notice = () => {
    if (!data) return;
    const lines = [
      'FORMAL REQUEST FOR TRUST INFORMATION PURSUANT TO SECTION 51 OF THE TRUSTS ACT 2019',
      'Trust: Frank and Lorna Liefting Family Trust (Aka Aka, Pukekohe, New Zealand)',
      'Requested by: Christine Liefting (Beneficiary)',
      '',
      'Pursuant to sections 45–48 and 49–55 of the Trusts Act 2019, please provide complete copies of the following missing core trust records within 15 working days:',
      '',
      ...data.missingDocumentsChecklist.map(
        (m, idx) =>
          `${idx + 1}. [${m.itemCode}] ${m.documentTitle} (${m.periodOrScope}) — Statutory Basis: ${m.statutoryBasis}. Target Custodian: ${m.demandTarget}.`
      ),
    ];
    void navigator.clipboard.writeText(lines.join('\n'));
    setCopiedDemand(true);
    setTimeout(() => setCopiedDemand(false), 2000);
  };

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Clock className="w-4 h-4 text-slate-600" />
          <span>Running Phase 4: Compiling Final Audit Verdict, s 51 Demand Checklist & Security Roadmap...</span>
        </div>
        <div className="space-y-2.5 animate-pulse">
          <div className="h-28 bg-slate-100 rounded w-full" />
          <div className="h-10 bg-slate-100 rounded w-full" />
          <div className="h-10 bg-slate-100 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-10 text-center space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Phase 4: Final Audit Verdict & Security Roadmap
        </h2>
        <p className="max-w-xl mx-auto text-xs text-slate-600 leading-relaxed">
          Synthesizes an impartial Executive Summary Verdict, generates Christine Liefting's Section 51 Trusts Act 2019 Missing Documents Demand Checklist, and outlines concrete NZ legal and fiduciary remediation steps.
        </p>
        <div className="pt-2">
          <button
            type="button"
            disabled={!hasDocuments || !hasPhase3}
            onClick={onRunPhase4}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-40"
          >
            {!hasDocuments
              ? 'Ingest Documents First'
              : !hasPhase3
              ? 'Complete & Confirm Phase 3 First'
              : 'Execute Phase 4 Final Verdict'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Phase 4 Complete · Independent Forensic Determination
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Final Audit Verdict & Trust Security Roadmap
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRunPhase4}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-run Phase 4
          </button>
          <button
            type="button"
            onClick={onExportMarkdown}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 whitespace-nowrap"
          >
            Export Full Litigation Report (.md)
          </button>
        </div>
      </div>

      {/* Executive Verdict Panel */}
      <section className="bg-white border border-slate-200 rounded-md p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Overall Evidentiary Determination
            </p>
            <h2 className="mt-0.5 text-lg font-semibold text-slate-900">
              {data.executiveVerdict.overallDetermination}
            </h2>
          </div>
          <div className="md:text-right">
            <p className="text-xs text-slate-500">Quantified Financial Exposure / Disputed Sum</p>
            <p className="text-xl font-mono font-semibold tabular-nums text-slate-900">
              {formatNZD(data.executiveVerdict.quantifiedExposureNZD)}
            </p>
          </div>
        </div>

        <div className="space-y-4 text-sm text-slate-700 leading-relaxed">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {data.executiveVerdict.verdictHeadline}
            </h3>
            <p className="mt-1">{data.executiveVerdict.executiveSummary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-slate-100 text-xs">
            <div>
              <h4 className="font-semibold text-emerald-800">
                Substantiated Lawful / Exonerated Conduct
              </h4>
              <p className="mt-1 text-slate-700 leading-relaxed">
                {data.executiveVerdict.exonerationNotes}
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-red-800">
                Substantiated Anomalies & Fiduciary Concerns
              </h4>
              <p className="mt-1 text-slate-700 leading-relaxed">
                {data.executiveVerdict.substantiatedConcernsSummary}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 51 Missing Documents Checklist */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              4.1 Section 51 Trusts Act 2019 Missing Documents Demand Checklist
            </h2>
            <p className="text-xs text-slate-500">
              Records required under ss 45–48 that Christine Liefting can formally demand under s 51.
            </p>
          </div>
          <button
            type="button"
            onClick={copySection51Notice}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-300 rounded-md hover:bg-slate-100 whitespace-nowrap shrink-0"
          >
            <Copy className="w-3.5 h-3.5" />
            {copiedDemand ? 'Copied s 51 Notice' : 'Copy s 51 Demand Notice'}
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-4">Ref</th>
                <th className="py-2.5 px-4">Document Requested</th>
                <th className="py-2.5 px-4">Statutory Basis</th>
                <th className="py-2.5 px-4">Period / Scope</th>
                <th className="py-2.5 px-4">Target Custodian</th>
                <th className="py-2.5 px-4">Priority</th>
                <th className="py-2.5 px-4">Forensic Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.missingDocumentsChecklist.map((item) => (
                <tr key={item.itemCode} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-4 font-mono font-semibold text-slate-900 whitespace-nowrap">
                    {item.itemCode}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900">
                    {item.documentTitle}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-700 whitespace-nowrap">
                    {item.statutoryBasis}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600">
                    {item.periodOrScope}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {item.demandTarget}
                  </td>
                  <td
                    className={`py-2.5 px-4 font-semibold whitespace-nowrap ${
                      item.priority === 'Critical'
                        ? 'text-red-700'
                        : item.priority === 'High'
                        ? 'text-amber-700'
                        : 'text-slate-700'
                    }`}
                  >
                    {item.priority}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {item.rationale}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Security & Remediation Roadmap */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            4.2 Trust Security & Fiduciary Remediation Roadmap
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-4">Step</th>
                <th className="py-2.5 px-4">Action</th>
                <th className="py-2.5 px-4">Legal / Statutory Mechanism</th>
                <th className="py-2.5 px-4">Target Party</th>
                <th className="py-2.5 px-4">Preconditions & Proof Required</th>
                <th className="py-2.5 px-4">Expected Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.securityRoadmap.map((step) => (
                <tr key={step.stepNumber} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-4 font-mono font-semibold text-slate-900">
                    0{step.stepNumber}
                  </td>
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    {step.actionTitle}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-700">
                    {step.legalMechanism}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {step.targetParty}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {step.preconditionsAndProof}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {step.expectedOutcome}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
