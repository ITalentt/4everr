"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { FiArrowUpRight, FiBriefcase, FiCheckSquare, FiClipboard, FiCompass, FiFileText, FiGrid, FiHeart, FiHome, FiMenu, FiMessageCircle, FiPlusSquare, FiSend, FiUsers, FiX } from "react-icons/fi";
import ThemeToggle from "./ThemeToggle";
import UserMenu from "./UserMenu";
import NotificationBell from "./NotificationBell";
import LangSwitch from "./LangSwitch";
import { useAuth, type Role } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { BRAND } from "@/lib/brand";

type MenuItem = { href: string; label: string };
const navIcons: Record<string, typeof FiGrid> = {
  "/profile": FiHome,
  "/jobs": FiBriefcase,
  "/profile/saved": FiHeart,
  "/resume": FiFileText,
  "/me/offers": FiSend,
  "/employer/applications": FiUsers,
  "/employer/vacancies/new": FiPlusSquare,
  "/employer/profile": FiBriefcase,
  "/opportunities": FiCompass,
  "/test": FiCheckSquare,
  "/survey": FiClipboard,
  "/feedback": FiMessageCircle,
  "/admin": FiGrid,
  "/admin/users": FiUsers,
  "/admin/vacancies": FiBriefcase,
  "/admin/applications": FiFileText,
};

const common: MenuItem[] = [
  { href: "/opportunities", label: "IT мүмкіндіктер|IT-возможности|IT opportunities" },
  { href: "/test", label: "Тест|Тест|Test" },
  { href: "/survey", label: "Сауалнама|Опрос|Survey" },
  { href: "/feedback", label: "Пікір|Отзыв|Feedback" },
];

const menus: Record<Role, MenuItem[]> = {
  CANDIDATE: [
    { href: "/profile", label: "Кабинет|Кабинет|Dashboard" },
    { href: "/jobs", label: "Вакансиялар|Вакансии|Jobs" },
    { href: "/profile/saved", label: "Таңдаулылар|Избранное|Saved jobs" },
    { href: "/resume", label: "Резюме|Резюме|Resume" },
    { href: "/me/offers", label: "Ұсыныстар|Предложения|Offers" },
    ...common,
  ],
  EMPLOYER: [
    { href: "/employer/applications", label: "Өтінімдер|Заявки|Applications" },
    { href: "/employer/vacancies/new", label: "Вакансия жариялау|Опубликовать вакансию|Post a job" },
    { href: "/employer/profile", label: "Компания|Компания|Company" },
    ...common,
  ],
  ADMIN: [
    { href: "/admin", label: "Админ панель|Админ-панель|Admin panel" },
    { href: "/admin/users", label: "Пайдаланушылар|Пользователи|Users" },
    { href: "/admin/vacancies", label: "Вакансиялар|Вакансии|Vacancies" },
    { href: "/admin/applications", label: "Өтінімдер|Заявки|Applications" },
    ...common,
  ],
};

const homes: Record<Role, string> = {
  CANDIDATE: "/profile",
  EMPLOYER: "/employer",
  ADMIN: "/admin",
};

// Keep guest shortcuts on public pages, but omit them from the sign-in screen.
const guestLinks: MenuItem[] = [
  { href: "/opportunities", label: "IT мүмкіндіктер|IT-возможности|IT opportunities" },
  { href: "/feedback", label: "Пікір қалдыру|Оставить отзыв|Leave feedback" },
];

