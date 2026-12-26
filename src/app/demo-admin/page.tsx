"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Lock, ShieldCheck } from "lucide-react";

export default function DemoAdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function enterAsAdmin() {
    setLoading(true);
    try {
      await fetch("/api/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ role: "Compliance Admin" }),
      });
      router.push("/admin");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-semibold">
          <Lock className="h-3.5 w-3.5 text-emerald-400" />
          <span>One-Click Admin Entry — Human Approval Gate</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-[#0B1220]">
            Enter as Compliance Admin
          </h1>
          <p className="text-sm text-slate-600">
            Activates the <strong className="text-[#0B1220]">Compliance Admin</strong> role and opens the human governance console at <span className="font-mono text-xs">/admin</span> to review Pending Approvals (F6), adjust cadences, and manage synthetic data.
          </p>
        </div>

        <ul className="space-y-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-4">
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Approve Policy Drafts -&gt; status transitions to Published and appends an immutable entry to /audit.</span>
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Approve 90-day Compensating Controls (0.85 credit cap) and SoA N/A exclusions with written rationale.</span>
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Edit control cadences, toggle ePHI / SOC 2 Type I vs II scope, or reset synthetic demo records.</span>
          </li>
        </ul>

        <button
          type="button"
          disabled={loading}
          onClick={enterAsAdmin}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#0B1220] hover:bg-slate-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
        >
          <span>{loading ? "Activating Compliance Admin..." : "Launch Compliance Admin Console (/admin)"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
