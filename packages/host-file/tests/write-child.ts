// A process that writes some records, entries and a file, then dies
// without closing anything. Prints what it made, then kills itself.
import { openFileHost } from "../src";

const [folder, count] = process.argv.slice(2) as [string, string];
const r = await openFileHost(folder, { allowInsideRepository: true });
if (!r.ok) {
  console.log(JSON.stringify({ refused: r.code }));
  process.exit(2);
}
const { ports } = r.host;
const WHO = { kind: "agent", agent: "account-manager" } as const;
const at = "2026-12-06T09:00:00.000Z";
for (let i = 1; i <= Number(count); i += 1) {
  const refersTo = [`00000000-0000-4000-8000-${i.toString(16)
    .padStart(12, "0")}`];
  await ports.audit.append("demo-bakery", { who: WHO, at, kind: "move",
    refersTo });
}
const put = await ports.files.put("demo-bakery", { purpose: "media",
  bytes: new Uint8Array([9, 8, 7]), extension: "png" });
console.log(JSON.stringify({ put }));
process.kill(process.pid, "SIGKILL");
