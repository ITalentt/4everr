import type { Lang } from "@/lib/i18n";

/**
 * Fields (categories) and specializations. A vacancy stores its specialization in
 * `direction` as the canonical "kk|ru|en" string. Older rows hold the English names
 * from `it_directions` ("Frontend", "UI/UX Design"); the aliases map them to the same
 * specialization. Names that exist only in `it_directions` are kept as raw text under
 * the key "raw:<name>" and count as IT.
 */
type Named = { key: string; kk: string; ru: string; en: string };
export type Spec = Named & { category: string; aliases: string[] };

export const CATEGORIES: Named[] = [
  { key: "it", kk: "АЙТИ", ru: "IT", en: "IT" },
  { key: "marketing", kk: "Маркетинг", ru: "Маркетинг", en: "Marketing" },
  { key: "finance", kk: "Қаржы", ru: "Финансы", en: "Finance" },
  { key: "sales", kk: "Сату", ru: "Продажи", en: "Sales" },
  { key: "hr", kk: "HR", ru: "HR", en: "HR" },
];

export const SPECS: Spec[] = [
  { key: "frontend", category: "it", kk: "Frontend әзірлеуші", ru: "Frontend разработчик", en: "Frontend Developer", aliases: ["Frontend"] },
  { key: "backend", category: "it", kk: "Backend әзірлеуші", ru: "Backend разработчик", en: "Backend Developer", aliases: ["Backend"] },
  { key: "mobile", category: "it", kk: "Мобильді әзірлеуші", ru: "Мобильный разработчик", en: "Mobile Developer", aliases: ["Mobile Development"] },
  { key: "uiux", category: "it", kk: "UI/UX дизайнер", ru: "UI/UX дизайнер", en: "UI/UX Designer", aliases: ["UI/UX Design", "UI/UX Designer"] },
  { key: "qa", category: "it", kk: "QA инженер", ru: "QA инженер", en: "QA Engineer", aliases: [] },
  { key: "devops", category: "it", kk: "DevOps инженер", ru: "DevOps инженер", en: "DevOps Engineer", aliases: ["DevOps"] },
  { key: "data_analyst", category: "it", kk: "Дата-аналитик", ru: "Дата-аналитик", en: "Data Analyst", aliases: [] },
  { key: "data_science", category: "it", kk: "Data Scientist", ru: "Data Scientist", en: "Data Scientist", aliases: ["Data Science"] },
  { key: "system_analyst", category: "it", kk: "Жүйелік талдаушы", ru: "Системный аналитик", en: "System Analyst", aliases: [] },
  { key: "product_manager", category: "it", kk: "Product manager", ru: "Product manager", en: "Product Manager", aliases: [] },
  { key: "cybersecurity", category: "it", kk: "Киберқауіпсіздік маманы", ru: "Специалист по кибербезопасности", en: "Cybersecurity Specialist", aliases: ["Cybersecurity"] },
  { key: "one_c", category: "it", kk: "1С әзірлеуші", ru: "1С разработчик", en: "1C Developer", aliases: [] },
  { key: "smm", category: "marketing", kk: "SMM маманы", ru: "SMM специалист", en: "SMM Specialist", aliases: [] },
  { key: "targetolog", category: "marketing", kk: "Таргетолог", ru: "Таргетолог", en: "Targeting Specialist", aliases: [] },
  { key: "accountant", category: "finance", kk: "Бухгалтер", ru: "Бухгалтер", en: "Accountant", aliases: [] },
  { key: "sales_manager", category: "sales", kk: "Менеджер по продажам", ru: "Менеджер по продажам", en: "Sales Manager", aliases: [] },
  { key: "recruiter", category: "hr", kk: "Рекрутер", ru: "Рекрутер", en: "Recruiter", aliases: [] },
];

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const RAW = "raw:";

const index = new Map<string, string>();
for (const s of SPECS) {
  for (const name of [s.kk, s.ru, s.en, ...s.aliases]) index.set(norm(name), s.key);
}
const specByKey = new Map(SPECS.map((s) => [s.key, s]));
const categoryByKey = new Map(CATEGORIES.map((c) => [c.key, c]));

/** Filter key for a stored direction: a catalog key, "raw:<text>" for unknown names, or null when empty. */
export function directionFilterKey(stored: string | null | undefined): string | null {
  const text = (stored ?? "").trim();
  if (!text) return null;
  for (const part of text.split("|")) {
    const hit = index.get(norm(part));
    if (hit) return hit;
  }
  return RAW + text;
}

/** The category of a filter key. Unknown (raw) directions come from it_directions, so they count as IT. */
export function categoryOfFilterKey(filterKey: string | null): string | null {
  if (!filterKey) return null;
  if (filterKey.startsWith(RAW)) return "it";
  return specByKey.get(filterKey)?.category ?? null;
}

/** The value stored in `vacancies.direction` for a filter key. */
export function directionStored(filterKey: string): string | null {
  if (filterKey.startsWith(RAW)) return filterKey.slice(RAW.length);
  const s = specByKey.get(filterKey);
  return s ? `${s.kk}|${s.ru}|${s.en}` : null;
}

/** The label for a filter key in the current language. */
export function directionLabel(filterKey: string, lang: Lang): string {
  if (filterKey.startsWith(RAW)) return filterKey.slice(RAW.length);
  const s = specByKey.get(filterKey);
  return s ? s[lang] : filterKey;
}

/** Display text for a stored direction value. */
export function directionDisplay(stored: string | null | undefined, lang: Lang): string {
  const key = directionFilterKey(stored);
  if (!key) return "";
  return directionLabel(key, lang);
}

export function specsOfCategory(categoryKey: string): Spec[] {
  return SPECS.filter((s) => s.category === categoryKey);
}

export function categoryLabel(key: string, lang: Lang): string {
  return categoryByKey.get(key)?.[lang] ?? key;
}

/** Options for the specialty dropdown: catalog entries for the field, plus IT names that exist only in it_directions. */
export function directionOptions(categoryKey: string, dbNames: string[], lang: Lang): { value: string; label: string }[] {
  if (!categoryKey) return [];
  const catalog = specsOfCategory(categoryKey).map((s) => ({ value: s.key, label: directionLabel(s.key, lang) }));
  if (categoryKey !== "it") return catalog;
  const known = new Set(catalog.map((x) => x.value));
  const extra: { value: string; label: string }[] = [];
  for (const name of dbNames) {
    const key = directionFilterKey(name);
    if (key && key.startsWith(RAW) && !known.has(key)) {
      known.add(key);
      extra.push({ value: key, label: directionLabel(key, lang) });
    }
  }
  return [...catalog, ...extra];
}
