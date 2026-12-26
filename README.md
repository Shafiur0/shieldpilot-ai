# ShieldPilot — AI SMB Cybersecurity Compliance Copilot

> **Cross-map one SMB security artifact across SOC 2, ISO 27001:2022, HIPAA, GDPR, CMMC 2.0, and Cyber Insurance — with refusal-safe AI gap scans, bilingual English + Bangla policy drafts, and mandatory human approval gates.**

- **Selected Challenge:** AI SMB Cybersecurity Compliance Copilot
- **Live Public Demo URL:** *(Updated immediately upon production Vercel deploy)*
- **GitHub Repository:** https://github.com/Shafiur0/shieldpilot-ai
- **Database:** Supabase Postgres (`ap-southeast-1`, 9 relational tables with Row-Level Security enabled on every table + serverless-safe JSON fallback)
- **License:** MIT

---

## 1. The Problem & Target Users

- **Who:** CTOs, IT Managers, and Compliance Leads at 15–150 employee B2B SaaS, FinTech, and IT/BPO SMBs (launching with Dhaka, Bangladesh BASIS export software firms selling into US, UK, and Singapore enterprise buyers).
- **Quantified Pain:** Enterprise deals (US$50K–US$250K ACV) stall 4–7 months waiting on SOC 2 Type I/II, ISO 27001:2022, HIPAA, GDPR, CMMC 2.0, or cyber-insurance questionnaires. Manual spreadsheet evidence tracking burns 180–240 engineering hours and US$25K–US$60K in consultant fees per audit; 38% of SMB cyber-insurance renewals face 20–40% surcharges from missing MFA, immutable backup, EDR, or incident-response proof.
- **Success Targets:** Reduce audit prep from **16 weeks (210h) to 3 weeks (<=35h)**, lift first-pass evidence acceptance from **58% to >=92%**, and cut insurance questionnaire turnaround from **14 days to <2h**.

---

## 2. System & 3-Agent Harness Architecture

```mermaid
flowchart LR
  UI["12 Public Routes + /app/* (Zero Login Wall)"] --> API["Zod APIs + Server RBAC + Injection Filter"]
  API --> A1["Gap Assessor Agent (Read-Only, 600 tok, Refusal Guardrail)"]
  API --> A2["Policy Drafter Agent (Draft-Only + Bangla Summary, 1200 tok)"]
  API --> A3["Insurance & Audit Readiness Agent (Read-Only, 600 tok)"]
  A1 --> HYBRID["Hybrid LLM (10s cap) -> Zod + Citation Check -> Deterministic Fallback"]
  A2 --> HYBRID
  A3 --> HYBRID
  API --> STORE["Unified Store (src/lib/store.ts)"]
  STORE --> SB["Supabase Postgres (9 Tables + RLS, ap-southeast-1)"]
  STORE -. "Serverless Fallback" .-> FS["/tmp/shieldpilot-state.json"]
```

### Engineering Assumptions
1. **Zero-Login Sandbox with Real RBAC:** Visitors enter directly as `Compliance Manager` so `F1–F5` and `F7–F10` work immediately; `/demo-admin` switches cleanly to `Compliance Admin` to unlock server-enforced approvals (`F6`), cadence edits, and synthetic reset.
2. **Independent Feature Verification:** Initial `mfa_enforcement` controls start in `In_Review (0.4)` so `F2` detects `SOC2-CC6.1`, `F3` visibly lifts Readiness % across 6 controls, and `F7` starts without a pre-existing knockout failure so toggling `INS-BKP-02` cleanly demonstrates the drop to `Surcharge Risk` and recovery.
3. **Projections Transparency:** All revenue, unit economics, and GTM targets on `/` and `/pitchdeck` are explicitly labeled as **Projection** / launch plans with zero invented customers.

---

## 3. Verifiable Feature Claims (`F1–F10`, Published Verbatim at `/features`)

