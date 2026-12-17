import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";

export default async function BuyerLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (session?.user.role !== "buyer") redirect("/unauthorized");
  return children;
}