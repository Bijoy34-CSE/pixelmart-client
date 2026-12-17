import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { getDashboardPath } from "@/lib/dashboard";

// google sends people here after sign-in; we only know the role once the session exists
export default async function ContinuePage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const { redirect: target } = await searchParams;
  const isSafe = target?.startsWith("/") && !target.startsWith("//");

  redirect(isSafe ? target! : getDashboardPath(session.user.role as string));
}