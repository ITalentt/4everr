import { FiBriefcase, FiFileText, FiHeart, FiMap, FiSend, FiUser } from "react-icons/fi";

export type SectionSlug = "about" | "skills" | "tests" | "study-plan" | "applications" | "saved";

export const sections: { slug: SectionSlug; title: string; desc: string; icon: typeof FiUser }[] = [
  { slug: "about", icon: FiUser, title: "Р В Р ВµР В·РЎР‹Р СР Вµ|Р В Р ВµР В·РЎР‹Р СР Вµ|Resume", desc: "РЈРЃР В·РЎвЂ“Р С РЎвЂљРЎС“РЎР‚Р В°Р В»РЎвЂ№, Р В±РЎвЂ“Р В»РЎвЂ“Р СРЎвЂ“Р С Р В¶РЈв„ўР Р…Р Вµ Р В±Р В°Р в„–Р В»Р В°Р Р…РЎвЂ№РЎРѓ|Р С›Р В±Р С• Р СР Р…Р Вµ, Р С•Р В±РЎР‚Р В°Р В·Р С•Р Р†Р В°Р Р…Р С‘Р Вµ Р С‘ Р С”Р С•Р Р…РЎвЂљР В°Р С”РЎвЂљРЎвЂ№|About me, education and contacts" },
  { slug: "skills", icon: FiBriefcase, title: "Р вЂќР В°РўвЂњР Т‘РЎвЂ№Р В»Р В°РЎР‚|Р СњР В°Р Р†РЎвЂ№Р С”Р С‘|Skills", desc: "Р вЂќР В°РўвЂњР Т‘РЎвЂ№Р В»Р В°РЎР‚ Р Т‘Р ВµРўР€Р С–Р ВµР в„–РЎвЂ“ Р В±Р С•Р в„–РЎвЂ№Р Р…РЎв‚¬Р В°|Р СњР В°Р Р†РЎвЂ№Р С”Р С‘ Р С—Р С• РЎС“РЎР‚Р С•Р Р†Р Р…РЎРЏР С|Skills grouped by level" },
  { slug: "tests", icon: FiFileText, title: "Р СћР ВµРЎРѓРЎвЂљ Р Р…РЈв„ўРЎвЂљР С‘Р В¶Р ВµР В»Р ВµРЎР‚РЎвЂ“|Р В Р ВµР В·РЎС“Р В»РЎРЉРЎвЂљР В°РЎвЂљРЎвЂ№ РЎвЂљР ВµРЎРѓРЎвЂљР С•Р Р†|Test results", desc: "Р вЂР В°РЎР‚Р В»РЎвЂ№РўвЂє РЎвЂљР ВµРЎРѓРЎвЂљ Р Р…РЈв„ўРЎвЂљР С‘Р В¶Р ВµР В»Р ВµРЎР‚РЎвЂ“ Р В¶РЈв„ўР Р…Р Вµ РЎРѓРЎвЂљР В°РЎвЂљР С‘РЎРѓРЎвЂљР С‘Р С”Р В°|Р вЂ™РЎРѓР Вµ РЎР‚Р ВµР В·РЎС“Р В»РЎРЉРЎвЂљР В°РЎвЂљРЎвЂ№ РЎвЂљР ВµРЎРѓРЎвЂљР С•Р Р† Р С‘ РЎРѓРЎвЂљР В°РЎвЂљР С‘РЎРѓРЎвЂљР С‘Р С”Р В°|All test results and statistics" },
  { slug: "study-plan", icon: FiMap, title: "Р–РµРєРµ РѕТ›Сѓ Р¶РѕСЃРїР°СЂС‹|Р›РёС‡РЅС‹Р№ РїР»Р°РЅ РѕР±СѓС‡РµРЅРёСЏ|Personal study plan", desc: "РўРµСЃС‚ РЅУ™С‚РёР¶РµСЃС–РЅРµ СЃР°Р№ У™Р»СЃС–Р· С‚Р°Т›С‹СЂС‹РїС‚Р°СЂТ“Р° Р°СЂРЅР°Р»Т“Р°РЅ Т›Р°РґР°РјРґР°СЂ|РЁР°РіРё РїРѕ С‚РµРјР°Рј, РєРѕС‚РѕСЂС‹Рµ СЃС‚РѕРёС‚ СѓР»СѓС‡С€РёС‚СЊ РїРѕ СЂРµР·СѓР»СЊС‚Р°С‚Р°Рј С‚РµСЃС‚РѕРІ|Steps for topics to improve based on your test results" },
  { slug: "applications", icon: FiSend, title: "РЈРЃРЎвЂљРЎвЂ“Р Р…РЎвЂ“Р СР Т‘Р ВµРЎР‚РЎвЂ“Р С|Р СљР С•Р С‘ Р С•РЎвЂљР С”Р В»Р С‘Р С”Р С‘|My applications", desc: "Р вЂ“РЎвЂ“Р В±Р ВµРЎР‚РЎвЂ“Р В»Р С–Р ВµР Р… РЈВ©РЎвЂљРЎвЂ“Р Р…РЎвЂ“РЎв‚¬РЎвЂљР ВµРЎР‚ Р В¶РЈв„ўР Р…Р Вµ Р С•Р В»Р В°РЎР‚Р Т‘РЎвЂ№РўР€ Р С”РўР‡Р в„–РЎвЂ“|Р С›РЎвЂљР С—РЎР‚Р В°Р Р†Р В»Р ВµР Р…Р Р…РЎвЂ№Р Вµ Р С•РЎвЂљР С”Р В»Р С‘Р С”Р С‘ Р С‘ Р С‘РЎвЂ¦ РЎРѓРЎвЂљР В°РЎвЂљРЎС“РЎРѓ|Sent applications and their status" },
  { slug: "saved", icon: FiHeart, title: "Р СћР В°РўР€Р Т‘Р В°РЎС“Р В»РЎвЂ№Р В»Р В°РЎР‚|Р ВР В·Р В±РЎР‚Р В°Р Р…Р Р…Р С•Р Вµ|Saved jobs", desc: "Р РЋР В°РўвЂєРЎвЂљР В°Р В»РўвЂњР В°Р Р… Р Р†Р В°Р С”Р В°Р Р…РЎРѓР С‘РЎРЏР В»Р В°РЎР‚|Р РЋР С•РЎвЂ¦РЎР‚Р В°Р Р…РЎвЂР Р…Р Р…РЎвЂ№Р Вµ Р Р†Р В°Р С”Р В°Р Р…РЎРѓР С‘Р С‘|Jobs you saved" },
];

