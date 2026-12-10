-- LOT 6b — Console Wintek (maquette v2 25). Migration additive, compatible avec le code déjà en ligne :
--   * `admin_console_overview()` : chiffres du mois, encaissements des 6 derniers mois (mois sans paiement compris),
--     abonnements payants par formule, campagnes à valider ;
--   * `admin_console_subscriptions(status, query)` : tableau des abonnements, établissements pilotes compris (sans
--     abonnement), filtres Essai / Actif / Impayé (grâce ou lecture seule) / Suspendu et leurs effectifs ;
--   * `admin_subscription_view(subscription)` : fiche d'un abonnement (factures détaillées, utilisation du mois) ;
--   * `admin_void_invoice(invoice, reason)` : « Annuler la facture » (facture ouverte seulement, motif obligatoire) ;
--   * `invoices.void_reason` accepte « admin » ; type d'événement « invoice_voided ».
-- Rien n'est modifié dans les données existantes. Les fonctions existantes (`admin_revenue`, `admin_subscriptions`,
-- `admin_subscription_detail`) restent en place pour le code déjà en ligne.

alter table public.invoices drop constraint if exists invoices_void_reason_check;
alter table public.invoices add constraint invoices_void_reason_check
  check (void_reason is null or void_reason in ('price_changed', 'superseded', 'admin'));

alter table public.subscription_events drop constraint subscription_events_type_check;
alter table public.subscription_events add constraint subscription_events_type_check check (type in ('trial_started', 'no_trial',
  'invoice_issued', 'paid', 'renewed', 'grace_started', 'read_only', 'suspended', 'reactivated', 'days_granted', 'discount_applied',
  'plan_changed', 'plan_change_scheduled', 'deleted', 'moderation', 'limits_set', 'payment_cancelled', 'invoice_voided'));

/**
 * Vue d'ensemble de la console : revenu mensuel récurrent (annuel lissé sur 12 mois), encaissé ce mois-ci, nombre
 * d'abonnements payants (actifs ou en grâce), essais convertis sur 12 mois, encaissements des 6 derniers mois
 * (Douala, mois en cours compris, zéros compris), abonnements payants par formule (formules sur devis seulement si
 * elles en ont) et campagnes publicitaires à valider.
 */
create or replace function public.admin_console_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_month date := date_trunc('month', now() at time zone 'Africa/Douala')::date;
  v_month_start timestamptz := (date_trunc('month', now() at time zone 'Africa/Douala')) at time zone 'Africa/Douala';
begin
  perform public.assert_platform_admin();
  return jsonb_build_object(
    'mrr_xaf', coalesce((
      select sum(case when i.billing_period = 'annual' then round(i.total_xaf / 12.0) else i.total_xaf end)::integer
      from public.subscriptions s
      join lateral (select * from public.invoices i where i.subscription_id = s.id and i.status = 'paid' order by i.paid_at desc limit 1) i on true
      where s.status in ('active', 'past_due')), 0),
    'collected_month_xaf', coalesce((select sum(total_xaf)::integer from public.invoices where status = 'paid' and paid_at >= v_month_start), 0),
    'paying', (select count(*)::integer from public.subscriptions where status in ('active', 'past_due')),
    'trials_started', (select count(distinct subscription_id)::integer from public.subscription_events
      where type = 'trial_started' and created_at > now() - interval '12 months'),
    'trials_converted', (select count(distinct e.subscription_id)::integer from public.subscription_events e
      where e.type = 'paid' and e.created_at > now() - interval '12 months'
        and exists (select 1 from public.subscription_events t where t.subscription_id = e.subscription_id and t.type = 'trial_started'
                    and t.created_at > now() - interval '12 months')),
    'collected_by_month', (select jsonb_agg(jsonb_build_object('month', to_char(m, 'YYYY-MM'), 'total_xaf', coalesce(x.t, 0)) order by m)
      from generate_series(v_month - interval '5 months', v_month, interval '1 month') as m
      left join (select date_trunc('month', paid_at at time zone 'Africa/Douala') as mm, sum(total_xaf)::integer as t
                 from public.invoices where status = 'paid' and paid_at >= (v_month - interval '5 months') at time zone 'Africa/Douala'
                 group by 1) x on x.mm = m),
    'by_plan', coalesce((select jsonb_agg(jsonb_build_object('code', code, 'name', name, 'name_en', name_en, 'paying', paying) order by sort_order) from (
      select p.code, p.name, p.name_en, p.sort_order, count(s.id) filter (where s.status in ('active', 'past_due'))::integer as paying
      from public.plans p left join public.subscriptions s on s.plan_id = p.id
      group by p.id) x where not exists (select 1 from public.plans q where q.code = x.code and q.quote_only) or paying > 0), '[]'::jsonb),
    'pending_campaigns', (select count(*)::integer from public.ad_campaigns where status = 'pending_review')
  );
