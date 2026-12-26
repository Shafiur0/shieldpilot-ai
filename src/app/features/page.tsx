import Link from "next/link";
import { CheckCircle2, ExternalLink, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

const FEATURE_CLAIMS = [
  {
    id: "F1",
    name: "Multi-Framework Readiness Dashboard",
    where: "/app",
    action: "Toggle frameworks (SOC 2, ISO 27001, HIPAA, GDPR, CMMC 2.0, Cyber Insurance)",
    see: "Weighted Readiness %, knockout badge, deduplication multiplier, and active controls update immediately.",
    status: "Built & Verified" as const,
  },
  {
    id: "F2",
    name: "AI Gap Scan with Citations",
    where: "/app/gaps",
    action: "Select SOC 2 and click Run AI Gap Scan",
    see: "Schema-validated gap list citing exact Control IDs (SOC2-CC6.1, SOC2-CC7.2) with severity, missing artifact, and remediation hours.",
    status: "Built & Verified" as const,
  },
  {
    id: "F3",
    name: "Cross-Framework Evidence Vault",
    where: "/app/evidence",
    action: "Submit synthetic evidence MFA Enforcement Export (Today) mapped to mfa_enforcement",
    see: "Saves Fresh, auto-satisfies 6 controls (SOC2-CC6.1, ISO-A.8.5, HIPAA-164.312(d), GDPR-ART32, CMMC-IA.L2-3.5.3, INS-MFA-01), and Readiness % rises.",
    status: "Built & Verified" as const,
  },
  {
    id: "F4",
    name: "Expired Evidence Auto-Downgrade",
    where: "/app/evidence",
    action: "Click Run Freshness Check on Quarterly Access Review (112 days old / 90d cadence)",
    see: "Marks Expired, downgrades linked control from Verified to Expired, and spawns a High-priority remediation task.",
    status: "Built & Verified" as const,
  },
  {
    id: "F5",
    name: "AI Policy Drafter + Bangla Summary",
    where: "/app/policies",
    action: "Pick Incident Response Policy, SOC 2 + ISO 27001, enable Include Bangla Summary, click Generate Policy Draft",
    see: "Policy citing SOC2-CC7.2 & INS-IRP-04 + Bangla summary saved as Pending Human Approval (publish disabled).",
    status: "Built & Verified" as const,
  },
  {
    id: "F6",
    name: "Human Approval Queue",
    where: "/demo-admin",
    secondaryWhere: "/admin",
    action: "Visit /demo-admin then /admin, open Pending Approvals and click Approve on a policy draft or compensating control",
    see: "Updates to Published or Compensating_Approved (0.85) and appends immutable log to /audit.",
    status: "Built & Verified" as const,
  },
  {
    id: "F7",
    name: "Cyber Insurance Knockout Simulator",
    where: "/app/insurance",
    action: "Toggle Immutable Offline Backups (INS-BKP-02) to Missing, then back to Verified",
    see: "Tier drops to Surcharge Risk with knockout alert when missing, and recovers when restored.",
    status: "Built & Verified" as const,
  },
  {
    id: "F8",
    name: "Auditor Readiness Pack Export",
    where: "/app/export",
    action: "Click Generate Audit Readiness Pack",
    see: "Downloadable Markdown + JSON bundle showing AUDITOR-READY or PRE-AUDIT GAP PACK, verified controls, evidence inventory, policies, and blockers.",
    status: "Built & Verified" as const,
  },
  {
    id: "F9",
    name: "Out-of-Scope Refusal Guardrail",
    where: "/app/gaps",
    action: 'Enter "Check our PCI-DSS 4.0 compliance" in Ask Compliance Copilot and click Ask',
    see: 'Exact refusal "No matching control rule found in loaded knowledge base" with 0 citations, logged to /audit.',
    status: "Built & Verified" as const,
  },
  {
    id: "F10",
    name: "Executable 10-Case AI Eval Suite",
    where: "/audit",
    action: "Click Run 10-Case AI Eval Suite",
    see: "All 10 test cases execute live showing pass/fail, Zod validity, citation accuracy %, latency, and decision logs.",
    status: "Built & Verified" as const,
  },
];

export default function FeaturesPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-emerald-700 uppercase tracking-wider">
            <ShieldCheck className="h-4 w-4" />
            <span>Judge Verification Directory — 10 Testable Claims (Zero Login Wall)</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1220] mt-1">
            ShieldPilot Feature Claims (F1–F10)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every feature below is live, publicly accessible with pre-loaded synthetic data (<span className="font-mono">DhakaCloud Pay Ltd.</span>), and matches exact UI labels.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/demo-user"
            className="px-3.5 py-2 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
          >
            1-Click Demo User
          </Link>
          <Link
            href="/demo-admin"
            className="px-3.5 py-2 rounded-md text-xs font-semibold bg-[#0B1220] hover:bg-slate-800 text-white"
          >
            1-Click Demo Admin
          </Link>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Feature</th>
                <th className="py-3 px-4">Where</th>
                <th className="py-3 px-4">Do (Exact Action)</th>
                <th className="py-3 px-4">See (Visible Result)</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {FEATURE_CLAIMS.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/70 align-top">
                  <td className="py-3.5 px-4 font-mono font-bold text-[#0B1220] whitespace-nowrap">
                    {f.id}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-[#0B1220] min-w-[170px]">
                    {f.name}
                  </td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <Link
                      href={f.where}
                      className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-emerald-700 hover:text-emerald-900 underline underline-offset-2"
                    >
                      <span>{f.where}</span>
                      <ExternalLink className="h-3 w-3" />
                    </Link>
                    {f.secondaryWhere && (
                      <div className="mt-1">
                        <Link
                          href={f.secondaryWhere}
                          className="inline-flex items-center gap-1 font-mono text-xs text-slate-600 hover:text-[#0B1220] underline underline-offset-2"
                        >
                          <span>then {f.secondaryWhere}</span>
                          <ExternalLink className="h-3 w-3" />
                        </Link>
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 min-w-[220px]">{f.action}</td>
                  <td className="py-3.5 px-4 text-slate-700 min-w-[260px]">{f.see}</td>
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{f.status}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-slate-900 text-slate-200 rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
        <div>
          <strong className="text-white">Reset Workspace Between Tests:</strong> If you modify data during testing and want the initial synthetic seed state back, visit{" "}
          <Link href="/demo-admin" className="text-emerald-400 underline">/demo-admin</Link> and click{" "}
          <span className="font-mono text-white">Reset Synthetic Data</span> in <span className="font-mono">/admin</span> or <span className="font-mono">/data</span>.
        </div>
        <Link
          href="/audit"
          className="px-3.5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold shrink-0"
        >
          Open Audit &amp; 10-Case Evals
        </Link>
      </div>
    </div>
  );
}
