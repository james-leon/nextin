-- LOT 6b (maquette v2 26) : e-mails des rendez-vous. Ajouts seulement (compatible avec le code en ligne) :
-- la vue d'un rendez-vous pour les messages donne aussi l'adresse de l'agence (rappels) et le créneau demandé par le
-- patient (« Demandé » barré quand l'accueil propose un autre créneau). Jamais de donnée du patient.

create or replace function public.appointment_notification_view(p_appointment uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', a.id,
    'status', a.status,
    'starts_at', a.starts_at,
    'timezone', b.timezone,
    'practitioner', public.practitioner_label(a.practitioner_id),
    'service', s.name,
    'branch', b.name,
    'organization', o.name,
    -- Rendez-vous issu d'une demande en ligne : lien vers la page de la demande dans les messages.
    'request_token', r.public_token,
    'address', nullif(concat_ws(', ', nullif(b.address, ''), nullif(b.city, '')), ''),
    'requested_starts_at', r.preferred_starts_at
  )
  from public.appointments a
  join public.branches b on b.id = a.branch_id
  join public.organizations o on o.id = a.organization_id
  join public.services s on s.id = a.service_id
  left join lateral (
    select q.public_token, q.preferred_starts_at from public.appointment_requests q where q.appointment_id = a.id limit 1
  ) r on true
  where a.id = p_appointment;
$$;

revoke execute on function public.appointment_notification_view(uuid) from public, anon, authenticated;
