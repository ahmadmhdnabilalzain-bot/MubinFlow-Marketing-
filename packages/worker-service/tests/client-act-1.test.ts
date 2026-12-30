// A client act followed by another while a seat cannot answer. Stand-ins.
import { expect, it } from "vitest";
import { AdsSilent } from "../src/ads-ports";
import { at, own, rig } from "./ads-kit";

it("two changes before the first is answered: both, one round", async () => {
  const r = rig();
  let down = true;
  const notes: string[] = [];
  r.ports.preview.rewrite = async (_c, _o, old, note) => {
    if (down) throw new AdsSilent("no answer came.");
    notes.push(note);
    return { ...old, text: { en: "Warm bread", ar: old.text.ar } };
  };
  await r.pay();
  r.st.linked = [own("meta"), own("tiktok")];
  await r.tick(at(0));
  const revise = (note: string, h: number) => r.act({ kind: "revise",
    creative: "cr-meta", note, at: at(h) });
  revise("shorter headline", 1); await r.tick(at(1));
  revise("blue photo", 2); await r.tick(at(2));
  down = false;
  for (let h = 3; h < 12; h++) await r.tick(at(h));
  expect(notes.join(" | ")).toMatch(/shorter headline[^]*blue photo/);
  expect(r.st.rounds).toBe(1);
});
