"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useNarrativeStore, type NarrativeDay } from "@/store/narrative";

type DayNarrativeProps = {
  tripId: string;
  dayNumber?: number;
  /** When true, skip Option A titles (chapter heading already shows them). */
  proseOnly?: boolean;
};

function NarrativeBlock({
  day,
  proseOnly,
}: {
  day: NarrativeDay;
  proseOnly?: boolean;
}) {
  const title = proseOnly ? null : day.title?.trim();
  const narrative = day.narrative?.trim();
  if (!title && !narrative) {
    return null;
  }

  return (
    <div className="space-y-2 text-sm">
      {title ? (
        <div className="font-heading font-medium [&_p]:m-0">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{title}</ReactMarkdown>
        </div>
      ) : null}
      {narrative ? (
        <div className="space-y-2 leading-relaxed text-muted-foreground [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1 [&_ul]:list-disc [&_ul]:pl-5">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{narrative}</ReactMarkdown>
        </div>
      ) : null}
    </div>
  );
}

export function DayNarrative({
  tripId,
  dayNumber,
  proseOnly = false,
}: DayNarrativeProps) {
  const payload = useNarrativeStore((state) => state.byTripId[tripId]);
  if (!payload?.days?.length) {
    return null;
  }

  const days =
    dayNumber === undefined
      ? payload.days
      : payload.days.filter((d) => d.day === dayNumber);

  if (days.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {days.map((day) => (
        <NarrativeBlock key={day.day} day={day} proseOnly={proseOnly} />
      ))}
    </div>
  );
}
