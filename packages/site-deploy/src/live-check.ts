// The live check (LEDGER 4lo): the site is on the client's own domain.
// HTTPS answers, DNS points at the host, and each built page is served
// as built. Handing over files proves none of this. The record it
// returns is what the job files; nothing here writes.
import { createHash } from "node:crypto";
import type { Http } from "./http";
import { type Expected, type Resolver, recordProblems }
  from "./resolve-check";

export type BuiltPage = { path: string; bytes: Uint8Array };
export type LiveInput = {
  domain: string; pointsAt: Pick<Expected, "type" | "content">;
  pages: readonly BuiltPage[]; version: number; at: string;
};
export type LiveResult = {
  domain: string; version: number; at: string;
  https: boolean; dnsPointsAtHost: boolean;
  pages: { path: string; status: number; matchesBuild: boolean }[];
  passed: boolean; problems: string[];
};

const sha = (b: Uint8Array) => createHash("sha256").update(b).digest("hex");

async function page(
  http: Http, domain: string, p: BuiltPage,
): Promise<LiveResult["pages"][number]> {
  try {
    const r = await http({ method: "GET", url: `https://${domain}${p.path}`,
      headers: {} });
    return { path: p.path, status: r.status,
      matchesBuild: r.status === 200 && sha(r.body) === sha(p.bytes) };
  } catch { return { path: p.path, status: 0, matchesBuild: false }; }
}

/** Runs the three checks; `passed` only when all three hold. */
export async function liveCheck(
  http: Http, resolver: Resolver, i: LiveInput,
): Promise<LiveResult> {
  const problems: string[] = [];
  const pages = [];
  for (const p of i.pages) pages.push(await page(http, i.domain, p));
  const https = pages.length > 0 && pages.some((p) => p.status === 200);
  if (!https) problems.push("HTTPS did not answer on the domain");
  for (const p of pages.filter((x) => !x.matchesBuild)) {
    problems.push(`${p.path} is not served as built (status ${p.status})`);
  }
  if (pages.length === 0) problems.push("no built page was named");
  let dnsProblems: string[];
  try {
    dnsProblems = await recordProblems(resolver,
      [{ name: i.domain, ...i.pointsAt }]);
  } catch (e) {
    dnsProblems = [`DNS could not be read: ${e instanceof Error
      ? e.message : "fault"}`];
  }
  problems.push(...dnsProblems);
  const dnsPointsAtHost = dnsProblems.length === 0;
  const passed = https && dnsPointsAtHost && pages.length > 0
    && pages.every((p) => p.matchesBuild);
  return { domain: i.domain, version: i.version, at: i.at, https,
    dnsPointsAtHost, pages, passed, problems };
}
