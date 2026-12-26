import {
  ControlAssessment,
  ControlStatus,
  EvidenceItem,
  EvidenceStatus,
  FrameworkControl,
  FrameworkName,
  InsuranceTier,
  Severity,
  ShieldPilotState,
} from "./types";

export const SEVERITY_WEIGHTS: Record<Severity, number> = {
  Critical: 3,
  High: 2,
  Medium: 1,
};

export const STATUS_FACTORS: Record<Exclude<ControlStatus, "N/A">, number> = {
  Verified: 1.0,
  Compensating_Approved: 0.85,
  In_Review: 0.4,
  Expired: 0.2,
  Missing: 0.0,
};

export const KNOCKOUT_CODES = ["INS-MFA-01", "INS-BKP-02", "INS-EDR-03", "INS-IRP-04"] as const;

export const OPEN_SOURCE_NEUTRAL_TOOLS = [
  "keycloak",
  "wazuh",
  "wireguard",
  "postgresql",
  "supabase",
  "openbao",
  "trivy",
];

/**
 * Formula 1: Weighted Readiness %
 * round((sum(weight * factor) / sum(active_weight)) * 100)
 * N/A is excluded ONLY when approved_by is present with rationale.
 */
export function computeWeightedReadiness(
  controls: FrameworkControl[],
  assessments: ControlAssessment[],
  activeFrameworks: FrameworkName[]
): {
  readinessPct: number;
  activeControlCount: number;
  verifiedCount: number;
  compensatingCount: number;
  expiredCount: number;
  missingCount: number;
  inReviewCount: number;
  excludedNaCount: number;
} {
  const assessmentMap = new Map(assessments.map((a) => [a.control_code, a]));
  const scopedControls = controls.filter((c) => activeFrameworks.includes(c.framework));

  let weightedEarned = 0;
  let totalActiveWeight = 0;
  let activeControlCount = 0;
  let verifiedCount = 0;
  let compensatingCount = 0;
  let expiredCount = 0;
  let missingCount = 0;
  let inReviewCount = 0;
  let excludedNaCount = 0;

  for (const ctrl of scopedControls) {
    const assessment = assessmentMap.get(ctrl.control_code);
    const status: ControlStatus = assessment?.status ?? "Missing";

    // N/A excluded ONLY after Admin approval with written rationale
    if (
      status === "N/A" &&
      Boolean(assessment?.approved_by) &&
      Boolean(assessment?.compensating_rationale)
    ) {
      excludedNaCount += 1;
      continue;
    }

    const effectiveStatus: Exclude<ControlStatus, "N/A"> =
      status === "N/A" ? "Missing" : status;
    const weight = SEVERITY_WEIGHTS[ctrl.severity];
    const factor = STATUS_FACTORS[effectiveStatus];

    totalActiveWeight += weight;
    weightedEarned += weight * factor;
    activeControlCount += 1;

    if (effectiveStatus === "Verified") verifiedCount += 1;
    else if (effectiveStatus === "Compensating_Approved") compensatingCount += 1;
    else if (effectiveStatus === "Expired") expiredCount += 1;
    else if (effectiveStatus === "In_Review") inReviewCount += 1;
    else missingCount += 1;
  }

  const readinessPct =
    totalActiveWeight > 0 ? Math.round((weightedEarned / totalActiveWeight) * 100) : 0;

  return {
    readinessPct,
    activeControlCount,
    verifiedCount,
    compensatingCount,
    expiredCount,
    missingCount,
    inReviewCount,
    excludedNaCount,
  };
}

/**
 * Formula 2: Evidence Freshness
 * Fresh: age_days <= cadence_days - 15
 * Expiring_Soon: cadence_days - 14 <= age_days <= cadence_days
 * Expired: age_days > cadence_days
 */
export function calculateAgeDays(collectedAtIso: string, now: Date = new Date()): number {
  const collectedMs = new Date(collectedAtIso).getTime();
  if (Number.isNaN(collectedMs)) return 0;
  const diffMs = now.getTime() - collectedMs;
  return Math.max(0, Math.floor(diffMs / (1000 * 60 * 60 * 24)));
}

