// A website call must name its order (LEDGER 5af): a test of the runner's
// own mechanics gives it a made-up one, the way a command-line caller does.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "rv-order-")),
  "order.json");
fs.writeFileSync(file, JSON.stringify({ orderId: "o-test",
  sector: "software", signed: [] }));
process.env.MF_ORDER_FILE = file;

/** The lines a real seat adds for every point its message lists. */
export function barLines(prompt: string): string {
  // the listed points alone: the guides number their own rules alike
  const listed = prompt.split("### The points, by number\n")
    .slice(1).map((part) => part.split("\n\n")[0]).join("\n");
  const ids = [...new Set([...listed.matchAll(/^- ([a-z0-9-]+-\d+):/gm)]
    .map((m) => m[1]))];
  if (ids.length === 0) return "";
  const how = prompt.includes("You judge:") ? "yes - seen on the screen"
    : "the work answers this point plainly";
  return `\n<bar>\n${ids.map((i) => `${i}: ${how}`).join("\n")}\n</bar>`;
}
