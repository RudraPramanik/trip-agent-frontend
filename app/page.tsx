import { DestinationSearch, ReadinessCard } from "@/features/destinations";
import { DiscoveryRails } from "@/features/home-discovery";
import { PageFrame } from "@/components/layout";

function firstQueryValue(
  value: string | string[] | undefined,
): string | undefined {
  const raw = Array.isArray(value) ? value[0] : value;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const destinationId = firstQueryValue(params.destination);
  const placeLabel = firstQueryValue(params.place);
  const draftQuery = firstQueryValue(params.q);

  return (
    <PageFrame width="full" density="dense" className="pb-16">
      <section className="relative isolate min-h-[min(72vh,40rem)] overflow-hidden bg-primary text-primary-foreground">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,oklch(1_0_0_/_0.16),transparent_50%),radial-gradient(ellipse_at_90%_80%,oklch(0.55_0.08_200_/_0.45),transparent_55%),linear-gradient(165deg,oklch(0.32_0.06_210),oklch(0.42_0.08_195)_45%,oklch(0.28_0.05_220))]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.12] bg-[url('data:image/svg+xml,%3Csvg_xmlns=%22http://www.w3.org/2000/svg%22_width=%2260%22_height=%2260%22_viewBox=%220_0_60_60%22%3E%3Cg_fill=%22none%22_stroke=%22%23fff%22_stroke-width=%220.6%22%3E%3Cpath_d=%22M0_30h60M30_0v60%22/%3E%3C/g%3E%3C/svg%3E')]"
          aria-hidden
        />

        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <div className="animate-stage-rise flex max-w-2xl flex-col gap-3">
            <p className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              Wandr
            </p>
            <h1 className="font-heading text-3xl leading-tight font-semibold tracking-tight sm:text-5xl">
              Plan a trip that fits the place
            </h1>
            <p className="max-w-lg text-sm text-primary-foreground/85 sm:text-base">
              Search a destination, load places when needed, then compose a
              day-by-day itinerary. Guests can plan — no login wall.
            </p>
          </div>

          <div className="animate-stage-rise relative w-full max-w-xl rounded-2xl border border-white/15 bg-background/95 p-4 text-foreground shadow-xl backdrop-blur-sm sm:p-5 [animation-delay:60ms]">
            <DestinationSearch
              selectedDestinationId={destinationId}
              placeLabel={placeLabel}
              draftQuery={draftQuery}
            />
            <div className="mt-4">
              <ReadinessCard
                destinationId={destinationId}
                placeLabel={placeLabel}
                variant="stage"
              />
            </div>
          </div>
        </div>
      </section>
      <DiscoveryRails />
    </PageFrame>
  );
}
