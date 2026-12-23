// The free capture of the gap-lib elements: one picture sheet per unit,
// English light and Arabic dark, each element at rest and on hover.
// Run: node --import tsx src/elements/kit-sheet.ts <out dir>
import { card, renderSheet, type Shot } from "./check";
import { ACTION_ELEMENTS } from "./actions";
import { FEEDBACK_ELEMENTS } from "./feedback";
import { LAYOUT_ELEMENTS } from "./layout";
import { CHART_ELEMENTS } from "./charts";
import { UNIT as CHARTS } from "./charts/unit";
import { UNIT as ACTIONS } from "./actions/unit";
import { UNIT as FEEDBACK } from "./feedback/unit";
import { UNIT as LAYOUT } from "./layout/unit";
import type { Page } from "playwright-core";

const out = process.argv[2] ?? "docs/verification/gap-lib-ui";

async function states(p: Page, id: string): Promise<Shot[]> {
  const shots = [await card(p, id, "at rest")];
  const hit = p.locator(`[data-spec=${id}] :is(a,button)`).first();
  if (await hit.count()) {
    await hit.hover();
    await p.waitForTimeout(350);
    shots.push(await card(p, id, "on hover"));
    await p.mouse.move(0, 0);
  }
  return shots;
}

for (const [slug, unit, specs] of [["layout", LAYOUT, LAYOUT_ELEMENTS],
  ["actions", ACTIONS, ACTION_ELEMENTS],
  ["feedback", FEEDBACK, FEEDBACK_ELEMENTS],
  ["charts", CHARTS, CHART_ELEMENTS]] as const) {
  await renderSheet({ entry: unit.entry, slug, states,
    items: specs.map((s) => ({ id: s.id, name: s.name })) }, out);
  console.log(`${slug}: ${specs.length} elements`);
}
