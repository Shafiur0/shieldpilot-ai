"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  LayoutDashboard,
  SearchCheck,
  FolderLock,
  FileText,
  ShieldAlert,
  Download,
  Compass,
  X,
} from "lucide-react";

const APP_TABS = [
  { href: "/app", label: "Readiness (F1)", icon: LayoutDashboard },
  { href: "/app/gaps", label: "AI Gap Scan (F2/F9)", icon: SearchCheck },
  { href: "/app/evidence", label: "Evidence Vault (F3/F4)", icon: FolderLock },
  { href: "/app/policies", label: "Policy Drafter (F5)", icon: FileText },
  { href: "/app/insurance", label: "Insurance Simulator (F7)", icon: ShieldAlert },
  { href: "/app/export", label: "Audit Pack (F8)", icon: Download },
];

const TOUR_STEPS = [
  {
    step: 1,
    title: "Cross-Framework Readiness (F1)",
    desc: "Toggle any of the 6 frameworks on /app to watch weighted readiness, knockout status, and deduplication multiplier recalculate live.",
    href: "/app",
  },
  {
    step: 2,
    title: "Cited Gap Scan & Refusal Guardrail (F2 & F9)",
    desc: "Run a SOC 2 Gap Scan with exact control citations, or ask about PCI-DSS 4.0 to see our zero-hallucination refusal.",
    href: "/app/gaps",
  },
  {
    step: 3,
    title: "Evidence Cross-Mapping & Freshness Sweep (F3 & F4)",
    desc: "Submit MFA Enforcement Export to satisfy 6 frameworks at once, and sweep the 112-day-old Quarterly Access Review to trigger auto-downgrade.",
    href: "/app/evidence",
  },
  {
    step: 4,
    title: "Human Approval Gate & 10-Case Evals (F5, F6, F10)",
    desc: "Generate a bilingual English/Bangla policy draft, approve it as Compliance Admin in /admin, then execute all 10 live evals in /audit.",
    href: "/audit",
  },
];

export function AppSubNav() {
  const pathname = usePathname();
  const [tourOpen, setTourOpen] = useState(true);
  const [tourStep, setTourStep] = useState(0);

  return (
    <div className="space-y-4 mb-6">
      <div className="bg-white border border-slate-200 rounded-lg p-2 flex flex-wrap items-center justify-between gap-2">
        <nav className="flex flex-wrap items-center gap-1" aria-label="Workspace Tabs">
          {APP_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = pathname === tab.href;
            return (
              <Link
                key={tab.href}
                href={tab.href}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-md text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#0B1220] text-white"
                    : "text-slate-700 hover:bg-slate-100 hover:text-[#0B1220]"
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </nav>

        {!tourOpen && (
          <button
            type="button"
            onClick={() => setTourOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-100 border border-slate-200"
          >
            <Compass className="h-3.5 w-3.5 text-emerald-700" />
            <span>Guided Tour</span>
          </button>
        )}
      </div>

      {tourOpen && (
        <div className="bg-slate-900 text-white rounded-lg border border-slate-800 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-bold font-mono">
              {TOUR_STEPS[tourStep].step}/4
            </span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-emerald-300 uppercase tracking-wider">
                Quick Guided Tour — {TOUR_STEPS[tourStep].title}
              </div>
              <p className="text-xs text-slate-200 mt-0.5">{TOUR_STEPS[tourStep].desc}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Link
              href={TOUR_STEPS[tourStep].href}
              className="px-2.5 py-1 rounded text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              Open Step
            </Link>
            <button
              type="button"
              onClick={() => setTourStep((s) => (s + 1) % TOUR_STEPS.length)}
              className="px-2.5 py-1 rounded text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100"
            >
              Next Tip
            </button>
            <button
              type="button"
              aria-label="Dismiss guided tour"
              onClick={() => setTourOpen(false)}
              className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
