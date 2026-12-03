import { getJson, sendJson } from "@/lib/api/client";
import type { components, paths } from "@/types/generated/api";

const SEARCH_PATH = "/api/v1/destinations/search" satisfies keyof paths;
const RESOLVE_PATH = "/api/v1/destinations/resolve" satisfies keyof paths;
const READINESS_PATH =
  "/api/v1/destinations/{destination_id}/readiness" satisfies keyof paths;
const PREPARE_PATH =
  "/api/v1/destinations/{destination_id}/prepare" satisfies keyof paths;
const MEDIA_PATH =
  "/api/v1/destinations/{destination_id}/media" satisfies keyof paths;

export type DestinationOut = components["schemas"]["DestinationOut"];
export type DestinationMediaOut = components["schemas"]["DestinationMediaOut"];
export type DestinationResolveOut =
  components["schemas"]["DestinationResolveOut"];
export type DestinationReadinessOut =
  components["schemas"]["DestinationReadinessOut"];
export type DestinationPrepareOut =
  components["schemas"]["DestinationPrepareOut"];

export function searchDestinations(
  q: string,
  signal?: AbortSignal,
): Promise<DestinationOut[]> {
  return getJson<DestinationOut[]>(
    `${SEARCH_PATH}?q=${encodeURIComponent(q)}`,
    { signal, parse: "api" },
  );
}

export function resolveDestination(
  q: string,
  signal?: AbortSignal,
): Promise<DestinationResolveOut> {
  return getJson<DestinationResolveOut>(
    `${RESOLVE_PATH}?q=${encodeURIComponent(q)}`,
    { signal, parse: "api" },
  );
}

export function getDestinationReadiness(
  destinationId: string,
  signal?: AbortSignal,
): Promise<DestinationReadinessOut> {
  const path = READINESS_PATH.replace(
    "{destination_id}",
    encodeURIComponent(destinationId),
  );
  return getJson<DestinationReadinessOut>(path, { signal, parse: "api" });
}

/** One credited area photo for a destination. Optional: empty `items` is a normal answer. */
export function getDestinationMedia(
  destinationId: string,
  signal?: AbortSignal,
): Promise<DestinationMediaOut> {
  const path = MEDIA_PATH.replace(
    "{destination_id}",
    encodeURIComponent(destinationId),
  );
  return getJson<DestinationMediaOut>(path, { signal, parse: "api" });
}

export function prepareDestination(
  destinationId: string,
  signal?: AbortSignal,
): Promise<DestinationPrepareOut> {
  const path = PREPARE_PATH.replace(
    "{destination_id}",
    encodeURIComponent(destinationId),
  );
  return sendJson<DestinationPrepareOut>(path, {
    method: "POST",
    signal,
    parse: "api",
  });
}
