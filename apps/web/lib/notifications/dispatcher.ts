import "server-only";
import { absoluteUrl } from "@nextin/shared";
import { YOUR_TURN_SMS_GUARD_SECONDS, retryDelaySeconds } from "@nextin/shared/notifications";
import type { Json } from "@nextin/shared/database";
import { getSupabaseAdminClient } from "@/lib/supabase/admin";
import { isSecurityAlertKind, securityAlertEmail, type SecurityAlertDetail } from "@nextin/shared/security";
import { recheckPendingPayments } from "@/lib/payments/service";
import { paymentMethodLabel } from "@nextin/shared/billing";
import { sendAccountMessage, type AccountEmailExtra, type ClaimedAccountMessage } from "./account";
import { getProviders, type Providers } from "./providers";
import { sendJob, type ClaimedJob, type Outcome } from "./send";

type Admin = ReturnType<typeof getSupabaseAdminClient>;

async function processJob(admin: Admin, providers: Providers, job: ClaimedJob) {
  let outcome: Outcome;
  try {
    outcome = await sendJob(job, providers, (contact) => admin.rpc("disable_push_contact", { p_contact: contact }));
  } catch (e) {
    outcome = { status: "failed", error: (e as Error).message, retryIn: retryDelaySeconds(job.attempt) };
  }
  await admin.rpc("complete_notification_job", {
    p_job: job.id,
    p_status: outcome.status,
    p_provider_message_id: outcome.messageId ?? (null as unknown as string),
    p_error: outcome.error ?? (null as unknown as string),
    p_retry_in_seconds: outcome.retryIn ?? (null as unknown as number),
    p_template_name: outcome.template ?? (null as unknown as string),
    p_payload: (outcome.text ? { text: outcome.text } : null) as unknown as Json,
  });
  if (job.channel !== "whatsapp") return;
  if (outcome.status === "sent" && job.event === "your_turn") {
    // « C'est votre tour » : SMS de secours si WhatsApp n'accuse pas réception dans les 2 minutes.
    await admin.rpc("schedule_sms_fallback", { p_job: job.id, p_delay_seconds: YOUR_TURN_SMS_GUARD_SECONDS, p_guard: true });
  } else if (outcome.status === "failed" && outcome.retryIn == null) {
    await admin.rpc("schedule_sms_fallback", { p_job: job.id, p_delay_seconds: 0, p_guard: false });
  }
}

type SellerSnapshot = { legal_name?: string; rc?: string; niu?: string; address?: string };
type InvoiceLine = { label?: string; label_en?: string | null };

/** Détails de l'e-mail d'un message du compte (facture payée, extension de quota) : lus au moment de l'envoi. */
async function accountEmailExtra(admin: Admin, m: ClaimedAccountMessage): Promise<AccountEmailExtra> {
  if (m.channel !== "email") return {};
  if (m.kind === "payment_confirmed" && m.payload.invoice_id) {
    const { data: inv } = await admin
      .from("invoices")
      .select("paid_at, paid_channel, lines, seller_snapshot, plan:plans(name, name_en), manual:manual_payments(method, paid_on, cancelled_at)")
      .eq("id", m.payload.invoice_id)
      .maybeSingle();
    if (!inv) return {};
    const en = m.locale === "en";
    const plan = inv.plan as { name: string; name_en: string | null } | null;
    const manual = ((inv.manual ?? []) as { method: string; paid_on: string; cancelled_at: string | null }[]).find((p) => !p.cancelled_at);
    const seller = (inv.seller_snapshot ?? {}) as SellerSnapshot;
    const line = ((inv.lines ?? []) as InvoiceLine[])[0];
    return {
      plan: plan ? ((en ? plan.name_en : null) ?? plan.name) : ((en ? line?.label_en : null) ?? line?.label ?? null),
      paid_on: manual?.paid_on ?? (inv.paid_at ? new Date(inv.paid_at).toLocaleDateString("en-CA", { timeZone: "Africa/Douala" }) : null),
      method: paymentMethodLabel(manual?.method ?? inv.paid_channel, m.locale),
      legal: [seller.legal_name || "Wintek", seller.rc ? `RC ${seller.rc}` : "", seller.niu ? `NIU ${seller.niu}` : ""].filter(Boolean),
    };
  }
  if (m.kind === "quota_alert" && m.payload.resource) {
    const { data: pack } = await admin
      .from("quota_packs")
      .select("quantity")
      .eq("kind", m.payload.resource)
      .eq("active", true)
      .order("quantity", { ascending: true })
      .limit(1)
      .maybeSingle();
    return { pack_quantity: pack?.quantity ?? null };
  }
  return {};
}

