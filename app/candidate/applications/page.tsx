import { redirect } from "next/navigation";

/** Keep links in older candidate notifications working after route consolidation. */
export default function LegacyCandidateApplicationsPage() {
  redirect("/profile/applications");
}
