import type { Server } from "node:http";
import { request } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MARKETING_MAX_BODY, marketingListen } from "../src/http";

let server: Server;
let port = 0;

beforeAll(async () => {
  server = await marketingListen({ baseUrl: "http://127.0.0.1" }, 0);
  port = (server.address() as AddressInfo).port;
});
afterAll(() => { server.closeAllConnections(); server.close(); });

/** Posts a body and gives the status; `declared` sends its length. */
const post = (body: string, declared: boolean) => new Promise<number>(
  (ok, no) => {
    const req = request({ port, path: "/mcp", method: "POST", headers: {
      "content-type": "application/json",
      accept: "application/json, text/event-stream",
      ...(declared ? { "content-length": Buffer.byteLength(body) }
        : { "transfer-encoding": "chunked" }) } }, (res) => {
      res.resume();
      ok(res.statusCode!);
    });
    req.on("error", no);
    req.end(body);
  });

const ping = (pad: number) => JSON.stringify({ jsonrpc: "2.0", id: 1,
  method: "ping", params: { pad: "a".repeat(pad) } });

describe("the size of a request", () => {
  it.each([true, false])("is limited (length declared: %s)",
    async (declared) => {
      expect(await post(ping(MARKETING_MAX_BODY), declared)).toBe(413);
    });

  it("lets a request under the limit through", async () => {
    expect(await post(ping(100_000), true)).toBe(200);
  });
});
