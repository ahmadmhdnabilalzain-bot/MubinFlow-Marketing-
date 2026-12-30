// The live check (LEDGER 4lo): the site is on the client's own domain.
// HTTPS answers there and each built page is served as built. We never
// host it (4qt), so no address of ours is looked for. Handing over files
// proves none of this. The record it returns is what the job files;
// nothing here writes.
import { createHash } from "node:crypto";
import type { Http } from "./http";

export type BuiltPage = { path: string; bytes: Uint8Array };
export type LiveInput = {
  domain: string; pages: readonly BuiltPage[]; version: number; at: string;
};
export type LiveResult = {
  domain: string; version: number; at: string;
  https: boolean;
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

/** Runs the checks; `passed` only when all hold. */
export async function liveCheck(http: Http, i: LiveInput): Promise<LiveResult> {
  const problems: string[] = [];
  const pages = [];
  for (const p of i.pages) pages.push(await page(http, i.domain, p));
  const https = pages.length > 0 && pages.some((p) => p.status === 200);
  if (!https) problems.push("HTTPS did not answer on the domain");
  for (const p of pages.filter((x) => !x.matchesBuild)) {
    problems.push(`${p.path} is not served as built (status ${p.status})`);
  }
  if (pages.length === 0) problems.push("no built page was named");
  const passed = https && pages.every((p) => p.matchesBuild);
  return { domain: i.domain, version: i.version, at: i.at, https,
    pages, passed, problems };
}
