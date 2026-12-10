import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { AlertTriangle } from "lucide-react";
import { AdminPage } from "@/components/admin/admin-page";
import { MfaResetForm } from "@/components/platform/mfa-reset-form";
import { SettingsForm, type PlatformSettingsValues } from "@/components/platform/settings-form";
import { CalloutCard } from "@/components/ui/callout-card";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("platform");
  return { title: t("settingsTitle") };
}

/** Réglages de la plateforme (maquette v2 25) : enregistrement automatique, groupes façon Réglages d'iPhone. */
export default async function PlatformSettingsPage() {
  const t = await getTranslations("platform");
  const supabase = await getSupabaseServerClient();
  const { data } = await supabase.from("platform_settings").select("*").single();
  const values = data as unknown as PlatformSettingsValues;
  const missing = !values.company_legal_name || !values.company_rc || !values.company_niu;
  return (
    <AdminPage narrow title={t("settingsTitle")} eyebrow={t("title")}>
      {missing ? (
        <CalloutCard tone="orange" icon={<AlertTriangle />}>
          {t("legalMissing")}
        </CalloutCard>
      ) : null}
      <SettingsForm values={values} />
      <MfaResetForm />
    </AdminPage>
  );
}
