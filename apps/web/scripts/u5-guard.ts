// The change guard on the run folder the live run filed (LEDGER 4rk,
// 4rl): what each kind of request gets, in the window and after it.
// Usage: MARKETING_RUN_FOLDER=<folder> tsx scripts/u5-guard.ts
import { jobAct } from "../src/server/data/mine-job";
import { kit as hostKit } from "../src/server/host";
import { CLIENT } from "../tests/job-world";

const k = await hostKit();
const p = k.people().find((x) => x.key === "owner")!;
const s = k.signIn(p);
if (!s.ok) throw new Error(s.message);
const r = await k.ports.identity.current(s.session);
if (!r.ok) throw new Error(r.message);
const seat = { session: s.session, signer: r.signer, client: r.client,
  reader: "client" as const };
const job = "C-0012-J001";
const ask = async (words: string) => {
  const f = new FormData();
  f.set("request", words);
  const o = await jobAct(seat, CLIENT, job, "askChange", f);
  console.log(`ASK "${words}" -> ${JSON.stringify(o)}`);
};
await ask("Please change the concept");
await ask("Please design our logo too");
await ask("Our phone number is 050 111 2222");
const g = await k.ports.store.get(CLIENT, "concept-pick", job);
if (!g.ok) throw new Error("no pick");
const old = new Date(Date.now() - 400_000).toISOString();
await k.ports.store.replace(CLIENT, "concept-pick", { ...g.record,
  firstAt: old, lockedAt: new Date(Date.parse(old) + 300_000)
    .toISOString() }, g.version);
console.log("PICK aged 6 minutes (the lock has passed)");
await ask("Please change the concept");
const rounds = await k.ports.store.list(CLIENT, "job-adjustment");
console.log(`ROUNDS used: ${rounds.ok ? rounds.records.length : "?"}`);
await k.close();
process.exit(0);
