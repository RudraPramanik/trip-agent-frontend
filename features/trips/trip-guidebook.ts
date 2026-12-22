import type { PlaceMediaOut } from "@/lib/api/trips";

export const STAYS_UNAVAILABLE_COPY = "Stays are unavailable.";

export type StopMediaChoice =
  | { kind: "photo"; item: PlaceMediaOut }
  | { kind: "gradient" };

/** What the hero shows. `pending` means a read that can still change the answer has not settled. */
export type HeroChoice =
  | { kind: "area" | "stop" | "stock"; item: PlaceMediaOut; heading: string }
  | { kind: "pending" }
  | { kind: "none" };

/** Provider sources that are stock photos: a photo of the area, not of the place. */
export function isStockSource(source: string | null | undefined): boolean {
  return source?.trim().toLowerCase() === "pexels";
}

const HTML_ATTRIBUTE = /\b[a-z][a-z-]*\s*=\s*(?:"[^"]*"|'[^']*')/gi;
const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&lt;": "<",
  "&gt;": ">",
  "&nbsp;": " ",
};

/**
 * Plain-text credit from a provider attribution. Wikimedia credits can arrive with
 * half-stripped link markup (`href="..." title="...">Author`), so drop attribute
 * pairs and stray angle brackets, decode the few common entities, and collapse
 * whitespace. The result is only ever rendered as React text. Empty means no credit.
 */
