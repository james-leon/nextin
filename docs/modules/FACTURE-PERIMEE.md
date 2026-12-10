# Facture périmée et logos Mobile Money

## Le bug

Sur `/app/o/<org>/billing`, le bouton affichait « Payer 59 900 FCFA », mais `/pay/<jeton>` montrait FAC-2026-000002 à
45 000 FCFA, ligne « Pro ».

- **D'où vient « 59 900 »** : `PlanPicker` (`components/billing/plan-picker.tsx`) affiche `selected[period].total`, le
  devis calculé par `billing_overview` avec `public.subscription_price(base_price_xaf, agences, période, remise)`,
  c'est-à-dire le **prix actuel** de la formule Business (59 900, grille v2).
- **D'où vient « 45 000 »** : `billing_checkout` appelle `issue_invoice`, qui réutilisait toute facture ouverte de même
  formule, période et type **sans comparer le montant**. La facture émise avant la grille v2, quand la formule
  s'appelait Pro à 45 000, avait le même identifiant de formule (`20261114090000_pricing_v2.sql` renomme la ligne). Les
  lignes de la facture sont figées : on y lit donc encore « Pro ».
- `BillingBanner` n'affiche aucun montant : son lien « Payer » ouvre la page Abonnement.

## Correctif (migration additive `20261210090000_invoice_price_refresh.sql`)

- Nouvelle colonne `invoices.void_reason` (`price_changed` / `superseded`, nulle par défaut). Elle n'est pas couverte
  par `invoices_guard` : le montant et les lignes restent immuables.
- `invoice_price_current(facture)` (service role) : le sous-total recalculé maintenant (prix actuel × période, mois
  offerts de l'annuel compris, agences facturables du jour) est-il égal à celui de la facture, avec le même taux de
  TVA ? On compare le **sous-total** et non le total, pour deux raisons :
  - la remise est déjà consommée par la facture émise (`remaining_invoices` décrémenté) ;
  - l'avoir d'une montée de formule change chaque jour.
  Les comparer ferait annuler et réémettre à tort une facture juste.
- `issue_invoice` : la facture ouverte n'est réutilisée que si `invoice_price_current`. Sinon elle passe en `void`
  (`price_changed`), les autres factures ouvertes en `void` (`superseded`, comme avant), puis une facture est émise au
  prix actuel. Seules les factures `open` changent, et seulement leur statut et ce motif. Annulations tracées dans
  l'événement `invoice_issued` (`payload.voided`). `SECURITY DEFINER`, `search_path = ''`, droits inchangés.
- `billing_overview` : champ `open_invoice` (facture d'abonnement ouverte, `current`) et `void_reason` dans la liste.
- **Bouton « Payer »** : `payAmount` (`lib/billing/pay-amount.ts`, testé) affiche le total de la facture ouverte si elle
  sera réutilisée (même formule, même période, `current`), sinon le devis. C'est la même règle que `issue_invoice`, donc
  le montant du bouton est celui de la facture ouverte par `billing_checkout`.
- **Ancien lien** : `/pay/<jeton>` d'une facture `void` affiche « Facture annulée » (`pay.voidTitle` / `pay.voidBody`),
  sans formulaire. `start_payment` refuse déjà (`link_expired`).
- **Aucune donnée modifiée par la migration** : une facture ouverte au mauvais prix n'est annulée qu'au prochain
  passage dans `issue_invoice` (bouton « Payer » ou relance quotidienne `billing_daily`).

Écarts connus, inchangés et déjà signalés à l'écran :
- le devis est hors taxe (« Prix hors taxe », TVA à 0 par défaut) ;
- en montée de formule, l'avoir des jours restants est déduit sur la facture (`upgradeNote`).

## Logos sur `/pay`

- Pastilles texte « MoMo » / « OM » remplacées par les logos officiels : `<img>` 32 × 32, coins de 8 px,
  `object-cover`, `alt=""` et `aria-hidden` (le libellé de l'opérateur suit). Les variables `--brand-mtn` /
  `--brand-orange-money` sont supprimées : elles ne servaient qu'ici.
- Budget : les fichiers fournis (192 px, 17 Ko + 29 Ko) auraient fait dépasser les 200 Ko. Les originaux sont gardés
  dans `design/logo/operateurs/*-192.png`. `public/brand/` sert des versions 64 px (2×, palette PNG : 0,9 Ko et 1,8 Ko).
- Pour compenser :
  - les images PNG de `/brand` ne reçoivent plus les en-têtes de document (CSP…), comme `/_next/static` ; les SVG les
    gardent (vérifié par `e2e/security.spec.ts`) ;
  - la page ne transmet plus que les erreurs qu'elle peut afficher (`PAY_ERRORS`) au lieu de `common` et `errors`
    entiers.
- Poids mesuré sur téléphone :
  - avant : 203 061 octets (198 Ko ; iPhone 204 168) ;
  - après : 203 278 octets (199 Ko arrondi ; iPhone 204 369) ;
  - plafond : 204 800 octets. La marge reste très faible.
- Les autres « MTN MoMo » du code sont du texte (modèles WhatsApp approuvés, FAQ), pas des pastilles : inchangés.
- Captures : `docs/captures/pay-logos/pay-light.png`, `pay-dark.png`.

## Tests

- pgTAP `invoice_price_refresh.test.sql` (25 assertions) :
  - facture au bon prix réutilisée, sans doublon ;
  - prix 45 000 → 59 900 : nouvelle facture à 59 900, ancienne en `void` (`price_changed`), montant inchangé ;
  - ancien lien : `pay_invoice_view` renvoie `void` et `start_payment` est refusé ;
  - une facture payée n'est jamais touchée ;
  - `billing_overview.open_invoice` ;
  - droits.
- Vitest : `lib/billing/pay-amount.test.ts`.
- Playwright `e2e/billing.spec.ts` (logos en clair et en sombre, axe, « Facture annulée », API refusée, nouvelle
  facture) et `e2e/security.spec.ts` (en-têtes).
