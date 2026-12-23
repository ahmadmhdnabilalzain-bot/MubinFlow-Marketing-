// Seeds the made-up client of the no-scope run (tools/scope-alert-run.mjs):
// a budget, a content choice and a profile, and no scope stored. A second
// argument names a record to leave out.
// Needs MARKETING_HOST_CONFIG and DATABASE_URL; migrations have run.
import { readFileSync } from "node:fs";
import { marketingFixture } from "@payroll/marketing/marketing";
import { buildHost, parseConfig } from "../src";

const c = parseConfig(JSON.parse(readFileSync(
  process.env["MARKETING_HOST_CONFIG"]!, "utf8")));
if (!c.ok) throw new Error(c.message);
const built = await buildHost(c.config, { migrate: false });
if (!built.ok) throw new Error(built.message);
const h = built.host, client = process.argv[2]!;
const must = (r: { ok: boolean; message?: string }) => {
  if (!r.ok) throw new Error(r.message);
};
must(await h.operator.costTable({ userId: "u-op", name: "Op",
  role: "operator" }, marketingFixture("cost-table")));
for (const [col, name] of [["period-budget", "period-budget"],
  ["profile", "client-profile"], ["content-choice", "content-choice"],
  ["settings", "client-settings"], ["switch", "switch"]] as const) {
  if (col === process.argv[3]) continue;
  must(await h.ports.store.create(client, col,
    { ...marketingFixture(name), client } as never));
}
await h.openClient(client, { userId: "u-owner", name: "Owner",
  role: "client-owner" });
await h.close();
