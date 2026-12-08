import React, { useState } from 'react';
import { Search, AlertCircle } from 'lucide-react';
import type { AuditState, EvidenceDocument, ForensicQueryResponse } from '../types/audit';

interface ForensicQueryPanelProps {
  documents: EvidenceDocument[];
  auditState: AuditState;
}

const SUGGESTED_QUESTIONS = [
  'List all trustee, legal, and accounting fees charged across the ingested records and verify whether each is authorized by the Trust Deed.',
  'Identify every email where Christine Liefting or a beneficiary requested trust records and summarize the trustee response time and completeness under ss 49–55.',
  'Reconcile all Aka Aka / Pukekohe property expenses and income across bank statements vs financial statements.',
  'Identify any transfers or loans to related parties or corporate trustee entities and cite the supporting trustee resolutions.',
];

export const ForensicQueryPanel: React.FC<ForensicQueryPanelProps> = ({
  documents,
  auditState,
}) => {
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ForensicQueryResponse | null>(null);

  const runQuery = async (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/audit/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: trimmed,
          documents,
          auditState,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Forensic query failed.');
      }
      setResult(data as ForensicQueryResponse);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete forensic query.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-5">
        <p className="text-xs font-medium text-slate-500">
          Direct Evidentiary Interrogation · Zero Speculation Standard
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
          Forensic Document Cross-Examination Query
        </h1>
        <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
          Ask targeted legal or accounting questions across all {documents.length} ingested document{documents.length === 1 ? '' : 's'}. Responses cite exact document names, timestamps, and NZD figures, and explicitly flag missing records.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runQuery(question);
        }}
        className="bg-white border border-slate-200 rounded-md p-5 space-y-4"
      >
        <label className="block text-xs font-semibold text-slate-800">
          Forensic Audit Inquiry
        </label>
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="e.g., Were the 2023 accounting fees approved by unanimous trustee resolution?"
            className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <button
            type="submit"
            disabled={isLoading || documents.length === 0 || !question.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            {isLoading ? 'Cross-Examining...' : 'Run Query'}
          </button>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Standard Forensic Prompts:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {SUGGESTED_QUESTIONS.map((sq, idx) => (
              <button
                key={idx}
                type="button"
                disabled={documents.length === 0 || isLoading}
                onClick={() => {
                  setQuestion(sq);
                  void runQuery(sq);
                }}
                className="text-left p-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded hover:bg-slate-100 disabled:opacity-40 transition-colors"
              >
                {sq}
              </button>
            ))}
          </div>
        </div>
      </form>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-md flex items-center gap-2.5 text-sm text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
          <span>{error}</span>
        </div>
      )}

      {isLoading && (
        <div className="bg-white border border-slate-200 rounded-md p-6 space-y-3 animate-pulse">
          <div className="h-4 bg-slate-200 rounded w-1/3" />
          <div className="h-3 bg-slate-100 rounded w-full" />
          <div className="h-3 bg-slate-100 rounded w-5/6" />
          <div className="h-3 bg-slate-100 rounded w-2/3" />
        </div>
      )}

      {result && !isLoading && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-md p-6 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900">
              Documentary Finding
            </h2>
            <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
              {result.answer}
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-md overflow-hidden">
            <div className="p-4 border-b border-slate-200">
              <h3 className="text-sm font-semibold text-slate-900">
                Supporting Documentary Citations ({result.citations.length})
              </h3>
            </div>
            {result.citations.length === 0 ? (
              <div className="p-6 text-xs text-slate-500">
                No direct citations located in the current document set.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
                      <th className="py-2.5 px-4">Source Document</th>
                      <th className="py-2.5 px-4">Date / Timestamp</th>
                      <th className="py-2.5 px-4 text-right">Amount (NZD)</th>
                      <th className="py-2.5 px-4">Clause / Excerpt / Location</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {result.citations.map((c, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="py-2.5 px-4 font-medium text-slate-900">
                          {c.documentName}
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600">
                          {c.dateOrTimestamp}
                        </td>
                        <td className="py-2.5 px-4 font-mono tabular-nums text-slate-900 text-right">
                          {c.exactFigureNZD}
                        </td>
                        <td className="py-2.5 px-4 text-slate-700">
                          {c.excerptOrLocation}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {result.evidentiaryGaps.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-md p-5 space-y-2">
              <h3 className="text-xs font-semibold text-amber-900">
                Evidentiary Gaps Identified (Trusts Act 2019 ss 45–48)
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-xs text-amber-900">
                {result.evidentiaryGaps.map((gap, i) => (
                  <li key={i}>{gap}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
