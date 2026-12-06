"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FiArrowUpRight, FiCalendar, FiMapPin, FiSearch } from "react-icons/fi";
import { hasSupabaseConfig } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";
import {
  fetchPublicOpportunities,
  OPPORTUNITY_FORMATS,
  OPPORTUNITY_KINDS,
  opportunitySummary,
  opportunityTitle,
  type Opportunity,
  type OpportunityFormat,
  type OpportunityKind,
} from "@/lib/opportunities";

const locale: Record<string, string> = { kk: "kk-KZ", ru: "ru-RU", en: "en-US" };
const dayKey = (value: string) => {
  const date = new Date(value);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const formatDate = (value: string, language: string) => new Intl.DateTimeFormat(locale[language], { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));

export default function OpportunitiesPage() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [kind, setKind] = useState<"ALL" | OpportunityKind>("ALL");
  const [format, setFormat] = useState<"ALL" | OpportunityFormat>("ALL");
  const [city, setCity] = useState("ALL");
  const [query, setQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [now, setNow] = useState<number | null>(null);

  const load = useCallback(async () => {
    if (!hasSupabaseConfig) {
      setError(true);
      setLoading(false);
      return;
    }
    try {
      setItems(await fetchPublicOpportunities());
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);
  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(() => { if (active) setNow(Date.now()); }, 0);
    return () => { active = false; window.clearTimeout(timer); };
  }, []);

  const cities = useMemo(() => Array.from(new Set(items.map((item) => item.city).filter((value): value is string => !!value))).sort((a, b) => a.localeCompare(b, "kk")), [items]);
  const visible = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    return items.filter((item) => {
      if (kind !== "ALL" && item.kind !== kind) return false;
      if (format !== "ALL" && item.format !== format) return false;
      if (city !== "ALL" && item.city !== city) return false;
      if (fromDate || toDate) {
        if (!item.starts_at) return false;
        const date = dayKey(item.starts_at);
        if (fromDate && date < fromDate) return false;
        if (toDate && date > toDate) return false;
      }
      if (!needle) return true;
      const text = [
        opportunityTitle(item, lang), opportunitySummary(item, lang), item.organizer,
        item.city ?? "", ...item.tags,
      ].join(" ").toLocaleLowerCase();
      return text.includes(needle);
    });
  }, [items, kind, format, city, query, fromDate, toDate, lang]);

  const counts = useMemo(() => Object.fromEntries(OPPORTUNITY_KINDS.map(({ value }) => [value, items.filter((item) => item.kind === value).length])), [items]);
  const inputClass = "inp min-w-0";

  return (
    <main className="mx-auto grid max-w-6xl gap-6 px-4 py-7 sm:py-10">
      <section className="overflow-hidden rounded-3xl bg-brand p-6 text-white sm:p-9">
        <p className="text-sm font-semibold uppercase tracking-[.16em] text-white/75">4everr · {t("IT мүмкіндіктері|IT-возможности|IT opportunities")}</p>
        <div className="mt-3 grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
          <div>
            <h1 className="max-w-3xl text-3xl font-bold leading-tight sm:text-4xl">{t("IT саласындағы келесі қадамыңды тап|Найди следующий шаг в IT|Find your next step in IT")}</h1>
            <p className="mt-3 max-w-2xl text-white/80">{t("Қазақстандағы жаңалықтар, тегін курстар, хакатондар мен тағылымдамалар бір жерде.|Новости, бесплатные курсы, хакатоны и стажировки в Казахстане — в одном месте.|News, free courses, hackathons, and internships in Kazakhstan — all in one place.")}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {OPPORTUNITY_KINDS.map(({ value, label }) => <span key={value} className="rounded-full border border-white/25 bg-white/10 px-3 py-1.5">{counts[value] ?? 0} · {t(label)}</span>)}
          </div>
        </div>
      </section>

      <section className="card grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6" aria-label={t("Сүзгілер|Фильтры|Filters")}>
        <label className="relative sm:col-span-2 lg:col-span-2">
          <FiSearch aria-hidden="true" className="pointer-events-none absolute left-3 top-3.5 text-mute" />
          <input className={`${inputClass} pl-9`} value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Іздеу...|Поиск...|Search...")} aria-label={t("Мүмкіндіктерді іздеу|Поиск возможностей|Search opportunities")} />
        </label>
        <label><span className="sr-only">{t("Түрі|Тип|Type")}</span>
          <select className={inputClass} value={kind} onChange={(event) => setKind(event.target.value as "ALL" | OpportunityKind)} aria-label={t("Түрі|Тип|Type")}>
            <option value="ALL">{t("Барлық түр|Все типы|All types")}</option>
            {OPPORTUNITY_KINDS.map(({ value, label }) => <option key={value} value={value}>{t(label)}</option>)}
          </select>
        </label>
        <label><span className="sr-only">{t("Формат|Формат|Format")}</span>
          <select className={inputClass} value={format} onChange={(event) => setFormat(event.target.value as "ALL" | OpportunityFormat)} aria-label={t("Формат|Формат|Format")}>
            <option value="ALL">{t("Кез келген формат|Любой формат|Any format")}</option>
            {OPPORTUNITY_FORMATS.map(({ value, label }) => <option key={value} value={value}>{t(label)}</option>)}
          </select>
        </label>
        <label><span className="sr-only">{t("Қала|Город|City")}</span>
          <select className={inputClass} value={city} onChange={(event) => setCity(event.target.value)} aria-label={t("Қала|Город|City")}>
            <option value="ALL">{t("Барлық қала|Все города|All cities")}</option>
            {cities.map((name) => <option key={name} value={name}>{name}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2 sm:col-span-2 lg:col-span-6 lg:grid-cols-[auto_1fr_1fr] lg:items-center">
          <span className="text-sm font-semibold text-mute">{t("Күні бойынша|По дате|Date range")}</span>
          <label><span className="sr-only">{t("Басталу күні|Дата начала|From date")}</span><input type="date" className={inputClass} value={fromDate} onChange={(event) => setFromDate(event.target.value)} aria-label={t("Басталу күні|Дата начала|From date")} /></label>
          <label><span className="sr-only">{t("Аяқталу күні|Дата окончания|To date")}</span><input type="date" className={inputClass} value={toDate} onChange={(event) => setToDate(event.target.value)} aria-label={t("Аяқталу күні|Дата окончания|To date")} /></label>
        </div>
      </section>

      {error ? (
        <section role="status" className="card grid gap-2 p-6 text-center">
          <h2 className="font-bold">{t("Бұл бөлім әлі іске қосылмаған|Раздел пока не подключён|This section is not set up yet")}</h2>
          <p className="text-sm text-mute">{t("Дерекқор жаңартуын қолданып, әкімшіге алғашқы IT мүмкіндіктерін жариялау қажет.|Примените обновление базы данных и попросите администратора добавить первые возможности.|Apply the database update and ask an administrator to publish the first opportunities.")}</p>
        </section>
      ) : loading ? (
        <p role="status" className="py-8 text-center text-mute">{t("Жүктелуде...|Загрузка...|Loading...")}</p>
      ) : visible.length === 0 ? (
        <section className="card grid justify-items-center gap-2 p-8 text-center">
          <h2 className="font-bold">{items.length ? t("Сүзгіге сай ештеңе табылмады|Ничего не найдено по фильтрам|No results match these filters") : t("Әзірге жаңа мүмкіндік жоқ|Пока новых возможностей нет|No new opportunities yet")}</h2>
          <p className="text-sm text-mute">{items.length ? t("Сүзгілерді өзгертіп көріңіз.|Попробуйте изменить фильтры.|Try changing the filters.") : t("Жаңалықтар мен іс-шаралар жарияланған кезде осында шығады.|Новости и события появятся здесь после публикации.|News and events will appear here when published.")}</p>
        </section>
      ) : (
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-live="polite">
          {visible.map((item) => {
            const deadlinePassed = now !== null && !!item.registration_deadline && new Date(item.registration_deadline).getTime() < now;
            const ended = now !== null && !!item.ends_at && new Date(item.ends_at).getTime() < now;
            return (
              <article key={item.id} className="card flex h-full flex-col gap-4 p-5 transition-shadow hover:shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="chip c-i">{t(OPPORTUNITY_KINDS.find(({ value }) => value === item.kind)?.label ?? item.kind)}</span>
                  {deadlinePassed || ended
                    ? <span className="chip c-w">{t("Тіркелу аяқталған|Регистрация завершена|Registration closed")}</span>
                    : item.kind !== "NEWS" && <span className="chip c-ok">{t("Қатысуға болады|Можно участвовать|Open to join")}</span>}
                </div>
                <div>
                  <h2 className="text-lg font-bold leading-snug">{opportunityTitle(item, lang)}</h2>
                  <p className="mt-1 text-sm font-medium text-brand">{item.organizer}</p>
                </div>
                <p className="line-clamp-4 text-sm leading-relaxed text-mute">{opportunitySummary(item, lang)}</p>
                <div className="grid gap-2 text-sm text-mute">
                  {item.starts_at && <p><FiCalendar aria-hidden="true" className="mr-2 inline" />{formatDate(item.starts_at, lang)}{item.ends_at ? ` — ${formatDate(item.ends_at, lang)}` : ""}</p>}
                  {(item.city || item.format) && <p><FiMapPin aria-hidden="true" className="mr-2 inline" />{item.city || t("Орны көрсетілмеген|Место не указано|Location not specified")}{item.format ? ` · ${t(OPPORTUNITY_FORMATS.find(({ value }) => value === item.format)?.label ?? item.format)}` : ""}</p>}
                  {item.registration_deadline && <p>{t("Тіркелу мерзімі|Регистрация до|Register by")}: {new Date(item.registration_deadline).toLocaleDateString(locale[lang])}</p>}
                </div>
                {!!item.tags.length && <div className="flex flex-wrap gap-1.5">{item.tags.slice(0, 5).map((tag) => <span key={tag} className="rounded-full bg-soft px-2.5 py-1 text-xs text-mute">{tag}</span>)}</div>}
                <div className="mt-auto flex flex-wrap gap-2 border-t border-line pt-4">
                  <a href={item.registration_url} target="_blank" rel="noopener noreferrer" className="btn btn-p">{deadlinePassed || ended ? t("Ақпаратты ашу|Подробнее|View details") : item.kind === "NEWS" || item.kind === "COURSE" ? t("Толығырақ|Подробнее|Learn more") : t("Қатысу|Участвовать|Join") }<FiArrowUpRight aria-hidden="true" className="ml-1 inline" /></a>
                  {item.source_url && <a href={item.source_url} target="_blank" rel="noopener noreferrer" className="btn btn-s">{t("Дереккөз|Источник|Source")}</a>}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
