import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { AdminIdleGuard } from "@/components/platform/admin-idle-guard";
import { PlatformSidebar } from "@/components/platform/platform-sidebar";
import { SidebarShell } from "@/components/shell/sidebar-shell";
import { requireStaffSession } from "@/lib/auth/session";
import { getSupabaseServerClient } from "@/lib/supabase/server";

/** Console Wintek (super admin) : réservée aux administrateurs de la plateforme. */
export default async function PlatformLayout({ children }: { children: React.ReactNode }) {
  const session = await requireStaffSession("/admin");
  if (!session.isPlatformAdmin) notFound();
  const t = await getTranslations("common");
  const supabase = await getSupabaseServerClient();
  // Pastille de « Publicité » : campagnes à valider (lecture réservée au super admin par la RLS).
  const { count } = await supabase.from("ad_campaigns").select("id", { count: "exact", head: true }).eq("status", "pending_review");
  return (
    <SidebarShell
      labels={{ open: t("sidebarShow"), close: t("sidebarHide") }}
      sidebar={<PlatformSidebar hasOrgs={session.memberships.length > 0} pendingAds={count ?? 0} userName={session.fullName} />}
    >
      <AdminIdleGuard />
      {children}
    </SidebarShell>
  );
}
