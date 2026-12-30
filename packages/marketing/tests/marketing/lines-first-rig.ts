// A job with a built site, and the wait for a client's line on file.
import { createCited } from "./services/inputs-kit";
import {
  marketingMemoryStore, marketingOpenJob, type MarketingStore,
} from "../../src/marketing";
import { loadFixture } from "../../../contract/tests/marketing-fixture";

const C = "rimal-cafe";
const op = { kind: "agent", id: "operations-manager" } as const;

export async function adjustWorld() {
  const store: MarketingStore = marketingMemoryStore();
  let t = 0;
  const now = () => new Date(Date.UTC(2026, 11, 16, 9, 0, t++))
    .toISOString();
  await store.create("operator-own", "client-number",
    { client: "operator-own", n: 42, owner: C, at: now() });
  await store.create(C, "client-file", { client: C, number: "C-0042",
    strict: true, createdAt: now() });
  const j = await marketingOpenJob({ store, now }, { client: C,
    kind: "website", title: "Site", by: op });
  const job = j.ok ? j.job.number : "";
  const f = loadFixture("website-build");
  const { release: _r, ...base } = f["envelope"] as { release?: unknown };
  await createCited(store, C,
    { client: C, jobNumber: job,
    envelope: { ...base, client: C, version: 40, status: "signed-off",
      signOff: { by: "operations-manager", date: "2027-07-01" } },
    body: f["body"] } as never);
  const clock = { now: async () => ({ ok: true as const,
    instant: now() }) } as never;
  /** Waits until the client's words stand in the chat on file. */
  const until = async (chat: "adjust-chat" | "concept-chat"
    | "scene-chat", words: string) => {
    for (let n = 0; n < 200; n++) {
      const r = await store.get(C, chat, job);
      if (r.ok && r.record.turns.some((x) => x.text === words)) return;
      await new Promise((done) => setTimeout(done, 10));
    }
    throw new Error(`${chat}: the line was never saved`);
  };
  return { client: C, job, ports: { store, clock },
    me: { kind: "client", id: "owner" } as const, until };
}
