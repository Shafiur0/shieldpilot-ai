import { NextResponse } from "next/server";
import { z } from "zod";
import { canPerformManagerAction, getActiveRole } from "@/lib/auth";
import { computeFullMetrics } from "@/lib/domain/formulas";
import { appendAuditLog, getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

const InsuranceToggleSchema = z.object({
  controlCode: z.enum(["INS-MFA-01", "INS-BKP-02", "INS-EDR-03", "INS-IRP-04"]),
  status: z.enum(["Verified", "Missing", "Expired", "In_Review"]),
});

export async function POST(req: Request) {
  try {
    const role = await getActiveRole();
    if (!canPerformManagerAction(role)) {
      return NextResponse.json(
        { error: "Forbidden: Viewer and External Auditor roles cannot modify knockout simulator state." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = InsuranceToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid knockout simulator payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const state = await getState();
    const nowIso = new Date().toISOString();
    const nextAssessments = state.assessments.map((a) =>
      a.control_code === parsed.data.controlCode
        ? {
            ...a,
            status: parsed.data.status,
            updated_at: nowIso,
          }
        : a
    );

    const saved = await saveState({
      ...state,
      assessments: nextAssessments,
    });

    const metrics = computeFullMetrics(saved);
    const finalState = await appendAuditLog(saved, {
      actor_type: "HUMAN",
      actor_role: role,
      action: "INSURANCE_KNOCKOUT_SIMULATED",
      target_ref: parsed.data.controlCode,
      citations: [parsed.data.controlCode],
      schema_valid: true,
      fallback_used: false,
      details_json: {
        controlCode: parsed.data.controlCode,
        newStatus: parsed.data.status,
        effectiveTier: metrics.insurance.effectiveTier,
        knockoutFailures: metrics.insurance.knockoutFailures,
      },
    });

    return NextResponse.json(
      {
        state: finalState,
        metrics,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to toggle insurance knockout", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
