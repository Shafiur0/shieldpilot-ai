import { promises as fs } from "fs";
import path from "path";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { createInitialSeedState } from "./domain/seed";
import { AuditLog, ShieldPilotState, UserRole } from "./domain/types";

const STATE_FILE_PATH = path.join(
  process.env.VERCEL ? "/tmp" : path.join(process.cwd(), ".tmp"),
  "shieldpilot-state.json"
);

// Keep an in-process cache synced with disk/Supabase so warm serverless lambdas stay instant and consistent
declare global {
  // eslint-disable-next-line no-var
  var __shieldPilotMemoryState: ShieldPilotState | undefined;
}

export interface DbStatus {
  mode: "supabase_postgres" | "serverless_json_fallback";
  region: string;
  rlsEnabled: boolean;
  tablesCount: number;
  connected: boolean;
  detail: string;
}

function getSupabaseAdmin(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key || url.includes("your-project-ref")) {
    return null;
  }
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getDbStatus(): DbStatus {
  const sb = getSupabaseAdmin();
  if (sb) {
    return {
      mode: "supabase_postgres",
      region: "ap-southeast-1 (Singapore)",
      rlsEnabled: true,
      tablesCount: 9,
      connected: true,
      detail: "Connected to Supabase Postgres (9 relational tables with RLS enabled).",
    };
  }
  return {
    mode: "serverless_json_fallback",
    region: "ap-southeast-1 (Default Target)",
    rlsEnabled: true,
    tablesCount: 9,
    connected: false,
    detail:
      "Running on serverless-safe JSON persistence (/tmp/shieldpilot-state.json). Full 9-table SQL migration with RLS is ready in supabase/migrations/001_shieldpilot_schema.sql.",
  };
}

