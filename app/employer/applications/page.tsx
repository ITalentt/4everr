"use client";
import { Suspense } from "react";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";

type Row = {
  id: string;
  vacancy_id: string | null;
  job_title: string;
  company: string;
  status: string;
  letter: string | null;
  created_at: string;
  name: string | null;
  email: string | null;
  position: string | null;
  city: string | null;
  phone: string | null;
  about: string | null;
  education: string | null;
  skills: unknown;
  photo: string | null;
  cover: string | null;
};

const STATUSES: { v: string; label: string }[] = [
  { v: "NEW", label: "Жаңа|Новая|New" },
  { v: "VIEWED", label: "Қаралды|Просмотрена|Viewed" },
  { v: "INTERVIEW", label: "Сұхбатқа шақырылды|Приглашён на собеседование|Invited to interview" },
  { v: "HIRED", label: "Қабылданды|Принят|Hired" },
  { v: "REJECTED", label: "Бас тартылды|Отклонена|Rejected" },
];
const locale = { kk: "kk-KZ", ru: "ru-RU", en: "en-US" };

function skillsText(s: unknown) {
  if (Array.isArray(s)) return s.join(", ");
  if (s == null || s === "") return "—";
  return JSON.stringify(s);
}

function EmployerApplicationsContent() {
  const { t, lang } = useI18n();
  const searchParams = useSearchParams();
  const vacancyId = searchParams.get("vacancyId");
  const [rows, setRows] = useState<Row[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await supabase().rpc("employer_list_applications", {
      target_vacancy: vacancyId,
    });
    if (error) setErr(error.message);
    else setRows((data ?? []) as Row[]);
  }, [vacancyId]);

  useEffect(() => { void Promise.resolve().then(load); }, [load]);

  async function changeStatus(id: string, status: string) {
    setBusy(id);
    setErr(null);
    try {
      const { error } = await supabase().rpc("employer_set_application_status", {
        target: id,
        new_status: status,
      });
      if (error) setErr(error.message);
      await load();
    } catch (currentError) {
      setErr(currentError instanceof Error ? currentError.message : String(currentError));
    } finally {
      setBusy(null);
    }
  }

  const visibleRows = rows;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-ink">{t("Өтінімдер|Заявки|Applications")} ({visibleRows.length})</h1>
      {vacancyId && <Link className="text-sm text-brand underline" href="/employer/applications">{t("Барлық өтінімдер|Все заявки|All applications")}</Link>}
      {err && <p className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">{err}</p>}

      <div className="grid gap-3">
        {visibleRows.map((r) => (
          <div key={r.id} className="rounded-2xl border border-line bg-sf p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-ink">{r.name || t("Аты көрсетілмеген|Имя не указано|Name not provided")}</p>
                <p className="text-sm text-mute">{r.position || "—"} · {r.city || "—"}</p>
                <p className="mt-2 text-sm text-ink">{t("Вакансия|Вакансия|Job")}: {t(r.job_title)}</p>
                <p className="text-xs text-mute">{new Date(r.created_at).toLocaleDateString(locale[lang])}</p>
              </div>
              <select
                aria-label={t("Өтінім күйі|Статус заявки|Application status")}
                value={r.status}
                disabled={busy === r.id}
                onChange={(e) => changeStatus(r.id, e.target.value)}
                className="rounded-lg border border-line bg-bg px-2 py-1 text-ink"
              >
                {STATUSES.map((s) => (
                  <option key={s.v} value={s.v}>{t(s.label)}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              aria-expanded={open === r.id}
              onClick={() => setOpen(open === r.id ? null : r.id)}
              className="mt-3 text-sm text-brand underline-offset-2 hover:underline"
            >
              {open === r.id ? t("Толығырақ жасыру|Скрыть подробности|Hide details") : t("Кандидат туралы толығырақ|Подробнее о кандидате|More about candidate")}
            </button>

            {open === r.id && (
              <div className="mt-3 grid gap-3 text-sm">
                {r.photo && <img src={r.photo} alt="" className="h-20 w-20 rounded-xl object-cover" />}
                <p><span className="text-mute">Email:</span> {r.email || "—"}</p>
                <p><span className="text-mute">{t("Телефон|Телефон|Phone")}:</span> {r.phone || "—"}</p>
                <p><span className="text-mute">{t("Білімі|Образование|Education")}:</span> {r.education || "—"}</p>
                <p><span className="text-mute">{t("Дағдылары|Навыки|Skills")}:</span> {skillsText(r.skills)}</p>
                <div>
                  <p className="text-mute">{t("Өзі туралы|О себе|About")}:</p>
                  <p className="whitespace-pre-line">{r.about || "—"}</p>
                </div>
                <div>
                  <p className="text-mute">{t("Қысқаша хат|Сопроводительное письмо|Cover letter")}:</p>
                  <p className="whitespace-pre-line rounded-xl bg-soft p-4">{r.letter || t("Хат жазылмаған|Письмо не добавлено|No letter provided")}</p>
                </div>
                {r.cover && (
                  <div>
                    <p className="text-mute">{t("Қосымша хат|Дополнительное письмо|Additional letter")}:</p>
                    <p className="whitespace-pre-line rounded-xl bg-soft p-4">{r.cover}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {visibleRows.length === 0 && !err && <p className="py-8 text-center text-mute">{t("Өтінім жоқ.|Заявок пока нет.|No applications yet.")}</p>}
      </div>
    </div>
  );
}

export default function EmployerApplications() {
  return <Suspense fallback={<p className="text-mute">Өтінімдер жүктелуде...</p>}><EmployerApplicationsContent /></Suspense>;
}