export function evaluateEvidenceFreshness(
  ageDays: number,
  cadenceDays: number
): Exclude<EvidenceStatus, "In_Review"> {
  if (ageDays > cadenceDays) return "Expired";
  if (ageDays >= cadenceDays - 14) return "Expiring_Soon";
  return "Fresh";
}

/**
 * Formula 3: Strictest (shortest) cadence across a shared_group or set of controls
 */
export function resolveStrictestCadence(controls: FrameworkControl[]): number {
  if (controls.length === 0) return 90;
  return Math.min(...controls.map((c) => c.cadence_days));
}

export function computeDeduplicationMultiplier(
  controls: FrameworkControl[],
  assessments: ControlAssessment[],
  evidence: EvidenceItem[],
  activeFrameworks: FrameworkName[]
): { multiplier: number; controlsCovered: number; uniqueVerifiedEvidence: number } {
  const assessmentMap = new Map(assessments.map((a) => [a.control_code, a]));
  const activeControls = controls.filter((c) => activeFrameworks.includes(c.framework));
  const coveredControls = activeControls.filter((c) => {
    const st = assessmentMap.get(c.control_code)?.status;
    return st === "Verified" || st === "Compensating_Approved";
  });

  const activeGroups = new Set(coveredControls.map((c) => c.shared_group));
  const verifiedEvidence = evidence.filter(
    (e) =>
      (e.status === "Fresh" || e.status === "Expiring_Soon") &&
      activeGroups.has(e.shared_group)
  );
  const uniqueGroupsWithEvidence = new Set(verifiedEvidence.map((e) => e.shared_group)).size;
  const uniqueCount = Math.max(uniqueGroupsWithEvidence, verifiedEvidence.length > 0 ? 1 : 0);

  const multiplier =
    uniqueCount > 0 ? Number((coveredControls.length / uniqueCount).toFixed(2)) : 0;

  return {
    multiplier,
    controlsCovered: coveredControls.length,
    uniqueVerifiedEvidence: uniqueCount,
  };
}

/**
 * Formula 4: Cyber Insurance Tier & Knockouts
 * Preferred (85-100%), Standard (65-84%), Surcharge Risk (40-64%), Decline Risk (<40%)
 * Missing or Expired status on ANY knockout caps tier at Surcharge Risk.
 */
export function computeInsuranceTier(
  controls: FrameworkControl[],
  assessments: ControlAssessment[],
  overrides?: Partial<Record<string, ControlStatus>>
): {
  insuranceReadinessPct: number;
  baseTier: InsuranceTier;
  effectiveTier: InsuranceTier;
  knockoutFailures: string[];
  knockoutStates: Array<{
    control_code: string;
    title: string;
    status: ControlStatus;
    failed: boolean;
  }>;
} {
  const effectiveAssessments = assessments.map((a) => {
    if (overrides && overrides[a.control_code]) {
      return { ...a, status: overrides[a.control_code]! };
    }
    return a;
  });

  const assessmentMap = new Map(effectiveAssessments.map((a) => [a.control_code, a]));
  const insStats = computeWeightedReadiness(controls, effectiveAssessments, ["Cyber Insurance"]);
  const pct = insStats.readinessPct;

  let baseTier: InsuranceTier = "Decline Risk";
  if (pct >= 85) baseTier = "Preferred";
  else if (pct >= 65) baseTier = "Standard";
  else if (pct >= 40) baseTier = "Surcharge Risk";

  const knockoutControls = controls.filter((c) => c.is_knockout);
  const knockoutFailures: string[] = [];
  const knockoutStates = knockoutControls.map((ctrl) => {
    const status = assessmentMap.get(ctrl.control_code)?.status ?? "Missing";
    const failed = status === "Missing" || status === "Expired";
    if (failed) knockoutFailures.push(ctrl.control_code);
    return {
      control_code: ctrl.control_code,
      title: ctrl.title,
      status,
      failed,
    };
  });

  let effectiveTier: InsuranceTier = baseTier;
  if (knockoutFailures.length > 0 && (baseTier === "Preferred" || baseTier === "Standard")) {
    effectiveTier = "Surcharge Risk";
  }

  return {
    insuranceReadinessPct: pct,
    baseTier,
    effectiveTier,
    knockoutFailures,
    knockoutStates,
  };
}

