import { NextResponse } from "next/server";
import { canPerformAdminAction, getActiveRole } from "@/lib/auth";
import { computeFullMetrics } from "@/lib/domain/formulas";
import { resetSyntheticState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const role = await getActiveRole();
    if (!canPerformAdminAction(role)) {
      return NextResponse.json(
        {
          error:
            "Forbidden: Only Compliance Admin can hard-delete and reset the synthetic workspace. Use /demo-admin first.",
        },
        { status: 403 }
      );
    }

    const fresh = await resetSyntheticState(role);
    return NextResponse.json(
      {
        ok: true,
        state: fresh,
        metrics: computeFullMetrics(fresh),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Reset failed", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
