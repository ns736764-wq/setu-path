create table public.student_profiles (
 user_id uuid primary key references auth.users on delete cascade default auth.uid(),
 notebook jsonb not null check (pg_column_size(notebook)<1000000)
);
create table public.participation (
 user_id uuid primary key references auth.users on delete cascade default auth.uid(),
 region text check(length(region)<=80), underserved boolean,
 surfaced integer not null check(surfaced between 0 and 100000),
 applied integer not null check(applied between 0 and 100000),
 interviewed integer not null check(interviewed between 0 and applied),
 selected integer not null check(selected between 0 and applied)
);
alter table public.student_profiles enable row level security;
alter table public.participation enable row level security;
revoke all on public.student_profiles, public.participation from anon, authenticated;
grant select, insert, update, delete on public.student_profiles, public.participation to authenticated;
create policy own_profile on public.student_profiles for all to authenticated using (user_id=auth.uid()) with check(user_id=auth.uid());
create policy own_report on public.participation for all to authenticated using (user_id=auth.uid()) with check(user_id=auth.uid());
-- Owner-only report. Small groups are suppressed.
create view public.regional_participation as
select region, underserved, count(*) as participants, sum(surfaced) as opportunities_shown,
sum(applied) as applications, sum(interviewed) as interviews, sum(selected) as selections
from public.participation group by region, underserved having count(*) >= 5;
revoke all on public.regional_participation from public, anon, authenticated;
