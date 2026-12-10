import { FiBriefcase, FiFileText, FiHeart, FiMap, FiSend, FiUser } from "react-icons/fi";

export type SectionSlug = "about" | "skills" | "tests" | "study-plan" | "applications" | "saved";

export const sections: { slug: SectionSlug; title: string; desc: string; icon: typeof FiUser }[] = [
  { slug: "about", icon: FiUser, title: "Резюме|Резюме|Resume", desc: "Өзім туралы, білімім және байланыс|Обо мне, образование и контакты|About me, education and contacts" },
  { slug: "skills", icon: FiBriefcase, title: "Дағдылар|Навыки|Skills", desc: "Дағдылар деңгейі бойынша|Навыки по уровням|Skills grouped by level" },
  { slug: "tests", icon: FiFileText, title: "Тест нәтижелері|Результаты тестов|Test results", desc: "Барлық тест нәтижелері және статистика|Все результаты тестов и статистика|All test results and statistics" },
  { slug: "study-plan", icon: FiMap, title: "Жеке оқу жоспары|Личный план обучения|Personal study plan", desc: "Тест нәтижесіне қарай әлсіз тақырыптарға арналған қадамдар|Шаги по темам, которые стоит улучшить по результатам тестов|Steps for topics to improve based on your test results" },
  { slug: "applications", icon: FiSend, title: "Өтінімдерім|Мои отклики|My applications", desc: "Жіберілген өтініштер және олардың күйі|Отправленные отклики и их статус|Sent applications and their status" },
  { slug: "saved", icon: FiHeart, title: "Таңдаулылар|Избранное|Saved jobs", desc: "Сақталған вакансиялар|Сохранённые вакансии|Jobs you saved" },
];

export const isSection = (s: string): s is SectionSlug => sections.some((x) => x.slug === s);
export const sectionHref = (s: SectionSlug) => `/profile/${s}`;

// Деректер кілттері: жобада басқаша болса, тек осы жерді түзетіңіз
export const DATA_KEYS = {
  results: (email: string) => `4everr:results:${email.trim().toLowerCase() || "guest"}`,
  surveys: (email: string) => `4everr:surveys:${email.trim().toLowerCase() || "guest"}`,
  daily: (email: string) => `4everr:daily:${email.trim().toLowerCase() || "guest"}`,
  saved: (email: string) => `4everr:saved:${email}`,
};

export const fmtDate = (s: string, lang: string) => {
  const d = new Date(s);
  if (isNaN(+d)) return s;
  return d.toLocaleDateString(lang === "kk" ? "kk-KZ" : lang === "ru" ? "ru-RU" : "en-GB", { day: "numeric", month: "long" });
};
