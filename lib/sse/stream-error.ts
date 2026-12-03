export const GENERATION_CAPACITY_REACHED = "generation_capacity_reached";

export function formatCapacityReachedCopy(
  retryAfterSeconds?: unknown,
): string {
  const seconds = normalizeRetryAfterSeconds(retryAfterSeconds);
  if (seconds == null) {
    return "Trip generation is temporarily at capacity. Please try again later.";
  }
  return `Trip generation is temporarily at capacity. Please try again ${formatRetryWait(seconds)}.`;
}

function normalizeRetryAfterSeconds(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value) && value >= 1) {
    return Math.floor(value);
  }
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    if (Number.isFinite(parsed) && parsed >= 1) {
      return Math.floor(parsed);
    }
  }
  return null;
}

function formatRetryWait(seconds: number): string {
  if (seconds < 120) {
    return "in about a minute";
  }
  const minutes = Math.round(seconds / 60);
  if (minutes < 90) {
    return `in about ${minutes} minutes`;
  }
  const hours = Math.round(seconds / 3600);
  if (hours <= 1) {
    return "in about an hour";
  }
  if (hours < 24) {
    return `in about ${hours} hours`;
  }
  return "later today";
}

export function parseStreamError(data: string): string {
  try {
    const parsed = JSON.parse(data) as Record<string, unknown>;
    if (parsed.code === GENERATION_CAPACITY_REACHED) {
      return formatCapacityReachedCopy(parsed.retry_after_seconds);
    }
    if (typeof parsed.message === "string" && parsed.message.trim()) {
      return parsed.message;
    }
    if (typeof parsed.code === "string" && parsed.code.trim()) {
      return parsed.code;
    }
  } catch {
    // fall through
  }
  return "Generation failed";
}
