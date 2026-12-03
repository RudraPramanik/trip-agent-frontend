"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import type {
  DestinationOut,
  DestinationResolveOut,
} from "@/lib/api/destinations";
import { MapPin } from "lucide-react";
import {
  uniqByDestinationId,
  type ResolveFailureKind,
} from "./resolve-helpers";

type ResolveResultsProps = {
  enabled: boolean;
  data: DestinationResolveOut | undefined;
  isFetching: boolean;
  isError: boolean;
  failureKind?: ResolveFailureKind | null;
  onRetry: () => void;
  /** Pathname that receives `?destination=` — home `/` or explore `/explore`. */
  resultPath?: string;
};

function selectHref(resultPath: string, destination: DestinationOut): string {
  const path = resultPath.trim() || "/";
  const params = new URLSearchParams();
  params.set("destination", destination.id);
  const place = destination.display_name.trim();
  if (place) {
    params.set("place", place);
  }
  return `${path}?${params.toString()}`;
}

function DestinationRow({
  destination,
  resultPath,
  hint,
}: {
  destination: DestinationOut;
  resultPath: string;
  hint?: string;
}) {
  const router = useRouter();

  return (
    <button
      type="button"
      className="flex w-full items-start gap-3 rounded-xl border bg-card px-3 py-3 text-left text-sm shadow-sm transition-colors hover:bg-muted/60"
      onClick={() => {
        router.replace(selectHref(resultPath, destination));
      }}
    >
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <MapPin className="size-4" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="font-medium">{destination.display_name}</span>
        {destination.country ? (
          <span className="text-xs text-muted-foreground">
            {destination.country}
          </span>
        ) : null}
        {hint ? (
          <span className="text-xs text-muted-foreground">{hint}</span>
        ) : null}
      </span>
    </button>
  );
}

function HubChips({
  hubs,
  resultPath,
}: {
  hubs: DestinationOut[];
  resultPath: string;
}) {
  const router = useRouter();
  const unique = uniqByDestinationId(hubs);

  return (
    <ul className="flex flex-wrap gap-2">
      {unique.map((hub) => (
        <li key={hub.id}>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="h-auto max-w-full rounded-full px-3 py-1.5 text-left whitespace-normal"
            onClick={() => {
              router.replace(selectHref(resultPath, hub));
            }}
          >
            <span className="font-medium">{hub.display_name}</span>
            {hub.country ? (
              <span className="ml-1.5 font-normal text-muted-foreground">
                {hub.country}
              </span>
            ) : null}
          </Button>
        </li>
      ))}
    </ul>
  );
}

export function ResolveResults({
  enabled,
  data,
  isFetching,
  isError,
  failureKind = null,
  onRetry,
  resultPath = "/",
}: ResolveResultsProps) {
  if (!enabled) {
    return null;
  }

  if (isError) {
    if (failureKind === "rate_limited") {
      return (
        <p className="text-sm text-muted-foreground">
          Too many searches. Wait a moment, then try a shorter query.
        </p>
      );
    }
    if (failureKind === "not_found") {
      return (
        <p className="text-sm text-muted-foreground">
          No place matched that spelling. Edit the search and try again.
        </p>
      );
    }
    return (
      <div className="flex flex-col gap-2 text-sm">
        <p className="text-muted-foreground">
          Couldn’t resolve that place. Try again.
        </p>
        <Button type="button" size="sm" variant="outline" onClick={onRetry}>
          Retry
        </Button>
      </div>
    );
  }

  if (isFetching && data === undefined) {
    return <p className="text-sm text-muted-foreground">Resolving…</p>;
  }

  if (!data) {
    return null;
  }

  const path = resultPath.trim() || "/";
  const message = data.message?.trim() || null;

  if (data.kind === "destination") {
    const destination = data.destination ?? null;
    if (!destination) {
      return (
        <p className="text-sm text-muted-foreground">
          {message ?? "No destinations match"}
        </p>
      );
    }
    return (
      <div className="flex flex-col gap-2">
        {message ? (
          <p className="text-xs text-muted-foreground">{message}</p>
        ) : null}
        <ul className="flex flex-col gap-2">
          <li>
            <DestinationRow destination={destination} resultPath={path} />
          </li>
        </ul>
      </div>
    );
  }

  if (data.kind === "hubs") {
    const hubs = uniqByDestinationId(data.hubs ?? []);
    if (hubs.length === 0) {
      return (
        <p className="text-sm text-muted-foreground">
          {message ?? "No hub cities found for that region"}
        </p>
      );
    }
    return (
      <div className="flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">
          {message ??
            "That area is too large for one plan — pick a hub city to start from."}
        </p>
        <HubChips hubs={hubs} resultPath={path} />
      </div>
    );
  }

  const candidates = uniqByDestinationId(data.candidates ?? []);
  if (candidates.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {message ?? "No destinations match"}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-muted-foreground">
        {message ?? "Several places match — pick one."}
      </p>
      <ul className="flex flex-col gap-2">
        {candidates.map((destination) => (
          <li key={destination.id}>
            <DestinationRow destination={destination} resultPath={path} />
          </li>
        ))}
      </ul>
    </div>
  );
}
