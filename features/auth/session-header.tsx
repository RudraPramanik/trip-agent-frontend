"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SessionChip } from "./session-chip";
import { startGoogleLogin } from "./start-login";
import { useAuthMe } from "./use-auth-me";
import { useLogout } from "./use-logout";

const navLinkClass =
  "rounded-md px-2.5 py-1.5 text-sm text-muted-foreground/90 transition-colors hover:bg-muted/80 hover:text-foreground";

export function SessionHeader() {
  const { is_guest } = useAuthMe();
  const logoutMutation = useLogout();
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <header className="border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl"
        >
          Wandr
        </Link>
        <nav className="flex flex-wrap items-center gap-0.5" aria-label="Primary">
          <Link
            href="/#destination-search"
            className={cn(
              navLinkClass,
              pathname === "/" && "bg-muted text-foreground",
            )}
          >
            Search
          </Link>
          <Link
            href="/explore"
            className={cn(
              navLinkClass,
              pathname === "/explore" && "bg-muted text-foreground",
            )}
          >
            Explore
          </Link>
          <Link
            href="/trips"
            className={cn(
              navLinkClass,
              pathname.startsWith("/trips") && "bg-muted text-foreground",
            )}
          >
            Trips
          </Link>
        </nav>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {mounted ? (
            <>
              <SessionChip />
              {is_guest ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="text-muted-foreground hover:text-foreground"
                  onClick={startGoogleLogin}
                >
                  Login
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-foreground"
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                >
                  Logout
                </Button>
              )}
            </>
          ) : (
            <span className="text-xs text-muted-foreground">…</span>
          )}
        </div>
      </div>
    </header>
  );
}
