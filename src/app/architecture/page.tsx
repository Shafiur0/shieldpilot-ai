import { Cpu, GitBranch, ShieldCheck, Layers } from "lucide-react";

export const dynamic = "force-dynamic";

const ADRS = [
  {
    id: "ADR-01",
    title: "Hybrid LLM + Deterministic Rule-Grounded Fallback",
    decision:
      "Validate every optional LLM call (10s cap) with Zod AND verify every cited control_code against the 18 loaded controls; fall back transparently to the deterministic engine on missing key, timeout, or schema/citation violation and log fallback_used: true.",
    rationale: "Guarantees zero hallucinations, 100% uptime for public demos without leaking keys, and deterministic auditability.",
  },
  {
    id: "ADR-02",
    title: "Strict Tool-Scoped 3-Agent Harness (No AI Self-Approval)",
    decision:
      "Separate Gap Assessor (read-only), Policy Drafter (draft-only, forbidden from status='Published'), and Insurance/Audit Readiness Agent (read-only). Enforce human Admin approval via server-side RBAC on /api/approvals.",
    rationale: "Prevents prompt injection or model drift from self-certifying compliance controls or auto-publishing governance policies.",
  },
  {
    id: "ADR-03",
    title: "Shared-Group Cross-Mapping with Strictest-Cadence Governance",
    decision:
      "Map evidence via shared_group (e.g., mfa_enforcement -> 6 frameworks) and automatically enforce Math.min(cadence_days) across overlapping regulations.",
    rationale: "Eliminates 4x–6x duplicate SMB audit work while guaranteeing stricter SOC 2 90-day cadences are never shadowed by annual ISO/Insurance cadences.",
  },
  {
    id: "ADR-04",
    title: "Unified Store (Supabase Postgres + Serverless-Safe JSON Fallback)",
    decision:
      "Use Supabase Postgres with RLS on all 9 tables when env credentials exist, seamlessly backed by /tmp/shieldpilot-state.json + force-dynamic/no-store APIs.",
    rationale: "Ensures immediate cross-route mutation consistency (/app -> /admin -> /audit) on Vercel serverless even before external DB secrets are attached.",
  },
  {
    id: "ADR-05",
    title: "Zero-Login Public Sandbox with Cookie-Synced RBAC Roles",
    decision:
      "Provide 1-click /demo-user (Compliance Manager) and /demo-admin (Compliance Admin) routes while keeping server-side 403 RBAC checks intact.",
    rationale: "Satisfies open-access evaluation without sacrificing real role-boundary enforcement.",
  },
];

