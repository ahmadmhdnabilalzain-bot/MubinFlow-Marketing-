// A font server that is busy for a moment must not cost a client a piece.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, expect, it } from "vitest";
import { download } from "../src/fonts";

let close = () => {};
afterEach(() => close());

async function server(codes: number[]) {
  const asked: number[] = [];
  const s = createServer((_, res) => {
    const code = codes[Math.min(asked.length, codes.length - 1)] ?? 200;
    asked.push(code);
    res.writeHead(code).end("font");
  });
  await new Promise<void>((done) => { s.listen(0, "127.0.0.1", done); });
  close = () => { s.close(); };
  const { port } = s.address() as AddressInfo;
  return { url: `http://127.0.0.1:${port}/f`, asked };
}

it("asks a busy server again and gets the font", async () => {
  const s = await server([503, 503, 200]);
  expect((await download(s.url, 1)).toString()).toBe("font");
  expect(s.asked).toEqual([503, 503, 200]);
});

it("gives up after three, with the reason", async () => {
  const s = await server([503]);
  await expect(download(s.url, 1)).rejects.toThrow(/503/);
  expect(s.asked).toHaveLength(3);
});

it("does not ask again for a font that is not there", async () => {
  const s = await server([404]);
  await expect(download(s.url, 1)).rejects.toThrow(/404/);
  expect(s.asked).toHaveLength(1);
});
