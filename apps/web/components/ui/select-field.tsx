"use client";

import { useId, type SelectHTMLAttributes } from "react";
import { ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/cn";

/** Liste déroulante native (sélecteur iOS/Android du système), habillée comme les champs du design system. */
export function SelectField({
  label,
  hint,
  error,
  options,
  className,
  grouped,
  id: idProp,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & {
  /** Cellule d'un `FormGroup` (libellé et liste dans la même cellule, comme `TextField grouped`). */
  grouped?: boolean;
  label: string;
  hint?: string;
  error?: string;
  options: readonly { value: string; label: string }[];
}) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  if (grouped) {
    return (
      <div className={cn("relative flex flex-col gap-0.5 px-3.5 py-2.5 focus-within:shadow-[inset_0_0_0_2px_var(--accent-text)]", className)}>
        <label htmlFor={id} className="relative z-[1] text-caption text-label-secondary">
          {label}
        </label>
        <div className="relative">
          <select
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className="-my-2 h-11 w-full appearance-none bg-transparent pr-8 text-body text-label outline-none disabled:opacity-60"
            {...props}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronsUpDown aria-hidden className="pointer-events-none absolute top-1/2 right-0 size-4 -translate-y-1/2 stroke-2 text-label-secondary" />
        </div>
        {error ? (
          <p id={`${id}-error`} className="text-footnote text-red-text">
            {error}
          </p>
        ) : hint ? (
          <p id={`${id}-hint`} className="text-footnote text-label-secondary">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
  return (
    <div className={cn("flex w-full flex-col gap-1.5", className)}>
      <label htmlFor={id} className="px-4 text-footnote uppercase text-label-secondary">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            "squircle h-11 w-full appearance-none rounded-[var(--radius-md)] bg-grouped-secondary pr-11 pl-4 text-body text-label outline-none",
            "focus-visible:shadow-[0_0_0_3px_var(--accent-tint)] disabled:opacity-60",
            error && "shadow-[0_0_0_1.5px_var(--red-text)]",
          )}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronsUpDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 stroke-2 text-label-secondary" />
      </div>
      {error ? (
        <p id={`${id}-error`} className="px-4 text-footnote text-red-text">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="px-4 text-footnote text-label-secondary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
