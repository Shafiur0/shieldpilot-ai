import { resolveStrictestCadence } from "../domain/formulas";
import {
  FrameworkName,
  PolicyDraftOutput,
  PolicyDraftSchema,
  ShieldPilotState,
} from "../domain/types";
import {
  detectPromptInjection,
  invokeHybridJsonLlm,
  verifyCitationsExist,
} from "./guardrails";

export interface PolicyDrafterInput {
  orgId: string;
  policyType: string;
  frameworks: FrameworkName[];
  includeBangla?: boolean;
  simulateSchemaViolation?: boolean;
}

export interface PolicyDrafterResult {
  output: PolicyDraftOutput;
  fallbackUsed: boolean;
  fallbackReason: string | null;
  schemaValid: boolean;
  injectionBlocked?: boolean;
}

const POLICY_TEMPLATES: Record<
  string,
  {
    sharedGroups: string[];
    preferredControls: string[];
    sections: string[];
    bangla: string;
  }
> = {
  "Incident Response Policy": {
    sharedGroups: ["incident_response"],
    preferredControls: ["SOC2-CC7.2", "INS-IRP-04", "GDPR-ART33"],
    sections: [
      "1. **Continuous Monitoring & Detection (`SOC2-CC7.2`):** Wazuh SIEM and cloud audit alerts are triaged 24/7 with Sev-1 escalation within 15 minutes and formal 90-day log review.",
      "2. **Containment, Eradication & Tabletop Drills (`INS-IRP-04`):** Isolate affected endpoints/IAM credentials immediately, preserve forensic snapshots, and execute an annual Incident Response tabletop exercise with documented call tree.",
      "3. **Regulatory & Customer Notification (`GDPR-ART33`):** Notify EU/UK supervisory authorities within 72 hours of confirmed personal data breach and notify enterprise B2B buyers per SLA.",
      "4. **Governance & Human Sign-Off:** This policy draft cannot take effect until a human Compliance Admin clicks **Approve** in `/admin`.",
    ],
    bangla:
      "সারাংশ (বাংলা): ঢাকাক্লাউড পে লিমিটেডের ইনসিডেন্ট রেসপন্স নীতিমালা (SOC2-CC7.2, INS-IRP-04, GDPR-ART33) অনুযায়ী Wazuh SIEM-এর মাধ্যমে ২৪/৭ নিরাপত্তা পর্যবেক্ষণ, ১৫ মিনিটের মধ্যে জরুরি স্কেলেশন, ৯০ দিন পরপর লগ পর্যালোচনা, বার্ষিক টেবিলটপ মহড়া এবং ডেটা ব্রিচের ৭২ ঘণ্টার মধ্যে নিয়ন্ত্রক সংস্থাকে অবহিত করা বাধ্যতামূলক। চূড়ান্ত প্রকাশের আগে Compliance Admin-এর অনুমোদন প্রয়োজন।",
  },
  "Access Control & MFA Policy": {
    sharedGroups: ["mfa_enforcement", "access_review"],
    preferredControls: ["SOC2-CC6.1", "ISO-A.8.5", "INS-MFA-01", "HIPAA-164.312(d)"],
    sections: [
      "1. **Mandatory Multi-Factor Authentication (`SOC2-CC6.1`, `ISO-A.8.5`, `INS-MFA-01`):** Phishing-resistant MFA via Keycloak SSO is required for 100% of corporate email, production cloud consoles, source control, and VPN access.",
      "2. **Quarterly User Access Reviews (`HIPAA-164.312(a)`, `CMMC-AC.L1-3.1.1`):** Managers attest privileged and standard roles every 90 days; leaver access is revoked within 4 hours.",
      "3. **Vendor-Neutral Parity:** Open-source identity tooling (Keycloak) satisfies full control parity when audit exports confirm 100% enrollment.",
    ],
    bangla:
      "সারাংশ (বাংলা): অ্যাক্সেস কন্ট্রোল ও এমএফএ নীতিমালা (SOC2-CC6.1, ISO-A.8.5, INS-MFA-01) অনুযায়ী প্রতিষ্ঠানের সকল কর্মীর ইমেইল, ক্লাউড কনসোল ও ভিপিএন-এ কীক্লোক এসএসও-এর মাধ্যমে এমএফএ বাধ্যতামূলক এবং প্রতি ৯০ দিনে ইউজার অ্যাক্সেস রিভিউ সম্পন্ন করতে হবে।",
  },
  "Backup & Disaster Recovery Policy": {
    sharedGroups: ["immutable_backups"],
    preferredControls: ["ISO-A.8.13", "INS-BKP-02"],
    sections: [
      "1. **3-2-1-1-0 Immutable Architecture (`INS-BKP-02`, `ISO-A.8.13`):** Maintain 3 copies on 2 media types, 1 offsite in `ap-southeast-1`, 1 immutable S3 Object Lock copy segregated from production admin keys, and 0 restore errors.",
      "2. **Quarterly Restore Verification:** Execute and log full database restore drills every 90 days verifying RTO < 30 minutes and RPO < 15 minutes.",
    ],
    bangla:
      "সারাংশ (বাংলা): ব্যাকআপ ও ডিজাস্টার রিকভারি নীতিমালা (ISO-A.8.13, INS-BKP-02) অনুযায়ী ৩-২-১-১-০ ইমিউটেবল অফলাইন ব্যাকআপ সংরক্ষণ এবং প্রতি ৯০ দিনে পুনরুদ্ধার মহড়া (Restore Drill) পরিচালনা করা বাধ্যতামূলক।",
  },
  "Encryption & Key Management Policy": {
    sharedGroups: ["encryption_tls"],
    preferredControls: ["SOC2-CC6.6", "ISO-A.8.24"],
    sections: [
      "1. **Data in Transit (`SOC2-CC6.6`):** Enforce TLS 1.3 across all public APIs, Cloudflare WAF boundaries, and WireGuard administrative VPN tunnels.",
      "2. **Cryptographic Key Lifecycle (`ISO-A.8.24`):** Encrypt customer databases with AES-256 and rotate AWS KMS / database encryption keys every 180 days with audit logs.",
    ],
    bangla:
      "সারাংশ (বাংলা): এনক্রিপশন ও কী ম্যানেজমেন্ট নীতিমালা (SOC2-CC6.6, ISO-A.8.24) অনুযায়ী সকল বাহ্যিক যোগাযোগে TLS 1.3 এবং ডেটাবেসে AES-256 এনক্রিপশনসহ প্রতি ১৮০ দিনে কী রোটেশন বাধ্যতামূলক।",
  },
};

