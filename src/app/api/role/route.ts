import { NextResponse } from "next/server";
import { z } from "zod";
import { ROLE_COOKIE_NAME } from "@/lib/auth";
import { ROLES } from "@/lib/domain/types";
import { appendAuditLog, getState } from "@/lib/store";

export const dynamic = "force-dynamic";

const RoleBodySchema = z.object({
  role: z.enum(ROLES),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RoleBodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid role specified", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const state = await getState();
    await appendAuditLog(state, {
      actor_type: "HUMAN",
      actor_role: parsed.data.role,
      action: "ROLE_SWITCHED",
      target_ref: parsed.data.role,
      citations: [],
      schema_valid: true,
      fallback_used: false,
      details_json: { activeRole: parsed.data.role, ttlHours: 24 },
    });

    const res = NextResponse.json(
      { ok: true, role: parsed.data.role },
      { headers: { "Cache-Control": "no-store" } }
    );
    res.cookies.set(ROLE_COOKIE_NAME, parsed.data.role, {
      httpOnly: false,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to switch role", details: err instanceof Error ? err.message : "Unknown" },
      { status: 500 }
    );
  }
}
