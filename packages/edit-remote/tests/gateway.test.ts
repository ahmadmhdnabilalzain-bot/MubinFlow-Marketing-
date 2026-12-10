import { describe, expect, it } from "vitest";
import { gateway } from "../src/gateway";
import { BASE, TOKEN, fakeEnv, seam } from "./support/fake";

const none = async () => new Response("no", { status: 500 });

async function setup(now = Date.now) {
  const env = await fakeEnv();
  const http = seam(env, none, now);
  return { env, http, gw: gateway({ base: BASE, token: TOKEN, http }) };
}

const sign = (http: typeof fetch, body: unknown, token = TOKEN) =>
  http(`${BASE}/sign`, { method: "POST", body: JSON.stringify(body),
    headers: { authorization: `Bearer ${token}` } });

describe("the file gateway", () => {
  it("stores and returns an object through signed addresses", async () => {
    const { gw } = await setup();
    await gw.put("jobs/a/in/x.bin", new Uint8Array([1, 2, 3]));
    expect([...(await gw.get("jobs/a/in/x.bin")) as Uint8Array])
      .toEqual([1, 2, 3]);
    expect(await gw.get("jobs/a/none")).toBeNull();
  });

  it("refuses /sign without the right token", async () => {
    const { http } = await setup();
    const body = { key: "a/b", method: "GET" };
    expect((await sign(http, body, "wrong")).status).toBe(401);
    expect((await http(`${BASE}/sign`, { method: "POST",
      body: JSON.stringify(body) })).status).toBe(401);
  });

  it("refuses bad keys, methods and lifetimes", async () => {
    const { http } = await setup();
    for (const b of [{ key: "../x", method: "GET" },
      { key: "/x", method: "GET" }, { key: "a b", method: "GET" },
      { key: "a/b", method: "DELETE" },
      { key: "a/b", method: "GET", ttlSeconds: 7201 },
      { key: "a/b", method: "GET", ttlSeconds: 0 }])
      expect((await sign(http, b)).status).toBe(400);
  });

  it("refuses a tampered, wrong-method or expired address", async () => {
    let t = 1_000_000_000_000;
    const { http } = await setup(() => t);
    const r = await sign(http, { key: "a/b", method: "PUT",
      ttlSeconds: 60 });
    const url = ((await r.json()) as { url: string }).url;
    const put = (u: string, method = "PUT") => http(u, { method,
      body: method === "PUT" ? "hi" : null });
    expect((await put(url.replace("a/b", "a/c"))).status).toBe(403);
    expect((await put(url.slice(0, -2) + "00")).status).toBe(403);
    expect((await put(url, "GET")).status).toBe(403);
    expect((await put(url)).status).toBe(200);
    t += 61_000;
    expect((await put(url)).status).toBe(403);
  });

  it("answers 404 for anything else", async () => {
    const { http } = await setup();
    expect((await http(`${BASE}/x`)).status).toBe(404);
  });
});
