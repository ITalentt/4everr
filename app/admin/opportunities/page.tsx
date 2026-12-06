"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { FiArchive, FiEdit2, FiPlus, FiSend } from "react-icons/fi";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  fetchAdminOpportunities,
  OPPORTUNITY_FORMATS,
  OPPORTUNITY_KINDS,
  saveOpportunity,
  setOpportunityStatus,
  type Opportunity,
  type OpportunityDraft,
  type OpportunityFormat,
  type OpportunityKind,
  type OpportunityStatus,
} from "@/lib/opportunities";

type FormState = {
  kind: OpportunityKind;
  status: OpportunityStatus;
  title_kk: string;
  title_ru: string;
  title_en: string;
  summary_kk: string;
  summary_ru: string;
  summary_en: string;
  organizer: string;
  city: string;
  format: "" | OpportunityFormat;
  starts_at: string;
  ends_at: string;
  registration_deadline: string;
  registration_url: string;
  source_url: string;
  tags: string;
};

const blankForm = (): FormState => ({
  kind: "NEWS", status: "DRAFT", title_kk: "", title_ru: "", title_en: "",
  summary_kk: "", summary_ru: "", summary_en: "", organizer: "", city: "",
  format: "", starts_at: "", ends_at: "", registration_deadline: "",
  registration_url: "", source_url: "", tags: "",
});

const dateInput = (value: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};

const dateValue = (value: string) => value ? new Date(value).toISOString() : null;
const locale: Record<string, string> = { kk: "kk-KZ", ru: "ru-RU", en: "en-US" };

function editForm(item: Opportunity): FormState {
  return {
    kind: item.kind, status: item.status,
    title_kk: item.title_kk, title_ru: item.title_ru ?? "", title_en: item.title_en ?? "",
    summary_kk: item.summary_kk, summary_ru: item.summary_ru ?? "", summary_en: item.summary_en ?? "",
    organizer: item.organizer, city: item.city ?? "", format: item.format ?? "",
    starts_at: dateInput(item.starts_at), ends_at: dateInput(item.ends_at),
    registration_deadline: dateInput(item.registration_deadline),
    registration_url: item.registration_url, source_url: item.source_url ?? "", tags: item.tags.join(", "),
  };
}

