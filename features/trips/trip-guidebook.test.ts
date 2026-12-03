import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  STAYS_UNAVAILABLE_COPY,
  chooseHero,
  isStockSource,
  chooseStopMedia,
  creditText,
  isSafeMediaUrl,
  photoAlt,
  sourceLabel,
  stayEmptyCopy,
} from "./trip-guidebook.ts";

function media(url: string, attribution = "Jane Doe", source = "wikimedia") {
  return { url, source, attribution, fetched_at: "2026-11-18T00:00:00Z" };
}

describe("chooseStopMedia", () => {
  it("returns gradient for an empty list", () => {
    assert.deepEqual(chooseStopMedia([]), { kind: "gradient" });
    assert.deepEqual(chooseStopMedia(undefined), { kind: "gradient" });
  });

  it("returns gradient when attribution is missing", () => {
    assert.deepEqual(
      chooseStopMedia([
        {
          url: "https://example.com/a.jpg",
          source: "osm",
          attribution: "",
          fetched_at: "2026-11-18T00:00:00Z",
        },
      ]),
      { kind: "gradient" },
    );
  });

  it("returns gradient when attribution is only whitespace", () => {
    assert.deepEqual(
      chooseStopMedia([media("https://example.com/a.jpg", "   ")]),
      { kind: "gradient" },
    );
  });

  it("returns the first credited item", () => {
    const item = {
      url: "https://example.com/a.jpg",
      source: "osm",
      attribution: "OSM contributor",
      fetched_at: "2026-11-18T00:00:00Z",
    };
    assert.deepEqual(chooseStopMedia([item]), { kind: "photo", item });
  });

  it("skips an unusable item and takes the next usable one", () => {
    const good = media("https://example.com/good.jpg");
    assert.deepEqual(
      chooseStopMedia([media("http://example.com/bad.jpg"), good]),
      { kind: "photo", item: good },
    );
  });

  it("rejects http and credentialed URLs", () => {
    assert.deepEqual(chooseStopMedia([media("http://example.com/a.jpg")]), {
      kind: "gradient",
    });
    assert.deepEqual(
      chooseStopMedia([media("https://user:pass@example.com/a.jpg")]),
      { kind: "gradient" },
    );
    assert.deepEqual(chooseStopMedia([media("javascript:alert(1)")]), {
      kind: "gradient",
    });
  });

  it("rejects documents, audio, and video files an img cannot show", () => {
    for (const file of ["a.pdf", "a.PDF", "a.djvu", "a.tif", "a.tiff", "a.ogg", "a.webm", "a.mp4"]) {
      assert.equal(
        isSafeMediaUrl(`https://upload.wikimedia.org/wikipedia/commons/0/0c/${file}?utm_source=x`),
        false,
        file,
      );
    }
  });

  it("keeps real image files, including a percent-encoded name that mentions pdf", () => {
    assert.equal(isSafeMediaUrl("https://upload.wikimedia.org/wikipedia/commons/f/f0/Asad_gate.jpg"), true);
    assert.equal(isSafeMediaUrl("https://upload.wikimedia.org/wikipedia/commons/a/ab/Map.svg"), true);
    assert.equal(isSafeMediaUrl("https://upload.wikimedia.org/wikipedia/commons/a/ab/pdf_icon.png"), true);
  });

  it("cleans half-stripped link markup in a credit", () => {
    assert.equal(
      creditText(
        ' href="//commons.wikimedia.org/w/index.php?title=User:Newyork3&amp;action=edit&amp;redlink=1" class="new" title="User:Newyork3 (page does not exist)">Mohammad Reza Domiri Ganji',
      ),
      "Mohammad Reza Domiri Ganji",
    );
    assert.equal(
      creditText(
        'আলী হায়দার খান at  href="https://en.wikipedia.org/wiki/bn:" class="extiw" title="w:bn:">Bangla Wikipedia',
      ),
      "আলী হায়দার খান at Bangla Wikipedia",
    );
    assert.equal(creditText("  Gary   Todd "), "Gary Todd");
    assert.equal(creditText("Tom &amp; Jerry"), "Tom & Jerry");
    assert.equal(creditText(null), "");
  });

  it("treats a credit that is only markup as missing", () => {
    assert.deepEqual(
      chooseStopMedia([media("https://upload.wikimedia.org/wikipedia/commons/f/f0/a.jpg", ' href="x" class="y">')]),
      { kind: "gradient" },
    );
  });

  it("skips a document and picks the next usable photo", () => {
    const pdf = media("https://upload.wikimedia.org/wikipedia/commons/0/0c/Gazette.pdf");
    const jpg = media("https://upload.wikimedia.org/wikipedia/commons/f/f0/Asad_gate.jpg");
    assert.deepEqual(chooseStopMedia([pdf, jpg]), { kind: "photo", item: jpg });
    assert.deepEqual(chooseStopMedia([pdf]), { kind: "gradient" });
  });
});

