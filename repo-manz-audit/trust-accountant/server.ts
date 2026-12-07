import 'dotenv/config';
import http from 'http';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type, type Part, type Schema } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface IncomingDocument {
  id: string;
  name: string;
  category: string;
  mimeType: string;
  uploadedAt: string;
  textContent?: string;
  base64Data?: string;
  notes?: string;
}

const FORENSIC_SYSTEM_INSTRUCTION = `You are a Forensic Trust Accountant and New Zealand Fiduciary Compliance Auditor examining the Frank and Lorna Liefting Family Trust (located in Aka Aka, Pukekohe, New Zealand) on behalf of Christine Liefting, her family, and the Trust beneficiaries.

STRICT AUDIT STANDARD:
1. SUBSTANTIATE OR EXONERATE: Maintain complete impartiality. Determine strictly from documentary evidence whether administering organizations, corporate trustees, accountants, or law firms engaged in misappropriation, unauthorized fee extraction, self-dealing, negligence, or breach of fiduciary duty—OR confirm where their administration has been lawful, transparent, and properly accounted for.
2. ZERO SPECULATION: Never accuse or clear any party without direct documentary proof. Every single claim, finding, ledger entry, or clearance MUST cite the exact source document name, date, page number or email timestamp, and exact dollar figure in NZD (e.g., "NZD $4,250.00").
3. MISSING EVIDENCE (Trusts Act 2019 ss 45-48): Trustees are legally required to retain core trust documents (deeds, variations, asset/liability records, trustee decisions, contracts, financial statements). Explicitly flag every evidentiary gap where records should exist in the dataset but are absent. Never invent or fill in missing figures.
4. LEGAL & REGULATORY BENCHMARK (NEW ZEALAND):
   - Trusts Act 2019 (NZ): Mandatory Duties (ss 23-27), Default Duties (ss 29-38), Core Record Retention (ss 45-48), Disclosure Obligations (ss 49-55).
   - Inland Revenue (IRD) & NZ Accounting Standards: Verify trustee income vs. beneficiary income allocation, GST returns (if applicable to Aka Aka rural/land operations), and opening-to-closing equity reconciliation year-over-year.`;

function buildEvidenceParts(documents: IncomingDocument[]): Part[] {
  const parts: Part[] = [];
  parts.push({
    text: `INGESTED EVIDENCE BUNDLE (${documents.length} document${documents.length === 1 ? '' : 's'}):\n` +
      documents.map((d, idx) => `[DOC-${idx + 1}] Name: "${d.name}" | Category: ${d.category} | MIME: ${d.mimeType}${d.notes ? ` | Context Note: ${d.notes}` : ''}`).join('\n')
  });

  for (let i = 0; i < documents.length; i++) {
    const doc = documents[i];
    const header = `\n--- BEGIN DOCUMENT [DOC-${i + 1}]: "${doc.name}" (${doc.category}) ---\n`;
    if (doc.textContent && doc.textContent.trim().length > 0) {
      parts.push({
        text: `${header}${doc.textContent}\n--- END DOCUMENT [DOC-${i + 1}] ---`
      });
    } else if (doc.base64Data && doc.base64Data.trim().length > 0) {
      parts.push({ text: header });
      parts.push({
        inlineData: {
          mimeType: doc.mimeType || 'application/pdf',
          data: doc.base64Data,
        },
      });
      parts.push({ text: `\n--- END DOCUMENT [DOC-${i + 1}] ---` });
    } else {
      parts.push({
        text: `${header}[No readable text or binary payload provided for this file]\n--- END DOCUMENT [DOC-${i + 1}] ---`
      });
    }
  }
  return parts;
}

