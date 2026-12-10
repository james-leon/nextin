"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { SearchField } from "@/components/ui/text-field";
import { CONSOLE_FILTERS, type ConsoleFilter } from "@/lib/billing/platform";

/**
 * Filtres du tableau des abonnements (maquette v2 25) : statut en contrôle segmenté, recherche par nom (300 ms après
 * la frappe). L'état vit dans l'adresse (`?status=…&q=…`) : lien partageable, retour arrière respecté.
 */
export function SubscriptionFilters({
  status,
  query,
  labels,
}: {
  status: ConsoleFilter;
  query: string;
  labels: { filter: string; search: string; clear: string; options: Record<ConsoleFilter, string> };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [, start] = useTransition();
  const [value, setValue] = useState(status);
  const [q, setQ] = useState(query);
  const timer = useRef<number | undefined>(undefined);

  const go = (next: ConsoleFilter, text: string) => {
    const params = new URLSearchParams();
    if (next !== "all") params.set("status", next);
    if (text.trim()) params.set("q", text.trim().slice(0, 80));
    const search = params.toString();
    start(() => router.replace(search ? `${pathname}?${search}` : pathname, { scroll: false }));
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-center">
      {/* Pas de classe arbitraire (feuille commune aux pages client) : largeur en style en ligne. */}
      <div className="w-full flex-1">
        <div style={{ maxWidth: "28rem" }}>
      <SegmentedControl
        label={labels.filter}
        options={CONSOLE_FILTERS.map((f) => ({ value: f, label: labels.options[f] }))}
        value={value}
        onValueChange={(v) => {
          setValue(v);
          go(v, q);
        }}
      />
        </div>
      </div>
      <SearchField
        label={labels.search}
        clearLabel={labels.clear}
        className="md:w-72 lg:w-80"
        value={q}
        onValueChange={(text) => {
          setQ(text);
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => go(value, text), 300);
        }}
      />
    </div>
  );
}
