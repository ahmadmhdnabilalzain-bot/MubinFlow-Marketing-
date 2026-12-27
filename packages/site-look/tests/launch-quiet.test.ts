// The locked browser asks for the page it was sent to and nothing else:
// left to itself the full Chromium calls its maker's sign-in host.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { findChromium } from "../src/chromium";
import { launch } from "../src/session";

describe("the locked browser", () => {
  it.runIf(findChromium())("calls no host of its own", async () => {
    const asked: string[] = [];
    const door = createServer((q, r) => { asked.push(q.url!);
      r.end("<p>here</p>"); });
    door.on("connect", (q, socket) => { asked.push(q.url!);
      socket.destroy(); });
    await new Promise<void>((ok) => door.listen(0, "127.0.0.1", ok));
    const { port } = door.address() as AddressInfo;
    const browser = await launch({} as never, { address:
      `http://127.0.0.1:${port}` } as never);
    const page = await (await browser.newContext()).newPage();
    await page.goto("http://demo.example/");
    await page.waitForTimeout(6000);
    await browser.close();
    door.close();
    expect(asked.filter((u) => !u.startsWith("http://demo.example/")))
      .toEqual([]);
  }, 60_000);
});