const PHASE_1_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    trustName: { type: Type.STRING },
    location: { type: Type.STRING },
    auditScopeSummary: { type: Type.STRING },
    entities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          role: { type: Type.STRING },
          legalName: { type: Type.STRING },
          datesActive: { type: Type.STRING },
          capacityNotes: { type: Type.STRING },
          sourceCitation: { type: Type.STRING },
        },
        required: ['role', 'legalName', 'datesActive', 'capacityNotes', 'sourceCitation'],
      },
    },
    administeringOrganizations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          organizationName: { type: Type.STRING },
          category: { type: Type.STRING },
          exactRole: { type: Type.STRING },
          datesOfInvolvement: { type: Type.STRING },
          feeBasis: { type: Type.STRING },
          sourceCitation: { type: Type.STRING },
        },
        required: ['organizationName', 'category', 'exactRole', 'datesOfInvolvement', 'feeBasis', 'sourceCitation'],
      },
    },
    deedClauses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          clauseTopic: { type: Type.STRING },
          clauseReference: { type: Type.STRING },
          summary: { type: Type.STRING },
          fiduciaryImplication: { type: Type.STRING },
          sourceCitation: { type: Type.STRING },
        },
        required: ['clauseTopic', 'clauseReference', 'summary', 'fiduciaryImplication', 'sourceCitation'],
      },
    },
    missingGovernanceRecords: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          documentType: { type: Type.STRING },
          statutoryBasis: { type: Type.STRING },
          whyRequired: { type: Type.STRING },
          custodianLikely: { type: Type.STRING },
        },
        required: ['documentType', 'statutoryBasis', 'whyRequired', 'custodianLikely'],
      },
    },
  },
  required: ['trustName', 'location', 'auditScopeSummary', 'entities', 'administeringOrganizations', 'deedClauses', 'missingGovernanceRecords'],
};

const PHASE_2_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    ledgerSummary: {
      type: Type.OBJECT,
      properties: {
        totalInflowsNZD: { type: Type.NUMBER },
        totalOutflowsNZD: { type: Type.NUMBER },
        netCashFlowNZD: { type: Type.NUMBER },
        unexplainedTransfersNZD: { type: Type.NUMBER },
        totalProfessionalFeesNZD: { type: Type.NUMBER },
        financialYearsCovered: { type: Type.STRING },
      },
      required: ['totalInflowsNZD', 'totalOutflowsNZD', 'netCashFlowNZD', 'unexplainedTransfersNZD', 'totalProfessionalFeesNZD', 'financialYearsCovered'],
    },
    ledgerEntries: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          date: { type: Type.STRING },
          financialYear: { type: Type.STRING },
          counterparty: { type: Type.STRING },
          description: { type: Type.STRING },
          category: { type: Type.STRING },
          inflowNZD: { type: Type.NUMBER },
          outflowNZD: { type: Type.NUMBER },
          reconciliationStatus: { type: Type.STRING },
          sourceCitation: { type: Type.STRING },
          notes: { type: Type.STRING },
        },
        required: ['id', 'date', 'financialYear', 'counterparty', 'description', 'category', 'inflowNZD', 'outflowNZD', 'reconciliationStatus', 'sourceCitation', 'notes'],
      },
    },
    equityReconciliation: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          financialYear: { type: Type.STRING },
          openingEquityNZD: { type: Type.NUMBER, nullable: true },
          netIncomeNZD: { type: Type.NUMBER, nullable: true },
          distributionsNZD: { type: Type.NUMBER, nullable: true },
          revaluationsAdjustmentsNZD: { type: Type.NUMBER, nullable: true },
          closingEquityNZD: { type: Type.NUMBER, nullable: true },
          unreconciledVarianceNZD: { type: Type.NUMBER, nullable: true },
          irdTaxAndGstTreatment: { type: Type.STRING },
          reconciliationAssessment: { type: Type.STRING },
          sourceCitation: { type: Type.STRING },
        },
        required: ['financialYear', 'irdTaxAndGstTreatment', 'reconciliationAssessment', 'sourceCitation'],
      },
    },
    missingFinancialRecords: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          documentType: { type: Type.STRING },
          financialPeriod: { type: Type.STRING },
          statutoryBasis: { type: Type.STRING },
          impactOnAudit: { type: Type.STRING },
        },
        required: ['documentType', 'financialPeriod', 'statutoryBasis', 'impactOnAudit'],
      },
    },
  },
  required: ['ledgerSummary', 'ledgerEntries', 'equityReconciliation', 'missingFinancialRecords'],
};

