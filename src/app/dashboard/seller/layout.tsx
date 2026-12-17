import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/session";

// only approved sellers have the seller role, so pending/rejected applicants never get in
export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession();
  if (session?.user.role !== "seller") redirect("/unauthorized");
  return children;
}