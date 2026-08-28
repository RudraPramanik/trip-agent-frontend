"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { PageFrame } from "@/components/layout";
import { startGoogleLogin } from "@/features/auth";
import { cn } from "@/lib/utils";

const REASON_COPY: Record<string, string> = {
  access_denied: "Google sign-in was cancelled.",
  oauth_failed: "We could not complete Google sign-in. Try again in a moment.",
};

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason") ?? "oauth_failed";
  const message =
    REASON_COPY[reason] ??
    "Something went wrong during sign-in. Guest browsing still works.";

  return (
    <PageFrame className="max-w-lg gap-4 pb-16">
      <h1 className="font-heading text-2xl font-semibold">Sign-in did not finish</h1>
      <p className="text-muted-foreground">{message}</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={startGoogleLogin}>
          Try Login again
        </Button>
        <Link href="/" className={cn(buttonVariants({ variant: "outline" }))}>
          Continue as guest
        </Link>
      </div>
    </PageFrame>
  );
}

function AuthErrorFallback() {
  return (
    <PageFrame className="max-w-lg gap-4 pb-16">
      <h1 className="font-heading text-2xl font-semibold">Sign-in did not finish</h1>
      <p className="text-muted-foreground">Loading…</p>
    </PageFrame>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<AuthErrorFallback />}>
      <AuthErrorContent />
    </Suspense>
  );
}
