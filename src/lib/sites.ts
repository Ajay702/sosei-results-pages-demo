import kettleOld from "@/fixtures/kettle-old.html?raw";
import kettleNew from "@/fixtures/kettle-new.html?raw";
import hartleyOld from "@/fixtures/hartley-old.html?raw";
import hartleyNew from "@/fixtures/hartley-new.html?raw";
import bloomOld from "@/fixtures/bloom-old.html?raw";
import bloomNew from "@/fixtures/bloom-new.html?raw";

/** Mirrors what a go-live capture already stores: both versions plus project metadata. */
export interface GoLiveCapture {
  slug: string;
  business: string;
  industry: string;
  city: string;
  liveUrl: string;
  previousUrl: string;
  capturedAt: string;
  oldHtml: string;
  newHtml: string;
  /** true for the bundled fictional examples */
  sample: boolean;
}

export const SAMPLE_CAPTURES: GoLiveCapture[] = [
  {
    slug: "copper-kettle-york", business: "The Copper Kettle", industry: "Hospitality", city: "York",
    liveUrl: "https://copperkettle.example", previousUrl: "copperkettle-york.example/index.html",
    capturedAt: "2026-11-18T10:24:00Z", oldHtml: kettleOld, newHtml: kettleNew, sample: true,
  },
  {
    slug: "hartley-sons-stockport", business: "Hartley & Sons Plumbing", industry: "Trades", city: "Stockport",
    liveUrl: "https://hartleyplumbing.example", previousUrl: "hartley-plumbing.example",
    capturedAt: "2026-11-27T15:02:00Z", oldHtml: hartleyOld, newHtml: hartleyNew, sample: true,
  },
  {
    slug: "bloom-dental-bristol", business: "Bloom Dental Studio", industry: "Health", city: "Bristol",
    liveUrl: "https://bloomdental.example", previousUrl: "bloomdentalstudio.example",
    capturedAt: "2026-12-02T09:41:00Z", oldHtml: bloomOld, newHtml: bloomNew, sample: true,
  },
];
