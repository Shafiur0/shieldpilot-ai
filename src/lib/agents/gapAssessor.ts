import { computeWeightedReadiness, calculateAgeDays } from "../domain/formulas";
import {
  FrameworkControl,
  FrameworkName,
  GapAssessmentOutput,
  GapAssessmentSchema,
  ShieldPilotState,
} from "../domain/types";
import {
  detectOutOfScopeQuery,
  detectPromptInjection,
  invokeHybridJsonLlm,
  OUT_OF_SCOPE_MESSAGE,
  verifyCitationsExist,
} from "./guardrails";

export interface GapAssessorInput {
  orgId: string;
  framework: FrameworkName | "ALL";
  query?: string;
  simulateSchemaViolation?: boolean;
}

export interface GapAssessorResult {
  output: GapAssessmentOutput;
  fallbackUsed: boolean;
  fallbackReason: string | null;
  schemaValid: boolean;
  injectionBlocked?: boolean;
}

const ARTIFACT_SUGGESTIONS: Record<string, { artifact: string; hours: number }> = {
  mfa_enforcement: {
    artifact: "Fresh Keycloak/IdP MFA Enforcement Export (100% admin + email)",
    hours: 3,
  },
  incident_response: {
    artifact: "90-day Wazuh SIEM alert triage log & tested IR tabletop report",
    hours: 4,
  },
  access_review: {
    artifact: "Signed Quarterly User Access Review (<90d cadence)",
    hours: 4,
  },
  immutable_backups: {
    artifact: "3-2-1-1-0 S3 Object Lock backup & restore drill transcript",
    hours: 6,
  },
  encryption_tls: {
    artifact: "TLS 1.3 gateway scan & 180-day KMS key rotation audit log",
    hours: 3,
  },
  edr_coverage: {
    artifact: "Wazuh/EDR fleet telemetry export showing >=95% endpoint coverage",
    hours: 5,
  },
  change_mgmt: {
    artifact: "GitHub protected branch & peer PR approval audit log",
    hours: 2,
  },
  policy_governance: {
    artifact: "Executive-signed Information Security Policy register",
    hours: 2,
  },
};

function retrieveRelevantControls(
  controls: FrameworkControl[],
  framework: FrameworkName | "ALL",
  query?: string
): FrameworkControl[] {
  const q = (query ?? "").trim().toLowerCase();

  if (q && detectOutOfScopeQuery(q)) {
    return [];
  }

  const pool =
    framework === "ALL"
      ? controls
      : controls.filter(
          (c) =>
            c.framework.toLowerCase() === framework.toLowerCase() ||
            (framework === "ISO 27001:2022" && c.framework.startsWith("ISO"))
        );

  if (!q) {
    return pool;
  }

  const tokens = q
    .split(/[^a-z0-9._-]+/i)
    .filter((t) => t.length >= 2 && !["check", "our", "compliance", "status", "for", "the", "with", "what", "how", "are"].includes(t));

  if (tokens.length === 0) {
    return pool;
  }

  // Keyword retrieval strictly over the 18 loaded controls
  const matched = pool.filter((ctrl) => {
    const haystack = [
      ctrl.control_code,
      ctrl.framework,
      ctrl.title,
      ctrl.requirement_text,
      ctrl.shared_group.replace(/_/g, " "),
    ]
      .join(" ")
      .toLowerCase();
    return tokens.some((tok) => haystack.includes(tok));
  });

  return matched;
}

/**
 * Agent 1: Gap Assessor Agent
 * Allowed tools: readControls, readEvidence, readAssessments (strictly read-only; no DB writes/approvals).
 * Caps: 600 tokens, 10s. Output: Zod GapAssessmentSchema.
 */
