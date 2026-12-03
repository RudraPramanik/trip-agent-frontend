import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatCapacityReachedCopy,
  GENERATION_CAPACITY_REACHED,
  parseStreamError,
} from "./stream-error.ts";

describe("formatCapacityReachedCopy", () => {
  it("returns try-later copy without a precise wait when retry is missing", () => {
    assert.match(
      formatCapacityReachedCopy(),
      /temporarily at capacity.*try again later/i,
    );
    assert.match(
      formatCapacityReachedCopy(null),
      /try again later/i,
    );
    assert.match(
      formatCapacityReachedCopy(0),
      /try again later/i,
    );
  });

  it("includes coarse wait guidance for positive retry_after_seconds", () => {
    assert.match(
      formatCapacityReachedCopy(90),
      /try again in about a minute/i,
    );
    assert.match(
      formatCapacityReachedCopy(600),
      /try again in about 10 minutes/i,
    );
    assert.match(
      formatCapacityReachedCopy(7200),
      /try again in about 2 hours/i,
    );
    assert.match(
      formatCapacityReachedCopy(90000),
      /try again later today/i,
    );
  });
});

describe("parseStreamError", () => {
  it("maps generation_capacity_reached with retry_after_seconds", () => {
    const message = parseStreamError(
      JSON.stringify({
        code: GENERATION_CAPACITY_REACHED,
        retry_after_seconds: 600,
      }),
    );
    assert.match(message, /temporarily at capacity/i);
    assert.match(message, /10 minutes/i);
    assert.doesNotMatch(message, /generation_capacity_reached/);
  });

  it("maps generation_capacity_reached without retry_after_seconds", () => {
    const message = parseStreamError(
      JSON.stringify({ code: GENERATION_CAPACITY_REACHED }),
    );
    assert.match(message, /try again later/i);
  });

  it("leaves unrelated codes and messages unchanged", () => {
    assert.equal(
      parseStreamError(JSON.stringify({ code: "generation_timeout" })),
      "generation_timeout",
    );
    assert.equal(
      parseStreamError(
        JSON.stringify({ message: "Custom failure", code: "generation_timeout" }),
      ),
      "Custom failure",
    );
    assert.equal(parseStreamError("not-json"), "Generation failed");
  });
});
