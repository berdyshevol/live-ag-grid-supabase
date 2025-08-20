-- User profiles to store orgId and role
create table public.user_profiles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  org_id uuid not null,
  role text not null default 'member',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  
  unique(user_id)
);

-- RLS for user_profiles
alter table public.user_profiles enable row level security;

create policy "users_can_view_own_profile"
on public.user_profiles for select
using (auth.uid() = user_id);

create policy "users_can_update_own_profile"
on public.user_profiles for update
using (auth.uid() = user_id);

-- Function to automatically create profile on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.user_profiles (user_id, org_id, role)
  values (
    new.id, 
    coalesce(new.raw_user_meta_data->>'org_id', '00000000-0000-0000-0000-000000000000')::uuid,
    coalesce(new.raw_user_meta_data->>'role', 'member')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to create profile on user signup
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();