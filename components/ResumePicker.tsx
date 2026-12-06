"use client";

import { useI18n } from "@/lib/i18n";
import type { ResumeRow } from "@/lib/userdata";

type Props = {
  resumes: ResumeRow[];
  value: string;
  onChange: (id: string) => void;
};

export default function ResumePicker({
  resumes,
  value,
  onChange,
}: Props) {
  const { t } = useI18n();
  if (resumes.length === 0) {
    return <p>{t("Өтінім жібермес бұрын резюме жасаңыз.|Создайте резюме перед отправкой заявки.|Create a resume before applying.")}</p>;
  }

  return (
    <fieldset className="grid gap-2">
      <legend className="font-semibold">{t("Қай резюмені жібересіз?|Какое резюме отправить?|Which resume would you like to send?")}</legend>

      {resumes.map((resume) => (
        <label
          key={resume.id}
          className="flex cursor-pointer items-center gap-3 rounded-xl border border-line p-3"
        >
          <input
            type="radio"
            name="resume"
            value={resume.id}
            checked={value === resume.id}
            onChange={() => onChange(resume.id)}
          />
          <span>
            <strong>{resume.title}</strong>
            {resume.is_primary && (
              <small className="ml-2 text-brand">{t("Негізгі резюме|Основное резюме|Primary resume")}</small>
            )}
          </span>
        </label>
      ))}
    </fieldset>
  );
}
