"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { FiArchive, FiPlus } from "react-icons/fi";
import AdminLoading from "@/components/AdminLoading";
import { useI18n } from "@/lib/i18n";
import {
  fetchAdminOpportunities,
  OPPORTUNITY_KINDS,
  setOpportunityStatus,
  type Opportunity,
} from "@/lib/opportunities";

const locale: Record<string, string> = { kk: "kk-KZ", ru: "ru-RU", en: "en-US" };

export default function AdminOpportunitiesPage() {
  const { t, lang } = useI18n();
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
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

  useEffect(() => { void load(); }, [load]);

  async function changeStatus(item: Opportunity, status: "PUBLISHED" | "ARCHIVED") {
    setError("");
    try {
      await setOpportunityStatus(item.id, status);
      await load();
    } catch (cause) {
      setError((cause as Error).message);
    }
  }

  return (
    <div className="grid gap-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-brand">{t("Қазақстандағы IT мүмкіндіктер|IT-возможности Казахстана|Kazakhstan IT opportunities")}</p>
          <h1 className="text-2xl font-bold">{t("Жарияланымдарды басқару|Управление публикациями|Manage listings")} · {items.length}</h1>
          <p className="mt-1 text-sm text-mute">{t("Жаңа жарияланымды қосыңыз немесе өңдеу үшін тізімнен ашыңыз.|Добавьте публикацию или откройте её из списка для редактирования.|Add a listing or open one from the list to edit it.")}</p>
        </div>
        <Link href="/admin/opportunities/new" className="btn btn-p"><FiPlus className="mr-1 inline" />{t("Жаңа жарияланым|Новая публикация|New listing")}</Link>
      </header>

      {error && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{error}</p>}
      {loading ? <AdminLoading /> : <section className="grid gap-3">
        {items.map((item) => (
          <article key={item.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
            <Link href={`/admin/opportunities/${item.id}`} className="min-w-0 flex-1 rounded-lg focus-visible:outline-2 focus-visible:outline-brand">
              <div className="mb-1 flex flex-wrap gap-2">
                <span className="chip c-i">{t(OPPORTUNITY_KINDS.find((kind) => kind.value === item.kind)?.label ?? item.kind)}</span>
                <span className={`chip ${item.status === "PUBLISHED" ? "c-ok" : item.status === "DRAFT" ? "c-w" : "c-b"}`}>{t(item.status === "PUBLISHED" ? "Жарияланған|Опубликовано|Published" : item.status === "DRAFT" ? "Жоба|Черновик|Draft" : "Мұрағатта|В архиве|Archived")}</span>
              </div>
              <h2 className="font-semibold">{item[`title_${lang}`] || item.title_kk}</h2>
              <p className="text-sm text-mute">{item.organizer}{item.city ? ` · ${item.city}` : ""}{item.starts_at ? ` · ${new Date(item.starts_at).toLocaleDateString(locale[lang])}` : ""}</p>
            </Link>
            <div className="flex flex-wrap gap-2">
              <Link href={`/admin/opportunities/${item.id}`} className="btn btn-s">{t("Өңдеу|Изменить|Edit")}</Link>
              {item.status !== "PUBLISHED" && <button type="button" className="btn btn-s" onClick={() => void changeStatus(item, "PUBLISHED")}>{t("Жариялау|Опубликовать|Publish")}</button>}
              {item.status !== "ARCHIVED" && <button type="button" className="btn btn-s" aria-label={t("Мұрағаттау|Архивировать|Archive")} onClick={() => void changeStatus(item, "ARCHIVED")}><FiArchive /></button>}
            </div>
          </article>
        ))}
        {items.length === 0 && <p className="card p-5 text-mute">{t("Әзірге жарияланым жоқ. Алғашқы мүмкіндікті жаңа бетте қосыңыз.|Публикаций пока нет. Добавьте первую возможность на отдельной странице.|No listings yet. Add the first opportunity on its own page.")}</p>}
      </section>}
    </div>
  );
}
