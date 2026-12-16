import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import { auth } from "@/lib/auth";
import { getDashboardPath } from "@/lib/dashboard";

export const metadata: Metadata = { title: "Log in" };

export default async function LoginPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect(getDashboardPath(session.user.role as string));

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to reach your purchases, downloads and dashboard."
      footer={
        <>
          New to PixelMart?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {/* useSearchParams needs a suspense boundary for the production build */}
      <Suspense fallback={null}>
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}