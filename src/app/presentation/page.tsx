"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";

const SLIDES = [
  {
    num: 1,
    tag: "THE PROBLEM",
    title: "Enterprise Deals Stall 4–7 Months on Compliance Spreadsheets",
    bullets: [
      "15–150 staff B2B SaaS, FinTech & IT/BPO SMBs (starting with Dhaka BASIS export firms selling to US/UK/SG buyers) lose US$50K–US$250K ACV deals waiting on SOC 2, ISO 27001, HIPAA, GDPR, CMMC 2.0, and Cyber Insurance proofs.",
      "Manual tracking burns 180–240 engineering hours and US$25K–US$60K in consultant fees per audit.",
      "38% of SMB cyber-insurance renewals face 20–40% surcharges or exclusions from missing MFA, 3-2-1-1-0 backups, EDR, or IR proof.",
    ],
    metric: "Target: 210h -> <=35h audit prep | 58% -> >=92% first-pass acceptance",
  },
  {
    num: 2,
    tag: "WHY AI IS REQUIRED",
    title: "Static Checklists Cannot Cross-Map Messy SMB Evidence",
    bullets: [
      "SMBs run lean, mixed stacks (Keycloak, Wazuh, WireGuard, AWS, Supabase, GitHub) rather than uniform enterprise suites.",
      "ShieldPilot retrieves exact clauses across 18 stored controls, diagnoses cited gaps, drafts org-tailored policies (English + Bangla summaries), and answers underwriter questions in minutes.",
      "Vendor-neutral parity gives open-source SMB tools full 1.0 Verified credit identical to Okta/CrowdStrike.",
    ],
    metric: "1 MFA artifact -> 6 frameworks satisfied automatically",
  },
  {
    num: 3,
    tag: "DOMAIN ENGINE",
    title: "Exact Practitioner Math & Edge-Case Governance",
    bullets: [
      "Weighted Readiness %: Critical=3, High=2, Medium=1; Verified=1.0, Compensating=0.85, In_Review=0.4, Expired=0.2, Missing=0.0.",
      "Freshness Engine auto-downgrades expired artifacts (>cadence_days) and spawns High-priority remediation tasks.",
      "Strictest Cadence Rule: on conflicting cadences (SOC 2 90d vs ISO/Insurance 365d), 90d always governs.",
    ],
    metric: "AUDITOR-READY Gate: >=85% + 0 expired + 0 knockouts + 0 pending approvals",
  },
  {
    num: 4,
    tag: "AI HARNESS ENGINEERING",
    title: "3 Strictly Scoped Agents + Refusal & Human Approval Gates",
    bullets: [
      "Agent 1 (Gap Assessor): Read-only, 600 tokens / 10s cap, Zod-validated; refuses PCI-DSS 4.0 / FedRAMP with exact message and 0 fabricated citations.",
      "Agent 2 (Policy Drafter): Draft-only (hard-blocked from Published), English + Bangla executive summaries.",
      "Agent 3 (Insurance & Audit Readiness): Simulates 4 underwriter knockouts and compiles downloadable Markdown + JSON packs.",
    ],
    metric: "Hybrid LLM -> Deterministic Fallback + Immutable /audit Log",
  },
  {
    num: 5,
    tag: "LIVE VERIFIABLE PRODUCT",
    title: "10 Testable Features (F1–F10) With Zero Login Wall",
    bullets: [
      "F1–F4: Live framework toggles, cited SOC 2 gap scan, 6-framework MFA cross-mapping, and 112d expired evidence auto-downgrade.",
      "F5–F7: Bilingual Policy Drafter, Human Admin Approval Queue (/demo-admin -> /admin), and Cyber Insurance Knockout Simulator.",
      "F8–F10: Downloadable Audit Pack export, PCI-DSS 4.0 refusal guardrail, and executable 10-case AI Eval Suite in /audit.",
    ],
    metric: "12 Public Routes • Mobile (390px) & Desktop (1280px+)",
  },
  {
    num: 6,
    tag: "SECURITY & SOVEREIGNTY",
    title: "Enterprise Governance Built In From Day One",
    bullets: [
      "9 relational Postgres tables with Row-Level Security (RLS) enabled on every table; default ap-southeast-1 residency with us-east-1 & eu-west-2 options.",
      "Server-side RBAC (Admin, Manager, Viewer, External Auditor), Zod validation, security headers, and prompt-injection blocking (HTTP 400).",
      "Full data portability (JSON export), hard-delete/reset, synthetic data notice, and explicit Known Limits.",
    ],
    metric: "3y Evidence Retention • 7y Audit Log Retention • Zero Real PII",
  },
  {
    num: 7,
    tag: "SCALE & MONETIZATION (PROJECTION)",
    title: "Clear Arithmetic Path to US$100M ARR in Year 5 (Projection)",
    bullets: [
      "Pricing (Projection): Starter SMB $2,400/yr (84% GM), Growth SMB $6,000/yr (86% GM), MSP/vCISO Partner $25,000/yr (88% GM).",
      "Y5 Projection: 15,000 Starter ($36M) + 7,000 Growth ($42M) + 880 Partners ($22M) = 22,880 accounts -> US$100.00M ARR.",
      "Y5 Cost to Serve: US$14.28M -> Gross Profit US$85.72M (85.7% blended GM).",
    ],
    metric: "Y1 $0.508M -> Y2 $4.105M -> Y3 $18M -> Y4 $51M -> Y5 $100M (Projection)",
  },
  {
    num: 8,
    tag: "LOCAL -> NATIONAL -> GLOBAL",
    title: "Start in Dhaka, Expand Across Bangladesh, Win US / UK / Singapore",
    bullets: [
      "Local (M1–9): 50 Dhaka BASIS export SMBs (Karwan Bazar, Banani, Gulshan, Uttara) — Bangla summaries, BDT (SSLCommerz/bKash Business) + USD billing.",
      "National (M10–18): All 8 divisions of Bangladesh via local audit/MSP partners and Hi-Tech Parks.",
      "Global (Y2–5): United States (USD, SOC 2/HIPAA/CMMC, us-east-1), United Kingdom (GBP, UK GDPR/CE+, eu-west-2), Singapore (SGD, PDPA/MAS TRM, ap-southeast-1).",
    ],
    metric: "Ready to explore live at /app, /features, /pitchdeck & /audit",
  },
];

