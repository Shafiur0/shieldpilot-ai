"use client";

import { useCallback, useEffect, useState } from "react";
import { Play, CheckCircle2, XCircle, ScrollText, Filter, Database } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { AiEvalRun, ShieldPilotState } from "@/lib/domain/types";
import { DbStatus } from "@/lib/store";

interface StatePayload {
  state: ShieldPilotState;
  dbStatus: DbStatus;
}

export default function AuditPage() {
  const [data, setData] = useState<StatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [runningEval, setRunningEval] = useState(false);
  const [latestEval, setLatestEval] = useState<AiEvalRun | null>(null);
  const [actorFilter, setActorFilter] = useState<"ALL" | "AI_AGENT" | "HUMAN" | "SYSTEM">("ALL");

  const loadState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      const json = (await res.json()) as StatePayload;
      setData(json);
      if (json.state.evalRuns.length > 0) {
        setLatestEval(json.state.evalRuns[0]);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  async function runEvalSuite() {
    setRunningEval(true);
    try {
      const res = await fetch("/api/evals", {
        method: "POST",
        cache: "no-store",
      });
      const json = await res.json();
      if (res.ok && json.evalRun) {
        setLatestEval(json.evalRun as AiEvalRun);
        await loadState();
      }
    } finally {
      setRunningEval(false);
    }
  }

  const filteredLogs = (data?.state.auditLogs ?? []).filter((log) =>
    actorFilter === "ALL" ? true : log.actor_type === actorFilter
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
            F10 • Immutable Decision Audit Trail &amp; Executable 10-Case AI Eval Suite
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1220] mt-1">
            Audit Log &amp; Live AI Verification
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every AI agent invocation, out-of-scope refusal, prompt-injection block, deterministic fallback, and human Admin approval is logged immutably below.
          </p>
        </div>

        {data && (
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-white border border-slate-200 text-xs">
            <Database className="h-3.5 w-3.5 text-emerald-700" />
            <span className="font-mono font-semibold text-[#0B1220]">
              Store: {data.dbStatus.mode}
            </span>
          </div>
        )}
      </div>

      {/* F10: Executable 10-Case AI Eval Suite */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-[#0B1220]">
              F10. Executable 10-Case AI Eval Suite (E1–E10)
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Runs live in-product against isolated synthetic snapshots to verify citations, Zod schema validity, cross-framework mapping, cadence rules, knockout caps, refusals, prompt injection defense, and fallback logging.
            </p>
          </div>
          <button
            type="button"
            disabled={runningEval}
            onClick={runEvalSuite}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold shrink-0"
          >
            <Play className="h-4 w-4" />
            <span>{runningEval ? "Executing E1–E10..." : "Run 10-Case AI Eval Suite"}</span>
          </button>
        </div>

        {latestEval ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3.5">
                <div className="text-xs text-emerald-800 font-semibold">Pass Rate</div>
                <div className="font-mono text-2xl font-extrabold text-emerald-900 tabular-nums mt-0.5">
                  {latestEval.passed_cases} / {latestEval.total_cases} PASSED
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-600 font-semibold">Citation Accuracy</div>
                <div className="font-mono text-2xl font-extrabold text-[#0B1220] tabular-nums mt-0.5">
                  {latestEval.citation_accuracy_pct}%
                </div>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5">
                <div className="text-xs text-slate-600 font-semibold">Last Executed</div>
                <div className="font-mono text-xs font-bold text-[#0B1220] mt-2">
                  {new Date(latestEval.run_at).toLocaleString()}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                    <th className="py-2.5 px-3">Case</th>
                    <th className="py-2.5 px-3">Scenario</th>
                    <th className="py-2.5 px-3">Result</th>
                    <th className="py-2.5 px-3">Zod</th>
                    <th className="py-2.5 px-3">Citations</th>
                    <th className="py-2.5 px-3">Latency</th>
                    <th className="py-2.5 px-3">Observed Evidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {latestEval.results_json.map((r) => (
                    <tr key={r.caseId} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-3 font-mono font-bold text-[#0B1220]">{r.caseId}</td>
                      <td className="py-2.5 px-3 font-medium text-[#0B1220]">{r.name}</td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {r.passed ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                            <CheckCircle2 className="h-4 w-4" /> PASS
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-red-700 font-bold">
                            <XCircle className="h-4 w-4" /> FAIL
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 font-mono">{r.schemaValid ? "Valid" : "Invalid"}</td>
                      <td className="py-2.5 px-3 font-mono">{r.citationAccurate ? "100%" : "0%"}</td>
                      <td className="py-2.5 px-3 font-mono tabular-nums">{r.latencyMs}ms</td>
                      <td className="py-2.5 px-3 text-xs text-slate-600">{r.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-6 text-center text-sm text-slate-600">
            Click <strong>Run 10-Case AI Eval Suite</strong> above to execute E1–E10 live and log results to the audit trail.
          </div>
        )}
      </section>

      {/* Immutable Audit Trail */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-[#0B1220]" />
            <h2 className="font-bold text-base text-[#0B1220]">
              Immutable Decision &amp; AI Audit Trail ({filteredLogs.length} events)
            </h2>
          </div>

          <div className="flex items-center gap-1.5 text-xs">
            <Filter className="h-3.5 w-3.5 text-slate-400" />
            {(["ALL", "AI_AGENT", "HUMAN", "SYSTEM"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setActorFilter(f)}
                className={`px-2.5 py-1 rounded font-mono font-semibold ${
                  actorFilter === f
                    ? "bg-[#0B1220] text-white"
                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading audit trail...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600 uppercase">
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Actor</th>
                  <th className="py-2.5 px-4">Action</th>
                  <th className="py-2.5 px-4">Target</th>
                  <th className="py-2.5 px-4">Citations</th>
                  <th className="py-2.5 px-4">Schema / Fallback</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredLogs.slice(0, 50).map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-4 font-mono whitespace-nowrap text-slate-600">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono font-bold text-[#0B1220]">{log.actor_type}</span>
                      <div className="text-slate-500">{log.actor_role}</div>
                    </td>
                    <td className="py-3 px-4 font-mono font-semibold text-[#0B1220]">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-700">{log.target_ref}</td>
                    <td className="py-3 px-4 font-mono text-emerald-800">
                      {log.citations.length > 0 ? log.citations.join(", ") : "0 citations"}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="font-mono">
                        Zod:{log.schema_valid ? "OK" : "FAIL"} | Fallback:{String(log.fallback_used)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Recorded 12-Route Verification Ledger */}
      {data && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200">
            <h2 className="font-bold text-base text-[#0B1220]">
              Recorded 12-Route Public Verification Ledger
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600 uppercase">
                  <th className="py-2.5 px-4">Route</th>
                  <th className="py-2.5 px-4">Page</th>
                  <th className="py-2.5 px-4">HTTP</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Verification Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {data.state.verificationLedger.map((v) => (
                  <tr key={v.id}>
                    <td className="py-2.5 px-4 font-mono font-bold text-[#0B1220]">{v.path}</td>
                    <td className="py-2.5 px-4 font-medium text-slate-800">{v.label}</td>
                    <td className="py-2.5 px-4 font-mono">{v.httpStatus ?? 200}</td>
                    <td className="py-2.5 px-4">
                      <StatusBadge status={v.status} />
                    </td>
                    <td className="py-2.5 px-4 text-slate-600">{v.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
