// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { AdsSilent } from "../src/ads-ports";
import { at, own, rig } from "./ads-kit";

it("the rewrite row stays through an own edit, and closes once the "
  + "writer answers", async () => {
  const r = rig();
  let down = true;
  r.ports.preview.rewrite = async (_c, _o, old) => {
    if (down) throw new AdsSilent("no answer came.");
    return old;
  };
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(at(0));
  r.act({ kind: "revise", creative: "cr-meta", note: "warmer", at: at(1) });
  for (let h = 1; h < 12; h++) await r.tick(at(h));
  const open = async () => (await r.records.list<{ status: string }>(
    "senior-queue")).filter((x) => x.key.includes("ads-rewrite")
    && x.value.status === "open").length;
  expect(await open()).toBe(1);
  r.act({ kind: "edit", creative: "cr-meta", en: "Warm bread",
    ar: "خبز دافئ", at: at(12) });
  await r.tick(at(12));
  expect(await open()).toBe(1);
  down = false;
  for (let h = 18; h < 40; h += 6) await r.tick(at(h));
  expect(await open()).toBe(0);
});
