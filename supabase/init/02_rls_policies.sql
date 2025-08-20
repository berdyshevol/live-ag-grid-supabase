alter table public."User" enable row level security;

-- ⚠️  NOTE: These RLS policies only work when using Supabase's PostgREST API
-- Since we use Prisma directly, we must enforce orgId filtering in our repository layer

create policy "user_select_by_org"
on public."User" for select
using ( (current_setting('request.jwt.claims', true)::jsonb->>'org_id')::uuid = "orgId"::uuid );

create policy "user_insert_by_org"
on public."User" for insert
with check ( (current_setting('request.jwt.claims', true)::jsonb->>'org_id')::uuid = "orgId"::uuid );

create policy "user_update_by_org"
on public."User" for update
using ( (current_setting('request.jwt.claims', true)::jsonb->>'org_id')::uuid = "orgId"::uuid );

create policy "user_delete_by_org"
on public."User" for delete
using ( (current_setting('request.jwt.claims', true)::jsonb->>'org_id')::uuid = "orgId"::uuid );