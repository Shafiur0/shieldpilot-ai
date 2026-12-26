import Link from "next/link";
import { Globe2, TrendingUp, DollarSign, MapPin, ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

const YEARLY_PROJECTIONS = [
  {
    year: "Year 1 (Projection)",
    starter: "120 ($0.288M)",
    growth: "20 ($0.120M)",
    partners: "4 ($0.100M)",
    accounts: "144",
    arr: "US$0.508M",
  },
  {
    year: "Year 2 (Projection)",
    starter: "900 ($2.160M)",
    growth: "220 ($1.320M)",
    partners: "25 ($0.625M)",
    accounts: "1,145",
    arr: "US$4.105M",
  },
  {
    year: "Year 3 (Projection)",
    starter: "3,500 ($8.400M)",
    growth: "1,100 ($6.600M)",
    partners: "120 ($3.000M)",
    accounts: "4,720",
    arr: "US$18.000M",
  },
  {
    year: "Year 4 (Projection)",
    starter: "9,000 ($21.600M)",
    growth: "3,400 ($20.400M)",
    partners: "360 ($9.000M)",
    accounts: "12,760",
    arr: "US$51.000M",
  },
  {
    year: "Year 5 (Projection)",
    starter: "15,000 ($36.00M)",
    growth: "7,000 ($42.00M)",
    partners: "880 ($22.00M)",
    accounts: "22,880",
    arr: "US$100.00M",
  },
];

export default function PitchDeckPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="bg-[#0B1220] text-white rounded-2xl p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-emerald-400 uppercase">
            <TrendingUp className="h-4 w-4" />
            <span>Business Model &amp; Expansion — All Figures Explicitly Labeled &ldquo;Projection&rdquo;</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            ShieldPilot: Reasoned Path to US$100M ARR in Year 5 (Projection)
          </h1>
          <p className="text-sm text-slate-300">
            Zero invented customers or revenue. Every pricing tier, unit cost, account ramp, and expansion milestone below is a transparent business projection starting in Dhaka, Bangladesh and scaling globally to the US, UK, and Singapore.
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 shrink-0 text-right">
          <div className="text-xs font-mono text-emerald-400 uppercase">Year 5 Target (Projection)</div>
          <div className="font-mono text-3xl font-extrabold text-white tabular-nums mt-1">
            US$100.00M
          </div>
          <div className="text-xs text-slate-400 mt-1">
            22,880 accounts • 85.7% blended Gross Margin (Projection)
          </div>
        </div>
      </div>

      {/* Unit Economics (Projection) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <DollarSign className="h-5 w-5 text-emerald-700" />
          <h2 className="text-lg font-extrabold text-[#0B1220]">
            Unit Economics by Customer Tier (Projection)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="text-xs font-mono font-bold text-slate-500 uppercase">Tier 1 • Projection</div>
            <h3 className="font-bold text-base text-[#0B1220]">Starter SMB (15–50 Staff)</h3>
            <div className="font-mono text-2xl font-extrabold text-[#0B1220] tabular-nums">
              US$2,400 / yr
            </div>
            <p className="text-xs text-slate-600">
              2 active frameworks + Cyber Insurance Knockout Shield + Evidence Vault.
            </p>
            <div className="pt-2 border-t border-slate-100 text-xs font-mono flex justify-between text-slate-700">
              <span>Cost to serve: US$384/yr</span>
              <span className="font-bold text-emerald-700">84% GM (Projection)</span>
            </div>
          </div>

          <div className="bg-white border-2 border-[#0B1220] rounded-xl p-5 space-y-2">
            <div className="text-xs font-mono font-bold text-emerald-700 uppercase">Tier 2 • Projection</div>
            <h3 className="font-bold text-base text-[#0B1220]">Growth SMB (51–150 Staff)</h3>
            <div className="font-mono text-2xl font-extrabold text-[#0B1220] tabular-nums">
              US$6,000 / yr
            </div>
            <p className="text-xs text-slate-600">
              All 6 frameworks, AI Policy Drafter (EN + Bangla), Admin Approvals, &amp; Auditor Readiness Pack.
            </p>
            <div className="pt-2 border-t border-slate-100 text-xs font-mono flex justify-between text-slate-700">
              <span>Cost to serve: US$840/yr</span>
              <span className="font-bold text-emerald-700">86% GM (Projection)</span>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="text-xs font-mono font-bold text-slate-500 uppercase">Tier 3 • Projection</div>
            <h3 className="font-bold text-base text-[#0B1220]">MSP / vCISO Partner (Up to 25 SMBs)</h3>
            <div className="font-mono text-2xl font-extrabold text-[#0B1220] tabular-nums">
              US$25,000 / yr
            </div>
            <p className="text-xs text-slate-600">
              Multi-tenant vCISO console, white-label Auditor Packs, and regional residency controls.
            </p>
            <div className="pt-2 border-t border-slate-100 text-xs font-mono flex justify-between text-slate-700">
              <span>Cost to serve: US$3,000/yr</span>
              <span className="font-bold text-emerald-700">88% GM (Projection)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Year 1 to Year 5 Arithmetic Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-base text-[#0B1220]">
            Year 1–5 Revenue Arithmetic Reaching US$100M (All Figures: Projection)
          </h2>
          <span className="text-xs font-mono text-slate-600">
            Y5 Cost to Serve: US$14.28M ($5.76M + $5.88M + $2.64M) | Gross Profit: US$85.72M (85.7% GM) — Projection
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                <th className="py-3 px-4">Period</th>
                <th className="py-3 px-4">Starter ($2,400/yr)</th>
                <th className="py-3 px-4">Growth ($6,000/yr)</th>
                <th className="py-3 px-4">MSP Partners ($25,000/yr)</th>
                <th className="py-3 px-4">Total Accounts</th>
                <th className="py-3 px-4">Annual Revenue (Projection)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              {YEARLY_PROJECTIONS.map((row) => (
                <tr key={row.year} className={row.year.startsWith("Year 5") ? "bg-emerald-50/70 font-bold" : ""}>
                  <td className="py-3 px-4 font-sans font-bold text-[#0B1220]">{row.year}</td>
                  <td className="py-3 px-4 text-slate-700">{row.starter}</td>
                  <td className="py-3 px-4 text-slate-700">{row.growth}</td>
                  <td className="py-3 px-4 text-slate-700">{row.partners}</td>
                  <td className="py-3 px-4 text-[#0B1220]">{row.accounts}</td>
                  <td className="py-3 px-4 text-emerald-800 font-extrabold">{row.arr}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Local -> National -> Global Rollout */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Globe2 className="h-5 w-5 text-[#0B1220]" />
          <h2 className="text-lg font-extrabold text-[#0B1220]">
            Deploy Locally, Expand Globally (Rollout Plan / Projection)
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-emerald-700 uppercase">
              <MapPin className="h-3.5 w-3.5" />
              <span>Phase 1 — Local Launch (Months 1–9 • Projection)</span>
            </div>
            <h3 className="font-bold text-base text-[#0B1220]">Dhaka, Bangladesh (50 BASIS Export SMBs)</h3>
            <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
              <li><strong>Hubs:</strong> Karwan Bazar, Banani, Gulshan, Uttara B2B SaaS, FinTech &amp; IT/BPO exporters.</li>
              <li><strong>Localization:</strong> English audit packs + Bangla executive summaries; low-bandwidth offline-tolerant drafts.</li>
              <li><strong>Payments &amp; Law:</strong> BDT (SSLCommerz / bKash Business) + USD export billing; Bangladesh Bank ICT Guidelines v4.0.</li>
              <li><strong>Data Residency:</strong> <span className="font-mono">ap-southeast-1</span> (Singapore).</li>
            </ul>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#0B1220] uppercase">
              <MapPin className="h-3.5 w-3.5" />
              <span>Phase 2 — National Scale (Months 10–18 • Projection)</span>
            </div>
            <h3 className="font-bold text-base text-[#0B1220]">All 8 Divisions of Bangladesh</h3>
            <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
              <li><strong>Coverage:</strong> Chattogram, Sylhet, Rajshahi, Khulna, Barishal, Rangpur, Mymensingh, and national Hi-Tech Parks.</li>
              <li><strong>Channel:</strong> Local ISO/CPA audit firms and MSP/vCISO partners with full Bangla onboarding kits.</li>
              <li><strong>Regulatory Alignment:</strong> National Personal Data Protection framework alignment + export buyer security questionnaires.</li>
            </ul>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 font-bold text-sm text-[#0B1220]">
            Phase 3 — Global Expansion: First 3 Named Countries (Years 2–5 • Projection)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600 uppercase">
                  <th className="py-2.5 px-4">Country</th>
                  <th className="py-2.5 px-4">Language</th>
                  <th className="py-2.5 px-4">Currency &amp; Billing</th>
                  <th className="py-2.5 px-4">Laws &amp; Frameworks</th>
                  <th className="py-2.5 px-4">Data Residency &amp; Infra</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs">
                <tr>
                  <td className="py-3 px-4 font-bold text-[#0B1220]">1. United States</td>
                  <td className="py-3 px-4">English (AICPA phrasing)</td>
                  <td className="py-3 px-4 font-mono">USD (Stripe / ACH)</td>
                  <td className="py-3 px-4">SOC 2, HIPAA, CMMC 2.0, CCPA-CPRA</td>
                  <td className="py-3 px-4 font-mono">us-east-1 • Multi-AZ CPA partner portal</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-[#0B1220]">2. United Kingdom</td>
                  <td className="py-3 px-4">English (UK / ICO phrasing)</td>
                  <td className="py-3 px-4 font-mono">GBP (Stripe / BACS)</td>
                  <td className="py-3 px-4">UK GDPR, Cyber Essentials Plus, ISO 27001:2022</td>
                  <td className="py-3 px-4 font-mono">eu-west-2 (London) • UK-sovereign backup buckets</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-[#0B1220]">3. Singapore</td>
                  <td className="py-3 px-4">English (+ Mandarin / Malay summaries)</td>
                  <td className="py-3 px-4 font-mono">SGD (Stripe / PayNow Corporate)</td>
                  <td className="py-3 px-4">PDPA, MAS TRM, CSA Cyber Trust Mark</td>
                  <td className="py-3 px-4 font-mono">ap-southeast-1 • APAC MSP console</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-4 bg-slate-100 border border-slate-200 rounded-xl p-5 text-xs">
        <div className="flex items-center gap-2 text-slate-700">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          <span>See our ready-to-publish Launch Post, 4-Channel GTM Plan, and First-100-Customers Plan on the landing page.</span>
        </div>
        <Link href="/" className="font-semibold text-[#0B1220] underline">
          View Launch Kit on / -&gt;
        </Link>
      </div>
    </div>
  );
}
