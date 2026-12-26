"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Database, Download, Globe2, RotateCcw, ShieldCheck, ArrowRight } from "lucide-react";
import { ShieldPilotState } from "@/lib/domain/types";
import { DbStatus } from "@/lib/store";

const SCHEMA_TABLES = [
  { name: "organizations", columns: "id, name, industry, headcount, region, active_frameworks[], handles_ephi, soc2_type, created_at", rls: "Enabled (org scoped)" },
  { name: "framework_controls", columns: "id, control_code, framework, title, requirement_text, severity, cadence_days, is_knockout, shared_group", rls: "Enabled (read-only catalog)" },
  { name: "evidence_items", columns: "id, org_id, title, shared_group, artifact_type, tool_stack, collected_at, cadence_days, status, owner_role, notes", rls: "Enabled (org scoped)" },
  { name: "control_assessments", columns: "id, org_id, control_code, status, compensating_rationale, expires_at, approved_by, updated_at", rls: "Enabled (org scoped)" },
  { name: "policies", columns: "id, org_id, title, frameworks[], cited_controls[], content_md, bangla_summary, version, status, approved_by, updated_at", rls: "Enabled (org scoped)" },
  { name: "remediation_tasks", columns: "id, org_id, control_code, title, priority, est_hours, status, due_date", rls: "Enabled (org scoped)" },
  { name: "approval_requests", columns: "id, org_id, request_type, target_id, summary, rationale, status, requested_by, decided_by, decided_at", rls: "Enabled (Admin write)" },
  { name: "audit_logs", columns: "id, org_id, actor_type, actor_role, action, target_ref, citations[], schema_valid, fallback_used, details_json, created_at", rls: "Enabled (append-only)" },
  { name: "ai_eval_runs", columns: "id, run_at, total_cases, passed_cases, citation_accuracy_pct, results_json", rls: "Enabled (eval ledger)" },
];

export default function DataSovereigntyPage() {
  const router = useRouter();
  const [state, setState] = useState<ShieldPilotState | null>(null);
  const [dbStatus, setDbStatus] = useState<DbStatus | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/state", { cache: "no-store" });
    const json = await res.json();
    setState(json.state);
    setDbStatus(json.dbStatus);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleHardReset() {
    setResetting(true);
    setMessage(null);
    try {
      const res = await fetch("/api/data/reset", { method: "POST", cache: "no-store" });
      const json = await res.json();
      if (!res.ok) {
        setMessage(json.error || "Switch to Compliance Admin (/demo-admin) to execute hard-delete/reset.");
      } else {
        setState(json.state);
        setMessage("Hard-delete & synthetic seed reset completed cleanly.");
        router.refresh();
      }
    } finally {
      setResetting(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-4 space-y-2">
        <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
          G2 • Data Model, Lineage, Sovereignty &amp; Portability
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1220]">
          Data Architecture &amp; Sovereignty Controls
        </h1>
        <p className="text-sm text-slate-600">
          9 relational Postgres tables with Row-Level Security (RLS), transparent data lineage, regional residency controls, and one-click JSON portability or deletion.
        </p>
      </div>

      {/* Synthetic Data Notice */}
      <div className="bg-slate-900 text-white rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="text-xs font-mono font-bold text-emerald-400 uppercase">
            Synthetic Data Notice (Zero Real PII)
          </div>
          <p className="text-sm text-slate-200">
            All records belong to synthetic SMB organization <span className="font-mono font-semibold">DhakaCloud Pay Ltd.</span> No real customer records, passwords, API keys, or personal data exist in this workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 shrink-0">
          <a
            href="/api/data/export"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </a>
          <button
            type="button"
            disabled={resetting}
            onClick={handleHardReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white text-xs font-semibold"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{resetting ? "Resetting..." : "Hard-Delete / Reset"}</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-lg px-4 py-3 text-sm font-medium">
          {message}
        </div>
      )}

      {/* Live DB Status & Residency Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-500 uppercase">
            <Database className="h-4 w-4 text-emerald-700" />
            <span>Live Persistence Mode</span>
          </div>
          <div className="font-bold text-base text-[#0B1220]">
            {dbStatus?.mode === "supabase_postgres"
              ? "Supabase Postgres (Live)"
              : "Serverless JSON Fallback"}
          </div>
          <p className="text-xs text-slate-600">{dbStatus?.detail ?? "Checking persistence status..."}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-500 uppercase">
            <Globe2 className="h-4 w-4 text-[#0B1220]" />
            <span>Data Residency Regions</span>
          </div>
          <div className="font-bold text-base text-[#0B1220]">Default: ap-southeast-1</div>
          <p className="text-xs text-slate-600">
            Default Singapore region for Bangladesh/APAC SMBs; optional sovereign pinning in{" "}
            <span className="font-mono">us-east-1</span> (US) and <span className="font-mono">eu-west-2</span> (UK).
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-slate-500 uppercase">
            <ShieldCheck className="h-4 w-4 text-emerald-700" />
            <span>Retention &amp; Memory TTL</span>
          </div>
          <div className="font-bold text-base text-[#0B1220]">3y Evidence • 7y Audit • 24h Session</div>
          <p className="text-xs text-slate-600">
            Evidence artifacts retained 3 years; immutable audit logs retained 7 years for SOC 2/ISO lookbacks; session role/action memory expires in 24 hours.
          </p>
        </div>
      </div>

      {/* Data Lineage Flow */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <h2 className="font-bold text-base text-[#0B1220]">Data Lineage Pipeline</h2>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-center text-xs">
          {[
            { step: "1. Ingest", desc: "Synthetic artifacts & 18 control clauses (Keycloak, Wazuh, AWS/Supabase)" },
            { step: "2. Validate", desc: "Zod schemas + prompt-injection filter + strictest cadence check" },
            { step: "3. Cross-Map", desc: "shared_group maps 1 artifact to up to 6 overlapping frameworks" },
            { step: "4. Human Gate", desc: "Compliance Admin approves Published policies, 0.85 compensating & N/A" },
            { step: "5. Audit & Export", desc: "Append-only audit_logs + Markdown/JSON Audit Readiness Pack" },
          ].map((node, idx) => (
            <div key={node.step} className="flex items-center gap-2">
              <div className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="font-mono font-bold text-[#0B1220]">{node.step}</div>
                <p className="text-slate-600 mt-1">{node.desc}</p>
              </div>
              {idx < 4 && <ArrowRight className="h-4 w-4 text-slate-400 hidden md:block shrink-0" />}
            </div>
          ))}
        </div>
      </div>

      {/* 9-Table Relational Schema Explorer */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-base text-[#0B1220]">
            9 Relational Tables (RLS Enabled on Every Table)
          </h2>
          {state && (
            <span className="font-mono text-xs text-slate-600">
              Live Counts: {state.controls.length} controls • {state.evidence.length} evidence • {state.policies.length} policies • {state.auditLogs.length} audit rows
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-2.5 px-4">Table</th>
                <th className="py-2.5 px-4">Columns</th>
                <th className="py-2.5 px-4">Row-Level Security (RLS)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {SCHEMA_TABLES.map((t) => (
                <tr key={t.name}>
                  <td className="py-3 px-4 font-mono font-bold text-[#0B1220] whitespace-nowrap">{t.name}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700">{t.columns}</td>
                  <td className="py-3 px-4 whitespace-nowrap text-xs font-semibold text-emerald-800">{t.rls}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
