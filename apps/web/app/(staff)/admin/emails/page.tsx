import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Mail } from "lucide-react";
import { SplitPlaceholder } from "@/components/admin/split-pane";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("platform.emailsPreview");
  return { title: t("title") };
}

/** Panneau de détail sans e-mail choisi (tablette et ordinateur) ; la liste est dans le gabarit. */
export default async function PlatformEmailsPage() {
  const t = await getTranslations("platform.emailsPreview");
  return <SplitPlaceholder icon={<Mail />} title={t("title")} text={t("select")} />;
}
