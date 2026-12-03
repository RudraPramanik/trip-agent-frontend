import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  WIKIMEDIA_THUMB_WIDTHS,
  classifyMediaUrl,
  thumbWidthFor,
  wikimediaLoader,
} from "./wikimedia-thumb.ts";

const ASAD =
  "https://upload.wikimedia.org/wikipedia/commons/f/f0/Asad_gate.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=original";
const COMMA =
  "https://upload.wikimedia.org/wikipedia/commons/4/42/Liberation_War_Museum%2Cnew_building.jpg?utm_source=commons.wikimedia.org";
const BENGALI =
  "https://upload.wikimedia.org/wikipedia/commons/a/ab/%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE.jpg?utm_source=commons.wikimedia.org";

describe("thumbWidthFor", () => {
  it("snaps to the smallest allowed width that covers the request", () => {
    assert.equal(thumbWidthFor(1), 250);
    assert.equal(thumbWidthFor(250), 250);
    assert.equal(thumbWidthFor(251), 330);
    assert.equal(thumbWidthFor(330), 330);
    assert.equal(thumbWidthFor(331), 500);
    assert.equal(thumbWidthFor(500), 500);
    assert.equal(thumbWidthFor(640), 960);
    assert.equal(thumbWidthFor(960), 960);
    assert.equal(thumbWidthFor(1920), 1920);
  });

  it("caps at the largest step and handles bad input", () => {
    assert.equal(thumbWidthFor(4000), 1920);
    assert.equal(thumbWidthFor(Number.NaN), 250);
    assert.equal(thumbWidthFor(-5), 250);
  });

  it("never returns a width outside the allowed list", () => {
    for (let width = 0; width <= 5000; width += 7) {
      assert.ok(
        (WIKIMEDIA_THUMB_WIDTHS as readonly number[]).includes(thumbWidthFor(width)),
        `width ${width}`,
      );
    }
  });
});

describe("wikimediaLoader", () => {
  it("rewrites an original to a thumbnail and drops the tracking query", () => {
    assert.equal(
      wikimediaLoader({ src: ASAD, width: 300 }),
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Asad_gate.jpg/330px-Asad_gate.jpg",
    );
  });

  it("keeps a percent-encoded comma in the file name", () => {
    assert.equal(
      wikimediaLoader({ src: COMMA, width: 480 }),
      "https://upload.wikimedia.org/wikipedia/commons/thumb/4/42/Liberation_War_Museum%2Cnew_building.jpg/500px-Liberation_War_Museum%2Cnew_building.jpg",
    );
  });

  it("keeps a percent-encoded non-Latin file name", () => {
    assert.equal(
      wikimediaLoader({ src: BENGALI, width: 720 }),
      "https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE.jpg/960px-%E0%A6%AC%E0%A6%BE%E0%A6%82%E0%A6%B2%E0%A6%BE.jpg",
    );
  });

  it("ignores quality", () => {
    assert.equal(
      wikimediaLoader({ src: ASAD, width: 300, quality: 10 }),
      wikimediaLoader({ src: ASAD, width: 300, quality: 90 }),
    );
  });

  it("matches the file extension case-insensitively", () => {
    const upper = "https://upload.wikimedia.org/wikipedia/commons/1/1a/Photo.JPG";
    assert.equal(
      wikimediaLoader({ src: upper, width: 100 }),
      "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Photo.JPG/250px-Photo.JPG",
    );
  });

  it("passes an existing thumbnail through unchanged", () => {
    const thumb =
      "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Asad_gate.jpg/500px-Asad_gate.jpg";
    assert.equal(wikimediaLoader({ src: thumb, width: 960 }), thumb);
  });

  it("passes another host through unchanged", () => {
    const other = "https://www.geograph.org.uk/photos/00/00/1.jpg";
    assert.equal(wikimediaLoader({ src: other, width: 500 }), other);
  });

  it("passes svg, tif, pdf and video files through unchanged", () => {
    for (const file of ["Map.svg", "Scan.tif", "Scan.tiff", "Doc.pdf", "Clip.webm", "NoExt"]) {
      const src = `https://upload.wikimedia.org/wikipedia/commons/3/3c/${file}`;
      assert.equal(wikimediaLoader({ src, width: 500 }), src, file);
    }
  });

  it("passes a non-https or malformed URL through unchanged", () => {
    const http = "http://upload.wikimedia.org/wikipedia/commons/f/f0/Asad_gate.jpg";
    assert.equal(wikimediaLoader({ src: http, width: 500 }), http);
    assert.equal(wikimediaLoader({ src: "not a url", width: 500 }), "not a url");
  });

  it("does not match a look-alike host", () => {
    const fake =
      "https://upload.wikimedia.org.evil.example/wikipedia/commons/f/f0/Asad_gate.jpg";
    assert.equal(wikimediaLoader({ src: fake, width: 500 }), fake);
  });
});

describe("classifyMediaUrl", () => {
  it("labels originals, thumbnails, and everything else", () => {
    assert.equal(classifyMediaUrl(ASAD), "wikimedia-original");
    assert.equal(
      classifyMediaUrl(
        "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f0/Asad_gate.jpg/500px-Asad_gate.jpg",
      ),
      "wikimedia-thumb",
    );
    assert.equal(classifyMediaUrl("https://example.com/a.jpg"), "other");
    assert.equal(
      classifyMediaUrl("https://upload.wikimedia.org/wikipedia/commons/3/3c/Map.svg"),
      "other",
    );
    assert.equal(classifyMediaUrl("garbage"), "other");
  });
});
