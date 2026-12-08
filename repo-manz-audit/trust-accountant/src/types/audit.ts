export type DocumentCategory =
  | 'Trust Deed & Variations'
  | 'Trustee Resolutions'
  | 'Bank Statements'
  | 'Financial Statements'
  | 'IRD & GST Tax Returns'
  | 'Invoices & Engagement Letters'
  | 'Email Threads & Correspondence'
  | 'Property & Valuation Records';

export interface EvidenceDocument {
  id: string;
  name: string;
  category: DocumentCategory;
  mimeType: string;
  sizeBytes: number;
  uploadedAt: string;
  textContent?: string;
  base64Data?: string;
  notes?: string;
}

export interface GovernanceEntity {
  role: string;
  legalName: string;
  datesActive: string;
  capacityNotes: string;
  sourceCitation: string;
}

export interface AdministeringOrganization {
  organizationName: string;
  category: string;
  exactRole: string;
  datesOfInvolvement: string;
  feeBasis: string;
  sourceCitation: string;
}

export interface DeedClauseSummary {
  clauseTopic: string;
  clauseReference: string;
  summary: string;
  fiduciaryImplication: string;
  sourceCitation: string;
}

export interface MissingGovernanceRecord {
  documentType: string;
  statutoryBasis: string;
  whyRequired: string;
  custodianLikely: string;
}

export interface Phase1Result {
  trustName: string;
  location: string;
  auditScopeSummary: string;
  entities: GovernanceEntity[];
  administeringOrganizations: AdministeringOrganization[];
  deedClauses: DeedClauseSummary[];
  missingGovernanceRecords: MissingGovernanceRecord[];
}

export type LedgerCategory =
  | '1. Direct Property & Operational Costs'
  | '2. Beneficiary Distributions & Loans'
  | '3. Professional, Legal, Accounting & Trustee Fees'
  | '4. Unexplained, Unallocated, or Third-Party Transfers'
  | 'Inflow / Revenue / Asset Valuation';

export interface LedgerEntry {
  id: string;
  date: string;
  financialYear: string;
  counterparty: string;
  description: string;
  category: LedgerCategory;
  inflowNZD: number;
  outflowNZD: number;
  reconciliationStatus: 'Reconciled' | 'Partial Match' | 'Unreconciled' | 'Email-Only Claim';
  sourceCitation: string;
  notes: string;
}

export interface EquityReconciliationRow {
  financialYear: string;
  openingEquityNZD: number | null;
  netIncomeNZD: number | null;
  distributionsNZD: number | null;
  revaluationsAdjustmentsNZD: number | null;
  closingEquityNZD: number | null;
  unreconciledVarianceNZD: number | null;
  irdTaxAndGstTreatment: string;
  reconciliationAssessment: string;
  sourceCitation: string;
}

export interface MissingFinancialRecord {
  documentType: string;
  financialPeriod: string;
  statutoryBasis: string;
  impactOnAudit: string;
}

export interface Phase2Result {
  ledgerSummary: {
    totalInflowsNZD: number;
    totalOutflowsNZD: number;
    netCashFlowNZD: number;
    unexplainedTransfersNZD: number;
    totalProfessionalFeesNZD: number;
    financialYearsCovered: string;
  };
  ledgerEntries: LedgerEntry[];
  equityReconciliation: EquityReconciliationRow[];
  missingFinancialRecords: MissingFinancialRecord[];
}

export type FindingStatus =
  | 'VERIFIED COMPLIANT'
  | 'EXPLAINED / MINOR DISCREPANCY'
  | 'RED FLAG / REQUIRES EXPLANATION'
  | 'POTENTIAL BREACH OF TRUST';

export type FindingDomain =
  | 'Fee Escalation / Double Billing'
  | 'Undisclosed Conflict of Interest'
  | 'Information Withholding / Obstruction'
  | 'Unauthorized Transaction'
  | 'Tax / Accounting Discrepancy'
  | 'Lawful Administration Verification';

export interface ForensicFinding {
  findingId: string;
  title: string;
  domain: FindingDomain;
  status: FindingStatus;
  trustsActBenchmark: string;
  dollarImpactNZD: number | null;
  involvedParties: string;
  documentaryProof: string;
  emailVsLedgerAnalysis: string;
  objectiveConclusion: string;
}

export interface Phase3Result {
  crossExamSummary: string;
  statusCounts: {
    verifiedCompliant: number;
    explainedMinorDiscrepancy: number;
    redFlagRequiresExplanation: number;
    potentialBreachOfTrust: number;
  };
  findings: ForensicFinding[];
}

export interface MissingDocumentDemandItem {
  itemCode: string;
  documentTitle: string;
  statutoryBasis: string;
  periodOrScope: string;
  demandTarget: string;
  priority: 'Critical' | 'High' | 'Standard';
  rationale: string;
}

export interface SecurityRoadmapStep {
  stepNumber: number;
  actionTitle: string;
  legalMechanism: string;
  targetParty: string;
  preconditionsAndProof: string;
  expectedOutcome: string;
}

export interface Phase4Result {
  executiveVerdict: {
    overallDetermination:
      | 'Proper Administration Verified'
      | 'Minor Administrative / Disclosure Deficiencies'
      | 'Material Fiduciary Red Flags Requiring Explanation'
      | 'Actionable Misconduct / Potential Breach of Trust'
      | 'Insufficient Documentary Record — Formal Disclosure Required';
    verdictHeadline: string;
    executiveSummary: string;
    exonerationNotes: string;
    substantiatedConcernsSummary: string;
    quantifiedExposureNZD: number;
  };
  missingDocumentsChecklist: MissingDocumentDemandItem[];
  securityRoadmap: SecurityRoadmapStep[];
}

export interface AuditState {
  phase1: Phase1Result | null;
  phase2: Phase2Result | null;
  phase3: Phase3Result | null;
  phase4: Phase4Result | null;
  lastUpdatedAt: string | null;
}

export interface ForensicCitation {
  documentName: string;
  dateOrTimestamp: string;
  exactFigureNZD: string;
  excerptOrLocation: string;
}

export interface ForensicQueryResponse {
  answer: string;
  citations: ForensicCitation[];
  evidentiaryGaps: string[];
}
