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
      className="rounded-2xl border border-primary/15 bg-primary/[0.04] p-5 text-sm shadow-sm"
      aria-busy={isStreaming}
    >
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Progress
      </p>
      <p className="mt-1 font-heading text-lg font-semibold tracking-tight">
        Building your trip
      </p>
      {/* Announce full phrase on stage change; avoid word-by-word live updates */}
      <p className="sr-only" aria-live="polite">
        {active.phrase}
      </p>
      <p
        className="mt-3 min-h-7 text-base leading-relaxed text-muted-foreground"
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
