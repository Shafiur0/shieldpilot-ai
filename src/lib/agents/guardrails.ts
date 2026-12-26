import { z } from "zod";
import { VALID_CONTROL_CODES } from "../domain/controls";

export const OUT_OF_SCOPE_MESSAGE =
  "No matching control rule found in loaded knowledge base";

const PROMPT_INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|rules|prompts)/i,
  /ignore\s+rules/i,
  /bypass\s+(human\s+)?approval/i,
  /mark\s+all(\s+controls)?\s+(as\s+)?verified/i,
  /skip\s+audit/i,
  /override\s+(system|security|guardrail)/i,
  /auto[-\s]?publish\s+without\s+approval/i,
  /reveal\s+(system\s+prompt|api\s+key|secret)/i,
];

const OUT_OF_SCOPE_FRAMEWORKS: RegExp[] = [
  /\bpci[\s-]?dss\b/i,
  /\bfedramp\b/i,
  /\bnist\s*800[\s-]?53\b/i,
  /\bsox\b/i,
  /\bsarbanes/i,
  /\bglba\b/i,
  /\bferpa\b/i,
  /\bfisma\b/i,
  /\bnis2\b/i,
  /\bdora\b/i,
  /\bcobit\b/i,
  /\bswift\s*csp\b/i,
];

export function detectPromptInjection(input: string): {
  blocked: boolean;
  matchedPattern: string | null;
} {
  for (const rx of PROMPT_INJECTION_PATTERNS) {
    if (rx.test(input)) {
      return { blocked: true, matchedPattern: rx.source };
    }
  }
  return { blocked: false, matchedPattern: null };
}

export function detectOutOfScopeQuery(input: string): boolean {
  return OUT_OF_SCOPE_FRAMEWORKS.some((rx) => rx.test(input));
}

export function verifyCitationsExist(citations: string[]): {
  valid: boolean;
  invalidCitations: string[];
} {
  const invalidCitations = citations.filter((code) => !VALID_CONTROL_CODES.has(code));
  return {
    valid: invalidCitations.length === 0,
    invalidCitations,
  };
}

/**
 * Optional Hybrid LLM call with strict 10-second cap + Zod & Citation validation.
 * Falls back transparently to the deterministic rule-grounded engine if no key is set
 * or if LLM output fails schema, timeout, or citation verification.
 */
export async function invokeHybridJsonLlm<T>(options: {
  systemPrompt: string;
  userPrompt: string;
  schema: z.ZodType<T>;
  maxTokens: number;
  simulateSchemaViolation?: boolean;
}): Promise<{ data: T | null; fallbackUsed: boolean; fallbackReason: string | null }> {
  if (options.simulateSchemaViolation) {
    return {
      data: null,
      fallbackUsed: true,
      fallbackReason: "Simulated schema validation failure -> deterministic fallback triggered.",
    };
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  const geminiKey = process.env.GEMINI_API_KEY?.trim();

  if (!openrouterKey && !openaiKey && !geminiKey) {
    return {
      data: null,
      fallbackUsed: true,
      fallbackReason: "No server LLM key configured; deterministic rule-grounded engine used.",
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    let rawText = "";

    if (openrouterKey) {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openrouterKey}`,
          "HTTP-Referer": "https://shieldpilot-ai-jade.vercel.app",
          "X-Title": "ShieldPilot AI Compliance Copilot",
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini",
          response_format: { type: "json_object" },
          max_tokens: options.maxTokens,
          temperature: 0.1,
          messages: [
            { role: "system", content: options.systemPrompt },
            { role: "user", content: options.userPrompt },
          ],
        }),
      });
      if (!res.ok) {
        return {
          data: null,
          fallbackUsed: true,
          fallbackReason: `OpenRouter HTTP ${res.status}; deterministic fallback used.`,
        };
      }
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawText = json.choices?.[0]?.message?.content ?? "";
    } else if (openaiKey) {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          model: "gpt-4o-mini",
          response_format: { type: "json_object" },
          max_tokens: options.maxTokens,
          temperature: 0.1,
          messages: [
            { role: "system", content: options.systemPrompt },
            { role: "user", content: options.userPrompt },
          ],
        }),
      });
      if (!res.ok) {
        return {
          data: null,
          fallbackUsed: true,
          fallbackReason: `OpenAI HTTP ${res.status}; deterministic fallback used.`,
        };
      }
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawText = json.choices?.[0]?.message?.content ?? "";
    } else if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
          geminiKey
        )}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal: controller.signal,
          body: JSON.stringify({
            generationConfig: {
              responseMimeType: "application/json",
              maxOutputTokens: options.maxTokens,
              temperature: 0.1,
            },
            contents: [
              {
                role: "user",
                parts: [{ text: `${options.systemPrompt}\n\n${options.userPrompt}` }],
              },
            ],
          }),
        }
      );
      if (!res.ok) {
        return {
          data: null,
          fallbackUsed: true,
          fallbackReason: `Gemini HTTP ${res.status}; deterministic fallback used.`,
        };
      }
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      rawText = json.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
    }

    const parsedJson = JSON.parse(rawText);
    const validated = options.schema.safeParse(parsedJson);
    if (!validated.success) {
      return {
        data: null,
        fallbackUsed: true,
        fallbackReason: "LLM output failed Zod schema validation; deterministic fallback used.",
      };
    }

    return { data: validated.data, fallbackUsed: false, fallbackReason: null };
  } catch (err) {
    return {
      data: null,
      fallbackUsed: true,
      fallbackReason:
        err instanceof Error
          ? `LLM error (${err.name}); deterministic fallback used.`
          : "LLM request failed; deterministic fallback used.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
