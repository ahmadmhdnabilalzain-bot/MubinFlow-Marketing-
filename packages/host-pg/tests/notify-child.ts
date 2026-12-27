// A process that puts notices into a real database and is killed.
import { marketingKeyedId } from "@payroll/marketing/marketing";
import { connectPg, openPgHost } from "../src";

const [url, schema] = process.argv.slice(2) as [string, string];
const r = await openPgHost(await connectPg(url, { max: 2,
  searchPath: schema }));
if (!r.ok) process.exit(2);
for (let i = 1; i <= 3; i += 1) {
  const sent = await r.host.ports.notify.put("demo-bakery", {
    to: { kind: "operator" }, kind: "to-read",
    refersTo: ["team-queue", "ads-held"], idempotencyKey:
      marketingKeyedId("team-matter", "demo-bakery", `k-${i}`) });
  console.log(sent.ok ? `sent ${i}` : "refused");
}
process.kill(process.pid, "SIGKILL");
