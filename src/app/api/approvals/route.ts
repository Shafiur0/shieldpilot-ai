import { NextResponse } from "next/server";
import { z } from "zod";
import { canPerformAdminAction, getActiveRole } from "@/lib/auth";
import { computeFullMetrics } from "@/lib/domain/formulas";
import { appendAuditLog, getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

const ApprovalDecisionSchema = z.object({
  approvalId: z.string().min(2),
  decision: z.enum(["Approved", "Rejected"]),
});

export async function POST(req: Request) {
  try {
    const role = await getActiveRole();
    if (!canPerformAdminAction(role)) {
      return NextResponse.json(
        {
          error:
            "Forbidden: Human Admin gate enforced. Only Compliance Admin can approve policies, compensating controls, or SoA N/A exclusions. Visit /demo-admin first.",
        },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = ApprovalDecisionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid approval decision payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const state = await getState();
    const request = state.approvals.find((a) => a.id === parsed.data.approvalId);
    if (!request) {
      return NextResponse.json(
        { error: `Approval request ${parsed.data.approvalId} not found` },
        { status: 404 }
      );
    }

    const nowIso = new Date().toISOString();
    const nextApprovals = state.approvals.map((a) =>
      a.id === request.id
        ? {
            ...a,
            status: parsed.data.decision,
            decided_by: role,
            decided_at: nowIso,
          }
        : a
    );

    let nextPolicies = state.policies;
    let nextAssessments = state.assessments;
    let citations: string[] = [];

    if (request.request_type === "Policy Publish") {
      const targetPolicy = state.policies.find((p) => p.id === request.target_id);
      if (targetPolicy) {
        citations = targetPolicy.cited_controls;
      }
      nextPolicies = state.policies.map((p) =>
        p.id === request.target_id
          ? {
              ...p,
              status: parsed.data.decision === "Approved" ? "Published" : "Rejected",
              approved_by: parsed.data.decision === "Approved" ? role : null,
              updated_at: nowIso,
            }
          : p
      );
    } else if (request.request_type === "Compensating Control") {
      citations = [request.target_id];
      if (parsed.data.decision === "Approved") {
        nextAssessments = state.assessments.map((ca) =>
          ca.control_code === request.target_id
            ? {
                ...ca,
                status: "Compensating_Approved" as const,
                compensating_rationale: request.rationale,
                expires_at: new Date(Date.now() + 90 * 86400000).toISOString(),
                approved_by: role,
                updated_at: nowIso,
              }
            : ca
        );
      }
    } else if (request.request_type === "SoA N/A Exclusion") {
      citations = [request.target_id];
      if (parsed.data.decision === "Approved") {
        nextAssessments = state.assessments.map((ca) =>
          ca.control_code === request.target_id
            ? {
                ...ca,
                status: "N/A" as const,
                compensating_rationale: request.rationale,
                approved_by: role,
                updated_at: nowIso,
              }
            : ca
        );
      }
    }

    const saved = await saveState({
      ...state,
      approvals: nextApprovals,
      policies: nextPolicies,
      assessments: nextAssessments,
    });

    const finalState = await appendAuditLog(saved, {
      actor_type: "HUMAN",
      actor_role: role,
      action:
        parsed.data.decision === "Approved"
          ? `HUMAN_APPROVED_${request.request_type.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`
          : `HUMAN_REJECTED_${request.request_type.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}`,
      target_ref: request.target_id,
      citations,
      schema_valid: true,
      fallback_used: false,
      details_json: {
        approvalId: request.id,
        requestType: request.request_type,
        summary: request.summary,
        decision: parsed.data.decision,
        resultingStatus:
          parsed.data.decision === "Approved"
            ? request.request_type === "Policy Publish"
              ? "Published"
              : request.request_type === "Compensating Control"
              ? "Compensating_Approved (0.85)"
              : "N/A (Excluded)"
            : "Rejected",
      },
    });

    return NextResponse.json(
      {
        approval: nextApprovals.find((a) => a.id === request.id),
        state: finalState,
        metrics: computeFullMetrics(finalState),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to process approval", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
