import { NextResponse } from "next/server";
import { z } from "zod";
import { canPerformManagerAction, getActiveRole } from "@/lib/auth";
import {
  calculateAgeDays,
  computeFullMetrics,
  evaluateEvidenceFreshness,
  resolveStrictestCadence,
} from "@/lib/domain/formulas";
import { EvidenceItem } from "@/lib/domain/types";
import { appendAuditLog, getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

const EvidenceCreateSchema = z.object({
  title: z.string().min(3).max(160),
  shared_group: z.string().min(2).max(64),
  artifact_type: z.string().min(2).max(80).default("System Config Export"),
  tool_stack: z.string().min(2).max(100).default("Keycloak SSO (Open-Source)"),
  collected_at: z.string().optional(),
  cadence_days: z.number().int().min(7).max(365).optional(),
  notes: z.string().max(400).default(""),
});

export async function POST(req: Request) {
  try {
    const role = await getActiveRole();
    if (!canPerformManagerAction(role)) {
      return NextResponse.json(
        { error: "Forbidden: Viewer and External Auditor roles cannot upload evidence." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = EvidenceCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid evidence payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const state = await getState();
    const linkedControls = state.controls.filter(
      (c) => c.shared_group === parsed.data.shared_group
    );
    if (linkedControls.length === 0) {
      return NextResponse.json(
        { error: `Unknown shared_group: ${parsed.data.shared_group}` },
        { status: 400 }
      );
    }

    const strictestCadence = resolveStrictestCadence(linkedControls);
    const effectiveCadence = parsed.data.cadence_days
      ? Math.min(parsed.data.cadence_days, strictestCadence)
      : strictestCadence;
    const collectedAt = parsed.data.collected_at || new Date().toISOString();
    const ageDays = calculateAgeDays(collectedAt);
    const freshness = evaluateEvidenceFreshness(ageDays, effectiveCadence);

    const newEvidence: EvidenceItem = {
      id: `ev-${Date.now()}`,
      org_id: state.organization.id,
      title: parsed.data.title,
      shared_group: parsed.data.shared_group,
      artifact_type: parsed.data.artifact_type,
      tool_stack: parsed.data.tool_stack,
      collected_at: collectedAt,
      cadence_days: effectiveCadence,
      status: freshness,
      owner_role: role,
      notes: parsed.data.notes || `Mapped to ${linkedControls.length} control(s) via ${parsed.data.shared_group}.`,
    };

    const linkedCodes = linkedControls.map((c) => c.control_code);
    const nowIso = new Date().toISOString();

    // Auto-satisfy all linked controls when evidence is Fresh or Expiring_Soon
    const nextAssessments = state.assessments.map((a) => {
      if (!linkedCodes.includes(a.control_code)) return a;
      if (freshness === "Fresh" || freshness === "Expiring_Soon") {
        return {
          ...a,
          status: "Verified" as const,
          approved_by: `${role} (Verified Evidence)`,
          updated_at: nowIso,
        };
      }
      return {
        ...a,
        status: "Expired" as const,
        updated_at: nowIso,
      };
    });

    const saved = await saveState({
      ...state,
      evidence: [newEvidence, ...state.evidence],
      assessments: nextAssessments,
    });

    const finalState = await appendAuditLog(saved, {
      actor_type: "HUMAN",
      actor_role: role,
      action: "EVIDENCE_SUBMITTED_CROSS_MAPPED",
      target_ref: newEvidence.id,
      citations: linkedCodes,
      schema_valid: true,
      fallback_used: false,
      details_json: {
        title: newEvidence.title,
        shared_group: newEvidence.shared_group,
        freshness,
        strictestCadenceDays: effectiveCadence,
        satisfiedControls: linkedCodes,
        toolStack: newEvidence.tool_stack,
      },
    });

    return NextResponse.json(
      {
        evidence: newEvidence,
        satisfiedControls: linkedCodes,
        state: finalState,
        metrics: computeFullMetrics(finalState),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to save evidence", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
