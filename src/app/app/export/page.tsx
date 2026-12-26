"use client";

import { useState } from "react";
import { Download, FileCode2, FileText, ShieldCheck, AlertTriangle } from "lucide-react";
import { AppSubNav } from "@/components/AppSubNav";
import { StatusBadge } from "@/components/StatusBadge";
import { ReadinessReportOutput } from "@/lib/domain/types";

interface ExportBundle {
  packStatus: "AUDITOR-READY" | "PRE-AUDIT GAP PACK";
  summary: ReadinessReportOutput;
  markdown: string;
  json: Record<string, unknown>;
}

export default function ExportPackPage() {
  const [loading, setLoading] = useState(false);
  const [bundle, setBundle] = useState<ExportBundle | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function generatePack() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to generate pack");
      } else {
        setBundle(json as ExportBundle);
      }
    } catch {
      setError("Network error generating Audit Readiness Pack");
    } finally {
      setLoading(false);
    }
  }

  function downloadFile(filename: string, content: string, mime: string) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AppSubNav />

      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
              F8 • Agent 3: Auditor Readiness Pack Export
            </div>
            <h1 className="text-2xl font-extrabold text-[#0B1220] mt-1">
              Auditor Readiness Pack Generator
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Gate rule: <span className="font-mono text-xs">AUDITOR-READY</span> iff Readiness &gt;= 85%, 0 expired evidence, 0 knockout failures, and 0 pending critical approvals; otherwise exports a transparent <span className="font-mono text-xs">PRE-AUDIT GAP PACK</span> with blockers.
            </p>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={generatePack}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#0B1220] hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold shrink-0"
          >
            <Download className="h-4 w-4 text-emerald-400" />
            <span>{loading ? "Compiling Pack..." : "Generate Audit Readiness Pack"}</span>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3.5 text-sm">
            {error}
          </div>
        )}

        {bundle && (
          <div className="space-y-5 pt-4 border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={bundle.packStatus} />
                <span className="text-sm font-mono font-bold text-[#0B1220] tabular-nums">
                  Readiness: {bundle.summary.readinessPct}%
                </span>
                <span className="text-slate-400">|</span>
                <span className="text-sm text-slate-700">
                  Insurance Tier: <strong>{bundle.summary.insuranceTier}</strong>
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    downloadFile(
                      `shieldpilot-${bundle.packStatus.toLowerCase().replace(/\s+/g, "-")}.md`,
                      bundle.markdown,
                      "text/markdown;charset=utf-8"
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
                >
                  <FileText className="h-3.5 w-3.5" />
                  <span>Download Markdown (.md)</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadFile(
                      `shieldpilot-${bundle.packStatus.toLowerCase().replace(/\s+/g, "-")}.json`,
                      JSON.stringify(bundle.json, null, 2),
                      "application/json;charset=utf-8"
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-white hover:bg-slate-100 border border-slate-300 text-[#0B1220] text-xs font-semibold"
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  <span>Download JSON (.json)</span>
                </button>
              </div>
            </div>

            {bundle.summary.blockers.length > 0 ? (
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase">
                  <AlertTriangle className="h-4 w-4 text-amber-700" />
                  <span>Active Blockers Preventing AUDITOR-READY Certification</span>
                </div>
                <ul className="list-disc pl-5 text-xs text-amber-900 space-y-1">
                  {bundle.summary.blockers.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-center gap-2 text-sm text-emerald-900">
                <ShieldCheck className="h-5 w-5 text-emerald-700" />
                <span>All automated readiness gates passed. Ready for external CPA / ISO auditor handoff.</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="text-xs font-mono font-bold text-slate-600 uppercase">
                  Markdown Bundle Preview
                </div>
                <pre className="bg-slate-900 text-slate-100 rounded-lg p-4 text-xs font-mono overflow-x-auto max-h-[420px] whitespace-pre-wrap">
                  {bundle.markdown}
                </pre>
              </div>
              <div className="space-y-1.5">
                <div className="text-xs font-mono font-bold text-slate-600 uppercase">
                  JSON Structured Bundle Preview
                </div>
                <pre className="bg-slate-900 text-emerald-300 rounded-lg p-4 text-xs font-mono overflow-x-auto max-h-[420px]">
                  {JSON.stringify(bundle.json, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