export function creditText(attribution: string | null | undefined): string {
  if (!attribution) {
    return "";
  }
  return attribution
    .replace(HTML_ATTRIBUTE, " ")
    .replace(/&(?:amp|quot|apos|lt|gt|nbsp|#39);/g, (entity) => ENTITIES[entity] ?? entity)
    .replace(/[<>]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Commons files that are documents, audio, or video: an `<img>` cannot show them. */
const NON_IMAGE_EXTENSION = /\.(pdf|djvu|tiff?|ogg|oga|ogv|opus|flac|wav|mp3|mp4|webm|stl)$/i;

/**
 * `https` only, with a host, no embedded credentials, and not a known non-image file.
 * Second layer after the API's own policy.
 */
export function isSafeMediaUrl(value: string | null | undefined): boolean {
  const raw = value?.trim();
  if (!raw) {
    return false;
  }
  try {
    const url = new URL(raw);
    return (
      url.protocol === "https:" &&
      url.hostname !== "" &&
      url.username === "" &&
      url.password === "" &&
      !NON_IMAGE_EXTENSION.test(url.pathname)
    );
  } catch {
    return false;
  }
}

/** A media item is shown only with a credit and a safe URL. */
export function isUsableMediaItem(item: PlaceMediaOut | null | undefined): boolean {
  if (!item) {
    return false;
  }
  return creditText(item.attribution) !== "" && isSafeMediaUrl(item.url);
}

/**
 * First usable media item wins; otherwise keep the non-photo gradient. Stock items are
 * never a stop photo: a stop slot shows only a photo that is about that stop.
 */
export function chooseStopMedia(
  items: PlaceMediaOut[] | null | undefined,
): StopMediaChoice {
  if (!items || items.length === 0) {
    return { kind: "gradient" };
  }
  for (const item of items) {
    if (isUsableMediaItem(item) && !isStockSource(item.source)) {
      return { kind: "photo", item };
    }
  }
  return { kind: "gradient" };
}

const SOURCE_LABELS: Record<string, string> = {
  wikimedia: "Wikimedia Commons",
  osm: "OpenStreetMap",
  opentripmap: "OpenTripMap",
};

/** Provider label for the caption. Unknown sources have no label; the credit is shown alone. */
export function sourceLabel(source: string | null | undefined): string | null {
  if (!source) {
    return null;
  }
  return SOURCE_LABELS[source.trim().toLowerCase()] ?? null;
}

/**
 * Alt text never says the image is a photograph of this exact venue: a provider
 * match is not verified. `subject` is the stop name, or the area name for the hero.
 */
export function photoAlt(
  label: string | null,
  subject: string,
  stock = false,
): string {
  if (stock) {
    return `Stock photo related to ${subject}`;
  }
  return label
    ? `Image from ${label} related to ${subject}`
    : `Image related to ${subject}`;
}

export type HeroStop = {
  place_id: string;
  name?: string | null;
  /** This stop's media list, or undefined while it is not loaded. */
  items?: PlaceMediaOut[] | null;
};

export type HeroArea = {
  area_name?: string | null;
  items?: PlaceMediaOut[] | null;
};

export type ChooseHeroInput = {
  /** The destination's area read, or null when it returned nothing. */
  area: HeroArea | null;
  /** Routed stops in day then stop order. */
  stops: HeroStop[];
  /** True once the area read has succeeded or failed (a failure counts as settled). */
  areaSettled: boolean;
  /** True once the trip media read has succeeded or failed. */
  stopsSettled: boolean;
};

/**
 * Hero order: the area photo (not stock), then the first routed stop with a usable
 * photo, then the area stock photo, then nothing (the gradient). A lower choice is
 * never shown and later swapped for a higher one, so while the area read is pending
 * the answer is `pending`, and a stock photo waits for the stop read too.
 */
export function chooseHero({
  area,
  stops,
  areaSettled,
  stopsSettled,
}: ChooseHeroInput): HeroChoice {
  if (!areaSettled) {
    return { kind: "pending" };
  }
  const areaName = area?.area_name?.trim() || "Destination";
  const usable = (area?.items ?? []).filter(isUsableMediaItem);
  const areaPhoto = usable.find((item) => !isStockSource(item.source));
  if (areaPhoto) {
    return { kind: "area", item: areaPhoto, heading: areaName };
  }
  if (!stopsSettled) {
    return { kind: "pending" };
  }
  for (const stop of stops) {
    const choice = chooseStopMedia(stop.items);
    if (choice.kind === "photo") {
      return {
        kind: "stop",
        item: choice.item,
        heading: stop.name?.trim() || "Stop",
      };
    }
  }
  const areaStock = usable.find((item) => isStockSource(item.source));
  if (areaStock) {
    return { kind: "stock", item: areaStock, heading: areaName };
  }
  return { kind: "none" };
}

export function stayEmptyCopy(
  suggestionsLength: number,
  readFailed: boolean,
): string | null {
  if (readFailed || suggestionsLength === 0) {
    return STAYS_UNAVAILABLE_COPY;
  }
  return null;
}

/** Hotel photos are shown only when the API returned an HTTPS URL. */
export function stayPhotoUrl(value: string | null | undefined): string | null {
  const raw = value?.trim();
  if (!raw) {
    return null;
  }
  try {
    const url = new URL(raw);
    return url.protocol === "https:" && url.hostname !== "" ? raw : null;
  } catch {
    return null;
  }
}

export function stayPriceCopy(stay: {
  price_total?: number | null;
  price_currency?: string | null;
  quote_kind?: string | null;
}): string {
  if (stay.price_total == null) {
    return "Price unknown";
  }
  const currency = stay.price_currency?.trim();
  const amount = currency
    ? `${stay.price_total.toFixed(2)} ${currency}`
    : stay.price_total.toFixed(2);
  return stay.quote_kind === "sandbox" ? `${amount} · sandbox quote` : amount;
}

function formatFlightTime(value: string | null | undefined): string | null {
  const raw = value?.trim();
  if (!raw) {
    return null;
  }
  return raw.replace("T", " ").replace(/:00$/, "");
}

export function flightFareCopy(plan: {
  fare_total?: number | null;
  fare_currency?: string | null;
  fare_status?: string | null;
}): string {
  if (plan.fare_total == null) {
    return `Fare ${plan.fare_status || "unknown"}`;
  }
  const currency = plan.fare_currency?.trim();
  const amount = currency
    ? `${plan.fare_total.toFixed(2)} ${currency}`
    : plan.fare_total.toFixed(2);
  return `Fare ${amount}`;
}

export function flightNumberCopy(
  flightNumber: string | null | undefined,
  status: string | null | undefined,
): string {
  const number = flightNumber?.trim();
  return number ? `Flight ${number}` : `Flight number ${status || "unknown"}`;
}

export function flightScheduleCopy(
  departureAt: string | null | undefined,
  arrivalAt: string | null | undefined,
  status: string | null | undefined,
): string {
  const depart = formatFlightTime(departureAt);
  const arrive = formatFlightTime(arrivalAt);
  if (depart && arrive) {
    return `${depart} → ${arrive}`;
  }
  if (depart) {
    return `Departs ${depart}`;
  }
  if (arrive) {
    return `Arrives ${arrive}`;
  }
  return `Schedule ${status || "unknown"}`;
}

export function flightConnectionCopy(
  connectionAirports: string[] | null | undefined,
  connectionStatus: string | null | undefined,
): string {
  const airports = (connectionAirports ?? [])
    .map((code) => code.trim())
    .filter(Boolean);
  if (airports.length > 0) {
    return `Connection ${airports.join(", ")}`;
  }
  return `Connection ${connectionStatus || "unknown"}`;
}
