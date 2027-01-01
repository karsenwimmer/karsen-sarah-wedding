alter table public.households
  add column guest_list_section text,
  add column save_the_date_status text,
  add column source_household_id uuid references public.households(id) on delete set null,
  add constraint households_guest_list_section_check check (
    guest_list_section in ('karsen_family', 'sarah_family', 'friends', 'family_friends', 'uncategorized')
  ),
  add constraint households_save_the_date_status_check check (
    save_the_date_status in ('submitted', 'partly_listed', 'listed_on_another_form', 'possible_match', 'no_match_found')
  ),
  add constraint households_official_roster_email_check check (
    guest_list_section is null or normalized_email is null
  );

create index households_source_household_idx on public.households (source_household_id)
  where source_household_id is not null;

comment on column public.households.guest_list_section is
  'An official invitation group when present. Original Save the Date records are kept separately.';

create function public.admin_save_invitation_household(
  p_household_id uuid,
  p_household jsonb,
  p_members jsonb
)
returns uuid
language plpgsql
set search_path = public
as $$
declare
  saved_id uuid;
  prior_section text;
  section text;
begin
  if p_household_id is not null then
    select guest_list_section into strict prior_section
    from public.households where id = p_household_id for update;
  end if;

  if p_household_id is null or prior_section is not null then
    section := coalesce(nullif(p_household->>'guest_list_section', ''), prior_section, 'uncategorized');
    -- The public form updates original submissions by normalized email.
    -- Official invitation groups may display that contact email independently.
    p_household := p_household || '{"normalized_email": null}'::jsonb;
  end if;

  saved_id := public.admin_save_household(p_household_id, p_household, p_members);

  if section is not null then
    update public.households
    set guest_list_section = section,
        save_the_date_status = nullif(p_household->>'save_the_date_status', '')
    where id = saved_id;
  end if;

  return saved_id;
end;
$$;

revoke all on function public.admin_save_invitation_household(uuid, jsonb, jsonb)
  from public, anon, authenticated;

grant execute on function public.admin_save_invitation_household(uuid, jsonb, jsonb)
  to service_role;
