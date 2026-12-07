"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import AdminListToolbar from "@/components/AdminListToolbar";
import AdminLoading from "@/components/AdminLoading";
import { supabase } from "@/lib/supabase/client";
import { setBanned } from "@/lib/admin";
import { useI18n } from "@/lib/i18n";

type Employer = {
  id: string; name: string; email: string; banned: boolean; verified: boolean;
  company_name: string | null; company_logo: string | null; company_about: string | null;
  contact_phone: string | null; bin: string | null; city: string | null;
  company_industry: string | null; company_website: string | null;
  verification_requested_at: string | null; verification_reference: string | null;
  verification_notes: string | null;
};
type EmployerFilter = "ALL" | "PENDING" | "VERIFIED" | "UNVERIFIED" | "BLOCKED";

export default function AdminEmployers() {
  const { t } = useI18n();
  const [rows, setRows] = useState<Employer[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<EmployerFilter>("ALL");
  const [sort, setSort] = useState("request");

  const load = useCallback(async () => {
    setLoading(true);
    setErr("");
    const client = supabase();
    const { data, error } = await client.from("profiles")
      .select("id, name, email, banned, verified, company_name, company_logo, company_about, contact_phone, bin, city, company_industry, company_website, verification_requested_at, verification_reference, verification_notes")
      .eq("role", "EMPLOYER").order("verification_requested_at", { ascending: false, nullsFirst: false });
    if (!error) {
      setRows((data ?? []) as Employer[]);
      setLoading(false);
      return;
    }

    // Older Supabase projects may have the employer records but not the review columns yet.
    if (error.code === "42703" || error.code === "PGRST204") {
      const companyFallback = await client.from("profiles")
        .select("id, name, email, banned, verified, company_name, company_logo, company_about, contact_phone, bin, city, company_industry, company_website, created_at")
        .eq("role", "EMPLOYER").order("created_at", { ascending: false });
      if (!companyFallback.error) {
        setRows((companyFallback.data ?? []).map((row) => ({
          ...row,
          verification_requested_at: null, verification_reference: null, verification_notes: null,
        })) as Employer[]);
        setLoading(false);
        return;
      }
      const coreCompanyFallback = await client.from("profiles")
        .select("id, name, email, banned, verified, company_name, company_logo, company_about, contact_phone, bin, city, created_at")
        .eq("role", "EMPLOYER").order("created_at", { ascending: false });
      if (!coreCompanyFallback.error) {
        setRows((coreCompanyFallback.data ?? []).map((row) => ({
          ...row, company_industry: null, company_website: null,
          verification_requested_at: null, verification_reference: null, verification_notes: null,
        })) as Employer[]);
        setLoading(false);
        return;
      }
      const fallback = await client.from("profiles")
        .select("id, name, email, banned, created_at")
        .eq("role", "EMPLOYER").order("created_at", { ascending: false });
      if (!fallback.error) {
        setRows((fallback.data ?? []).map((row) => ({
          ...row, verified: false, company_name: null, company_logo: null, company_about: null,
          contact_phone: null, bin: null, city: null, company_industry: null, company_website: null,
          verification_requested_at: null, verification_reference: null, verification_notes: null,
        })) as Employer[]);
        setLoading(false);
        return;
      }
      setErr(fallback.error.message);
      setLoading(false);
      return;
    }
    setErr(error.message);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function run(id: string, task: () => Promise<unknown>) {
    setBusy(id);
    setErr("");
    try { await task(); await load(); }
    catch (e) { setErr((e as Error).message); }
    finally { setBusy(null); }
  }



  const filteredRows = rows.filter((e) => {
    const search = query.trim().toLocaleLowerCase();
    const textMatches = `${e.company_name ?? ""} ${e.name} ${e.email} ${e.bin ?? ""} ${e.city ?? ""}`.toLocaleLowerCase().includes(search);
    const stateMatches = filter === "ALL" || (filter === "VERIFIED" && e.verified) || (filter === "BLOCKED" && e.banned)
      || (filter === "PENDING" && e.verification_requested_at && !e.verified)
      || (filter === "UNVERIFIED" && !e.verified && !e.verification_requested_at);
    return textMatches && stateMatches;
  }).sort((a, b) => sort === "name"
    ? (a.company_name || a.name).localeCompare(b.company_name || b.name)
    : sort === "email" ? a.email.localeCompare(b.email)
    : (b.verification_requested_at ?? "").localeCompare(a.verification_requested_at ?? ""));
  const requested = rows.filter((e) => e.verification_requested_at && !e.verified).length;

  return (
    <div className="grid gap-4">
      <header><h1 className="text-2xl font-bold text-ink">{t("Жұмыс берушілер|Работодатели|Employers")} ({rows.length})</h1><p className="mt-1 text-sm text-mute">{t("Тексеруді күтіп тұрғаны|Ожидают проверки|Awaiting review")}: {requested}</p></header>
      {err && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-500">{err}</p>}
      <AdminListToolbar search={query} onSearch={setQuery} placeholder="Компания, аты немесе email бойынша іздеу|Поиск по компании, имени или email|Search company, name or email" sort={sort} onSort={setSort} sortOptions={[{ value: "request", label: "Өтінім күні|Дата заявки|Request date" }, { value: "name", label: "Компания аты|Название компании|Company name" }, { value: "email", label: "Email" }]} filters={<select className="inp min-w-0" value={filter} onChange={(e) => setFilter(e.target.value as EmployerFilter)} aria-label={t("Күй бойынша сүзу|Фильтр по статусу|Filter by status")}><option value="ALL">{t("Барлығы|Все|All")}</option><option value="PENDING">{t("Тексеруде|На проверке|Pending")}</option><option value="VERIFIED">{t("Расталған|Подтверждённые|Verified")}</option><option value="UNVERIFIED">{t("Расталмаған|Не подтверждены|Unverified")}</option><option value="BLOCKED">{t("Бұғатталған|Заблокированные|Blocked")}</option></select>} />
      {loading && <AdminLoading />}
      <div className="grid gap-4">
        {filteredRows.map((e) => {
          const reviewPending = Boolean(e.verification_requested_at && !e.verified);
          return <article key={e.id} className="card grid gap-3 p-5">
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                {e.company_logo ? <img src={e.company_logo} alt="" className="h-12 w-12 rounded-xl border border-line object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-xl bg-soft font-bold text-brand">{(e.company_name || e.name || "?").slice(0, 1)}</div>}
                <div className="min-w-0"><Link href={`/admin/users/${e.id}`} className="font-semibold text-ink underline decoration-line underline-offset-4">{e.company_name || e.name}</Link><p className="truncate text-xs text-mute">{e.email}</p></div>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className={`chip ${e.verified ? "c-ok" : reviewPending ? "c-w" : "c-b"}`}>{e.verified ? t("Расталған|Подтверждена|Verified") : reviewPending ? t("Тексерілуде|На проверке|Under review") : t("Расталмаған|Не подтверждена|Unverified")}</span>
                {e.banned && <span className="chip c-b">{t("Бұғатталған|Заблокирована|Blocked")}</span>}
              </div>
            </header>
            <div className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
              <p><span className="text-mute">{t("БИН|БИН|BIN")}:</span> {e.bin || "—"}</p>
              <p><span className="text-mute">{t("Сала|Сфера|Industry")}:</span> {e.company_industry || "—"}</p>
              <p><span className="text-mute">{t("Қала|Город|City")}:</span> {e.city || "—"}</p>
              <p><span className="text-mute">{t("Сайт|Сайт|Website")}:</span> {e.company_website || "—"}</p>
              <p><span className="text-mute">{t("Телефон|Телефон|Phone")}:</span> {e.contact_phone || "—"}</p>
              <p><span className="text-mute">{t("Өтінім күні|Дата заявки|Request date")}:</span> {e.verification_requested_at ? new Date(e.verification_requested_at).toLocaleString() : "—"}</p>
            </div>
            {e.company_about && <p className="whitespace-pre-line text-sm text-mute">{e.company_about}</p>}
            <footer className="flex flex-wrap gap-2 border-t border-line pt-3">
              <Link href={`/admin/users/${e.id}`} className="btn btn-s">{t("Профильді ашу|Открыть профиль|Open profile")}</Link>
              <button type="button" className="btn btn-s" disabled={busy === e.id} onClick={() => void run(e.id, () => setBanned(e.id, !e.banned))}>{e.banned ? t("Бұғаттан шығару|Разблокировать|Unblock") : t("Бұғаттау|Заблокировать|Block")}</button>
            </footer>
          </article>;
        })}
        {filteredRows.length === 0 && !loading && !err && <p className="text-mute">{t("Жұмыс берушілер табылмады.|Работодатели не найдены.|No employers found.")}</p>}
      </div>
    </div>
  );
}
