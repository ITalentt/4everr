import { supabase } from "@/lib/supabase/client";
import type { Resume } from "@/lib/resume";

export type AppStatus = "NEW" | "VIEWED" | "INTERVIEW" | "HIRED" | "REJECTED";

export type AppRow = {
  id: string;
  job_id: string;
  resume_id: string | null;
  job_title: string;
  company: string;
  status: AppStatus;
  letter: string;
  created_at: string;
};

export type FavRow = { job_id: string; created_at: string };

export type ResumeRow = {
  id: string;
  candidate_id: string;
  title: string;
  content: Resume;
  is_primary: boolean;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};

export type PublicVacancy = {
  id: string;
  title: string;
  company: string;
  city: string;
  format: "office" | "remote" | "hybrid";
  salary: string;
  level: string;
  tags: string[];
  description: string;
  reqs: string[];
  status: string;
  created_at: string;
  salary_from: number | null;
  salary_to: number | null;
  salary_tax: string;
  experience: string;
  employment: string;
  address: string;
  direction: string | null;
  questions: string[];
  expires_at: string | null;
};

const VACANCY_FIELDS = "id, employer_id, title, company, city, format, salary, salary_from, salary_to, salary_tax, level, direction, tags, description, reqs, experience, employment, address, questions, status, moderation, created_at, expires_at";
const LEGACY_VACANCY_FIELDS = "id, employer_id, title, company, city, format, salary, level, tags, description, reqs, status, created_at";

function toPublicVacancy(row: Record<string, unknown>): PublicVacancy {
  return {
    id: String(row.id), title: String(row.title ?? ""), company: String(row.company ?? ""),
    city: String(row.city ?? ""), format: (row.format as PublicVacancy["format"]) || "office",
    salary: String(row.salary ?? ""), level: String(row.level ?? ""),
    tags: Array.isArray(row.tags) ? row.tags.map(String) : [],
    description: String(row.description ?? ""), reqs: Array.isArray(row.reqs) ? row.reqs.map(String) : [],
    status: String(row.status ?? "ACTIVE"), created_at: String(row.created_at ?? ""),
    salary_from: row.salary_from == null ? null : Number(row.salary_from),
    salary_to: row.salary_to == null ? null : Number(row.salary_to), salary_tax: String(row.salary_tax ?? "GROSS"),
    experience: String(row.experience ?? "NONE"), employment: String(row.employment ?? "FULL"),
    address: String(row.address ?? ""), direction: row.direction == null ? null : String(row.direction),
    questions: Array.isArray(row.questions) ? row.questions.map(String) : [],
    expires_at: row.expires_at == null ? null : String(row.expires_at),
  };
}

async function currentUserId(): Promise<string> {
  const { data, error } = await supabase().auth.getUser();
  if (error || !data.user) throw new Error("Алдымен жүйеге кіріңіз");
  return data.user.id;
}

export async function fetchApplications(): Promise<AppRow[]> {
  const client = supabase();
  const full = await client.from("applications")
    .select("id, job_id, resume_id, job_title, company, status, letter, created_at")
    .order("created_at", { ascending: false });
  if (!full.error) return (full.data ?? []) as AppRow[];
  if (full.error.code !== "42703" && full.error.code !== "PGRST204") throw full.error;
  const fallback = await client.from("applications")
    .select("id, job_id, job_title, company, status, cover, created_at")
    .order("created_at", { ascending: false });
  if (fallback.error) throw fallback.error;
  return (fallback.data ?? []).map((row) => ({ ...row, resume_id: null, letter: row.cover ?? "" })) as AppRow[];
}

