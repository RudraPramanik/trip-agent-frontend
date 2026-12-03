"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SearchField } from "./search-field";
import { ResolveResults } from "./resolve-results";
import { resolveRateLimitCoolDownMs } from "./resolve-helpers";
import { useDestinationResolve } from "./use-destination-resolve";

type DestinationSearchProps = {
  /** Pathname that receives `?destination=` after a hit is selected. */
  resultPath?: string;
  /**
   * When set (home only), lock the field into a selected-place chip.
   * Explore must omit this so search stays typeable.
   */
  selectedDestinationId?: string;
  /** Display-only label from `?place=` — never the destination uuid. */
  placeLabel?: string;
  /**
   * Home-only draft from `?q=`. Explore omits this so a stray `q` does not prefill.
   * Applied only while no destination is selected.
   */
  draftQuery?: string;
};

export function DestinationSearch({
  resultPath = "/",
  selectedDestinationId,
  placeLabel,
  draftQuery,
}: DestinationSearchProps) {
  const router = useRouter();
  const selectedId = selectedDestinationId?.trim() ?? "";
  const isSelected = Boolean(selectedId);
  const [q, setQ] = useState("");
  const resolve = useDestinationResolve(isSelected ? "" : q);
  const [rateLimited, setRateLimited] = useState(false);
  const toastedRateLimitRef = useRef<string | null>(null);

  const onQueryChange = useCallback((value: string) => {
    setQ(value);
  }, []);

  useEffect(() => {
    if (isSelected) {
      setQ("");
    }
  }, [isSelected, selectedId]);

  useEffect(() => {
    if (!resolve.isRateLimited) {
      return;
    }
    const coolDownMs = resolveRateLimitCoolDownMs(resolve.error);
    const toastKey = `${resolve.debouncedQ}:${coolDownMs}`;
    if (toastedRateLimitRef.current !== toastKey) {
      toastedRateLimitRef.current = toastKey;
      toast.error("Too many searches. Wait a moment, then try again.");
    }
    setRateLimited(true);
    const id = window.setTimeout(() => setRateLimited(false), coolDownMs);
    return () => window.clearTimeout(id);
  }, [resolve.isRateLimited, resolve.error, resolve.debouncedQ]);

  function handleClear() {
    setQ("");
    const path = resultPath.trim() || "/";
    router.replace(path);
  }

  const chipLabel = placeLabel?.trim() || "Selected place";

  return (
    <section
      id="destination-search"
      className="flex w-full max-w-xl flex-col gap-3"
    >
      {isSelected ? (
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Destination
          </p>
          <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-card px-3 py-2.5 shadow-sm">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <MapPin className="size-4" />
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {chipLabel}
            </span>
            <Button
              type="button"
              size="icon-sm"
              variant="ghost"
              aria-label="Clear selected place"
              onClick={handleClear}
            >
              <X className="size-4" />
            </Button>
          </div>
        </div>
      ) : (
        <>
          <SearchField
            onQueryChange={onQueryChange}
            disabled={rateLimited}
            draftQuery={draftQuery?.trim() || undefined}
          />
          <ResolveResults
            enabled={resolve.enabled}
            data={resolve.data}
            isFetching={resolve.isFetching}
            isError={resolve.isError}
            failureKind={resolve.failureKind}
            resultPath={resultPath}
            onRetry={() => {
              void resolve.refetch();
            }}
          />
        </>
      )}
    </section>
  );
}