export default function AdminOpportunitiesPage() {
  const { t, lang } = useI18n();
  const { user } = useAuth();
  const [items, setItems] = useState<Opportunity[]>([]);
  const [form, setForm] = useState<FormState>(blankForm);
  const [editing, setEditing] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setItems(await fetchAdminOpportunities());
      setError("");
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function reset() {
    setForm(blankForm());
    setEditing(null);
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!user) return;
    if (!form.title_kk.trim() || !form.summary_kk.trim() || !form.organizer.trim()) {
      setError(t("Қазақша атау, сипаттама және ұйымдастырушыны толтырыңыз.|Заполните казахские название, описание и организатора.|Enter the Kazakh title, summary, and organizer."));
      return;
    }
    try {
      const registrationUrl = new URL(form.registration_url.trim());
      if (registrationUrl.protocol !== "https:") throw new Error("https");
      if (form.source_url.trim()) {
        const sourceUrl = new URL(form.source_url.trim());
        if (sourceUrl.protocol !== "https:") throw new Error("https");
      }
    } catch {
      setError(t("Тіркелу және дереккөз сілтемелерін https:// арқылы енгізіңіз.|Ссылки на регистрацию и источник должны начинаться с https://.|Registration and source links must start with https://."));
      return;
    }
    if (form.starts_at && form.ends_at && new Date(form.ends_at) < new Date(form.starts_at)) {
      setError(t("Аяқталу уақыты басталу уақытынан кейін болуы керек.|Окончание должно быть позже начала.|The end time must be after the start time."));
      return;
    }

    const draft: OpportunityDraft = {
      kind: form.kind, status: form.status,
      title_kk: form.title_kk.trim(), title_ru: form.title_ru.trim() || null, title_en: form.title_en.trim() || null,
      summary_kk: form.summary_kk.trim(), summary_ru: form.summary_ru.trim() || null, summary_en: form.summary_en.trim() || null,
      organizer: form.organizer.trim(), city: form.city.trim() || null,
      format: form.format || null, starts_at: dateValue(form.starts_at), ends_at: dateValue(form.ends_at),
      registration_deadline: dateValue(form.registration_deadline), registration_url: form.registration_url.trim(),
      source_url: form.source_url.trim() || null,
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean), created_by: user.id,
    };

    setSaving(true);
    try {
      await saveOpportunity(draft, editing ?? undefined);
      reset();
      await load();
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setSaving(false);
    }
  }

  async function changeStatus(item: Opportunity, status: OpportunityStatus) {
    setError("");
    try {
      await setOpportunityStatus(item.id, status);
      await load();
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  const input = "inp mt-1";

  return (
    <main className="mx-auto grid max-w-6xl gap-6 p-4 sm:p-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-brand">{t("Қазақстандағы IT мүмкіндіктер|IT-возможности Казахстана|Kazakhstan IT opportunities")}</p>
          <h1 className="text-2xl font-bold">{t("Жарияланымдарды басқару|Управление публикациями|Manage listings")}</h1>
        </div>
        <button type="button" onClick={reset} className="btn btn-s"><FiPlus className="mr-1 inline" />{t("Жаңа жарияланым|Новая публикация|New listing")}</button>
      </header>

      {error && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{error}</p>}

      <form onSubmit={submit} className="card grid gap-4 p-5">
        <h2 className="text-lg font-bold">{editing ? t("Жарияланымды өңдеу|Редактировать публикацию|Edit listing") : t("Жаңа IT мүмкіндігін қосу|Добавить IT-возможность|Add an IT opportunity")}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">{t("Түрі|Тип|Type")}
            <select className={input} value={form.kind} onChange={(e) => set("kind", e.target.value as OpportunityKind)}>
              {OPPORTUNITY_KINDS.map((item) => <option key={item.value} value={item.value}>{t(item.label)}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">{t("Күйі|Статус|Status")}
            <select className={input} value={form.status} onChange={(e) => set("status", e.target.value as OpportunityStatus)}>
              <option value="DRAFT">{t("Жоба|Черновик|Draft")}</option>
              <option value="PUBLISHED">{t("Жарияланған|Опубликовано|Published")}</option>
              <option value="ARCHIVED">{t("Мұрағатта|В архиве|Archived")}</option>
            </select>
          </label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-semibold">{t("Атауы — қазақша|Название — казахский|Title — Kazakh")} *<input required className={input} value={form.title_kk} onChange={(e) => set("title_kk", e.target.value)} /></label>
          <label className="text-sm font-semibold">{t("Атауы — орысша|Название — русский|Title — Russian")}<input className={input} value={form.title_ru} onChange={(e) => set("title_ru", e.target.value)} /></label>
          <label className="text-sm font-semibold">{t("Атауы — ағылшынша|Название — английский|Title — English")}<input className={input} value={form.title_en} onChange={(e) => set("title_en", e.target.value)} /></label>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-semibold">{t("Қысқаша сипаттама — қазақша|Краткое описание — казахский|Short summary — Kazakh")} *<textarea required rows={3} className={input} value={form.summary_kk} onChange={(e) => set("summary_kk", e.target.value)} /></label>
          <label className="text-sm font-semibold">{t("Қысқаша сипаттама — орысша|Краткое описание — русский|Short summary — Russian")}<textarea rows={3} className={input} value={form.summary_ru} onChange={(e) => set("summary_ru", e.target.value)} /></label>
          <label className="text-sm font-semibold">{t("Қысқаша сипаттама — ағылшынша|Краткое описание — английский|Short summary — English")}<textarea rows={3} className={input} value={form.summary_en} onChange={(e) => set("summary_en", e.target.value)} /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-semibold">{t("Ұйымдастырушы|Организатор|Organizer")} *<input required className={input} value={form.organizer} onChange={(e) => set("organizer", e.target.value)} /></label>
          <label className="text-sm font-semibold">{t("Қала|Город|City")}<input className={input} value={form.city} onChange={(e) => set("city", e.target.value)} placeholder={t("Мысалы: Алматы|Например: Алматы|For example: Almaty")} /></label>
          <label className="text-sm font-semibold">{t("Формат|Формат|Format")}
            <select className={input} value={form.format} onChange={(e) => set("format", e.target.value as "" | OpportunityFormat)}>
              <option value="">{t("Көрсетілмеген|Не указан|Not specified")}</option>
              {OPPORTUNITY_FORMATS.map((item) => <option key={item.value} value={item.value}>{t(item.label)}</option>)}
            </select>
          </label>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm font-semibold">{t("Басталу уақыты|Начало|Starts at")}<input type="datetime-local" className={input} value={form.starts_at} onChange={(e) => set("starts_at", e.target.value)} /></label>
          <label className="text-sm font-semibold">{t("Аяқталу уақыты|Окончание|Ends at")}<input type="datetime-local" className={input} value={form.ends_at} onChange={(e) => set("ends_at", e.target.value)} /></label>
          <label className="text-sm font-semibold">{t("Тіркелу мерзімі|Дедлайн регистрации|Registration deadline")}<input type="datetime-local" className={input} value={form.registration_deadline} onChange={(e) => set("registration_deadline", e.target.value)} /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">{t("Тіркелу немесе толық ақпарат сілтемесі|Ссылка для регистрации или подробностей|Registration or details URL")} *<input required type="url" className={input} value={form.registration_url} onChange={(e) => set("registration_url", e.target.value)} placeholder="https://" /></label>
          <label className="text-sm font-semibold">{t("Ресми дереккөз|Официальный источник|Official source URL")}<input type="url" className={input} value={form.source_url} onChange={(e) => set("source_url", e.target.value)} placeholder="https://" /></label>
        </div>
        <label className="text-sm font-semibold">{t("Тегтер (үтірмен бөліңіз)|Теги через запятую|Tags, separated by commas")}<input className={input} value={form.tags} onChange={(e) => set("tags", e.target.value)} placeholder="JavaScript, студенттерге, тегін" /></label>
        <div className="flex flex-wrap gap-2">
          <button className="btn btn-p" disabled={saving}><FiSend className="mr-1 inline" />{saving ? t("Сақталуда...|Сохранение...|Saving...") : t("Сақтау|Сохранить|Save")}</button>
          {editing && <button type="button" className="btn btn-s" onClick={reset}>{t("Болдырмау|Отмена|Cancel")}</button>}
        </div>
      </form>

      <section className="grid gap-3">
        <h2 className="text-lg font-bold">{t("Барлық жарияланымдар|Все публикации|All listings")} · {items.length}</h2>
        {loading && <p className="text-mute">{t("Жүктелуде...|Загрузка...|Loading...")}</p>}
        {!loading && items.length === 0 && !error && <p className="card p-5 text-mute">{t("Әзірге жарияланым жоқ. Жоғарыдағы формамен алғашқы мүмкіндікті қосыңыз.|Публикаций пока нет. Добавьте первую возможность в форме выше.|No listings yet. Add the first opportunity with the form above.")}</p>}
        {items.map((item) => (
          <article key={item.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap gap-2">
                <span className="chip c-i">{t(OPPORTUNITY_KINDS.find((kind) => kind.value === item.kind)?.label ?? item.kind)}</span>
                <span className={`chip ${item.status === "PUBLISHED" ? "c-ok" : item.status === "DRAFT" ? "c-w" : "c-b"}`}>{t(item.status === "PUBLISHED" ? "Жарияланған|Опубликовано|Published" : item.status === "DRAFT" ? "Жоба|Черновик|Draft" : "Мұрағатта|В архиве|Archived")}</span>
              </div>
              <h3 className="font-semibold">{item[`title_${lang}`] || item.title_kk}</h3>
              <p className="text-sm text-mute">{item.organizer}{item.city ? ` · ${item.city}` : ""}{item.starts_at ? ` · ${new Date(item.starts_at).toLocaleDateString(locale[lang])}` : ""}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn btn-s" onClick={() => { setEditing(item.id); setForm(editForm(item)); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}><FiEdit2 className="mr-1 inline" />{t("Өңдеу|Изменить|Edit")}</button>
              {item.status !== "PUBLISHED" && <button type="button" className="btn btn-s" onClick={() => void changeStatus(item, "PUBLISHED")}>{t("Жариялау|Опубликовать|Publish")}</button>}
              {item.status !== "ARCHIVED" && <button type="button" className="btn btn-s" aria-label={t("Мұрағаттау|Архивировать|Archive")} onClick={() => void changeStatus(item, "ARCHIVED")}><FiArchive /></button>}
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
