"use client";

import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";

/** Langue de l'e-mail prévisualisé (FR / EN), dans l'adresse (`?lang=en`). */
export function EmailLocaleSwitch({ value, label, names }: { value: "fr" | "en"; label: string; names: { fr: string; en: string } }) {
  const router = useRouter();
  const pathname = usePathname();
  const [, start] = useTransition();
  return (
    <SegmentedControl
      label={label}
      value={value}
      options={[
        { value: "fr", label: names.fr },
        { value: "en", label: names.en },
      ]}
      onValueChange={(v) => start(() => router.replace(v === "fr" ? pathname : `${pathname}?lang=${v}`, { scroll: false }))}
      className="w-full"
    />
  );
}
