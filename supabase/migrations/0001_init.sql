-- Cold Outreach Pro — initial multi-tenant schema
-- All tenant tables are scoped by workspace_id with RLS via memberships.

create extension if not exists "uuid-ossp";

create table if not exists workspaces (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  created_by uuid references auth.users(id),
  created_at timestamptz default now()
);

create table if not exists memberships (
  workspace_id uuid references workspaces(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','editor','viewer')),
  created_at timestamptz default now(),
  primary key (workspace_id, user_id)
);

create table if not exists playbooks (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null,
  version int not null default 1,
  is_active boolean not null default true,
  shared_variables jsonb not null,
  agent1 jsonb not null,
  agent2 jsonb not null,
  agent3 jsonb not null,
  agent4 jsonb not null,
  agent5 jsonb not null,
  prompt_cache_key text not null,
  updated_at timestamptz default now()
);
create unique index if not exists playbooks_one_active_per_ws
  on playbooks (workspace_id) where is_active = true;

create table if not exists sender_configs (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  channel text not null check (channel in ('email','linkedin')),
  provider text not null,
  api_key_encrypted text not null,
  from_identity text not null,
  default_campaign_id text,
  inbound_webhook_secret text not null,
  auto_reply_enabled boolean default false,
  created_at timestamptz default now()
);

create table if not exists lead_imports (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  source text not null check (source in ('csv','apollo','clay','manual')),
  status text not null default 'pending',
  row_count int default 0,
  error_log jsonb,
  created_at timestamptz default now()
);

create table if not exists prospects (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  lead_import_id uuid references lead_imports(id) on delete set null,
  email text,
  name text not null,
  title text,
  company text not null,
  linkedin_url text,
  enriched jsonb,
  dossier jsonb,
  score int,
  score_reasoning text,
  qualification_status text not null default 'pending'
    check (qualification_status in ('pending','qualified','rejected')),
  qualification_reason text,
  playbook_version_used int,
  created_at timestamptz default now()
);
create unique index if not exists prospects_email_per_ws
  on prospects (workspace_id, email) where email is not null;
create index if not exists prospects_ws_status on prospects (workspace_id, qualification_status);

create table if not exists threads (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  prospect_id uuid not null references prospects(id) on delete cascade,
  channel text not null check (channel in ('email','linkedin')),
  sender_provider text,
  provider_thread_id text,
  status text not null default 'outbound_sent'
    check (status in ('outbound_sent','replied','closed')),
  last_intent text,
  last_activity_at timestamptz default now()
);
create index if not exists threads_ws_activity on threads (workspace_id, last_activity_at desc);

create table if not exists messages (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  thread_id uuid not null references threads(id) on delete cascade,
  prospect_id uuid not null references prospects(id) on delete cascade,
  direction text not null check (direction in ('outbound','inbound')),
  agent text check (agent in ('agent2','agent3','agent4','agent5','human')),
  variant text check (variant in ('pain','trigger','curiosity')),
  subject text,
  body text not null,
  status text not null default 'draft'
    check (status in ('draft','queued','sent','failed')),
  approval_status text not null default 'pending'
    check (approval_status in ('auto','pending','approved','rejected')),
  llm_model text,
  llm_input_tokens int,
  llm_output_tokens int,
  llm_cache_read_tokens int,
  provider_message_id text,
  sent_at timestamptz,
  created_at timestamptz default now()
);
create index if not exists messages_thread_created on messages (thread_id, created_at);

create table if not exists classifications (
  id uuid primary key default uuid_generate_v4(),
  message_id uuid not null references messages(id) on delete cascade,
  intent text not null,
  confidence int not null,
  reasoning text,
  matched_branch text,
  raw_json jsonb,
  created_at timestamptz default now()
);

-- v2 scheduler state — designed now, populated when Agent 4 ships
create table if not exists sequence_state (
  prospect_id uuid primary key references prospects(id) on delete cascade,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  current_touch int not null default 1,
  next_send_at timestamptz,
  state text not null default 'active'
    check (state in ('active','paused','soft_no_pause','archived')),
  last_event text,
  updated_at timestamptz default now()
);
create index if not exists sequence_state_ws_next
  on sequence_state (workspace_id, next_send_at) where state = 'active';

-- RLS
alter table workspaces enable row level security;
alter table memberships enable row level security;
alter table playbooks enable row level security;
alter table sender_configs enable row level security;
alter table lead_imports enable row level security;
alter table prospects enable row level security;
alter table threads enable row level security;
alter table messages enable row level security;
alter table classifications enable row level security;
alter table sequence_state enable row level security;

-- Helper: is the caller a member of this workspace?
create or replace function is_workspace_member(ws uuid) returns boolean
language sql security definer stable as $$
  select exists (
    select 1 from memberships
    where workspace_id = ws and user_id = auth.uid()
  );
$$;

create policy "members can read workspaces" on workspaces
  for select using (is_workspace_member(id));
create policy "members can update workspaces they own" on workspaces
  for update using (exists (
    select 1 from memberships m
    where m.workspace_id = workspaces.id and m.user_id = auth.uid() and m.role = 'owner'
  ));

create policy "members see their memberships" on memberships
  for select using (user_id = auth.uid() or is_workspace_member(workspace_id));

create policy "tenant read playbooks" on playbooks for select using (is_workspace_member(workspace_id));
create policy "tenant write playbooks" on playbooks for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));

create policy "tenant rw sender_configs" on sender_configs for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));
create policy "tenant rw lead_imports" on lead_imports for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));
create policy "tenant rw prospects" on prospects for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));
create policy "tenant rw threads" on threads for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));
create policy "tenant rw messages" on messages for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));
create policy "tenant r classifications" on classifications for select
  using (exists (select 1 from messages m where m.id = classifications.message_id and is_workspace_member(m.workspace_id)));
create policy "tenant rw sequence_state" on sequence_state for all using (is_workspace_member(workspace_id))
  with check (is_workspace_member(workspace_id));