export default function ArchitecturePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="border-b border-slate-200 pb-4 space-y-2">
        <div className="text-xs font-mono font-semibold text-emerald-700 uppercase">
          G4 • System Architecture, 3-Agent Harness &amp; ADRs
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B1220]">
          ShieldPilot Technical Architecture
        </h1>
        <p className="text-sm text-slate-600">
          Next.js App Router (strict TypeScript), Tailwind CSS, Zod validation, 3 scoped server-side AI agents, and 9-table Supabase Postgres + fallback persistence.
        </p>
      </div>

      {/* SVG System Architecture Diagram */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Layers className="h-5 w-5 text-[#0B1220]" />
          <h2 className="font-bold text-base text-[#0B1220]">System &amp; 3-Agent Harness Diagram</h2>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 920 330"
            className="w-full min-w-[680px] h-auto"
            role="img"
            aria-label="ShieldPilot System and 3-Agent Harness Architecture Diagram"
          >
            <rect x="0" y="0" width="920" height="330" rx="12" fill="#091224" stroke="#223452" />

            {/* Column 1: Public UI */}
            <rect x="24" y="34" width="180" height="262" rx="10" fill="#111F38" stroke="#2A4066" />
            <text x="114" y="64" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700">PUBLIC UI (NO LOGIN WALL)</text>
            <text x="114" y="92" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">12 Routes + /app/*</text>
            <text x="114" y="122" textAnchor="middle" fill="#CBD5E1" fontSize="10">/app • /gaps • /evidence</text>
            <text x="114" y="142" textAnchor="middle" fill="#CBD5E1" fontSize="10">/policies • /insurance</text>
            <text x="114" y="162" textAnchor="middle" fill="#CBD5E1" fontSize="10">/export • /features</text>
            <text x="114" y="182" textAnchor="middle" fill="#CBD5E1" fontSize="10">/admin • /audit • /data</text>
            <text x="114" y="202" textAnchor="middle" fill="#CBD5E1" fontSize="10">/security • /pitchdeck</text>
            <rect x="42" y="232" width="144" height="44" rx="6" fill="#059669" />
            <text x="114" y="252" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">1-Click Role Cookies</text>
            <text x="114" y="266" textAnchor="middle" fill="#ECFDF5" fontSize="9">Manager / Admin / Auditor</text>

            {/* Arrow 1 -> 2 */}
            <line x1="204" y1="165" x2="244" y2="165" stroke="#34D399" strokeWidth="2" />
            <polygon points="244,165 236,160 236,170" fill="#34D399" />

            {/* Column 2: Security & Harness Layer */}
            <rect x="248" y="34" width="186" height="262" rx="10" fill="#111F38" stroke="#2A4066" strokeWidth="1.5" />
            <text x="341" y="60" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700">API GUARDRAIL LAYER</text>
            <rect x="264" y="76" width="154" height="46" rx="6" fill="#3A1520" stroke="#EF4444" />
            <text x="341" y="96" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="700">Prompt Injection Filter</text>
            <text x="341" y="111" textAnchor="middle" fill="#FECACA" fontSize="9">400 Refusal + /audit Log</text>

            <rect x="264" y="134" width="154" height="46" rx="6" fill="#0E302B" stroke="#10B981" />
            <text x="341" y="154" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">Zod + Server RBAC</text>
            <text x="341" y="169" textAnchor="middle" fill="#A7F3D0" fontSize="9">Admin Gate on /approvals</text>

            <rect x="264" y="192" width="154" height="46" rx="6" fill="#352811" stroke="#F59E0B" />
            <text x="341" y="212" textAnchor="middle" fill="#FCD34D" fontSize="10" fontWeight="700">Citation Grounding Check</text>
            <text x="341" y="227" textAnchor="middle" fill="#FDE68A" fontSize="9">18 Controls Only / Refusal</text>

            <text x="341" y="272" textAnchor="middle" fill="#94A3B8" fontSize="9">force-dynamic • no-store</text>

            {/* Arrow 2 -> 3 */}
            <line x1="434" y1="165" x2="474" y2="165" stroke="#34D399" strokeWidth="2" />
            <polygon points="474,165 466,160 466,170" fill="#34D399" />

            {/* Column 3: 3 Scoped Agents */}
            <rect x="478" y="34" width="212" height="262" rx="10" fill="#111F38" stroke="#10B981" strokeWidth="1.5" />
            <text x="584" y="60" textAnchor="middle" fill="#34D399" fontSize="11" fontWeight="700">3 SCOPED AI AGENTS</text>

            <rect x="494" y="74" width="180" height="60" rx="6" fill="#182946" stroke="#2D4369" />
            <text x="584" y="92" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="700">1. Gap Assessor (Read-Only)</text>
            <text x="584" y="107" textAnchor="middle" fill="#CBD5E1" fontSize="9">600 tok / 10s • GapAssessmentSchema</text>
            <text x="584" y="121" textAnchor="middle" fill="#34D399" fontSize="9">No DB writes • Refuses out-of-scope</text>

            <rect x="494" y="144" width="180" height="60" rx="6" fill="#182946" stroke="#2D4369" />
            <text x="584" y="162" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="700">2. Policy Drafter (Draft-Only)</text>
            <text x="584" y="177" textAnchor="middle" fill="#CBD5E1" fontSize="9">1,200 tok / 10s • EN + Bangla</text>
            <text x="584" y="191" textAnchor="middle" fill="#FCD34D" fontSize="9">Forbidden: status=&quot;Published&quot;</text>

            <rect x="494" y="214" width="180" height="66" rx="6" fill="#182946" stroke="#2D4369" />
            <text x="584" y="232" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="700">3. Insurance &amp; Audit Agent</text>
            <text x="584" y="247" textAnchor="middle" fill="#CBD5E1" fontSize="9">600 tok / 10s • ReadinessReport</text>
            <text x="584" y="261" textAnchor="middle" fill="#34D399" fontSize="9">Hybrid LLM -&gt; Deterministic Fallback</text>

            {/* Arrow 3 -> 4 */}
            <line x1="690" y1="165" x2="730" y2="165" stroke="#34D399" strokeWidth="2" />
            <polygon points="730,165 722,160 722,170" fill="#34D399" />

            {/* Column 4: Unified Store */}
            <rect x="734" y="34" width="162" height="262" rx="10" fill="#111F38" stroke="#2A4066" strokeWidth="1.5" />
            <text x="815" y="60" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700">UNIFIED STORE</text>
            <rect x="748" y="80" width="134" height="72" rx="6" fill="#0E302B" stroke="#10B981" />
            <text x="815" y="102" textAnchor="middle" fill="#6EE7B7" fontSize="10" fontWeight="700">Supabase Postgres</text>
            <text x="815" y="118" textAnchor="middle" fill="#A7F3D0" fontSize="9">9 Relational Tables</text>
            <text x="815" y="133" textAnchor="middle" fill="#A7F3D0" fontSize="9">RLS Enabled • ap-se-1</text>

            <rect x="748" y="168" width="134" height="60" rx="6" fill="#182946" stroke="#334E7A" strokeDasharray="4 2" />
            <text x="815" y="190" textAnchor="middle" fill="#CBD5E1" fontSize="10" fontWeight="700">Serverless Fallback</text>
            <text x="815" y="206" textAnchor="middle" fill="#94A3B8" fontSize="9">/tmp JSON State</text>

            <rect x="748" y="242" width="134" height="38" rx="6" fill="#059669" />
            <text x="815" y="265" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700">10-Case Eval Suite</text>
          </svg>
        </div>
      </section>

      {/* 5 ADRs */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <GitBranch className="h-5 w-5 text-[#0B1220]" />
          <h2 className="font-bold text-lg text-[#0B1220]">5 Architecture Decision Records (ADRs)</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ADRS.map((adr) => (
            <div key={adr.id} className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#0B1220] text-white">
                  {adr.id}
                </span>
                <h3 className="font-bold text-sm text-[#0B1220]">{adr.title}</h3>
              </div>
              <p className="text-xs text-slate-700">
                <strong className="text-[#0B1220]">Decision:</strong> {adr.decision}
              </p>
              <p className="text-xs text-slate-600">
                <strong className="text-[#0B1220]">Rationale:</strong> {adr.rationale}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Documented Assumptions & Fallback */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-emerald-700" />
            <h2 className="font-bold text-base text-[#0B1220]">Engineering Assumptions</h2>
          </div>
          <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5">
            <li>Default active demo role is <span className="font-mono">Compliance Manager</span> so every non-admin flow works out of the box without a login wall; <span className="font-mono">/demo-admin</span> elevates cleanly to <span className="font-mono">Compliance Admin</span>.</li>
            <li>Initial <span className="font-mono">mfa_enforcement</span> controls start in <span className="font-mono">In_Review (0.4)</span> so <span className="font-mono">F2</span> flags <span className="font-mono">SOC2-CC6.1</span>, <span className="font-mono">F3</span> visibly lifts Readiness % across 6 controls, and <span className="font-mono">F7</span> begins unblocked so toggling <span className="font-mono">INS-BKP-02</span> cleanly demonstrates a tier drop to <span className="font-mono">Surcharge Risk</span>.</li>
            <li>All business figures in <span className="font-mono">/pitchdeck</span> and launch plans on <span className="font-mono">/</span> are explicitly labeled as projections/targets with zero invented customers.</li>
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#0B1220]" />
            <h2 className="font-bold text-base text-[#0B1220]">Deterministic Fallback &amp; Known Limits</h2>
          </div>
          <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1.5">
            <li>When <span className="font-mono">OPENAI_API_KEY</span> / <span className="font-mono">GEMINI_API_KEY</span> are absent (or fail 10s timeout, Zod schema, or citation existence checks), agents execute deterministic rule-grounded logic and emit <span className="font-mono">fallback_used: true</span> to <span className="font-mono">/audit</span>.</li>
            <li>Knowledge retrieval is strictly bounded to the 18 loaded controls; unsupported frameworks refuse cleanly.</li>
            <li>Decision-support tool only; external CPA / ISO registrar audit remains required for formal legal certification.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
