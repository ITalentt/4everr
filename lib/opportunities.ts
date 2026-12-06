import { supabase } from "@/lib/supabase/client";

export type OpportunityKind = "NEWS" | "COURSE" | "HACKATHON" | "INTERNSHIP";
export type OpportunityStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type OpportunityFormat = "ONLINE" | "OFFLINE" | "HYBRID";
export type SiteLanguage = "kk" | "ru" | "en";

export type Opportunity = {
  id: string;
  kind: OpportunityKind;
  status: OpportunityStatus;
  title_kk: string;
  title_ru: string | null;
  title_en: string | null;
  summary_kk: string;
  summary_ru: string | null;
  summary_en: string | null;
  organizer: string;
  city: string | null;
  format: OpportunityFormat | null;
  starts_at: string | null;
  ends_at: string | null;
  registration_deadline: string | null;
  registration_url: string;
  source_url: string | null;
  tags: string[];
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type OpportunityDraft = Omit<Opportunity, "id" | "published_at" | "created_at" | "updated_at"> & {
  created_by: string | null;
};

export const OPPORTUNITY_KINDS: { value: OpportunityKind; label: string }[] = [
  { value: "NEWS", label: "Жаңалық|Новости|News" },
  { value: "COURSE", label: "Тегін курс|Бесплатный курс|Free course" },
  { value: "HACKATHON", label: "Хакатон|Хакатон|Hackathon" },
  { value: "INTERNSHIP", label: "Тағылымдама|Стажировка|Internship" },
];

export const OPPORTUNITY_FORMATS: { value: OpportunityFormat; label: string }[] = [
  { value: "ONLINE", label: "Онлайн|Онлайн|Online" },
  { value: "OFFLINE", label: "Офлайн|Офлайн|In person" },
  { value: "HYBRID", label: "Аралас|Гибрид|Hybrid" },
];

export function opportunityTitle(item: Opportunity, language: SiteLanguage) {
  return item[`title_${language}`] || item.title_kk || item.title_ru || item.title_en;
}

export function opportunitySummary(item: Opportunity, language: SiteLanguage) {
  return item[`summary_${language}`] || item.summary_kk || item.summary_ru || item.summary_en;
}

export async function fetchPublicOpportunities(): Promise<Opportunity[]> {
  const { data, error } = await supabase()
    .from("it_opportunities")
    .select("*")
    .eq("status", "PUBLISHED")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Opportunity[];
}

export async function fetchAdminOpportunities(): Promise<Opportunity[]> {
  const { data, error } = await supabase()
    .from("it_opportunities")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as Opportunity[];
}

export async function saveOpportunity(draft: OpportunityDraft, id?: string) {
  const query = id
    ? supabase().from("it_opportunities").update(draft).eq("id", id)
    : supabase().from("it_opportunities").insert(draft);
  const { error } = await query;
  if (error) throw error;
}

export async function setOpportunityStatus(id: string, status: OpportunityStatus) {
  const { error } = await supabase().from("it_opportunities").update({ status }).eq("id", id);
  if (error) throw error;
}
