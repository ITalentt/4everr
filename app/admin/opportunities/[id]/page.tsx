"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { FiSend } from "react-icons/fi";
import AdminLoading from "@/components/AdminLoading";
import AdminOpportunityFields, { type OpportunityFormState } from "@/components/AdminOpportunityFields";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  fetchAdminOpportunities,
  saveOpportunity,
  type OpportunityDraft,
} from "@/lib/opportunities";

const blankForm = (): OpportunityFormState => ({
  kind: "NEWS", status: "DRAFT", title_kk: "", title_ru: "", title_en: "",
  summary_kk: "", summary_ru: "", summary_en: "", organizer: "", city: "", format: "",
  starts_at: "", ends_at: "", registration_deadline: "", registration_url: "", source_url: "", tags: "",
});

const dateInput = (value: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
};
const dateValue = (value: string) => value ? new Date(value).toISOString() : null;

export default function AdminOpportunityEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const { t } = useI18n();
  const { user } = useAuth();
  const [form, setForm] = useState<OpportunityFormState>(blankForm);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isNew) return;
    let active = true;
    setLoading(true);
    fetchAdminOpportunities().then((items) => {
      if (!active) return;
      const item = items.find((entry) => entry.id === id);
      if (!item) {
        setError(t("Жарияланым табылмады.|Публикация не найдена.|Listing not found."));
      } else {
        setForm({
          kind: item.kind, status: item.status,
          title_kk: item.title_kk, title_ru: item.title_ru ?? "", title_en: item.title_en ?? "",
          summary_kk: item.summary_kk, summary_ru: item.summary_ru ?? "", summary_en: item.summary_en ?? "",
          organizer: item.organizer, city: item.city ?? "", format: item.format ?? "",
          starts_at: dateInput(item.starts_at), ends_at: dateInput(item.ends_at),
          registration_deadline: dateInput(item.registration_deadline), registration_url: item.registration_url,
          source_url: item.source_url ?? "", tags: item.tags.join(", "),
        });
      }
      setLoading(false);
    }).catch((cause) => {
      if (active) { setError((cause as Error).message); setLoading(false); }
    });
    return () => { active = false; };
  }, [id, isNew, t]);

  function set<K extends keyof OpportunityFormState>(key: K, value: OpportunityFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!user) return;
    if (!form.title_kk.trim() || !form.summary_kk.trim() || !form.organizer.trim()) {
      setError(t("Қазақша атау, сипаттама және ұйымдастырушыны толтырыңыз.|Заполните казахские название, описание и организатора.|Enter the Kazakh title, summary, and organizer."));
      return;
    }
    try {
      const registrationUrl = new URL(form.registration_url.trim());
      if (registrationUrl.protocol !== "https:") throw new Error("https");
      if (form.source_url.trim() && new URL(form.source_url.trim()).protocol !== "https:") throw new Error("https");
    } catch {
      setError(t("Тіркелу және дереккөз сілтемелерін https:// арқылы енгізіңіз.|Ссылки на регистрацию и источник должны начинаться с https://.|Registration and source links must start with https://."));
      return;
    }
    if (form.starts_at && form.ends_at && new Date(form.ends_at) < new Date(form.starts_at)) {
      setError(t("Аяқталу уақыты басталу уақытынан кейін болуы керек.|Окончание должно быть позже начала.|The end time must be after the start time."));
      return;
    }

    const draft: OpportunityDraft = {
      kind: form.kind, status: form.status,
      title_kk: form.title_kk.trim(), title_ru: form.title_ru.trim() || null, title_en: form.title_en.trim() || null,
      summary_kk: form.summary_kk.trim(), summary_ru: form.summary_ru.trim() || null, summary_en: form.summary_en.trim() || null,
      organizer: form.organizer.trim(), city: form.city.trim() || null, format: form.format || null,
      starts_at: dateValue(form.starts_at), ends_at: dateValue(form.ends_at),
      registration_deadline: dateValue(form.registration_deadline), registration_url: form.registration_url.trim(),
      source_url: form.source_url.trim() || null,
      tags: form.tags.split(",").map((tag) => tag.trim()).filter(Boolean), created_by: user.id,
    };
    setSaving(true);
    try {
      await saveOpportunity(draft, isNew ? undefined : id);
      router.push("/admin/opportunities");
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <AdminLoading />;
  return (
    <main className="mx-auto grid max-w-5xl gap-5">
      <Link href="/admin/opportunities" className="text-sm text-mute underline">‹ {t("Жарияланымдар тізіміне оралу|Вернуться к списку публикаций|Back to listings")}</Link>
      <header>
        <p className="text-sm font-semibold text-brand">{t("Қазақстандағы IT мүмкіндіктер|IT-возможности Казахстана|Kazakhstan IT opportunities")}</p>
        <h1 className="text-2xl font-bold">{t(isNew ? "Жаңа IT мүмкіндігін қосу|Добавить IT-возможность|Add an IT opportunity" : "Жарияланымды өңдеу|Редактировать публикацию|Edit listing")}</h1>
      </header>
      <form onSubmit={submit} className="card grid gap-4 p-5">
        <AdminOpportunityFields form={form} onChange={set} t={t} />
        {error && <p role="alert" className="rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-600">{error}</p>}
        <footer className="flex flex-wrap justify-end gap-2">
          <Link href="/admin/opportunities" className="btn btn-s">{t("Болдырмау|Отмена|Cancel")}</Link>
          <button className="btn btn-p" disabled={saving}><FiSend className="mr-1 inline" />{saving ? t("Сақталуда...|Сохранение...|Saving...") : t("Сақтау|Сохранить|Save")}</button>
        </footer>
      </form>
    </main>
  );
}
