"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { canAssignRole, isMemberRole } from "@nextin/shared";
import { messages } from "@nextin/shared/i18n";
import { inviteFormSchema, practitionerFormSchema, specialtyFormSchema } from "@nextin/shared/schemas";
import { getOrgContext } from "@/lib/admin/context";
import { mapDbError } from "@/lib/admin/db-errors";
import { formObject } from "@/lib/admin/form";
import { fieldErrorsFrom, type ActionResult } from "@/lib/auth/errors";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { sendInvitationEmail } from "@/lib/notifications/invitation";
import { resendInvitationWith, type ResendResult } from "@/lib/admin/invitations";

const KNOWN = Object.keys(messages.fr.errors);
const id = z.uuid();

function check(...ids: (string | null | undefined)[]) {
  if (ids.some((v) => v != null && !id.safeParse(v).success)) redirect("/app");
}

/** Modification enregistrée automatiquement (`autosave=1`) : la page reste ouverte ; sinon retour à la liste. */
function saved(orgId: string, path: string, data: FormData): ActionResult {
  if (data.get("autosave") === "1") {
    revalidatePath(`/app/o/${orgId}`, "layout");
    return { ok: true };
  }
  done(orgId, path);
}

function done(orgId: string, path: string): never {
  revalidatePath(`/app/o/${orgId}`, "layout");
  redirect(`${path}${path.includes("?") ? "&" : "?"}saved=1`);
}

/* ─── Spécialités ─────────────────────────────────────────────────────────── */

export async function createSpecialty(orgId: string, _prev: ActionResult | null, data: FormData): Promise<ActionResult> {
  check(orgId);
  await getOrgContext(orgId);
  const parsed = specialtyFormSchema.safeParse(formObject(data));
  if (!parsed.success) return { ok: false, error: "generic", fieldErrors: fieldErrorsFrom(parsed.error, KNOWN) };
  const supabase = await getSupabaseServerClient();
  const { error } = await supabase
    .from("specialties")
    .insert({ organization_id: orgId, name: parsed.data.name, name_en: parsed.data.nameEn });
  if (error) {
    const code = mapDbError(error, "name_taken");
    return code === "name_taken" ? { ok: false, error: code, fieldErrors: { name: code } } : { ok: false, error: code };
  }
  done(orgId, `/app/o/${orgId}/practitioners/specialties`);
}

export async function deleteSpecialty(orgId: string, specialtyId: string): Promise<ActionResult> {
  check(orgId, specialtyId);
  await getOrgContext(orgId);
  const supabase = await getSupabaseServerClient();
  const { data: affected, error } = await supabase.from("specialties").delete().eq("id", specialtyId).eq("organization_id", orgId)
    .select("id");
  if (error) return { ok: false, error: mapDbError(error) };
  if (!affected?.length) return { ok: false, error: "not_allowed" };
  done(orgId, `/app/o/${orgId}/practitioners/specialties`);
}

/* ─── Praticiens ──────────────────────────────────────────────────────────── */

export async function savePractitioner(
  orgId: string,
  practitionerId: string | null,
  _prev: ActionResult | null,
  data: FormData,
): Promise<ActionResult> {
  check(orgId, practitionerId);
  await getOrgContext(orgId);
  const parsed = practitionerFormSchema.safeParse(formObject(data));
  if (!parsed.success) return { ok: false, error: "generic", fieldErrors: fieldErrorsFrom(parsed.error, KNOWN) };
  const v = parsed.data;
  const row = { title: v.title, display_name: v.displayName, specialty_id: v.specialtyId, branch_id: v.branchId, active: v.active };
  const supabase = await getSupabaseServerClient();
  const { error } = practitionerId
    ? await supabase.from("practitioners").update(row).eq("id", practitionerId).eq("organization_id", orgId)
    : await supabase.from("practitioners").insert({ ...row, organization_id: orgId });
  if (error) return { ok: false, error: mapDbError(error) };
  return saved(orgId, `/app/o/${orgId}/practitioners`, data);
}

export async function deletePractitioner(orgId: string, practitionerId: string): Promise<ActionResult> {
  check(orgId, practitionerId);
  await getOrgContext(orgId);
  const supabase = await getSupabaseServerClient();
  const { data: affected, error } = await supabase.from("practitioners").delete().eq("id", practitionerId).eq("organization_id", orgId)
    .select("id");
  if (error) return { ok: false, error: mapDbError(error) };
  if (!affected?.length) return { ok: false, error: "not_allowed" };
  done(orgId, `/app/o/${orgId}/practitioners`);
}

/* ─── Personnel ───────────────────────────────────────────────────────────── */

export type InviteResult = ActionResult<{ link?: string; email?: string; mailSent?: boolean }>;

