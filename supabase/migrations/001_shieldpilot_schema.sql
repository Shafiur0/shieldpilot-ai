-- ShieldPilot: 9 Relational Tables with Row-Level Security (RLS) Enabled
-- Region: ap-southeast-1 (Singapore) | Synthetic Demo Dataset (Zero Real PII)

CREATE TABLE IF NOT EXISTS public.organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  industry TEXT NOT NULL,
  headcount INTEGER NOT NULL CHECK (headcount > 0),
  region TEXT NOT NULL,
  active_frameworks TEXT[] NOT NULL DEFAULT '{}',
  handles_ephi BOOLEAN NOT NULL DEFAULT FALSE,
  soc2_type TEXT NOT NULL DEFAULT 'Type II',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.framework_controls (
  id TEXT PRIMARY KEY,
  control_code TEXT UNIQUE NOT NULL,
  framework TEXT NOT NULL,
  title TEXT NOT NULL,
  requirement_text TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('Critical', 'High', 'Medium')),
  cadence_days INTEGER NOT NULL CHECK (cadence_days > 0),
  is_knockout BOOLEAN NOT NULL DEFAULT FALSE,
  shared_group TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS public.evidence_items (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  shared_group TEXT NOT NULL,
  artifact_type TEXT NOT NULL,
  tool_stack TEXT NOT NULL,
  collected_at TIMESTAMPTZ NOT NULL,
  cadence_days INTEGER NOT NULL CHECK (cadence_days > 0),
  status TEXT NOT NULL CHECK (status IN ('Fresh', 'Expiring_Soon', 'Expired', 'In_Review')),
  owner_role TEXT NOT NULL,
  notes TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.control_assessments (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  control_code TEXT NOT NULL REFERENCES public.framework_controls(control_code) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('Verified', 'Compensating_Approved', 'In_Review', 'Expired', 'Missing', 'N/A')),
  compensating_rationale TEXT,
  expires_at TIMESTAMPTZ,
  approved_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.policies (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  frameworks TEXT[] NOT NULL DEFAULT '{}',
  cited_controls TEXT[] NOT NULL DEFAULT '{}',
  content_md TEXT NOT NULL,
  bangla_summary TEXT,
  version TEXT NOT NULL DEFAULT 'v1.0',
  status TEXT NOT NULL CHECK (status IN ('Pending Human Approval', 'Published', 'Rejected')),
  approved_by TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.remediation_tasks (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  control_code TEXT NOT NULL REFERENCES public.framework_controls(control_code) ON DELETE CASCADE,
  title TEXT NOT NULL,
  priority TEXT NOT NULL CHECK (priority IN ('Critical', 'High', 'Medium')),
  est_hours INTEGER NOT NULL CHECK (est_hours >= 0),
  status TEXT NOT NULL CHECK (status IN ('Open', 'In Progress', 'Completed')),
  due_date TIMESTAMPTZ NOT NULL
);

CREATE TABLE IF NOT EXISTS public.approval_requests (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  rationale TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Approved', 'Rejected')),
  requested_by TEXT NOT NULL,
  decided_by TEXT,
  decided_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS public.audit_logs (
  id TEXT PRIMARY KEY,
  org_id TEXT NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
  actor_type TEXT NOT NULL CHECK (actor_type IN ('AI_AGENT', 'HUMAN', 'SYSTEM')),
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  target_ref TEXT NOT NULL,
  citations TEXT[] NOT NULL DEFAULT '{}',
  schema_valid BOOLEAN NOT NULL DEFAULT TRUE,
  fallback_used BOOLEAN NOT NULL DEFAULT FALSE,
  details_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.ai_eval_runs (
  id TEXT PRIMARY KEY,
  run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  total_cases INTEGER NOT NULL,
  passed_cases INTEGER NOT NULL,
  citation_accuracy_pct INTEGER NOT NULL,
  results_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

-- Enable Row-Level Security (RLS) on every table
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.framework_controls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evidence_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.control_assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.remediation_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.approval_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_eval_runs ENABLE ROW LEVEL SECURITY;

-- Public sandbox read/write policies scoped strictly to synthetic demo org 'dhakacloud-pay'
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_org_read' AND tablename = 'organizations') THEN
    CREATE POLICY demo_org_read ON public.organizations FOR ALL USING (id = 'dhakacloud-pay') WITH CHECK (id = 'dhakacloud-pay');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_controls_read' AND tablename = 'framework_controls') THEN
    CREATE POLICY demo_controls_read ON public.framework_controls FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_evidence_rw' AND tablename = 'evidence_items') THEN
    CREATE POLICY demo_evidence_rw ON public.evidence_items FOR ALL USING (org_id = 'dhakacloud-pay') WITH CHECK (org_id = 'dhakacloud-pay');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_assessments_rw' AND tablename = 'control_assessments') THEN
    CREATE POLICY demo_assessments_rw ON public.control_assessments FOR ALL USING (org_id = 'dhakacloud-pay') WITH CHECK (org_id = 'dhakacloud-pay');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_policies_rw' AND tablename = 'policies') THEN
    CREATE POLICY demo_policies_rw ON public.policies FOR ALL USING (org_id = 'dhakacloud-pay') WITH CHECK (org_id = 'dhakacloud-pay');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_tasks_rw' AND tablename = 'remediation_tasks') THEN
    CREATE POLICY demo_tasks_rw ON public.remediation_tasks FOR ALL USING (org_id = 'dhakacloud-pay') WITH CHECK (org_id = 'dhakacloud-pay');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_approvals_rw' AND tablename = 'approval_requests') THEN
    CREATE POLICY demo_approvals_rw ON public.approval_requests FOR ALL USING (org_id = 'dhakacloud-pay') WITH CHECK (org_id = 'dhakacloud-pay');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_audit_rw' AND tablename = 'audit_logs') THEN
    CREATE POLICY demo_audit_rw ON public.audit_logs FOR ALL USING (org_id = 'dhakacloud-pay') WITH CHECK (org_id = 'dhakacloud-pay');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'demo_evals_rw' AND tablename = 'ai_eval_runs') THEN
    CREATE POLICY demo_evals_rw ON public.ai_eval_runs FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;
