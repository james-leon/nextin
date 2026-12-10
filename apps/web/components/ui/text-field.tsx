"use client";

import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Search, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  hint?: string;
  error?: string;
  /** Élément à droite dans le champ (ex. bouton afficher le mot de passe). */
  trailing?: ReactNode;
  /** Icône décorative à gauche dans le champ (enveloppe, cadenas…). */
  leading?: ReactNode;
  /**
   * Champ d'une liste groupée iOS (maquettes v2) : petit libellé et saisie dans la même cellule, à placer dans un
   * `FormGroup` (cellules blanches séparées par un filet fin). Le contour bleu signale le champ actif.
   */
  grouped?: boolean;
};

/** Cellule blanche (rayon 12 px) qui regroupe des champs `grouped`, séparés par un filet fin. */
export function FormGroup({ children, className, label }: { children: ReactNode; className?: string; label?: string }) {
  return (
    <div role={label ? "group" : undefined} aria-label={label} className={cn("squircle flex flex-col overflow-hidden rounded-[var(--radius-md)] bg-grouped-secondary [&>*+*]:hairline-t", className)}>
      {children}
    </div>
  );
}

/** Groupe de champs façon Réglages d'iPhone : en-tête en petites capitales, `FormGroup`, note dessous. */
export function FormSection({ id, title, footer, children }: { id: string; title: string; footer?: ReactNode; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-1.5">
      <h2 id={id} className="px-4 text-footnote uppercase text-label-secondary">
        {title}
      </h2>
      <FormGroup>{children}</FormGroup>
      {footer ? <p className="px-4 text-footnote text-label-secondary">{footer}</p> : null}
    </section>
  );
}

/** Champ de saisie iOS : libellé au-dessus, aide ou erreur en dessous, reliés par aria-describedby. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { label, hint, error, trailing, leading, grouped, className, id: idProp, ...props },
  ref,
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  if (grouped) {
    return (
      <div className={cn("relative flex flex-col gap-0.5 px-3.5 py-2.5 focus-within:shadow-[inset_0_0_0_2px_var(--accent-text)]", className)}>
        {/* Libellé au-dessus du champ (z-index) : le fond du remplissage automatique ne le masque jamais. */}
        <label htmlFor={id} className="relative z-[1] text-caption text-label-secondary">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <input
            ref={ref}
            id={id}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className="-my-2 h-11 min-w-0 flex-1 bg-transparent text-body text-label outline-none placeholder:text-label-tertiary focus-visible:outline-none"
            {...props}
          />
          {trailing}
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
      <input
        ref={ref}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "squircle h-11 w-full rounded-[var(--radius-md)] bg-grouped-secondary px-4 text-body text-label",
          "placeholder:text-label-tertiary outline-none transition-shadow",
          "focus-visible:shadow-[0_0_0_3px_var(--accent-tint)] focus-visible:outline-none",
          error && "shadow-[0_0_0_1.5px_var(--red-text)]",
          trailing ? "pr-12" : undefined,
          leading ? "pl-11" : undefined,
        )}
        {...props}
      />
      {leading ? (
        <span aria-hidden className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-label-secondary [&_svg]:size-[1.125rem] [&_svg]:stroke-[1.75]">
          {leading}
        </span>
      ) : null}
      {trailing ? <div className="absolute inset-y-0 right-0 flex items-center">{trailing}</div> : null}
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
});

/** Champ de recherche iOS avec loupe et bouton d'effacement. */
export function SearchField({
  label,
  clearLabel,
  value: valueProp,
  onValueChange,
  className,
}: {
  label: string;
  clearLabel: string;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}) {
  const [inner, setInner] = useState("");
  const value = valueProp ?? inner;
  const set = (v: string) => {
    setInner(v);
    onValueChange?.(v);
  };
  return (
    <div className={cn("relative flex h-11 items-center rounded-[10px] bg-fill-tertiary", className)}>
      <Search aria-hidden className="pointer-events-none absolute left-2.5 size-[1.0625rem] stroke-2 text-label-secondary" />
      <input
        type="search"
        role="searchbox"
        aria-label={label}
        placeholder={label}
        value={value}
        onChange={(e) => set(e.target.value)}
        className="h-11 w-full bg-transparent pr-11 pl-9 text-body text-label outline-none placeholder:text-label-secondary [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label={clearLabel}
          onClick={() => set("")}
          className="absolute right-0 flex size-11 items-center justify-center text-label-tertiary"
        >
          <XCircle aria-hidden className="size-[1.0625rem] fill-label-tertiary stroke-grouped-secondary" />
        </button>
      ) : null}
    </div>
  );
}