describe("isSafeMediaUrl", () => {
  it("accepts a plain https URL only", () => {
    assert.equal(isSafeMediaUrl("https://example.com/a.jpg"), true);
    assert.equal(isSafeMediaUrl("  https://example.com/a.jpg  "), true);
    assert.equal(isSafeMediaUrl("http://example.com/a.jpg"), false);
    assert.equal(isSafeMediaUrl("https://u@example.com/a.jpg"), false);
    assert.equal(isSafeMediaUrl("//example.com/a.jpg"), false);
    assert.equal(isSafeMediaUrl(""), false);
    assert.equal(isSafeMediaUrl(null), false);
    assert.equal(isSafeMediaUrl(undefined), false);
  });
});

describe("sourceLabel", () => {
  it("names the three providers and nothing else", () => {
    assert.equal(sourceLabel("wikimedia"), "Wikimedia Commons");
    assert.equal(sourceLabel("osm"), "OpenStreetMap");
    assert.equal(sourceLabel("opentripmap"), "OpenTripMap");
    assert.equal(sourceLabel("Wikimedia"), "Wikimedia Commons");
    assert.equal(sourceLabel("flickr"), null);
    assert.equal(sourceLabel(""), null);
    assert.equal(sourceLabel(undefined), null);
  });
});

describe("photoAlt", () => {
  it("never claims the image is the exact venue", () => {
    const alt = photoAlt("Wikimedia Commons", "Asad Gate");
    assert.equal(alt, "Image from Wikimedia Commons related to Asad Gate");
    assert.ok(!/photo of/i.test(alt));
    assert.equal(photoAlt(null, "Asad Gate"), "Image related to Asad Gate");
  });
});

