// Adds to a demo run folder a piece the client sent back once: the
// maker's second version is asked of the client again, and the
// client's first comment is kept. Usage: tsx scripts/add-returned.ts
// <folder>
import { marketingPayloadHash } from "@payroll/contract";
import { openPilot } from "@payroll/marketing-pilot";
import { marketingFixture } from "@payroll/marketing/marketing";
import { CLIENT, ROOT, scripted } from
  "../../../packages/pilot/tests/kit";
import { png } from "./add-pieces";

const ID = "00000000-0000-4000-8000-000000b00003";
const OLD = "00000000-0000-4000-8000-000000b00103";
const NEW = "00000000-0000-4000-8000-000000b00203";

async function main(folder: string) {
  const o = await openPilot({ folder, root: ROOT, session: scripted(),
    parallel: 4 });
  if (!o.ok) throw new Error(o.message);
  const { store, files } = o.pilot.ports;
  const f = await files.put(CLIENT, { purpose: "media", extension: "png",
    bytes: png(160, 200, [90, 120, 190]) });
  if (!f.ok) throw new Error(f.message);
  const post = { ...marketingFixture("post"), id: ID, client: CLIENT,
    platform: "instagram", kind: "image", media: [f.ref],
    words: "Our blue cup is back on the counter, filled at seven.",
    dueAt: "2026-12-10T06:00:00Z", state: "ready" };
  const w = await store.create(CLIENT, "post", post as never);
  if (!w.ok) throw new Error(w.message);
  const act = (id: string, state: string, key: string) => ({
    ...marketingFixture("action"), id, client: CLIENT, state,
    classId: "publish-post-made-after-calendar-release",
    agent: "social-media-manager", platform: "instagram",
    payload: { type: "post", ref: ID,
      hash: marketingPayloadHash("post", { n: 3, state }) },
    carriesArabic: false, dueAt: "2026-12-10T06:00:00Z",
    idempotencyKey: key, allowedBy: { by: "awaiting", person: "client" } });
  for (const a of [act(OLD, "cancelled", "key-returned-old"),
    act(NEW, "stored", "key-returned-new")]) {
    const x = await store.create(CLIENT, "action", a as never);
    if (!x.ok) throw new Error(x.message);
  }
  const c = await store.create(CLIENT, "client-change", {
    id: "00000000-0000-4000-8000-000000b00303", client: CLIENT,
    by: { userId: "u-owner-9", name: "Noor Owner",
      role: "client-owner" }, about: { type: "piece", post: ID,
      action: OLD }, wordsData: "Show the blue cup, not the white one.",
    at: "2026-12-08T09:00:00Z" } as never);
  if (!c.ok) throw new Error(c.message);
  await o.pilot.close();
}

main(process.argv[2] ?? "").catch((e) => { console.error(e);
  process.exit(1); });
