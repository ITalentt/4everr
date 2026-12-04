"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { checkPassword, pwOk } from "@/lib/auth";
import { supabase } from "@/lib/supabase/client";
import { useI18n } from "@/lib/i18n";

export default function ResetPasswordPage() {
  const { t } = useI18n();
  const [ready, setReady] = useState(false);
  const [valid, setValid] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [updated, setUpdated] = useState(false);
  const [busy, setBusy] = useState(false);
  const rules = checkPassword(password);

  useEffect(() => {
    const client = supabase();
    let active = true;
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" && active) {
        setValid(Boolean(session));
        setReady(true);
      }
    });
    client.auth.getSession()
      .then(({ data }) => {
        if (active) {
          setValid(Boolean(data.session));
          setReady(true);
        }
      })
      .catch(() => { if (active) setReady(true); });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!valid) {
      setError(t("Қалпына келтіру сілтемесі жарамсыз немесе мерзімі өткен.|Ссылка для восстановления недействительна или истекла.|This recovery link is invalid or expired."));
      return;
    }
    if (!pwOk(password)) {
      setError(t("Құпиясөзде кемінде 6 таңба, әріп, сан және арнайы таңба болуы керек.|Пароль должен содержать не менее 6 символов, букву, цифру и спецсимвол.|Use at least 6 characters, including a letter, number, and symbol."));
      return;
    }
    if (password !== confirmation) {
      setError(t("Құпиясөздер сәйкес емес.|Пароли не совпадают.|Passwords do not match."));
      return;
    }

    setBusy(true);
    try {
      const { error: updateError } = await supabase().auth.updateUser({ password });
      if (updateError) setError(updateError.message);
      else {
        await supabase().auth.signOut();
        setUpdated(true);
      }
    } catch (updateError) {
      setError((updateError as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!ready) {
    return <p className="mx-auto max-w-lg text-mute">{t("Сілтеме тексерілуде...|Проверяем ссылку...|Checking recovery link...")}</p>;
  }

  if (updated) {
    return (
      <div className="card mx-auto grid max-w-lg gap-4 p-6">
        <h1 className="text-2xl font-bold">{t("Құпиясөз жаңартылды|Пароль обновлён|Password updated")}</h1>
        <p className="text-mute">{t("Енді жаңа құпиясөзбен жүйеге кіре аласыз.|Теперь можно войти с новым паролем.|You can now sign in with your new password.")}</p>
        <Link href="/start" className="btn btn-p w-fit">{t("Кіру|Войти|Sign in")}</Link>
      </div>
    );
  }

  if (!valid) {
    return (
      <div className="card mx-auto grid max-w-lg gap-4 p-6">
        <h1 className="text-2xl font-bold">{t("Сілтеме жарамсыз|Ссылка недействительна|Link is invalid")}</h1>
        <p className="text-mute">{t("Қалпына келтіру сілтемесінің мерзімі өткен болуы мүмкін. Жаңасын сұратыңыз.|Срок действия ссылки мог истечь. Запросите новую.|The recovery link may have expired. Request a new one.")}</p>
        <Link href="/forgot-password" className="btn btn-p w-fit">{t("Жаңа сілтеме сұрау|Запросить новую ссылку|Request a new link")}</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card mx-auto grid max-w-lg gap-4 p-6">
      <div>
        <h1 className="text-2xl font-bold">{t("Жаңа құпиясөз орнату|Установить новый пароль|Set a new password")}</h1>
        <p className="mt-2 text-sm text-mute">{t("Жаңа құпиясөзді екі рет енгізіңіз.|Введите новый пароль дважды.|Enter your new password twice.")}</p>
      </div>
      <label className="grid gap-1 text-sm font-semibold">
        {t("Жаңа құпиясөз|Новый пароль|New password")}
        <input className="inp" type="password" autoComplete="new-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
      </label>
      <ul className="grid gap-1 text-xs text-mute sm:grid-cols-2">
        <li className={rules.len ? "text-brand" : ""}>{rules.len ? "✓" : "•"} {t("Кемінде 6 таңба|Минимум 6 символов|At least 6 characters")}</li>
        <li className={rules.letter ? "text-brand" : ""}>{rules.letter ? "✓" : "•"} {t("Әріп|Буква|A letter")}</li>
        <li className={rules.digit ? "text-brand" : ""}>{rules.digit ? "✓" : "•"} {t("Сан|Цифра|A number")}</li>
        <li className={rules.symbol ? "text-brand" : ""}>{rules.symbol ? "✓" : "•"} {t("Арнайы таңба|Спецсимвол|A symbol")}</li>
      </ul>
      <label className="grid gap-1 text-sm font-semibold">
        {t("Құпиясөзді растаңыз|Повторите пароль|Confirm password")}
        <input className="inp" type="password" autoComplete="new-password" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} />
      </label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <button type="submit" disabled={busy || !pwOk(password) || password !== confirmation} className="btn btn-p">
        {busy ? t("Сақталуда...|Сохранение...|Saving...") : t("Жаңа құпиясөзді сақтау|Сохранить пароль|Save new password")}
      </button>
    </form>
  );
}