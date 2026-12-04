"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useLocal } from "@/lib/store";
import { DATA_KEYS, fmtDate } from "@/lib/sections";
import { tests } from "@/lib/quizdata";
import type { TestResult } from "@/lib/study-plan";

const cls = (n: number) => (n >= 75 ? "c-ok" : n >= 50 ? "c-w" : "c-b");

export default function TestsSection() {
  const { user } = useAuth();
  const { t, lang } = useI18n();
  const [all] = useLocal<TestResult[]>(DATA_KEYS.results(user?.email ?? "guest"), []);
  const [filter, setFilter] = useState("ALL");
  const names = useMemo(() => Array.from(new Set(all.map((r) => r.topic))), [all]);
  const list = all.filter((r) => filter === "ALL" || r.topic === filter);
  const avg = all.length ? Math.round(all.reduce((sum, r) => sum + (r.score / r.total) * 100, 0) / all.length) : 0;
  const best = all.reduce((current, r) => (r.score / r.total > current.score / current.total ? r : current), all[0] ?? { topic: "—", score: 0, total: 1, date: "" });

  if (all.length === 0) {
    return (
      <div className="card p-6 grid gap-3 justify-items-start">
        <p className="text-mute">{t("Тест тапсырылмаған.|Тесты ещё не пройдены.|No tests taken yet.")}</p>
        <div className="flex flex-wrap gap-2">
          <Link href="/test" className="btn btn-p">{t("Тест тапсыру|Пройти тест|Take a test")}</Link>
          <Link href="/profile/study-plan" className="btn btn-s">{t("Жеке оқу жоспары|Личный план обучения|Study plan")}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card p-4"><p className="text-sm text-mute">{t("Тест саны|Всего тестов|Tests taken")}</p><p className="text-2xl font-bold">{all.length}</p></div>
        <div className="card p-4"><p className="text-sm text-mute">{t("Орташа балл|Средний балл|Average")}</p><p className="text-2xl font-bold text-brand">{avg}%</p></div>
        <div className="card p-4"><p className="text-sm text-mute">{t("Үздік нәтиже|Лучший результат|Best result")}</p><p className="text-2xl font-bold">{t(tests[best.topic]?.name ?? best.topic)} · {Math.round((best.score / best.total) * 100)}%</p></div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button className={"btn " + (filter === "ALL" ? "btn-p" : "btn-s")} onClick={() => setFilter("ALL")}>{t("Барлығы|Все|All")}</button>
        {names.map((name) => <button key={name} className={"btn " + (filter === name ? "btn-p" : "btn-s")} onClick={() => setFilter(name)}>{t(tests[name]?.name ?? name)}</button>)}
        <Link href="/profile/study-plan" className="btn btn-s">{t("Оқу жоспары|План обучения|Study plan")}</Link>
      </div>
      <div className="grid gap-3">
        {list.map((result, index) => {
          const percent = Math.round((result.score / result.total) * 100);
          return (
            <article key={result.topic + "-" + result.date + "-" + index} className="card grid gap-2 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="font-semibold">{t(tests[result.topic]?.name ?? result.topic)}</p>
                <span className={"chip " + cls(percent)}>{percent}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-line"><div className="h-full bg-brand" style={{ width: percent + "%" }} /></div>
              <p className="text-xs text-mute">{result.score}/{result.total} · {fmtDate(result.date, lang)}</p>
            </article>
          );
        })}
      </div>
    </div>
  );
}