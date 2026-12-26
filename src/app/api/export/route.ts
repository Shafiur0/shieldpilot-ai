import { NextResponse } from "next/server";
import { buildAuditReadinessBundle } from "@/lib/agents/readinessAgent";
import { getActiveRole } from "@/lib/auth";
import { appendAuditLog, getState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const [state, role] = await Promise.all([getState(), getActiveRole()]);
    const bundle = buildAuditReadinessBundle(state);

    await appendAuditLog(state, {
      actor_type: "AI_AGENT",
      actor_role: role,
      action: "AUDIT_READINESS_PACK_GENERATED",
      target_ref: bundle.packStatus,
      citations: bundle.summary.citations,
      schema_valid: true,
      fallback_used: true,
      details_json: {
        agent: "InsuranceAndAuditReadinessAgent",
        packStatus: bundle.packStatus,
        readinessPct: bundle.summary.readinessPct,
        blockerCount: bundle.summary.blockers.length,
      },
    });

    return NextResponse.json(bundle, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to generate Audit Readiness Pack", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}

export async function GET() {
  return POST();
}
