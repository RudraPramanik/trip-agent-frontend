"use client";

import { useCallback, useEffect, useState } from "react";
import { SearchField } from "./search-field";
import { ResolveResults } from "./resolve-results";
import { useDestinationResolve } from "./use-destination-resolve";

const RATE_LIMIT_DISABLE_MS = 2000;

type DestinationSearchProps = {
  /** Pathname that receives `?destination=` after a hit is selected. */
  resultPath?: string;
};

export function DestinationSearch({
  resultPath = "/",
}: DestinationSearchProps) {
  const [q, setQ] = useState("");
  const resolve = useDestinationResolve(q);
  const [rateLimited, setRateLimited] = useState(false);

  const onQueryChange = useCallback((value: string) => {
    setQ(value);
  }, []);

  useEffect(() => {
    if (!resolve.isRateLimited) {
      return;
    }
    setRateLimited(true);
    const id = window.setTimeout(() => setRateLimited(false), RATE_LIMIT_DISABLE_MS);
    return () => window.clearTimeout(id);
  }, [resolve.isRateLimited]);

  return (
    <section
      id="destination-search"
      className="flex w-full max-w-xl flex-col gap-3"
    >
      <SearchField onQueryChange={onQueryChange} disabled={rateLimited} />
      <ResolveResults
        enabled={resolve.enabled}
        data={resolve.data}
        isFetching={resolve.isFetching}
        isError={resolve.isError}
        resultPath={resultPath}
        onRetry={() => {
          void resolve.refetch();
        }}
      />
    </section>
  );
}
