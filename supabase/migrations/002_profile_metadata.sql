-- Add metadata & sync timestamp columns for student_profiles
alter table public.student_profiles
  add column if not exists email text,
  add column if not exists full_name text,
  add column if not exists updated_at timestamptz not null default now();

create or replace function public.touch_student_profile_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_student_profiles_updated_at on public.student_profiles;
create trigger trg_student_profiles_updated_at
  before update on public.student_profiles
  for each row
  execute function public.touch_student_profile_updated_at();
