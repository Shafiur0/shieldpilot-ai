import { NextResponse } from "next/server";
import { z } from "zod";
import { runGapAssessorAgent } from "@/lib/agents/gapAssessor";
import { canPerformManagerAction, getActiveRole } from "@/lib/auth";
import { FRAMEWORKS } from "@/lib/domain/types";
import { appendAuditLog, getState } from "@/lib/store";

export const dynamic = "force-dynamic";

const GapScanRequestSchema = z.object({
  framework: z.union([z.enum(FRAMEWORKS), z.literal("ALL")]).default("SOC 2"),
  query: z.string().max(400).optional(),
  simulateSchemaViolation: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const role = await getActiveRole();
    if (!canPerformManagerAction(role)) {
      return NextResponse.json(
        { error: "Forbidden: Viewer and External Auditor roles cannot invoke AI gap scans." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = GapScanRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid gap scan input", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const state = await getState();
    const result = await runGapAssessorAgent(state, {
      orgId: state.organization.id,
      framework: parsed.data.framework,
      query: parsed.data.query,
      simulateSchemaViolation: parsed.data.simulateSchemaViolation,
    });

    if (result.injectionBlocked) {
      await appendAuditLog(state, {
        actor_type: "AI_AGENT",
        actor_role: role,
        action: "PROMPT_INJECTION_BLOCKED",
        target_ref: "GapAssessorAgent",
        citations: [],
        schema_valid: true,
        fallback_used: false,
        details_json: {
          query: parsed.data.query ?? "",
          reason: result.fallbackReason,
        },
      });
      return NextResponse.json(
        {
          error: result.output.message,
          details: { code: "PROMPT_INJECTION_BLOCKED", loggedToAudit: true },
        },
        { status: 400 }
      );
    }

    await appendAuditLog(state, {
      actor_type: "AI_AGENT",
      actor_role: role,
      action: result.output.outOfScope ? "OUT_OF_SCOPE_REFUSAL" : "AI_GAP_SCAN_EXECUTED",
      target_ref: parsed.data.query ? `Query:${parsed.data.query.slice(0, 60)}` : parsed.data.framework,
      citations: result.output.citations,
      schema_valid: result.schemaValid,
      fallback_used: result.fallbackUsed,
      details_json: {
        agent: "GapAssessorAgent",
        framework: parsed.data.framework,
        query: parsed.data.query ?? null,
        gapsFound: result.output.gaps.length,
        outOfScope: result.output.outOfScope,
        fallbackReason: result.fallbackReason,
      },
    });

    return NextResponse.json(
      {
        result: result.output,
        schemaValid: result.schemaValid,
        fallbackUsed: result.fallbackUsed,
        fallbackReason: result.fallbackReason,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Gap scan agent failed", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
