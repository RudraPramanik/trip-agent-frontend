"use client";

import { useEffect, useState } from "react";

const DEFAULT_MS_PER_WORD = 40;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Reveals `phrase` word by word. Interrupts and restarts when `phrase` changes.
 * With prefers-reduced-motion, shows the full phrase immediately.
 */
export function useTypewriterPhrase(
  phrase: string | null,
  msPerWord: number = DEFAULT_MS_PER_WORD,
): { text: string; isComplete: boolean } {
  const [text, setText] = useState("");
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    if (!phrase) {
      setText("");
      setIsComplete(false);
      return;
    }

    if (prefersReducedMotion()) {
      setText(phrase);
      setIsComplete(true);
      return;
    }

    const words = phrase.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      setText("");
      setIsComplete(true);
      return;
    }

    let index = 0;
    setText("");
    setIsComplete(false);

    const id = window.setInterval(() => {
      index += 1;
      setText(words.slice(0, index).join(" "));
      if (index >= words.length) {
        window.clearInterval(id);
        setIsComplete(true);
      }
    }, msPerWord);

    return () => {
      window.clearInterval(id);
    };
  }, [phrase, msPerWord]);

  return { text, isComplete };
}
