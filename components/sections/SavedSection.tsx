"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { useLocal } from "@/lib/store";
import { DATA_KEYS } from "@/lib/sections";
import { JOBS_KEY, fmtLabel, seedJobs, type Job } from "@/lib/jobs";
import { fetchActiveVacancies, fetchFavorites, setFavorite, type PublicVacancy } from "@/lib/userdata";

export default function SavedSection() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [ids, saveIds] = useLocal<string[]>(DATA_KEYS.saved(user?.email ?? ""), []);
  const [mine] = useLocal<Job[]>(JOBS_KEY, []);
  const [remoteIds, setRemoteIds] = useState<string[]>([]);
  const [remoteJobs, setRemoteJobs] = useState<PublicVacancy[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    let alive = true;
    Promise.allSettled([fetchFavorites(), fetchActiveVacancies()]).then(([favorites, vacancies]) => {
      if (!alive) return;
      if (favorites.status === "fulfilled") setRemoteIds(favorites.value.map((favorite) => favorite.job_id));
      if (vacancies.status === "fulfilled") setRemoteJobs(vacancies.value);
      const failure = favorites.status === "rejected" ? favorites.reason : vacancies.status === "rejected" ? vacancies.reason : null;
      setError(failure ? (failure as Error).message : "");
    });
    return () => { alive = false; };
  }, [user]);
  const localJobs = [...mine, ...seedJobs].filter((j) => ids.includes(j.id));
  const savedRemoteJobs = remoteJobs.filter((job) => remoteIds.includes(job.id));

  async function removeRemote(jobId: string) {
    try {
      await setFavorite(jobId, false);
      setRemoteIds((current) => current.filter((id) => id !== jobId));
      setError("");
    } catch (reason) {
      setError((reason as Error).message);
    }
  }

  if (localJobs.length === 0 && savedRemoteJobs.length === 0)
    return (
      <div className="card p-6 grid gap-3 justify-items-start">
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <p className="text-mute">{t("Сақталған вакансия жоқ.|Сохранённых вакансий нет.|No saved jobs yet.")}</p>
        <Link href="/jobs" className="btn btn-p">{t("Вакансияларды қарау|Смотреть вакансии|Browse jobs")}</Link>
      </div>
    );
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {error && <p role="alert" className="md:col-span-2 text-sm text-red-600">{error}</p>}
      {savedRemoteJobs.map((job) => (
        <div key={`remote-${job.id}`} className="card grid gap-2 p-5">
          <p className="font-bold leading-snug">{t(job.title)}</p>
          <p className="text-sm text-mute">{t(job.company)} · {t(job.city)}</p>
          <p className="text-sm font-semibold text-brand">{job.salary || "—"}</p>
          <div className="flex flex-wrap gap-2">{job.tags.map((tag) => <span key={tag} className="chip c-i">{tag}</span>)}</div>
          <div className="mt-1 flex gap-2">
            <Link href={`/jobs?job=${encodeURIComponent(job.id)}`} className="btn btn-p">{t("Ашу|Открыть|Open")}</Link>
            <button className="btn btn-s" onClick={() => void removeRemote(job.id)}>{t("Таңдаулыдан алып тастау|Убрать из избранного|Remove")}</button>
          </div>
        </div>
      ))}
      {localJobs.map((j) => (
        <div key={`local-${j.id}`} className="card grid gap-2 p-5">
          <p className="font-bold leading-snug">{t(j.title)}</p>
          <p className="text-sm text-mute">{t(j.company)} · {t(j.city)} · {t(fmtLabel[j.format])}</p>
          <p className="font-semibold text-brand text-sm">{j.salary}</p>
          <div className="flex flex-wrap gap-2">{j.tags.map((g) => <span key={g} className="chip c-i">{g}</span>)}</div>
          <div className="flex gap-2 mt-1">
            <Link href={`/jobs?job=${encodeURIComponent(j.id)}`} className="btn btn-p">{t("Ашу|Открыть|Open")}</Link>
            <button className="btn btn-s" onClick={() => saveIds(ids.filter((x) => x !== j.id))}>{t("Өшіру|Убрать|Remove")}</button>
          </div>
        </div>
      ))}
    </div>
  );
}
