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
  // The platforms' stated limits are the operator's data: no connector
  // supplies a capability row or a quota (gaps 8 and 11). Each demo
  // row gets a day quota, and X gets rows of its own.
  const quota = { amount: 100, per: "day", heldBy: "account" };
  const source = { page: "https://docs.example/x", date: day };
  for (const c of marketingDemoCapabilities({})) {
    await put("capability", c.operation === "publish" ? { ...c, quota }
      : c);
  }
  for (const kind of ["text", "image", "short-video"]) {
    await put("capability", { platform: "x", operation: "publish",
      contentKind: kind, offered: true, source, limits: [], quota,
      holderConfirmsEachPost: false, consentsToAsk: [] });
  }
  for (const operation of ["read", "readResults"]) {
    await put("capability", { platform: "x", operation, offered: true,
      source, limits: [], holderConfirmsEachPost: false,
      consentsToAsk: [] });
  }
  return { opened: ["switch", "cost-table", "default-mix",
    "published-figures", "capability"] };
}
