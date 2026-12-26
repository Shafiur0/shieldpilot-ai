"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Lock, Sparkles, CheckCircle2 } from "lucide-react";
import { AppSubNav } from "@/components/AppSubNav";
import { StatusBadge } from "@/components/StatusBadge";
import { FrameworkName, PolicyRecord, ShieldPilotState } from "@/lib/domain/types";

const POLICY_TYPES = [
  "Incident Response Policy",
  "Access Control & MFA Policy",
  "Backup & Disaster Recovery Policy",
  "Encryption & Key Management Policy",
];

const FRAMEWORK_PRESETS: Array<{ label: string; frameworks: FrameworkName[] }> = [
  { label: "SOC 2 + ISO 27001", frameworks: ["SOC 2", "ISO 27001:2022"] },
  { label: "SOC 2 + Cyber Insurance", frameworks: ["SOC 2", "Cyber Insurance"] },
  { label: "GDPR + ISO 27001", frameworks: ["GDPR", "ISO 27001:2022"] },
  { label: "HIPAA + CMMC 2.0", frameworks: ["HIPAA", "CMMC 2.0"] },
];

export default function PoliciesPage() {
  const router = useRouter();
  const [policies, setPolicies] = useState<PolicyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdPolicy, setCreatedPolicy] = useState<PolicyRecord | null>(null);

  const [policyType, setPolicyType] = useState("Incident Response Policy");
  const [presetLabel, setPresetLabel] = useState("SOC 2 + ISO 27001");
  const [includeBangla, setIncludeBangla] = useState(true);

  const loadPolicies = useCallback(async () => {
    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      const json = (await res.json()) as { state: ShieldPilotState };
      setPolicies(json.state.policies);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolicies();
  }, [loadPolicies]);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    setGenerating(true);
    setError(null);
    const preset =
      FRAMEWORK_PRESETS.find((p) => p.label === presetLabel) ?? FRAMEWORK_PRESETS[0];
    try {
      const res = await fetch("/api/agents/policy-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({
          policyType,
          frameworks: preset.frameworks,
          includeBangla,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Failed to generate policy draft");
      } else {
        setCreatedPolicy(json.policy as PolicyRecord);
        setPolicies((prev) => [json.policy as PolicyRecord, ...prev]);
        router.refresh();
      }
    } finally {
      setGenerating(false);
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <AppSubNav />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* F5: Policy Drafter Form */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
                F5 • Agent 2: Policy Drafter Agent (Draft-Only, 1,200 tokens)
              </div>
              <h1 className="text-xl font-extrabold text-[#0B1220] mt-1">
                AI Policy Drafter + Bangla Summary
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                Generates org-tailored policy drafts citing exact Control IDs. Hard harness rule: AI can only save as <span className="font-semibold">Pending Human Approval</span>.
              </p>
            </div>
            <FileText className="h-5 w-5 text-[#0B1220] shrink-0" />
          </div>

          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label htmlFor="pol-type" className="block text-xs font-semibold text-slate-700 mb-1">
                Policy Template
              </label>
              <select
                id="pol-type"
                value={policyType}
                onChange={(e) => setPolicyType(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1220]"
              >
                {POLICY_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pol-frameworks" className="block text-xs font-semibold text-slate-700 mb-1">
                Target Frameworks
              </label>
              <select
                id="pol-frameworks"
                value={presetLabel}
                onChange={(e) => setPresetLabel(e.target.value)}
                className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1220]"
              >
                {FRAMEWORK_PRESETS.map((p) => (
                  <option key={p.label} value={p.label}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={includeBangla}
                onChange={(e) => setIncludeBangla(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 accent-[#0B1220]"
              />
              <span className="text-sm font-medium text-[#0B1220]">Include Bangla Summary</span>
            </label>

            <button
              type="submit"
              disabled={generating}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#0B1220] hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-semibold"
            >
              <Sparkles className="h-4 w-4 text-emerald-400" />
              <span>{generating ? "Drafting Grounded Policy..." : "Generate Policy Draft"}</span>
            </button>
          </form>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-3 text-xs">
              {error}
            </div>
          )}

          {createdPolicy && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 space-y-2 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                <span>Saved as Pending Human Approval &amp; queued in /admin!</span>
              </div>
              <div className="text-emerald-900">
                Cited Controls:{" "}
                <span className="font-mono font-bold">{createdPolicy.cited_controls.join(", ")}</span>
              </div>
              <Link href="/demo-admin" className="inline-block font-semibold underline text-[#0B1220]">
                Switch to Compliance Admin to Approve (F6) -&gt;
              </Link>
            </div>
          )}
        </section>

        {/* Policy Repository */}
        <section className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-[#0B1220]">
              Policy Vault ({policies.length} policies)
            </h2>
            <span className="text-xs text-slate-500">
              Publish button locked until Human Admin sign-off
            </span>
          </div>

          {loading ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
              Loading policies...
            </div>
          ) : (
            <div className="space-y-4">
              {policies.map((pol) => (
                <article
                  key={pol.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-base text-[#0B1220]">{pol.title}</h3>
                      <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap gap-2">
                        <span>Version: {pol.version}</span>
                        <span>•</span>
                        <span>Frameworks: {pol.frameworks.join(", ")}</span>
                      </div>
                    </div>
                    <StatusBadge status={pol.status} />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {pol.cited_controls.map((code) => (
                      <span
                        key={code}
                        className="font-mono text-xs px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[#0B1220] font-semibold"
                      >
                        {code}
                      </span>
                    ))}
                  </div>

                  <pre className="whitespace-pre-wrap font-sans text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3.5 leading-relaxed">
                    {pol.content_md}
                  </pre>

                  {pol.bangla_summary && (
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-lg p-3.5 space-y-1">
                      <div className="text-[11px] font-mono font-bold text-emerald-800 uppercase">
                        Bangla Executive Summary (বাংলা সারাংশ)
                      </div>
                      <p className="text-xs text-slate-800 leading-relaxed">{pol.bangla_summary}</p>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                    <span className="text-slate-500">
                      {pol.approved_by
                        ? `Approved by ${pol.approved_by}`
                        : "Awaiting human Admin approval in /admin"}
                    </span>
                    {pol.status === "Pending Human Approval" && (
                      <button
                        type="button"
                        disabled
                        title="AI Policy Drafter cannot publish directly; requires human Compliance Admin approval in /admin."
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200 font-semibold cursor-not-allowed"
                      >
                        <Lock className="h-3.5 w-3.5" />
                        <span>Publish Disabled (Requires Admin)</span>
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
