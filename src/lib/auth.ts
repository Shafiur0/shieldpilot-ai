import { cookies } from "next/headers";
import { ROLES, UserRole } from "./domain/types";

export const ROLE_COOKIE_NAME = "shieldpilot_role";

export async function getActiveRole(): Promise<UserRole> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(ROLE_COOKIE_NAME)?.value;
    if (raw && (ROLES as readonly string[]).includes(raw)) {
      return raw as UserRole;
    }
  } catch {
    // Fallback outside request context
  }
  return "Compliance Manager";
}

export function canPerformAdminAction(role: UserRole): boolean {
  return role === "Compliance Admin";
}

export function canPerformManagerAction(role: UserRole): boolean {
  return role === "Compliance Admin" || role === "Compliance Manager";
}

export const RBAC_MATRIX: Array<{
  role: UserRole;
  readWorkspace: boolean;
  runGapScans: boolean;
  submitEvidence: boolean;
  draftPolicies: boolean;
  approveAndPublish: boolean;
  editCadencesAndReset: boolean;
}> = [
  {
    role: "Compliance Admin",
    readWorkspace: true,
    runGapScans: true,
    submitEvidence: true,
    draftPolicies: true,
    approveAndPublish: true,
    editCadencesAndReset: true,
  },
  {
    role: "Compliance Manager",
    readWorkspace: true,
    runGapScans: true,
    submitEvidence: true,
    draftPolicies: true,
    approveAndPublish: false,
    editCadencesAndReset: false,
  },
  {
    role: "Viewer",
    readWorkspace: true,
    runGapScans: false,
    submitEvidence: false,
    draftPolicies: false,
    approveAndPublish: false,
    editCadencesAndReset: false,
  },
  {
    role: "External Auditor",
    readWorkspace: true,
    runGapScans: false,
    submitEvidence: false,
    draftPolicies: false,
    approveAndPublish: false,
    editCadencesAndReset: false,
  },
];
