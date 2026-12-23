import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { safeFetch } from "../src/safe";

// The check is told a public address; the connection, a private one.
vi.mock("node:dns/promises", () => ({
  lookup: async () => [{ address: "93.184.216.34", family: 4 }] }));
vi.mock("node:dns", () => ({ lookup: (_h: string, _o: unknown,
  done: (e: null, l: object[]) => void) =>
  done(null, [{ address: "127.0.0.1", family: 4 }]) }));

let server: Server;
let port = 0;
let asked = 0;
beforeAll(async () => {
  server = createServer((_q, res) => { asked++; res.end("inside"); });
  await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
  port = (server.address() as AddressInfo).port;
});
afterAll(() => { server.close(); });

describe("the ordinary fetch", () => {
  it("connects only to an address it has judged", async () => {
    await expect(safeFetch(`http://rebind.test:${port}/`, { gapMs: 0 }))
      .rejects.toThrow(/private/);
    expect(asked).toBe(0);
  });
});