end;
$$;

/**
 * Tableau des abonnements de la console : un abonnement par établissement, plus les établissements pilotes (sans
 * abonnement, statut « pilot »). Filtres : all, trialing, active, unpaid (grâce ou lecture seule), suspended.
 * Renvoie `rows` et `counts` (effectif de chaque filtre, sans la recherche).
 */
create or replace function public.admin_console_subscriptions(p_status text default 'all', p_query text default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_q text := nullif(trim(coalesce(p_query, '')), '');
begin
  perform public.assert_platform_admin();
  if p_status not in ('all', 'trialing', 'active', 'unpaid', 'suspended') then
    raise exception 'invalid_state' using errcode = 'P0409';
  end if;
  return jsonb_build_object(
    'rows', coalesce((
      select jsonb_agg(r - 'sort_key' - 'sort_date' order by (r ->> 'sort_key')::integer, r ->> 'sort_date' nulls last, r ->> 'organization')
      from (
        select jsonb_build_object(
          'id', s.id, 'organization_id', o.id, 'organization', o.name, 'org_type', o.type,
          'plan_name', p.name, 'plan_name_en', p.name_en, 'status', s.status, 'billing_period', s.billing_period,
          'trial_ends_at', s.trial_ends_at, 'current_period_end', s.current_period_end, 'grace_ends_at', s.grace_ends_at,
          'branches', public.billable_branches(o.id),
          'last_payment', (select jsonb_build_object('paid_at', i.paid_at, 'total_xaf', i.total_xaf)
                           from public.invoices i where i.subscription_id = s.id and i.status = 'paid' order by i.paid_at desc limit 1),
          'sort_key', case s.status when 'past_due' then 0 when 'read_only' then 1 when 'trialing' then 2 when 'suspended' then 4 else 3 end,
          'sort_date', coalesce(s.current_period_end, s.trial_ends_at)
        ) as r
        from public.subscriptions s
        join public.organizations o on o.id = s.organization_id
        join public.plans p on p.id = s.plan_id
        where (p_status = 'all' or (p_status = 'unpaid' and s.status in ('past_due', 'read_only')) or s.status::text = p_status)
          and (v_q is null or o.name ilike '%' || v_q || '%')
        union all
        -- Établissements pilotes : sans abonnement, tout compris (référence : formule sur devis), sans échéance.
        select jsonb_build_object(
          'id', null, 'organization_id', o.id, 'organization', o.name, 'org_type', o.type,
          'plan_name', (select name from public.plans where quote_only order by sort_order limit 1),
          'plan_name_en', (select name_en from public.plans where quote_only order by sort_order limit 1),
          'status', 'pilot', 'billing_period', null, 'trial_ends_at', null, 'current_period_end', null, 'grace_ends_at', null,
          'branches', public.billable_branches(o.id), 'last_payment', null, 'sort_key', 5, 'sort_date', null
        )
        from public.organizations o
        where p_status = 'all' and o.status <> 'pending'
          and not exists (select 1 from public.subscriptions s where s.organization_id = o.id)
          and (v_q is null or o.name ilike '%' || v_q || '%')
      ) x
    ), '[]'::jsonb),
    'counts', jsonb_build_object(
      'all', (select count(*) from public.subscriptions)
        + (select count(*) from public.organizations o where o.status <> 'pending'
           and not exists (select 1 from public.subscriptions s where s.organization_id = o.id)),
      'trialing', (select count(*) from public.subscriptions where status = 'trialing'),
      'active', (select count(*) from public.subscriptions where status = 'active'),
      'unpaid', (select count(*) from public.subscriptions where status in ('past_due', 'read_only')),
      'suspended', (select count(*) from public.subscriptions where status = 'suspended'))
  );
end;
$$;

/**
 * Fiche d'un abonnement (console) : abonnement, établissement, formule, factures détaillées (période, état, motif
 * d'annulation, moyen de paiement), historique, et utilisation du mois (tickets, messages WhatsApp, utilisateurs avec
 * les invitations en attente, seuil d'alerte).
 */
create or replace function public.admin_subscription_view(p_subscription uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_s public.subscriptions;
  v_e jsonb;
begin
  perform public.assert_platform_admin();
  select * into v_s from public.subscriptions where id = p_subscription;
  if not found then raise exception 'not_found' using errcode = 'P0404'; end if;
  v_e := public.org_entitlements(v_s.organization_id);
  return jsonb_build_object(
    'subscription', to_jsonb(v_s) - 'billing_phone_e164',
    'plan', (select jsonb_build_object('code', code, 'name', name, 'name_en', name_en) from public.plans where id = v_s.plan_id),
    'organization', (select jsonb_build_object('id', id, 'name', name, 'type', type, 'status', status, 'suspended_reason', suspended_reason)
                     from public.organizations where id = v_s.organization_id),
    'events', coalesce((select jsonb_agg(jsonb_build_object('type', type, 'payload', payload, 'created_at', created_at) order by created_at desc)
                        from (select * from public.subscription_events where subscription_id = v_s.id order by created_at desc limit 50) e), '[]'::jsonb),
    'invoices', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'number', i.number, 'status', i.status, 'kind', i.kind,
        'total_xaf', i.total_xaf, 'period_start', i.period_start, 'period_end', i.period_end, 'issued_at', i.issued_at,
        'due_at', i.due_at, 'paid_at', i.paid_at, 'paid_channel', i.paid_channel, 'void_reason', i.void_reason,
        'manual', exists (select 1 from public.manual_payments m where m.invoice_id = i.id and m.cancelled_at is null)) order by i.issued_at desc)
      from public.invoices i where i.subscription_id = v_s.id or (i.organization_id = v_s.organization_id and i.kind = 'extension')), '[]'::jsonb),
    'usage', jsonb_build_object(
      'quota', public.quota_status(v_s.organization_id),
      'users', public.org_user_count(v_s.organization_id) + (select count(*)::integer from public.invitations
        where organization_id = v_s.organization_id and accepted_at is null and expires_at > now()),
      'max_users', (v_e ->> 'max_users')::integer,
      'alert_percent', coalesce((select quota_alert_percent::integer from public.platform_settings), 80))
  );
