"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ShieldCheck, AlertOctagon, CheckCircle2 } from "lucide-react";
import { AppSubNav } from "@/components/AppSubNav";
import { StatusBadge } from "@/components/StatusBadge";
import { computeFullMetrics } from "@/lib/domain/formulas";
import { ControlStatus, ShieldPilotState } from "@/lib/domain/types";

interface StatePayload {
  state: ShieldPilotState;
  metrics: ReturnType<typeof computeFullMetrics>;
}

const KNOCKOUT_META: Record<string, { label: string; impact: string }> = {
  "INS-MFA-01": {
    label: "Admin & Email MFA (INS-MFA-01)",
    impact: "Missing MFA triggers immediate underwriter surcharge or ransomware sub-limit.",
  },
  "INS-BKP-02": {
    label: "Immutable Offline Backups (INS-BKP-02)",
    impact: "3-2-1-1-0 air-gapped/object-lock backups required to avoid Surcharge Risk cap.",
  },
  "INS-EDR-03": {
    label: "Endpoint Detection & Response (INS-EDR-03)",
    impact: "Wazuh or CrowdStrike EDR on >=95% of devices required for Preferred/Standard rates.",
  },
  "INS-IRP-04": {
    label: "Tested Incident Response Plan (INS-IRP-04)",
    impact: "Annual IR tabletop drill & breach counsel contact tree required by cyber carriers.",
  },
};

export default function InsuranceSimulatorPage() {
  const router = useRouter();
  const [data, setData] = useState<StatePayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [updatingCode, setUpdatingCode] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  async function toggleKnockout(controlCode: string, status: ControlStatus) {
    setUpdatingCode(controlCode);
    setError(null);
    try {
      const res = await fetch("/api/insurance/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ controlCode, status }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to simulate knockout toggle");
      } else {
        setData({ state: json.state, metrics: json.metrics });
        router.refresh();
      }
    } finally {
      setUpdatingCode(null);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AppSubNav />

      {loading || !data ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
          Loading Cyber Insurance Knockout Simulator...
        </div>
      ) : (
        <div className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg px-4 py-3 text-sm">
              {error}
            </div>
          )}

          {/* Tier Summary Hero */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="md:col-span-2 space-y-2">
              <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
                F7 • Agent 3: Cyber Insurance Underwriter Knockout Simulator
              </div>
              <h1 className="text-2xl font-extrabold text-[#0B1220]">
                Cyber Insurance Risk Tier &amp; 4-Knockout Shield
              </h1>
              <p className="text-sm text-slate-600">
                Tiers: <span className="font-mono">Preferred (85–100%)</span>,{" "}
                <span className="font-mono">Standard (65–84%)</span>,{" "}
                <span className="font-mono">Surcharge Risk (40–64%)</span>,{" "}
                <span className="font-mono">Decline Risk (&lt;40%)</span>. Missing or Expired status on <strong>any</strong> knockout caps your tier at <strong>Surcharge Risk</strong>.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 text-center space-y-2">
              <div className="text-xs font-semibold text-slate-500 uppercase">
                Live Underwriter Risk Tier
              </div>
              <div className="flex justify-center" data-testid="insurance-tier">
                <StatusBadge status={data.metrics.insurance.effectiveTier} />
              </div>
              <div className="font-mono text-2xl font-extrabold text-[#0B1220] tabular-nums">
                {data.metrics.insurance.insuranceReadinessPct}%
              </div>
              <div className="text-xs text-slate-500">
                Uncapped base tier: <span className="font-semibold">{data.metrics.insurance.baseTier}</span>
              </div>
            </div>
          </div>

          {/* Knockout Alert */}
          {data.metrics.insurance.knockoutFailures.length > 0 ? (
            <div className="bg-red-50 border-2 border-red-300 rounded-xl p-5 flex items-start gap-3">
              <AlertOctagon className="h-6 w-6 text-red-700 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-extrabold text-sm text-red-900">
                  KNOCKOUT ALERT: Tier Capped at Surcharge Risk (20–40% Renewal Surcharge Exposure)
                </div>
                <p className="text-xs text-red-800">
                  Failing knockout control(s):{" "}
                  <span className="font-mono font-bold">
                    {data.metrics.insurance.knockoutFailures.join(", ")}
                  </span>
                  . Restore failing knockout controls to <span className="font-mono font-bold">Verified</span> to recover Preferred/Standard underwriting eligibility.
                </p>
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3 text-sm text-emerald-900">
              <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
              <span>
                <strong>All 4 Underwriter Knockouts Clear:</strong> Zero Missing/Expired knockouts detected. Eligible for{" "}
                <strong>{data.metrics.insurance.effectiveTier}</strong> pricing tier.
              </span>
            </div>
          )}

          {/* Interactive Knockout Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.metrics.insurance.knockoutStates.map((k) => {
              const meta = KNOCKOUT_META[k.control_code] ?? {
                label: `${k.title} (${k.control_code})`,
                impact: "Underwriter mandatory requirement.",
              };
              const busy = updatingCode === k.control_code;
              return (
                <div
                  key={k.control_code}
                  className={`bg-white rounded-xl p-5 border space-y-4 ${
                    k.failed ? "border-red-300 ring-1 ring-red-200" : "border-slate-200"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        {k.failed ? (
                          <ShieldAlert className="h-4 w-4 text-red-600" />
                        ) : (
                          <ShieldCheck className="h-4 w-4 text-emerald-600" />
                        )}
                        <h2 className="font-bold text-sm text-[#0B1220]">{meta.label}</h2>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{meta.impact}</p>
                    </div>
                    <StatusBadge status={k.status} />
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <span className="text-xs text-slate-500 mr-1">Simulate Status:</span>
                    {(["Verified", "Missing", "Expired"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        disabled={busy || k.status === st}
                        onClick={() => toggleKnockout(k.control_code, st)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors ${
                          k.status === st
                            ? "bg-[#0B1220] text-white border-[#0B1220]"
                            : st === "Missing" || st === "Expired"
                            ? "bg-white hover:bg-red-50 text-red-800 border-red-200"
                            : "bg-white hover:bg-emerald-50 text-emerald-800 border-emerald-200"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
