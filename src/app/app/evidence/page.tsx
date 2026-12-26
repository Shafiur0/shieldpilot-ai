"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { FolderLock, CheckCircle2, RefreshCw, AlertTriangle, PlusCircle } from "lucide-react";
import { AppSubNav } from "@/components/AppSubNav";
import { StatusBadge } from "@/components/StatusBadge";
import { SHARED_GROUP_LABELS } from "@/lib/domain/controls";
import { calculateAgeDays, computeFullMetrics } from "@/lib/domain/formulas";
import { ShieldPilotState, UserRole } from "@/lib/domain/types";

interface StatePayload {
  state: ShieldPilotState;
  metrics: ReturnType<typeof computeFullMetrics>;
  role: UserRole;
}

export default function EvidenceVaultPage() {
  const router = useRouter();
  const [data, setData] = useState<StatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [checkingId, setCheckingId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "success" | "warning" | "error"; text: string } | null>(null);

  // Pre-filled for one-click F3 verification
  const [title, setTitle] = useState("MFA Enforcement Export (Today)");
  const [sharedGroup, setSharedGroup] = useState("mfa_enforcement");
  const [toolStack, setToolStack] = useState("Keycloak SSO (Open-Source)");
  const [artifactType, setArtifactType] = useState("IdP MFA Enrollment Export");
  const [notes, setNotes] = useState(
    "Synthetic proof confirming 100% phishing-resistant MFA across 65 staff accounts and cloud admin consoles."
  );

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

  async function handleSubmitEvidence(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setBanner(null);
    const prevPct = data?.metrics.overall.readinessPct ?? 0;
    try {
      const res = await fetch("/api/evidence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          title,
          shared_group: sharedGroup,
          tool_stack: toolStack,
          artifact_type: artifactType,
          collected_at: new Date().toISOString(),
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: json.error || "Failed to submit evidence" });
      } else {
        setData((prev) => (prev ? { ...prev, state: json.state, metrics: json.metrics } : prev));
        const nextPct = json.metrics.overall.readinessPct;
        setBanner({
          type: "success",
          text: `Saved "${json.evidence.title}" as ${json.evidence.status}. Auto-satisfied ${json.satisfiedControls.length} controls (${json.satisfiedControls.join(", ")}). Weighted Readiness moved from ${prevPct}% to ${nextPct}%!`,
        });
        router.refresh();
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleFreshnessCheck(evidenceId: string) {
    setCheckingId(evidenceId);
    setBanner(null);
    try {
      const res = await fetch("/api/evidence/freshness", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ evidenceId }),
      });
      const json = await res.json();
      if (!res.ok) {
        setBanner({ type: "error", text: json.error || "Freshness check failed" });
      } else {
        setData((prev) => (prev ? { ...prev, state: json.state, metrics: json.metrics } : prev));
        if (json.status === "Expired") {
          setBanner({
            type: "warning",
            text: `Freshness Check flagged EXPIRED (${json.ageDays}d old > ${json.cadenceDays}d cadence). Auto-downgraded [${json.downgradedControls.join(", ")}] to Expired and spawned ${json.spawnedTasks.length > 0 ? "a High-priority remediation task" : "remediation tracking"}!`,
          });
        } else {
          setBanner({
            type: "success",
            text: `Freshness Check verified status: ${json.status} (${json.ageDays}d old / ${json.cadenceDays}d cadence).`,
          });
        }
        router.refresh();
      }
    } finally {
      setCheckingId(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AppSubNav />

      {banner && (
        <div
          className={`mb-5 rounded-xl border px-4 py-3.5 text-sm flex items-start gap-2.5 ${
            banner.type === "success"
              ? "bg-emerald-50 border-emerald-300 text-emerald-900"
              : banner.type === "warning"
              ? "bg-amber-50 border-amber-300 text-amber-900"
              : "bg-red-50 border-red-300 text-red-900"
          }`}
        >
          {banner.type === "success" ? (
            <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          )}
          <div className="font-medium">{banner.text}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* F3: Cross-Framework Evidence Submission */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
                F3 • Cross-Framework Evidence Vault
              </div>
              <h1 className="text-lg font-extrabold text-[#0B1220] mt-0.5">
                Submit Synthetic Evidence
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                One artifact automatically satisfies every control in its <span className="font-mono">shared_group</span> under the strictest cadence.
              </p>
            </div>
            <FolderLock className="h-5 w-5 text-[#0B1220] shrink-0" />
          </div>

          <form onSubmit={handleSubmitEvidence} className="space-y-3">
            <div>
              <label htmlFor="ev-title" className="block text-xs font-semibold text-slate-700 mb-1">
                Evidence Title
              </label>
              <input
                id="ev-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-[#0B1220]"
              />
            </div>

            <div>
              <label htmlFor="ev-group" className="block text-xs font-semibold text-slate-700 mb-1">
                Shared Control Group
              </label>
              <select
                id="ev-group"
                value={sharedGroup}
                onChange={(e) => setSharedGroup(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1220]"
              >
                {Object.entries(SHARED_GROUP_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {key} — {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="ev-tool" className="block text-xs font-semibold text-slate-700 mb-1">
                  Tool Stack (Vendor-Neutral)
                </label>
                <input
                  id="ev-tool"
                  type="text"
                  required
                  value={toolStack}
                  onChange={(e) => setToolStack(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-[#0B1220]"
                />
              </div>
              <div>
                <label htmlFor="ev-type" className="block text-xs font-semibold text-slate-700 mb-1">
                  Artifact Type
                </label>
                <input
                  id="ev-type"
                  type="text"
                  required
                  value={artifactType}
                  onChange={(e) => setArtifactType(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-[#0B1220]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="ev-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                Verification Notes (Synthetic Only — Zero Real PII)
              </label>
              <textarea
                id="ev-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-xs text-[#0B1220]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-sm font-semibold"
            >
              <PlusCircle className="h-4 w-4" />
              <span>{submitting ? "Cross-Mapping Evidence..." : "Submit Synthetic Evidence"}</span>
            </button>
          </form>

          {data && (
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs flex items-center justify-between">
              <span className="text-slate-600">Live Weighted Readiness:</span>
              <span className="font-mono font-bold text-base text-[#0B1220] tabular-nums">
                {data.metrics.overall.readinessPct}% ({data.metrics.dedup.multiplier}x dedup)
              </span>
            </div>
          )}
        </section>

        {/* F4: Evidence Table + Run Freshness Check */}
        <section className="lg:col-span-7 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono font-semibold text-amber-700 uppercase">
                  F4 • Evidence Freshness &amp; Auto-Downgrade
                </div>
                <h2 className="font-bold text-base text-[#0B1220]">
                  Stored Evidence Inventory ({data?.state.evidence.length ?? 0} artifacts)
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                Fresh &lt;= cadence-15d | Expiring &lt;= cadence | Expired &gt; cadence
              </span>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm text-slate-500">Loading evidence vault...</div>
            ) : (
              <div className="divide-y divide-slate-200">
                {data?.state.evidence.map((ev) => {
                  const age = calculateAgeDays(ev.collected_at);
                  const isOverdue = age > ev.cadence_days;
                  return (
                    <div
                      key={ev.id}
                      className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isOverdue ? "bg-amber-50/40" : "bg-white"
                      }`}
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#0B1220]">{ev.title}</span>
                          <StatusBadge status={ev.status} />
                        </div>
                        <div className="text-xs text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
                          <span>
                            Group: <span className="font-mono text-[#0B1220]">{ev.shared_group}</span>
                          </span>
                          <span>
                            Age: <span className="font-mono font-semibold tabular-nums">{age}d</span> /{" "}
                            <span className="font-mono tabular-nums">{ev.cadence_days}d</span> cadence
                          </span>
                          <span>Tool: {ev.tool_stack}</span>
                        </div>
                        <p className="text-xs text-slate-500">{ev.notes}</p>
                      </div>
                      <div className="shrink-0">
                        <button
                          type="button"
                          disabled={checkingId === ev.id}
                          onClick={() => handleFreshnessCheck(ev.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold border transition-colors ${
                            isOverdue
                              ? "bg-[#0B1220] hover:bg-slate-800 text-white border-[#0B1220]"
                              : "bg-white hover:bg-slate-50 text-slate-700 border-slate-300"
                          }`}
                        >
                          <RefreshCw className={`h-3.5 w-3.5 ${checkingId === ev.id ? "animate-spin" : ""}`} />
                          <span>Run Freshness Check</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Live Remediation Tasks List (shows auto-spawned High task from F4) */}
          {data && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <h3 className="font-bold text-sm text-[#0B1220]">
                Active Remediation Tasks ({data.state.tasks.length})
              </h3>
              <div className="space-y-2">
                {data.state.tasks.slice(0, 8).map((task) => (
                  <div
                    key={task.id}
                    className="border border-slate-200 rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold px-1.5 py-0.5 rounded bg-slate-100 text-[#0B1220]">
                        {task.control_code}
                      </span>
                      <span className="font-medium text-[#0B1220]">{task.title}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <StatusBadge status={task.priority} />
                      <span className="font-mono text-slate-600">{task.est_hours}h</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
