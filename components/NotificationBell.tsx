"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FiBell } from "react-icons/fi";
import { useI18n } from "@/lib/i18n";
import { useNotifications } from "@/lib/notifications";

/**
 * `placement="down"` opens under the button (site header).
 * `placement="side"` opens to the right of the button (the admin sidebar is narrow and clips overflow).
 */
export default function NotificationBell({ placement = "down" }: { placement?: "down" | "side" }) {
  const { t } = useI18n();
  const { items, unread, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  function toggle() {
    const next = !open;
    setOpen(next);
    if (next) markAllRead();
  }

  const panel = placement === "side"
    ? "fixed left-20 bottom-4 z-[60] w-80"
    : "absolute right-0 top-full mt-2 w-80";

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-label={t("Хабарламалар|Уведомления|Notifications")}
        className="relative grid h-10 w-10 place-items-center rounded-xl text-ink hover:bg-soft"
      >
        <FiBell className="h-5 w-5" aria-hidden="true" />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 min-w-[18px] rounded-full bg-red-500 px-1 text-center text-[11px] font-semibold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div role="dialog" aria-label={t("Хабарламалар|Уведомления|Notifications")} className={`${panel} card max-h-96 overflow-y-auto p-2 shadow-xl`}>
          <p className="px-3 py-2 text-sm font-semibold">{t("Хабарламалар|Уведомления|Notifications")}</p>
          {items.length === 0 && (
            <p className="px-3 pb-3 text-sm text-mute">{t("Хабарлама жоқ|Уведомлений нет|No notifications")}</p>
          )}
          {items.map((n) => {
            const body = (
              <>
                <p className={`text-sm ${n.is_read ? "" : "font-semibold"}`}>{t(n.title)}</p>
                {n.body && <p className="text-xs text-mute">{n.body.includes("|") ? t(n.body) : n.body}</p>}
              </>
            );
            return n.link ? (
              <Link key={n.id} href={n.link} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 hover:bg-soft">
                {body}
              </Link>
            ) : (
              <div key={n.id} className="rounded-lg px-3 py-2">{body}</div>
            );
          })}
        </div>
      )}
    </div>
  );
}