const PHASE_3_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    crossExamSummary: { type: Type.STRING },
    statusCounts: {
      type: Type.OBJECT,
      properties: {
        verifiedCompliant: { type: Type.INTEGER },
        explainedMinorDiscrepancy: { type: Type.INTEGER },
        redFlagRequiresExplanation: { type: Type.INTEGER },
        potentialBreachOfTrust: { type: Type.INTEGER },
      },
      required: ['verifiedCompliant', 'explainedMinorDiscrepancy', 'redFlagRequiresExplanation', 'potentialBreachOfTrust'],
    },
    findings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          findingId: { type: Type.STRING },
          title: { type: Type.STRING },
          domain: { type: Type.STRING },
          status: { type: Type.STRING },
          trustsActBenchmark: { type: Type.STRING },
          dollarImpactNZD: { type: Type.NUMBER, nullable: true },
          involvedParties: { type: Type.STRING },
          documentaryProof: { type: Type.STRING },
          emailVsLedgerAnalysis: { type: Type.STRING },
          objectiveConclusion: { type: Type.STRING },
        },
        required: [
          'findingId',
          'title',
          'domain',
          'status',
          'trustsActBenchmark',
          'involvedParties',
          'documentaryProof',
          'emailVsLedgerAnalysis',
          'objectiveConclusion',
        ],
      },
    },
  },
  required: ['crossExamSummary', 'statusCounts', 'findings'],
};

const PHASE_4_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    executiveVerdict: {
      type: Type.OBJECT,
      properties: {
        overallDetermination: { type: Type.STRING },
        verdictHeadline: { type: Type.STRING },
        executiveSummary: { type: Type.STRING },
        exonerationNotes: { type: Type.STRING },
        substantiatedConcernsSummary: { type: Type.STRING },
        quantifiedExposureNZD: { type: Type.NUMBER },
      },
      required: [
        'overallDetermination',
        'verdictHeadline',
        'executiveSummary',
        'exonerationNotes',
        'substantiatedConcernsSummary',
        'quantifiedExposureNZD',
      ],
    },
    missingDocumentsChecklist: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          itemCode: { type: Type.STRING },
          documentTitle: { type: Type.STRING },
          statutoryBasis: { type: Type.STRING },
          periodOrScope: { type: Type.STRING },
          demandTarget: { type: Type.STRING },
          priority: { type: Type.STRING },
          rationale: { type: Type.STRING },
        },
        required: ['itemCode', 'documentTitle', 'statutoryBasis', 'periodOrScope', 'demandTarget', 'priority', 'rationale'],
      },
    },
    securityRoadmap: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.INTEGER },
          actionTitle: { type: Type.STRING },
          legalMechanism: { type: Type.STRING },
          targetParty: { type: Type.STRING },
          preconditionsAndProof: { type: Type.STRING },
          expectedOutcome: { type: Type.STRING },
        },
        required: ['stepNumber', 'actionTitle', 'legalMechanism', 'targetParty', 'preconditionsAndProof', 'expectedOutcome'],
      },
    },
  },
  required: ['executiveVerdict', 'missingDocumentsChecklist', 'securityRoadmap'],
};

