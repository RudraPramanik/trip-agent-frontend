"use client";

import { useState } from "react";
import type { components } from "@/types/generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { buildClarificationRawInput } from "@/lib/sse/planner";

type PlanRequest = components["schemas"]["PlanRequest"];

type ClarificationFormProps = {
  question: string;
  originalRawInput: string;
  baseRequest: PlanRequest;
  disabled?: boolean;
  onSubmit: (request: PlanRequest) => void;
};

export function ClarificationForm({
  question,
  originalRawInput,
  baseRequest,
  disabled = false,
  onSubmit,
}: ClarificationFormProps) {
  const [answer, setAnswer] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = answer.trim();
    if (!trimmed) {
      return;
    }

    onSubmit({
      ...baseRequest,
      raw_input: buildClarificationRawInput(originalRawInput, trimmed),
    });
    setAnswer("");
  };

  return (
    <section className="rounded-2xl border border-primary/25 bg-primary/5 p-5 text-sm shadow-sm">
      <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Clarification
      </p>
      <p className="mt-1 font-heading text-base font-semibold tracking-tight">
        One quick question
      </p>
      <p className="mt-2 leading-relaxed text-muted-foreground">{question}</p>
      <form className="mt-4 flex flex-col gap-3" onSubmit={handleSubmit}>
        <label htmlFor="clarification_answer" className="sr-only">
          Your answer
        </label>
        <Input
          id="clarification_answer"
          type="text"
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          disabled={disabled}
          className="h-11"
          placeholder="Your answer"
        />
        <Button type="submit" size="sm" disabled={disabled || !answer.trim()}>
          Continue
        </Button>
      </form>
    </section>
  );
}
