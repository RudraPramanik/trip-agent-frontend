import type { PlannerSseEvent } from "@/lib/sse/planner";

export type ProgressPhraseKey =
  | "start"
  | "preferences"
  | "phase"
  | "places"
  | "check"
  | "ready";

const PHRASES: Record<ProgressPhraseKey, string> = {
  start: "Getting started…",
  preferences: "Understanding your trip…",
  phase: "Shaping the days…",
  places: "Picking places…",
  check: "Checking the fit…",
  ready: "Making your trip ready…",
};

function eventToKey(eventName: string): ProgressPhraseKey | null {
  switch (eventName) {
    case "preferences_done":
      return "preferences";
    case "phase_changed":
      return "phase";
    case "tool_started":
    case "tool_done":
    case "tool_batch_done":
      return "places";
    case "validation_done":
      return "check";
    case "itinerary_done":
      return "ready";
    default:
      return null;
  }
}

export type ActiveProgressPhrase = {
  key: ProgressPhraseKey;
  phrase: string;
};

/**
 * Maps the latest progress SSE events to one curated product phrase.
 * Consecutive events in the same bank (e.g. tool_*) coalesce to one key.
 */
export function resolveActivePhrase(
  events: PlannerSseEvent[],
  isStreaming: boolean,
): ActiveProgressPhrase | null {
  if (!isStreaming && events.length === 0) {
    return null;
  }

  let key: ProgressPhraseKey | null = null;
  for (const event of events) {
    const mapped = eventToKey(event.event);
    if (mapped) {
      key = mapped;
    }
  }

  if (key === null) {
    if (isStreaming) {
      return { key: "start", phrase: PHRASES.start };
    }
    return null;
  }

  return { key, phrase: PHRASES[key] };
}