/**
 * Agent 2: Policy Drafter Agent
 * Allowed tools: readControls, readOrgProfile, savePolicyDraft (FORBIDDEN: status="Published").
 * Caps: 1,200 tokens, 10s. Output: Zod PolicyDraftSchema.
 */
export async function runPolicyDrafterAgent(
  state: ShieldPilotState,
  input: PolicyDrafterInput
): Promise<PolicyDrafterResult> {
  const inj = detectPromptInjection(input.policyType);
  if (inj.blocked) {
    return {
      injectionBlocked: true,
      fallbackUsed: false,
      fallbackReason: `Blocked prompt injection pattern: ${inj.matchedPattern}`,
      schemaValid: true,
      output: {
        id: "blocked",
        title: "Blocked Request",
        status: "Pending Human Approval",
        frameworks: ["SOC 2"],
        citedControls: ["SOC2-CC6.1"],
        effectiveCadenceDays: 90,
        contentMd: "Prompt injection attempt blocked by ShieldPilot security guardrail.",
        banglaSummary: null,
        disclaimer: "Decision-support draft; requires Admin approval to publish.",
        engine: "deterministic_fallback",
      },
    };
  }

  const template =
    POLICY_TEMPLATES[input.policyType] ?? POLICY_TEMPLATES["Incident Response Policy"];

  const matchedControls = state.controls.filter(
    (c) =>
      template.preferredControls.includes(c.control_code) ||
      (template.sharedGroups.includes(c.shared_group) &&
        input.frameworks.includes(c.framework))
  );

  // Ensure exact cited controls always include key framework codes (e.g. SOC2-CC7.2 & INS-IRP-04 for Incident Response)
  const citedControls = Array.from(
    new Set([
      ...template.preferredControls.filter((code) =>
        state.controls.some((c) => c.control_code === code)
      ),
      ...matchedControls.map((c) => c.control_code),
    ])
  );

  const effectiveCadenceDays = resolveStrictestCadence(
    state.controls.filter((c) => citedControls.includes(c.control_code))
  );

  const policyId = `pol-${Date.now()}`;
  const title = `${input.policyType} — ${state.organization.name}`;

  const contentMd = [
    `# ${title}`,
    "",
    `- **Organization:** ${state.organization.name} (${state.organization.headcount} staff, ${state.organization.industry})`,
    `- **Target Frameworks:** ${input.frameworks.join(", ")}`,
    `- **Cited Control IDs:** ${citedControls.map((c) => `\`${c}\``).join(", ")}`,
    `- **Governing Review Cadence:** Every **${effectiveCadenceDays} days** (strictest cadence across overlapping frameworks)`,
    `- **Workflow Status:** \`Pending Human Approval\` (AI agents cannot publish policies directly)`,
    "",
    "## Control Requirements & Implementation",
    ...template.sections,
    "",
    "---",
    "*Decision-support policy draft grounded in ShieldPilot loaded controls; requires human Compliance Admin approval in `/admin` to publish.*",
  ].join("\n");

  const deterministicOutput: PolicyDraftOutput = {
    id: policyId,
    title,
    status: "Pending Human Approval",
    frameworks: input.frameworks,
    citedControls,
    effectiveCadenceDays,
    contentMd,
    banglaSummary: input.includeBangla ? template.bangla : null,
    disclaimer: "Decision-support draft; requires Admin approval to publish.",
    engine: "deterministic_fallback",
  };

  const llmAttempt = await invokeHybridJsonLlm({
    systemPrompt:
      "You are ShieldPilot Policy Drafter Agent. Return strict JSON matching PolicyDraftSchema. status MUST be 'Pending Human Approval'. Cite ONLY provided control codes.",
    userPrompt: JSON.stringify({
      org: state.organization.name,
      policyType: input.policyType,
      frameworks: input.frameworks,
      includeBangla: Boolean(input.includeBangla),
      allowedControls: citedControls,
      effectiveCadenceDays,
      baseline: deterministicOutput,
    }),
    schema: PolicyDraftSchema,
    maxTokens: 1200,
    simulateSchemaViolation: input.simulateSchemaViolation,
  });

  if (llmAttempt.data && !llmAttempt.fallbackUsed) {
    const citCheck = verifyCitationsExist(llmAttempt.data.citedControls);
    if (citCheck.valid) {
      // Hard harness invariant: agent can NEVER output Published
      const enforced: PolicyDraftOutput = {
        ...llmAttempt.data,
        id: policyId,
        status: "Pending Human Approval",
        effectiveCadenceDays,
        engine: "llm",
      };
      return {
        output: enforced,
        fallbackUsed: false,
        fallbackReason: null,
        schemaValid: true,
      };
    }
  }

  return {
    output: deterministicOutput,
    fallbackUsed: llmAttempt.fallbackUsed,
    fallbackReason: llmAttempt.fallbackReason,
    schemaValid: PolicyDraftSchema.safeParse(deterministicOutput).success,
  };
}
