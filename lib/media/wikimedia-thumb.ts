/**
 * Pure helpers that turn a Wikimedia Commons original-file URL into the CDN
 * thumbnail URL at a width Wikimedia actually serves.
 *
 * Wikimedia only serves direct thumbnail requests at fixed widths
 * (20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920, 3840). Any other width is
 * rejected. We use the middle of that list, which covers a card thumbnail up
 * to a full-width hero.
 *
 * No framework or alias imports: this file is covered by `node --test`.
 */

export const WIKIMEDIA_THUMB_WIDTHS = [250, 330, 500, 960, 1280, 1920] as const;

const WIKIMEDIA_HOST = "upload.wikimedia.org";

/** Raster types whose thumbnails keep the original file name and extension. */
const RASTER_EXTENSIONS = new Set(["jpg", "jpeg", "png", "gif", "webp"]);

const ORIGINAL_PATH = /^\/wikipedia\/commons\/([0-9a-f])\/([0-9a-f]{2})\/([^/]+)$/i;
const THUMB_PATH = /^\/wikipedia\/commons\/thumb\//i;

export type MediaUrlKind = "wikimedia-original" | "wikimedia-thumb" | "other";

export type LoaderArgs = {
  src: string;
  width: number;
  quality?: number;
};

type OriginalParts = { a: string; ab: string; file: string };

function parseUrl(src: string): URL | null {
  try {
    return new URL(src.trim());
  } catch {
    return null;
  }
}

function hasRasterExtension(file: string): boolean {
  const dot = file.lastIndexOf(".");
  if (dot < 0 || dot === file.length - 1) {
    return false;
  }
  return RASTER_EXTENSIONS.has(file.slice(dot + 1).toLowerCase());
}

function parseOriginal(src: string): OriginalParts | null {
  const url = parseUrl(src);
  if (!url || url.protocol !== "https:" || url.hostname.toLowerCase() !== WIKIMEDIA_HOST) {
    return null;
  }
  const match = ORIGINAL_PATH.exec(url.pathname);
  if (!match) {
    return null;
  }
  const [, a, ab, file] = match;
  if (!hasRasterExtension(file)) {
    return null;
  }
  return { a, ab, file };
}

/**
 * `wikimedia-original`: a Commons raster original we can thumbnail.
 * `wikimedia-thumb`: already a Commons thumbnail, leave it alone.
 * `other`: any other host, or a file type with no simple raster thumbnail rule.
 */
export function classifyMediaUrl(src: string): MediaUrlKind {
  if (parseOriginal(src)) {
    return "wikimedia-original";
  }
  const url = parseUrl(src);
  if (
    url &&
    url.protocol === "https:" &&
    url.hostname.toLowerCase() === WIKIMEDIA_HOST &&
    THUMB_PATH.test(url.pathname)
  ) {
    return "wikimedia-thumb";
  }
  return "other";
}

/** Smallest allowed thumbnail width that covers `requested`, capped at the largest step. */
export function thumbWidthFor(requested: number): number {
  const wanted = Number.isFinite(requested) ? requested : 0;
  for (const step of WIKIMEDIA_THUMB_WIDTHS) {
    if (step >= wanted) {
      return step;
    }
  }
  return WIKIMEDIA_THUMB_WIDTHS[WIKIMEDIA_THUMB_WIDTHS.length - 1];
}

/**
 * `next/image` loader. Rewrites a Commons raster original to its thumbnail at a
 * standard width and drops the tracking query string. Every other URL is
 * returned unchanged. `quality` is ignored: Wikimedia has no quality control.
 */
export function wikimediaLoader({ src, width }: LoaderArgs): string {
  const parts = parseOriginal(src);
  if (!parts) {
    return src;
  }
  const w = thumbWidthFor(width);
  return `https://${WIKIMEDIA_HOST}/wikipedia/commons/thumb/${parts.a}/${parts.ab}/${parts.file}/${w}px-${parts.file}`;
}
