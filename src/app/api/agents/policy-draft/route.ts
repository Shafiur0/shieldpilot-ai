import { NextResponse } from "next/server";
import { z } from "zod";
import { runPolicyDrafterAgent } from "@/lib/agents/policyDrafter";
import { canPerformManagerAction, getActiveRole } from "@/lib/auth";
import { FRAMEWORKS, PolicyRecord, ApprovalRequest } from "@/lib/domain/types";
import { appendAuditLog, getState, saveState } from "@/lib/store";

export const dynamic = "force-dynamic";

const PolicyDraftRequestSchema = z.object({
  policyType: z.string().min(3).max(120),
  frameworks: z.array(z.enum(FRAMEWORKS)).min(1),
  includeBangla: z.boolean().default(false),
});

export async function POST(req: Request) {
  try {
    const role = await getActiveRole();
    if (!canPerformManagerAction(role)) {
      return NextResponse.json(
        { error: "Forbidden: Viewer and External Auditor roles cannot generate policy drafts." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = PolicyDraftRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid policy draft request", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const state = await getState();
    const result = await runPolicyDrafterAgent(state, {
      orgId: state.organization.id,
      policyType: parsed.data.policyType,
      frameworks: parsed.data.frameworks,
      includeBangla: parsed.data.includeBangla,
    });

    if (result.injectionBlocked) {
      await appendAuditLog(state, {
        actor_type: "AI_AGENT",
        actor_role: role,
        action: "PROMPT_INJECTION_BLOCKED",
        target_ref: "PolicyDrafterAgent",
        citations: [],
        schema_valid: true,
        fallback_used: false,
        details_json: { policyType: parsed.data.policyType },
      });
      return NextResponse.json(
        { error: "Prompt injection attempt blocked by ShieldPilot security guardrail." },
        { status: 400 }
      );
    }

    const nowIso = new Date().toISOString();
    const newPolicy: PolicyRecord = {
      id: result.output.id,
      org_id: state.organization.id,
      title: result.output.title,
      frameworks: parsed.data.frameworks,
      cited_controls: result.output.citedControls,
      content_md: result.output.contentMd,
      bangla_summary: result.output.banglaSummary,
      version: "v1.0-draft",
      status: "Pending Human Approval",
      approved_by: null,
      updated_at: nowIso,
    };

    const newApproval: ApprovalRequest = {
      id: `apr-${Date.now()}`,
      org_id: state.organization.id,
      request_type: "Policy Publish",
      target_id: newPolicy.id,
      summary: `Publish ${newPolicy.title} (${newPolicy.cited_controls.join(", ")})`,
      rationale: `AI Policy Drafter generated draft grounded in ${newPolicy.cited_controls.join(", ")} with governing cadence ${result.output.effectiveCadenceDays}d.`,
      status: "Pending",
      requested_by: `${role} (AI Policy Drafter)`,
      decided_by: null,
      decided_at: null,
    };

    const saved = await saveState({
      ...state,
      policies: [newPolicy, ...state.policies],
      approvals: [newApproval, ...state.approvals],
    });

    await appendAuditLog(saved, {
      actor_type: "AI_AGENT",
      actor_role: role,
      action: "POLICY_DRAFT_GENERATED",
      target_ref: newPolicy.id,
      citations: newPolicy.cited_controls,
      schema_valid: result.schemaValid,
      fallback_used: result.fallbackUsed,
      details_json: {
        agent: "PolicyDrafterAgent",
        title: newPolicy.title,
        status: newPolicy.status,
        includeBangla: parsed.data.includeBangla,
        effectiveCadenceDays: result.output.effectiveCadenceDays,
        approvalRequestId: newApproval.id,
      },
    });

    return NextResponse.json(
      {
        policy: newPolicy,
        draft: result.output,
        approvalRequest: newApproval,
        schemaValid: result.schemaValid,
        fallbackUsed: result.fallbackUsed,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Policy drafter failed", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
