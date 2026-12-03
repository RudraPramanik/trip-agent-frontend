import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  describeDayHighlight,
  featureMatchesStop,
  isRoutedStop,
  roadCaptionNeeded,
  splitStops,
} from "./trip-selection.ts";

describe("splitStops", () => {
  it("treats a missing status as routed and hides nothing", () => {
    const groups = splitStops([
      { id: "row-1", place_id: "place-1" },
      { id: "row-2", place_id: "place-2", stop_status: null },
    ]);
    assert.equal(groups.routed.length, 2);
    assert.equal(groups.suggested.length, 0);
    assert.equal(groups.removed.length, 0);
    assert.equal(isRoutedStop({ id: "row-1", place_id: "place-1" }), true);
  });

  it("splits confirmed, suggested, and removed", () => {
    const groups = splitStops([
      { id: "a", place_id: "p1", stop_status: "confirmed" },
      { id: "b", place_id: "p2", stop_status: "user_added" },
      { id: "c", place_id: "p3", stop_status: "suggested" },
      { id: "d", place_id: "p4", stop_status: "removed" },
    ]);
    assert.deepEqual(groups.routed.map((stop) => stop.id), ["a", "b"]);
    assert.deepEqual(groups.suggested.map((stop) => stop.id), ["c"]);
    assert.deepEqual(groups.removed.map((stop) => stop.id), ["d"]);
  });
});

describe("featureMatchesStop", () => {
  it("matches place_id or trip_place_id", () => {
    const stop = { id: "row-1", place_id: "place-1" };
    assert.equal(
      featureMatchesStop({ properties: { place_id: "place-1" } }, stop),
      true,
    );
    assert.equal(
      featureMatchesStop({ properties: { trip_place_id: "row-1" } }, stop),
      true,
    );
    assert.equal(
      featureMatchesStop({ properties: { place_id: "other" } }, stop),
      false,
    );
  });
});

describe("describeDayHighlight", () => {
  it("dims other days only when a day is highlighted", () => {
    const idle = describeDayHighlight(null);
    assert.equal(idle.dimOpacity, idle.fullOpacity);
    const active = describeDayHighlight(2);
    assert.equal(active.highlightedDay, 2);
    assert.ok(active.dimOpacity < active.fullOpacity);
  });
});

describe("roadCaptionNeeded", () => {
  it("treats osrm and unlabeled lines as roads", () => {
    assert.equal(
      roadCaptionNeeded([
        { geometry: { type: "LineString" }, properties: { geometry_provenance: "osrm" } },
      ]),
      false,
    );
    assert.equal(
      roadCaptionNeeded([{ geometry: { type: "LineString" }, properties: {} }]),
      false,
    );
  });

  it("asks for a caption when the line is missing, estimated, or none", () => {
    assert.equal(roadCaptionNeeded([{ geometry: { type: "Point" } }]), true);
    assert.equal(
      roadCaptionNeeded([
        {
          geometry: { type: "LineString" },
          properties: { geometry_provenance: "haversine_estimate" },
        },
      ]),
      true,
    );
    assert.equal(
      roadCaptionNeeded([
        { geometry: { type: "LineString" }, properties: { geometry_provenance: "none" } },
      ]),
      true,
    );
  });
});