describe("chooseHero", () => {
  type Item = ReturnType<typeof media>;
  const areaWith = (items: Item[], name: string | null = "Dhaka") => ({
    area_name: name,
    items,
  });
  const stopA = { place_id: "p1", name: "First", items: [] as Item[] };
  const stopB = (items: Item[]) => ({ place_id: "p2", name: "  Second  ", items });
  const areaUrl = "https://upload.wikimedia.org/wikipedia/commons/a/ab/Dhaka.jpg";
  const stockUrl = "https://images.pexels.com/photos/1/dhaka.jpeg";

  it("uses the area photo over a stop photo", () => {
    const areaPhoto = media(areaUrl, "Jane Doe");
    const choice = chooseHero({
      area: areaWith([areaPhoto]),
      stops: [stopB([media("https://example.com/s.jpg")])],
      areaSettled: true,
      stopsSettled: true,
    });
    assert.deepEqual(choice, { kind: "area", item: areaPhoto, heading: "Dhaka" });
  });

  it("uses the first stop photo when the area has none", () => {
    const second = media("https://example.com/2.jpg");
    const choice = chooseHero({
      area: areaWith([]),
      stops: [stopA, stopB([second])],
      areaSettled: true,
      stopsSettled: true,
    });
    assert.deepEqual(choice, { kind: "stop", item: second, heading: "Second" });
  });

  it("a real stop photo beats area stock", () => {
    const stock = media(stockUrl, "Photo by Jane Doe on Pexels", "pexels");
    const stop = media("https://example.com/2.jpg");
    const choice = chooseHero({
      area: areaWith([stock]),
      stops: [stopB([stop])],
      areaSettled: true,
      stopsSettled: true,
    });
    assert.deepEqual(choice, { kind: "stop", item: stop, heading: "Second" });
  });

  it("uses area stock when nothing else is usable", () => {
    const stock = media(stockUrl, "Photo by Jane Doe on Pexels", "pexels");
    const choice = chooseHero({
      area: areaWith([stock]),
      stops: [stopA],
      areaSettled: true,
      stopsSettled: true,
    });
    assert.deepEqual(choice, { kind: "stock", item: stock, heading: "Dhaka" });
  });

  it("is pending while the area read is pending, even with a stop photo ready", () => {
    const choice = chooseHero({
      area: null,
      stops: [stopB([media("https://example.com/2.jpg")])],
      areaSettled: false,
      stopsSettled: true,
    });
    assert.deepEqual(choice, { kind: "pending" });
  });

  it("returns the area photo without waiting for the stop read", () => {
    const areaPhoto = media(areaUrl);
    const choice = chooseHero({
      area: areaWith([areaPhoto]),
      stops: [],
      areaSettled: true,
      stopsSettled: false,
    });
    assert.deepEqual(choice, { kind: "area", item: areaPhoto, heading: "Dhaka" });
  });

  it("waits for the stop read before choosing stock", () => {
    const stock = media(stockUrl, "Photo by Jane Doe on Pexels", "pexels");
    const choice = chooseHero({
      area: areaWith([stock]),
      stops: [stopA],
      areaSettled: true,
      stopsSettled: false,
    });
    assert.deepEqual(choice, { kind: "pending" });
  });

  it("counts a failed area read as settled and falls through to a stop", () => {
    const second = media("https://example.com/2.jpg");
    const choice = chooseHero({
      area: null,
      stops: [stopB([second])],
      areaSettled: true,
      stopsSettled: true,
    });
    assert.deepEqual(choice, { kind: "stop", item: second, heading: "Second" });
  });

  it("is none when nothing is usable, and ignores an area photo with no credit", () => {
    assert.deepEqual(
      chooseHero({ area: null, stops: [stopA], areaSettled: true, stopsSettled: true }),
      { kind: "none" },
    );
    assert.deepEqual(
      chooseHero({
        area: areaWith([media(areaUrl, "")]),
        stops: [],
        areaSettled: true,
        stopsSettled: true,
      }),
      { kind: "none" },
    );
  });

  it("names the destination when the area has no name", () => {
    const stock = media(stockUrl, "Photo by Jane Doe on Pexels", "pexels");
    const choice = chooseHero({
      area: areaWith([stock], null),
      stops: [],
      areaSettled: true,
      stopsSettled: true,
    });
    assert.deepEqual(choice, { kind: "stock", item: stock, heading: "Destination" });
  });
});

describe("stock photos", () => {
  it("are recognised by source, case-insensitively", () => {
    assert.equal(isStockSource("pexels"), true);
    assert.equal(isStockSource("PEXELS"), true);
    assert.equal(isStockSource("wikimedia"), false);
    assert.equal(isStockSource(null), false);
  });

  it("never fill a stop slot", () => {
    assert.deepEqual(
      chooseStopMedia([
        media("https://images.pexels.com/photos/1/x.jpeg", "Photo by Jane Doe on Pexels", "pexels"),
      ]),
      { kind: "gradient" },
    );
  });

  it("alt text says stock for a stock photo and makes no exact-place claim", () => {
    const alt = photoAlt(null, "Dhaka", true);
    assert.equal(alt, "Stock photo related to Dhaka");
    assert.ok(!/photo of/i.test(alt));
    assert.equal(photoAlt("Wikimedia Commons", "Dhaka"), "Image from Wikimedia Commons related to Dhaka");
  });

  it("keeps a credit with markup as plain text", () => {
    const text = creditText(' <a href="https://pexels.com">Photo by Jane Doe</a> on Pexels');
    assert.ok(!/[<>]/.test(text));
    assert.ok(text.includes("Photo by Jane Doe"));
  });
});

describe("stayEmptyCopy", () => {
  it("keeps today's empty sentence", () => {
    assert.equal(stayEmptyCopy(0, false), STAYS_UNAVAILABLE_COPY);
    assert.equal(stayEmptyCopy(1, true), STAYS_UNAVAILABLE_COPY);
    assert.equal(stayEmptyCopy(2, false), null);
  });
});
