"use client";

import type { PlannerSseEvent } from "@/lib/sse/planner";
import { resolveActivePhrase } from "./progress-phrases";
import { useTypewriterPhrase } from "./use-typewriter-phrase";

type ProgressPanelProps = {
  events: PlannerSseEvent[];
  isStreaming: boolean;
};

export function ProgressPanel({ events, isStreaming }: ProgressPanelProps) {
  const active = resolveActivePhrase(events, isStreaming);
  const { text, isComplete } = useTypewriterPhrase(active?.phrase ?? null);

  if (!active) {
    return null;
  }

  return (
    <section
      className="rounded-2xl border border-border/80 bg-card/80 p-4 text-sm shadow-sm"
      aria-busy={isStreaming}
    >
      <p className="font-heading text-base font-semibold tracking-tight">
        Building your trip
      </p>
      {/* Announce full phrase on stage change; avoid word-by-word live updates */}
      <p className="sr-only" aria-live="polite">
        {active.phrase}
      </p>
      <p
        className="mt-3 min-h-6 text-muted-foreground"
        aria-hidden="true"
      >
        {text}
        {isStreaming && !isComplete ? (
          <span className="ml-0.5 inline-block animate-pulse">|</span>
        ) : null}
      </p>
    </section>
  );
}
