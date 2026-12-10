import { getTranslations } from "next-intl/server";
import { Mail } from "lucide-react";
import { MasterDetail, SplitRow } from "@/components/admin/master-detail";
import { SplitListPane } from "@/components/admin/split-pane";
import { ListIcon, ListSection } from "@/components/ui/list";
import { EMAIL_SAMPLE_GROUPS } from "@/lib/notifications/email-samples";

const GROUP_COLORS = { account: "var(--accent-fill)", appointments: "var(--green-fill)", billing: "var(--orange-fill)" } as const;

/** Prévisualisation des e-mails (LOT 6b, B8), réservée au super admin : liste à gauche, aperçu à droite. */
export default async function PlatformEmailsLayout({ children }: { children: React.ReactNode }) {
  const tp = await getTranslations("platform");
  const t = await getTranslations("platform.emailsPreview");
  const pane = (
    <SplitListPane title={t("title")} eyebrow={tp("title")}>
      {(Object.keys(EMAIL_SAMPLE_GROUPS) as (keyof typeof EMAIL_SAMPLE_GROUPS)[]).map((group) => (
        <ListSection key={group} header={t(`groups.${group}`)}>
          {EMAIL_SAMPLE_GROUPS[group].map((id) => (
            <SplitRow
              key={id}
              segment={id}
              href={`/admin/emails/${id}`}
              icon={
                <ListIcon color={GROUP_COLORS[group]}>
                  <Mail />
                </ListIcon>
              }
              title={t(`samples.${id}`)}
              accessory="chevron"
            />
          ))}
        </ListSection>
      ))}
    </SplitListPane>
  );
  return <MasterDetail list={pane}>{children}</MasterDetail>;
}
