import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";

// the server checks the role on every admin API call too; this just keeps others off the pages
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (session?.user.role !== "admin") redirect("/unauthorized");
  return children;
}