export default function Header() {
  const path = usePathname();
  const { user } = useAuth();
  const { t } = useI18n();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navHovered, setNavHovered] = useState(false);
  const [navPinned, setNavPinned] = useState(false);
  const navExpanded = navHovered || navPinned;

  const guestNavigationVisible = !path.startsWith("/start");
  const showNavigation = user ? user.role !== "ADMIN" : guestNavigationVisible;
  const links: MenuItem[] = user ? menus[user.role] ?? [] : guestNavigationVisible ? guestLinks : [];
  const home = user ? homes[user.role] ?? "/profile" : "/start";
  const active = (h: string) => path === h || (h !== "/admin" && h !== "/employer" && path.startsWith(h + "/"));

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  if (path.startsWith("/admin")) return null;

  const sideLinks = (mobile = false) => (
    <nav className="grid gap-1.5 overflow-y-auto" aria-label={t("Негізгі навигация|Основная навигация|Primary navigation")}>
      {links.map((item) => {
        const Icon = navIcons[item.href] ?? FiGrid;
        return <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)} title={!mobile && !navExpanded ? t(item.label) : undefined} aria-label={t(item.label)} aria-current={active(item.href) ? "page" : undefined} className={`group/item flex min-w-0 items-center gap-3 rounded-2xl border py-2.5 transition ${mobile ? "px-2.5" : navExpanded ? "justify-start px-2.5" : "justify-center px-0"} ${active(item.href) ? "border-brand/20 bg-soft text-brand" : "border-transparent text-mute hover:border-line hover:bg-bg hover:text-ink"}`}>
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ${active(item.href) ? "bg-brand text-onb shadow-md shadow-brand/20" : "bg-bg text-mute group-hover/item:text-brand"}`}><Icon className="h-[19px] w-[19px]" aria-hidden="true" /></span>
          <span className={`min-w-0 whitespace-nowrap text-sm font-semibold transition-[width,opacity] duration-150 ${mobile ? "flex-1 opacity-100" : navExpanded ? "w-auto flex-1 opacity-100" : "w-0 flex-none overflow-hidden opacity-0"}`}>{t(item.label)}</span>
          <FiArrowUpRight className={`h-4 shrink-0 transition-[width,opacity] ${mobile ? "w-4 opacity-60" : navExpanded ? "w-4 opacity-70" : "w-0 overflow-hidden opacity-0"}`} aria-hidden="true" />
        </Link>;
      })}
    </nav>
  );

  return <>
    <header data-site-header className="sticky z-40 border-b border-line/80 bg-sf/95 shadow-[0_8px_30px_rgba(16,32,30,0.05)] backdrop-blur-xl" style={{ top: "env(safe-area-inset-top,0px)" }}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-brand/20 via-brand to-emerald-300/60" />
      <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href={home} className="group flex shrink-0 items-center rounded-xl px-1 py-1" aria-label={BRAND}>
          <span className="text-[25px] font-black leading-none tracking-[-0.055em] text-ink">{BRAND}</span>
          <span className="ml-1.5 mt-4 h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
        </Link>
        {showNavigation && <button type="button" aria-label={t("Навигацияны ашу|Открыть навигацию|Open navigation")} aria-expanded={menuOpen} aria-controls="site-mobile-nav" onClick={() => setMenuOpen(true)} className="grid h-10 w-10 place-items-center rounded-xl border border-line text-brand shadow-sm transition hover:bg-soft xl:hidden"><FiMenu className="h-5 w-5" /></button>}
        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {user && <NotificationBell />}
          <LangSwitch />
          <ThemeToggle />
          <UserMenu />
        </div>
      </div>
    </header>

    {showNavigation && <aside
        aria-label={t("Негізгі навигация|Основная навигация|Primary navigation")}
        onMouseEnter={() => setNavHovered(true)}
        onMouseLeave={() => setNavHovered(false)}
        className={`group/nav fixed bottom-0 left-0 top-[72px] z-30 hidden flex-col overflow-hidden border-r border-line bg-sf/95 p-2 shadow-lg backdrop-blur-xl transition-[width] duration-200 xl:flex ${navExpanded ? "w-[260px]" : "w-[76px]"}`}
      >
      <div className={`mb-3 flex h-12 shrink-0 items-center gap-3 border-b border-line pb-3 transition-[padding] ${navExpanded ? "justify-start px-2" : "justify-center px-0"}`}>
        <button type="button" aria-label={t("Мәзірді ашу немесе жабу|Открыть или закрыть меню|Toggle navigation panel")} aria-expanded={navExpanded} onClick={() => setNavPinned((value) => !value)} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-soft text-brand transition hover:bg-brand hover:text-white">
          <FiMenu className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className={`overflow-hidden whitespace-nowrap text-sm font-bold text-ink transition-[width,opacity] ${navExpanded ? "w-auto opacity-100" : "w-0 opacity-0"}`}>{t("Навигация|Навигация|Navigation")}</span>
      </div>
      {sideLinks()}
    </aside>}

    {menuOpen && showNavigation && <div className="fixed inset-0 z-[70] xl:hidden">
      <button type="button" aria-label={t("Навигацияны жабу|Закрыть навигацию|Close navigation")} onClick={() => setMenuOpen(false)} className="absolute inset-0 cursor-default bg-slate-950/45 backdrop-blur-[2px]" />
      <aside id="site-mobile-nav" role="dialog" aria-modal="true" aria-label={t("Негізгі навигация|Основная навигация|Primary navigation")} className="group/nav absolute inset-y-0 left-0 flex w-[min(300px,84vw)] flex-col border-r border-line bg-sf p-4 shadow-2xl" style={{ animation: "drawerIn .24s cubic-bezier(.2,.8,.2,1) both" }}>
        <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
          <div><p className="text-xl font-black tracking-[-.04em] text-ink">{BRAND}</p><p className="text-xs text-mute">{user ? t(user.role === "EMPLOYER" ? "Жұмыс беруші|Работодатель|Employer" : "Кандидат|Кандидат|Candidate") : t("Қонақ|Гость|Guest")}</p></div>
          <button type="button" onClick={() => setMenuOpen(false)} aria-label={t("Жабу|Закрыть|Close")} className="grid h-10 w-10 place-items-center rounded-xl border border-line text-mute hover:bg-soft"><FiX className="h-5 w-5" /></button>
        </div>
        {sideLinks(true)}
        <p className="mt-auto rounded-2xl bg-soft p-4 text-xs leading-relaxed text-mute">{t("Өзіңізге қажетті бөлімді таңдаңыз.|Выберите нужный раздел.|Choose a section to continue.")}</p>
      </aside>
    </div>}
  </>;
}
