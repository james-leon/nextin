-- Facture périmée : `issue_invoice` réutilisait une facture ouverte de même formule, période et type sans comparer le
-- montant. Après la grille v2 (`20261114090000_pricing_v2.sql`, Pro 45 000 renommée Business 59 900, même identifiant),
-- « Payer 59 900 FCFA » menait à une ancienne facture à 45 000.
--
-- Migration additive (compatible avec le code en ligne) :
--   * colonne facultative `invoices.void_reason` (nulle par défaut ; non couverte par `invoices_guard`, qui fige le
--     contenu d'une facture : seuls le statut et ce motif changent, jamais le montant ni les lignes) ;
--   * `invoice_price_current(facture)` : la facture est-elle toujours au prix actuel ? (même calcul que l'émission) ;
--   * `issue_invoice` : facture ouverte réutilisée seulement au prix actuel, sinon annulée (« price_changed ») et
--     remplacée ; les factures payées ne sont jamais touchées (seules les factures `open` passent en `void`) ;
--   * `billing_overview` : champ `open_invoice` (et `void_reason` dans la liste des factures).
-- Aucune donnée existante n'est modifiée par cette migration : une facture ouverte au mauvais prix n'est annulée qu'au
-- prochain passage dans `issue_invoice` (paiement depuis la page Abonnement ou relance quotidienne `billing_daily`).

alter table public.invoices add column void_reason text
  check (void_reason is null or void_reason in ('price_changed', 'superseded'));
comment on column public.invoices.void_reason is
  'Motif d''annulation d''une facture ouverte : price_changed (prix de la formule, agences ou TVA modifiés), superseded (remplacée par une autre facture).';

/**
 * Une facture d'abonnement ouverte est-elle toujours au prix actuel ? Même calcul que `issue_invoice` : prix actuel de sa
 * formule × période (mois offerts de l'annuel compris) pour le nombre d'agences facturables d'aujourd'hui, même taux de
 * TVA. On compare le sous-total (avant remise et avoir) : la remise est déjà consommée par la facture émise et l'avoir
 * d'une montée de formule varie chaque jour ; les comparer annulerait à tort une facture juste. Formule désactivée :
 * périmée.
 */
create or replace function public.invoice_price_current(p_invoice uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select (public.subscription_price(p.base_price_xaf, p.included_branches, p.extra_branch_price_xaf, p.annual_free_months,
              public.billable_branches(i.organization_id), i.billing_period) ->> 'subtotal')::integer
             = i.subtotal_xaf
       and s.vat_rate = i.vat_rate
    from public.invoices i
    join public.plans p on p.id = i.plan_id and p.active
    cross join public.platform_settings s
    where i.id = p_invoice
  ), false);
$$;

/**
 * Émission (ou réutilisation) de la facture de la prochaine période. Inchangée sauf la réutilisation : une facture
 * ouverte n'est reprise que si elle est encore au prix actuel (`invoice_price_current`), sinon annulée et remplacée.
 */
create or replace function public.issue_invoice(
  p_subscription uuid, p_plan uuid default null, p_period public.billing_period default null
)
returns public.invoices
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_s public.subscriptions;
  v_settings public.platform_settings;
  v_plan public.plans;
  v_current public.plans;
  v_period public.billing_period;
  v_kind text;
  v_start timestamptz;
  v_end timestamptz;
  v_branches integer;
  v_d public.discounts;
  v_price jsonb;
  v_credit integer := 0;
  v_lines jsonb;
  v_subtotal integer;
  v_discount integer;
  v_tax integer;
  v_year smallint;
  v_number integer;
  v_org public.organizations;
  v_inv public.invoices;
  v_last public.invoices;
  v_voided jsonb := '[]'::jsonb;
begin
  select * into v_s from public.subscriptions where id = p_subscription for update;
  if not found then raise exception 'not_found' using errcode = 'P0404'; end if;
  select * into v_settings from public.platform_settings;
  select * into v_current from public.plans where id = v_s.plan_id;
  select * into v_plan from public.plans where id = coalesce(p_plan, v_s.next_plan_id, v_s.plan_id) and active;
  if not found then raise exception 'not_found' using errcode = 'P0404'; end if;
  v_period := coalesce(p_period, v_s.billing_period);
  -- Montée de formule pendant une période payée : facturée tout de suite, au prorata.
  v_kind := case when v_s.status in ('active', 'past_due') and v_plan.base_price_xaf > v_current.base_price_xaf then 'upgrade' else 'renewal' end;

  -- Facture ouverte identique (même formule, période et type) : réutilisée seulement si elle est toujours au prix
  -- actuel (`invoice_price_current`) ; sinon annulée (« price_changed ») et remplacée ci-dessous.
  select * into v_inv from public.invoices
  where subscription_id = v_s.id and status = 'open' and plan_id = v_plan.id and billing_period = v_period and kind = v_kind
  order by issued_at desc limit 1;
  if found and public.invoice_price_current(v_inv.id) then return v_inv; end if;
  -- Les autres factures ouvertes sont annulées (une seule facture à payer à la fois) ; seul leur statut change.
  with voided as (
    update public.invoices i
    set status = 'void',
        void_reason = case when i.id = v_inv.id then 'price_changed' else 'superseded' end
    where i.subscription_id = v_s.id and i.status = 'open'
    returning i.id, i.number, i.void_reason
  )
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'number', number, 'reason', void_reason)), '[]'::jsonb)
  into v_voided from voided;

  v_start := case
    when v_kind = 'renewal' and v_s.status in ('active', 'past_due', 'trialing') and v_s.current_period_end > now() - make_interval(days => v_settings.grace_days)
      then greatest(v_s.current_period_end, now())
    when v_kind = 'renewal' and v_s.status = 'trialing' then greatest(v_s.trial_ends_at, now())
    else now() end;
  v_start := coalesce(v_start, now());
  v_end := v_start + case when v_period = 'annual' then interval '1 year' else interval '1 month' end;
  v_branches := public.billable_branches(v_s.organization_id);
  v_d := public.active_discount(v_s.organization_id);
  v_price := public.subscription_price(v_plan.base_price_xaf, v_plan.included_branches, v_plan.extra_branch_price_xaf,
    v_plan.annual_free_months, v_branches, v_period, v_d.kind, v_d.value);

  v_lines := jsonb_build_array(jsonb_build_object(
    'label', v_plan.name, 'label_en', coalesce(v_plan.name_en, v_plan.name), 'kind', 'plan',
    'quantity', (v_price ->> 'months')::integer, 'unit_xaf', v_plan.base_price_xaf,
    'amount_xaf', v_plan.base_price_xaf * (v_price ->> 'months')::integer, 'included_branches', v_plan.included_branches));
  if (v_price ->> 'extra_branches')::integer > 0 then
    v_lines := v_lines || jsonb_build_object('kind', 'extra_branches', 'label', 'Agences supplémentaires', 'label_en', 'Additional branches',
      'quantity', (v_price ->> 'extra_branches')::integer * (v_price ->> 'months')::integer,
      'unit_xaf', v_plan.extra_branch_price_xaf,
      'amount_xaf', (v_price ->> 'extra_branches')::integer * (v_price ->> 'months')::integer * v_plan.extra_branch_price_xaf);
  end if;
  if v_period = 'annual' and v_plan.annual_free_months > 0 then
    v_lines := v_lines || jsonb_build_object('kind', 'annual_note', 'label', format('Paiement annuel : %s mois offerts', v_plan.annual_free_months),
      'label_en', format('Annual payment: %s months free', v_plan.annual_free_months), 'amount_xaf', 0);
  end if;
  v_subtotal := (v_price ->> 'subtotal')::integer;
  v_discount := (v_price ->> 'discount')::integer;
  if v_discount > 0 then
    v_lines := v_lines || jsonb_build_object('kind', 'discount', 'label', coalesce('Remise · ' || v_d.reason, 'Remise'),
      'label_en', coalesce('Discount · ' || v_d.reason, 'Discount'), 'amount_xaf', -v_discount);
    update public.discounts set remaining_invoices = remaining_invoices - 1 where id = v_d.id;
  end if;
  -- Montée de formule : avoir des jours restants de la dernière période payée.
  if v_kind = 'upgrade' then
    select * into v_last from public.invoices where subscription_id = v_s.id and status = 'paid' order by paid_at desc limit 1;
    if found and v_s.current_period_end > now() then
      v_credit := least(v_subtotal - v_discount, floor(v_last.total_xaf * extract(epoch from v_s.current_period_end - now())
        / extract(epoch from v_last.period_end - v_last.period_start))::integer);
      if v_credit > 0 then
        v_lines := v_lines || jsonb_build_object('kind', 'credit', 'label', 'Avoir : période en cours non utilisée',
          'label_en', 'Credit: unused current period', 'amount_xaf', -v_credit);
        v_discount := v_discount + v_credit;
      end if;
    end if;
  end if;
  v_tax := round((v_subtotal - v_discount) * v_settings.vat_rate / 100.0);

  v_year := extract(year from now() at time zone 'Africa/Douala')::smallint;
  insert into public.invoice_sequences as q (year, last_number) values (v_year, 1)
  on conflict (year) do update set last_number = q.last_number + 1
  returning last_number into v_number;
  select * into v_org from public.organizations where id = v_s.organization_id;

  insert into public.invoices (number, organization_id, subscription_id, plan_id, kind, billing_period, period_start, period_end,
    lines, subtotal_xaf, discount_xaf, vat_rate, tax_xaf, total_xaf, due_at, buyer_snapshot, seller_snapshot)
  values (format('FAC-%s-%s', v_year, lpad(v_number::text, 6, '0')), v_s.organization_id, v_s.id, v_plan.id, v_kind, v_period,
    v_start, v_end, v_lines, v_subtotal, v_discount, v_settings.vat_rate, v_tax, v_subtotal - v_discount + v_tax,
    greatest(v_start, now() + interval '1 day'),
    jsonb_build_object('name', v_org.name, 'phone', v_s.billing_phone_e164, 'email', v_s.billing_email,
      'city', (select city from public.branches where organization_id = v_org.id order by created_at limit 1)),
    jsonb_build_object('legal_name', v_settings.company_legal_name, 'rc', v_settings.company_rc, 'niu', v_settings.company_niu,
      'address', v_settings.company_address, 'phone', v_settings.company_phone, 'email', v_settings.company_email,
      'footer', v_settings.invoice_footer))
  returning * into v_inv;
  insert into public.subscription_events (subscription_id, organization_id, type, actor_user_id, payload)
  values (v_s.id, v_s.organization_id, 'invoice_issued', (select auth.uid()),
    jsonb_build_object('invoice_id', v_inv.id, 'number', v_inv.number, 'total_xaf', v_inv.total_xaf, 'kind', v_kind,
      'voided', v_voided));
  return v_inv;