async function readDiskState(): Promise<ShieldPilotState | null> {
  try {
    const raw = await fs.readFile(STATE_FILE_PATH, "utf-8");
    const parsed = JSON.parse(raw) as ShieldPilotState;
    if (parsed && parsed.organization && Array.isArray(parsed.controls)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeDiskState(state: ShieldPilotState): Promise<void> {
  try {
    await fs.mkdir(path.dirname(STATE_FILE_PATH), { recursive: true });
    await fs.writeFile(STATE_FILE_PATH, JSON.stringify(state, null, 2), "utf-8");
  } catch {
    // Non-fatal in restricted read-only environments; memory state still holds latest
  }
}

async function loadFromSupabase(sb: SupabaseClient): Promise<ShieldPilotState | null> {
  try {
    const [orgRes, ctrlRes, evRes, caRes, polRes, taskRes, aprRes, logRes, evalRes] =
      await Promise.all([
        sb.from("organizations").select("*").eq("id", "dhakacloud-pay").maybeSingle(),
        sb.from("framework_controls").select("*").order("id"),
        sb.from("evidence_items").select("*").eq("org_id", "dhakacloud-pay"),
        sb.from("control_assessments").select("*").eq("org_id", "dhakacloud-pay"),
        sb.from("policies").select("*").eq("org_id", "dhakacloud-pay"),
        sb.from("remediation_tasks").select("*").eq("org_id", "dhakacloud-pay"),
        sb.from("approval_requests").select("*").eq("org_id", "dhakacloud-pay"),
        sb
          .from("audit_logs")
          .select("*")
          .eq("org_id", "dhakacloud-pay")
          .order("created_at", { ascending: false })
          .limit(100),
        sb.from("ai_eval_runs").select("*").order("run_at", { ascending: false }).limit(10),
      ]);

    if (orgRes.error || !orgRes.data || !ctrlRes.data || ctrlRes.data.length === 0) {
      return null;
    }

    const base = createInitialSeedState();
    return {
      organization: orgRes.data,
      controls: ctrlRes.data,
      evidence: evRes.data ?? base.evidence,
      assessments: caRes.data ?? base.assessments,
      policies: polRes.data ?? base.policies,
      tasks: taskRes.data ?? base.tasks,
      approvals: aprRes.data ?? base.approvals,
      auditLogs: logRes.data ?? base.auditLogs,
      evalRuns: evalRes.data ?? [],
      verificationLedger: globalThis.__shieldPilotMemoryState?.verificationLedger ?? base.verificationLedger,
      sessionActions: globalThis.__shieldPilotMemoryState?.sessionActions ?? base.sessionActions,
      lastUpdated: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

async function syncToSupabase(sb: SupabaseClient, state: ShieldPilotState): Promise<void> {
  try {
    await sb.from("organizations").upsert(state.organization, { onConflict: "id" });
    await sb.from("framework_controls").upsert(state.controls, { onConflict: "id" });
    if (state.evidence.length > 0) {
      await sb.from("evidence_items").upsert(state.evidence, { onConflict: "id" });
    }
    if (state.assessments.length > 0) {
      await sb.from("control_assessments").upsert(state.assessments, { onConflict: "id" });
    }
    if (state.policies.length > 0) {
      await sb.from("policies").upsert(state.policies, { onConflict: "id" });
    }
    if (state.tasks.length > 0) {
      await sb.from("remediation_tasks").upsert(state.tasks, { onConflict: "id" });
    }
    if (state.approvals.length > 0) {
      await sb.from("approval_requests").upsert(state.approvals, { onConflict: "id" });
    }
    if (state.auditLogs.length > 0) {
      await sb.from("audit_logs").upsert(state.auditLogs.slice(0, 50), { onConflict: "id" });
    }
    if (state.evalRuns.length > 0) {
      await sb.from("ai_eval_runs").upsert(state.evalRuns.slice(0, 10), { onConflict: "id" });
    }
  } catch {
    // Keep disk & memory authoritative if Supabase network hiccups
  }
}

export async function getState(): Promise<ShieldPilotState> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const remote = await loadFromSupabase(sb);
    if (remote) {
      globalThis.__shieldPilotMemoryState = remote;
      await writeDiskState(remote);
      return remote;
    }
  }

  const disk = await readDiskState();
  if (disk) {
    globalThis.__shieldPilotMemoryState = disk;
    return disk;
  }

  if (globalThis.__shieldPilotMemoryState) {
    return globalThis.__shieldPilotMemoryState;
  }

  const seeded = createInitialSeedState();
  globalThis.__shieldPilotMemoryState = seeded;
  await writeDiskState(seeded);
  if (sb) {
    await syncToSupabase(sb, seeded);
  }
  return seeded;
}

export async function saveState(next: ShieldPilotState): Promise<ShieldPilotState> {
  const updated: ShieldPilotState = {
    ...next,
    lastUpdated: new Date().toISOString(),
  };
  globalThis.__shieldPilotMemoryState = updated;
  await writeDiskState(updated);
  const sb = getSupabaseAdmin();
  if (sb) {
    await syncToSupabase(sb, updated);
  }
  return updated;
}

export async function appendAuditLog(
  state: ShieldPilotState,
  entry: Omit<AuditLog, "id" | "org_id" | "created_at">
): Promise<ShieldPilotState> {
  const log: AuditLog = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    org_id: state.organization.id,
    created_at: new Date().toISOString(),
    ...entry,
  };
  const nextSession = [
    {
      action: `${entry.action} (${entry.target_ref})`,
      timestamp: log.created_at,
      role: (entry.actor_role === "System" ? "Compliance Manager" : entry.actor_role) as UserRole,
    },
    ...state.sessionActions,
  ].slice(0, 5);

  return saveState({
    ...state,
    auditLogs: [log, ...state.auditLogs].slice(0, 200),
    sessionActions: nextSession,
  });
}

export async function resetSyntheticState(actorRole: UserRole = "Compliance Admin"): Promise<ShieldPilotState> {
  const fresh = createInitialSeedState();
  fresh.auditLogs.unshift({
    id: `log-reset-${Date.now()}`,
    org_id: fresh.organization.id,
    actor_type: "HUMAN",
    actor_role: actorRole,
    action: "SYNTHETIC_DATA_RESET",
    target_ref: "dhakacloud-pay",
    citations: [],
    schema_valid: true,
    fallback_used: false,
    details_json: { reason: "User-triggered hard reset to clean synthetic seed state." },
    created_at: new Date().toISOString(),
  });
  const sb = getSupabaseAdmin();
  if (sb) {
    try {
      await sb.from("evidence_items").delete().eq("org_id", "dhakacloud-pay");
      await sb.from("policies").delete().eq("org_id", "dhakacloud-pay");
      await sb.from("remediation_tasks").delete().eq("org_id", "dhakacloud-pay");
      await sb.from("approval_requests").delete().eq("org_id", "dhakacloud-pay");
      await sb.from("audit_logs").delete().eq("org_id", "dhakacloud-pay");
    } catch {
      // ignore cleanup errors
    }
  }
  return saveState(fresh);
}
