import { redirect } from "next/navigation";

/** Old application notifications link to the vacancy; show its incoming applications. */
export default async function EmployerVacancyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/employer/applications?vacancyId=${encodeURIComponent(id)}`);
}