/**
 * Formula 5: Audit Pack Gate & Dashboard KPIs
 */
export function computeFullMetrics(
  state: ShieldPilotState,
  insuranceOverrides?: Partial<Record<string, ControlStatus>>
) {
  const { organization, controls, assessments, evidence, approvals } = state;

  const overall = computeWeightedReadiness(
    controls,
    assessments,
    organization.active_frameworks
  );
  const dedup = computeDeduplicationMultiplier(
    controls,
    assessments,
    evidence,
    organization.active_frameworks
  );
  const insurance = computeInsuranceTier(controls, assessments, insuranceOverrides);

  const expiredEvidence = evidence.filter((e) => e.status === "Expired");
  const pendingCriticalApprovals = approvals.filter((a) => a.status === "Pending");

  const blockers: string[] = [];
  if (overall.readinessPct < 85) {
    blockers.push(
      `Weighted Readiness is ${overall.readinessPct}% (requires >= 85% for AUDITOR-READY).`
    );
  }
  if (expiredEvidence.length > 0) {
    blockers.push(
      `${expiredEvidence.length} expired evidence item(s) block export: ${expiredEvidence
        .map((e) => e.title)
        .join(", ")}.`
    );
  }
  if (insurance.knockoutFailures.length > 0) {
    blockers.push(
      `Cyber Insurance knockout failure(s): ${insurance.knockoutFailures.join(", ")}.`
    );
  }
  if (pendingCriticalApprovals.length > 0) {
    blockers.push(
      `${pendingCriticalApprovals.length} pending human Admin approval(s) open in /admin.`
    );
  }

  // SOC 2 Type II Continuity Gap detection
  const continuityExceptions: string[] = [];
  if (organization.soc2_type === "Type II") {
    for (const ev of expiredEvidence) {
      continuityExceptions.push(
        `SOC 2 Type II 90-day Continuity Exception: "${ev.title}" exceeded ${ev.cadence_days}d cadence.`
      );
    }
  }

  const auditPackStatus: "AUDITOR-READY" | "PRE-AUDIT GAP PACK" =
    overall.readinessPct >= 85 &&
    expiredEvidence.length === 0 &&
    insurance.knockoutFailures.length === 0 &&
    pendingCriticalApprovals.length === 0
      ? "AUDITOR-READY"
      : "PRE-AUDIT GAP PACK";

  // KPI projections vs manual 210h baseline
  const estHoursSaved = Math.min(182, Math.round((overall.readinessPct / 100) * 175 + dedup.multiplier * 4));
  const firstPassAcceptancePct = Math.min(
    98,
    Math.max(58, Math.round(58 + (overall.readinessPct / 100) * 36 - expiredEvidence.length * 4))
  );

  // Per-framework breakdown
  const frameworkBreakdown = organization.active_frameworks.map((fw) => {
    const fwStats = computeWeightedReadiness(controls, assessments, [fw]);
    return {
      framework: fw,
      ...fwStats,
    };
  });

  // Vendor-neutral check: verify open-source tools receive equal 1.0 credit
  const openSourceEvidenceCount = evidence.filter((e) =>
    OPEN_SOURCE_NEUTRAL_TOOLS.some((tool) => e.tool_stack.toLowerCase().includes(tool))
  ).length;

  return {
    overall,
    dedup,
    insurance,
    expiredEvidenceCount: expiredEvidence.length,
    pendingCriticalApprovalsCount: pendingCriticalApprovals.length,
    auditPackStatus,
    blockers,
    continuityExceptions,
    estHoursSaved,
    firstPassAcceptancePct,
    frameworkBreakdown,
    openSourceEvidenceCount,
  };
}
