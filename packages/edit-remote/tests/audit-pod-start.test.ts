// After a server error the machine asked for may be running: RunPod is
// looked at before another is started. RunPod is scripted.
import { describe, expect, it } from "vitest";
import { startPod } from "../src/runpod";

const gpus = [{ id: "A", gb: 16, usdPerHour: 0.2 },
  { id: "B", gb: 16, usdPerHour: 0.3 }];
const page = (pods: object[], nextCursor: string | null = null) =>
  Response.json({ pods, pagination: { hasNextPage: nextCursor !== null,
    nextCursor } });

/** `posts` answers each start in turn; `list` answers each look. */
function scripted(posts: (() => Response)[],
  list: (url: URL) => Response) {
  const calls: string[] = [];
  let n = 0;
  const http = (async (u: string, init?: RequestInit) => {
    calls.push(init?.method ?? "GET");
    return init?.method === "POST" ? posts[n++]!() : list(new URL(u));
  }) as typeof fetch;
  return { calls, http };
}
const start = (http: typeof fetch) => startPod({ image: "i", name: "mf-j1",
  env: {}, gpus, http, sleep: async () => {} });
const err = () => new Response("upstream", { status: 502 });
const reset = (): Response => { throw new Error("connection reset"); };
const made = () => Response.json({ id: "p2", cost: 0.3 });
const mine = { id: "p1", name: "mf-j1", cost: 0.2, gpu: { id: "A" } };

describe("a start that may have happened", () => {
  const busy = () => new Response("Service Unavailable",
  { status: 503 });

describe("a start that may have happened", () => {
  it.each([["a 502", err], ["a busy service", busy],
    ["a dropped connection", reset]])(
    "takes the running machine after %s", async (_w, post) => {
      const s = scripted([post, made], () => page([mine]));
      expect(await start(s.http)).toEqual({ id: "p1", gpu: "A",
        usdPerHour: 0.2 });
      expect(s.calls).toEqual(["POST", "GET"]);
    });

  it("reads every page of the list", async () => {
    const s = scripted([err, made], (u) => u.searchParams.get("cursor")
      ? page([mine]) : page([{ id: "x", name: "other" }], "c2"));
    expect((await start(s.http)).id).toBe("p1");
    expect(s.calls).toEqual(["POST", "GET", "GET"]);
  });

  it("starts the next when the list shows none", async () => {
    const s = scripted([err, made], () => page([]));
    expect((await start(s.http)).id).toBe("p2");
    expect(s.calls).toEqual(["POST", "GET", "POST"]);
  });

  it.each([["an error", () => new Response("no", { status: 500 })],
    ["no list", () => Response.json({})], ["nothing", reset]])(
    "starts no other when the look answers %s", async (_w, list) => {
      const s = scripted([err, made], list);
      await expect(start(s.http)).rejects.toThrow(/mf-j1 may be running/);
      expect(s.calls.filter((c) => c === "POST")).toHaveLength(1);
    });
});
