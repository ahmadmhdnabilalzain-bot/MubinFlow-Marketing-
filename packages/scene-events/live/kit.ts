// What every proof section shares: a shot (the canvas as a PNG plus the
// numbers read in the same instant) and a check that is counted and
// printed whether it passes or fails.
import type { Page } from "playwright-core";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import path from "node:path";
import { P } from "./bundle";

export interface Kit {
  out: string;
  lines: string[];
  failed: number;
  say(s: string): void;
  check(label: string, ok: boolean): void;
}

export function kit(out: string): Kit {
  const k: Kit = { out, lines: [], failed: 0,
    say: s => { k.lines.push(s); console.log(s); },
    check(label, ok) {
      if (!ok) k.failed++;
      k.say(`  ${ok ? "PASS" : "FAIL"}  ${label}`);
    } };
  return k;
}

export const num = (v: number | undefined): string =>
  v === undefined ? "-" : v.toFixed(2);

export interface Shot { name: string; sha: string;
  p: Record<string, number>; s: Record<string, unknown>; frame: number }

/** The canvas of panel `id` saved as `name`.png, with its numbers. */
export async function shot(k: Kit, page: Page, id: string,
  name: string, keys: string[]): Promise<Shot> {
  const url = await P<string>(page, "png", id);
  const buf = Buffer.from(url.slice(url.indexOf(",") + 1), "base64");
  writeFileSync(path.join(k.out, `${name}.png`), buf);
  const p = await P<Record<string, number>>(page, "params", id);
  const s = await P<Record<string, unknown>>(page, "state", id);
  const frame = await P<number>(page, "frame", id);
  const sha = createHash("sha256").update(buf).digest("hex").slice(0, 12);
  const vals = keys.map(x => `${x} ${num(p[x])}`).join("  ");
  const st = Object.entries(s).map(([a, b]) =>
    `${a} ${typeof b === "number" ? num(b) : String(b)}`).join(" ");
  k.say(`${name.padEnd(30)} ${vals}  | ${st}  frame ${frame}  ${sha}`);
  return { name, sha, p, s, frame };
}
