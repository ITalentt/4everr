"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";

export default function ForgotPasswordPage() {
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const redirect = new URL("/auth/callback", window.location.origin);
      redirect.searchParams.set("next", "/reset-password");
      const { error: requestError } = await supabase().auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirect.toString(),
      });
      if (requestError) setError(requestError.message);
      else setSent(true);
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-lg gap-5">
      <div>
        <h1 className="text-2xl font-bold">{t("Құпиясөзді қалпына келтіру|Восстановление пароля|Reset your password")}</h1>
        <p className="mt-2 text-sm text-mute">{t("Аккаунтыңыздың email мекенжайын енгізіңіз. Қалпына келтіру сілтемесін жібереміз.|Введите email аккаунта — мы отправим ссылку для восстановления.|Enter your account email and we’ll send a recovery link.")}</p>
      </div>

      {sent ? (
        <div className="card grid gap-3 p-5" role="status">
          <p>{t("Егер осы email тіркелген болса, оған қалпына келтіру сілтемесі жіберілді.|Если этот email зарегистрирован, на него отправлена ссылка для восстановления.|If an account uses this email, a recovery link has been sent.")}</p>
          <p className="text-sm text-mute">{email}</p>
          <Link href="/start" className="btn btn-p w-fit">{t("Кіруге қайту|Вернуться ко входу|Back to sign in")}</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="card grid gap-4 p-5">
          <label className="grid gap-1 text-sm font-semibold">
            Email
            <input className="inp" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
          {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={busy} className="btn btn-p">
            {busy ? t("Жіберілуде...|Отправка...|Sending...") : t("Қалпына келтіру сілтемесін жіберу|Отправить ссылку|Send recovery link")}
          </button>
          <Link href="/start" className="text-sm text-brand hover:underline">{t("Кіруге қайту|Вернуться ко входу|Back to sign in")}</Link>
        </form>
      )}
    </div>
  );
}