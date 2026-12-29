"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { resetPassword } from "@/lib/auth/auth-client";
import { AuthShell } from "@/components/auth-shell";
import { FormError } from "@/components/form-error";
import { PasswordInput } from "@/components/password-input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

function ResetPasswordForm() {
  const token = useSearchParams().get("token");
  const router = useRouter();

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Better Auth sends expired links here without a token.
  if (!token) {
    return <FormError>This link is invalid or has expired.</FormError>;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setError("");
    setLoading(true);

    try {
      const result = await resetPassword({ newPassword: password, token });
      if (result.error) {
        setError(result.error.message ?? "We couldn't change your password.");
      } else {
        router.push("/sign-in");
      }
    } catch {
      setError("We couldn't change your password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && <FormError>{error}</FormError>}
      <div className="space-y-2">
        <Label htmlFor="password">New password</Label>
        <PasswordInput
          id="password"
          autoComplete="new-password"
          minLength={8}
          aria-describedby="password-hint"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <p id="password-hint" className="text-sm text-muted-foreground">
          Use at least 8 characters.
        </p>
      </div>
      <Button type="submit" disabled={loading} size="lg" className="w-full">
        {loading && <Loader2 className="animate-spin" />}
        {loading ? "Saving..." : "Save new password"}
      </Button>
    </form>
  );
}

export default function ResetPassword() {
  return (
    <AuthShell
      title="Choose a new password"
      description="You'll use it the next time you sign in."
      footer={
        <Link
          href="/forgot-password"
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          Send a new link
        </Link>
      }
    >
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
