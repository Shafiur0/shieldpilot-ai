import { NextResponse } from "next/server";
import { z } from "zod";
import { canPerformManagerAction, getActiveRole } from "@/lib/auth";
import {
  calculateAgeDays,
  computeFullMetrics,
  evaluateEvidenceFreshness,
} from "@/lib/domain/formulas";
import { RemediationTask } from "@/lib/domain/types";
import { appendAuditLog, getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

const FreshnessCheckSchema = z.object({
  evidenceId: z.string().min(2),
});

export async function POST(req: Request) {
  try {
    const role = await getActiveRole();
    if (!canPerformManagerAction(role)) {
      return NextResponse.json(
        { error: "Forbidden: Viewer and External Auditor roles cannot trigger freshness sweeps." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = FreshnessCheckSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid freshness check request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const state = await getState();
    const target = state.evidence.find((e) => e.id === parsed.data.evidenceId);
    if (!target) {
      return NextResponse.json(
        { error: `Evidence item ${parsed.data.evidenceId} not found` },
        { status: 404 }
      );
    }

    const ageDays = calculateAgeDays(target.collected_at);
    const computedStatus = evaluateEvidenceFreshness(ageDays, target.cadence_days);
    const linkedControls = state.controls.filter(
      (c) => c.shared_group === target.shared_group
    );
    const linkedCodes = linkedControls.map((c) => c.control_code);
    const nowIso = new Date().toISOString();

    const nextEvidence = state.evidence.map((e) =>
      e.id === target.id ? { ...e, status: computedStatus } : e
    );

    const downgradedControls: string[] = [];
    const nextAssessments = state.assessments.map((a) => {
      if (!linkedCodes.includes(a.control_code)) return a;
      if (computedStatus === "Expired") {
        downgradedControls.push(a.control_code);
        return {
          ...a,
          status: "Expired" as const,
          updated_at: nowIso,
        };
      }
      return a;
    });

    const spawnedTasks: RemediationTask[] = [];
    if (computedStatus === "Expired") {
      const primaryCode = linkedCodes[0] ?? "SOC2-CC6.1";
      const existingOpen = state.tasks.some(
        (t) => t.title.includes(target.title) && t.status !== "Completed"
      );
      if (!existingOpen) {
        spawnedTasks.push({
          id: `task-exp-${Date.now()}`,
          org_id: state.organization.id,
          control_code: primaryCode,
          title: `Renew expired evidence: ${target.title} (${ageDays}d > ${target.cadence_days}d cadence)`,
          priority: "High",
          est_hours: 4,
          status: "Open",
          due_date: new Date(Date.now() + 5 * 86400000).toISOString(),
        });
      }
    }

    const saved = await saveState({
      ...state,
      evidence: nextEvidence,
      assessments: nextAssessments,
      tasks: [...spawnedTasks, ...state.tasks],
    });

    const finalState = await appendAuditLog(saved, {
      actor_type: "SYSTEM",
      actor_role: role,
      action:
        computedStatus === "Expired"
          ? "EXPIRED_EVIDENCE_AUTO_DOWNGRADE"
          : "EVIDENCE_FRESHNESS_CHECKED",
      target_ref: target.id,
      citations: linkedCodes,
      schema_valid: true,
      fallback_used: false,
      details_json: {
        title: target.title,
        ageDays,
        cadenceDays: target.cadence_days,
        previousStatus: target.status,
        newStatus: computedStatus,
        downgradedControls,
        spawnedTasksCount: spawnedTasks.length,
      },
    });

    return NextResponse.json(
      {
        evidenceId: target.id,
        ageDays,
        cadenceDays: target.cadence_days,
        status: computedStatus,
        downgradedControls,
        spawnedTasks,
        state: finalState,
        metrics: computeFullMetrics(finalState),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Freshness check failed", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
