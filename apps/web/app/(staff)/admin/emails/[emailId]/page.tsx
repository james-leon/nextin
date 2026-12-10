import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AdminPage } from "@/components/admin/admin-page";
import { EmailLocaleSwitch } from "@/components/platform/email-locale-switch";
import { ListRow, ListSection } from "@/components/ui/list";
import { EMAIL_SAMPLE_IDS, emailSample, type EmailSampleId } from "@/lib/notifications/email-samples";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("platform.emailsPreview");
  return { title: t("title") };
}

/**
 * Aperçu d'un e-mail (FR ou EN) avec des données fictives : la page HTML envoyée, dans un cadre isolé (`sandbox`,
 * aucun script), puis sa version texte. Mêmes fonctions que l'envoi réel.
 */
export default async function PlatformEmailPage({
  params,
  searchParams,
}: {
  params: Promise<{ emailId: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { emailId } = await params;
  const { lang } = await searchParams;
  if (!EMAIL_SAMPLE_IDS.includes(emailId as EmailSampleId)) notFound();
  const id = emailId as EmailSampleId;
  const locale = lang === "en" ? "en" : "fr";
  const t = await getTranslations("platform.emailsPreview");
  const tc = await getTranslations("common");
  const mail = emailSample(id, locale);
  return (
    <AdminPage inSplit title={t(`samples.${id}`)} eyebrow={t("title")} back={{ href: "/admin/emails", label: t("title") }}>
      <div className="flex flex-col gap-5" style={{ maxWidth: "40rem" }}>
        <EmailLocaleSwitch value={locale} label={t("language")} names={{ fr: tc("french"), en: tc("english") }} />
        <ListSection footer={t("note")}>
          <ListRow title={t("subject")} subtitle={mail.subject} />
        </ListSection>
        <iframe
          title={t("frame", { subject: mail.subject })}
          srcDoc={mail.html}
          sandbox=""
          data-email-preview={id}
          className="squircle w-full rounded-[var(--radius-xl)] border-0 bg-grouped-secondary"
          style={{ height: "56rem" }}
        />
        <details className="squircle rounded-[var(--radius-lg)] bg-grouped-secondary p-4">
          <summary className="min-h-11 cursor-pointer text-callout font-semibold">{t("textVersion")}</summary>
          <pre className="mt-3 overflow-x-auto text-footnote whitespace-pre-wrap text-label-secondary">{mail.text}</pre>
        </details>
      </div>
    </AdminPage>
  );
}