export async function fetchFavorites(): Promise<FavRow[]> {
  const { data, error } = await supabase().from("favorites")
    .select("job_id, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as FavRow[];
}

export async function fetchResumes(): Promise<ResumeRow[]> {
  const { data, error } = await supabase().from("resumes")
    .select("id, candidate_id, title, content, is_primary, archived_at, created_at, updated_at")
    .is("archived_at", null)
    .order("is_primary", { ascending: false })
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as ResumeRow[];
}

export async function createResume(title: string, content: Resume): Promise<ResumeRow> {
  const candidateId = await currentUserId();
  const existing = await fetchResumes();
  if (existing.length >= 5) throw new Error("Резюме саны 5-тен аспауы керек");
  const { data, error } = await supabase().from("resumes").insert({
    candidate_id: candidateId,
    title: title.trim(),
    content,
    is_primary: existing.length === 0,
  }).select("id, candidate_id, title, content, is_primary, archived_at, created_at, updated_at").single();
  if (error) throw error;
  return data as ResumeRow;
}

export async function updateResume(id: string, title: string, content: Resume): Promise<void> {
  await currentUserId();
  const { error } = await supabase().from("resumes").update({ title: title.trim(), content }).eq("id", id);
  if (error) throw error;
}

export async function archiveResume(id: string): Promise<void> {
  await currentUserId();
  const { error } = await supabase().from("resumes").update({ archived_at: new Date().toISOString(), is_primary: false }).eq("id", id);
  if (error) throw error;
}

export async function setPrimaryResume(id: string): Promise<void> {
  const { error } = await supabase().rpc("set_primary_resume", { target: id });
  if (error) throw error;
}

export async function fetchActiveVacancies(): Promise<PublicVacancy[]> {
  const client = supabase();
  const full = await client.from("vacancies").select(VACANCY_FIELDS)
    .eq("status", "ACTIVE").eq("moderation", "APPROVED")
    .order("created_at", { ascending: false });
  let data: Record<string, unknown>[] = (full.data ?? []) as Record<string, unknown>[];
  if (full.error) {
    if (full.error.code !== "42703" && full.error.code !== "PGRST204") throw full.error;
    const fallback = await client.from("vacancies").select(LEGACY_VACANCY_FIELDS)
      .eq("status", "ACTIVE").order("created_at", { ascending: false });
    if (fallback.error) throw fallback.error;
    const employerIds = [...new Set((fallback.data ?? []).map((row) => row.employer_id).filter(Boolean))] as string[];
    if (!employerIds.length) return [];
    const employers = await client.from("profiles").select("id, role, verified, banned").in("id", employerIds);
    if (employers.error) throw new Error("Жұмыс беруші растауын тексеру мүмкін болмады. Дерекқор жаңартуын қолданыңыз.");
    const approved = new Set((employers.data ?? []).filter((row) => row.role === "EMPLOYER" && row.verified && !row.banned).map((row) => row.id));
    data = (fallback.data ?? []).filter((row) => approved.has(row.employer_id)) as Record<string, unknown>[];
  }
  const today = Date.now();
  return (data ?? []).map((row) => toPublicVacancy(row as Record<string, unknown>))
    .filter((row) => !row.expires_at || new Date(row.expires_at).getTime() >= today);
}

export async function fetchVacancy(id: string): Promise<PublicVacancy | null> {
  const client = supabase();
  const full = await client.from("vacancies").select(VACANCY_FIELDS)
    .eq("id", id).eq("status", "ACTIVE").eq("moderation", "APPROVED").maybeSingle();
  let row: Record<string, unknown> | null = full.data as Record<string, unknown> | null;
  if (full.error) {
    if (full.error.code !== "42703" && full.error.code !== "PGRST204") throw full.error;
    const fallback = await client.from("vacancies").select(LEGACY_VACANCY_FIELDS)
      .eq("id", id).eq("status", "ACTIVE").maybeSingle();
    if (fallback.error) throw fallback.error;
    if (!fallback.data?.employer_id) return null;
    const employer = await client.from("profiles").select("role, verified, banned").eq("id", fallback.data.employer_id).maybeSingle();
    if (employer.error) throw new Error("Жұмыс беруші растауын тексеру мүмкін болмады. Дерекқор жаңартуын қолданыңыз.");
    if (!employer.data || employer.data.role !== "EMPLOYER" || !employer.data.verified || employer.data.banned) return null;
    row = fallback.data as Record<string, unknown> | null;
  }
  if (!row) return null;
  const vacancy = toPublicVacancy(row);
  if (vacancy.expires_at && new Date(vacancy.expires_at).getTime() < Date.now()) return null;
  return vacancy;
}

export async function applyToJob(job: { id: string }, resumeId: string, letter: string): Promise<void> {
  if (!resumeId) throw new Error("Өтінімге резюме таңдаңыз");
  await currentUserId();
  const { error } = await supabase().from("applications").insert({
    job_id: job.id,
    resume_id: resumeId,
    letter: letter.trim(),
  });
  if (error) {
    if (error.code === "23505") throw new Error("Бұл вакансияға өтінім бұрын жіберілген");
    throw error;
  }
}

export async function setFavorite(jobId: string, on: boolean): Promise<void> {
  const candidateId = await currentUserId();
  const client = supabase();
  const result = on
    ? await client.from("favorites").upsert({ candidate_id: candidateId, job_id: jobId })
    : await client.from("favorites").delete().eq("candidate_id", candidateId).eq("job_id", jobId);
  if (result.error) throw result.error;
}
