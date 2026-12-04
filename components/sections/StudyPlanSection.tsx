"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useLocal } from "@/lib/store";
import { DATA_KEYS } from "@/lib/sections";
import { buildStudyPlan, suggestCareerDirection, type TestResult } from "@/lib/study-plan";

export default function StudyPlanSection() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [results] = useLocal<TestResult[]>(DATA_KEYS.results(user?.email ?? "guest"), []);
  const plan = buildStudyPlan(results);
  const direction = suggestCareerDirection(results);

  if (plan.length === 0) {
    return (
      <div className="card grid justify-items-start gap-3 p-6">
        <p className="text-mute">{t("Әзірге тест нәтижесі жоқ. Оқу жоспарын жасау үшін алдымен тест тапсырыңыз.|Пока нет результатов тестов. Пройдите тест, чтобы составить план обучения.|No test results yet. Take a test to build your study plan.")}</p>
        <Link href="/test" className="btn btn-p">{t("Тест тапсыру|Пройти тест|Take a test")}</Link>
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <section className="card grid gap-3 border-brand/30 p-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-brand">{t("Сіздің бастапқы бағытыңыз|Ваш предварительный ориентир|Your starting direction")}</p>
          <h2 className="mt-1 text-xl font-bold">{t(direction.title)}</h2>
          <p className="mt-2 text-sm text-mute">{t(direction.reason)}</p>
        </div>
        <div className="rounded-xl bg-soft/60 p-4">
          <p className="font-semibold">{t("Бағытты практикамен тексеріңіз|Проверьте направление на практике|Try the direction in practice")}</p>
          <p className="mt-1 text-sm text-mute">{t(direction.project)}</p>
        </div>
        <p className="text-xs text-mute">{t("Бағыт тест нәтижелері бойынша ұсынылады. Соңғы таңдауды шағын жобаларды орындап, өз қызығушылығыңызды бағалағаннан кейін жасаңыз.|Направление предложено по результатам тестов. Окончательный выбор сделайте после небольших проектов и оценки собственного интереса.|This suggestion is based on quiz results. Make your decision after trying small projects and reflecting on your interests.")}</p>
      </section>
      <div className="card flex flex-wrap items-center justify-between gap-3 p-4">
        <p className="text-sm text-mute">{t("Апталық жоспар: ең төмен нәтиже шыққан тақырыптан бастаңыз. Әр тақырыпта 3 тапсырма бар; сипаттамада уақыт пен дайын нәтиже көрсетілген.|План на неделю: начните с темы с самым низким баллом. В каждой теме 3 задания; в описании указаны время и результат.|Weekly plan: start with the lowest-scoring topic. Each topic has 3 tasks with time estimates and a concrete outcome.")}</p>
        <span className="chip c-i">{plan.filter((item) => item.state !== "strong").length} {t("дамыту керек|нужно улучшить|to improve")}</span>
      </div>

      {plan.map((item) => {
        const badge = item.state === "focus"
          ? "chip c-b"
          : item.state === "practice"
            ? "chip c-w"
            : "chip c-ok";
        const status = item.state === "focus"
          ? t("Негізгі назар|Нужен фокус|Focus")
          : item.state === "practice"
            ? t("Қайталау керек|Стоит повторить|Practice")
            : t("Жақсы меңгерілген|Хороший результат|Strong");
        return (
          <article key={item.topic} className="card grid gap-4 p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">{t(item.label)}</h2>
                <p className="text-sm text-mute">{item.attempts} {t("тапсыру|попыток|attempts")}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={badge}>{status}</span>
                <span className="font-bold text-brand">{item.percent}%</span>
              </div>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-brand" style={{ width: item.percent + "%" }} />
            </div>
            <ol className="grid gap-3 sm:grid-cols-3">
              {item.steps.map((step, index) => (
                <li key={step.title} className="rounded-xl bg-soft/60 p-4">
                  <p className="text-xs font-bold text-brand">{t("ТАПСЫРМА|ЗАДАНИЕ|TASK")} {index + 1}</p>
                  <h3 className="mt-1 font-semibold">{t(step.title)}</h3>
                  <p className="mt-1 text-sm text-mute">{t(step.description)}</p>
                </li>
              ))}
            </ol>
          </article>
        );
      })}

      <Link href="/test" className="btn btn-p w-fit">{t("Қайта тест тапсыру|Пройти тест ещё раз|Retake a test")}</Link>
    </div>
  );
}