end;
$$;

/**
 * « Annuler la facture » (console) : facture ouverte seulement, motif obligatoire (3 à 200 caractères). Passe en
 * `void` (motif `admin`) ; une facture payée ou déjà annulée est refusée (`invoice_not_open`), de même qu'une
 * facture dont un paiement Mobile Money est en cours (`payment_in_progress`). Journalisée.
 */
create or replace function public.admin_void_invoice(p_invoice uuid, p_reason text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_i public.invoices;
  v_reason text := trim(coalesce(p_reason, ''));
begin
  perform public.assert_platform_admin();
  perform public.assert_mfa(null, false);
  if char_length(v_reason) not between 3 and 200 then raise exception 'reason_required' using errcode = '22023'; end if;
  select * into v_i from public.invoices where id = p_invoice for update;
  if not found then raise exception 'not_found' using errcode = 'P0404'; end if;
  if v_i.status <> 'open' then raise exception 'invoice_not_open' using errcode = 'P0409'; end if;
  if exists (select 1 from public.payments where invoice_id = v_i.id and status = 'pending' and created_at > now() - interval '30 minutes') then
    raise exception 'payment_in_progress' using errcode = 'P0409';
  end if;
  update public.invoices set status = 'void', void_reason = 'admin' where id = v_i.id returning * into v_i;
  if v_i.subscription_id is not null then
    insert into public.subscription_events (subscription_id, organization_id, type, actor_user_id, payload)
    values (v_i.subscription_id, v_i.organization_id, 'invoice_voided', (select auth.uid()),
      jsonb_build_object('invoice', v_i.number, 'reason', v_reason));
  end if;
  perform public.audit(v_i.organization_id, 'invoice.void', 'invoice', v_i.id, jsonb_build_object('number', v_i.number, 'reason', v_reason));
  return jsonb_build_object('id', v_i.id, 'number', v_i.number, 'status', v_i.status);
end;
$$;

revoke execute on function public.admin_console_overview(), public.admin_console_subscriptions(text, text),
  public.admin_subscription_view(uuid), public.admin_void_invoice(uuid, text) from public, anon, authenticated;
grant execute on function public.admin_console_overview(), public.admin_console_subscriptions(text, text),
  public.admin_subscription_view(uuid), public.admin_void_invoice(uuid, text) to authenticated;