export async function inviteMember(orgId: string, _prev: InviteResult | null, data: FormData): Promise<InviteResult> {
  check(orgId);
  const ctx = await getOrgContext(orgId);
  const parsed = inviteFormSchema.safeParse(formObject(data));
  if (!parsed.success) return { ok: false, error: "generic", fieldErrors: fieldErrorsFrom(parsed.error, KNOWN) };
  const v = parsed.data;
  // Un responsable d'agence n'invite que pour son agence et des rôles inférieurs (vérifié aussi en base).
  if (!ctx.canManageOrg && (!v.branchId || !ctx.managedBranchIds.includes(v.branchId) || !canAssignRole("branch_manager", v.role))) {
    return { ok: false, error: "not_allowed" };
  }
  const supabase = await getSupabaseServerClient();
  const { data: token, error } = await supabase.rpc("create_invitation", {
    p_org: orgId,
    p_role: v.role,
    p_branch: v.branchId ?? undefined,
    p_email: v.email,
  });
  if (error || !token) return { ok: false, error: mapDbError(error) };
  // P2 : l'invitation part aussitôt par e-mail ; le lien reste proposé (WhatsApp, copie) en secours.
  const branch = v.branchId
    ? (await supabase.from("branches").select("name").eq("organization_id", orgId).eq("id", v.branchId).maybeSingle()).data?.name
    : null;
  const { mailSent, link } = await sendInvitationEmail({
    to: v.email,
    token,
    organization: ctx.org.name,
    role: v.role,
    locale: ctx.org.default_locale,
    inviter: ctx.session.fullName,
    branch,
  });
  revalidatePath(`/app/o/${orgId}/staff`);
  return { ok: true, link, email: v.email, mailSent };
}

/** P2 — renvoi d'une invitation en attente : nouveau lien de 7 jours, envoyé par e-mail. */
export async function resendInvitation(orgId: string, invitationId: string): Promise<ResendResult> {
  check(orgId, invitationId);
  await getOrgContext(orgId);
  const supabase = await getSupabaseServerClient();
  const result = await resendInvitationWith(supabase, invitationId);
  revalidatePath(`/app/o/${orgId}/staff`);
  return result;
}

/** Double authentification pour tout le personnel (B5) : administrateurs seulement ; session aal2 exigée par la base. */
export async function setOrgMfaRequired(orgId: string, enabled: boolean): Promise<ActionResult> {
  check(orgId);
  const ctx = await getOrgContext(orgId);
  if (!ctx.canManageOrg) return { ok: false, error: "not_allowed" };
  const supabase = await getSupabaseServerClient();
  const { data: affected, error } = await supabase
    .from("organizations")
    .update({ mfa_required_all: enabled === true })
    .eq("id", orgId)
    .select("id");
  if (error) return { ok: false, error: mapDbError(error) };
  if (!affected?.length) return { ok: false, error: "not_allowed" };
  revalidatePath(`/app/o/${orgId}/staff`);
  return { ok: true };
}

/**
 * U1 — retrait d'une invitation sans redirection : l'écran l'a déjà masquée (mise à jour optimiste) et l'envoie
 * après le délai « Annuler » de 5 s ; en cas de refus, la ligne réapparaît.
 */
export async function withdrawInvitation(orgId: string, invitationId: string): Promise<ActionResult> {
  check(orgId, invitationId);
  await getOrgContext(orgId);
  const supabase = await getSupabaseServerClient();
  const { data: affected, error } = await supabase.from("invitations").delete().eq("id", invitationId).eq("organization_id", orgId)
    .select("id");
  if (error) return { ok: false, error: mapDbError(error) };
  if (!affected?.length) return { ok: false, error: "not_allowed" };
  revalidatePath(`/app/o/${orgId}/staff`);
  return { ok: true };
}

export async function updateMembership(
  orgId: string,
  membershipId: string,
  _prev: ActionResult | null,
  data: FormData,
): Promise<ActionResult> {
  check(orgId, membershipId);
  const ctx = await getOrgContext(orgId);
  const role = data.get("role");
  const branchRaw = data.get("branchId");
  const branchId = typeof branchRaw === "string" && branchRaw !== "" ? branchRaw : null;
  if (!isMemberRole(role)) return { ok: false, error: "role_required", fieldErrors: { role: "role_required" } };
  check(branchId);
  if (role === "branch_manager" && !branchId) return { ok: false, error: "branch_required", fieldErrors: { branchId: "branch_required" } };
  if (!ctx.canManageOrg && (!branchId || !ctx.managedBranchIds.includes(branchId))) return { ok: false, error: "not_allowed" };
  const supabase = await getSupabaseServerClient();
  const { data: affected, error } = await supabase
    .from("memberships")
    .update({ role, branch_id: role === "org_admin" ? null : branchId })
    .eq("id", membershipId)
    .eq("organization_id", orgId)
    .select("id");
  if (error) return { ok: false, error: mapDbError(error) };
  if (!affected?.length) return { ok: false, error: "not_allowed" };
  return saved(orgId, `/app/o/${orgId}/staff`, data);
}

export async function setMembershipActive(orgId: string, membershipId: string, active: boolean): Promise<ActionResult> {
  check(orgId, membershipId);
  await getOrgContext(orgId);
  const supabase = await getSupabaseServerClient();
  const { data: affected, error } = await supabase.from("memberships").update({ active }).eq("id", membershipId).eq("organization_id", orgId)
    .select("id");
  if (error) return { ok: false, error: mapDbError(error) };
  if (!affected?.length) return { ok: false, error: "not_allowed" };
  done(orgId, `/app/o/${orgId}/staff`);
}

export async function removeMembership(orgId: string, membershipId: string): Promise<ActionResult> {
  check(orgId, membershipId);
  await getOrgContext(orgId);
  const supabase = await getSupabaseServerClient();
  const { data: affected, error } = await supabase.from("memberships").delete().eq("id", membershipId).eq("organization_id", orgId)
    .select("id");
  if (error) return { ok: false, error: mapDbError(error) };
  if (!affected?.length) return { ok: false, error: "not_allowed" };
  done(orgId, `/app/o/${orgId}/staff`);
}
