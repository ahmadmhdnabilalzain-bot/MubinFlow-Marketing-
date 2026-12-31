// A queue with one matter and scripted seats, for the team's tests.
import { marketingMemoryStore }
  from "@payroll/marketing/marketing";
import { memoryRecords }
  from "@payroll/marketing-worker-service";
import { type DecideDeps } from "../src/team-decide";
import { listQueue } from "../src/team-queue";
import { ALL_POINTS }
  from "../../../tools/lib/points-testkit.mjs";

export const AT = "2026-12-24T10:00:00.000Z";
export const say = (act: string, more: object = {}) =>
  JSON.stringify({ act, words: "the record shows it",
    points: ALL_POINTS, ...more });
export const yes = JSON.stringify({ settled: true, words: "that settles it",
  points: ALL_POINTS });
export const EN = "Your website is taking longer. We are trying again now.";
export const AR = "يستغرق موقعكم وقتاً أطول. نحاول مرة أخرى الآن.";

export async function rig(answers: Record<string, string>,
  kind = "launch-stuck", raiser?: string) {
  const records = memoryRecords(), asked: string[] = [];
  const retried: string[] = [], owner: string[][] = [];
  await records.put("senior-queue", "cafe/launch/J1", { client: "cafe",
    order: "J1", kind, at: AT, status: "open", reasons: ["failed"],
    ...raiser ? { seat: raiser } : {} });
  const store = marketingMemoryStore();
  // the signed brief a manager who rules on J1 is shown (5dp)
  const list = store.list.bind(store);
  store.list = (async (c: string, of: string, ...more: never[]) =>
    of === "document" ? { ok: true, records: [{ record: {
      jobNumber: "J1", envelope: { artifact: "client-brief",
        status: "signed-off", version: 1, clientApproval: {} },
      body: { goal: "sell more bread" } } }] }
      : (list as any)(c, of, ...more)) as never;
  const d: DecideDeps = { records, at: AT, store,
    seat: async () => async (a) => {
      asked.push(a.seat);
      return { text: answers[a.seat] ?? "I cannot say" };
    },
    retry: (c, j) => retried.push(`${c}/${j}`) > 0,
    host: { ports: { notify: { put: async () => ({ ok: true }) },
      store: { get: async () => ({ ok: false }) } } } as never,
    owner: async (_c, about) => void owner.push(about) };
  return { d, records, store, asked, retried, owner,
    item: async () => (await listQueue(records))[0]! };
}
