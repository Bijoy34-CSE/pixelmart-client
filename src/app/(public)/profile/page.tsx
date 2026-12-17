import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDashboardPath } from "@/lib/dashboard";

export default async function ProfileRedirectPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?redirect=/profile");

  redirect(`${getDashboardPath(session.user.role as string)}/profile`);
}