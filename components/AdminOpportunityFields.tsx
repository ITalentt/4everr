"use client";

import {
  OPPORTUNITY_FORMATS,
  OPPORTUNITY_KINDS,
  type OpportunityFormat,
  type OpportunityKind,
  type OpportunityStatus,
} from "@/lib/opportunities";

export type OpportunityFormState = {
  kind: OpportunityKind; status: OpportunityStatus;
  title_kk: string; title_ru: string; title_en: string;
  summary_kk: string; summary_ru: string; summary_en: string;
  organizer: string; city: string; format: "" | OpportunityFormat;
  starts_at: string; ends_at: string; registration_deadline: string;
  registration_url: string; source_url: string; tags: string;
};

type Props = {
  form: OpportunityFormState;
  onChange: <K extends keyof OpportunityFormState>(key: K, value: OpportunityFormState[K]) => void;
  t: (value: string) => string;
};

export default function AdminOpportunityFields({ form, onChange, t }: Props) {
  const input = "inp mt-1";
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">{t("Түрі|Тип|Type")}<select className={input} value={form.kind} onChange={(e) => onChange("kind", e.target.value as OpportunityKind)}>{OPPORTUNITY_KINDS.map((item) => <option key={item.value} value={item.value}>{t(item.label)}</option>)}</select></label>
        <label className="text-sm font-semibold">{t("Күйі|Статус|Status")}<select className={input} value={form.status} onChange={(e) => onChange("status", e.target.value as OpportunityStatus)}><option value="DRAFT">{t("Жоба|Черновик|Draft")}</option><option value="PUBLISHED">{t("Жарияланған|Опубликовано|Published")}</option><option value="ARCHIVED">{t("Мұрағатта|В архиве|Archived")}</option></select></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">{t("Атауы — қазақша|Название — казахский|Title — Kazakh")} *<input required className={input} value={form.title_kk} onChange={(e) => onChange("title_kk", e.target.value)} /></label>
        <label className="text-sm font-semibold">{t("Атауы — орысша|Название — русский|Title — Russian")}<input className={input} value={form.title_ru} onChange={(e) => onChange("title_ru", e.target.value)} /></label>
        <label className="text-sm font-semibold">{t("Атауы — ағылшынша|Название — английский|Title — English")}<input className={input} value={form.title_en} onChange={(e) => onChange("title_en", e.target.value)} /></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="text-sm font-semibold">{t("Қысқаша сипаттама — қазақша|Краткое описание — казахский|Short summary — Kazakh")} *<textarea required rows={3} className={input} value={form.summary_kk} onChange={(e) => onChange("summary_kk", e.target.value)} /></label>
        <label className="text-sm font-semibold">{t("Қысқаша сипаттама — орысша|Краткое описание — русский|Short summary — Russian")}<textarea rows={3} className={input} value={form.summary_ru} onChange={(e) => onChange("summary_ru", e.target.value)} /></label>
        <label className="text-sm font-semibold">{t("Қысқаша сипаттама — ағылшынша|Краткое описание — английский|Short summary — English")}<textarea rows={3} className={input} value={form.summary_en} onChange={(e) => onChange("summary_en", e.target.value)} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold">{t("Ұйымдастырушы|Организатор|Organizer")} *<input required className={input} value={form.organizer} onChange={(e) => onChange("organizer", e.target.value)} /></label>
        <label className="text-sm font-semibold">{t("Қала|Город|City")}<input className={input} value={form.city} onChange={(e) => onChange("city", e.target.value)} /></label>
        <label className="text-sm font-semibold">{t("Формат|Формат|Format")}<select className={input} value={form.format} onChange={(e) => onChange("format", e.target.value as "" | OpportunityFormat)}><option value="">{t("Көрсетілмеген|Не указан|Not specified")}</option>{OPPORTUNITY_FORMATS.map((item) => <option key={item.value} value={item.value}>{t(item.label)}</option>)}</select></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold">{t("Басталу уақыты|Начало|Starts at")}<input type="datetime-local" className={input} value={form.starts_at} onChange={(e) => onChange("starts_at", e.target.value)} /></label>
        <label className="text-sm font-semibold">{t("Аяқталу уақыты|Окончание|Ends at")}<input type="datetime-local" className={input} value={form.ends_at} onChange={(e) => onChange("ends_at", e.target.value)} /></label>
        <label className="text-sm font-semibold">{t("Тіркелу мерзімі|Дедлайн регистрации|Registration deadline")}<input type="datetime-local" className={input} value={form.registration_deadline} onChange={(e) => onChange("registration_deadline", e.target.value)} /></label>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold">{t("Тіркелу немесе толық ақпарат сілтемесі|Ссылка для регистрации или подробностей|Registration or details URL")} *<input required type="url" className={input} value={form.registration_url} onChange={(e) => onChange("registration_url", e.target.value)} placeholder="https://" /></label>
        <label className="text-sm font-semibold">{t("Ресми дереккөз|Официальный источник|Official source URL")}<input type="url" className={input} value={form.source_url} onChange={(e) => onChange("source_url", e.target.value)} placeholder="https://" /></label>
      </div>
      <label className="text-sm font-semibold">{t("Тегтер (үтірмен бөліңіз)|Теги через запятую|Tags, separated by commas")}<input className={input} value={form.tags} onChange={(e) => onChange("tags", e.target.value)} /></label>
    </>
  );
}
