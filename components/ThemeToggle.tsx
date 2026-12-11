"use client";
import { useEffect, useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import { useI18n } from "@/lib/i18n";

export default function ThemeToggle() {
  const { t } = useI18n();
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const d = saved ? saved === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
    setDark(d);
    document.documentElement.dataset.theme = d ? "dark" : "light";
  }, []);

  function toggle() {
    const d = !dark;
    setDark(d);
    document.documentElement.dataset.theme = d ? "dark" : "light";
    localStorage.setItem("theme", d ? "dark" : "light");
  }

  return (
    <button onClick={toggle} aria-label={t("Жарық/қараңғы режимді ауыстыру|Переключить светлую/тёмную тему|Toggle light/dark mode")} className="w-9 h-9 rounded-full border border-line grid place-items-center text-ink hover:bg-soft" title={t(dark ? "Жарық режим|Светлая тема|Light theme" : "Қараңғы режим|Тёмная тема|Dark theme")}>
      {dark ? <FiSun aria-hidden="true" className="h-[18px] w-[18px]" /> : <FiMoon aria-hidden="true" className="h-[18px] w-[18px]" />}
    </button>
  );
}
