import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Megaphone } from "lucide-react";
import { SplitPlaceholder } from "@/components/admin/split-pane";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("adsAdmin");
  return { title: t("title") };
}

/** Panneau de détail sans campagne choisie (tablette et ordinateur) ; la liste est dans le gabarit. */
export default async function PlatformAdsPage() {
  const t = await getTranslations("adsAdmin");
  const tp = await getTranslations("platform");
  return <SplitPlaceholder icon={<Megaphone />} title={t("review")} text={tp("adsSelect")} />;
}
