import React from "react";

const STYLES: Record<string, string> = {
  Verified: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Fresh: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Published: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Approved: "bg-emerald-50 text-emerald-800 border-emerald-200",
  Preferred: "bg-emerald-50 text-emerald-800 border-emerald-200",
  "AUDITOR-READY": "bg-emerald-50 text-emerald-800 border-emerald-300",
  Compensating_Approved: "bg-teal-50 text-teal-800 border-teal-200",
  Standard: "bg-sky-50 text-sky-800 border-sky-200",
  In_Review: "bg-amber-50 text-amber-800 border-amber-200",
  Expiring_Soon: "bg-amber-50 text-amber-800 border-amber-200",
  Pending: "bg-amber-50 text-amber-800 border-amber-200",
  "Pending Human Approval": "bg-amber-50 text-amber-800 border-amber-200",
  "PRE-AUDIT GAP PACK": "bg-amber-50 text-amber-900 border-amber-300",
  Expired: "bg-red-50 text-red-800 border-red-200",
  Missing: "bg-red-50 text-red-800 border-red-200",
  Rejected: "bg-red-50 text-red-800 border-red-200",
  "Surcharge Risk": "bg-red-50 text-red-800 border-red-300",
  "Decline Risk": "bg-red-100 text-red-900 border-red-300",
  Critical: "bg-red-50 text-red-800 border-red-200",
  High: "bg-amber-50 text-amber-800 border-amber-200",
  Medium: "bg-slate-100 text-slate-700 border-slate-200",
  "N/A": "bg-slate-100 text-slate-600 border-slate-200",
};

export function StatusBadge({ status }: { status: string }) {
  const cls = STYLES[status] ?? "bg-slate-100 text-slate-700 border-slate-200";
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold border whitespace-nowrap ${cls}`}
    >
      {status}
    </span>
  );
}
