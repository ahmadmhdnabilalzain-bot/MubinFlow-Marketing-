import { createServer } from "node:http";
import { afterAll, describe, expect, it } from "vitest";
import { launch } from "./e2e/launch";

const node = (script: string) => ({ command: process.execPath,
  args: (port: number) => ["-e", script, String(port)],
  env: () => process.env, cwd: process.cwd(), ready: "/sign-in" });
const SERVE = "require('http').createServer((q,s)=>s.end('mine'))"
  + ".listen(+process.argv[1])";

describe("the browser tests' server", () => {
  const leftover = createServer((_q, s) => s.end("leftover"));
  afterAll(() => { leftover.close(); });

  it("fails at once when the application stops", async () => {
    const at = Date.now();
    await expect(launch(node("console.error('boom');process.exit(3)")))
      .rejects.toThrow(/did not start \(exit 3\):\s+boom/);
    expect(Date.now() - at).toBeLessThan(20_000);
  }, 30_000);

  it("fails when it never answers", async () => {
    await expect(launch({ ...node("setInterval(()=>{},1000)"),
      waitMs: 700 })).rejects.toThrow(/no answer in time/);
  });

  it("uses a port of its own, never one already served", async () => {
    await new Promise<void>((r) => leftover.listen(0, r));
    const taken = (leftover.address() as { port: number }).port;
    const app = await launch(node(SERVE));
    expect(app.url).not.toBe(`http://localhost:${taken}`);
    expect(await (await fetch(`${app.url}/sign-in`)).text()).toBe("mine");
    app.stop();
  }, 30_000);
});
