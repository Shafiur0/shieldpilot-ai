import { NextResponse } from "next/server";
import { getDbStatus, getState } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const state = await getState();
    const dbStatus = getDbStatus();
    return NextResponse.json(
      {
        exportedAt: new Date().toISOString(),
        syntheticDataNotice:
          "Synthetic compliance dataset for DhakaCloud Pay Ltd. Contains zero real PII, passwords, or secrets.",
        dbStatus,
        data: state,
      },
      {
        headers: {
          "Cache-Control": "no-store",
          "Content-Disposition": 'attachment; filename="shieldpilot-synthetic-export.json"',
        },
      }
    );
  } catch (err) {
    return NextResponse.json(
      { error: "Export failed", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
