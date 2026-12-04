"use client";
import { useEffect, useState } from "react";
import { hasSupabaseConfig, supabase } from "@/lib/supabase/client";
import { useAuth } from "@/lib/auth";

export type Notification = {
  id: number;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
};

/** Notifications for the signed-in user, newest first, updated live through Supabase Realtime. */
export function useNotifications() {
  const { user } = useAuth();
  const userId = user?.id;
  const [items, setItems] = useState<Notification[]>([]);

  useEffect(() => {
    if (!userId || !hasSupabaseConfig) return;
    const client = supabase();
    let active = true;

    client.from("notifications")
      .select("id, type, title, body, link, is_read, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (active) setItems((data ?? []) as Notification[]);
      });

    const channel = client
      .channel(`notifications-${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
        (payload) => {
          if (active) setItems((prev) => [payload.new as Notification, ...prev].slice(0, 30));
        },
      )
      .subscribe();

    return () => {
      active = false;
      client.removeChannel(channel);
    };
  }, [userId]);

  async function markAllRead() {
    if (!userId || !hasSupabaseConfig) return;
    const unread = items.some((i) => !i.is_read);
    if (!unread) return;
    setItems((prev) => prev.map((i) => ({ ...i, is_read: true })));
    await supabase().from("notifications").update({ is_read: true })
      .eq("user_id", userId).eq("is_read", false);
  }

  return { items, unread: items.filter((i) => !i.is_read).length, markAllRead };
}
