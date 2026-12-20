// A signed client brief for a test's jobs root (LEDGER 4su): the door
// refuses a call that names an order with no signed, current brief.
import fs from "node:fs";
import path from "node:path";

/** Writes docs/client-brief.json and order.json under `root`. */
export function plantBrief(root, order, over = {}) {
  const env = { artifact: "client-brief", client: order, version: 1,
    date: "2026-12-18", author: "client-onboarding",
    status: "signed-off", signOff: { by: "account-manager",
      date: "2026-12-18" }, clientApproval: { name: order,
      role: "client", date: "2026-12-18", proof: "typed Confirmed" },
    ...over.envelope };
  fs.mkdirSync(path.join(root, "docs"), { recursive: true });
  fs.writeFileSync(path.join(root, "docs", "client-brief.json"),
    JSON.stringify({ envelope: env, body: { goal: "a bakery site" } }));
  fs.writeFileSync(path.join(root, "order.json"), JSON.stringify({
    orderId: order, amendments: over.amendments ?? [] }));
}
