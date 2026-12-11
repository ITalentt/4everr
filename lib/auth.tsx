"use client";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { createTemporaryAuthClient, hasSupabaseConfig, supabase } from "@/lib/supabase/client";

export type Role = "CANDIDATE" | "EMPLOYER" | "ADMIN";
export type User = { id: string; name: string; email: string; role: Role; banned: boolean };
export type Res = { error: string | null; role: Role | null };
export type PwCheck = { len: boolean; letter: boolean; digit: boolean; symbol: boolean };
export type SavedAccount = Pick<User, "id" | "name" | "email" | "role">;
type StoredAccount = SavedAccount & { accessToken: string; refreshToken: string };
const ACCOUNTS_KEY = "4everr:saved-accounts:v1";

function readStoredAccounts(): StoredAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(ACCOUNTS_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((x): x is StoredAccount => Boolean(
      x && typeof x === "object" && typeof x.id === "string" && typeof x.name === "string" &&
      typeof x.email === "string" && ["CANDIDATE", "EMPLOYER", "ADMIN"].includes(x.role) &&
      typeof x.accessToken === "string" && typeof x.refreshToken === "string",
    ));
  } catch {
    return [];
  }
}

function publicAccounts(accounts: StoredAccount[]): SavedAccount[] {
  return accounts.map(({ id, name, email, role }) => ({ id, name, email, role }));
}

function writeStoredAccounts(accounts: StoredAccount[]) {
  if (typeof window === "undefined") return;
  try { window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts)); } catch { /* storage can be disabled */ }
}

export function checkPassword(p: string): PwCheck {
  return { len: p.length >= 6, letter: /\p{L}/u.test(p), digit: /\d/.test(p), symbol: /[^\p{L}\d\s]/u.test(p) };
}
export const pwOk = (p: string) => {
  const c = checkPassword(p);
  return c.len && c.letter && c.digit && c.symbol;
};

const E_WRONG = "Құпиясөз немесе email қате|Неверный email или пароль|Wrong email or password";
const E_MAIL = "Бұл email тіркелген|Этот email уже зарегистрирован|This email is already registered";
const E_BANNED = "Аккаунт бұғатталған|Аккаунт заблокирован|Account is blocked";

type Ctx = {
  user: User | null;
  accounts: SavedAccount[];
  ready: boolean;
  register: (name: string, email: string, pw: string, role: Exclude<Role, "ADMIN">) => Promise<Res>;
  signin: (email: string, pw: string) => Promise<Res>;
  addAccount: (email: string, pw: string) => Promise<Res>;
  switchAccount: (id: string) => Promise<Res>;
  removeSavedAccount: (id: string) => void;
  logout: () => Promise<void>;
  update: (name: string, email: string) => Promise<string | null>;
  changePassword: (oldPw: string, newPw: string) => Promise<string | null>;
  remove: (pw: string) => Promise<string | null>;
};
const none = async () => ({ error: null, role: null } as Res);
const AuthCtx = createContext<Ctx>({
  user: null,
  accounts: [],
  ready: false,
  register: none,
  signin: none,
  addAccount: none,
  switchAccount: none,
  removeSavedAccount: () => {},
  logout: async () => {},
  update: async () => null,
  changePassword: async () => null,
  remove: async () => null,
});
export const useAuth = () => useContext(AuthCtx);

async function loadProfile(id: string, email: string): Promise<User | null> {
  return loadProfileWithClient(supabase(), id, email);
}

