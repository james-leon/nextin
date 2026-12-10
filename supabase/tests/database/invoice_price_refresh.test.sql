-- pgTAP — facture périmée (`20261210090000_invoice_price_refresh.sql`) : une facture ouverte n'est réutilisée que si
-- elle est encore au prix actuel ; sinon elle passe en `void` (« price_changed ») et une nouvelle facture est émise au
-- prix actuel ; son lien de paiement ne permet plus de payer ; une facture payée n'est jamais touchée.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(25);
alter table public.branch_settings alter column customer_name_mode set default 'off';

create schema tests;
create function tests.login_as(p_id uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims', json_build_object('sub', p_id, 'role', 'authenticated', 'aal', 'aal1')::text, true);
  perform set_config('role', 'authenticated', true);
end $$;
create function tests.logout() returns void language plpgsql as $$
begin
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', '', true);
end $$;
create temp table vals (name text primary key, v text) on commit drop;
grant all on vals to authenticated, anon;
create function tests.v(p_name text) returns text language sql as $$ select v from vals where name = p_name $$;
grant usage on schema tests to authenticated, anon;
grant execute on all functions in schema tests to authenticated, anon;

insert into auth.users (id, instance_id, aud, role, email, created_at) values
  ('9f000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'wintek@prix.test', now()),
  ('9f000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dir@prix.test', now());
insert into public.platform_admins (user_id) values ('9f000000-0000-0000-0000-0000000000a1');

-- Établissement en essai, une agence ; TVA à 0 pour des montants lisibles.
update public.platform_settings set vat_rate = 0;
select tests.login_as('9f000000-0000-0000-0000-0000000000a1');
insert into vals select 'r', public.admin_create_organization(jsonb_build_object(
  'name', 'Clinique Prix', 'type', 'clinic', 'locale', 'fr', 'slug', 'pgtap-prix',
  'plan_id', (select id from public.plans where code = 'starter'), 'trial_days', 30,
  'owner_email', 'dir@prix.test', 'branch_name', 'Akwa', 'services', '[]'::jsonb, 'reason', 'Test'))::text;
select tests.logout();
insert into vals select 'org', tests.v('r')::jsonb ->> 'organization_id';
select tests.login_as('9f000000-0000-0000-0000-0000000000a2');
select public.accept_invitation(tests.v('r')::jsonb ->> 'token');
select tests.logout();
insert into vals select 'sub', id::text from public.subscriptions where organization_id = tests.v('org')::uuid;
insert into vals select 'plan', id::text from public.plans where code = 'business';

-- ─── Ancien prix : Business (ex-Pro) à 45 000, facture ouverte ───────────────
update public.plans set base_price_xaf = 45000 where id = tests.v('plan')::uuid;
insert into vals select 'old', (public.issue_invoice(tests.v('sub')::uuid, tests.v('plan')::uuid, 'monthly')).id::text;
insert into vals select 'old_token', public.create_pay_link(tests.v('old')::uuid);
select is((select total_xaf from public.invoices where id = tests.v('old')::uuid), 45000, 'facture émise à 45 000');

-- ─── Facture ouverte au bon prix : réutilisée, aucun doublon ─────────────────
select is((public.issue_invoice(tests.v('sub')::uuid, tests.v('plan')::uuid, 'monthly')).id, tests.v('old')::uuid,
  'même formule, même période, même prix : la facture ouverte est réutilisée');
select is((select count(*)::integer from public.invoices where subscription_id = tests.v('sub')::uuid), 1, 'aucune facture en double');
select is((select status::text from public.invoices where id = tests.v('old')::uuid), 'open', 'facture réutilisée toujours ouverte');

-- Page Abonnement : la facture ouverte est au prix actuel, son total s'affiche sur « Payer ».
select tests.login_as('9f000000-0000-0000-0000-0000000000a2');
insert into vals select 'ov', public.billing_overview(tests.v('org')::uuid)::text;
select tests.logout();
select is(tests.v('ov')::jsonb #>> '{open_invoice,id}', tests.v('old'), 'billing_overview : facture ouverte exposée');
select is((tests.v('ov')::jsonb #>> '{open_invoice,current}')::boolean, true, 'billing_overview : facture ouverte au prix actuel');
select is((tests.v('ov')::jsonb #>> '{open_invoice,total_xaf}')::integer, 45000, 'billing_overview : total de la facture ouverte');

-- ─── Prix modifié : Business à 59 900 ────────────────────────────────────────
update public.plans set base_price_xaf = 59900 where id = tests.v('plan')::uuid;
select tests.login_as('9f000000-0000-0000-0000-0000000000a2');
insert into vals select 'ov2', public.billing_overview(tests.v('org')::uuid)::text;
select tests.logout();
select is((tests.v('ov2')::jsonb #>> '{open_invoice,current}')::boolean, false, 'billing_overview : facture ouverte périmée signalée');
select is((tests.v('ov2')::jsonb -> 'plans') @> jsonb_build_array(jsonb_build_object('id', tests.v('plan'),
  'monthly', jsonb_build_object('total', 59900))), true, 'billing_overview : prix du bouton = 59 900');

-- Paiement depuis la page Abonnement (même chemin que le bouton « Payer »).
select tests.login_as('9f000000-0000-0000-0000-0000000000a2');
insert into vals select 'co', public.billing_checkout(tests.v('org')::uuid, tests.v('plan')::uuid, 'monthly')::text;
select tests.logout();
insert into vals select 'new', id::text from public.invoices where number = tests.v('co')::jsonb ->> 'invoice';
select isnt(tests.v('new')::uuid, tests.v('old')::uuid, 'facture ouverte au mauvais prix : nouvelle facture émise');
select is((select total_xaf from public.invoices where id = tests.v('new')::uuid), 59900, 'nouvelle facture au prix actuel (59 900)');
select is((tests.v('co')::jsonb ->> 'total_xaf')::integer, 59900, 'billing_checkout renvoie le même total que le bouton');
select is((select status::text from public.invoices where id = tests.v('old')::uuid), 'void', 'ancienne facture annulée');
select is((select void_reason from public.invoices where id = tests.v('old')::uuid), 'price_changed', 'motif : prix modifié');
select is((select total_xaf from public.invoices where id = tests.v('old')::uuid), 45000, 'ancienne facture : montant inchangé (immuable)');
select is((select count(*)::integer from public.invoices where subscription_id = tests.v('sub')::uuid and status = 'open'), 1,
  'une seule facture à payer');
select is((select payload -> 'voided' -> 0 ->> 'reason' from public.subscription_events
  where type = 'invoice_issued' and payload ->> 'invoice_id' = tests.v('new') limit 1), 'price_changed',
  'événement d''émission : annulation tracée');

-- Ancien lien de paiement : facture annulée, paiement impossible.
select is((public.pay_invoice_view(tests.v('old_token')) ->> 'status'), 'void', '/pay/<ancien jeton> : facture annulée');
select throws_ok(format($$ select public.start_payment(%L, 'fake', 'mtn_momo', '+237677123456') $$, tests.v('old_token')),
  'P0410', 'link_expired', 'ancien lien : paiement refusé');
select is((select count(*)::integer from public.payments where invoice_id = tests.v('old')::uuid), 0, 'aucun paiement créé sur l''ancienne facture');

-- ─── Une facture payée n'est jamais touchée ─────────────────────────────────
update public.invoices set status = 'paid', paid_at = now(), paid_channel = 'mtn_momo' where id = tests.v('new')::uuid;
update public.plans set base_price_xaf = 70000 where id = tests.v('plan')::uuid;
insert into vals select 'third', (public.issue_invoice(tests.v('sub')::uuid, tests.v('plan')::uuid, 'monthly')).id::text;
select isnt(tests.v('third')::uuid, tests.v('new')::uuid, 'facture payée jamais réutilisée');
select is((select status::text from public.invoices where id = tests.v('new')::uuid), 'paid', 'facture payée : toujours payée');
select is((select void_reason from public.invoices where id = tests.v('new')::uuid), null, 'facture payée : aucun motif d''annulation');
select is((select total_xaf from public.invoices where id = tests.v('new')::uuid), 59900, 'facture payée : montant inchangé');

-- Droits : la fonction de comparaison n'est pas appelable par les comptes.
set local role authenticated;
select throws_ok($$ select public.invoice_price_current(null::uuid) $$, '42501', null,
  'invoice_price_current : réservée à la base');
reset role;

select * from finish();
rollback;
