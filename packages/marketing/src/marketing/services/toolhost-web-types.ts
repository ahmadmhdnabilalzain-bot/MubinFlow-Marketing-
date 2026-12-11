// What `web_read` and `web_capture` call: the reader and the capture
// of our own packages, or a stand-in that a test passes. The packages
// are loaded when first used, so a host that never reads a page does
// not load a browser library.
import type {
  CaptureOptions, CaptureResult,
} from "@payroll/marketing-web-capture";
import type {
  CrawlOptions, CrawlResult, MapOptions, MapResult, ReadOptions,
  ReadResult,
} from "@payroll/marketing-web-read";

/** The four calls the two tools make. */
export type MarketingWebTools = {
  read(url: string, o: ReadOptions): Promise<ReadResult>;
  map(url: string, o: MapOptions): Promise<MapResult>;
  crawl(url: string, o: CrawlOptions): Promise<CrawlResult>;
  capture(url: string, o: CaptureOptions): Promise<CaptureResult>;
};

/** The packages' own calls, loaded on first use. */
export function marketingWebDefault(upstream?: string): MarketingWebTools {
  const reader = () => import("@payroll/marketing-web-read");
  const seer = () => import("@payroll/marketing-web-capture");
  const up = upstream ? { upstream } : {};
  return {
    read: async (u, o) => (await reader()).read(u, { ...up, ...o }),
    map: async (u, o) => (await reader()).map(u, { ...up, ...o }),
    crawl: async (u, o) => (await reader()).crawl(u, { ...up, ...o }),
    capture: async (u, o) => (await seer()).capture(u, { ...up, ...o }),
  };
}
