import type { SubscriptionStatus } from "@nextin/shared/billing";

/** Ligne de `admin_subscriptions`. */
export type AdminSubscriptionRow = {
  id: string;
  organization_id: string;
  organization: string;
  org_type: string;
  org_status: "pending" | "active" | "suspended";
  plan: string;
  plan_name: string;
  status: SubscriptionStatus;
  billing_period: "monthly" | "annual";
  trial_ends_at: string | null;
  current_period_end: string | null;
  pending_status: SubscriptionStatus | null;
  pending_status_after: string | null;
  deletion_due_at: string | null;
  branches: number;
  last_payment: { paid_at: string; total_xaf: number; channel: string | null } | null;
  created_at: string;
};

/** Réponse de `admin_revenue`. */
export type AdminRevenue = {
  mrr_xaf: number;
  collected_month_xaf: number;
  by_plan: { code: string; name: string; paying: number; trialing: number }[];
  by_status: Partial<Record<SubscriptionStatus, number>>;
  trials_started: number;
  trials_converted: number;
  collected_by_month: { month: string; total_xaf: number }[];
};

/** Réponse de `admin_subscription_detail`. */
export type AdminSubscriptionDetail = {
  subscription: {
    id: string;
    organization_id: string;
    plan_id: string;
    status: SubscriptionStatus;
    billing_period: "monthly" | "annual";
    trial_ends_at: string | null;
    current_period_end: string | null;
    grace_ends_at: string | null;
    deletion_due_at: string | null;
    pending_status: SubscriptionStatus | null;
    pending_status_after: string | null;
  };
  organization: { id: string; name: string; type: string; status: "pending" | "active" | "suspended"; suspended_reason: string | null; created_at: string };
  events: { type: string; payload: Record<string, unknown>; created_at: string }[];
  invoices: { id: string; number: string; status: "open" | "paid" | "void"; total_xaf: number; issued_at: string; paid_at: string | null }[];
};

export const STATUS_FILTERS = ["all", "trialing", "active", "past_due", "read_only", "suspended"] as const;
export type StatusFilter = (typeof STATUS_FILTERS)[number];

/** Filtres du tableau de la console (LOT 6b) : « Impayé » = grâce ou lecture seule. */
export const CONSOLE_FILTERS = ["all", "trialing", "active", "unpaid", "suspended"] as const;
export type ConsoleFilter = (typeof CONSOLE_FILTERS)[number];

/** Réponse de `admin_console_overview`. */
export type ConsoleOverview = {
  mrr_xaf: number;
  collected_month_xaf: number;
  paying: number;
  trials_started: number;
  trials_converted: number;
  collected_by_month: { month: string; total_xaf: number }[];
  by_plan: { code: string; name: string; name_en: string; paying: number }[];
  pending_campaigns: number;
};

/** Ligne de `admin_console_subscriptions` ; `pilot` : établissement sans abonnement (tout compris). */
export type ConsoleRow = {
  id: string | null;
  organization_id: string;
  organization: string;
  org_type: string;
  plan_name: string | null;
  plan_name_en: string | null;
  status: SubscriptionStatus | "pilot";
  billing_period: "monthly" | "annual" | null;
  trial_ends_at: string | null;
  current_period_end: string | null;
  grace_ends_at: string | null;
  branches: number;
  last_payment: { paid_at: string; total_xaf: number } | null;
};

export type ConsoleSubscriptions = { rows: ConsoleRow[]; counts: Record<ConsoleFilter, number> };

type QuotaItem = { used: number; base: number | null; extra: number; limit: number | null; percent: number | null; reached_on: string | null; blocked: boolean };

/** Réponse de `admin_subscription_view` (fiche de la console). */
export type SubscriptionView = {
  subscription: AdminSubscriptionDetail["subscription"] & { read_only_since: string | null; suspended_since: string | null };
  plan: { code: string; name: string; name_en: string };
  organization: { id: string; name: string; type: string; status: "pending" | "active" | "suspended"; suspended_reason: string | null };
  events: { type: string; payload: Record<string, unknown>; created_at: string }[];
  invoices: {
    id: string;
    number: string;
    status: "open" | "paid" | "void";
    kind: "renewal" | "upgrade" | "extension" | "campaign";
    total_xaf: number;
    period_start: string;
    period_end: string;
    issued_at: string;
    due_at: string;
    paid_at: string | null;
    paid_channel: "mtn_momo" | "orange_money" | null;
    void_reason: "price_changed" | "superseded" | "admin" | null;
    manual: boolean;
  }[];
  usage: { quota: { month: string; tickets: QuotaItem; whatsapp: QuotaItem }; users: number; max_users: number | null; alert_percent: number };
};

/** Ton du badge de statut de la console : Actif vert, Essai bleu, Impayé orange, Suspendu gris, Pilote neutre. */
export const CONSOLE_TONE = {
  trialing: "accent",
  active: "green",
  past_due: "orange",
  read_only: "orange",
  suspended: "neutral",
  pilot: "neutral",
} as const;
