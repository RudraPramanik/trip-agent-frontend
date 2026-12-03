import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { IDEMPOTENCY_KEY_HEADER } from "../../features/planner/run-tracking.ts";

describe("generate Idempotency-Key header contract", () => {
  it("uses the Idempotency-Key header name expected by the API", () => {
    assert.equal(IDEMPOTENCY_KEY_HEADER, "Idempotency-Key");
  });

  it("generatePlanner sends Idempotency-Key from options", () => {
    const here = path.dirname(fileURLToPath(import.meta.url));
    const source = readFileSync(path.join(here, "planner.ts"), "utf8");
    assert.match(source, /idempotencyKey/);
    assert.match(source, /"Idempotency-Key": idempotencyKey/);
    assert.match(source, /GeneratePlannerOptions/);
  });
});
