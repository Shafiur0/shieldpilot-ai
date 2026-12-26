"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Clock,
  Layers,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { AppSubNav } from "@/components/AppSubNav";
import { StatusBadge } from "@/components/StatusBadge";
import { FRAMEWORKS, FrameworkName, ShieldPilotState, UserRole } from "@/lib/domain/types";
import { computeFullMetrics } from "@/lib/domain/formulas";

interface StatePayload {
  state: ShieldPilotState;
  metrics: ReturnType<typeof computeFullMetrics>;
  role: UserRole;
}

export default function AppDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<StatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadState = useCallback(async () => {
    try {
      setError(null);
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to load workspace state");
      const json = (await res.json()) as StatePayload;
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  async function toggleFramework(fw: FrameworkName) {
    if (!data) return;
    const current = data.state.organization.active_frameworks;
    const exists = current.includes(fw);
    if (exists && current.length === 1) {
      setError("At least one compliance framework must remain active.");
      return;
    }
    const next = exists ? current.filter((item) => item !== fw) : [...current, fw];
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/org", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ active_frameworks: next }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to update active frameworks");
      } else {
        setData((prev) =>
          prev ? { ...prev, state: json.state, metrics: json.metrics } : prev
        );
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AppSubNav />

      {loading && (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
          Loading ShieldPilot compliance workspace...
        </div>
      )}

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-xs font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {data && (
        <div className="space-y-6">
          {/* Header Banner */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-extrabold text-[#0B1220]">
                  {data.state.organization.name} — Multi-Framework Readiness
                </h1>
                <StatusBadge status={data.metrics.auditPackStatus} />
              </div>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                {data.state.organization.industry} • {data.state.organization.headcount} employees •{" "}
                SOC 2 <span className="font-mono font-semibold">{data.state.organization.soc2_type}</span> •{" "}
                ePHI: <span className="font-mono font-semibold">{data.state.organization.handles_ephi ? "Yes" : "No"}</span> •{" "}
                Active Role: <span className="font-semibold text-[#0B1220]">{data.role}</span>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={loadState}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Refresh</span>
              </button>
              <Link
                href="/app/export"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0B1220] hover:bg-slate-800 text-white text-xs font-semibold"
              >
                <span>Export Audit Pack (F8)</span>
              </Link>
            </div>
          </div>

          {/* F1: Interactive Framework Toggles */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-[#0B1220]">
                  F1. Active Frameworks Scope — Click to Toggle Live Recalculation
                </h2>
                <p className="text-xs text-slate-600">
                  Weighted formula: Critical=3, High=2, Medium=1 | Verified=1.0, Compensating_Approved=0.85, In_Review=0.4, Expired=0.2, Missing=0.0
                </p>
              </div>
              {saving && (
                <span className="text-xs font-mono text-emerald-700">Recalculating...</span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {FRAMEWORKS.map((fw) => {
                const active = data.state.organization.active_frameworks.includes(fw);
                const shortLabel = fw === "ISO 27001:2022" ? "ISO 27001" : fw;
                return (
                  <button
                    key={fw}
                    type="button"
                    disabled={saving}
                    aria-pressed={active}
                    onClick={() => toggleFramework(fw)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      active
                        ? "bg-[#0B1220] text-white border-[#0B1220]"
                        : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    <CheckCircle2
                      className={`h-3.5 w-3.5 ${active ? "text-emerald-400" : "text-slate-400"}`}
                    />
                    <span>{shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4 Core Live KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                <span>Weighted Readiness %</span>
                <Activity className="h-4 w-4 text-emerald-700" />
              </div>
              <div
                data-testid="readiness-pct"
                className="text-3xl font-mono font-extrabold text-[#0B1220] tabular-nums mt-2"
              >
                {data.metrics.overall.readinessPct}%
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all"
                  style={{ width: `${data.metrics.overall.readinessPct}%` }}
                />
              </div>
              <p className="text-xs text-slate-500 mt-2">
                {data.metrics.overall.verifiedCount} verified • {data.metrics.overall.inReviewCount} in review •{" "}
                {data.metrics.overall.expiredCount} expired • {data.metrics.overall.missingCount} missing
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                <span>Cyber Insurance Knockout Badge</span>
                <ShieldAlert className="h-4 w-4 text-amber-600" />
              </div>
              <div className="mt-2.5 flex items-center gap-2">
                <StatusBadge status={data.metrics.insurance.effectiveTier} />
                <span className="font-mono text-sm font-bold text-[#0B1220] tabular-nums">
                  {data.metrics.insurance.insuranceReadinessPct}%
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-3">
                {data.metrics.insurance.knockoutFailures.length === 0
                  ? "All 4 underwriter knockouts clear of Missing/Expired status."
                  : `Knockout cap active: ${data.metrics.insurance.knockoutFailures.join(", ")}`}
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                <span>Deduplication Multiplier</span>
                <Layers className="h-4 w-4 text-[#0B1220]" />
              </div>
              <div className="text-3xl font-mono font-extrabold text-[#0B1220] tabular-nums mt-2">
                {data.metrics.dedup.multiplier}x
              </div>
              <p className="text-xs text-slate-600 mt-2">
                {data.metrics.dedup.controlsCovered} active controls covered by{" "}
                {data.metrics.dedup.uniqueVerifiedEvidence} unique evidence group(s).
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <div className="flex items-center justify-between text-xs text-slate-600 font-medium">
                <span>Est. Hours Saved &amp; Acceptance</span>
                <Clock className="h-4 w-4 text-emerald-700" />
              </div>
              <div className="text-3xl font-mono font-extrabold text-emerald-700 tabular-nums mt-2">
                {data.metrics.estHoursSaved}h
              </div>
              <p className="text-xs text-slate-600 mt-2">
                Saved vs 210h manual baseline • Est. first-pass acceptance:{" "}
                <span className="font-mono font-bold text-[#0B1220]">
                  {data.metrics.firstPassAcceptancePct}%
                </span>
              </p>
            </div>
          </div>

          {/* Per-Framework Readiness Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.metrics.frameworkBreakdown.map((fw) => (
              <div
                key={fw.framework}
                className="bg-white border border-slate-200 rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-sm text-[#0B1220]">{fw.framework}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {fw.verifiedCount + fw.compensatingCount}/{fw.activeControlCount} passing controls
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-xl font-extrabold text-[#0B1220] tabular-nums">
                    {fw.readinessPct}%
                  </div>
                  <div className="text-[11px] text-slate-500">weighted</div>
                </div>
              </div>
            ))}
          </div>

          {/* Continuity Exceptions / Blockers Banner */}
          {data.metrics.blockers.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 uppercase tracking-wider">
                <AlertTriangle className="h-4 w-4 text-amber-700" />
                <span>Active Audit Pack Blockers ({data.metrics.blockers.length})</span>
              </div>
              <ul className="list-disc pl-5 text-xs text-amber-900 space-y-1">
                {data.metrics.blockers.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Active Controls Table */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-700" />
                <h2 className="font-bold text-sm text-[#0B1220]">
                  Active Controls Matrix ({data.metrics.overall.activeControlCount} active controls)
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                Vendor-Neutral Parity: {data.metrics.openSourceEvidenceCount} open-source/SMB artifacts credited at full 1.0
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                    <th className="py-2.5 px-4">Control ID</th>
                    <th className="py-2.5 px-4">Framework</th>
                    <th className="py-2.5 px-4">Title</th>
                    <th className="py-2.5 px-4">Severity</th>
                    <th className="py-2.5 px-4">Cadence</th>
                    <th className="py-2.5 px-4">Shared Group</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs sm:text-sm">
                  {data.state.controls
                    .filter((c) => data.state.organization.active_frameworks.includes(c.framework))
                    .map((ctrl) => {
                      const assess = data.state.assessments.find(
                        (a) => a.control_code === ctrl.control_code
                      );
                      return (
                        <tr key={ctrl.id} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4 font-mono font-semibold text-[#0B1220] whitespace-nowrap">
                            {ctrl.control_code}
                            {ctrl.is_knockout && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-red-100 text-red-800 text-[10px] font-bold">
                                KNOCKOUT
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap text-slate-700">{ctrl.framework}</td>
                          <td className="py-3 px-4 text-[#0B1220] font-medium">{ctrl.title}</td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge status={ctrl.severity} />
                          </td>
                          <td className="py-3 px-4 font-mono tabular-nums whitespace-nowrap text-slate-700">
                            {ctrl.cadence_days}d
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap">
                            {ctrl.shared_group}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <StatusBadge status={assess?.status ?? "Missing"} />
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
