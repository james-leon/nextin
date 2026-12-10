"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { updateSettings } from "@/app/(staff)/admin/actions";
import { AutoSaveStatus, useAutoSave } from "@/components/admin/use-auto-save";
import { useFormErrors } from "@/components/admin/use-form-errors";
import { FormError } from "@/components/auth/form-error";
import { ListRow, ListSection } from "@/components/ui/list";
import { ListSwitchRow } from "@/components/ui/list-switch-row";
import { FormSection, TextField } from "@/components/ui/text-field";
import { REQUEST_CHANNELS, SIGNUP_CODE_CHANNELS, type RequestChannel, type SignupCodeChannel } from "@nextin/shared/schemas";

export type PlatformSettingsValues = {
  company_legal_name: string;
  company_rc: string;
  company_niu: string;
  company_address: string;
  company_phone: string;
  company_email: string;
  invoice_footer: string;
  trial_days: number;
  grace_days: number;
  read_only_days: number;
  retention_after_suspension_days: number;
  default_closing_time: string;
  vat_rate: number;
  invoice_lead_days: number;
  quota_alert_percent: number;
  /** Canaux des demandes de rendez-vous en ligne, dans l'ordre de préférence. */
  request_channels: RequestChannel[];
  /** Canal du code d'inscription d'un établissement (B2). */
  signup_code_channel: SignupCodeChannel;
  /** Double authentification obligatoire (super admin, administrateurs d'établissement) (B5). */
  mfa_required: boolean;
  /** Adresse des alertes de sécurité (S3). */
  security_alert_email: string | null;
};

/**
 * Réglages de la plateforme (maquette v2 25), enregistrés automatiquement 600 ms après le dernier changement :
 * groupes façon Réglages d'iPhone — durées, messages, facturation, sécurité, mentions légales (un champ obligatoire
 * vide est signalé « À compléter » en orange).
 */
