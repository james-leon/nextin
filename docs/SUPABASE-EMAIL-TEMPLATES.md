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
  `{{ .TokenHash }}` et `{{ .RedirectTo }}` (liens vers `/auth/confirm`). Aucune adresse en dur.

| Type Supabase | Fichier | Contenu |
|---|---|---|
| Magic Link | `magic_link.html` | code de connexion à 6 chiffres, aussi pour « Mot de passe oublié ? » (puis `/reset-password`) |
| Confirm signup | `confirmation.html` | « Confirmer mon adresse » → `{{ .RedirectTo }}` (`/auth/confirm?next=…` donné par `signUp`) |
| Invite user | `invite.html` | « Accepter l'invitation » → `/auth/confirm?type=invite&next=/app` (invitation depuis le tableau de bord seulement ; celles du personnel partent par l'application) |
| Reset password | `recovery.html` | « Choisir un mot de passe » → `/auth/confirm?type=recovery&next=/reset-password` (réinitialisation lancée depuis le tableau de bord) |
| Change email address | `email_change.html` | « Confirmer la nouvelle adresse » → `/auth/confirm?type=email_change&next=/app/settings` |
| Reauthentication | `reauthentication.html` | code de confirmation (changement de mot de passe sécurisé) |

Objets : bilingues, avec la même condition que le corps (texte exact dans `supabase/config.toml`, à recopier tel quel),
par exemple `{{ if eq (printf "%v" .Data.locale) "en" }}Your NextIn sign-in code{{ else }}Votre code de connexion NextIn{{ end }}`.

Ces fichiers remplacent les anciens modèles `docs/auth-emails/` (supprimés).

## En local

`supabase/config.toml` branche les six fichiers (`[auth.email.template.*]`) et règle `otp_expiry = 600` (10 minutes,
comme l'annoncent les e-mails). Après une modification : `pnpm auth:templates`, puis redémarrer Supabase
(`pnpm db:start` après `supabase stop`) pour que l'authentification relise les fichiers.

## Sur le projet distant (action manuelle de Leonel)

Le tableau de bord ne lit pas `config.toml` : recopier une fois, puis à chaque changement des modèles.

1. **SMTP** : Authentication → Emails → SMTP Settings, avec Brevo ou Resend (domaine vérifié : SPF, DKIM, DMARC),
   expéditeur `NextIn <no-reply@votre-domaine>`. Sans SMTP, Supabase n'envoie que quelques e-mails par heure.
2. Supabase → **Authentication → Emails → Templates** : pour chacun des six types ci-dessus, coller l'**objet** de
   `supabase/config.toml` (sans les barres obliques d'échappement `\"` → `"`), puis tout le fichier
   `supabase/templates/<type>.html` dans « Message body » (onglet Source), et enregistrer.
3. **Authentication → Providers → Email** : « Email OTP Expiration » = **600** secondes (les e-mails annoncent
   10 minutes ; l'ancien modèle annonçait 1 heure), « Email OTP Length » = 6.
4. **Authentication → URL Configuration** : « Site URL » = l'adresse publique de NextIn (même valeur que `APP_URL`),
   « Redirect URLs » = `https://<domaine>/**`. L'icône et les liens en dépendent.
5. Vérifier : créer un compte de test en français puis en anglais sur `/signup`, demander un code sur `/login`, ouvrir
   les e-mails sur téléphone (Gmail, Outlook) : icône, code en grand ou bouton, bonne langue.
