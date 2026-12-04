import { FiBriefcase, FiFileText, FiHeart, FiMap, FiSend, FiUser } from "react-icons/fi";

export type SectionSlug = "about" | "skills" | "tests" | "study-plan" | "applications" | "saved";

export const sections: { slug: SectionSlug; title: string; desc: string; icon: typeof FiUser }[] = [
  { slug: "about", icon: FiUser, title: "Р РµР·СЋРјРµ|Р РµР·СЋРјРµ|Resume", desc: "УЁР·С–Рј С‚СѓСЂР°Р»С‹, Р±С–Р»С–РјС–Рј Р¶У™РЅРµ Р±Р°Р№Р»Р°РЅС‹СЃ|РћР±Рѕ РјРЅРµ, РѕР±СЂР°Р·РѕРІР°РЅРёРµ Рё РєРѕРЅС‚Р°РєС‚С‹|About me, education and contacts" },
  { slug: "skills", icon: FiBriefcase, title: "Р”Р°Т“РґС‹Р»Р°СЂ|РќР°РІС‹РєРё|Skills", desc: "Р”Р°Т“РґС‹Р»Р°СЂ РґРµТЈРіРµР№С– Р±РѕР№С‹РЅС€Р°|РќР°РІС‹РєРё РїРѕ СѓСЂРѕРІРЅСЏРј|Skills grouped by level" },
  { slug: "tests", icon: FiFileText, title: "РўРµСЃС‚ РЅУ™С‚РёР¶РµР»РµСЂС–|Р РµР·СѓР»СЊС‚Р°С‚С‹ С‚РµСЃС‚РѕРІ|Test results", desc: "Р‘Р°СЂР»С‹Т› С‚РµСЃС‚ РЅУ™С‚РёР¶РµР»РµСЂС– Р¶У™РЅРµ СЃС‚Р°С‚РёСЃС‚РёРєР°|Р’СЃРµ СЂРµР·СѓР»СЊС‚Р°С‚С‹ С‚РµСЃС‚РѕРІ Рё СЃС‚Р°С‚РёСЃС‚РёРєР°|All test results and statistics" },
  { slug: "study-plan", icon: FiMap, title: "Жеке оқу жоспары|Личный план обучения|Personal study plan", desc: "Тест нәтижесіне сай әлсіз тақырыптарға арналған қадамдар|Шаги по темам, которые стоит улучшить по результатам тестов|Steps for topics to improve based on your test results" },
  { slug: "applications", icon: FiSend, title: "УЁС‚С–РЅС–РјРґРµСЂС–Рј|РњРѕРё РѕС‚РєР»РёРєРё|My applications", desc: "Р–С–Р±РµСЂС–Р»РіРµРЅ У©С‚С–РЅС–С€С‚РµСЂ Р¶У™РЅРµ РѕР»Р°СЂРґС‹ТЈ РєТЇР№С–|РћС‚РїСЂР°РІР»РµРЅРЅС‹Рµ РѕС‚РєР»РёРєРё Рё РёС… СЃС‚Р°С‚СѓСЃ|Sent applications and their status" },
  { slug: "saved", icon: FiHeart, title: "РўР°ТЈРґР°СѓР»С‹Р»Р°СЂ|РР·Р±СЂР°РЅРЅРѕРµ|Saved jobs", desc: "РЎР°Т›С‚Р°Р»Т“Р°РЅ РІР°РєР°РЅСЃРёСЏР»Р°СЂ|РЎРѕС…СЂР°РЅС‘РЅРЅС‹Рµ РІР°РєР°РЅСЃРёРё|Jobs you saved" },
];

export const isSection = (s: string): s is SectionSlug => sections.some((x) => x.slug === s);
export const sectionHref = (s: SectionSlug) => `/profile/${s}`;

// Р”РµСЂРµРєС‚РµСЂ РєС–Р»С‚С‚РµСЂС–: Р¶РѕР±Р°РґР° Р±Р°СЃТ›Р°С€Р° Р±РѕР»СЃР°, С‚РµРє РѕСЃС‹ Р¶РµСЂРґС– С‚ТЇР·РµС‚С–ТЈС–Р·
export const DATA_KEYS = {
  results: (email: string) => `4everr:results:${email}`,
  saved: (email: string) => `4everr:saved:${email}`,
};

export const fmtDate = (s: string, lang: string) => {
  const d = new Date(s);
  if (isNaN(+d)) return s;
  return d.toLocaleDateString(lang === "kk" ? "kk-KZ" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long" });
};
