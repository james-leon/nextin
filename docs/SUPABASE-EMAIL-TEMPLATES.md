# Modèles d'e-mail de Supabase Auth (LOT 6b, maquette v2 26)

Les e-mails envoyés par Supabase Auth (code de connexion, confirmation d'adresse, code de réauthentification…) utilisent
le même gabarit que tous les autres e-mails de NextIn : icône + « NextIn », carte blanche, titre, une phrase, le code en
grand ou un seul bouton, pied de page gris. Toujours en clair.

## Source unique

- Textes et mise en page : `packages/shared/src/notifications/auth-email.ts` (gabarit commun `email-layout.ts`).
- Fichiers générés : `supabase/templates/<type>.html`, par `pnpm auth:templates` (`--check` pour vérifier sans écrire).
  Le test `auth-email.test.ts` échoue si un fichier n'est pas à jour.
- Chaque fichier contient le français et l'anglais : l'anglais est choisi si le compte a choisi l'anglais à
  l'inscription (`{{ .Data.locale }}`), le français sinon (comptes créés par invitation ou par la console compris).
- Variables Supabase utilisées : `{{ .Token }}` (code à 6 chiffres), `{{ .SiteURL }}` (icône et liens),
  `{{ .TokenHash }}` (liens vers `/auth/confirm`). Aucune adresse en dur.

| Type Supabase | Fichier | Objet | Contenu |
|---|---|---|---|
| Magic Link | `magic_link.html` | Votre code de connexion NextIn | code de connexion (« Mot de passe oublié ? » compris) |
| Confirm signup | `confirmation.html` | Confirmez votre adresse e-mail NextIn | bouton « Confirmer mon adresse » → `/auth/confirm?type=signup` |
| Reset password | `recovery.html` | Votre code NextIn pour un nouveau mot de passe | code (non utilisé par l'application aujourd'hui, prêt) |
| Change email address | `email_change.html` | Confirmez votre nouvelle adresse e-mail NextIn | bouton → `/auth/confirm?type=email_change` |
| Reauthentication | `reauthentication.html` | Votre code de confirmation NextIn | code |

L'invitation Supabase (« Invite user ») n'est pas utilisée : les invitations du personnel partent par l'application
(`sendInvitationEmail`).

## En local

`supabase/config.toml` branche les cinq fichiers (`[auth.email.template.*]`) et règle `otp_expiry = 600` (10 minutes,
comme l'annoncent les e-mails). Après une modification : `pnpm auth:templates`, puis redémarrer Supabase
(`pnpm db:start` après `supabase stop`) pour que l'authentification relise les fichiers.

## Sur le projet distant (action manuelle de Leonel)

Le tableau de bord ne lit pas `config.toml` : recopier une fois, puis à chaque changement des modèles.

1. Supabase → **Authentication → Emails → Templates**.
2. Pour chacun des cinq types ci-dessus : coller l'**objet** du tableau, puis le contenu complet du fichier
   `supabase/templates/<type>.html` dans « Message body » (onglet Source), et enregistrer.
3. **Authentication → Providers → Email** : « Email OTP Expiration » = **600** secondes (10 minutes), « Email OTP
   Length » = 6.
4. **Authentication → URL Configuration** : « Site URL » = l'adresse publique de NextIn (même valeur que `APP_URL`),
   utilisée pour l'icône et les liens.
5. Envoyer un code de connexion à une adresse de test et vérifier : icône, code en grand, texte en français.

Les objets sont en français (Supabase n'accepte qu'un objet par type) ; le corps passe en anglais pour les comptes en
anglais.
