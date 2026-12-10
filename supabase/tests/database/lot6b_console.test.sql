-- pgTAP — LOT 6b : console Wintek (maquette v2 25). Vue d'ensemble, tableau des abonnements (pilotes compris,
-- filtres), fiche d'un abonnement (factures, utilisation du mois), « Annuler la facture » (motif, facture ouverte
-- seulement, paiement en cours refusé, journalisée), droits (super admin seulement), arrondi de la TVA.
begin;
create extension if not exists pgtap with schema extensions;
set search_path = public, extensions;

select plan(35);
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
  ('8f000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'wintek@console.test', now()),
  ('8f000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'dir@console.test', now());
insert into public.platform_admins (user_id) values ('8f000000-0000-0000-0000-0000000000a1');

-- Établissement en essai (Starter), responsable inscrit ; un établissement pilote (sans abonnement).
select tests.login_as('8f000000-0000-0000-0000-0000000000a1');
insert into vals select 'r', public.admin_create_organization(jsonb_build_object(
  'name', 'Cabinet Console Akwa', 'type', 'clinic', 'locale', 'fr', 'slug', 'pgtap-console',
  'plan_id', (select id from public.plans where code = 'starter'), 'trial_days', 14,
  'owner_email', 'dir@console.test', 'branch_name', 'Akwa', 'services', '[]'::jsonb, 'reason', 'Contrat signé'))::text;
select tests.logout();
insert into vals select 'org', tests.v('r')::jsonb ->> 'organization_id';
select tests.login_as('8f000000-0000-0000-0000-0000000000a2');
select public.accept_invitation(tests.v('r')::jsonb ->> 'token');
select tests.logout();
insert into vals select 'sub', id::text from public.subscriptions where organization_id = tests.v('org')::uuid;
insert into public.organizations (name, slug, type, status) values ('Pilote Console Bonanjo', 'pgtap-console-pilote', 'hospital', 'active');
update public.platform_settings set vat_rate = 0;
insert into vals select 'inv', (public.issue_invoice(tests.v('sub')::uuid)).id::text;

-- ─── Droits ──────────────────────────────────────────────────────────────────
select tests.login_as('8f000000-0000-0000-0000-0000000000a2');
select throws_ok($$ select public.admin_console_overview() $$, '42501', null, 'directeur : vue d''ensemble refusée');
select throws_ok($$ select public.admin_console_subscriptions('all', null) $$, '42501', null, 'directeur : tableau refusé');
select throws_ok(format($$ select public.admin_subscription_view(%L) $$, tests.v('sub')), '42501', null, 'directeur : fiche refusée');
select throws_ok(format($$ select public.admin_void_invoice(%L, 'Erreur de saisie') $$, tests.v('inv')), '42501', null,
  'directeur : annulation de facture refusée');
select tests.logout();
set local role anon;
select throws_ok($$ select public.admin_console_overview() $$, '42501', null, 'visiteur : pas de droit d''exécution');
reset role;

-- ─── Vue d'ensemble ──────────────────────────────────────────────────────────
select tests.login_as('8f000000-0000-0000-0000-0000000000a1');
insert into vals select 'ov', public.admin_console_overview()::text;
select is(jsonb_array_length(tests.v('ov')::jsonb -> 'collected_by_month'), 6, 'encaissements : 6 mois, zéros compris');
select is(tests.v('ov')::jsonb -> 'collected_by_month' -> 5 ->> 'month', to_char(now() at time zone 'Africa/Douala', 'YYYY-MM'),
  'le dernier mois est le mois en cours');
select ok(not exists (select 1 from jsonb_array_elements(tests.v('ov')::jsonb -> 'by_plan') x
  where x ->> 'code' = 'enterprise' and (x ->> 'paying')::integer = 0), 'formule sur devis sans abonné : absente de la répartition');
select ok(exists (select 1 from jsonb_array_elements(tests.v('ov')::jsonb -> 'by_plan') x where x ->> 'code' = 'starter'),
  'formule Starter présente');
select ok((tests.v('ov')::jsonb ->> 'pending_campaigns')::integer >= 0, 'campagnes à valider comptées');

-- ─── Tableau des abonnements ─────────────────────────────────────────────────
insert into vals select 'all', public.admin_console_subscriptions('all', 'Console')::text;
select is((select x ->> 'status' from jsonb_array_elements(tests.v('all')::jsonb -> 'rows') x where x ->> 'organization' = 'Cabinet Console Akwa'),
  'trialing', 'établissement en essai listé');
select is((select x ->> 'status' from jsonb_array_elements(tests.v('all')::jsonb -> 'rows') x where x ->> 'organization' = 'Pilote Console Bonanjo'),
  'pilot', 'établissement pilote listé (sans abonnement)');
select is((select x ->> 'plan_name' from jsonb_array_elements(tests.v('all')::jsonb -> 'rows') x where x ->> 'organization' = 'Pilote Console Bonanjo'),
  'Enterprise', 'pilote : formule de référence (sur devis)');
select is(jsonb_array_length(public.admin_console_subscriptions('trialing', 'Console') -> 'rows'), 1, 'filtre Essai : le pilote n''y est pas');
select is(jsonb_array_length(public.admin_console_subscriptions('unpaid', 'Console') -> 'rows'), 0, 'filtre Impayé : vide');
select ok((public.admin_console_subscriptions('all', null) -> 'counts' ->> 'trialing')::integer >= 1, 'effectif du filtre Essai');
select throws_ok($$ select public.admin_console_subscriptions('pilot', null) $$, 'P0409', 'invalid_state', 'filtre inconnu : refusé');
select tests.logout();
update public.subscriptions set status = 'past_due', grace_ends_at = now() + interval '7 days' where id = tests.v('sub')::uuid;
select tests.login_as('8f000000-0000-0000-0000-0000000000a1');
select is(jsonb_array_length(public.admin_console_subscriptions('unpaid', 'Console') -> 'rows'), 1, 'filtre Impayé : grâce comprise');

-- ─── Fiche ───────────────────────────────────────────────────────────────────
insert into vals select 'view', public.admin_subscription_view(tests.v('sub')::uuid)::text;
select is((tests.v('view')::jsonb -> 'usage' ->> 'users')::integer, 1, 'utilisateurs : le responsable');
select is((tests.v('view')::jsonb -> 'usage' ->> 'max_users')::integer, 5, 'limite d''utilisateurs de la formule');
select is((tests.v('view')::jsonb -> 'usage' -> 'quota' -> 'tickets' ->> 'limit')::integer, 1500, 'tickets du mois : limite de la formule');
select is((tests.v('view')::jsonb -> 'usage' ->> 'alert_percent')::integer, 80, 'seuil d''alerte des réglages');
select is((select x ->> 'status' from jsonb_array_elements(tests.v('view')::jsonb -> 'invoices') x where x ->> 'id' = tests.v('inv')),
  'open', 'facture ouverte listée');
select ok((select x ? 'period_start' from jsonb_array_elements(tests.v('view')::jsonb -> 'invoices') x where x ->> 'id' = tests.v('inv')),
  'facture : période');
select ok(not (tests.v('view')::jsonb -> 'subscription' ? 'billing_phone_e164'), 'numéro de facturation jamais renvoyé');

-- ─── Annuler la facture ──────────────────────────────────────────────────────
select throws_ok(format($$ select public.admin_void_invoice(%L, 'ok') $$, tests.v('inv')), '22023', 'reason_required', 'motif trop court : refusé');
select tests.logout();
insert into public.payments (invoice_id, provider, channel, msisdn_masked, amount_xaf, external_id)
select tests.v('inv')::uuid, 'fake', 'mtn_momo', '+237 6•• •• •• 01', total_xaf, 'nx_PgTapConsolePendin01'
from public.invoices where id = tests.v('inv')::uuid;
select tests.login_as('8f000000-0000-0000-0000-0000000000a1');
select throws_ok(format($$ select public.admin_void_invoice(%L, 'Erreur de saisie') $$, tests.v('inv')), 'P0409', 'payment_in_progress',
  'paiement Mobile Money en cours : refusé');
select tests.logout();
update public.payments set status = 'failed' where external_id = 'nx_PgTapConsolePendin01';
select tests.login_as('8f000000-0000-0000-0000-0000000000a1');
select lives_ok(format($$ select public.admin_void_invoice(%L, 'Erreur de saisie') $$, tests.v('inv')), 'facture ouverte annulée');
select tests.logout();
select is((select status::text || '/' || void_reason from public.invoices where id = tests.v('inv')::uuid), 'void/admin', 'facture annulée (motif admin)');
select is((select payload ->> 'reason' from public.subscription_events where subscription_id = tests.v('sub')::uuid and type = 'invoice_voided'),
  'Erreur de saisie', 'historique : annulation avec le motif');
select is((select diff ->> 'reason' from public.audit_log where action = 'invoice.void' and entity_id = tests.v('inv')::uuid),
  'Erreur de saisie', 'journal d''audit');
select tests.login_as('8f000000-0000-0000-0000-0000000000a1');
select throws_ok(format($$ select public.admin_void_invoice(%L, 'Encore une fois') $$, tests.v('inv')), 'P0409', 'invoice_not_open',
  'facture déjà annulée : refusée');
select tests.logout();

-- Facture payée : jamais annulée.
insert into vals select 'inv2', (public.issue_invoice(tests.v('sub')::uuid)).id::text;
select isnt(tests.v('inv2'), tests.v('inv'), 'nouvelle facture émise après l''annulation');
update public.invoices set status = 'paid', paid_at = now() where id = tests.v('inv2')::uuid;
select tests.login_as('8f000000-0000-0000-0000-0000000000a1');
select throws_ok(format($$ select public.admin_void_invoice(%L, 'Erreur de saisie') $$, tests.v('inv2')), 'P0409', 'invoice_not_open',
  'facture payée : refusée');
select tests.logout();

-- ─── TVA : arrondi au franc (même règle que `withVat`, bouton « Payer … TVA comprise ») ─────────────────────
update public.invoices set status = 'paid' where subscription_id = tests.v('sub')::uuid and status = 'open';
update public.platform_settings set vat_rate = 19.25;
insert into vals select 'inv3', (public.issue_invoice(tests.v('sub')::uuid)).id::text;
select is((select tax_xaf || '/' || total_xaf from public.invoices where id = tests.v('inv3')::uuid), '5756/35656',
  'Starter 29 900 FCFA à 19,25 % : 5 756 de TVA, 35 656 TTC');

select * from finish();
rollback;
