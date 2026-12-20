// A supplied GLB that is damaged, huge or out of its folder must be
// refused in words (GlbRefused), never a raw RangeError or a hang.
import { mkdtempSync, truncateSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GlbRefused, resolveGlb } from "../src";
import { makeGlb } from "./glb-fixture";

const spec = (o: object = {}) => ({ kind: "glb" as const, file: "m.glb",
  size: 20, licence: "CC0-1.0" as const, source: "test", loop: true,
  rate: 1, ...o });
const put = (b: Buffer, name = "m.glb") => {
  const d = mkdtempSync(path.join(tmpdir(), "glbd-"));
  writeFileSync(path.join(d, name), b);
  return d;
};

/** The same GLB with its JSON chunk changed by `fn`. */
function edit(b: Buffer, fn: (j: Record<string, any>) => void): Buffer {
  const len = b.readUInt32LE(12);
  const json = JSON.parse(b.subarray(20, 20 + len).toString("utf8"));
  fn(json);
  let text = Buffer.from(JSON.stringify(json));
  text = Buffer.concat([text, Buffer.alloc((4 - text.length % 4) % 4, 32)]);
  const rest = b.subarray(20 + len);
  const head = Buffer.from(b.subarray(0, 20));
  head.writeUInt32LE(12 + 8 + text.length + rest.length, 8);
  head.writeUInt32LE(text.length, 12);
  return Buffer.concat([head, text, rest]);
}

const refused = (dir: string, o: object = {}) =>
  () => resolveGlb(spec(o), dir);

describe("a damaged GLB is refused in words", () => {
  it("one cut short in its data", () => {
    const whole = makeGlb();
    const dir = put(whole.subarray(0, whole.length - 60));
    expect(refused(dir)).toThrow(GlbRefused);
  });

  it("one whose JSON is not JSON", () => {
    const b = Buffer.from(makeGlb());
    b.write("{{{{", 20);
    expect(refused(put(b))).toThrow(GlbRefused);
  });

  it("nodes that contain themselves", () => {
    const dir = put(edit(makeGlb(), (j) => {
      j.nodes[0].children = [0];
    }));
    expect(refused(dir)).toThrow(/nodes|loop/);
    expect(refused(dir)).toThrow(GlbRefused);
  });

  it("a scene that names a node the file does not have", () => {
    const dir = put(edit(makeGlb(), (j) => { j.scenes[0].nodes = [9]; }));
    expect(refused(dir)).toThrow(GlbRefused);
  });

  it("an accessor that reads past the data", () => {
    const dir = put(edit(makeGlb(), (j) => { j.accessors[0].count = 5e5; }));
    expect(refused(dir)).toThrow(/past the end|beyond/);
  });

  it("an accessor with no data and an absurd count", () => {
    const dir = put(edit(makeGlb(), (j) => {
      delete j.accessors[1].bufferView;
      j.accessors[1].count = 3e8;
    }));
    expect(refused(dir)).toThrow(GlbRefused);
  });

  it("a file far over 20 MB, without reading it into memory", () => {
    const d = mkdtempSync(path.join(tmpdir(), "glbd-"));
    const f = path.join(d, "m.glb");
    writeFileSync(f, makeGlb());
    truncateSync(f, 3e9);
    expect(refused(d)).toThrow(/the limit is 20971520/);
  });

  it("a name that leaves the asset folder", () => {
    const dir = put(makeGlb(), "m.glb");
    expect(refused(dir, { file: "../m.glb" })).toThrow(/inside/);
    const abs = path.join(dir, "m.glb");
    expect(refused(path.join(dir, "sub"), { file: abs }))
      .toThrow(/inside/);
    expect(() => resolveGlb(spec(), dir)).not.toThrow();
  });
});