export default function PresentationPage() {
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") setIdx((i) => Math.min(SLIDES.length - 1, i + 1));
      if (e.key === "ArrowLeft") setIdx((i) => Math.max(0, i - 1));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const slide = SLIDES[idx];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
            Interactive 8-Slide Walkthrough (Use Arrow Keys or Buttons)
          </div>
          <h1 className="text-2xl font-extrabold text-[#0B1220]">ShieldPilot Product Presentation</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/pitchdeck"
            className="px-3 py-1.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-[#0B1220]"
          >
            Full Pitch Deck
          </Link>
          <Link
            href="/demo-user"
            className="px-3 py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
          >
            Launch Live App
          </Link>
        </div>
      </div>

      {/* Active Slide Card */}
      <div className="bg-[#0B1220] text-white rounded-2xl border border-slate-800 p-8 sm:p-12 min-h-[400px] flex flex-col justify-between shadow-lg">
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>{slide.tag}</span>
            </span>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              Slide {slide.num} / {SLIDES.length}
            </span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            {slide.title}
          </h2>

          <ul className="space-y-3.5 text-sm sm:text-base text-slate-200">
            {slide.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-2 h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                <span className="leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 pt-5 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="font-mono text-xs sm:text-sm font-semibold text-emerald-400">
            {slide.metric}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-xs font-semibold text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              disabled={idx === SLIDES.length - 1}
              onClick={() => setIdx((i) => Math.min(SLIDES.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-xs font-semibold text-white"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Slide Selector Strip */}
      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
        {SLIDES.map((s, i) => (
          <button
            key={s.num}
            type="button"
            onClick={() => setIdx(i)}
            className={`px-2 py-2 rounded-lg border text-xs font-mono font-bold transition-colors ${
              i === idx
                ? "bg-[#0B1220] text-white border-[#0B1220]"
                : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
            }`}
          >
            0{s.num}
          </button>
        ))}
      </div>
    </div>
  );
}