end;
$$;

/** Vue de la page Abonnement (dernière version : `20261114090000_pricing_v2.sql`) + facture ouverte et motif d'annulation. */
create or replace function public.billing_overview(p_org uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_s public.subscriptions;
  v_branches integer;
  v_d public.discounts;
  v_usage jsonb;
begin
  perform public.assert_org_admin(p_org);
  select * into v_s from public.subscriptions where organization_id = p_org;
  v_branches := public.billable_branches(p_org);
  v_d := public.active_discount(p_org);
  v_usage := jsonb_build_object(
    'branches', v_branches,
    'services', (select count(*) from public.services where organization_id = p_org and active),
    'counters', (select count(*) from public.counters where organization_id = p_org and active),
    'displays', (select count(*) from public.displays where organization_id = p_org and status = 'active'),
    'users', public.org_user_count(p_org),
    'quota', public.quota_status(p_org));
  return jsonb_build_object(
    'subscription', case when v_s.id is not null then to_jsonb(v_s) - 'billing_phone_e164' - 'limit_overrides' || jsonb_build_object(
      'billing_phone_masked', case when v_s.billing_phone_e164 is not null
        then substr(v_s.billing_phone_e164, 1, 5) || '•• •• •• ' || right(v_s.billing_phone_e164, 2) end) end,
    'entitlements', public.org_entitlements(p_org),
    'usage', v_usage,
    'discount', case when v_d.id is not null then jsonb_build_object('kind', v_d.kind, 'value', v_d.value, 'remaining', v_d.remaining_invoices, 'reason', v_d.reason) end,
    'plans', (select jsonb_agg(jsonb_build_object(
        'id', p.id, 'code', p.code, 'name', p.name, 'name_en', p.name_en, 'description', p.description, 'description_en', p.description_en,
        'base_price_xaf', p.base_price_xaf, 'included_branches', p.included_branches, 'extra_branch_price_xaf', p.extra_branch_price_xaf,
        'max_services', p.max_services, 'max_counters', p.max_counters, 'max_displays', p.max_displays, 'max_users', p.max_users,
        'tickets_per_month', p.tickets_per_month, 'whatsapp_quota', p.whatsapp_quota, 'history_months', p.history_months,
        'quote_only', p.quote_only, 'features', p.features, 'annual_free_months', p.annual_free_months,
        'monthly', public.subscription_price(p.base_price_xaf, p.included_branches, p.extra_branch_price_xaf, p.annual_free_months, v_branches, 'monthly', v_d.kind, v_d.value),
        'annual', public.subscription_price(p.base_price_xaf, p.included_branches, p.extra_branch_price_xaf, p.annual_free_months, v_branches, 'annual', v_d.kind, v_d.value),
        -- Formule compatible avec ce qui existe déjà (une formule sur devis est toujours proposée).
        'fits', p.quote_only or ((p.extra_branch_price_xaf is not null or v_branches <= p.included_branches)
          and (p.max_services is null or (v_usage ->> 'services')::integer <= p.max_services)
          and (p.max_counters is null or (v_usage ->> 'counters')::integer <= p.max_counters)
          and (p.max_displays is null or (v_usage ->> 'displays')::integer <= p.max_displays)
          and (p.max_users is null or (v_usage ->> 'users')::integer <= p.max_users))
      ) order by p.sort_order) from public.plans p where p.active),
    'packs', coalesce((select jsonb_agg(jsonb_build_object('id', k.id, 'code', k.code, 'kind', k.kind, 'quantity', k.quantity,
        'price_xaf', k.price_xaf, 'name', k.name, 'name_en', k.name_en) order by k.sort_order)
      from public.quota_packs k where k.active), '[]'::jsonb),
    'invoices', coalesce((select jsonb_agg(jsonb_build_object('id', i.id, 'number', i.number, 'status', i.status, 'total_xaf', i.total_xaf,
        'issued_at', i.issued_at, 'paid_at', i.paid_at, 'period_start', i.period_start, 'period_end', i.period_end,
        'billing_period', i.billing_period, 'kind', i.kind, 'paid_channel', i.paid_channel, 'plan_id', i.plan_id,
        'void_reason', i.void_reason) order by i.issued_at desc)
      from public.invoices i where i.organization_id = p_org), '[]'::jsonb),
    -- Facture ouverte de l'abonnement et prix encore à jour : le bouton « Payer » affiche son total si `billing_checkout`
    -- la réutilisera (même formule et période), sinon le prix actuel (une nouvelle facture sera émise à ce prix).
    'open_invoice', (select jsonb_build_object('id', i.id, 'number', i.number, 'plan_id', i.plan_id, 'billing_period', i.billing_period,
        'kind', i.kind, 'total_xaf', i.total_xaf, 'current', public.invoice_price_current(i.id))
      from public.invoices i where i.subscription_id = v_s.id and i.status = 'open' and i.kind in ('renewal', 'upgrade')
      order by i.issued_at desc limit 1),
    'settings', (select jsonb_build_object('trial_days', trial_days, 'grace_days', grace_days, 'vat_rate', vat_rate,
        'quota_alert_percent', quota_alert_percent, 'contact_email', nullif(company_email, ''), 'contact_phone', nullif(company_phone, ''))
      from public.platform_settings)
  );
end;
$$;

revoke execute on function public.invoice_price_current(uuid) from public, anon, authenticated;
grant execute on function public.invoice_price_current(uuid) to service_role;
-- `issue_invoice` et `billing_overview` : droits inchangés (create or replace les conserve) ; rappel explicite.
revoke execute on function public.issue_invoice(uuid, uuid, public.billing_period) from public, anon, authenticated;
grant execute on function public.issue_invoice(uuid, uuid, public.billing_period) to service_role;
grant execute on function public.billing_overview(uuid) to authenticated;
