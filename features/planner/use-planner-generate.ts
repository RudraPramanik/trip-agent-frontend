"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getDestinationMedia } from "@/lib/api/destinations";
import { toast } from "sonner";
import { getPlannerRun } from "@/lib/api/planner";
import { ApiError, NetworkError } from "@/lib/api/errors";
import {
  generatePlanner,
  PROGRESS_SSE_EVENTS,
  TERMINAL_SSE_EVENTS,
  type PlannerSseEvent,
} from "@/lib/sse/planner";
import type { components } from "@/types/generated/api";
import {
  createIdempotencyKey,
  mapRunToRecoveryOutcome,
  parseRunIdFromSseData,
  recoveryOutcomeToSseEvent,
  RUN_POLL_BUDGET_MS,
  RUN_POLL_INTERVAL_MS,
  RUN_POLL_MAX_ATTEMPTS,
  shouldRecoverRunAfterFailure,
} from "./run-tracking";

type PlanRequest = components["schemas"]["PlanRequest"];

export type PlannerGenerateStatus = "idle" | "streaming" | "done" | "error";

function isAbortError(error: unknown): boolean {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof Error && error.name === "AbortError")
  );
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof NetworkError) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Something went wrong";
}

export function isGenerateRateLimited(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    (error.status === 429 || error.code === "rate_limit_exceeded")
  );
}

export function isDestinationNotReady(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 409 &&
    error.code === "destination_not_ready"
  );
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

async function pollRunUntilTerminal(
  runId: string,
  signal: AbortSignal,
): Promise<ReturnType<typeof mapRunToRecoveryOutcome>> {
  const started = Date.now();
  let lastNonTerminal: ReturnType<typeof mapRunToRecoveryOutcome> | null = null;

  for (let attempt = 0; attempt < RUN_POLL_MAX_ATTEMPTS; attempt += 1) {
    if (signal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    if (Date.now() - started > RUN_POLL_BUDGET_MS) {
      break;
    }

    try {
      const run = await getPlannerRun(runId, signal);
      const outcome = mapRunToRecoveryOutcome(run);
      if (outcome.kind === "trip" || outcome.kind === "error") {
        return outcome;
      }
      lastNonTerminal = outcome;
    } catch (err) {
      if (isAbortError(err)) {
        throw err;
      }
      if (err instanceof ApiError && err.status === 404) {
        return { kind: "missing" };
      }
      if (err instanceof ApiError && err.status === 403) {
        return {
          kind: "error",
          code: err.code || "forbidden",
          runId,
        };
      }
      // Transient network: keep polling until budget ends.
    }

    if (attempt + 1 < RUN_POLL_MAX_ATTEMPTS) {
      await sleep(RUN_POLL_INTERVAL_MS, signal);
    }
  }

  return (
    lastNonTerminal ?? {
      kind: "exhausted",
      runId,
    }
  );
}

export function usePlannerGenerate() {
  const queryClient = useQueryClient();
  const controllerRef = useRef<AbortController | null>(null);
  const completedRef = useRef(false);
  const [status, setStatus] = useState<PlannerGenerateStatus>("idle");
  const [error, setError] = useState<ApiError | NetworkError | null>(null);
  const [lastEvent, setLastEvent] = useState<PlannerSseEvent | null>(null);
  const [progressEvents, setProgressEvents] = useState<PlannerSseEvent[]>([]);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const [runId, setRunId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
      controllerRef.current = null;
    };
  }, []);

  const completeOnce = useCallback((event: PlannerSseEvent) => {
    if (completedRef.current) {
      return false;
    }
    completedRef.current = true;
    setLastEvent(event);
    setStatus("done");
    return true;
  }, []);

  const cancel = useCallback(() => {
    controllerRef.current?.abort();
    controllerRef.current = null;
    completedRef.current = false;
    setStatus("idle");
    setError(null);
    setLastEvent(null);
    setProgressEvents([]);
    setIdempotencyKey(null);
    setRunId(null);
  }, []);

  const start = useCallback(
    async (request: PlanRequest) => {
      controllerRef.current?.abort();

      const controller = new AbortController();
      controllerRef.current = controller;
      completedRef.current = false;

      const key = createIdempotencyKey();
      let retainedRunId: string | null = null;

      setError(null);
      setLastEvent(null);
      setProgressEvents([]);
      setIdempotencyKey(key);
      setRunId(null);
      setStatus("streaming");

      void queryClient.invalidateQueries({
        queryKey: ["destinations", "readiness", request.destination_id],
      });
      // Warm the area photo the trip page will read (same key and settings as useDestinationMedia).
      void queryClient.prefetchQuery({
        queryKey: ["destinations", request.destination_id, "media"],
        queryFn: ({ signal }) => getDestinationMedia(request.destination_id, signal),
        staleTime: 30 * 60_000,
        retry: 1,
      });

      try {
        for await (const event of generatePlanner(request, {
          signal: controller.signal,
          idempotencyKey: key,
        })) {
          if (controller.signal.aborted || completedRef.current) {
            break;
          }

          const frameRunId = parseRunIdFromSseData(event.data);
          if (frameRunId && !retainedRunId) {
            retainedRunId = frameRunId;
            setRunId(frameRunId);
          }

          if (PROGRESS_SSE_EVENTS.has(event.event)) {
            setProgressEvents((current) => [...current, event]);
          }

          setLastEvent(event);

          if (TERMINAL_SSE_EVENTS.has(event.event)) {
            completeOnce(event);
            if (controllerRef.current === controller) {
              controllerRef.current = null;
            }
            return;
          }
        }

        if (!controller.signal.aborted && !completedRef.current) {
          setStatus("done");
        }
      } catch (err) {
        if (isAbortError(err) || controller.signal.aborted) {
          // Intentional cancel / unmount — do not poll.
          if (!completedRef.current) {
            setStatus("idle");
            setError(null);
            setLastEvent(null);
            setProgressEvents([]);
            setIdempotencyKey(null);
            setRunId(null);
          }
          return;
        }

        if (
          shouldRecoverRunAfterFailure({
            aborted: controller.signal.aborted,
            runId: retainedRunId,
          }) &&
          retainedRunId
        ) {
          try {
            const outcome = await pollRunUntilTerminal(
              retainedRunId,
              controller.signal,
            );
            if (controller.signal.aborted || completedRef.current) {
              return;
            }
            const synthetic = recoveryOutcomeToSseEvent(outcome);
            if (synthetic) {
              completeOnce(synthetic);
              return;
            }
          } catch (pollErr) {
            if (isAbortError(pollErr) || controller.signal.aborted) {
              return;
            }
          }
        }

        const mapped =
          err instanceof ApiError || err instanceof NetworkError
            ? err
            : new NetworkError("Generate failed", { cause: err });

        if (completedRef.current) {
          return;
        }

        setError(mapped);
        setStatus("error");

        if (isDestinationNotReady(mapped)) {
          return;
        }

        toast.error(errorMessage(mapped));
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
      }
    },
    [completeOnce, queryClient],
  );

  return {
    status,
    error,
    lastEvent,
    progressEvents,
    idempotencyKey,
    runId,
    start,
    cancel,
    isStreaming: status === "streaming",
  };
}
