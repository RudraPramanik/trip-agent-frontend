import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { BottomNav } from "./bottom-nav";

type SiteShellProps = {
  header: ReactNode;
  children: ReactNode;
};

export function SiteShell({ header, children }: SiteShellProps) {
  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-40">{header}</div>
      <div className="flex flex-1 flex-col pb-[calc(3.5rem+env(safe-area-inset-bottom))] md:pb-0">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}

type PageFrameProps = {
  children: ReactNode;
  className?: string;
  width?: "narrow" | "wide" | "full";
  /** Dense padding for feed-first surfaces like Explore. */
  density?: "default" | "dense";
};

export function PageFrame({
  children,
  className,
  width = "wide",
  density = "default",
}: PageFrameProps) {
  const widthClass =
    width === "full"
      ? "max-w-none px-0"
      : width === "narrow"
        ? "max-w-2xl"
        : "max-w-6xl";

  return (
    <main
      className={cn(
        "mx-auto flex w-full flex-1 flex-col px-4 sm:px-6 lg:px-8",
        density === "dense" ? "py-4 sm:py-5" : "py-8",
        widthClass,
        className,
      )}
    >
      {children}
    </main>
  );
}
