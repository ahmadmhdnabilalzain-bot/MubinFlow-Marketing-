import { appendFile, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { canonTop, sumTop } from "../src/canon";
import { openFileHost } from "../src";
import { child, tempDir } from "./kit";
import { fx } from "../../marketing/tests/marketing/kit";

const A = "demo-bakery";

describe("a host that stops without closing", () => {
  it("reads back what a killed process had written", async () => {
    const dir = await tempDir();
    const w = await child("write-child.ts", dir, "5");
    expect(w.signal).toBe("SIGKILL");
    const r = await openFileHost(dir, { allowInsideRepository: true });
    if (!r.ok) throw new Error(r.message);
    const { ports } = r.host;
    const t = (await ports.audit.list(A)) as any;
    expect(t.entries.map((e: any) => e.seq)).toEqual([1, 2, 3, 4, 5]);
    expect(await ports.audit.verify(A)).toMatchObject({
      verdict: { intact: true, entries: 5 } });
    expect(await ports.files.read(A, w.out.put.ref))
      .toEqual({ ok: true, bytes: new Uint8Array([9, 8, 7]) });
    await r.host.close();
  });
  it("keeps records, versions and ids across a clean close", async () => {
    const dir = await tempDir();
    const one = await openFileHost(dir, { allowInsideRepository: true });
    if (!one.ok) throw new Error(one.message);
    const s = one.host.ports.store;
    await s.create(A, "switch", fx("switch", A));
    const next = { ...fx("switch", A), review: "off", level: 2 };
    const r2 = await s.replace(A, "switch", next, 1);
    expect(r2).toMatchObject({ ok: true });
    const id = one.host.ids();
    await one.host.close();
    const two = await openFileHost(dir, { allowInsideRepository: true });
    if (!two.ok) throw new Error(two.message);
    expect(await two.host.ports.store.get(A, "switch", A))
      .toMatchObject({ ok: true, version: 2, record: { level: 2 } });
    expect(two.host.ids()).not.toBe(id);
    expect(Number.parseInt(two.host.ids().slice(-12), 16))
      .toBe(Number.parseInt(id.slice(-12), 16) + 2);
    await two.host.close();
  });
  it("keeps a transaction whole, and a refused one not at all", async () => {
    const dir = await tempDir();
    const one = await openFileHost(dir, { allowInsideRepository: true });
    if (!one.ok) throw new Error(one.message);
    const s = one.host.ports.store;
    await s.transaction(A, async (tx) => {
      await tx.create(A, "switch", fx("switch", A));
      return { ok: true } as never;
    });
    await s.transaction(A, async (tx) => {
      await tx.create(A, "profile", fx("client-profile", A));
      return { ok: false, code: "x", message: "no" } as never;
    });
    await one.host.close();
    const two = await openFileHost(dir, { allowInsideRepository: true });
    if (!two.ok) throw new Error(two.message);
    const p = two.host.ports.store;
    expect(await p.get(A, "switch", A)).toMatchObject({ ok: true });
    expect(await p.get(A, "profile", A)).toMatchObject({ ok: false });
    await two.host.close();
  });
});

describe("a folder is held by one process", () => {
  it("refuses a second open here and in another process", async () => {
    const dir = await tempDir();
    const one = await openFileHost(dir, { allowInsideRepository: true });
    if (!one.ok) throw new Error(one.message);
    const again = await openFileHost(dir, { allowInsideRepository: true });
    expect(again).toMatchObject({ ok: false, code: "locked" });
    const other = await child("write-child.ts", dir, "1");
    expect(other.out).toEqual({ refused: "locked" });
    await one.host.close();
    const after = await child("write-child.ts", dir, "1");
    expect(after.signal).toBe("SIGKILL");
  }, 30_000);
  it("refuses a folder inside the repository", async () => {
    const r = await openFileHost(new URL("../scratch", import.meta.url)
      .pathname);
    expect(r).toMatchObject({ ok: false, code: "inside-repository" });
  });
});

async function killedFolder() {
  const dir = await tempDir();
  await child("write-child.ts", dir, "4");
  return dir;
}

describe("a damaged folder", () => {
  it("cuts off a last line that was cut short", async () => {
    const dir = await killedFolder();
    const path = join(dir, "audit", `${A}.jsonl`);
    await appendFile(path, '{"entry":{"seq":5,"who"');
    const r = await openFileHost(dir, { allowInsideRepository: true });
    if (!r.ok) throw new Error(r.message);
    expect(r.host.recovered).toEqual([path]);
    expect(await r.host.ports.audit.verify(A)).toMatchObject({
      verdict: { intact: true, entries: 4 } });
    await r.host.close();
  });
  it("refuses a whole line that fails its check, naming it", async () => {
    const dir = await killedFolder();
    const path = join(dir, "audit", `${A}.jsonl`);
    const lines = (await readFile(path, "utf8")).split("\n");
    lines[2] = lines[2]!.replace("move", "move2");
    await writeFile(path, lines.join("\n"));
    const r = await openFileHost(dir, { allowInsideRepository: true });
    expect(r).toMatchObject({ ok: false, code: "damaged" });
    expect((r as any).message).toContain("line 3: fails its checksum");
  });
  it("refuses a changed entry whose line was made again", async () => {
    const dir = await killedFolder();
    const path = join(dir, "audit", `${A}.jsonl`);
    const lines = (await readFile(path, "utf8")).split("\n");
    const o = JSON.parse(lines[1]!);
    delete o.sum;
    o.entry.kind = "charge";
    lines[1] = canonTop({ ...o, sum: sumTop(o) });
    await writeFile(path, lines.join("\n"));
    const r = await openFileHost(dir, { allowInsideRepository: true });
    expect(r).toMatchObject({ ok: false, code: "damaged" });
    expect((r as any).message).toContain("breaks at entry 2");
  });
  it("refuses a trail whose last entry was removed", async () => {
    const dir = await killedFolder();
    const path = join(dir, "audit", `${A}.jsonl`);
    const lines = (await readFile(path, "utf8")).split("\n");
    lines.splice(3, 1);
    await writeFile(path, lines.join("\n"));
    const r = await openFileHost(dir, { allowInsideRepository: true });
    expect(r).toMatchObject({ ok: false, code: "damaged" });
    expect((r as any).message).toContain("the head says entry 4");
  });
  it("refuses a file whose bytes were changed", async () => {
    const dir = await killedFolder();
    const r = await openFileHost(dir, { allowInsideRepository: true });
    if (!r.ok) throw new Error(r.message);
    const put = (await r.host.ports.files.put(A, { purpose: "media",
      bytes: new Uint8Array([1, 2]), extension: "png" })) as any;
    await writeFile(join(dir, "files", put.ref), new Uint8Array([3]));
    expect(await r.host.ports.files.read(A, put.ref))
      .toMatchObject({ ok: false, code: "not-found" });
    await r.host.close();
    expect(await readdir(dir)).toContain("format.json");
  });
});
