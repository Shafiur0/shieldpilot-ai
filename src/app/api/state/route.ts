import { NextResponse } from "next/server";
import { getActiveRole } from "@/lib/auth";
import { computeFullMetrics } from "@/lib/domain/formulas";
import { getDbStatus, getState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [state, role] = await Promise.all([getState(), getActiveRole()]);
    const metrics = computeFullMetrics(state);
    const dbStatus = getDbStatus();

    return NextResponse.json(
      {
        state,
        metrics,
        role,
        dbStatus,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to load ShieldPilot workspace state",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
