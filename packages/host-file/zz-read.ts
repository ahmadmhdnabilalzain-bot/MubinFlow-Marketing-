import { openFileHost } from "./src";
async function main() {
  const open = await openFileHost(process.argv[2]!,
    { allowInsideRepository: true });
  if (!open.ok) { console.log(`OPEN FAILED: ${open.message}`); return; }
  const l = await open.host.ports.store.list("demo-bakery", "document");
  if (!l.ok) throw new Error(l.message);
  console.log(`opens: ok; read ${l.records.length}: ${l.records
    .map((r) => r.record.envelope.artifact).sort().join(" ")}`);
  await open.host.close();
}
main();
