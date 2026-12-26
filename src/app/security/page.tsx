import { ShieldCheck, Lock, AlertTriangle, CheckCircle2, Scale, Eye } from "lucide-react";
import { RBAC_MATRIX } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function SecurityPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-4 space-y-2">
        <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
          G1 &amp; G4 • Application Security, Privacy &amp; Responsible AI Governance
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1220]">
          Security Controls, RBAC &amp; Responsible AI
        </h1>
        <p className="text-sm text-slate-600">
          Concrete server-side enforcement across every endpoint — zero hardcoded secrets, Zod validation, prompt-injection defense, vendor-neutral bias checks, and transparent Known Limits.
        </p>
      </div>

      {/* RBAC Matrix */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center gap-2">
          <Lock className="h-4 w-4 text-[#0B1220]" />
          <h2 className="font-bold text-base text-[#0B1220]">
            Server-Side Role-Based Access Control (RBAC) Matrix
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4">Read Workspace</th>
                <th className="py-3 px-4">AI Gap Scans</th>
                <th className="py-3 px-4">Submit Evidence</th>
                <th className="py-3 px-4">Draft Policies</th>
                <th className="py-3 px-4">Approve / Publish</th>
                <th className="py-3 px-4">Cadences &amp; Reset</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {RBAC_MATRIX.map((row) => (
                <tr key={row.role}>
                  <td className="py-3 px-4 font-bold text-[#0B1220] whitespace-nowrap">{row.role}</td>
                  {[
                    row.readWorkspace,
                    row.runGapScans,
                    row.submitEvidence,
                    row.draftPolicies,
                    row.approveAndPublish,
                    row.editCadencesAndReset,
                  ].map((allowed, idx) => (
                    <td key={idx} className="py-3 px-4 font-mono text-xs">
                      {allowed ? (
                        <span className="text-emerald-700 font-bold">ALLOW</span>
                      ) : (
                        <span className="text-red-700 font-semibold">DENY (403)</span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Security Controls Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <ShieldCheck className="h-5 w-5 text-emerald-700" />
          <h3 className="font-bold text-sm text-[#0B1220]">Strict Zod Input &amp; Output Validation</h3>
          <p className="text-xs text-slate-600">
            Every <span className="font-mono">/api/*</span> route validates payloads with Zod schemas and returns structured <span className="font-mono">400/403/404/500</span> JSON errors. Every AI response is checked against <span className="font-mono">GapAssessmentSchema</span>, <span className="font-mono">PolicyDraftSchema</span>, or <span className="font-mono">ReadinessReportSchema</span>.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <Lock className="h-5 w-5 text-[#0B1220]" />
          <h3 className="font-bold text-sm text-[#0B1220]">Secret Isolation &amp; Database RLS</h3>
          <p className="text-xs text-slate-600">
            Zero API keys or credentials exist in source code or <span className="font-mono">NEXT_PUBLIC_*</span> variables. LLM and service-role keys load strictly server-side from environment variables. Row-Level Security (RLS) is enabled across all 9 Postgres tables.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
          <AlertTriangle className="h-5 w-5 text-amber-600" />
          <h3 className="font-bold text-sm text-[#0B1220]">HTTP Security Headers &amp; Injection Defense</h3>
          <p className="text-xs text-slate-600">
            Global <span className="font-mono">next.config.ts</span> headers enforce <span className="font-mono">X-Content-Type-Options: nosniff</span>, <span className="font-mono">X-Frame-Options: DENY</span>, and <span className="font-mono">Referrer-Policy: strict-origin-when-cross-origin</span>. Prompt-injection override patterns return HTTP 400 and log to <span className="font-mono">/audit</span>.
          </p>
        </div>
      </section>

      {/* Responsible AI, Bias Checks & Known Limits */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Scale className="h-5 w-5 text-emerald-700" />
            <h2 className="font-bold text-base text-[#0B1220]">
              Responsible AI: Vendor-Neutral Bias Checks &amp; Explainability
            </h2>
          </div>
          <ul className="space-y-3 text-xs text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Vendor-Neutral Scoring Parity:</strong> SMB open-source stacks (Keycloak SSO, Wazuh EDR, WireGuard VPN) receive identical <span className="font-mono font-bold">1.0</span> Verified credit as enterprise Okta or CrowdStrike deployments when meeting control criteria — preventing bias against Dhaka and global SMB budgets.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Mandatory Control Citations &amp; Plain Explanations:</strong> Every AI gap and policy draft cites exact stored Control IDs and explains the gap in plain language (plus optional Bangla executive summaries).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Human-in-the-Loop Sovereignty:</strong> AI agents are architecturally blocked from publishing policies, approving compensating controls, marking SoA N/A exclusions, or certifying audit packs.
              </span>
            </li>
          </ul>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-amber-800" />
            <h2 className="font-bold text-base text-amber-950">Explicit Known Limits &amp; Disclaimers</h2>
          </div>
          <ul className="list-disc pl-5 space-y-2 text-xs text-amber-950">
            <li>
              <strong>Not Legal Counsel or CPA Audit Opinion:</strong> ShieldPilot provides structured decision-support and readiness documentation; formal SOC 2 attestation requires a licensed AICPA CPA firm, and ISO 27001 certification requires an accredited registrar.
            </li>
            <li>
              <strong>Scoped Knowledge Base (18 Loaded Controls):</strong> Grounded strictly in the 18 loaded controls across SOC 2, ISO 27001:2022, HIPAA, GDPR, CMMC 2.0, and Cyber Insurance; out-of-scope standards (e.g., PCI-DSS 4.0, FedRAMP High) trigger an explicit refusal.
            </li>
            <li>
              <strong>Synthetic Demonstration Data:</strong> Pre-loaded workspace represents fictional <span className="font-mono">DhakaCloud Pay Ltd.</span> with zero real customer PII.
            </li>
            <li>
              <strong>Deterministic Fallback Mode:</strong> When no server <span className="font-mono">OPENAI_API_KEY</span> or <span className="font-mono">GEMINI_API_KEY</span> is configured (or if an LLM call times out &gt;10s / fails Zod or citation checks), ShieldPilot executes its deterministic rule-grounded engine and records <span className="font-mono">fallback_used: true</span> in <span className="font-mono">/audit</span>.
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
