import Link from "next/link";
import {
  ShieldCheck,
  ArrowRight,
  Clock,
  Layers,
  Lock,
  CheckCircle2,
  Megaphone,
  Target,
  Rocket,
  Building2,
} from "lucide-react";
import { computeFullMetrics } from "@/lib/domain/formulas";
import { getState } from "@/lib/store";
import { StatusBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const state = await getState();
  const metrics = computeFullMetrics(state);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-[#0B1220] text-white border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>AI SMB Cybersecurity Compliance Copilot — Public Demo (Zero Login Wall)</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                Close Enterprise Deals &amp; Cyber Insurance in 3 Weeks — Not 4 Months.
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-2xl leading-relaxed">
                <strong className="text-white">One-Line Value Prop:</strong> ShieldPilot cross-maps one SMB security artifact across SOC 2, ISO 27001:2022, HIPAA, GDPR, CMMC 2.0, and Cyber Insurance — with citation-grounded AI gap scans, bilingual English + Bangla policy drafts, and mandatory human approval gates.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Link
                  href="/demo-user"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition-colors"
                >
                  <span>Enter 1-Click Demo (Compliance Manager)</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/demo-admin"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-semibold text-sm transition-colors"
                >
                  <Lock className="h-4 w-4 text-emerald-400" />
                  <span>Enter Admin Queue (/demo-admin)</span>
                </Link>
                <Link
                  href="/features"
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-md bg-white/5 hover:bg-white/10 border border-slate-700 text-slate-200 font-semibold text-sm transition-colors"
                >
                  <span>Inspect F1–F10 Claims</span>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800 text-xs sm:text-sm">
                <div>
                  <div className="font-mono text-xl sm:text-2xl font-bold text-emerald-400 tabular-nums">
                    210h -&gt; &lt;=35h
                  </div>
                  <div className="text-slate-400 mt-0.5">Target audit prep time</div>
                </div>
                <div>
                  <div className="font-mono text-xl sm:text-2xl font-bold text-emerald-400 tabular-nums">
                    58% -&gt; &gt;=92%
                  </div>
                  <div className="text-slate-400 mt-0.5">First-pass evidence acceptance</div>
                </div>
                <div>
                  <div className="font-mono text-xl sm:text-2xl font-bold text-emerald-400 tabular-nums">
                    14d -&gt; &lt;2h
                  </div>
                  <div className="text-slate-400 mt-0.5">Cyber insurance turnaround</div>
                </div>
              </div>
            </div>

            {/* Live Workspace Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-slate-900 border border-slate-700 rounded-xl p-6 space-y-5 shadow-xl">
                <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-4">
                  <div>
                    <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
                      Live Synthetic Workspace
                    </div>
                    <div className="text-lg font-bold text-white mt-0.5">
                      {state.organization.name}
                    </div>
                    <div className="text-xs text-slate-400">
                      {state.organization.headcount} staff • {state.organization.industry}
                    </div>
                  </div>
                  <StatusBadge status={metrics.auditPackStatus} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-[#0B1220] border border-slate-800 rounded-lg p-3.5">
                    <div className="text-xs text-slate-400">Weighted Readiness</div>
                    <div className="text-2xl font-mono font-bold text-white tabular-nums mt-1">
                      {metrics.overall.readinessPct}%
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {metrics.overall.verifiedCount}/{metrics.overall.activeControlCount} controls verified
                    </div>
                  </div>
                  <div className="bg-[#0B1220] border border-slate-800 rounded-lg p-3.5">
                    <div className="text-xs text-slate-400">Insurance Tier</div>
                    <div className="mt-1.5">
                      <StatusBadge status={metrics.insurance.effectiveTier} />
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1.5">
                      {metrics.insurance.knockoutFailures.length} knockout failure(s)
                    </div>
                  </div>
                  <div className="bg-[#0B1220] border border-slate-800 rounded-lg p-3.5">
                    <div className="text-xs text-slate-400">Deduplication Multiplier</div>
                    <div className="text-2xl font-mono font-bold text-emerald-400 tabular-nums mt-1">
                      {metrics.dedup.multiplier}x
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">Controls per verified artifact</div>
                  </div>
                  <div className="bg-[#0B1220] border border-slate-800 rounded-lg p-3.5">
                    <div className="text-xs text-slate-400">Est. Hours Saved</div>
                    <div className="text-2xl font-mono font-bold text-white tabular-nums mt-1">
                      {metrics.estHoursSaved}h
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">vs 210h manual spreadsheet baseline</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 text-xs">
                  <span className="text-slate-400">
                    Stack: Keycloak + Wazuh + AWS/Supabase (Vendor-Neutral 1.0 Credit)
                  </span>
                  <Link href="/app" className="text-emerald-400 hover:text-emerald-300 font-semibold whitespace-nowrap ml-2">
                    Open Dashboard -&gt;
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Capabilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5">
            <Layers className="h-6 w-6 text-[#0B1220]" />
            <h2 className="font-bold text-base">Collect Once, Satisfy Six Frameworks</h2>
            <p className="text-sm text-slate-600">
              One <span className="font-mono text-xs bg-slate-100 px-1 py-0.5 rounded">mfa_enforcement</span> artifact satisfies SOC 2, ISO 27001:2022, HIPAA, GDPR, CMMC 2.0, and Cyber Insurance simultaneously under the strictest 90-day cadence.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5">
            <CheckCircle2 className="h-6 w-6 text-emerald-700" />
            <h2 className="font-bold text-base">Refusal-Safe AI + Human Approval Gates</h2>
            <p className="text-sm text-slate-600">
              Every AI gap scan validates against Zod schemas and 18 loaded controls. Out-of-scope queries (PCI-DSS 4.0) refuse cleanly with 0 fabricated citations, and AI can never auto-publish policies.
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2.5">
            <Clock className="h-6 w-6 text-amber-600" />
            <h2 className="font-bold text-base">Stale Evidence &amp; Insurance Knockout Shield</h2>
            <p className="text-sm text-slate-600">
              Automatic freshness checks downgrade expired proof before auditors catch it, while the Cyber Insurance simulator protects renewals from 20–40% knockout surcharges.
            </p>
          </div>
        </div>
      </section>

      {/* Launch & Marketing Kit (Section 10) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="text-xs font-mono font-semibold uppercase tracking-wider text-emerald-700">
              Go-To-Market Launch Kit (Plan &amp; Projection — Zero Invented Customers)
            </div>
            <h2 className="text-2xl font-extrabold text-[#0B1220] mt-1">
              Ready-to-Publish Launch Kit &amp; First-100-Customers Plan
            </h2>
          </div>
          <Link
            href="/pitchdeck"
            className="text-sm font-semibold text-[#0B1220] hover:underline inline-flex items-center gap-1"
          >
            <span>See Year 1–5 Path to US$100M (Projection)</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Ready-to-Publish Launch Post */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-[#0B1220]" />
              <h3 className="font-bold text-base">
                Ready-to-Publish Launch Post (LinkedIn / BASIS / Product Hunt)
              </h3>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700 space-y-3 leading-relaxed">
              <p className="font-semibold text-[#0B1220]">
                Enterprise deals shouldn&apos;t stall 4–7 months waiting for spreadsheets. Today we&apos;re launching ShieldPilot — the AI SMB Cybersecurity Compliance Copilot built for 15–150 person software &amp; FinTech teams.
              </p>
              <p>
                Starting with Dhaka&apos;s BASIS export software teams selling into the US, UK, and Singapore: upload one verified artifact (like your Keycloak MFA export or Wazuh EDR report) and automatically map it across SOC 2, ISO 27001:2022, HIPAA, GDPR, CMMC 2.0, and Cyber Insurance knockouts.
              </p>
              <p>
                Zero black-box hallucinations: every gap cites an exact control clause, out-of-scope queries refuse safely, policy drafts include plain-language Bangla executive summaries, and a human Admin approves every publish gate.
              </p>
              <p className="font-mono text-xs text-slate-500">
                #SOC2 #ISO27001 #CyberInsurance #BASIS #DhakaTech #SMBCompliance #AI
              </p>
            </div>
          </div>

          {/* 4-Channel GTM Plan */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-emerald-700" />
              <h3 className="font-bold text-base">4-Channel Go-To-Market Plan (Launch Plan)</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/70">
                <div className="font-bold text-[#0B1220]">1. CPA &amp; ISO Auditor Referrals</div>
                <p className="text-xs text-slate-600 mt-1">
                  Partner with SOC 2 CPAs and ISO 27001 registrars who lose margin chasing messy client spreadsheets; share clean Auditor Readiness Packs.
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/70">
                <div className="font-bold text-[#0B1220]">2. Cyber-Insurance Broker Co-Marketing</div>
                <p className="text-xs text-slate-600 mt-1">
                  Co-brand the 4-Knockout Simulator with SMB cyber brokers so renewal applicants fix MFA, 3-2-1-1-0 backups, EDR, and IR gaps before underwriting.
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/70">
                <div className="font-bold text-[#0B1220]">3. Dhaka BASIS &amp; CTO Workshops</div>
                <p className="text-xs text-slate-600 mt-1">
                  Run hands-on &ldquo;SOC 2 in 3 Weeks&rdquo; clinics in Karwan Bazar, Banani, Gulshan, and Uttara for export SaaS and FinTech engineering leaders.
                </p>
              </div>
              <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50/70">
                <div className="font-bold text-[#0B1220]">4. Free Readiness Calculator Lead Magnet</div>
                <p className="text-xs text-slate-600 mt-1">
                  Public zero-login Cyber-Insurance Knockout &amp; SOC 2 Readiness Calculator driving inbound self-serve conversions across Dhaka, US, UK, and Singapore.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* First-100-Customers Execution Plan */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Rocket className="h-5 w-5 text-[#0B1220]" />
              <h3 className="font-bold text-base">
                First-100-Customers Acquisition Roadmap (16-Week Launch Plan / Projection)
              </h3>
            </div>
            <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-100 text-slate-700 border border-slate-200">
              Target Plan Only — Zero Invented Customers
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-700">WEEKS 1–4</span>
                <Building2 className="h-4 w-4 text-slate-400" />
              </div>
              <div className="font-bold text-base mt-1">15 Dhaka BASIS Founders</div>
              <p className="text-xs text-slate-600 mt-1.5">
                Direct founder-led onboarding across Karwan Bazar, Banani, Gulshan, and Uttara B2B export firms facing active US/UK buyer security questionnaires.
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-700">WEEKS 5–8</span>
                <Building2 className="h-4 w-4 text-slate-400" />
              </div>
              <div className="font-bold text-base mt-1">35 SMBs via 3 Local vCISO Partners</div>
              <p className="text-xs text-slate-600 mt-1.5">
                Equip 3 Bangladesh MSP/vCISO consultancies with multi-tenant workspaces, Bangla executive summaries, and BDT (SSLCommerz/bKash Business) billing.
              </p>
            </div>
            <div className="border border-slate-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-700">WEEKS 9–16</span>
                <Building2 className="h-4 w-4 text-slate-400" />
              </div>
              <div className="font-bold text-base mt-1">50 US / UK / Singapore SMBs</div>
              <p className="text-xs text-slate-600 mt-1.5">
                Convert inbound Cyber-Insurance Knockout Calculator users and CPA/MSP partner referrals in the US (USD), UK (GBP), and Singapore (SGD).
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
