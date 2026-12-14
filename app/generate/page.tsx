import { PlannerCompose } from "@/features/planner";
import { PageFrame } from "@/components/layout";

function firstQueryValue(
  value: string | string[] | undefined,
): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

function resolveDestinationId(params: {
  [key: string]: string | string[] | undefined;
}): string | undefined {
  return (
    firstQueryValue(params.destination) ??
    firstQueryValue(params.destination_id)
  );
}

export default async function GeneratePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const destinationId = resolveDestinationId(params);
  const placeLabel = firstQueryValue(params.place);

  return (
    <PageFrame width="narrow" className="gap-8 pb-16">
      <div className="animate-stage-rise space-y-3">
        <p className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
          Brief
        </p>
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          Tell us the trip
        </h1>
        <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
          A short brief is enough — days and stay are optional. Advanced location
          stays tucked away unless you need it.
        </p>
      </div>
      <PlannerCompose destinationId={destinationId} placeLabel={placeLabel} />
    </PageFrame>
  );
}
