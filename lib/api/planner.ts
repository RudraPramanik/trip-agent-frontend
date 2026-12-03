import { getJson } from "@/lib/api/client";
import type { components, paths } from "@/types/generated/api";

const RUN_PATH = "/api/v1/planner/runs/{run_id}" satisfies keyof paths;

export type PlannerRunOut = components["schemas"]["PlannerRunOut"];

export function getPlannerRun(
  runId: string,
  signal?: AbortSignal,
): Promise<PlannerRunOut> {
  const path = RUN_PATH.replace("{run_id}", encodeURIComponent(runId));
  return getJson<PlannerRunOut>(path, { signal, parse: "api" });
}
