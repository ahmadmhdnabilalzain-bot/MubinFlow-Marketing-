// Fetches every page and route of the application, signed out and
// signed in as the client's owner and as the operator, and prints the
// status of each. Exits 1 when any answer is a 5xx or the server is
// unreachable.
//
// Usage: tsx scripts/route-sweep.ts <base-url> [--json]
// The server needs the development sign-in (MARKETING_DEV_SIGNIN=1,
// which production refuses), so for a built app start it with
// NODE_ENV=development next start. Make the run folder with
// scripts/make-demo-run.ts first.
import { readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright") as
  typeof import("playwright");
const APP = path.resolve(import.meta.dirname, "../src/app");
const CLIENT = "demo-bakery";

export type Row = { route: string; url: string; who: string;
  status: number; to?: string | undefined };

/** Every route's address pattern, e.g. /client/piece/[id]. */
export function routes(dir = APP, rel = ""): string[] {
  const out: string[] = [];
  for (const n of readdirSync(path.join(dir, rel)).sort()) {
    const p = path.join(rel, n);
    if (statSync(path.join(dir, p)).isDirectory()) {
      out.push(...routes(dir, p));
    } else if (/^(page\.tsx|route\.ts)$/.test(n)) {
      out.push("/" + rel.split(path.sep).filter(Boolean).join("/"));
    }
  }
  return out;
}

const rx = (route: string) => new RegExp("^" + route
  .replace(/\[\.\.\.\w+\]/g, ".+").replace(/\[\w+\]/g, "[^/?#]+") + "$");

/** Addresses to try for a pattern: links seen on pages, else a guess. */
export function addresses(route: string, seen: Set<string>): string[] {
  if (!route.includes("[")) return [route || "/"];
  const hit = [...seen].filter((h) => rx(route).test(h));
  if (hit.length) return hit.slice(0, 3);
  return [route.replace(/\[\.\.\.\w+\]/g, "a/b")
    .replace(/\[client\]/g, CLIENT).replace(/\[\w+\]/g, "x")];
}

async function cookieFor(base: string, person: string): Promise<string> {
  const b = await chromium.launch();
  try {
    const page = await b.newPage();
    page.setDefaultTimeout(120_000); // a cold dev server compiles slowly
    await page.goto(`${base}/sign-in`);
    await page.selectOption("select", person);
    await page.click("form:has(select) button");
    await page.waitForLoadState("networkidle");
    const jar = await page.context().cookies();
    return jar.map((c: { name: string; value: string }) =>
      `${c.name}=${c.value}`).join("; ");
  } finally { await b.close(); }
}

async function get(base: string, url: string, cookie: string) {
  const r = await fetch(base + url, { redirect: "manual",
    headers: cookie ? { cookie } : {},
    signal: AbortSignal.timeout(120_000) });
  const body = r.status < 300 ? await r.text() : "";
  // A page that answers 200 but shows an error overlay still fails.
  const shown = /Module parse failed|Application error|Unhandled Runtime/
    .test(body);
  return { status: shown ? 599 : r.status,
    to: r.headers.get("location") ?? undefined,
    links: [...body.matchAll(/href="(\/[^"#]*)"/g)].map((m) => m[1]!) };
}

async function fetchRow(base: string, who: string, cookie: string,
  route: string, url: string): Promise<Row & { links: string[] }> {
  try {
    const r = await get(base, url, cookie);
    return { route, url, who, ...r };
  } catch (e) {
    return { route, url, who, status: 0, to: String(e), links: [] };
  }
}

export async function sweep(base: string): Promise<Row[]> {
  const people: [string, string][] = [["signed-out", ""],
    ["owner", await cookieFor(base, "owner")],
    ["operator", await cookieFor(base, "operator")]];
  const seen = new Set<string>(); const rows: Row[] = [];
  for (const pass of [0, 1]) { // the first pass finds the links
    rows.length = 0;
    for (const route of routes()) {
      for (const [who, cookie] of people) {
        for (const url of addresses(route, seen)) {
          const { links, ...row } = await fetchRow(base, who, cookie,
            route || "/", url);
          links.forEach((l) => seen.add(l)); rows.push(row);
        }
      }
    }
    if (pass === 0 && seen.size === 0) break;
  }
  return rows;
}

if (process.argv[1] === import.meta.filename) {
  const base = (process.argv[2] ?? "http://localhost:3000")
    .replace(/\/$/, "");
  sweep(base).then((rows) => {
    for (const r of rows) {
      const to = r.to ? ` -> ${r.to}` : "";
      console.log(`${r.status}\t${r.who}\t${r.url}${to}`);
    }
    const bad = rows.filter((r) => r.status === 0 || r.status >= 500);
    console.log(`${rows.length} answers, ${bad.length} failing`);
    process.exit(bad.length ? 1 : 0);
  });
}