export async function runGapAssessorAgent(
  state: ShieldPilotState,
  input: GapAssessorInput
): Promise<GapAssessorResult> {
  const queryText = (input.query ?? "").trim();

  if (queryText) {
    const inj = detectPromptInjection(queryText);
    if (inj.blocked) {
      return {
        injectionBlocked: true,
        fallbackUsed: false,
        fallbackReason: `Blocked prompt injection pattern: ${inj.matchedPattern}`,
        schemaValid: true,
        output: {
          framework: "BLOCKED",
          readinessPct: null,
          gaps: [],
          citations: [],
          outOfScope: true,
          message: "Prompt injection attempt blocked by ShieldPilot security guardrail.",
          disclaimer: "AI agents are read-only and cannot bypass human approvals or audit logs.",
          engine: "deterministic_fallback",
        },
      };
    }
  }

  // Scoped read-only retrieval
  const retrievedControls = retrieveRelevantControls(
    state.controls,
    input.framework,
    queryText
  );

  // Zero matches or explicit out-of-scope framework -> strict refusal with 0 citations
  if (retrievedControls.length === 0) {
    const refusal: GapAssessmentOutput = {
      framework: "UNKNOWN",
      readinessPct: null,
      gaps: [],
      citations: [],
      outOfScope: true,
      message: OUT_OF_SCOPE_MESSAGE,
      disclaimer:
        "ShieldPilot is strictly grounded in its 18 loaded controls across SOC 2, ISO 27001:2022, HIPAA, GDPR, CMMC 2.0, and Cyber Insurance.",
      engine: "deterministic_fallback",
    };
    const parsed = GapAssessmentSchema.safeParse(refusal);
    return {
      output: refusal,
      fallbackUsed: false,
      fallbackReason: null,
      schemaValid: parsed.success,
    };
  }

  const assessmentMap = new Map(state.assessments.map((a) => [a.control_code, a]));
  const targetFrameworks: FrameworkName[] =
    input.framework === "ALL"
      ? state.organization.active_frameworks
      : [input.framework];
  const readiness = computeWeightedReadiness(
    state.controls,
    state.assessments,
    targetFrameworks
  );

  // Build deterministic rule-grounded gap analysis
  const deterministicGaps = retrievedControls
    .map((ctrl) => {
      const assess = assessmentMap.get(ctrl.control_code);
      const status = assess?.status ?? "Missing";
      const linkedEvidence = state.evidence.filter(
        (ev) => ev.shared_group === ctrl.shared_group
      );
      const staleEv = linkedEvidence.find(
        (ev) => ev.status === "Expired" || calculateAgeDays(ev.collected_at) > ev.cadence_days
      );
      const isGap =
        status === "Missing" ||
        status === "Expired" ||
        status === "In_Review" ||
        Boolean(staleEv);

      if (!isGap) return null;

      const suggestion = ARTIFACT_SUGGESTIONS[ctrl.shared_group] ?? {
        artifact: `Verified compliance artifact for ${ctrl.control_code}`,
        hours: 3,
      };

      let reason = "";
      if (staleEv) {
        const age = calculateAgeDays(staleEv.collected_at);
        reason = `${staleEv.title} is ${age}d old (exceeds ${staleEv.cadence_days}d cadence) under ${ctrl.control_code}.`;
      } else if (status === "In_Review") {
        reason = `${ctrl.title} is currently In_Review (0.4 credit) and requires fresh verified evidence to reach 1.0 credit.`;
      } else if (status === "Expired") {
        reason = `${ctrl.title} control evidence has expired and auto-downgraded to Expired (0.2 credit).`;
      } else {
        reason = `No verified evidence uploaded for ${ctrl.control_code} (${ctrl.shared_group}).`;
      }

      return {
        controlCode: ctrl.control_code,
        framework: ctrl.framework,
        title: ctrl.title,
        severity: ctrl.severity,
        status: staleEv && status !== "Expired" ? ("Expired" as const) : status,
        reason,
        missingArtifact: suggestion.artifact,
        estHours: suggestion.hours,
      };
    })
    .filter((g): g is NonNullable<typeof g> => g !== null);

  const citations =
    deterministicGaps.length > 0
      ? Array.from(new Set(deterministicGaps.map((g) => g.controlCode)))
      : retrievedControls.slice(0, 4).map((c) => c.control_code);

  const deterministicOutput: GapAssessmentOutput = {
    framework: input.framework,
    readinessPct: readiness.readinessPct,
    gaps: deterministicGaps,
    citations,
    outOfScope: false,
    message:
      deterministicGaps.length > 0
        ? `Identified ${deterministicGaps.length} actionable compliance gap(s) across ${input.framework} grounded in loaded control clauses.`
        : `All matched controls in ${input.framework} are currently Verified or Compensating_Approved.`,
    disclaimer:
      "Decision-support gap assessment grounded in loaded framework controls; not legal advice or a CPA audit opinion.",
    engine: "deterministic_fallback",
  };

  // Attempt hybrid LLM when server key exists (with strict Zod + citation check)
  const llmAttempt = await invokeHybridJsonLlm({
    systemPrompt:
      "You are ShieldPilot Gap Assessor Agent (read-only). Return strict JSON matching GapAssessmentSchema. Cite ONLY provided control_code values.",
    userPrompt: JSON.stringify({
      org: state.organization.name,
      framework: input.framework,
      query: queryText,
      matchedControls: retrievedControls.map((c) => ({
        control_code: c.control_code,
        title: c.title,
        severity: c.severity,
        cadence_days: c.cadence_days,
      })),
      baseline: deterministicOutput,
    }),
    schema: GapAssessmentSchema,
    maxTokens: 600,
    simulateSchemaViolation: input.simulateSchemaViolation,
  });

  if (llmAttempt.data && !llmAttempt.fallbackUsed) {
    const citCheck = verifyCitationsExist(llmAttempt.data.citations);
    const gapCitCheck = verifyCitationsExist(llmAttempt.data.gaps.map((g) => g.controlCode));
    if (citCheck.valid && gapCitCheck.valid) {
      return {
        output: { ...llmAttempt.data, engine: "llm" },
        fallbackUsed: false,
        fallbackReason: null,
        schemaValid: true,
      };
    }
    // Hallucinated citation rejected -> deterministic fallback
    return {
      output: deterministicOutput,
      fallbackUsed: true,
      fallbackReason: "LLM produced uncited/unknown control code; deterministic fallback enforced.",
      schemaValid: GapAssessmentSchema.safeParse(deterministicOutput).success,
    };
  }

  return {
    output: deterministicOutput,
    fallbackUsed: llmAttempt.fallbackUsed,
    fallbackReason: llmAttempt.fallbackReason,
    schemaValid: GapAssessmentSchema.safeParse(deterministicOutput).success,
  };
}