async function loadProfileWithClient(client: SupabaseClient, id: string, email: string): Promise<User | null> {
  const { data, error } = await client
    .from("profiles")
    .select("id, name, email, role, banned")
    .eq("id", id)
    .single();
  if (error || !data) return null;
  return { ...data, email: data.email || email } as User;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [accounts, setAccounts] = useState<SavedAccount[]>([]);
  const [ready, setReady] = useState(!hasSupabaseConfig);
  const authSyncVersion = useRef(0);

  const remember = (session: Session, profile: User) => {
    const entries = readStoredAccounts();
    const account: StoredAccount = {
      id: profile.id,
      name: profile.name,
      email: profile.email,
      role: profile.role,
      accessToken: session.access_token,
      refreshToken: session.refresh_token,
    };
    const next = [account, ...entries.filter((x) => x.id !== profile.id)];
    writeStoredAccounts(next);
    setAccounts(publicAccounts(next));
  };

  const removeSavedAccount = (id: string) => {
    const next = readStoredAccounts().filter((x) => x.id !== id);
    writeStoredAccounts(next);
    setAccounts(publicAccounts(next));
  };

  useEffect(() => {
    let active = true;
    if (!hasSupabaseConfig) return () => { active = false; };
    const client = supabase();
    const sync = async (session: Session | null) => {
      const version = ++authSyncVersion.current;
      if (!session?.user) {
        if (active && version === authSyncVersion.current) setUser(null);
        return;
      }
      try {
        const p = await loadProfileWithClient(client, session.user.id, session.user.email ?? "");
        const { data: current } = await client.auth.getSession();
        const stillCurrent = current.session?.user.id === session.user.id;
        if (!active || version !== authSyncVersion.current || !stillCurrent) return;
        if (p && !p.banned) {
          remember(current.session!, p);
          setUser(p);
        } else {
          setUser(null);
        }
      } catch {
        if (active && version === authSyncVersion.current) setUser(null);
      }
    };
    const timeout = window.setTimeout(() => { if (active) setReady(true); }, 7000);
    const { data: sub } = client.auth.onAuthStateChange((_e, session) => { void sync(session); });
    client.auth.getSession()
      .then(({ data }) => sync(data.session))
      .catch(() => { if (active) setUser(null); })
      .finally(() => { window.clearTimeout(timeout); if (active) setReady(true); });
    return () => { active = false; window.clearTimeout(timeout); sub.subscription.unsubscribe(); };
  }, []);

  const register: Ctx["register"] = async (name, email, pw, role) => {
    if (!hasSupabaseConfig) return { error: "Supabase конфигурациясын .env.local файлына енгізіп, серверді қайта іске қосыңыз.", role: null };
    if (!pwOk(pw)) return { error: "Құпиясөз талапқа сай емес|Пароль не соответствует требованиям|Password does not meet the rules", role: null };
    const { error } = await supabase().auth.signUp({
      email,
      password: pw,
      options: { data: { name, role } },
    });
    if (error) {
      const dup = /already|registered/i.test(error.message);
      return { error: dup ? E_MAIL : error.message, role: null };
    }
    return { error: null, role };
  };

  const signin: Ctx["signin"] = async (email, pw) => {
  if (!hasSupabaseConfig) return { error: "Supabase конфигурациясын .env.local файлына енгізіп, серверді қайта іске қосыңыз.", role: null };
  const { data, error } = await supabase().auth.signInWithPassword({ email, password: pw });
  if (error) return { error: error.message, role: null };
  if (!data.user) return { error: E_WRONG, role: null };
  const p = await loadProfile(data.user.id, email);
  if (!p) return { error: "Профиль табылмады", role: null };
  if (p.banned) {
    await supabase().auth.signOut();
    return { error: E_BANNED, role: null };
  }
  setUser(p);
  return { error: null, role: p.role };
};

  const addAccount: Ctx["addAccount"] = async (email, pw) => {
    if (!hasSupabaseConfig) return { error: "Supabase конфигурациясын .env.local файлына енгізіп, серверді қайта іске қосыңыз.", role: null };
    const client = createTemporaryAuthClient();
    const { data, error } = await client.auth.signInWithPassword({ email, password: pw });
    if (error) return { error: error.message, role: null };
    if (!data.session || !data.user) return { error: E_WRONG, role: null };
    const profile = await loadProfileWithClient(client, data.user.id, data.user.email ?? email);
    if (!profile) return { error: "Профиль табылмады", role: null };
    if (profile.banned) return { error: E_BANNED, role: null };
    remember(data.session, profile);
    return { error: null, role: profile.role };
  };

  const switchAccount: Ctx["switchAccount"] = async (id) => {
    const target = readStoredAccounts().find((x) => x.id === id);
    if (!target) return { error: "Бұл аккаунт осы құрылғыда сақталмаған", role: null };
    const client = supabase();
    const { data: current } = await client.auth.getSession();
    if (current.session && user?.id === current.session.user.id) remember(current.session, user);
    const { data, error } = await client.auth.setSession({
      access_token: target.accessToken,
      refresh_token: target.refreshToken,
    });
    if (error || !data.session) {
      removeSavedAccount(id);
      return { error: error?.message ?? E_WRONG, role: null };
    }
    const profile = await loadProfileWithClient(client, data.session.user.id, data.session.user.email ?? target.email);
    const { data: latest } = await client.auth.getSession();
    if (latest.session?.user.id !== target.id) return { error: "Аккаунт ауысып кетті. Қажетті аккаунтты қайта таңдаңыз.", role: null };
    if (!profile || profile.banned) {
      removeSavedAccount(id);
      await client.auth.signOut({ scope: "local" });
      setUser(null);
      return { error: profile?.banned ? E_BANNED : "Профиль табылмады", role: null };
    }
    remember(data.session, profile);
    setUser(profile);
    return { error: null, role: profile.role };
  };

  const logout = async () => {
    await supabase().auth.signOut({ scope: "local" });
    writeStoredAccounts([]);
    setAccounts([]);
    setUser(null);
  };

  const update: Ctx["update"] = async (name, email) => {
    const client = supabase();
    const { error: pErr } = await client.from("profiles").update({ name }).eq("id", user?.id ?? "");
    if (pErr) return pErr.message;
    if (email !== user?.email) {
      const { error: eErr } = await client.auth.updateUser({ email });
      if (eErr) return eErr.message;
    }
    setUser((u) => (u ? { ...u, name, email } : u));
    return null;
  };

  const changePassword: Ctx["changePassword"] = async (oldPw, newPw) => {
    if (!pwOk(newPw)) return "Құпиясөз талапқа сай емес|Пароль не соответствует требованиям|Password does not meet the rules";
    const client = supabase();
    if (!user) return E_WRONG;
    const check = await client.auth.signInWithPassword({ email: user.email, password: oldPw });
    if (check.error) return "Ескі құпиясөз қате|Старый пароль неверный|Old password is wrong";
    const { error } = await client.auth.updateUser({ password: newPw });
    return error ? error.message : null;
  };

  const remove: Ctx["remove"] = async (pw) => {
    if (!user) return E_WRONG;
    const check = await supabase().auth.signInWithPassword({ email: user.email, password: pw });
    if (check.error) return "Құпиясөз қате|Неверный пароль|Wrong password";
    const { error } = await supabase().rpc("delete_own_account");
    if (error) return error.message;
    await logout();
    return null;
  };

  return (
    <AuthCtx.Provider value={{ user, accounts, ready, register, signin, addAccount, switchAccount, removeSavedAccount, logout, update, changePassword, remove }}>
      {children}
    </AuthCtx.Provider>
  );
}