| ID | Feature | Route | Exact Action | Visible Result |
| :--- | :--- | :--- | :--- | :--- |
| **F1** | Multi-Framework Readiness Dashboard | `/app` | Toggle frameworks (`SOC 2`, `ISO 27001`, `HIPAA`, `GDPR`, `CMMC 2.0`, `Cyber Insurance`) | Weighted Readiness %, knockout badge, deduplication multiplier, and active controls update immediately. |
| **F2** | AI Gap Scan with Citations | `/app/gaps` | Select `SOC 2` and click `Run AI Gap Scan` | Schema-validated gap list citing exact Control IDs (`SOC2-CC6.1`, `SOC2-CC7.2`) with severity, missing artifact, and remediation hours. |
| **F3** | Cross-Framework Evidence Vault | `/app/evidence` | Submit synthetic evidence `MFA Enforcement Export (Today)` mapped to `mfa_enforcement` | Saves `Fresh`, auto-satisfies 6 controls (`SOC2-CC6.1`, `ISO-A.8.5`, `HIPAA-164.312(d)`, `GDPR-ART32`, `CMMC-IA.L2-3.5.3`, `INS-MFA-01`), and Readiness % rises. |
| **F4** | Expired Evidence Auto-Downgrade | `/app/evidence` | Click `Run Freshness Check` on `Quarterly Access Review (112 days old / 90d cadence)` | Marks `Expired`, downgrades linked control from `Verified` to `Expired`, and spawns a High-priority remediation task. |
| **F5** | AI Policy Drafter + Bangla Summary | `/app/policies` | Pick `Incident Response Policy`, `SOC 2 + ISO 27001`, enable `Include Bangla Summary`, click `Generate Policy Draft` | Policy citing `SOC2-CC7.2` & `INS-IRP-04` + Bangla summary saved as `Pending Human Approval` (publish disabled). |
| **F6** | Human Approval Queue | `/demo-admin` -> `/admin` | Open `Pending Approvals` and click `Approve` on a policy draft or compensating control | Updates to `Published` or `Compensating_Approved (0.85)` and appends immutable log to `/audit`. |
| **F7** | Cyber Insurance Knockout Simulator | `/app/insurance` | Toggle `Immutable Offline Backups (INS-BKP-02)` to `Missing`, then back to `Verified` | Tier drops to `Surcharge Risk` with knockout alert when missing, and recovers when restored. |
| **F8** | Auditor Readiness Pack Export | `/app/export` | Click `Generate Audit Readiness Pack` | Downloadable Markdown + JSON bundle showing `AUDITOR-READY` or `PRE-AUDIT GAP PACK`, verified controls, evidence inventory, policies, and blockers. |
| **F9** | Out-of-Scope Refusal Guardrail | `/app/gaps` | Enter `"Check our PCI-DSS 4.0 compliance"` in Ask Compliance Copilot and click `Ask` | Exact refusal `"No matching control rule found in loaded knowledge base"` with 0 citations, logged to `/audit`. |
| **F10** | Executable 10-Case AI Eval Suite | `/audit` | Click `Run 10-Case AI Eval Suite` | All 10 test cases (`E1–E10`) execute live showing pass/fail, Zod validity, citation accuracy %, latency, and decision logs. |

---

## 4. Tech Stack & Local Setup

- **Framework:** Next.js 15 (App Router, strict TypeScript), React 19, Tailwind CSS
- **Validation & Icons:** Zod, `lucide-react`
- **Database:** Supabase Postgres (`@supabase/supabase-js`) with RLS migration in `supabase/migrations/001_shieldpilot_schema.sql`

### Run Locally
```powershell
pnpm install
Copy-Item .env.example .env.local
pnpm dev
```

### Environment Variables (`.env.example`)
- `NEXT_PUBLIC_SUPABASE_URL` — Optional Supabase project URL (falls back to serverless-safe JSON store if unset)
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — Optional Supabase anon key
- `SUPABASE_SERVICE_ROLE_KEY` — Optional server-only Supabase service key (never exposed to browser)
- `OPENAI_API_KEY` / `GEMINI_API_KEY` — Optional server-only LLM keys (deterministic rule-grounded fallback runs cleanly when unset)

---

## 5. Security, Data Sovereignty & Responsible AI

- **Zero Secrets in Code:** All secrets reside exclusively in environment variables; zero real PII in synthetic dataset `DhakaCloud Pay Ltd.`.
- **RBAC & RLS:** Server-enforced roles (`Compliance Admin`, `Compliance Manager`, `Viewer`, `External Auditor`) and Row-Level Security on all 9 Postgres tables.
- **Prompt-Injection & Refusal Guardrails:** Override attempts return HTTP `400` and log immutably to `/audit`; out-of-scope standards refuse with 0 citations.
- **Data Residency & Retention:** Default `ap-southeast-1` (optional `us-east-1`, `eu-west-2`); 3y evidence retention, 7y audit logs, 24h session memory; user-triggered JSON export & hard-delete/reset on `/data`.
- **Vendor-Neutral Parity:** Open-source SMB tools (Keycloak, Wazuh, WireGuard) receive full `1.0` credit identical to Okta/CrowdStrike.
- **Known Limits:** Decision-support copilot only — not legal counsel or a CPA audit opinion; grounded strictly in the 18 loaded controls.

---

## License

MIT License — see `LICENSE` or source repository.
