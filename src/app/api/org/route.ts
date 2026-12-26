import { NextResponse } from "next/server";
import { z } from "zod";
import { canPerformAdminAction, canPerformManagerAction, getActiveRole } from "@/lib/auth";
import { computeFullMetrics } from "@/lib/domain/formulas";
import { FRAMEWORKS } from "@/lib/domain/types";
import { appendAuditLog, getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

const OrgPatchSchema = z.object({
  active_frameworks: z.array(z.enum(FRAMEWORKS)).min(1).optional(),
  handles_ephi: z.boolean().optional(),
  soc2_type: z.enum(["Type I", "Type II"]).optional(),
  headcount: z.number().int().min(1).max(10000).optional(),
  controlCadenceUpdate: z
    .object({
      control_code: z.string().min(2),
      cadence_days: z.number().int().min(7).max(730),
    })
    .optional(),
});

export async function PATCH(req: Request) {
  try {
    const role = await getActiveRole();
    const body = await req.json();
    const parsed = OrgPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid organization update payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (parsed.data.controlCadenceUpdate && !canPerformAdminAction(role)) {
      return NextResponse.json(
        { error: "Forbidden: Only Compliance Admin can edit control review cadences." },
        { status: 403 }
      );
    }

    if (!canPerformManagerAction(role)) {
      return NextResponse.json(
        { error: "Forbidden: Viewer and External Auditor roles are read-only." },
        { status: 403 }
      );
    }

    const state = await getState();
    const nextOrg = {
      ...state.organization,
      ...(parsed.data.active_frameworks
        ? { active_frameworks: parsed.data.active_frameworks }
        : {}),
      ...(typeof parsed.data.handles_ephi === "boolean"
        ? { handles_ephi: parsed.data.handles_ephi }
        : {}),
      ...(parsed.data.soc2_type ? { soc2_type: parsed.data.soc2_type } : {}),
      ...(parsed.data.headcount ? { headcount: parsed.data.headcount } : {}),
    };

    let nextControls = state.controls;
    if (parsed.data.controlCadenceUpdate) {
      const { control_code, cadence_days } = parsed.data.controlCadenceUpdate;
      const found = state.controls.some((c) => c.control_code === control_code);
      if (!found) {
        return NextResponse.json(
          { error: `Control ${control_code} not found` },
          { status: 404 }
        );
      }
      nextControls = state.controls.map((c) =>
        c.control_code === control_code ? { ...c, cadence_days } : c
      );
    }

    const saved = await saveState({
      ...state,
      organization: nextOrg,
      controls: nextControls,
    });

    const finalState = await appendAuditLog(saved, {
      actor_type: "HUMAN",
      actor_role: role,
      action: parsed.data.controlCadenceUpdate
        ? "CONTROL_CADENCE_UPDATED"
        : "ORG_SCOPE_UPDATED",
      target_ref: parsed.data.controlCadenceUpdate?.control_code ?? nextOrg.id,
      citations: parsed.data.controlCadenceUpdate
        ? [parsed.data.controlCadenceUpdate.control_code]
        : [],
      schema_valid: true,
      fallback_used: false,
      details_json: parsed.data as Record<string, unknown>,
    });

    return NextResponse.json(
      {
        state: finalState,
        metrics: computeFullMetrics(finalState),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to update organization scope", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
