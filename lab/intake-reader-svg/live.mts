import { readFileSync } from "node:fs";
import { createIntakeReader, sdkSee } from "../../packages/intake-reader/src/index";
const D = "../../docs/briefs/site-v3-client/";
const files = ["brand/mubinflow-wordmark-ink.svg",
  "brand/mubinflow-wordmark-paper.svg", "brand/favicon.svg",
  "brand/app-icon-180.png", "source.js"];
const { reader } = createIntakeReader({ see: sdkSee(),
  sink: { file: (r) => console.log("RECORD", JSON.stringify({ ext: r.extension, kind: r.kind, outcome: r.outcome, pages: r.pages, leftOut: r.leftOut, model: r.model, costMicros: r.costMicros })) } });
for (const f of files) {
  const r = await reader({ bytes: new Uint8Array(readFileSync(D + f)),
    extension: f.split(".").pop()!, purpose: "other" });
  console.log(f, r.ok ? `read=true textLen=${r.text.length} head=${JSON.stringify(r.text.slice(0, 90))}` : `read=false reason=${r.reason}`);
}
