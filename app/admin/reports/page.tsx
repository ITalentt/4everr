"use client";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";
import AdminLoading from "@/components/AdminLoading";

type Rep = {
  totals: { users: number; candidates: number; employers: number; verified: number; unverified: number; blocked: number; vacancies: number; published: number; pendingVacancies: number; applications: number; newApplications: number; interviews: number; hired: number; rejected: number };
  week: { users: number; vacancies: number; apps: number };
  month: { users: number; vacancies: number; apps: number };
  dynamics: { day: string; n: number }[];
  directions: { name: string; n: number }[];
  topViewed: { id: string; title: string; company: string; views: number }[];
};
const iso = (d: number) => new Date(Date.now() - d * 86400000).toISOString();

export default function AdminReports() {
  const { t } = useI18n();
  const [r, setR] = useState<Rep | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(14);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const db = supabase();
        const head = { count: "exact" as const, head: true };
        const cnt = async (tbl: string, d?: number, filters: [string, string | boolean][] = []) => {
          let request = db.from(tbl).select("id", head);
          if (d !== undefined) request = request.gte("created_at", iso(d));
          for (const [column, value] of filters) request = request.eq(column, value);
          const { count, error } = await request;
          if (error) throw error;
          return count ?? 0;
        };
        const [uW, vW, aW, uM, vM, aM, prof, dirs, top, totalUsers, candidates, employers, verified, unverified, blocked, totalVacancies, published, pendingVacancies, totalApps, newApps, interviews, hired, rejected] = await Promise.all([
          cnt("profiles", 7), cnt("vacancies", 7), cnt("applications", 7),
          cnt("profiles", 30), cnt("vacancies", 30), cnt("applications", 30),
          db.from("profiles").select("created_at").gte("created_at", iso(range)),
          db.from("vacancies").select("direction").not("direction", "is", null),
          db.from("vacancies").select("id, title, company, views").order("views", { ascending: false }).limit(5),
          cnt("profiles"),
          cnt("profiles", undefined, [["role", "CANDIDATE"]]),
          cnt("profiles", undefined, [["role", "EMPLOYER"]]),
          cnt("profiles", undefined, [["role", "EMPLOYER"], ["verified", true]]),
          cnt("profiles", undefined, [["role", "EMPLOYER"], ["verified", false]]),
          cnt("profiles", undefined, [["banned", true]]),
          cnt("vacancies"),
          cnt("vacancies", undefined, [["status", "ACTIVE"], ["moderation", "APPROVED"]]),
          cnt("vacancies", undefined, [["moderation", "PENDING"]]),
          cnt("applications"),
          cnt("applications", undefined, [["status", "NEW"]]),
          cnt("applications", undefined, [["status", "INTERVIEW"]]),
          cnt("applications", undefined, [["status", "HIRED"]]),
          cnt("applications", undefined, [["status", "REJECTED"]]),
        ]);
        const byDay: Record<string, number> = {};
        for (let i = range - 1; i >= 0; i--) byDay[iso(i).slice(0, 10)] = 0;
        (prof.data ?? []).forEach((p: { created_at: string }) => { const k = p.created_at.slice(0, 10); if (k in byDay) byDay[k]++; });
        const dm: Record<string, number> = {};
        (dirs.data ?? []).forEach((v: { direction: string }) => { dm[v.direction] = (dm[v.direction] ?? 0) + 1; });
        if (!active) return;
        setR({
          totals: {
            users: totalUsers,
            candidates,
            employers,
            verified,
            unverified,
            blocked,
            vacancies: totalVacancies,
            published,
            pendingVacancies,
            applications: totalApps,
            newApplications: newApps,
            interviews,
            hired,
            rejected,
          },
          week: { users: uW, vacancies: vW, apps: aW },
          month: { users: uM, vacancies: vM, apps: aM },
          dynamics: Object.entries(byDay).map(([day, n]) => ({ day, n })),
          directions: Object.entries(dm).map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n).slice(0, 7),
          topViewed: (top.data ?? []) as Rep["topViewed"],
        });
      } catch (e) { if (active) setErr((e as Error).message); }
      finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, [range]);

  const Box = ({ title, d }: { title: string; d: Rep["week"] }) => (
    <div className="rounded-2xl border border-line bg-sf p-5">
      <p className="font-semibold text-ink">{title}</p>
      <dl className="mt-3 grid grid-cols-3 gap-3 text-center">
        {([["users", "Қолданушы|Пользователи|Users"], ["vacancies", "Вакансия|Вакансии|Vacancies"], ["apps", "Өтінім|Заявки|Applications"]] as const).map(([k, l]) => (
          <div key={k}><dd className="text-2xl font-bold text-brand">{d[k]}</dd><dt className="text-xs text-mute">{t(l)}</dt></div>
        ))}
      </dl>
    </div>
  );
  if (!r) return err ? <p role="alert" className="text-red-500">{err}</p> : <AdminLoading />;
  const max = Math.max(1, ...r.dynamics.map((d) => d.n));
  const dmax = Math.max(1, ...r.directions.map((d) => d.n));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold text-ink">{t("Есептер|Отчёты|Reports")}</h1><label className="flex items-center gap-2 text-sm text-mute">{t("Тіркелім аралығы|Период регистрации|Registration period")}<select className="inp min-w-36" value={range} onChange={(e) => setRange(Number(e.target.value))}><option value={7}>{t("7 күн|7 дней|7 days")}</option><option value={14}>{t("14 күн|14 дней|14 days")}</option><option value={30}>{t("30 күн|30 дней|30 days")}</option><option value={90}>{t("90 күн|90 дней|90 days")}</option></select></label></header>
      {loading && <AdminLoading />}
      <div className="grid gap-4 md:grid-cols-2">
        <Box title={t("Апталық статистика|Статистика за неделю|Weekly statistics")} d={r.week} />
        <Box title={t("Айлық статистика|Статистика за месяц|Monthly statistics")} d={r.month} />
      </div>
      <section className="grid gap-3">
        <h2 className="text-lg font-bold text-ink">{t("Жалпы көрсеткіштер|Общие показатели|Overall metrics")}</h2>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {([
            ["users", "Тіркелген аккаунттар|Зарегистрированные аккаунты|Registered accounts", "Барлық рөлдер|Все роли|All roles"],
            ["candidates", "Кандидаттар|Кандидаты|Candidates", "Кандидат профилі|Профили кандидатов|Candidate profiles"],
            ["employers", "Жұмыс берушілер|Работодатели|Employers", "Расталған|Подтверждено|Verified", "verified"],
            ["unverified", "Расталмаған жұмыс берушілер|Неподтверждённые работодатели|Unverified employers", "Компания растауы|Проверка компании|Company verification"],
            ["blocked", "Бұғатталған аккаунттар|Заблокированные аккаунты|Blocked accounts", "Қауіпсіздік|Безопасность|Security"],
            ["vacancies", "Барлық вакансиялар|Все вакансии|All vacancies", "Жалпы|Всего|Total"],
            ["published", "Жарияланған вакансиялар|Опубликованные вакансии|Published vacancies", "Белсенді және мақұлданған|Активные и одобренные|Active and approved"],
            ["pendingVacancies", "Тексерудегі вакансиялар|Вакансии на проверке|Vacancies awaiting review", "Модерация|Модерация|Moderation"],
            ["applications", "Барлық өтінімдер|Все отклики|All applications", "Жалпы|Всего|Total"],
            ["newApplications", "Жаңа өтінімдер|Новые отклики|New applications", "Қарауды күтуде|Ожидают рассмотрения|Awaiting review"],
            ["interviews", "Сұхбатқа шақырылғандар|Приглашены на собеседование|Invited to interview", "Өтінім мәртебесі|Статус отклика|Application status"],
            ["hired", "Қабылданғандар|Приняты|Hired", "Өтінім мәртебесі|Статус отклика|Application status"],
            ["rejected", "Бас тартылған өтінімдер|Отклонённые отклики|Rejected applications", "Өтінім мәртебесі|Статус отклика|Application status"],
          ] as const).map(([key, title, hint, extra]) => (
            <article key={key} className="report-metric rounded-2xl border border-line bg-sf p-4 shadow-sm">
              <p className="text-xs text-mute">{t(title)}</p>
              <p className="mt-2 text-2xl font-bold text-brand">{r.totals[key]}</p>
              <p className="mt-1 text-xs text-mute">{extra === "verified" ? `${r.totals.verified} ${t(hint)}` : t(hint)}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="rounded-2xl border border-line bg-sf p-5">
        <p className="font-semibold text-ink">{t("Жаңа қолданушылар динамикасы|Динамика новых пользователей|New user trend")} · {range} {t("күн|дней|days")}</p>
        <div className="mt-4 flex h-32 items-end gap-1">
          {r.dynamics.map((d) => (
            <div key={d.day} title={`${d.day}: ${d.n}`} className="flex-1 rounded-t bg-brand" style={{ height: `${(d.n / max) * 100}%`, minHeight: 2 }} />
          ))}
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl border border-line bg-sf p-5">
          <p className="font-semibold text-ink">{t("Ең танымал IT бағыттары|Популярные IT-направления|Most popular IT directions")}</p>
          <div className="mt-3 space-y-2">
            {r.directions.map((d) => (
              <div key={d.name}>
                <div className="flex justify-between text-sm text-ink"><span>{d.name}</span><span>{d.n}</span></div>
                <div className="h-1.5 rounded bg-line"><div className="h-full rounded bg-brand" style={{ width: `${(d.n / dmax) * 100}%` }} /></div>
              </div>
            ))}
            {r.directions.length === 0 && <p className="text-sm text-mute">—</p>}
          </div>
        </section>
        <section className="rounded-2xl border border-line bg-sf p-5">
          <p className="font-semibold text-ink">{t("Ең көп қаралған вакансиялар|Самые просматриваемые вакансии|Most viewed vacancies")}</p>
          <ol className="mt-3 space-y-2 text-sm">
            {r.topViewed.map((v) => (
              <li key={v.id} className="flex justify-between gap-3 text-ink"><span className="truncate">{v.title} · <span className="text-mute">{v.company}</span></span><span className="text-brand">{v.views}</span></li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
