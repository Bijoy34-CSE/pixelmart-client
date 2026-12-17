"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import GoogleButton from "./GoogleButton";
import AuthDivider from "./AuthDivider";
import { signIn } from "@/lib/auth-client";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";
import { getDashboardPath } from "@/lib/dashboard";

// only allow internal paths, otherwise ?redirect= could send people to another site
const isSafeRedirect = (path: string | null): path is string =>
  !!path && path.startsWith("/") && !path.startsWith("//");

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");
  const [showPassword, setShowPassword] = useState(false);

  // google redirects back here with ?error= when sign-in fails (e.g. blocked account)
  useEffect(() => {
    if (searchParams.get("error")) {
      toast.error("Google sign-in didn't go through. If your account is blocked, contact support.");
    }
  }, [searchParams]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginValues) => {
    const { data, error } = await signIn.email(values);

    if (error) {
      toast.error(error.message ?? "Invalid email or password");
      return;
    }

    const firstName = data.user.name.split(" ")[0];
    toast.success(`Welcome back, ${firstName}!`);

    const role = (data.user as { role?: string }).role;
    router.replace(isSafeRedirect(redirectTo) ? redirectTo : getDashboardPath(role));
    router.refresh();
  };

  return (
    <>
      <GoogleButton redirectTo={redirectTo} />
      <AuthDivider />

      <form
        noValidate
        onSubmit={handleSubmit(onSubmit, () => toast.error("Please fix the highlighted fields"))}
        className="space-y-5"
      >
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
            {...register("email")}
          />
          {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Your password"
              className="pr-10"
              aria-invalid={!!errors.password}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-10 place-items-center text-muted-foreground hover:text-ink"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" />}
          {isSubmitting ? "Logging in..." : "Log in"}
        </Button>
      </form>
    </>
  );
}