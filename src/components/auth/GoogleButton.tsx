"use client";

import { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";

type GoogleButtonProps = {
  label?: string;
  redirectTo?: string | null;
};

export default function GoogleButton({ label = "Continue with Google", redirectTo }: GoogleButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    const callbackURL = redirectTo
      ? `/auth/continue?redirect=${encodeURIComponent(redirectTo)}`
      : "/auth/continue";

    const { error } = await signIn.social({
      provider: "google",
      callbackURL,
      errorCallbackURL: "/login?error=google",
    });

    // on success the browser leaves the page, so we only land here on failure
    if (error) {
      toast.error(error.message ?? "Google sign-in failed");
      setLoading(false);
    }
  };

  return (
    <Button type="button" variant="outline" size="lg" className="w-full" disabled={loading} onClick={handleClick}>
      {loading ? <Loader2 className="animate-spin" /> : <FcGoogle className="size-5" />}
      {label}
    </Button>
  );
}