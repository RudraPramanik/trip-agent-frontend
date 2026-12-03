import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ApiError } from "../../lib/api/errors.ts";
import {
  classifyResolveError,
  resolveRateLimitCoolDownMs,
  RESOLVE_RATE_LIMIT_FALLBACK_MS,
  shouldRetryResolveFailure,
  uniqByDestinationId,
} from "./resolve-helpers.ts";

describe("classifyResolveError", () => {
  it("classifies 404 and 429", () => {
    assert.equal(
      classifyResolveError(new ApiError("not_found", "x", 404)),
      "not_found",
    );
    assert.equal(
      classifyResolveError(new ApiError("rate_limit_exceeded", "x", 429)),
      "rate_limited",
    );
    assert.equal(
      classifyResolveError(new ApiError("server_error", "x", 500)),
      "other",
    );
  });
});

describe("shouldRetryResolveFailure", () => {
  it("never retries 404 or 429", () => {
    assert.equal(
      shouldRetryResolveFailure(0, new ApiError("not_found", "x", 404)),
      false,
    );
    assert.equal(
      shouldRetryResolveFailure(0, new ApiError("rate_limit_exceeded", "x", 429)),
      false,
    );
  });

  it("allows one retry for other failures", () => {
    assert.equal(
      shouldRetryResolveFailure(0, new ApiError("server_error", "x", 500)),
      true,
    );
    assert.equal(
      shouldRetryResolveFailure(1, new ApiError("server_error", "x", 500)),
      false,
    );
  });
});

describe("resolveRateLimitCoolDownMs", () => {
  it("uses Retry-After when present", () => {
    assert.equal(
      resolveRateLimitCoolDownMs(
        new ApiError("rate_limit_exceeded", "x", 429, undefined, 60),
      ),
      60_000,
    );
  });

  it("falls back to 10s without Retry-After", () => {
    assert.equal(
      resolveRateLimitCoolDownMs(new ApiError("rate_limit_exceeded", "x", 429)),
      RESOLVE_RATE_LIMIT_FALLBACK_MS,
    );
  });
});

describe("uniqByDestinationId", () => {
  it("keeps the first row per id", () => {
    const rows = uniqByDestinationId([
      { id: "a", name: "first" },
      { id: "a", name: "dup" },
      { id: "b", name: "other" },
    ]);
    assert.deepEqual(
      rows.map((r) => r.name),
      ["first", "other"],
    );
  });
});
