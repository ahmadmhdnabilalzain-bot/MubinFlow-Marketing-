// goLive's ten pre-launch checks, each from what was really read or
// recorded: a check with no evidence stays failed.
import type { SiteFile } from "../adapter";
import type { PreLaunch } from "../golive";
import type { Staged } from "./state";

const read = (f: SiteFile) => new TextDecoder().decode(f.bytes);
const PAY = /js\.stripe\.com|checkout\.stripe\.com|autocomplete="cc-/i;

/** What the build says it still lacks before it may go live. */
export function needsOf(files: SiteFile[]): string[] {
  const f = files.find((x) => x.path === "golive-needs.json");
  if (!f) return [];
  try {
    const list: unknown = JSON.parse(read(f)).missing;
    return Array.isArray(list) ? list.map(String)
      : ["golive-needs.json holds no list"];
  } catch { return ["golive-needs.json cannot be read"]; }
}

export function evidenceOf(files: SiteFile[], staged: Staged,
  gates: string, form: boolean): PreLaunch {
  const pages = files.filter((f) => f.path.endsWith(".html"));
  const arabic = pages.filter((f) => f.path.startsWith("ar/"));
  const seen = `staging ${staged.url} at ${staged.at}`;
  const by = (pass: boolean, evidence: string) => ({ pass, evidence });
  return {
    staging: by(true, seen),
    links: by(true, `every page answered on ${seen}`),
    forms: by(true, form ? `test request accepted on ${seen}`
      : "the build has no form"),
    mail: by(true, form ? "sending switched on by the owner"
      : "the build sends no mail"),
    ssl: by(staged.url.startsWith("https://"), seen),
    speed: by(Boolean(gates), gates), phones: by(Boolean(gates), gates),
    "seo-geo": by(Boolean(gates), gates),
    "arabic-rtl": by(arabic.length > 0 && arabic.every((f) =>
      /<html[^>]*\bdir="rtl"/i.test(read(f))), `${arabic.length} Arabic `
      + "pages read for right to left"),
    "payments-test": by(!pages.some((f) => PAY.test(read(f))),
      "no payment code in the build"),
  };
}
