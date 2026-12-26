"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Lock,
  RotateCcw,
  Settings,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { computeFullMetrics } from "@/lib/domain/formulas";
import { ShieldPilotState, UserRole } from "@/lib/domain/types";

interface StatePayload {
  state: ShieldPilotState;
  metrics: ReturnType<typeof computeFullMetrics>;
  role: UserRole;
}

export default function AdminPage() {
  const router = useRouter();
  const [data, setData] = useState<StatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadState = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      const json = (await res.json()) as StatePayload;
      setData(json);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  async function switchToAdmin() {
    await fetch("/api/role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify({ role: "Compliance Admin" }),
    });
    await loadState();
    router.refresh();
  }

  async function decideApproval(approvalId: string, decision: "Approved" | "Rejected") {
    setBusyId(approvalId);
    setBanner(null);
    try {
      const res = await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ approvalId, decision }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: json.error || "Approval action blocked" });
      } else {
        setData((prev) => (prev ? { ...prev, state: json.state, metrics: json.metrics } : prev));
        setBanner({
          type: "success",
          text: `${json.approval.request_type} marked ${decision}. Immutable audit log appended to /audit.`,
        });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  async function updateScope(patch: Record<string, unknown>) {
    setBanner(null);
    const res = await fetch("/api/org", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      body: JSON.stringify(patch),
    });
    const json = await res.json();
    if (!res.ok) {
      setBanner({ type: "error", text: json.error || "Scope update failed" });
    } else {
      setData((prev) => (prev ? { ...prev, state: json.state, metrics: json.metrics } : prev));
      setBanner({ type: "success", text: "Governance scope updated and logged to /audit." });
      router.refresh();
    }
  }

  async function handleReset() {
    setBusyId("reset");
    setBanner(null);
    try {
      const res = await fetch("/api/data/reset", {
        method: "POST",
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: json.error || "Reset requires Compliance Admin role." });
      } else {
        setData((prev) => (prev ? { ...prev, state: json.state, metrics: json.metrics } : prev));
        setBanner({ type: "success", text: "Synthetic workspace reset to clean initial seed state." });
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  }

  const isAdmin = data?.role === "Compliance Admin";
  const pendingApprovals = data?.state.approvals.filter((a) => a.status === "Pending") ?? [];
  const decidedApprovals = data?.state.approvals.filter((a) => a.status !== "Pending") ?? [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
            F6 • Human Governance &amp; Approval Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1220] mt-1">
            Compliance Admin Console
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Mandatory human-in-the-loop gate for policy publication, 90-day Compensating Controls (0.85 cap), SoA N/A exclusions, and control cadences.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2.5 py-1.5 rounded bg-slate-100 border border-slate-200">
            Role: <strong>{data?.role ?? "..."}</strong>
          </span>
          <Link
            href="/audit"
            className="px-3.5 py-2 rounded-md bg-[#0B1220] hover:bg-slate-800 text-white text-xs font-semibold"
          >
            Inspect /audit Log -&gt;
          </Link>
        </div>
      </div>

      {data && !isAdmin && (
        <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 text-sm text-amber-900">
            <Lock className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <strong>RBAC Notice:</strong> You are currently signed in as <span className="font-mono font-bold">{data.role}</span>. Server-side RBAC restricts approvals and cadence edits to <span className="font-mono font-bold">Compliance Admin</span>.
            </div>
          </div>
          <button
            type="button"
            onClick={switchToAdmin}
            className="px-4 py-2 rounded-md bg-[#0B1220] hover:bg-slate-800 text-white text-xs font-semibold shrink-0"
          >
            1-Click Switch to Compliance Admin
          </button>
        </div>
      )}

      {banner && (
        <div
          className={`rounded-xl border px-4 py-3 text-sm flex items-center gap-2 ${
            banner.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : "bg-red-50 border-red-300 text-red-900"
          }`}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-red-700 shrink-0" />
          )}
          <span className="font-medium">{banner.text}</span>
        </div>
      )}

      {loading || !data ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
          Loading Admin Console...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pending Approvals Queue (F6) */}
          <section className="lg:col-span-7 space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                <h2 className="font-bold text-base text-[#0B1220]">
                  Pending Approvals ({pendingApprovals.length})
                </h2>
                <span className="text-xs text-slate-500">Every click writes an immutable /audit row</span>
              </div>

              {pendingApprovals.length === 0 ? (
                <div className="p-6 text-sm text-slate-600 flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  <span>All pending human approval gates have been reviewed.</span>
                </div>
              ) : (
                <div className="divide-y divide-slate-200">
                  {pendingApprovals.map((req) => (
                    <div key={req.id} className="p-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-slate-100 text-[#0B1220] border border-slate-200">
                            {req.request_type}
                          </span>
                          <h3 className="font-bold text-sm text-[#0B1220] mt-1.5">{req.summary}</h3>
                          <p className="text-xs text-slate-600 mt-1">{req.rationale}</p>
                        </div>
                        <StatusBadge status={req.status} />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        <span className="text-xs text-slate-500">
                          Target: <span className="font-mono">{req.target_id}</span> • Requested by {req.requested_by}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => decideApproval(req.id, "Approved")}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-semibold"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            type="button"
                            disabled={busyId === req.id}
                            onClick={() => decideApproval(req.id, "Rejected")}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white hover:bg-red-50 border border-red-200 text-red-800 text-xs font-semibold"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {decidedApprovals.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                <h3 className="font-bold text-sm text-[#0B1220]">
                  Completed Human Decisions ({decidedApprovals.length})
                </h3>
                <div className="space-y-2">
                  {decidedApprovals.map((d) => (
                    <div
                      key={d.id}
                      className="border border-slate-200 rounded-lg p-3 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-[#0B1220]">{d.summary}</span>
                        <div className="text-slate-500 mt-0.5">
                          Decided by {d.decided_by} • Target: <span className="font-mono">{d.target_id}</span>
                        </div>
                      </div>
                      <StatusBadge status={d.status} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Scope Toggles, Cadence Editor & Synthetic Reset */}
          <section className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Settings className="h-4 w-4 text-[#0B1220]" />
                <h2 className="font-bold text-base text-[#0B1220]">Scope &amp; Audit Window Controls</h2>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
                <div>
                  <div className="font-semibold text-[#0B1220]">Handles ePHI (HIPAA Scope)</div>
                  <div className="text-xs text-slate-500">Controls HIPAA SoA applicability</div>
                </div>
                <button
                  type="button"
                  onClick={() => updateScope({ handles_ephi: !data.state.organization.handles_ephi })}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border ${
                    data.state.organization.handles_ephi
                      ? "bg-emerald-600 text-white border-emerald-600"
                      : "bg-slate-100 text-slate-700 border-slate-300"
                  }`}
                >
                  {data.state.organization.handles_ephi ? "Yes (ePHI Active)" : "No (ePHI = false)"}
                </button>
              </div>

              <div className="flex items-center justify-between py-2 border-b border-slate-100 text-sm">
                <div>
                  <div className="font-semibold text-[#0B1220]">SOC 2 Observation Window</div>
                  <div className="text-xs text-slate-500">Type II flags 90-day Continuity Exceptions</div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    updateScope({
                      soc2_type: data.state.organization.soc2_type === "Type II" ? "Type I" : "Type II",
                    })
                  }
                  className="px-3 py-1.5 rounded-md text-xs font-semibold bg-[#0B1220] text-white"
                >
                  SOC 2 {data.state.organization.soc2_type}
                </button>
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-xs font-bold text-slate-700 uppercase">
                  Strictest Cadence Editor (Days)
                </div>
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {data.state.controls.slice(0, 6).map((c) => (
                    <div
                      key={c.control_code}
                      className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-md px-3 py-2"
                    >
                      <span className="font-mono font-semibold text-[#0B1220]">{c.control_code}</span>
                      <div className="flex items-center gap-1.5">
                        {[90, 180, 365].map((days) => (
                          <button
                            key={days}
                            type="button"
                            onClick={() =>
                              updateScope({
                                controlCadenceUpdate: {
                                  control_code: c.control_code,
                                  cadence_days: days,
                                },
                              })
                            }
                            className={`px-2 py-0.5 rounded font-mono ${
                              c.cadence_days === days
                                ? "bg-[#0B1220] text-white font-bold"
                                : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-100"
                            }`}
                          >
                            {days}d
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h2 className="font-bold text-sm text-[#0B1220]">Synthetic Dataset Reset</h2>
              <p className="text-xs text-slate-600">
                Restore <span className="font-mono">DhakaCloud Pay Ltd.</span> to its clean initial synthetic seed state (18 controls, 12 evidence items, 5 policies, 3 pending approvals).
              </p>
              <button
                type="button"
                disabled={busyId === "reset"}
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-red-300 bg-red-50 hover:bg-red-100 text-red-900 text-xs font-semibold"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{busyId === "reset" ? "Resetting..." : "Reset Synthetic Data"}</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
