// More desktop sections: the stage timeline, breakpoints on a real
// resize and the pointer-scrubbed frame sequence.
import type { Page } from "playwright-core";
import { P } from "./bundle";
import { shot, type Kit } from "./kit";

export async function stages(k: Kit, pg: Page): Promise<void> {
  k.say("\n## stages: a timeline of named stages");
  await P(pg, "scrollTo", "stages", 0.3);
  await P(pg, "mount", "stages");
  const rows = [];
  for (const [n, wait] of [["1-start", 0], ["2-intro", 350],
    ["3-glow", 700], ["4-outro", 800], ["5-end", 1000]] as const) {
    await pg.waitForTimeout(wait);
    rows.push(await shot(k, pg, "stages", `stages-${n}`,
      ["opacity", "scale", "glow", "turn"]));
  }
  const names = (await P<string[]>(pg, "stages", "stages"))
    .map(s => s.split("@")[0]);
  k.check(`stages named in order: ${names.join(", ")}`,
    names.join() === "intro,glow,outro");
  const last = rows[4]!;
  k.check("ends on the last stage and stops", last.s["playing"] === false
    && Math.abs(last.p["opacity"]! - 0.2) < 1e-9);
}

export async function breakpoints(k: Kit, pg: Page): Promise<void> {
  k.say("\n## breakpoints: a real resize picks the rules");
  const keys = ["scale", "glow"];
  await pg.setViewportSize({ width: 1100, height: 700 });
  await P(pg, "mount", "breakpoints");
  const d = await shot(k, pg, "breakpoints", "breakpoints-1-1100", keys);
  await pg.setViewportSize({ width: 700, height: 700 });
  await pg.waitForTimeout(150);
  const t = await shot(k, pg, "breakpoints", "breakpoints-2-700", keys);
  await pg.setViewportSize({ width: 390, height: 700 });
  await pg.waitForTimeout(150);
  const m = await shot(k, pg, "breakpoints", "breakpoints-3-390", keys);
  await pg.setViewportSize({ width: 1100, height: 700 });
  await pg.waitForTimeout(150);
  const b = await shot(k, pg, "breakpoints", "breakpoints-4-back-1100",
    keys);
  k.check("1100 wide: desktop rule", d.p["scale"] === 1.15);
  k.check("700 wide: tablet rule", t.p["scale"] === 0.9);
  k.check("390 wide: the base", m.p["scale"] === 0.7);
  k.check("back to 1100: same as before, same picture", b.sha === d.sha);
}

export async function scrub(k: Kit, pg: Page): Promise<void> {
  k.say("\n## scrub: a frame sequence driven by the pointer");
  const box = () => P<{ x: number; y: number; w: number; h: number }>(
    pg, "box", "scrubPosition");
  await P(pg, "mount", "scrubPosition");
  await P(pg, "scrollTo", "scrubPosition", 0.3);
  const b = await box();
  const seen: number[] = [];
  for (const [n, f] of [["1-left", 0.01], ["2-middle", 0.5],
    ["3-right", 0.99]] as const) {
    await pg.mouse.move(b.x + b.w * f, b.y + 100, { steps: 6 });
    await pg.waitForTimeout(500);
    seen.push((await shot(k, pg, "scrubPosition", `scrub-position-${n}`,
      [])).frame);
  }
  k.check(`position mode picks frames ${seen.join(", ")} of 12`,
    seen[0] === 0 && seen[1] === 6 && seen[2] === 11);
  await P(pg, "mount", "scrubTrail");
  await P(pg, "scrollTo", "scrubTrail", 0.3);
  const c = await P<typeof b>(pg, "box", "scrubTrail");
  const tr: number[] = [];
  await pg.mouse.move(c.x + c.w * 0.01, c.y + 100);
  for (const [n, f] of [["1-half", 0.5], ["2-wrapped", 0.99]] as const) {
    await pg.mouse.move(c.x + c.w * f, c.y + 100, { steps: 12 });
    await pg.waitForTimeout(500);
    tr.push((await shot(k, pg, "scrubTrail", `scrub-trail-${n}`,
      [])).frame);
  }
  k.check(`trail mode advances with travel: ${tr.join(", ")}`,
    tr[0]! >= 5 && tr[0]! <= 7 && tr[1]! <= 1);
}