const QUERY_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    answer: { type: Type.STRING },
    citations: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          documentName: { type: Type.STRING },
          dateOrTimestamp: { type: Type.STRING },
          exactFigureNZD: { type: Type.STRING },
          excerptOrLocation: { type: Type.STRING },
        },
        required: ['documentName', 'dateOrTimestamp', 'exactFigureNZD', 'excerptOrLocation'],
      },
    },
    evidentiaryGaps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
  },
  required: ['answer', 'citations', 'evidentiaryGaps'],
};

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '60mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/audit/phase', async (req: Request, res: Response) => {
    try {
      const { phase, documents, priorResults } = req.body as {
        phase: 1 | 2 | 3 | 4;
        documents: IncomingDocument[];
        priorResults?: { phase1?: unknown; phase2?: unknown; phase3?: unknown };
      };

      if (!documents || !Array.isArray(documents) || documents.length === 0) {
        res.status(400).json({ error: 'At least one evidence document must be ingested before running an audit phase.' });
        return;
      }

      if (![1, 2, 3, 4].includes(phase)) {
        res.status(400).json({ error: 'Invalid audit phase requested. Must be 1, 2, 3, or 4.' });
        return;
      }

      const ai = getGeminiClient();
      const parts = buildEvidenceParts(documents);

      let phaseInstruction = '';
      let responseSchema: Schema = PHASE_1_SCHEMA;

      if (phase === 1) {
        responseSchema = PHASE_1_SCHEMA;
        phaseInstruction = `EXECUTE PHASE 1: Trust Architecture & Governance Map.
Tasks:
1. Identify Settlor(s), Original Trustees, Current/Past Corporate or Independent Trustees, Appointors (power to appoint/remove trustees), and all Primary/Discretionary/Final Beneficiaries found in the documents.
2. List all external administering organizations (law firms, accounting practices, property managers, banks, corporate trustee companies) and map their exact roles, dates of involvement, and fee/engagement basis.
3. Summarize key clauses from the Trust Deed & Deeds of Variation (vesting date, trustee remuneration clauses, indemnification/limitation of liability clauses, distribution powers, majority vs. unanimous decision-making rules, appointor powers).
4. Under Sections 45-48 of the NZ Trusts Act 2019, explicitly list any core governance records (e.g., original signed Trust Deed, missing Deeds of Variation, missing trustee appointment/retirement deeds, missing trustee engagement letters) that are absent from the ingested documents.
Cite exact document names, dates, and clause/page numbers for every entry. Do NOT fabricate any entity or clause not supported by the documents.`;
      } else if (phase === 2) {
        responseSchema = PHASE_2_SCHEMA;
        phaseInstruction = `EXECUTE PHASE 2: Master General Ledger & Cash Flow Reconstruction.
Prior Phase 1 Findings for Context:
${JSON.stringify(priorResults?.phase1 ?? null)}

Tasks:
1. Build a chronological Master General Ledger of all inflows, outflows, asset revaluations, loans, and distributions across all available financial years in the documents.
2. Categorize EVERY ledger entry into one of these exact categories:
   - "1. Direct Property & Operational Costs" (rates, insurance, maintenance, rural Aka Aka/Pukekohe expenses)
   - "2. Beneficiary Distributions & Loans"
   - "3. Professional, Legal, Accounting & Trustee Fees"
   - "4. Unexplained, Unallocated, or Third-Party Transfers"
   - "Inflow / Revenue / Asset Valuation"
3. Reconcile bank statements against formal financial statements, tax returns, and email representations. Set reconciliationStatus strictly to one of: "Reconciled", "Partial Match", "Unreconciled", "Email-Only Claim".
4. Build the Year-by-Year Equity & IRD/GST Reconciliation table verifying opening vs closing equity, trustee income vs beneficiary income tax treatment, and GST obligations (if applicable to Aka Aka rural/land operations). Use null for numeric fields not stated in the records—never guess missing balances.
5. Flag all missing bank statements, financial statements, GST returns, IR6 tax returns, or invoices under ss 45-48 Trusts Act 2019.`;
      } else if (phase === 3) {
        responseSchema = PHASE_3_SCHEMA;
        phaseInstruction = `EXECUTE PHASE 3: Forensic Anomaly & Email Cross-Examination.
Prior Phase 1 & Phase 2 Findings for Context:
${JSON.stringify({ phase1: priorResults?.phase1 ?? null, phase2: priorResults?.phase2 ?? null })}

Tasks:
1. Cross-check all email correspondence against actual financial transactions, invoices, bank statements, and Trust Deed rules.
2. Examine specifically for:
   - "Fee Escalation / Double Billing": Administration, trustee, accounting, or legal fees charged without clear authorization in the Trust Deed or engagement letters.
   - "Undisclosed Conflict of Interest": Payments to entities related to administrators/trustees.
   - "Information Withholding / Obstruction": Delays, evasions, or refusals when Christine Liefting or beneficiaries requested core trust records (evaluating against ss 49-55 Trusts Act 2019).
   - "Unauthorized Transaction": Asset encumbrances, loans, or distributions executed without unanimous trustee resolution (unless majority decision is expressly permitted by the Deed).
   - "Tax / Accounting Discrepancy": Unreconciled equity movements, IR6/GST irregularities.
   - "Lawful Administration Verification": Instances where emails and records confirm compliant, transparent, properly authorized trustee/administrator conduct (strict objectivity—exonerate where supported by proof!).
3. Assign each finding strictly one status:
   - "VERIFIED COMPLIANT"
   - "EXPLAINED / MINOR DISCREPANCY"
   - "RED FLAG / REQUIRES EXPLANATION"
   - "POTENTIAL BREACH OF TRUST"
4. Cite exact Trusts Act 2019 sections (ss 23-27 Mandatory Duties, ss 29-38 Default Duties, ss 45-48 Retention, ss 49-55 Disclosure) and/or IRD standards, exact document names, dates, email timestamps, and NZD dollar amounts.`;
      } else {
        responseSchema = PHASE_4_SCHEMA;
        phaseInstruction = `EXECUTE PHASE 4: Final Audit Verdict & Security Roadmap.
Prior Phases 1, 2 & 3 Findings for Context:
${JSON.stringify(priorResults ?? null)}

Tasks:
1. Deliver an objective Executive Summary stating clearly whether the documentary evidence points toward proper administration, minor deficiencies, material red flags, actionable misconduct, or insufficient documentary record pending Section 51 disclosure. Explicitly separate substantiated concerns from verified/exonerated areas.
2. Provide a concrete Missing Documents Checklist that Christine Liefting can formally demand from the trustees/administrators under Section 51 (and ss 45-48) of the NZ Trusts Act 2019, specifying period, custodian/target party, and priority ("Critical", "High", or "Standard").
3. Outline an ordered, legally precise Security & Remediation Roadmap tailored to New Zealand trust law (e.g., exercising Appointor powers if applicable, formal Section 51 disclosure demand, formal notice of breach/request for accounting, independent Chartered Accountant sign-off, or High Court review applications under the Trusts Act 2019).`;
      }

      parts.push({ text: phaseInstruction });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: FORENSIC_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.HIGH,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Audit engine returned an empty response.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({ phase, result: parsed, generatedAt: new Date().toISOString() });
    } catch (err) {
      console.error('Audit phase error:', err);
      const message = err instanceof Error ? err.message : 'Unexpected server error during audit execution.';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/audit/query', async (req: Request, res: Response) => {
    try {
      const { question, documents, auditState } = req.body as {
        question: string;
        documents: IncomingDocument[];
        auditState?: unknown;
      };

      if (!question || !question.trim()) {
        res.status(400).json({ error: 'Please enter a forensic audit question.' });
        return;
      }
      if (!documents || !Array.isArray(documents) || documents.length === 0) {
        res.status(400).json({ error: 'No documents ingested. Upload trust records before querying.' });
        return;
      }

      const ai = getGeminiClient();
      const parts = buildEvidenceParts(documents);
      parts.push({
        text: `COMPLETED AUDIT CONTEXT:\n${JSON.stringify(auditState ?? null)}\n\nUSER FORENSIC QUESTION:\n${question.trim()}\n\nAnswer strictly from the documentary evidence. Cite exact document names, dates/timestamps, page/clause references, and NZD figures. Explicitly list any evidentiary gaps preventing a definitive answer.`
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction: FORENSIC_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: QUERY_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.MEDIUM,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'Forensic query returned an empty response.' });
        return;
      }
      res.json(JSON.parse(rawText));
    } catch (err) {
      console.error('Forensic query error:', err);
      const message = err instanceof Error ? err.message : 'Unexpected server error during forensic query.';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Liefting Trust Forensic Auditor listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
