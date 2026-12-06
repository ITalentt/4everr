"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { fetchApplications, type AppRow, type AppStatus } from "@/lib/userdata";

const statuses: AppStatus[] = ["NEW", "VIEWED", "INTERVIEW", "HIRED", "REJECTED"];
const statusLabel: Record<AppStatus, string> = {
  NEW: "Жаңа|Новая|New",
  VIEWED: "Қаралды|Просмотрена|Viewed",
  INTERVIEW: "Сұхбатқа шақырылды|Приглашён на собеседование|Invited to interview",
  HIRED: "Қабылданды|Принят|Hired",
  REJECTED: "Бас тартылды|Отклонена|Rejected",
};
const statusClass: Record<AppStatus, string> = {
  NEW: "c-i",
  VIEWED: "c-w",
  INTERVIEW: "c-ok",
  HIRED: "c-ok",
  REJECTED: "c-b",
};
const locale: Record<string, string> = { kk: "kk-KZ", ru: "ru-RU", en: "en-US" };
type LoadState =
  | { userId: string; rows: AppRow[]; error?: never }
  | { userId: string; rows?: never; error: string };

export default function ApplicationsSection() {
  const { user, ready } = useAuth();
  const { t, lang } = useI18n();
  const [result, setResult] = useState<LoadState | null>(null);
  const [filter, setFilter] = useState<"ALL" | AppStatus>("ALL");

  useEffect(() => {
    if (!ready || !user) return;
    let active = true;
    fetchApplications()
      .then((rows) => { if (active) setResult({ userId: user.id, rows }); })
      .catch((cause) => { if (active) setResult({ userId: user.id, error: (cause as Error).message }); });
    return () => { active = false; };
  }, [ready, user]);

  const loading = !ready || (!!user && result?.userId !== user.id);
  const error = user && result?.userId === user.id ? result.error : undefined;
  const apps = user && result?.userId === user.id ? result.rows ?? [] : [];

  if (loading || !ready) return <p className="text-mute">{t("Жүктелуде...|Загрузка...|Loading...")}</p>;
  if (error) return <p role="alert" className="text-sm text-red-500">{t("Өтінімдерді жүктеу мүмкін болмады.|Не удалось загрузить заявки.|Could not load applications.")} {error}</p>;
  if (!user) return <Link href="/start" className="btn btn-p w-fit">{t("Кіру|Войти|Sign in")}</Link>;
  if (apps.length === 0) {
    return (
      <div className="card p-6 grid gap-3 justify-items-start">
        <p className="text-mute">{t("Әлі өтініш жіберілмеген.|Откликов пока нет.|No applications yet.")}</p>
        <Link href="/jobs" className="btn btn-p">{t("Вакансияларды қарау|Смотреть вакансии|Browse jobs")}</Link>
      </div>
    );
  }

  const visible = apps.filter((app) => filter === "ALL" || app.status === filter);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={filter === "ALL"} className={`btn ${filter === "ALL" ? "btn-p" : "btn-s"}`} onClick={() => setFilter("ALL")}>
          {t("Барлығы|Все|All")} · {apps.length}
        </button>
        {statuses.map((status) => (
          <button key={status} type="button" aria-pressed={filter === status} className={`btn ${filter === status ? "btn-p" : "btn-s"}`} onClick={() => setFilter(status)}>
            {t(statusLabel[status])} · {apps.filter((app) => app.status === status).length}
          </button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p className="text-mute">{t("Бұл күйде өтініш жоқ.|Нет откликов с этим статусом.|No applications with this status.")}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((app) => (
            <article key={app.id} className="card grid gap-3 p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-bold leading-snug">{t(app.job_title)}</h2>
                  <p className="text-sm text-mute">{t(app.company)}</p>
                </div>
                <span className={`chip ${statusClass[app.status]}`}>{t(statusLabel[app.status])}</span>
              </div>
              <p className="text-xs text-mute">{t("Жіберілген күні|Дата отправки|Submitted")}: {new Date(app.created_at).toLocaleDateString(locale[lang])}</p>
              {app.letter && <div><p className="text-sm font-semibold">{t("Қысқаша хат|Сопроводительное письмо|Cover letter")}</p><p className="text-sm text-mute">{app.letter}</p></div>}
              <Link href={`/jobs/${encodeURIComponent(app.job_id)}`} className="text-sm font-semibold text-brand underline-offset-2 hover:underline">
                {t("Вакансияны ашу →|Открыть вакансию →|Open job →")}
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
