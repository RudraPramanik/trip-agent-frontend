/** Pure helpers for planner Idempotency-Key + run recovery. */

export const IDEMPOTENCY_KEY_HEADER = "Idempotency-Key";
export const IDEMPOTENCY_KEY_MAX_LEN = 128;

/** Terminal PlannerRun.status values from the API contract. */
export const TERMINAL_RUN_STATUSES = new Set([
  "completed",
  "partial",
  "degraded",
  "failed",
  "cancelled",
  "timed_out",
]);

export const RUN_POLL_MAX_ATTEMPTS = 12;
export const RUN_POLL_INTERVAL_MS = 2_500;
export const RUN_POLL_BUDGET_MS = 40_000;

export function createIdempotencyKey(
  randomUuid: () => string = () => crypto.randomUUID(),
): string {
  const key = randomUuid().trim();
  if (key.length < 1 || key.length > IDEMPOTENCY_KEY_MAX_LEN) {
    throw new Error("Idempotency-Key must be 1–128 characters");
  }
  return key;
}

export function parseRunIdFromSseData(data: string): string | null {
  try {
    const parsed = JSON.parse(data) as Record<string, unknown>;
    if (typeof parsed.run_id === "string" && parsed.run_id.trim()) {
      return parsed.run_id.trim();
    }
  } catch {
    // fall through
  }
  return null;
}

export function shouldRecoverRunAfterFailure(options: {
  aborted: boolean;
  runId: string | null;
}): boolean {
  return !options.aborted && Boolean(options.runId);
}

export function isTerminalRunStatus(status: string): boolean {
  return TERMINAL_RUN_STATUSES.has(status);
}

export type PlannerRunSnapshot = {
  run_id: string;
  status: string;
  failure_code?: string | null;
  trip_id?: string | null;
};

export type RunRecoveryOutcome =
  | { kind: "trip"; tripId: string; runId: string }
  | { kind: "error"; code: string; runId: string }
  | { kind: "exhausted"; runId: string }
  | { kind: "missing" };

export function mapRunToRecoveryOutcome(
  run: PlannerRunSnapshot | null,
): RunRecoveryOutcome {
  if (run == null) {
    return { kind: "missing" };
  }
  if (!isTerminalRunStatus(run.status)) {
    return { kind: "exhausted", runId: run.run_id };
  }
  const tripId =
    typeof run.trip_id === "string" && run.trip_id.trim()
      ? run.trip_id.trim()
      : null;
  if (tripId) {
    return { kind: "trip", tripId, runId: run.run_id };
  }
  const code =
    typeof run.failure_code === "string" && run.failure_code.trim()
      ? run.failure_code.trim()
      : run.status === "cancelled"
        ? "client_disconnect"
        : "generation_aborted";
  return { kind: "error", code, runId: run.run_id };
}

export function recoveryOutcomeToSseEvent(outcome: RunRecoveryOutcome): {
  event: string;
  data: string;
} | null {
  if (outcome.kind === "trip") {
    return {
      event: "itinerary_done",
      data: JSON.stringify({
        trip_id: outcome.tripId,
        run_id: outcome.runId,
      }),
    };
  }
  if (outcome.kind === "error") {
    return {
      event: "error",
      data: JSON.stringify({ code: outcome.code, run_id: outcome.runId }),
    };
  }
  if (outcome.kind === "exhausted") {
    return {
      event: "error",
      data: JSON.stringify({
        code: "run_recovery_exhausted",
        run_id: outcome.runId,
      }),
    };
  }
  return {
    event: "error",
    data: JSON.stringify({ code: "run_not_found" }),
  };
}
