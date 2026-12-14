// Presence check for a Content Credentials (C2PA) manifest in a file.
// Usage: node c2pa-sniff.mjs <file>. It looks for the container marks
// the C2PA specification names (JPEG APP11 with a JUMBF box, the PNG
// "caBX" chunk, a "c2pa" JUMBF label). It does NOT validate: no
// signature, hash or trust list is read. Exit 0 = marks found.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const has = (buf, s) => buf.indexOf(Buffer.from(s, "latin1")) >= 0;

export function sniff(buf) {
  const kind = buf.subarray(0, 2).equals(Buffer.from([0xff, 0xd8])) ? "jpeg"
    : buf.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex")) ? "png"
    : buf.subarray(4, 8).toString("latin1") === "ftyp" ? "bmff" : "other";
  const marks = [];
  if (kind === "jpeg") {
    for (let i = 2; i + 4 < buf.length && buf[i] === 0xff;) {
      const m = buf[i + 1];
      if (m === 0xda) break;
      const len = buf.readUInt16BE(i + 2);
      if (m === 0xeb && buf.subarray(i + 4, i + 4 + len).includes("jumb")) {
        marks.push("APP11+jumb");
      }
      i += 2 + len;
    }
  }
  if (kind === "png" && has(buf, "caBX")) marks.push("caBX");
  if (has(buf, "jumb") && has(buf, "c2pa")) marks.push("jumb+c2pa label");
  return { kind, marks, verdict: marks.length ? "marks-found" : "no-marks" };
}

const main = process.argv[1] && pathToFileURL(process.argv[1]).href;
if (import.meta.url === main) {
  const r = sniff(fs.readFileSync(process.argv[2]));
  console.log(JSON.stringify(r));
  console.log("not validated: signature, hashes and trust list unread");
  process.exit(r.marks.length ? 0 : 1);
}
