"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Map, Route } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/", label: "Plan", match: (path: string) => path === "/", icon: Map },
  {
    href: "/explore",
    label: "Explore",
    match: (path: string) => path === "/explore" || path.startsWith("/explore/"),
    icon: Compass,
  },
  {
    href: "/trips",
    label: "Trips",
    match: (path: string) => path.startsWith("/trips"),
    icon: Route,
  },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/90 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto flex h-14 max-w-6xl items-stretch justify-around px-2">
        {items.map((item) => {
          const active = mounted ? item.match(pathname) : false;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors",
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-5" aria-hidden />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
