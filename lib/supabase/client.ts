import { createBrowserClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? "";
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? "";
export const hasSupabaseConfig = Boolean(
  projectUrl.startsWith("https://") && publicKey.length > 30 && !/placeholder|your[-_ ]/i.test(publicKey),
);

let client: SupabaseClient | null = null;
export const supabase = () => {
  if (!hasSupabaseConfig) {
    throw new Error("Supabase баптауы жоқ. .env.local файлына project URL мен anon public key қосып, серверді қайта іске қосыңыз.");
  }
  client ??= createBrowserClient(projectUrl, publicKey);
  return client;
};

/** A short-lived, memory-only client used to add another signed-in account
 * without replacing the account that is currently open in the app. */
export const createTemporaryAuthClient = () => {
  if (!hasSupabaseConfig) {
    throw new Error("Supabase баптауы жоқ. .env.local файлына project URL мен anon public key қосып, серверді қайта іске қосыңыз.");
  }
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
  return createClient(projectUrl, publicKey, {
    auth: {
      storage,
      storageKey: `4everr-add-account-${Date.now()}`,
      persistSession: true,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
};
