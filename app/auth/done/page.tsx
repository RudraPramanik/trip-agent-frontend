"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PageFrame } from "@/components/layout";
import { useAuthMe } from "@/features/auth";

export default function AuthDonePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { is_guest, user, isPending, isError, refetch } = useAuthMe();

  useEffect(() => {
    void queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  }, [queryClient]);

  useEffect(() => {
    if (isPending || isError || is_guest) {
      return;
    }
    const timer = window.setTimeout(() => {
      router.replace("/trips");
    }, 800);
    return () => window.clearTimeout(timer);
  }, [isPending, isError, is_guest, router]);

  return (
    <PageFrame className="max-w-lg gap-4 pb-16">
      {isPending ? (
        <p className="text-muted-foreground">Signing you in…</p>
      ) : isError || is_guest ? (
        <div className="space-y-4">
          <p className="text-muted-foreground">
            We could not confirm your session. Your login cookie may not have
            been set — check that the API URL matches your browser origin
            family (use <code className="text-sm">localhost</code> consistently,
            not mixed with <code className="text-sm">127.0.0.1</code>).
          </p>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
            <Link href="/" className={cn(buttonVariants({ variant: "ghost" }))}>
              Go home
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-semibold">Welcome back</h1>
          <p className="text-muted-foreground">
            Signed in as {user?.name ?? user?.email}. Taking you to your trips…
          </p>
        </div>
      )}
    </PageFrame>
  );
}
