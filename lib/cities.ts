import type { Lang } from "@/lib/i18n";

/**
 * Kazakhstan cities. A vacancy stores its city as the canonical "kk|ru|en" string
 * (for example "Алматы|Алматы|Almaty"), so the same vacancy is shown in the
 * current interface language. Typing any known spelling ("Alma-ata", "Алма Ата",
 * "Almaty") resolves to the same city.
 */
export type City = { key: string; kk: string; ru: string; en: string; aliases: string[] };

export const KZ_CITIES: City[] = [
  { key: "astana", kk: "Астана", ru: "Астана", en: "Astana", aliases: ["Nur-Sultan", "Нур-Султан", "Нұр-Сұлтан"] },
  { key: "almaty", kk: "Алматы", ru: "Алматы", en: "Almaty", aliases: ["Alma-ata", "Alma-Ata", "Алма-Ата", "Алма-ата", "Алматы"] },
  { key: "shymkent", kk: "Шымкент", ru: "Шымкент", en: "Shymkent", aliases: ["Chimkent", "Чимкент"] },
  { key: "karaganda", kk: "Қарағанды", ru: "Караганда", en: "Karaganda", aliases: ["Karagandy", "Қарағанды"] },
  { key: "aktobe", kk: "Ақтөбе", ru: "Актобе", en: "Aktobe", aliases: ["Aktyubinsk", "Актюбинск"] },
  { key: "taraz", kk: "Тараз", ru: "Тараз", en: "Taraz", aliases: ["Dzhambul", "Джамбул", "Zhambyl"] },
  { key: "pavlodar", kk: "Павлодар", ru: "Павлодар", en: "Pavlodar", aliases: [] },
  { key: "oskemen", kk: "Өскемен", ru: "Усть-Каменогорск", en: "Oskemen", aliases: ["Ust-Kamenogorsk", "Усть Каменогорск", "Oskemen"] },
  { key: "semey", kk: "Семей", ru: "Семей", en: "Semey", aliases: ["Semipalatinsk", "Семипалатинск"] },
  { key: "atyrau", kk: "Атырау", ru: "Атырау", en: "Atyrau", aliases: ["Guryev", "Гурьев"] },
  { key: "kyzylorda", kk: "Қызылорда", ru: "Кызылорда", en: "Kyzylorda", aliases: ["Kzyl-Orda", "Кзыл-Орда"] },
  { key: "aktau", kk: "Ақтау", ru: "Актау", en: "Aktau", aliases: ["Shevchenko", "Шевченко"] },
  { key: "kostanay", kk: "Қостанай", ru: "Костанай", en: "Kostanay", aliases: ["Kustanai", "Кустанай"] },
  { key: "petropavl", kk: "Петропавл", ru: "Петропавловск", en: "Petropavlovsk", aliases: ["Petropavl", "Петропавл"] },
  { key: "uralsk", kk: "Орал", ru: "Уральск", en: "Uralsk", aliases: ["Oral", "Ural", "Орал"] },
  { key: "turkistan", kk: "Түркістан", ru: "Туркестан", en: "Turkistan", aliases: ["Turkestan", "Түркістан"] },
  { key: "kokshetau", kk: "Көкшетау", ru: "Кокшетау", en: "Kokshetau", aliases: ["Kokchetav", "Кокчетав"] },
  { key: "taldykorgan", kk: "Талдықорған", ru: "Талдыкорган", en: "Taldykorgan", aliases: ["Талдыкорган"] },
  { key: "ekibastuz", kk: "Екібастұз", ru: "Экибастуз", en: "Ekibastuz", aliases: ["Экибастуз"] },
  { key: "temirtau", kk: "Теміртау", ru: "Темиртау", en: "Temirtau", aliases: ["Темиртау"] },
  { key: "zhezkazgan", kk: "Жезқазған", ru: "Жезказган", en: "Zhezkazgan", aliases: ["Dzhezkazgan", "Джезказган"] },
  { key: "rudny", kk: "Рудный", ru: "Рудный", en: "Rudny", aliases: [] },
  { key: "kentau", kk: "Кентау", ru: "Кентау", en: "Kentau", aliases: [] },
  { key: "balkhash", kk: "Балқаш", ru: "Балхаш", en: "Balkhash", aliases: ["Балхаш"] },
  { key: "zhanaozen", kk: "Жаңаөзен", ru: "Жанаозен", en: "Zhanaozen", aliases: ["Жанаозен"] },
  { key: "kaskelen", kk: "Қаскелең", ru: "Каскелен", en: "Kaskelen", aliases: ["Каскелен"] },
  { key: "konaev", kk: "Қонаев", ru: "Конаев", en: "Konaev", aliases: ["Kapchagay", "Капчагай", "Qonaev"] },
  { key: "aksu", kk: "Аксу", ru: "Аксу", en: "Aksu", aliases: [] },
  { key: "arkalyk", kk: "Арқалық", ru: "Аркалык", en: "Arkalyk", aliases: ["Аркалык"] },
  { key: "stepnogorsk", kk: "Степногорск", ru: "Степногорск", en: "Stepnogorsk", aliases: [] },
  { key: "lisakovsk", kk: "Лисаковск", ru: "Лисаковск", en: "Lisakovsk", aliases: [] },
  { key: "saran", kk: "Сарань", ru: "Сарань", en: "Saran", aliases: [] },
];

const IDX: Record<Lang, number> = { kk: 0, ru: 1, en: 2 };

// Lowercase and drop every non-letter/digit: "Alma-ata" -> "almaata", "Алма Ата" -> "алмаата".
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

const index = new Map<string, string>();
for (const c of KZ_CITIES) {
  for (const name of [c.kk, c.ru, c.en, ...c.aliases]) index.set(norm(name), c.key);
}

const byKey = new Map(KZ_CITIES.map((c) => [c.key, c]));

/** Returns the catalog key for any spelling, including a stored "kk|ru|en" string. */
export function cityKeyOf(input: string | null | undefined): string | null {
  if (!input) return null;
  for (const part of input.split("|")) {
    const hit = index.get(norm(part));
    if (hit) return hit;
  }
  return null;
}

/** The value written to the database: the canonical three-language string, or the trimmed input when the city is unknown. */
export function cityStored(input: string): string {
  const key = cityKeyOf(input);
  const city = key ? byKey.get(key) : undefined;
  if (city) return `${city.kk}|${city.ru}|${city.en}`;
  return input.trim();
}

/** The city name in the current language. Unknown cities keep the stored text for that language. */
export function cityDisplay(input: string, lang: Lang): string {
  const key = cityKeyOf(input);
  const city = key ? byKey.get(key) : undefined;
  if (city) return city[lang];
  const parts = input.split("|");
  return parts[IDX[lang]] ?? parts[0] ?? "";
}

export function cityLabel(city: City, lang: Lang): string {
  return city[lang];
}

/** Every Kazakhstan city, sorted by its name in the current language. */
export function cityOptions(lang: Lang): { value: string; label: string }[] {
  return KZ_CITIES.map((c) => ({ value: c.key, label: c[lang] }))
    .sort((a, b) => a.label.localeCompare(b.label, lang));
}
