// The facts of a page, each measured on its own: one that could not
// be measured says so, with the reason, and the others stand.
import type { MarketingSiteFacts } from "@payroll/contract";
import type { Page } from "playwright-core";
import * as read from "./measure";
import type { Net } from "./net";

type Fact<T> = { measured: true; value: T }
  | { measured: false; why: string };

const CONTROLS = new RegExp("[\\u0000-\\u0008\\u000b-\\u001f\\u007f-\\u009f"
  + "\\u202a-\\u202e\\u2066-\\u2069]", "g");

/** Text from the page, safe to hold: no control or direction-forcing
 * characters, no run of spaces, at most 300 characters. */
export function clean(v: unknown, depth = 0): unknown {
  if (typeof v === "string") {
    return v.replace(CONTROLS, " ").replace(/[ \t]+/g, " ").trim()
      .slice(0, 300);
  }
  if (depth > 6) return null;
  if (Array.isArray(v)) return v.map((x) => clean(x, depth + 1));
  if (v !== null && typeof v === "object") {
    return Object.fromEntries(Object.entries(v).map(([k, x]) =>
      [k, clean(x, depth + 1)]));
  }
  return v;
}

/** Runs one measurement; its failure is a fact that says why. */
export async function fact<T>(f: () => Promise<T>): Promise<Fact<T>> {
  try {
    return { measured: true, value: clean(await f()) as T };
  } catch (e) {
    const why = String((e as Error)?.message ?? "not measured")
      .split("\n")[0] ?? "not measured";
    return { measured: false, why: String(clean(why)).slice(0, 200)
      || "not measured" };
  }
}

/** What the look gives the facts that are not read in the page. */
export type FactSources = {
  status: number; address: string; net: Net;
  file(path: string, kind: "sitemap" | "robots"):
  Promise<{ exists: boolean; status: number }>;
};

type Pics = ReturnType<typeof read.readPictures>;
const withWeight = (net: Net, p: Pics) =>
  ({ ...p, listed: p.listed.map((i) => ({ ...i,
    weightBytes: net.sizes.get(i.address) ?? null })) });

/** The page's facts, in the shape the contract gives them. */
export async function readFacts(page: Page, s: FactSources):
  Promise<MarketingSiteFacts> {
  const ev = <T>(f: () => T | Promise<T>) => fact(() => page.evaluate(f));
  const when = await ev(read.readTiming);
  const tidy = <T>(f: Fact<T>) => f as never;
  return {
    page: tidy(await fact(async () => ({ ...await page.evaluate(
      read.readPage), address: s.address, status: s.status }))),
    headings: tidy(await ev(read.readHeadings)),
    words: tidy(await ev(read.readWords)),
    links: tidy(await ev(read.readLinks)),
    pictures: tidy(await fact(async () => withWeight(s.net,
      await page.evaluate(read.readPictures)))),
    forms: tidy(await ev(read.readForms)),
    buttons: tidy(await ev(read.readButtons)),
    structuredData: tidy(await ev(read.readStructured)),
    marks: tidy(await ev(read.readMarks)),
    sitemap: tidy(await fact(() => s.file("/sitemap.xml", "sitemap"))),
    robotsFile: tidy(await fact(() => s.file("/robots.txt", "robots"))),
    weight: tidy(await fact(async () => {
      if (s.net.requests === 0) throw new Error("no request was counted");
      return { transferBytes: s.net.bytes, requests: s.net.requests };
    })),
    timing: tidy(when),
    consoleErrors: tidy(await fact(async () =>
      s.net.console.map((c) => c.slice(0, 200)).slice(0, 20))),
    fonts: tidy(await ev(read.readFonts)),
    colours: tidy(await ev(read.readColours)),
  };
}
