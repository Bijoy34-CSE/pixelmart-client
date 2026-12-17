import { redirect } from "next/navigation";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { getServerSession } from "@/lib/session";
import type { UserRole } from "@/types/user";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (!session) redirect("/login?redirect=/dashboard");
  if (session.user.status === "blocked") redirect("/unauthorized");

  const user = {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: session.user.role as UserRole,
  };

  return <DashboardShell user={user}>{children}</DashboardShell>;
}