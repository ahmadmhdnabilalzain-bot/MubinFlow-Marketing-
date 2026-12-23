// A render that resumes keeps the frames already paid for, checked
// whole, makes only the missing ones, and collects a job whose answer
// was lost. RunPod is scripted.
import { mkdtempSync, readFileSync, readdirSync, writeFileSync }
  from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { crc32 } from "node:zlib";
import { describe, expect, it } from "vitest";
import { coffeeShot, runpodBlenderRenderer } from "../src";

const chunk = (type: string, data: Buffer) => {
  const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
};
const PNG = Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"),
  chunk("IHDR", Buffer.alloc(13)), chunk("IDAT", Buffer.alloc(4)),
  chunk("IEND", Buffer.alloc(0))]);
const reply = (o: object) => ({ ok: true, status: 200,
  text: async () => JSON.stringify(o) }) as unknown as Response;
const SHOT = coffeeShot({ width: 270, height: 480, seconds: 1 }, 1);
const tmp = () => mkdtempSync(path.join(tmpdir(), "paid-"));

/** A worker that fails as told: `dies` refuses that frame's job,
 * `mute` loses every status read of it. */
function stand(jobs: string, dies = 0, mute = 0) {
  const sent: number[] = [];
  const f = (async (url: string, init: any) => {
    if (url.endsWith("/run")) {
      const n = Number(JSON.parse(init.body).input.args[3].split(":")[0]);
      if (n === dies) throw new Error("HTTP 400 refused");
      sent.push(n);
      return reply({ id: `j${n}` });
    }
    const n = Number(url.split("/j").pop());
    if (n === mute) throw new Error("socket hang up");
    return reply({ status: "COMPLETED", output: { ok: true, files: [
      { name: `frame_${String(n).padStart(4, "0")}.png`, kind: "image",
        data_b64: PNG.toString("base64") }] } });
  }) as unknown as typeof fetch;
  const r = runpodBlenderRenderer({ endpointId: "ep", key: "k", jobs,
    fetch: f, sleep: async () => {}, guard: () => undefined });
  return { sent, render: (to: number, outDir = tmp()) =>
    r.render(SHOT, { outDir, from: 1, to }) };
}

describe("a render that resumes", () => {
  it("makes only the frames it has not paid for", async () => {
    const jobs = tmp();
    await expect(stand(jobs, 3).render(4)).rejects.toThrow();
    const again = stand(jobs);
    const out = await again.render(4);
    expect(again.sent).toEqual([3, 4]);
    expect(out.files).toHaveLength(4);
    expect(readFileSync(out.files[0]!)).toEqual(PNG);
  });

  it("makes again a kept frame that is cut short", async () => {
    const jobs = tmp();
    await stand(jobs).render(2);
    const dir = path.join(jobs, "frames");
    const first = readdirSync(dir).find((n) => n.endsWith(".png"))!;
    writeFileSync(path.join(dir, first), PNG.subarray(0, 30));
    const again = stand(jobs);
    await again.render(2);
    expect(again.sent).toHaveLength(1);
  });

  it("collects the frame whose answer was lost", async () => {
    const jobs = tmp();
    await expect(stand(jobs, 0, 2).render(2)).rejects
      .toThrow("hang up");
    const again = stand(jobs);
    const out = await again.render(2);
    expect(again.sent).toEqual([]);
    expect(out.files).toHaveLength(2);
  });
});
