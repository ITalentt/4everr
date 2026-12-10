import { redirect } from "next/navigation";

/** Older notifications may link to an individual candidate application. */
export default function LegacyCandidateApplicationPage() {
  redirect("/profile/applications");
}
