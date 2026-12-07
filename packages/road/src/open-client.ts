// WHERE THE ROAD DOES A PART'S WORK. No part of the product writes the
// records a walk needs beyond what sign-up and set-up keep: the switch
// (level, plan, pauses), the capabilities of each platform, the cost
// table, the default mix and the published figures. Only the pilot's
// seed does, for a client of its own. The road writes them here, from
// the contract's own fixtures, as the operator's hand would, and the
// account says so. This is the first gap of the road.
import {
  marketingDemoCapabilities, marketingFixture,
} from "@payroll/marketing/marketing";
import type { World } from "./world";

export async function openClient(w: World, client: string, by: {
  userId: string; name: string; role: string }) {
  const { store } = w.ports;
  const at = w.time.iso();
  const day = at.slice(0, 10);
  const put = async (c: string, rec: object) => {
    const r = await store.create(client, c as never, rec as never);
    if (!r.ok && r.code !== "exists") throw new Error(`${c}: ${r.message}`);
  };
  await put("switch", { ...marketingFixture("switch"), client,
    review: "on", planApproved: false, pauses: [], level: 0,
    changedAt: at, changedBy: by });
  await put("cost-table", marketingFixture("cost-table"));
  await put("default-mix", marketingFixture("default-mix"));
  await put("published-figures", { version: 1, updatedOn: day, rows: [] });
  for (const c of marketingDemoCapabilities({})) await put("capability", c);
  return { opened: ["switch", "cost-table", "default-mix",
    "published-figures", "capability"] };
}