export const isSection = (s: string): s is SectionSlug => sections.some((x) => x.slug === s);
export const sectionHref = (s: SectionSlug) => `/profile/${s}`;

// Р вЂќР ВµРЎР‚Р ВµР С”РЎвЂљР ВµРЎР‚ Р С”РЎвЂ“Р В»РЎвЂљРЎвЂљР ВµРЎР‚РЎвЂ“: Р В¶Р С•Р В±Р В°Р Т‘Р В° Р В±Р В°РЎРѓРўвЂєР В°РЎв‚¬Р В° Р В±Р С•Р В»РЎРѓР В°, РЎвЂљР ВµР С” Р С•РЎРѓРЎвЂ№ Р В¶Р ВµРЎР‚Р Т‘РЎвЂ“ РЎвЂљРўР‡Р В·Р ВµРЎвЂљРЎвЂ“РўР€РЎвЂ“Р В·
export const DATA_KEYS = {
  results: (email: string) => "4everr:results:" + (email.trim().toLowerCase() || "guest"),
  saved: (email: string) => `4everr:saved:${email}`,
};

export const fmtDate = (s: string, lang: string) => {
  const d = new Date(s);
  if (isNaN(+d)) return s;
  return d.toLocaleDateString(lang === "kk" ? "kk-KZ" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long" });
};
