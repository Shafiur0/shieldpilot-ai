"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, ShieldCheck, UserCheck } from "lucide-react";

export default function DemoUserPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function enterAsManager() {
    setLoading(true);
    try {
      await fetch("/api/role", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
        body: JSON.stringify({ role: "Compliance Manager" }),
      });
      router.push("/app");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-16">
      <div className="bg-white border border-slate-200 rounded-xl p-8 shadow-sm space-y-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
          <UserCheck className="h-3.5 w-3.5" />
          <span>One-Click Demo Entry — Zero Login Wall</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-extrabold text-[#0B1220]">
            Enter as Compliance Manager
          </h1>
          <p className="text-sm text-slate-600">
            Activates the <strong className="text-[#0B1220]">Compliance Manager</strong> role for synthetic workspace <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">DhakaCloud Pay Ltd.</span> and opens the main dashboard at <span className="font-mono text-xs">/app</span>.
          </p>
        </div>

        <ul className="space-y-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-4">
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Allowed: Toggle frameworks (F1), run AI Gap Scans &amp; Refusals (F2/F9), upload evidence &amp; run freshness checks (F3/F4), draft bilingual policies (F5), simulate insurance knockouts (F7), export packs (F8).</span>
          </li>
          <li className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-amber-600 shrink-0" />
            <span>Restricted by RBAC: Cannot approve/publish policies or compensating controls (enforced server-side for Compliance Admin only).</span>
          </li>
        </ul>

        <button
          type="button"
          disabled={loading}
          onClick={enterAsManager}
          className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
        >
          <span>{loading ? "Activating Compliance Manager..." : "Launch Compliance Manager Workspace (/app)"}</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
