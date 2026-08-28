"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { PageFrame } from "@/components/layout";
import { startGoogleLogin } from "@/features/auth";

const REASON_COPY: Record<string, string> = {
  access_denied: "Google sign-in was cancelled.",
  oauth_failed: "We could not complete Google sign-in. Try again in a moment.",
};

export default function AuthErrorPage() {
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
        <Button type="button" asChild variant="outline">
          <Link href="/">Continue as guest</Link>
        </Button>
      </div>
    </PageFrame>
  );
}
