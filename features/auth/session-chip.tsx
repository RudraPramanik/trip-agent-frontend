"use client";

import { Button } from "@/components/ui/button";
import { useAuthMe } from "./use-auth-me";

export function SessionChip() {
  const { is_guest, user, isPending, isError, refetch } = useAuthMe();

  const label = is_guest ? "Guest" : user?.name || user?.email || "User";

  return (
    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className="max-w-[9rem] truncate rounded-md bg-muted/70 px-2 py-1">
        {isPending ? "…" : label}
      </span>
      {isError ? (
        <Button type="button" variant="ghost" size="xs" onClick={refetch}>
          Reconnect
        </Button>
      ) : null}
    </div>
  );
}
