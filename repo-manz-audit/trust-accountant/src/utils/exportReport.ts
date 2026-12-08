import type { AuditState, EvidenceDocument, LedgerEntry } from '../types/audit';
import { formatNZD } from './storage';

function escapeMd(val: string | number | null | undefined): string {
  if (val === null || val === undefined) return '—';
  return String(val).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export function buildForensicMarkdownReport(
  documents: EvidenceDocument[],
  audit: AuditState
): string {
  const lines: string[] = [];
  lines.push('# FORENSIC TRUST AUDIT & FIDUCIARY COMPLIANCE REPORT');
  lines.push('**Subject Trust:** Frank and Lorna Liefting Family Trust (Aka Aka, Pukekohe, New Zealand)');
  lines.push('**Instructing Party:** Christine Liefting & Beneficiaries');
  lines.push(`**Generated:** ${new Date().toISOString()}`);
  lines.push('**Regulatory Benchmarks:** Trusts Act 2019 (NZ) ss 23–55; Inland Revenue (IRD) & NZ Accounting Standards');
  lines.push('');

  lines.push('## Evidence Ingested');
  lines.push('| # | Document Name | Category | Format | Uploaded |');
  lines.push('| :--- | :--- | :--- | :--- | :--- |');
  documents.forEach((d, idx) => {
    lines.push(`| ${idx + 1} | ${escapeMd(d.name)} | ${escapeMd(d.category)} | ${escapeMd(d.mimeType)} | ${escapeMd(d.uploadedAt.slice(0, 10))} |`);
  });
  lines.push('');

  if (audit.phase1) {
    lines.push('## PHASE 1: Trust Architecture & Governance Map');
    lines.push(audit.phase1.auditScopeSummary);
    lines.push('');
    lines.push('### 1.1 Settlors, Trustees, Appointors & Beneficiaries');
    lines.push('| Role | Legal Name | Dates Active | Capacity & Notes | Source Citation |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    audit.phase1.entities.forEach((e) => {
      lines.push(`| ${escapeMd(e.role)} | ${escapeMd(e.legalName)} | ${escapeMd(e.datesActive)} | ${escapeMd(e.capacityNotes)} | ${escapeMd(e.sourceCitation)} |`);
    });
    lines.push('');

    lines.push('### 1.2 External Administering Organizations');
    lines.push('| Organization | Category | Exact Role | Dates of Involvement | Fee Basis | Source Citation |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | :--- |');
    audit.phase1.administeringOrganizations.forEach((o) => {
      lines.push(`| ${escapeMd(o.organizationName)} | ${escapeMd(o.category)} | ${escapeMd(o.exactRole)} | ${escapeMd(o.datesOfInvolvement)} | ${escapeMd(o.feeBasis)} | ${escapeMd(o.sourceCitation)} |`);
    });
    lines.push('');

    lines.push('### 1.3 Key Trust Deed & Variation Clauses');
    lines.push('| Topic | Clause Ref | Summary | Fiduciary Implication | Source Citation |');
    lines.push('| :--- | :--- | :--- | :--- | :--- |');
    audit.phase1.deedClauses.forEach((c) => {
      lines.push(`| ${escapeMd(c.clauseTopic)} | ${escapeMd(c.clauseReference)} | ${escapeMd(c.summary)} | ${escapeMd(c.fiduciaryImplication)} | ${escapeMd(c.sourceCitation)} |`);
    });
    lines.push('');

    if (audit.phase1.missingGovernanceRecords.length > 0) {
      lines.push('### 1.4 Missing Governance Records (Trusts Act 2019 ss 45–48)');
      lines.push('| Document Type | Statutory Basis | Why Required | Likely Custodian |');
      lines.push('| :--- | :--- | :--- | :--- |');
      audit.phase1.missingGovernanceRecords.forEach((m) => {
        lines.push(`| ${escapeMd(m.documentType)} | ${escapeMd(m.statutoryBasis)} | ${escapeMd(m.whyRequired)} | ${escapeMd(m.custodianLikely)} |`);
      });
      lines.push('');
    }
  }

  if (audit.phase2) {
    lines.push('## PHASE 2: Master General Ledger & Cash Flow Reconstruction');
    lines.push(`- **Financial Years Covered:** ${audit.phase2.ledgerSummary.financialYearsCovered}`);
    lines.push(`- **Total Inflows:** ${formatNZD(audit.phase2.ledgerSummary.totalInflowsNZD)}`);
    lines.push(`- **Total Outflows:** ${formatNZD(audit.phase2.ledgerSummary.totalOutflowsNZD)}`);
    lines.push(`- **Net Cash Flow:** ${formatNZD(audit.phase2.ledgerSummary.netCashFlowNZD)}`);
    lines.push(`- **Professional / Legal / Accounting / Trustee Fees:** ${formatNZD(audit.phase2.ledgerSummary.totalProfessionalFeesNZD)}`);
    lines.push(`- **Unexplained / Unallocated / Third-Party Transfers:** ${formatNZD(audit.phase2.ledgerSummary.unexplainedTransfersNZD)}`);
    lines.push('');

    lines.push('### 2.1 Chronological Master Ledger');
    lines.push('| Date | FY | Counterparty | Description | Category | Inflow (NZD) | Outflow (NZD) | Status | Source Citation |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | ---: | ---: | :--- | :--- |');
    audit.phase2.ledgerEntries.forEach((entry) => {
      lines.push(`| ${escapeMd(entry.date)} | ${escapeMd(entry.financialYear)} | ${escapeMd(entry.counterparty)} | ${escapeMd(entry.description)} | ${escapeMd(entry.category)} | ${formatNZD(entry.inflowNZD)} | ${formatNZD(entry.outflowNZD)} | ${escapeMd(entry.reconciliationStatus)} | ${escapeMd(entry.sourceCitation)} |`);
    });
    lines.push('');

    lines.push('### 2.2 Year-by-Year Equity & IRD/GST Reconciliation');
    lines.push('| FY | Opening Equity | Net Income | Distributions | Revaluations / Adj | Closing Equity | Variance | IRD / GST Treatment | Source Citation |');
    lines.push('| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- | :--- |');
    audit.phase2.equityReconciliation.forEach((row) => {
      lines.push(`| ${escapeMd(row.financialYear)} | ${formatNZD(row.openingEquityNZD)} | ${formatNZD(row.netIncomeNZD)} | ${formatNZD(row.distributionsNZD)} | ${formatNZD(row.revaluationsAdjustmentsNZD)} | ${formatNZD(row.closingEquityNZD)} | ${formatNZD(row.unreconciledVarianceNZD)} | ${escapeMd(row.irdTaxAndGstTreatment)} | ${escapeMd(row.sourceCitation)} |`);
    });
    lines.push('');
  }

  if (audit.phase3) {
    lines.push('## PHASE 3: Forensic Anomaly & Email Cross-Examination');
    lines.push(audit.phase3.crossExamSummary);
    lines.push('');
    lines.push('| ID | Title | Domain | Status | Trusts Act Benchmark | Dollar Impact (NZD) | Documentary Proof | Objective Conclusion |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | ---: | :--- | :--- |');
    audit.phase3.findings.forEach((f) => {
      lines.push(`| ${escapeMd(f.findingId)} | ${escapeMd(f.title)} | ${escapeMd(f.domain)} | **[${escapeMd(f.status)}]** | ${escapeMd(f.trustsActBenchmark)} | ${formatNZD(f.dollarImpactNZD)} | ${escapeMd(f.documentaryProof)} | ${escapeMd(f.objectiveConclusion)} |`);
    });
    lines.push('');
  }

  if (audit.phase4) {
    lines.push('## PHASE 4: Final Audit Verdict & Security Roadmap');
    lines.push(`**Overall Determination:** ${audit.phase4.executiveVerdict.overallDetermination}`);
    lines.push('');
    lines.push(`### ${audit.phase4.executiveVerdict.verdictHeadline}`);
    lines.push(audit.phase4.executiveVerdict.executiveSummary);
    lines.push('');
    lines.push(`**Verified / Exonerated Administration:** ${audit.phase4.executiveVerdict.exonerationNotes}`);
    lines.push('');
    lines.push(`**Substantiated Fiduciary Concerns:** ${audit.phase4.executiveVerdict.substantiatedConcernsSummary}`);
    lines.push('');
    lines.push(`**Quantified Financial Exposure:** ${formatNZD(audit.phase4.executiveVerdict.quantifiedExposureNZD)}`);
    lines.push('');

    lines.push('### 4.1 Section 51 Trusts Act 2019 Missing Documents Demand Checklist');
    lines.push('| Code | Document Title | Statutory Basis | Period / Scope | Demand Target | Priority | Rationale |');
    lines.push('| :--- | :--- | :--- | :--- | :--- | :--- | :--- |');
    audit.phase4.missingDocumentsChecklist.forEach((m) => {
      lines.push(`| ${escapeMd(m.itemCode)} | ${escapeMd(m.documentTitle)} | ${escapeMd(m.statutoryBasis)} | ${escapeMd(m.periodOrScope)} | ${escapeMd(m.demandTarget)} | ${escapeMd(m.priority)} | ${escapeMd(m.rationale)} |`);
    });
    lines.push('');

    lines.push('### 4.2 Trust Security & Remediation Roadmap');
    lines.push('| Step | Action Title | Legal Mechanism | Target Party | Preconditions & Proof | Expected Outcome |');
    lines.push('| ---: | :--- | :--- | :--- | :--- | :--- |');
    audit.phase4.securityRoadmap.forEach((s) => {
      lines.push(`| ${s.stepNumber} | ${escapeMd(s.actionTitle)} | ${escapeMd(s.legalMechanism)} | ${escapeMd(s.targetParty)} | ${escapeMd(s.preconditionsAndProof)} | ${escapeMd(s.expectedOutcome)} |`);
    });
  }

  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function buildLedgerCsv(entries: LedgerEntry[]): string {
  const headers = [
    'ID',
    'Date',
    'Financial Year',
    'Counterparty',
    'Description',
    'Category',
    'Inflow (NZD)',
    'Outflow (NZD)',
    'Reconciliation Status',
    'Source Citation',
    'Notes',
  ];
  const escapeCsv = (val: string | number) => {
    const s = String(val ?? '');
    if (/[",\n]/.test(s)) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const rows = entries.map((e) =>
    [
      e.id,
      e.date,
      e.financialYear,
      e.counterparty,
      e.description,
      e.category,
      e.inflowNZD.toFixed(2),
      e.outflowNZD.toFixed(2),
      e.reconciliationStatus,
      e.sourceCitation,
      e.notes,
    ]
      .map(escapeCsv)
      .join(',')
  );
  return [headers.join(','), ...rows].join('\n');
}
