import { z } from "zod";

export const FRAMEWORKS = [
  "SOC 2",
  "ISO 27001:2022",
  "HIPAA",
  "GDPR",
  "CMMC 2.0",
  "Cyber Insurance",
] as const;

export type FrameworkName = (typeof FRAMEWORKS)[number];

export const ROLES = [
  "Compliance Admin",
  "Compliance Manager",
  "Viewer",
  "External Auditor",
] as const;

export type UserRole = (typeof ROLES)[number];

export type Severity = "Critical" | "High" | "Medium";

export type ControlStatus =
  | "Verified"
  | "Compensating_Approved"
  | "In_Review"
  | "Expired"
  | "Missing"
  | "N/A";

export type EvidenceStatus = "Fresh" | "Expiring_Soon" | "Expired" | "In_Review";

export type InsuranceTier =
  | "Preferred"
  | "Standard"
  | "Surcharge Risk"
  | "Decline Risk";

export type PolicyStatus = "Pending Human Approval" | "Published" | "Rejected";

export interface Organization {
  id: string;
  name: string;
  industry: string;
  headcount: number;
  region: string;
  active_frameworks: FrameworkName[];
  handles_ephi: boolean;
  soc2_type: "Type I" | "Type II";
  created_at: string;
}

export interface FrameworkControl {
  id: string;
  control_code: string;
  framework: FrameworkName;
  title: string;
  requirement_text: string;
  severity: Severity;
  cadence_days: number;
  is_knockout: boolean;
  shared_group: string;
}

export interface EvidenceItem {
  id: string;
  org_id: string;
  title: string;
  shared_group: string;
  artifact_type: string;
  tool_stack: string;
  collected_at: string;
  cadence_days: number;
  status: EvidenceStatus;
  owner_role: UserRole;
  notes: string;
}

export interface ControlAssessment {
  id: string;
  org_id: string;
  control_code: string;
  status: ControlStatus;
  compensating_rationale: string | null;
  expires_at: string | null;
  approved_by: string | null;
  updated_at: string;
}

export interface PolicyRecord {
  id: string;
  org_id: string;
  title: string;
  frameworks: FrameworkName[];
  cited_controls: string[];
  content_md: string;
  bangla_summary: string | null;
  version: string;
  status: PolicyStatus;
  approved_by: string | null;
  updated_at: string;
}

export interface RemediationTask {
  id: string;
  org_id: string;
  control_code: string;
  title: string;
  priority: "Critical" | "High" | "Medium";
  est_hours: number;
  status: "Open" | "In Progress" | "Completed";
  due_date: string;
}

export interface ApprovalRequest {
  id: string;
  org_id: string;
  request_type: "Policy Publish" | "Compensating Control" | "SoA N/A Exclusion";
  target_id: string;
  summary: string;
  rationale: string;
  status: "Pending" | "Approved" | "Rejected";
  requested_by: string;
  decided_by: string | null;
  decided_at: string | null;
}

export interface AuditLog {
  id: string;
  org_id: string;
  actor_type: "AI_AGENT" | "HUMAN" | "SYSTEM";
  actor_role: UserRole | "System";
  action: string;
  target_ref: string;
  citations: string[];
  schema_valid: boolean;
  fallback_used: boolean;
  details_json: Record<string, unknown>;
  created_at: string;
}

export interface EvalCaseResult {
  caseId: string;
  name: string;
  passed: boolean;
  schemaValid: boolean;
  citationAccurate: boolean;
  latencyMs: number;
  detail: string;
}

export interface AiEvalRun {
  id: string;
  run_at: string;
  total_cases: number;
  passed_cases: number;
  citation_accuracy_pct: number;
  results_json: EvalCaseResult[];
}

export interface VerificationEntry {
  id: string;
  category: "route" | "feature";
  label: string;
  path: string;
  status: "Verified" | "Not built";
  httpStatus?: number;
  checkedAt: string;
  notes: string;
}

export interface SessionAction {
  action: string;
  timestamp: string;
  role: UserRole;
}

export interface ShieldPilotState {
  organization: Organization;
  controls: FrameworkControl[];
  evidence: EvidenceItem[];
  assessments: ControlAssessment[];
  policies: PolicyRecord[];
  tasks: RemediationTask[];
  approvals: ApprovalRequest[];
  auditLogs: AuditLog[];
  evalRuns: AiEvalRun[];
  verificationLedger: VerificationEntry[];
  sessionActions: SessionAction[];
  lastUpdated: string;
}

// --- Zod Schemas for Agents & APIs ---

export const GapItemSchema = z.object({
  controlCode: z.string().min(2),
  framework: z.string().min(2),
  title: z.string().min(2),
  severity: z.enum(["Critical", "High", "Medium"]),
  status: z.enum(["Missing", "Expired", "In_Review", "Compensating_Approved", "Verified", "N/A"]),
  reason: z.string().min(5),
  missingArtifact: z.string().min(3),
  estHours: z.number().min(0).max(200),
});

export const GapAssessmentSchema = z.object({
  framework: z.string(),
  readinessPct: z.number().min(0).max(100).nullable(),
  gaps: z.array(GapItemSchema),
  citations: z.array(z.string()),
  outOfScope: z.boolean(),
  message: z.string(),
  disclaimer: z.string(),
  engine: z.enum(["llm", "deterministic_fallback"]),
});

export type GapAssessmentOutput = z.infer<typeof GapAssessmentSchema>;

export const PolicyDraftSchema = z.object({
  id: z.string(),
  title: z.string().min(3),
  status: z.literal("Pending Human Approval"),
  frameworks: z.array(z.string()).min(1),
  citedControls: z.array(z.string()).min(1),
  effectiveCadenceDays: z.number().int().positive(),
  contentMd: z.string().min(40),
  banglaSummary: z.string().nullable(),
  disclaimer: z.string(),
  engine: z.enum(["llm", "deterministic_fallback"]),
});

export type PolicyDraftOutput = z.infer<typeof PolicyDraftSchema>;

export const ReadinessReportSchema = z.object({
  readinessPct: z.number().min(0).max(100),
  insuranceReadinessPct: z.number().min(0).max(100),
  insuranceTier: z.enum(["Preferred", "Standard", "Surcharge Risk", "Decline Risk"]),
  knockoutFailures: z.array(z.string()),
  auditPackStatus: z.enum(["AUDITOR-READY", "PRE-AUDIT GAP PACK"]),
  blockers: z.array(z.string()),
  deduplicationMultiplier: z.number().min(0),
  estHoursSaved: z.number().min(0),
  firstPassAcceptancePct: z.number().min(0).max(100),
  continuityExceptions: z.array(z.string()),
  citations: z.array(z.string()),
  engine: z.enum(["llm", "deterministic_fallback"]),
});

export type ReadinessReportOutput = z.infer<typeof ReadinessReportSchema>;
