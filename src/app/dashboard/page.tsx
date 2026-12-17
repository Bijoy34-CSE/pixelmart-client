import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";
import { getDashboardPath } from "@/lib/dashboard";

export default async function DashboardIndex() {
  const session = await getServerSession();
  redirect(getDashboardPath(session?.user.role as string));
}