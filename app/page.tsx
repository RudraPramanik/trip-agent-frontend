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
      <section className="relative isolate min-h-[min(78vh,44rem)] overflow-hidden bg-primary text-primary-foreground">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_0%,oklch(1_0_0_/_0.2),transparent_48%),radial-gradient(ellipse_at_88%_72%,oklch(0.58_0.09_195_/_0.5),transparent_52%),radial-gradient(ellipse_at_50%_120%,oklch(0.3_0.05_230_/_0.55),transparent_55%),linear-gradient(160deg,oklch(0.3_0.055_215),oklch(0.4_0.08_198)_42%,oklch(0.26_0.045_225))]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.1] bg-[url('data:image/svg+xml,%3Csvg_xmlns=%22http://www.w3.org/2000/svg%22_width=%2280%22_height=%2280%22_viewBox=%220_0_80_80%22%3E%3Cg_fill=%22none%22_stroke=%22%23fff%22_stroke-width=%220.5%22%3E%3Cpath_d=%22M0_40h80M40_0v80%22/%3E%3C/g%3E%3C/svg%3E')]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -right-16 top-10 size-72 rounded-full bg-white/5 blur-3xl sm:size-96"
          aria-hidden
        />

        <div className="relative mx-auto flex w-full max-w-6xl flex-col justify-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="animate-stage-rise flex max-w-2xl flex-col gap-4">
            <p className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
              Wandr
            </p>
            <h1 className="font-heading text-4xl leading-[1.08] font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Plan a trip that fits the place
            </h1>
            <p className="max-w-md text-base text-primary-foreground/85 sm:text-lg">
              Search a destination, load places when needed, then compose a
              day-by-day itinerary.
            </p>
          </div>

          <div className="animate-stage-rise relative w-full max-w-xl rounded-3xl border border-white/20 bg-background/96 p-5 text-foreground shadow-2xl shadow-black/20 backdrop-blur-md sm:p-6 [animation-delay:70ms]">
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
