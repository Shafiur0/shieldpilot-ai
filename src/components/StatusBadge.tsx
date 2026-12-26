import React from "react";

const STYLES: Record<string, string> = {
  Verified: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  Fresh: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  Published: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  Approved: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  Preferred: "bg-emerald-500/15 text-emerald-300 border-emerald-500/40",
  "AUDITOR-READY": "bg-emerald-500/20 text-emerald-200 border-emerald-400/50",
  Compensating_Approved: "bg-teal-500/15 text-teal-300 border-teal-500/40",
  Standard: "bg-sky-500/15 text-sky-300 border-sky-500/40",
  In_Review: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  Expiring_Soon: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  Pending: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  "Pending Human Approval": "bg-amber-500/15 text-amber-300 border-amber-500/40",
  "PRE-AUDIT GAP PACK": "bg-amber-500/20 text-amber-200 border-amber-400/50",
  Expired: "bg-red-500/15 text-red-300 border-red-500/45",
  Missing: "bg-red-500/15 text-red-300 border-red-500/45",
  Rejected: "bg-red-500/15 text-red-300 border-red-500/45",
  "Surcharge Risk": "bg-red-500/20 text-red-200 border-red-400/55",
  "Decline Risk": "bg-red-600/25 text-red-200 border-red-400/60",
  Critical: "bg-red-500/15 text-red-300 border-red-500/45",
  High: "bg-amber-500/15 text-amber-300 border-amber-500/40",
  Medium: "bg-slate-700/60 text-slate-200 border-slate-600",
  "N/A": "bg-slate-800 text-slate-300 border-slate-600",
};

export function StatusBadge({ status }: { status: string }) {
  const cls = STYLES[status] ?? "bg-slate-800 text-slate-200 border-slate-600";
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
