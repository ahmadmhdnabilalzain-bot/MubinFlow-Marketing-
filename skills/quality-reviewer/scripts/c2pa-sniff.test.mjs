import test from "node:test";
import assert from "node:assert/strict";
import { sniff } from "./c2pa-sniff.mjs";

const seg = (m, body) => {
  const b = Buffer.from(body, "latin1");
  const h = Buffer.from([0xff, m, 0, 0]);
  h.writeUInt16BE(b.length + 2, 2);
  return Buffer.concat([h, b]);
};
const soi = Buffer.from([0xff, 0xd8]);
const sos = Buffer.from([0xff, 0xda, 0, 2]);

test("finds a JUMBF box in a JPEG APP11 segment", () => {
  const f = Buffer.concat([soi, seg(0xeb, "JP\0\0\0\0\0\0jumb c2pa"), sos]);
  const r = sniff(f);
  assert.equal(r.kind, "jpeg");
  assert.ok(r.marks.includes("APP11+jumb"));
});

test("edge: a plain JPEG and a tiny buffer report no marks", () => {
  const f = Buffer.concat([soi, seg(0xe0, "JFIF\0"), sos]);
  assert.equal(sniff(f).verdict, "no-marks");
  assert.equal(sniff(Buffer.from([1, 2, 3])).kind, "other");
});