export function SettingsForm({ values }: { values: PlatformSettingsValues }) {
  const t = useTranslations("platform");
  const formRef = useRef<HTMLFormElement>(null);
  const saveState = useAutoSave(formRef, updateSettings);
  const { field, top } = useFormErrors(saveState.result);
  const [channels, setChannels] = useState<RequestChannel[]>(values.request_channels ?? ["email"]);
  const [signupChannel, setSignupChannel] = useState<SignupCodeChannel>(values.signup_code_channel ?? "email");
  const [mfaRequired, setMfaRequired] = useState(values.mfa_required === true);
  // Ordre fixe (e-mail, WhatsApp, SMS) : le premier canal coché est proposé par défaut au patient.
  const toggle = (c: RequestChannel) =>
    setChannels((list) => REQUEST_CHANNELS.filter((x) => (x === c ? !list.includes(c) : list.includes(x))));
  const num = (name: string, key: keyof PlatformSettingsValues, label: string, min: number, max: number, step = 1) => (
    <TextField
      grouped
      name={name}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      label={label}
      defaultValue={String(values[key])}
      error={field(name)}
    />
  );
  const legal = (name: string, key: keyof PlatformSettingsValues, label: string, max: number, required = false) => (
    <LegalField name={name} label={label} initial={String(values[key] ?? "")} max={max} required={required} error={field(name)} todo={t("toComplete")} />
  );

  return (
    <form ref={formRef} onSubmit={(e) => e.preventDefault()} noValidate className="flex flex-col gap-7">
      <input type="hidden" name="autosave" value="1" />
      <AutoSaveStatus state={saveState} className="-mb-4" />
      <FormError message={top} />

      <FormSection id="settings-durations" title={t("durations")}>
        {num("trialDays", "trial_days", t("settingsFields.trialDays"), 0, 90)}
        {num("graceDays", "grace_days", t("settingsFields.graceDays"), 0, 60)}
        {num("readOnlyDays", "read_only_days", t("settingsFields.readOnlyDays"), 1, 60)}
        {num("retentionAfterSuspensionDays", "retention_after_suspension_days", t("settingsFields.retentionDays"), 7, 365)}
        <TextField
          grouped
          name="defaultClosingTime"
          type="time"
          label={t("settingsFields.closingTime")}
          defaultValue={values.default_closing_time.slice(0, 5)}
          error={field("defaultClosingTime")}
        />
      </FormSection>

      <section aria-labelledby="settings-messages" className="flex flex-col gap-4">
        <h2 id="settings-messages" className="sr-only">
          {t("messages")}
        </h2>
        <ListSection
          header={t("settingsFields.signupChannel")}
          footer={t("settingsFields.signupChannelFooter")}
          radioGroupLabel={t("settingsFields.signupChannel")}
        >
          {SIGNUP_CODE_CHANNELS.map((c) => (
            <ListRow key={c} role="radio" selected={signupChannel === c} onClick={() => setSignupChannel(c)} title={t(`signupChannels.${c}`)} accessory="check" />
          ))}
        </ListSection>
        <input type="hidden" name="signupCodeChannel" value={signupChannel} />
        <ListSection
          header={t("settingsFields.requestChannels")}
          footer={field("requestChannels") ?? t("settingsFields.requestChannelsFooter")}
          checkboxGroupLabel={t("settingsFields.requestChannels")}
        >
          {REQUEST_CHANNELS.map((c) => (
            <ListRow key={c} role="checkbox" selected={channels.includes(c)} onClick={() => toggle(c)} title={t(`channels.${c}`)} accessory="check" />
          ))}
        </ListSection>
        <input type="hidden" name="requestChannels" value={channels.join(",")} />
        <FormSection id="settings-quota" title={t("quotaAlert")} footer={t("quotaAlertFooter")}>
          {num("quotaAlertPercent", "quota_alert_percent", t("quotaAlert"), 50, 100)}
        </FormSection>
      </section>

      <FormSection id="settings-invoicing" title={t("invoicing")} footer={t("vatHint")}>
        {num("vatRate", "vat_rate", t("settingsFields.vatRate"), 0, 50, 0.01)}
        {num("invoiceLeadDays", "invoice_lead_days", t("settingsFields.invoiceLeadDays"), 1, 30)}
        <TextField grouped name="invoiceFooter" label={t("settingsFields.invoiceFooter")} defaultValue={values.invoice_footer} maxLength={500} error={field("invoiceFooter")} />
      </FormSection>

      <section aria-labelledby="settings-security" className="flex flex-col gap-4">
        <h2 id="settings-security" className="px-4 text-footnote uppercase text-label-secondary">
          {t("security")}
        </h2>
        <ListSection footer={field("mfaRequired") ?? t("settingsFields.mfaRequiredFooter")}>
          <ListSwitchRow title={t("settingsFields.mfaRequired")} checked={mfaRequired} onCheckedChange={setMfaRequired} />
        </ListSection>
        <input type="hidden" name="mfaRequired" value={String(mfaRequired)} />
        <FormSection id="settings-alerts" title={t("settingsFields.securityAlertEmail")} footer={t("settingsFields.securityAlertEmailHint")}>
          <TextField
            grouped
            name="securityAlertEmail"
            type="email"
            inputMode="email"
            label={t("settingsFields.securityAlertEmail")}
            defaultValue={values.security_alert_email ?? ""}
            maxLength={254}
            error={field("securityAlertEmail")}
          />
        </FormSection>
      </section>

      <FormSection id="settings-legal" title={t("legal")}>
        {legal("companyLegalName", "company_legal_name", t("settingsFields.companyLegalName"), 160, true)}
        {legal("companyRc", "company_rc", t("settingsFields.companyRc"), 60, true)}
        {legal("companyNiu", "company_niu", t("settingsFields.companyNiu"), 60, true)}
        {legal("companyAddress", "company_address", t("settingsFields.companyAddress"), 240)}
        {legal("companyPhone", "company_phone", t("settingsFields.companyPhone"), 40)}
        {legal("companyEmail", "company_email", t("settingsFields.companyEmail"), 120)}
      </FormSection>
    </form>
  );
}

/** Mention légale : « À compléter » en orange tant qu'un champ obligatoire reste vide. */
function LegalField({
  name,
  label,
  initial,
  max,
  required,
  error,
  todo,
}: {
  name: string;
  label: string;
  initial: string;
  max: number;
  required: boolean;
  error?: string;
  todo: string;
}) {
  const [value, setValue] = useState(initial);
  return (
    <TextField
      grouped
      name={name}
      label={label}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      maxLength={max}
      error={error}
      trailing={required && !value.trim() ? <span className="shrink-0 text-footnote font-semibold text-orange-text">{todo}</span> : undefined}
    />
  );
}
