"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth, type Role } from "@/lib/auth";

type Need = "PUBLIC" | "ANY" | Role;
const home: Record<Role, string> = {
  CANDIDATE: "/profile",
  EMPLOYER: "/employer",
  ADMIN: "/admin/users",
};

function need(path: string): Need {
  // /start is the sign-in page; /feedback is shown to everyone and asks visitors to sign in inside the page.
  // Password recovery pages must be reachable without being signed in.
  if (path.startsWith("/start") || path.startsWith("/feedback") || path.startsWith("/forgot-password") || path.startsWith("/reset-password")) return "PUBLIC";
  if (path.startsWith("/admin")) return "ADMIN";
  if (path.startsWith("/employer")) return "EMPLOYER";
  if (["/profile", "/resume", "/me", "/jobs"].some((p) => path.startsWith(p))) return "CANDIDATE";
  return "ANY";
}

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, ready } = useAuth();
  const path = usePathname();
  const router = useRouter();
  const n = need(path);
  const ok = n === "PUBLIC" || (!!user && (n === "ANY" || user.role === n));

  useEffect(() => {
    if (ready && !ok) router.replace(user ? home[user.role] : "/start");
  }, [ready, ok, user, router]);

  if (n === "PUBLIC") return <>{children}</>;
  if (!ready) return <p className="p-8 text-mute">Жүктелуде...</p>;
  if (!ok) return <p className="p-8 text-mute">Бағыттауда...</p>;
  return <>{children}</>;
}
