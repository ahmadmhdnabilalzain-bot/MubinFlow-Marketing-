import { describe, expect, it } from "vitest";
import { marketingWorker } from "../../../src/marketing";
import { postAction, release, workerHost } from "./worker-kit";

type Mode = "throw" | "reject" | "junk";
const JUNK = [undefined, null, {}, { ok: true }, { ok: false }, "x", 7,
  { ok: true, records: "no" }, { ok: true, instant: 5 }, []];

/** Every method of every port the worker holds, made to fail at the
 * nth call (counting all of them): thrown, rejected or answered with
 * junk. */
function chaos(ports: any, at: number, mode: Mode) {
  let n = 0;
  const wrap = (obj: any) => new Proxy(obj, { get(t, k) {
    const v = t[k];
    if (typeof v !== "function") return v;
    return (...x: unknown[]) => {
      if (++n !== at) return v.apply(t, x);
      if (mode === "throw") throw new Error("chaos");
      if (mode === "reject") return Promise.reject(new Error("chaos"));
      return Promise.resolve(JUNK[at % JUNK.length]);
    };
  } });
  const out: any = { ...ports };
  for (const k of ["store", "clock", "audit", "notify", "connector"]) {
    out[k] = wrap(ports[k]);
  }
  return out;
}

describe("a port that fails at any call never breaks a method", () => {
  it.each(["throw", "reject", "junk"] as const)("%s", async (mode) => {
    for (let at = 1; at <= 160; at++) {
      const h = await workerHost();
      const a = await postAction(h, 1);
      await release(h, 901, [a]);
      const w = marketingWorker(chaos(h.host.ports, at, mode),
        h.host.capabilities.worker);
      for (const call of [
        () => w.runDue({}),
        () => w.runClient({ client: h.client }),
        () => w.confirmHolder({ client: h.client, action: a.id })]) {
        const r: any = await call();
        expect(typeof r?.ok, `${mode} at ${at}`).toBe("boolean");
      }
      // whatever broke, the post never went out twice
      expect(h.conn.actedCount(), `${mode} at ${at}`).toBeLessThanOrEqual(1);
    }
  }, 120_000);
});

describe("an input that throws when read", () => {
  it("is refused at every method", async () => {
    const h = await workerHost();
    const bomb = () => new Proxy({}, { get() { throw new Error("x"); },
      has() { throw new Error("x"); }, ownKeys() { throw new Error("x"); },
      getOwnPropertyDescriptor() { throw new Error("x"); } });
    for (const call of [() => h.worker.runDue(bomb() as never),
      () => h.worker.runClient(bomb() as never),
      () => h.worker.confirmHolder(bomb() as never)]) {
      expect(await call()).toMatchObject({ ok: false,
        code: "invalid-input" });
    }
  });
});
