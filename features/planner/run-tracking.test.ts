import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createIdempotencyKey,
  IDEMPOTENCY_KEY_MAX_LEN,
  isTerminalRunStatus,
  mapRunToRecoveryOutcome,
  parseRunIdFromSseData,
  recoveryOutcomeToSseEvent,
  shouldRecoverRunAfterFailure,
} from "./run-tracking.ts";

describe("createIdempotencyKey", () => {
  it("returns a 1–128 character key from the uuid source", () => {
    const key = createIdempotencyKey(() => "11111111-2222-3333-4444-555555555555");
    assert.equal(key, "11111111-2222-3333-4444-555555555555");
    assert.ok(key.length >= 1 && key.length <= IDEMPOTENCY_KEY_MAX_LEN);
  });

  it("rejects an empty key from a bad source", () => {
    assert.throws(() => createIdempotencyKey(() => "   "));
  });
});

describe("parseRunIdFromSseData", () => {
  it("reads a non-empty run_id", () => {
    assert.equal(
      parseRunIdFromSseData(JSON.stringify({ run_id: "run-1", phase: "PLAN" })),
      "run-1",
    );
  });

  it("returns null when run_id is absent or blank", () => {
    assert.equal(parseRunIdFromSseData("{}"), null);
    assert.equal(parseRunIdFromSseData(JSON.stringify({ run_id: "  " })), null);
    assert.equal(parseRunIdFromSseData("not-json"), null);
  });
});

describe("shouldRecoverRunAfterFailure", () => {
  it("recovers only for unexpected drop with a run id", () => {
    assert.equal(
      shouldRecoverRunAfterFailure({ aborted: false, runId: "r1" }),
      true,
    );
    assert.equal(
      shouldRecoverRunAfterFailure({ aborted: true, runId: "r1" }),
      false,
    );
    assert.equal(
      shouldRecoverRunAfterFailure({ aborted: false, runId: null }),
      false,
    );
  });
});

describe("mapRunToRecoveryOutcome", () => {
  it("navigates when terminal with trip_id", () => {
    assert.deepEqual(
      mapRunToRecoveryOutcome({
        run_id: "r1",
        status: "completed",
        trip_id: "trip-9",
      }),
      { kind: "trip", tripId: "trip-9", runId: "r1" },
    );
  });

  it("errors when terminal without trip_id", () => {
    assert.deepEqual(
      mapRunToRecoveryOutcome({
        run_id: "r1",
        status: "cancelled",
        failure_code: "client_disconnect",
      }),
      { kind: "error", code: "client_disconnect", runId: "r1" },
    );
  });

  it("marks non-terminal as exhausted placeholder for poll loop", () => {
    assert.deepEqual(
      mapRunToRecoveryOutcome({
        run_id: "r1",
        status: "planning",
      }),
      { kind: "exhausted", runId: "r1" },
    );
    assert.equal(isTerminalRunStatus("planning"), false);
    assert.equal(isTerminalRunStatus("failed"), true);
  });
});

describe("recoveryOutcomeToSseEvent", () => {
  it("builds itinerary_done for a recovered trip", () => {
    const event = recoveryOutcomeToSseEvent({
      kind: "trip",
      tripId: "t1",
      runId: "r1",
    });
    assert.equal(event?.event, "itinerary_done");
    assert.deepEqual(JSON.parse(event?.data ?? "{}"), {
      trip_id: "t1",
      run_id: "r1",
    });
  });
});

describe("clarification key distinctness", () => {
  it("mints two different keys for two intentional submits", () => {
    let n = 0;
    const mint = () => createIdempotencyKey(() => `key-${++n}`);
    const first = mint();
    const clarification = mint();
    assert.notEqual(first, clarification);
  });
});