async function processAccountMessage(admin: Admin, providers: Providers, m: ClaimedAccountMessage) {
  let result;
  try {
    const extra = await accountEmailExtra(admin, m).catch(() => ({}));
    result = await sendAccountMessage(m, providers, extra);
  } catch (e) {
    result = { status: "failed" as const, error: (e as Error).message, retryIn: m.attempt < 3 ? retryDelaySeconds(m.attempt) : null };
  }
  await admin.rpc("complete_account_message", {
    p_message: m.id,
    p_status: result.status,
    p_error: result.error ?? (null as unknown as string),
    p_retry_in_seconds: result.retryIn ?? (null as unknown as number),
  });
}

type ClaimedSecurityAlert = { id: string; kind: string; detail: SecurityAlertDetail; to_email: string; locale: string; attempt: number; created_at?: string };

/** Alerte de sécurité (S3) : e-mail seulement, trois essais. */
async function processSecurityAlert(admin: Admin, providers: Providers, a: ClaimedSecurityAlert) {
  let status: "sent" | "failed" = "failed";
  let error: string | null = null;
  try {
    if (!isSecurityAlertKind(a.kind)) throw new Error("unknown_kind");
    const mail = securityAlertEmail(a.kind, a.locale === "en" ? "en" : "fr", a.detail ?? {}, {
      link: absoluteUrl("/app/settings/security"),
      at: a.created_at,
    });
    const r = await providers.email.send(a.to_email, mail.subject, mail.text, mail.html);
    status = r.ok ? "sent" : "failed";
    error = r.ok ? null : (r.error ?? "send_failed");
  } catch (e) {
    error = (e as Error).message;
  }
  await admin.rpc("complete_security_alert", {
    p_alert: a.id,
    p_status: status,
    p_error: error ?? (null as unknown as string),
    p_retry_in_seconds: (status === "failed" && a.attempt < 3 ? retryDelaySeconds(a.attempt) : null) as unknown as number,
  });
}

let running: Promise<number> | null = null;

/**
 * Envoie les messages dus, par lots de 20, dans la limite de `budgetMs`. Un seul passage à la fois par processus ;
 * entre processus, `claim_notification_jobs` (FOR UPDATE SKIP LOCKED) empêche tout double envoi.
 */
export function dispatchNotifications(options: { budgetMs?: number; providers?: Providers } = {}): Promise<number> {
  running ??= (async () => {
    const admin = getSupabaseAdminClient();
    const providers = options.providers ?? getProviders();
    const started = Date.now();
    let processed = 0;
    try {
      while (Date.now() - started < (options.budgetMs ?? 8_000)) {
        const { data, error } = await admin.rpc("claim_notification_jobs", { p_limit: 20 });
        if (error) throw new Error(`claim_notification_jobs: ${error.message}`);
        const jobs = (data ?? []) as unknown as ClaimedJob[];
        if (!jobs.length) break;
        await Promise.all(jobs.map((job) => processJob(admin, providers, job)));
        processed += jobs.length;
      }
      // Messages du compte (M10a) : code de vérification, rappels d'abonnement, reçus, alertes de quota.
      while (Date.now() - started < (options.budgetMs ?? 8_000)) {
        const { data, error } = await admin.rpc("claim_account_messages", { p_limit: 20 });
        if (error) throw new Error(`claim_account_messages: ${error.message}`);
        const batch = (data ?? []) as unknown as ClaimedAccountMessage[];
        if (!batch.length) break;
        await Promise.all(batch.map((m) => processAccountMessage(admin, providers, m)));
        processed += batch.length;
      }
      // Alertes de sécurité (S3) : file à part, e-mail seulement.
      while (Date.now() - started < (options.budgetMs ?? 8_000)) {
        const { data, error } = await admin.rpc("claim_security_alerts", { p_limit: 20 });
        if (error) throw new Error(`claim_security_alerts: ${error.message}`);
        const alerts = (data ?? []) as unknown as ClaimedSecurityAlert[];
        if (!alerts.length) break;
        await Promise.all(alerts.map((a) => processSecurityAlert(admin, providers, a)));
        processed += alerts.length;
      }
      // Rattrapage des paiements dont le webhook n'est pas arrivé (§11.5).
      await recheckPendingPayments(admin).catch((e: unknown) => console.error("[payments] recheck", e instanceof Error ? e.message : e));
      return processed;
    } finally {
      running = null;
    }
  })();
  return running;
}
