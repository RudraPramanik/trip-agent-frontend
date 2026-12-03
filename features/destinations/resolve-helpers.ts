export type ResolveFailureKind = "not_found" | "rate_limited" | "other";

export const RESOLVE_RATE_LIMIT_FALLBACK_MS = 10_000;

type ApiLike = {
  status?: number;
  code?: string;
  retryAfterSeconds?: number;
};

function asApiLike(error: unknown): ApiLike | null {
  if (error == null || typeof error !== "object") {
    return null;
  }
  return error as ApiLike;
}

export function classifyResolveError(error: unknown): ResolveFailureKind | null {
  if (error == null) {
    return null;
  }
  const api = asApiLike(error);
  if (
    api != null &&
    (api.status === 429 || api.code === "rate_limit_exceeded")
  ) {
    return "rate_limited";
  }
  if (api != null && api.status === 404) {
    return "not_found";
  }
  return "other";
}

/** TanStack Query retry: skip 404/429; allow one retry for other failures. */
export function shouldRetryResolveFailure(
  failureCount: number,
  error: unknown,
): boolean {
  const kind = classifyResolveError(error);
  if (kind === "not_found" || kind === "rate_limited") {
    return false;
  }
  return failureCount < 1;
}

export function resolveRateLimitCoolDownMs(error: unknown): number {
  const api = asApiLike(error);
  if (
    api != null &&
    typeof api.retryAfterSeconds === "number" &&
    Number.isFinite(api.retryAfterSeconds) &&
    api.retryAfterSeconds >= 0
  ) {
    return Math.max(0, api.retryAfterSeconds) * 1000;
  }
  return RESOLVE_RATE_LIMIT_FALLBACK_MS;
}

export function uniqByDestinationId<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) {
      continue;
    }
    seen.add(item.id);
    out.push(item);
  }
  return out;
}
