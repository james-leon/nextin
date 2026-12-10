# Refonte v2 — LOT 6b : console Wintek (maquette 25), e-mails (maquette 26), raisons d'échec des notifications

Migrations (ajouts seulement, compatibles avec le code en ligne) :

- `20261211090000_lot6b_console.sql` : `admin_console_overview()`, `admin_console_subscriptions(statut, recherche)`,
  `admin_subscription_view(abonnement)`, `admin_void_invoice(facture, motif)` (super admin, `assert_mfa`, motif
  obligatoire, journal `invoice.void`, événement `invoice_voided`), `void_reason` `admin` accepté. pgTAP :
  `lot6b_console.test.sql`.
- `20261212090000_lot6b_emails.sql` : `appointment_notification_view` donne aussi `address` (adresse de l'agence) et
  `requested_starts_at` (créneau demandé). pgTAP : `request_email.test.sql`.

Captures : `docs/captures/lot6b/` (console en 390, 820, 1180, 1440 et 1920 px, clair et sombre) et
`docs/captures/lot6b/emails/` (e-mails à 600 px, français, et anglais pour cinq d'entre eux) —
`e2e/screenshots-v2-lot6b.spec.ts`.

## A. Console Wintek (`/admin`)

- Barre latérale bleu nuit (`PlatformSidebar`) : logo, « Console Wintek », Abonnements, Formules, Publicité (pastille
  orange du nombre de campagnes à valider), E-mails, Réglages, Mon compte, retour à « Mes établissements », personne
  connectée (« Super admin ») en bas. Téléphone : rubriques en liste groupée sous le contenu (`PlatformNavList`).
- Accueil : quatre chiffres en une carte (`StatGroup` : revenu mensuel récurrent, encaissé ce mois-ci, abonnements
  payants, essais convertis sur 12 mois ; les deux premiers seulement sur téléphone), encaissements des six derniers
  mois (mois courant en orange), abonnements payants par formule, filtres segmentés (Tous, Essai, Actif, Impayé,
  Suspendu) et recherche dans l'adresse, tableau sur ordinateur (pastilles Actif vert, Essai bleu, Impayé orange,
  Suspendu gris, Pilote neutre), liste groupée sur téléphone. Un établissement pilote ouvre son back-office.
- Fiche d'un abonnement : statut en ligne orange s'il faut agir, factures (« Encaisser », « Annuler la facture » avec
  motif obligatoire → `admin_void_invoice`, paiement manuel), utilisation du mois (jauges, orange au seuil d'alerte),
  actions en liste groupée ouvrant chacune une feuille (jours offerts, remise, formule, limites sur mesure, suspendre /
  réactiver), invitations du responsable, historique.
- Formules côte à côte (tableau sur ordinateur, essai surligné) et extensions (En vente / Retiré) ; modération des
  publicités en maître-détail (filtres « À valider · n », « En cours », « Toutes ») ; nouvel établissement, paiement
  manuel et réglages en groupes iOS ; réglages enregistrés automatiquement (TVA : « 0 = TVA non applicable (régime
  forfaitaire) », mentions légales vides marquées « À compléter » en orange).

## B. E-mails (maquette 26)

- **Un seul gabarit** : `packages/shared/src/notifications/email-layout.ts` (`renderEmail`, `emailHtml`, `emailText`) —
  icône de l'application + « NextIn », carte blanche (rayon 20 px), titre 21 px, une phrase, contenu, une action
  principale bleu nuit (lien secondaire teinté au plus), pied de page gris. Toujours clair (`color-scheme: light only`),
  tableaux et styles en ligne, version texte brut identique. Blocs : encadré (orange, vert, bleu), code en grand, carte
  date, créneaux (demandé barré, proposé encadré de bleu), lignes et total, jauge.
- Rendez-vous (`email.ts`) : code de vérification, confirmé (carte date, « Voir mon rendez-vous », « Ajouter au
  calendrier » → `/r/<jeton>/calendar`), autre créneau proposé, déplacé, rappels « C'est demain » / « Dans 2 heures »
  (adresse de l'agence), annulé, refusé. Sans page de demande (rendez-vous pris à l'accueil) : pas de bouton.
- Invitation (`invitation-email.ts`) : « <Invitant> vous invite à rejoindre l'équipe de <établissement> », Rôle,
  Agence, « Accepter l'invitation », « Le lien est valable 7 jours et ne fonctionne qu'une fois. » ; responsable invité
  par la console : « Wintek a créé l'espace NextIn… ».
- Alertes de sécurité (`security/alerts.ts`) : titre, appareil et date (heure de Douala, jamais d'adresse IP), « Ce
  n'est pas vous ? » en orange, « Vérifier mes appareils » → `/app/settings/security`.
- Compte et abonnement (`billing/account-email.ts`) : code d'inscription, paiement reçu (formule, date et moyen, total
  TTC, « Télécharger la facture », mentions légales de l'instantané de la facture en pied), échéance et fin d'essai
  (« Payer <montant> » → `/pay/<jeton>`), impayé (encadré orange : date de lecture seule), suspension (date de
  suppression), quotas tickets et WhatsApp à 80 % et 100 % (jauge, règle « rien ne s'arrête aujourd'hui », « Ajouter
  1 000 tickets » → `#quota`, « Voir les formules » → `#plans`). Les détails (formule, moyen, mentions, extension) sont
  lus par l'expéditeur au moment de l'envoi (`accountEmailExtra`), jamais stockés dans la file.
- Supabase Auth : six modèles générés depuis la même source (`auth-email.ts`, `pnpm auth:templates` →
  `supabase/templates/*.html` ; corps et objet en français ou en anglais selon `{{ .Data.locale }}`), branchés dans
  `supabase/config.toml` (`otp_expiry = 600` : « Il expire dans 10 minutes »). Ils remplacent `docs/auth-emails/`
  (supprimé ; mêmes liens `/auth/confirm` avec `next`). Recopie : `docs/SUPABASE-EMAIL-TEMPLATES.md`.
- **Aucun modèle WhatsApp modifié** (`WHATSAPP_TEMPLATES`, `ACCOUNT_TEMPLATES` inchangés) ; objets des e-mails
  inchangés sauf le code d'inscription (« Votre code d'inscription NextIn ») et l'invitation (« <établissement> vous
  invite sur NextIn »).
- Aperçu (B8) : `/admin/emails` (super admin seulement), liste par rubrique, aperçu FR / EN dans un cadre isolé
  (`sandbox`), version texte. Exemples fictifs : `lib/notifications/email-samples.ts` (mêmes fonctions que l'envoi).

## C. Raisons d'échec des notifications du navigateur

`lib/client/push-enable.ts` (chargé au toucher) : non pris en charge, iPhone sans écran d'accueil, refusé, service
worker absent, clé VAPID absente (dite par le serveur), abonnement refusé, erreur du serveur (code), hors ligne ; textes
`pushFailure` servis par `/api/i18n/push` ; rapport une fois par session à `/api/client-log` (`push:<raison>`).

## D. Divers

Bouton « Payer » TTC (TVA des réglages), scripts `supabase-cli.mjs` / `supabase-remote.mjs` sans `npx`.

## Écarts assumés avec les maquettes

- « Alerte de quota » commune aux tickets et à WhatsApp dans les réglages ; chèque gardé dans les moyens de paiement
  manuel, champ « Note » gardé ; langue, agence et téléphone gardés dans « Nouvel établissement ».
- Suspension confirmée par une feuille avec motif (et non une alerte) ; titre sur téléphone « Console Wintek » ;
  filtres de la modération en pastilles ; sur téléphone, le filtre « Suspendu » peut être abrégé par le contrôle
  segmenté.
- E-mails : icône en image PNG servie par le site (les messageries n'affichent pas le SVG en ligne) ; code sur fond
  `#F1F4F9` et texte bleu nuit (CSS de la maquette) ; objets Supabase en français seulement (un objet par type).
