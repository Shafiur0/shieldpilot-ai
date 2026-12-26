import { NextResponse } from "next/server";
import { getActiveRole } from "@/lib/auth";
import { executeTenCaseEvalSuite } from "@/lib/evals/suite";
import { appendAuditLog, getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const [state, role] = await Promise.all([getState(), getActiveRole()]);
    const evalRun = await executeTenCaseEvalSuite();

    const saved = await saveState({
      ...state,
      evalRuns: [evalRun, ...state.evalRuns].slice(0, 20),
    });

    const finalState = await appendAuditLog(saved, {
      actor_type: "SYSTEM",
      actor_role: role,
      action: "AI_EVAL_SUITE_EXECUTED",
      target_ref: evalRun.id,
      citations: ["SOC2-CC6.1", "SOC2-CC7.2", "INS-BKP-02", "INS-IRP-04"],
      schema_valid: true,
      fallback_used: true,
      details_json: {
        totalCases: evalRun.total_cases,
        passedCases: evalRun.passed_cases,
        citationAccuracyPct: evalRun.citation_accuracy_pct,
      },
    });

    return NextResponse.json(
      {
        evalRun,
        auditLogs: finalState.auditLogs.slice(0, 40),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Eval suite execution failed", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
