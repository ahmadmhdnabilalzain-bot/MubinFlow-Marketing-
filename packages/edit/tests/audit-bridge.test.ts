import { describe, expect, it } from "vitest";
import { processSession } from "../src/resolve-bridge";

const hello = (s: ReturnType<typeof processSession>) =>
  (s as unknown as { hello(p: object): Promise<unknown> }).hello({});

describe("a bridge that misbehaves", () => {
  it("fails the call when the program cannot start", async () => {
    const s = processSession(["/no/such/python"]);
    await expect(hello(s)).rejects.toThrow(/bridge stopped/);
  });
  it("passes over a line that is not an answer", async () => {
    const s = processSession([process.execPath, "-e",
      "process.stdin.once('data',()=>{console.log('licence notice');"
      + "console.log(JSON.stringify({id:1,ok:true,result:'hi'}))})"]);
    await expect(hello(s)).resolves.toBe("hi");
    s.kill();
  });
});
