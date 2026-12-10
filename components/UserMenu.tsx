"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import Avatar from "@/components/Avatar";

export default function UserMenu() {
  const { user, accounts, addAccount, switchAccount, removeSavedAccount, logout } = useAuth();
  const { t } = useI18n();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [accountEmail, setAccountEmail] = useState("");
  const [accountPassword, setAccountPassword] = useState("");
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountMessage, setAccountMessage] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", key); };
  }, []);

  if (!user) return null;
  const emp = user.role === "EMPLOYER";
  const items = user.role === "ADMIN"
    ? [
        { href: "/admin/profile", label: "Әкімші профилі|Профиль администратора|Admin profile" },
        { href: "/admin/settings", label: "Баптаулар|Настройки|Settings" },
      ]
    : emp
      ? [{ href: "/account", label: "Аккаунт баптаулары|Настройки аккаунта|Account settings" }, { href: "/employer/profile", label: "Компания профилі|Профиль компании|Company profile" }]
      : [{ href: "/account", label: "Аккаунт баптаулары|Настройки аккаунта|Account settings" }, { href: "/resume", label: "Резюмені өңдеу|Редактировать резюме|Edit resume" }];
  async function out() { await logout(); setOpen(false); router.push("/start"); }

  async function addSavedAccount(e: React.FormEvent) {
    e.preventDefault();
    setAccountBusy(true);
    setAccountMessage(null);
    try {
      const result = await addAccount(accountEmail.trim(), accountPassword);
      if (result.error) setAccountMessage(result.error);
      else {
        setAccountEmail("");
        setAccountPassword("");
        setAdding(false);
        setAccountMessage(t("Аккаунт сақталды. Енді осы жерден ауыстыра аласыз.|Аккаунт сохранён. Теперь его можно выбрать здесь.|Account saved. You can switch to it here."));
      }
    } catch (error) {
      setAccountMessage((error as Error).message);
    } finally {
      setAccountBusy(false);
    }
  }

  async function chooseAccount(id: string) {
    if (!user || id === user.id || accountBusy) return;
    setAccountBusy(true);
    setAccountMessage(null);
    try {
      const result = await switchAccount(id);
      if (result.error) {
        setAccountMessage(result.error);
        return;
      }
      setOpen(false);
      const home = result.role === "ADMIN" ? "/admin/users" : result.role === "EMPLOYER" ? "/employer" : "/profile";
      router.replace(home);
      router.refresh();
    } catch (error) {
      setAccountMessage((error as Error).message);
    } finally {
      setAccountBusy(false);
    }
  }

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2 rounded-full pl-3 pr-1 py-1 hover:bg-soft">
        <span className="hidden sm:block text-sm text-mute">{user.name}</span>
        <Avatar name={user.name} size={36} />
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] p-2 shadow-xl" style={{ animation: "rv .2s ease-out" }}>
          <div className="p-3">
            <p className="font-semibold leading-tight">{user.name}</p>
            <p className="text-xs text-mute">{user.email}</p>
            <span className={"chip mt-2 " + (emp ? "c-w" : "c-ok")}>{user.role === "ADMIN" ? t("Әкімші|Администратор|Admin") : emp ? t("Жұмыс беруші|Работодатель|Employer") : t("Кандидат|Кандидат|Candidate")}</span>
          </div>
          <div className="h-px bg-line my-1" />
          <div className="px-3 py-2">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-mute">{t("Аккаунт ауыстыру|Сменить аккаунт|Switch account")}</p>
            <div className="grid gap-1">
              {accounts.map((account) => (
                <div key={account.id} className="flex items-center gap-1">
                  <button
                    type="button"
                    role="menuitem"
                    disabled={accountBusy || account.id === user.id}
                    onClick={() => void chooseAccount(account.id)}
                    className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left hover:bg-soft disabled:cursor-default disabled:opacity-70"
                  >
                    <Avatar name={account.name} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{account.name}{account.id === user.id ? ` · ${t("Ашық|Ашық|Active")}` : ""}</span>
                      <span className="block truncate text-xs text-mute">{account.email}</span>
                    </span>
                  </button>
                  {account.id !== user.id && (
                    <button
                      type="button"
                      aria-label={t("Аккаунтты осы құрылғыдан алып тастау|Удалить аккаунт с устройства|Remove account from this device")}
                      title={t("Осы құрылғыдан алып тастау|Удалить с устройства|Remove from this device")}
                      disabled={accountBusy}
                      onClick={() => removeSavedAccount(account.id)}
                      className="rounded-lg px-2 py-2 text-sm text-mute hover:bg-soft"
                    >×</button>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-mute">{t("Қосу кезінде құпиясөз тексеріледі, бірақ сақталмайды. Ауыстыру үшін сессия осы құрылғыда сақталады.|При добавлении пароль проверяется, но не сохраняется. Для переключения сессии хранятся на этом устройстве.|Passwords are checked once and never stored. Sessions stay on this device for switching.")}</p>
            {adding ? (
              <form onSubmit={addSavedAccount} className="mt-2 grid gap-2 border-t border-line pt-3">
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={accountEmail}
                  onChange={(e) => setAccountEmail(e.target.value)}
                  placeholder={t("Email|Email|Email")}
                  aria-label={t("Email|Email|Email")}
                  className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink"
                />
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={accountPassword}
                  onChange={(e) => setAccountPassword(e.target.value)}
                  placeholder={t("Құпиясөз|Пароль|Password")}
                  aria-label={t("Құпиясөз|Пароль|Password")}
                  className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm text-ink"
                />
                <div className="flex gap-2">
                  <button type="submit" disabled={accountBusy} className="btn btn-p flex-1 disabled:opacity-50">{accountBusy ? t("Қосылуда...|Добавление...|Adding...") : t("Аккаунтты қосу|Добавить аккаунт|Add account")}</button>
                  <button type="button" disabled={accountBusy} onClick={() => { setAdding(false); setAccountMessage(null); }} className="btn btn-s">{t("Бас тарту|Отмена|Cancel")}</button>
                </div>
              </form>
            ) : (
              <button type="button" role="menuitem" onClick={() => { setAdding(true); setAccountMessage(null); }} className="mt-2 w-full rounded-lg px-2 py-2 text-left text-sm font-semibold text-brand hover:bg-soft">
                + {t("Аккаунт қосу|Добавить аккаунт|Add account")}
              </button>
            )}
            {accountMessage && <p role="status" className="mt-2 break-words text-xs text-mute">{t(accountMessage)}</p>}
          </div>
          <div className="h-px bg-line my-1" />
          {items.map((i) => (<Link key={i.href} href={i.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-soft">{t(i.label)}</Link>))}
          <div className="h-px bg-line my-1" />
          <button onClick={out} className="w-full text-left rounded-lg px-3 py-2 font-semibold hover:bg-soft" style={{ color: "var(--bt)" }}>{t("Шығу|Выйти|Log out")}</button>
        </div>
      )}
    </div>
  );
}
