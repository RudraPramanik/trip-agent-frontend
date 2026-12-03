import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixturesDir = path.join(root, "scripts", "fixtures", "location-contract");

function fail(message) {
  console.error(`location-contract: ${message}`);
  process.exit(1);
}

function readJson(name) {
  const filePath = path.join(fixturesDir, name);
  try {
    return JSON.parse(readFileSync(filePath, "utf8"));
  } catch (error) {
    fail(`could not read ${name}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function requireKeys(value, keys, label) {
  if (typeof value !== "object" || value === null) {
    fail(`${label} must be an object`);
  }
  for (const key of keys) {
    if (!(key in value)) {
      fail(`${label} is missing required field "${key}"`);
    }
  }
}

function assertCandidate(candidate, label) {
  requireKeys(
    candidate,
    ["canonical_name", "location_type", "lat", "lng", "provider", "confidence", "explanation"],
    label,
  );
}

const search = readJson("search-resolution.json");
requireKeys(search, ["success", "data"], "search-resolution.json");
if (search.success !== true) {
  fail("search-resolution.json success must be true");
}
requireKeys(search.data, ["status", "candidates", "requires_confirmation"], "search-resolution.data");
if (!Array.isArray(search.data.candidates) || search.data.candidates.length < 1) {
  fail("search-resolution.data.candidates must be a non-empty array");
}
for (const [index, candidate] of search.data.candidates.entries()) {
  assertCandidate(candidate, `search-resolution.data.candidates[${index}]`);
}

const confirmed = readJson("confirmed-resolve.json");
requireKeys(confirmed, ["success", "data"], "confirmed-resolve.json");
requireKeys(confirmed.data, ["status", "selected"], "confirmed-resolve.data");
assertCandidate(confirmed.data.selected, "confirmed-resolve.data.selected");

const area = readJson("search-area.json");
requireKeys(area, ["success", "data"], "search-area.json");
requireKeys(
  area.data,
  ["strategy", "anchor", "fallback_used", "description"],
  "search-area.data",
);
assertCandidate(area.data.anchor, "search-area.data.anchor");

const withLocation = readJson("trip-with-location.json");
requireKeys(
  withLocation,
  ["id", "destination_id", "discovery_anchor", "search_area"],
  "trip-with-location.json",
);
requireKeys(
  withLocation.discovery_anchor,
  ["canonical_name", "location_type", "lat", "lng", "provider"],
  "trip-with-location.discovery_anchor",
);
requireKeys(
  withLocation.search_area,
  ["strategy", "description", "fallback_used"],
  "trip-with-location.search_area",
);

const withoutLocation = readJson("trip-without-location.json");
requireKeys(withoutLocation, ["id", "destination_id", "status"], "trip-without-location.json");
if ("discovery_anchor" in withoutLocation) {
  fail('trip-without-location.json must omit "discovery_anchor"');
}
if ("search_area" in withoutLocation) {
  fail('trip-without-location.json must omit "search_area"');
}

console.log("location-contract: ok");
