"use client";
import Link from "next/link";
import { FiArrowUpRight, FiCheckCircle, FiClipboard, FiCode, FiCompass, FiStar } from "react-icons/fi";
import BugHunt, { type Daily } from "@/components/BugHunt";
import SkillPlanets, { type Skill } from "@/components/SkillPlanets";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useLocal } from "@/lib/store";
import { DATA_KEYS } from "@/lib/sections";

const day = (ms = 0) => new Date(Date.now() - ms).toISOString().slice(0, 10);
type TestResult = { topic: string; score: number; total: number; date: string };
const topicNames: Record<string, string> = { html: "HTML", css: "CSS", javascript: "JavaScript", java: "Java", python: "Python", sql: "SQL", git: "Git" };

export default function ProfilePage() {
  const { t } = useI18n();
  const { user } = useAuth();
  const account = user?.email ?? "guest";
  const [daily, saveDaily] = useLocal<Daily>(DATA_KEYS.daily(account), { last: "", streak: 0, picked: null, xp: 0 });
  const [results] = useLocal<TestResult[]>(DATA_KEYS.results(account), []);
  const [surveys] = useLocal<Record<string, number[]>>(DATA_KEYS.surveys(account), {});
  const name = user?.name || "Әсел Жақсылық";
  const streak = daily.last === day() || daily.last === day(86400000) ? daily.streak : 0;

  const grouped = new Map<string, { score: number; total: number }>();
  results.forEach((result) => {
    if (!result || typeof result.topic !== "string" || !Number.isFinite(result.score) || !Number.isFinite(result.total) || result.total <= 0) return;
    const current = grouped.get(result.topic) ?? { score: 0, total: 0 };
    current.score += Math.max(0, Math.min(result.score, result.total));
    current.total += result.total;
    grouped.set(result.topic, current);
  });
  const skills: Skill[] = [...grouped.entries()].map(([topic, result]) => ({
    name: topicNames[topic.toLowerCase()] ?? topic,
    value: Math.round((result.score / result.total) * 100),
  })).sort((a, b) => b.value - a.value).slice(0, 4);
  const totalScore = [...grouped.values()].reduce((sum, result) => sum + result.score, 0);
  const totalQuestions = [...grouped.values()].reduce((sum, result) => sum + result.total, 0);
  const average = totalQuestions ? Math.round((totalScore / totalQuestions) * 100) : 0;
  const completedSurveys = Object.values(surveys).filter((answers) => Array.isArray(answers) && answers.length > 0).length;
  const completedTests = results.filter((result) => result && typeof result.topic === "string" && result.total > 0).length;

  return (
    <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
      <div className="min-w-0 space-y-5 lg:sticky lg:top-24">
        <div className="flex items-center gap-4 rounded-3xl border border-line bg-sf p-5 shadow-sm">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-emerald-400 text-xl font-bold text-white shadow-lg shadow-brand/20">
            {name.slice(0, 1)}
          </div>
          <div className="min-w-0">
            <p className="text-sm text-mute">{t("Қош келдіңіз|Добро пожаловать|Welcome")}</p>
            <h1 className="truncate text-2xl font-bold text-ink">{name}</h1>
            <p className="text-sm text-mute">
              {streak > 0
                ? t("{n} күн қатарынан белсенді|{n} дн. подряд|{n}-day streak").replace("{n}", String(streak))
                : t("Бүгінгі сұраққа жауап беріп, серияны бастаңыз|Ответьте на вопрос дня|Answer today's question")}
            </p>
          </div>
        </div>

        {skills.length > 0 ? (
          <SkillPlanets percent={average} skills={skills} />
        ) : (
          <section className="relative isolate overflow-hidden rounded-[28px] border border-line bg-gradient-to-br from-sf via-soft to-sf p-6 sm:p-7">
            <div className="pointer-events-none absolute -right-8 -top-10 -z-10 h-44 w-44 rounded-full bg-emerald-300/30 blur-3xl" />
            <div className="flex items-center gap-2 text-sm font-semibold text-brand"><FiStar aria-hidden="true" />{t("Жеке даму кеңістігі|Пространство развития|Your growth space")}</div>
            <h2 className="mt-4 max-w-sm text-2xl font-bold leading-tight text-ink">{t("Нәтижелеріңіз осында жиналады|Здесь будут ваши результаты|Your results will appear here")}</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-mute">{t("Тестті аяқтаған соң дағдылар деңгейі нақты жауаптарыңыз бойынша көрсетіледі. Әзірге нәтиже жоқ.|После теста здесь появятся уровни навыков, рассчитанные по вашим ответам. Пока результатов нет.|Skill levels are calculated from your test answers. There are no results yet.")}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/test" className="btn btn-p"><FiCode aria-hidden="true" />{t("Тест тапсыру|Пройти тест|Take a test")}</Link>
              <Link href="/survey" className="btn btn-s"><FiCompass aria-hidden="true" />{t("Бағытты анықтау|Выбрать направление|Explore your direction")}</Link>
            </div>
            <div className="pointer-events-none absolute bottom-5 right-5 hidden h-16 w-16 rotate-12 place-items-center rounded-3xl border border-brand/15 bg-sf/70 text-3xl font-black text-brand/30 shadow-sm sm:grid">IT</div>
          </section>
        )}

        <Link href="/jobs" className="group relative block overflow-hidden rounded-3xl bg-gradient-to-r from-brand to-emerald-600 p-5 text-white shadow-lg shadow-brand/15 transition hover:-translate-y-0.5">
          <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full border-[18px] border-white/10 transition-transform group-hover:scale-110" />
          <p className="text-xs font-semibold uppercase tracking-[.16em] text-white/75">{t("Келесі қадам|Следующий шаг|Next step")}</p>
          <div className="mt-2 flex items-center justify-between gap-3">
            <div><p className="text-lg font-bold">{t("Вакансияларды зерттеңіз|Изучите вакансии|Explore open jobs")}</p><p className="mt-1 text-sm text-white/80">{t("Өзіңізге қызық бағыттағы жаңа мүмкіндіктерді қараңыз.|Посмотрите новые возможности в интересном вам направлении.|Browse new opportunities in fields you care about.")}</p></div>
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/15"><FiArrowUpRight className="h-5 w-5" /></span>
          </div>
        </Link>
      </div>

      <div className="min-w-0 space-y-5">
        <BugHunt daily={daily} onChange={saveDaily} />
        <section className="overflow-hidden rounded-3xl border border-line bg-sf shadow-sm">
          <div className="flex items-start justify-between gap-3 border-b border-line bg-gradient-to-r from-soft/80 to-sf px-5 py-4">
            <div><p className="text-xs font-semibold uppercase tracking-[.14em] text-brand">{t("Жеке статистика|Личная статистика|Your activity")}</p><h2 className="mt-1 text-lg font-bold text-ink">{t("Оқу барысы|Учебный прогресс|Learning progress")}</h2></div>
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-sf text-brand shadow-sm"><FiCheckCircle className="h-5 w-5" /></span>
          </div>
          <div className="grid grid-cols-3 divide-x divide-line">
            <div className="p-4 sm:p-5"><p className="text-2xl font-bold text-ink">{completedTests}</p><p className="mt-1 text-xs leading-snug text-mute">{t("Тапсырылған тест|Пройдено тестов|Tests completed")}</p></div>
            <div className="p-4 sm:p-5"><p className="text-2xl font-bold text-ink">{completedSurveys}</p><p className="mt-1 text-xs leading-snug text-mute">{t("Өткен сауалнама|Пройдено опросов|Surveys completed")}</p></div>
            <div className="p-4 sm:p-5"><p className="text-2xl font-bold text-ink">{daily.xp ?? 0}</p><p className="mt-1 text-xs leading-snug text-mute">XP</p></div>
          </div>
          <div className="flex flex-wrap gap-2 px-5 pb-5">
            <Link href="/test" className="btn btn-s"><FiCode aria-hidden="true" />{t("Тесттер|Тесты|Tests")}</Link>
            <Link href="/survey" className="btn btn-s"><FiClipboard aria-hidden="true" />{t("Сауалнама|Опросы|Surveys")}</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
