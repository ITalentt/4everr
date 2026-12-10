"use client";
import { FiChevronDown, FiGlobe } from "react-icons/fi";
import { useI18n, type Lang } from "@/lib/i18n";

const LANGS: { v: Lang; name: string }[] = [
  { v: "kk", name: "Қазақша" },
  { v: "ru", name: "Русский" },
  { v: "en", name: "English" },
];

export default function LangSwitch() {
  const { lang, setLang, t } = useI18n();
  return (
    <label className="relative flex h-10 items-center gap-2 rounded-xl border border-line bg-sf px-3 text-sm font-semibold text-ink shadow-sm transition hover:border-brand/50">
      <FiGlobe className="h-4 w-4 text-brand" aria-hidden="true" />
      <span className="sr-only">{t("Тілді таңдау|Выбрать язык|Choose language")}</span>
      <select
        value={lang}
        onChange={(event) => setLang(event.target.value as Lang)}
        aria-label={t("Тілді таңдау|Выбрать язык|Choose language")}
        className="max-w-[84px] cursor-pointer appearance-none bg-transparent pr-4 outline-none"
      >
        {LANGS.map((item) => <option key={item.v} value={item.v}>{item.name}</option>)}
      </select>
      <FiChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-mute" aria-hidden="true" />
    </label>
  );
}
