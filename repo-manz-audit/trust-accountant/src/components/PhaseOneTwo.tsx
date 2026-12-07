import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Download,
  RefreshCw,
  Search,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type {
  LedgerCategory,
  Phase1Result,
  Phase2Result,
} from '../types/audit';
import { formatNZD } from '../utils/storage';
import { buildLedgerCsv, downloadTextFile } from '../utils/exportReport';

const LEDGER_CATEGORIES: Array<'ALL' | LedgerCategory> = [
  'ALL',
  '1. Direct Property & Operational Costs',
  '2. Beneficiary Distributions & Loans',
  '3. Professional, Legal, Accounting & Trustee Fees',
  '4. Unexplained, Unallocated, or Third-Party Transfers',
  'Inflow / Revenue / Asset Valuation',
];

interface Phase1ViewProps {
  data: Phase1Result | null;
  hasDocuments: boolean;
  isLoading: boolean;
  onRunPhase1: () => void;
  onProceedPhase2: () => void;
}

export const Phase1View: React.FC<Phase1ViewProps> = ({
  data,
  hasDocuments,
  isLoading,
  onRunPhase1,
  onProceedPhase2,
}) => {
  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Clock className="w-4 h-4 text-slate-600" />
          <span>Running Phase 1: Reconstructing Trust Architecture & Governance Map...</span>
        </div>
        <div className="space-y-2.5 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/2" />
          <div className="h-9 bg-slate-100 rounded w-full" />
          <div className="h-9 bg-slate-100 rounded w-full" />
          <div className="h-9 bg-slate-100 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-10 text-center space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Phase 1: Trust Architecture & Governance Map
        </h2>
        <p className="max-w-xl mx-auto text-xs text-slate-600 leading-relaxed">
          Maps all Settlors, Trustees (past, current, corporate, and independent), Appointors, Beneficiaries, administering law/accounting firms, key Trust Deed clauses, and missing core governance records under ss 45–48 of the Trusts Act 2019.
        </p>
        <div className="pt-2">
          <button
            type="button"
            disabled={!hasDocuments}
            onClick={onRunPhase1}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-40"
          >
            {hasDocuments ? 'Execute Phase 1 Audit' : 'Ingest Documents in Evidence Vault First'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Phase Header & Confirmation Gate */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Phase 1 Complete · {data.trustName} · {data.location}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Trust Architecture & Governance Map
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm text-slate-600 leading-relaxed">
            {data.auditScopeSummary}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRunPhase1}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-run Phase 1
          </button>
          <button
            type="button"
            onClick={onProceedPhase2}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 whitespace-nowrap"
          >
            Confirm & Proceed to Phase 2
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Entities Table */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            1.1 Settlors, Trustees, Appointors & Beneficiaries
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {data.entities.length} recorded
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-4">Role</th>
                <th className="py-2.5 px-4">Full Legal Name / Entity</th>
                <th className="py-2.5 px-4">Dates Active</th>
                <th className="py-2.5 px-4">Capacity & Fiduciary Notes</th>
                <th className="py-2.5 px-4">Source Citation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.entities.map((entity, i) => (
                <tr key={i} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                    {entity.role}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900">
                    {entity.legalName}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    {entity.datesActive}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 leading-relaxed">
                    {entity.capacityNotes}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-600">
                    {entity.sourceCitation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* External Administering Organizations */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            1.2 External Administering Organizations & Advisors
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {data.administeringOrganizations.length} organizations
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-4">Organization</th>
                <th className="py-2.5 px-4">Type</th>
                <th className="py-2.5 px-4">Exact Role</th>
                <th className="py-2.5 px-4">Dates Involved</th>
                <th className="py-2.5 px-4">Fee / Engagement Basis</th>
                <th className="py-2.5 px-4">Source Citation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.administeringOrganizations.map((org, i) => (
                <tr key={i} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    {org.organizationName}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 whitespace-nowrap">
                    {org.category}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {org.exactRole}
                  </td>
                  <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    {org.datesOfInvolvement}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700">
                    {org.feeBasis}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-600">
                    {org.sourceCitation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Trust Deed Clauses */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            1.3 Trust Deed & Variation Clause Matrix
          </h2>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {data.deedClauses.length} clauses analyzed
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-4">Clause Topic</th>
                <th className="py-2.5 px-4">Reference</th>
                <th className="py-2.5 px-4">Operative Terms</th>
                <th className="py-2.5 px-4">Fiduciary & Compliance Implication</th>
                <th className="py-2.5 px-4">Source Citation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.deedClauses.map((clause, i) => (
                <tr key={i} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-4 font-semibold text-slate-900">
                    {clause.clauseTopic}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-700 whitespace-nowrap">
                    {clause.clauseReference}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 leading-relaxed">
                    {clause.summary}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 leading-relaxed">
                    {clause.fiduciaryImplication}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-slate-600">
                    {clause.sourceCitation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Missing Governance Records */}
      {data.missingGovernanceRecords.length > 0 && (
        <section className="bg-amber-50/70 border border-amber-200 rounded-md overflow-hidden">
          <div className="p-4 border-b border-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <h2 className="text-sm font-semibold text-amber-950">
              1.4 Missing Governance Records (Trusts Act 2019 ss 45–48)
            </h2>
          </div>
          <div className="overflow-x-auto bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-amber-50/50 border-b border-amber-200 text-amber-900 font-medium">
                  <th className="py-2.5 px-4">Missing Record</th>
                  <th className="py-2.5 px-4">Statutory Basis</th>
                  <th className="py-2.5 px-4">Evidentiary Necessity</th>
                  <th className="py-2.5 px-4">Likely Custodian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.missingGovernanceRecords.map((rec, i) => (
                  <tr key={i} className="align-top">
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {rec.documentType}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-amber-800 whitespace-nowrap">
                      {rec.statutoryBasis}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">
                      {rec.whyRequired}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">
                      {rec.custodianLikely}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};

interface Phase2ViewProps {
  data: Phase2Result | null;
  hasPhase1: boolean;
  hasDocuments: boolean;
  isLoading: boolean;
  onRunPhase2: () => void;
  onProceedPhase3: () => void;
}

export const Phase2View: React.FC<Phase2ViewProps> = ({
  data,
  hasPhase1,
  hasDocuments,
  isLoading,
  onRunPhase2,
  onProceedPhase3,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');

  const filteredEntries = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    return data.ledgerEntries.filter((entry) => {
      if (categoryFilter !== 'ALL' && entry.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        entry.counterparty.toLowerCase().includes(q) ||
        entry.description.toLowerCase().includes(q) ||
        entry.sourceCitation.toLowerCase().includes(q) ||
        entry.date.toLowerCase().includes(q)
      );
    });
  }, [data, search, categoryFilter]);

  if (isLoading) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-6 space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Clock className="w-4 h-4 text-slate-600" />
          <span>Running Phase 2: Reconstructing Chronological Master Ledger & Equity Roll-Forward...</span>
        </div>
        <div className="space-y-2.5 animate-pulse">
          <div className="h-16 bg-slate-100 rounded w-full" />
          <div className="h-9 bg-slate-100 rounded w-full" />
          <div className="h-9 bg-slate-100 rounded w-full" />
          <div className="h-9 bg-slate-100 rounded w-full" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-white border border-slate-200 rounded-md p-10 text-center space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Phase 2: Master General Ledger & Cash Flow Reconstruction
        </h2>
        <p className="max-w-xl mx-auto text-xs text-slate-600 leading-relaxed">
          Reconstructs every inflow, outflow, revaluation, loan, and distribution across all financial years; reconciles bank statements against formal accounts; and verifies IRD trustee/beneficiary income and GST treatment.
        </p>
        <div className="pt-2">
          <button
            type="button"
            disabled={!hasDocuments || !hasPhase1}
            onClick={onRunPhase2}
            className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-40"
          >
            {!hasDocuments
              ? 'Ingest Documents First'
              : !hasPhase1
              ? 'Complete & Confirm Phase 1 First'
              : 'Execute Phase 2 Ledger Reconstruction'}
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
            Phase 2 Complete · Financial Years: {data.ledgerSummary.financialYearsCovered}
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
            Master General Ledger & Cash Flow Reconstruction
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              downloadTextFile(
                'Liefting_Trust_Master_Ledger.csv',
                buildLedgerCsv(data.ledgerEntries),
                'text/csv;charset=utf-8'
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export Ledger CSV
          </button>
          <button
            type="button"
            onClick={onRunPhase2}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Re-run Phase 2
          </button>
          <button
            type="button"
            onClick={onProceedPhase3}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 whitespace-nowrap"
          >
            Confirm & Proceed to Phase 3
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 5-Figure Financial KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 bg-white border border-slate-200 rounded-md divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-4">
          <p className="text-xs text-slate-500">Total Audited Inflows</p>
          <p className="mt-1 text-lg font-mono font-semibold tabular-nums text-emerald-700">
            {formatNZD(data.ledgerSummary.totalInflowsNZD)}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">Total Audited Outflows</p>
          <p className="mt-1 text-lg font-mono font-semibold tabular-nums text-slate-900">
            {formatNZD(data.ledgerSummary.totalOutflowsNZD)}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">Net Cash Flow</p>
          <p className="mt-1 text-lg font-mono font-semibold tabular-nums text-slate-900">
            {formatNZD(data.ledgerSummary.netCashFlowNZD)}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">Professional & Trustee Fees</p>
          <p className="mt-1 text-lg font-mono font-semibold tabular-nums text-slate-900">
            {formatNZD(data.ledgerSummary.totalProfessionalFeesNZD)}
          </p>
        </div>
        <div className="p-4">
          <p className="text-xs text-slate-500">Unexplained / 3rd-Party Transfers</p>
          <p
            className={`mt-1 text-lg font-mono font-semibold tabular-nums ${
              data.ledgerSummary.unexplainedTransfersNZD > 0 ? 'text-red-700' : 'text-slate-900'
            }`}
          >
            {formatNZD(data.ledgerSummary.unexplainedTransfersNZD)}
          </p>
        </div>
      </div>

      {/* Chronological Ledger Table */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <h2 className="text-sm font-semibold text-slate-900">
            2.1 Chronological Master General Ledger ({filteredEntries.length} rows)
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter counterparty or citation..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
            >
              {LEDGER_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c === 'ALL' ? 'All Expense & Inflow Categories' : c}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Date</th>
                <th className="py-2.5 px-3">FY</th>
                <th className="py-2.5 px-3">Counterparty</th>
                <th className="py-2.5 px-3">Description & Audit Notes</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3 text-right">Inflow (NZD)</th>
                <th className="py-2.5 px-3 text-right">Outflow (NZD)</th>
                <th className="py-2.5 px-3">Reconciliation</th>
                <th className="py-2.5 px-3">Source Citation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredEntries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                    {entry.date}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    {entry.financialYear}
                  </td>
                  <td className="py-2.5 px-3 font-medium text-slate-900">
                    {entry.counterparty}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">
                    <div>{entry.description}</div>
                    {entry.notes && (
                      <div className="mt-0.5 text-slate-500">{entry.notes}</div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">
                    {entry.category}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-emerald-700 whitespace-nowrap">
                    {entry.inflowNZD > 0 ? formatNZD(entry.inflowNZD) : '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right text-slate-900 whitespace-nowrap">
                    {entry.outflowNZD > 0 ? formatNZD(entry.outflowNZD) : '—'}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        entry.reconciliationStatus === 'Reconciled'
                          ? 'text-emerald-700'
                          : entry.reconciliationStatus === 'Unreconciled'
                          ? 'text-red-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {entry.reconciliationStatus === 'Reconciled' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <AlertTriangle className="w-3 h-3" />
                      )}
                      {entry.reconciliationStatus}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">
                    {entry.sourceCitation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Equity & IRD/GST Reconciliation */}
      <section className="bg-white border border-slate-200 rounded-md overflow-hidden">
        <div className="p-4 border-b border-slate-200">
          <h2 className="text-sm font-semibold text-slate-900">
            2.2 Year-by-Year Equity Roll-Forward & IRD / GST Verification
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                <th className="py-2.5 px-3">Financial Year</th>
                <th className="py-2.5 px-3 text-right">Opening Equity</th>
                <th className="py-2.5 px-3 text-right">Net Income</th>
                <th className="py-2.5 px-3 text-right">Distributions</th>
                <th className="py-2.5 px-3 text-right">Revaluations</th>
                <th className="py-2.5 px-3 text-right">Closing Equity</th>
                <th className="py-2.5 px-3 text-right">Variance</th>
                <th className="py-2.5 px-3">IRD & GST Treatment</th>
                <th className="py-2.5 px-3">Source Citation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.equityReconciliation.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 align-top">
                  <td className="py-2.5 px-3 font-mono font-semibold text-slate-900 whitespace-nowrap">
                    {row.financialYear}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right">
                    {formatNZD(row.openingEquityNZD)}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right">
                    {formatNZD(row.netIncomeNZD)}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right">
                    {formatNZD(row.distributionsNZD)}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right">
                    {formatNZD(row.revaluationsAdjustmentsNZD)}
                  </td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-right font-semibold">
                    {formatNZD(row.closingEquityNZD)}
                  </td>
                  <td
                    className={`py-2.5 px-3 font-mono tabular-nums text-right font-semibold ${
                      row.unreconciledVarianceNZD && Math.abs(row.unreconciledVarianceNZD) > 0.01
                        ? 'text-red-700'
                        : 'text-emerald-700'
                    }`}
                  >
                    {formatNZD(row.unreconciledVarianceNZD)}
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">
                    <div>{row.irdTaxAndGstTreatment}</div>
                    <div className="mt-0.5 text-slate-500">{row.reconciliationAssessment}</div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">
                    {row.sourceCitation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Missing Financial Records */}
      {data.missingFinancialRecords.length > 0 && (
        <section className="bg-white border border-amber-200 rounded-md overflow-hidden">
          <div className="p-4 bg-amber-50/70 border-b border-amber-200 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
            <h2 className="text-sm font-semibold text-amber-950">
              2.3 Missing Financial & Tax Records (Trusts Act 2019 ss 45–48)
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-amber-50/40 border-b border-amber-200 text-amber-900 font-medium">
                  <th className="py-2.5 px-4">Missing Record</th>
                  <th className="py-2.5 px-4">Period</th>
                  <th className="py-2.5 px-4">Statutory Basis</th>
                  <th className="py-2.5 px-4">Audit Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.missingFinancialRecords.map((m, i) => (
                  <tr key={i} className="align-top">
                    <td className="py-2.5 px-4 font-semibold text-slate-900">
                      {m.documentType}
                    </td>
                    <td className="py-2.5 px-4 font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {m.financialPeriod}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-amber-800 whitespace-nowrap">
                      {m.statutoryBasis}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700">
                      {m.impactOnAudit}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
