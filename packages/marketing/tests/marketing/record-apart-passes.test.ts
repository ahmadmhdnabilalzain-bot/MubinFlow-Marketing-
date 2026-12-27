// One bad client between two good ones: the pass serves both good ones.
import { describe, expect, it } from "vitest";
import {
  marketingBilling, marketingMemoryStore, marketingWorker,
} from "../../src/marketing";
import { workerHost } from "./services/worker-kit";

const BAD = "demo-bad";

/** `own` with BAD's reads throwing, every client listed, and who was read. */
function proxy<T extends object>(own: T, clients: string[],
  read: Set<string>, rows = false): T {
  return new Proxy(own, { get: (t, k) => {
    if (k === "operatorViewClientIds") {
      return async () => ({ ok: true, clients });
    }
    const f = (t as never)[k] as unknown;
    if (k !== "list" && k !== "get") return f;
    return async (client: string, kind: string, ...more: never[]) => {
      if (client === BAD && (rows || kind !== "alarm")) {
        throw new Error("a record that does not parse");
      }
      read.add(client);
      return (f as (...a: unknown[]) => unknown).call(t, client, kind,
        ...more);
    };
  } });
}

const event = (store: object, ref: string) => marketingBilling(
  { store, payments: { verifyEvent: async () => ({ ok: true, event: {
    id: ref, kind: "charge.succeeded", providerRef: ref } }) } } as never,
  {} as never, async () => ({}) as never)
  .event({ payload: "{}", signature: "s" });

describe("one bad client between two good ones", () => {
  it("billing event: the payment behind it is still looked for", async () => {
    const read = new Set<string>();
    const store = proxy(marketingMemoryStore(), ["demo-a", BAD, "demo-c"],
      read);
    await event(store, "ref1");
    expect(read.has("demo-a") && read.has("demo-c")).toBe(true);
  });

  it("publishing worker: the clients behind it are still run", async () => {
    const h = await workerHost();
    const read = new Set<string>();
    const store = proxy(h.host.ports.store,
      [h.client, BAD, "demo-zz"], read);
    const worker = marketingWorker({ ...h.host.ports, store },
      h.host.capabilities.worker);
    await worker.runDue({});
    expect(read.has("demo-zz")).toBe(true);
    expect(read.has(h.client)).toBe(true);
  });

  it("an alarm read that throws stops nobody either", async () => {
    const read = new Set<string>();
    const store = proxy(marketingMemoryStore(), ["demo-a", BAD, "demo-c"],
      read, true);
    await event(store, "ref2");
    expect(read.has("demo-c")).toBe(true);
  });
});
