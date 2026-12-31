// The editable card (LEDGER 4hy): the client or any print shop can
// change the names later, so the card goes out as live text too.
import { parseIdentity } from "@payroll/marketing-brand-kit";
import { describe, expect, it } from "vitest";
import { editableCheck } from "../src/editable-card";
import { MIMETYPE } from "../src/idml/writer";
import { buildBusinessKit } from "../src/kit";
import { parseSheet } from "../src/types";
import { readZip } from "../src/zip";
import { identity, rawSheet } from "./fixtures";

const one = rawSheet.people[0]!;
const person = (en: string, ar: string) => ({ ...one,
  name: { en, ar },
  email: `${en.split(" ")[0]!.toLowerCase()}@kuthban.example` });
const three = { ...rawSheet, people: [one,
  person("Omar Al Suwaidi", "عمر السويدي"),
  person("Noura Al Ketbi", "نورة الكتبي")] };
const NAMES = three.people.flatMap((p) => [p.name.en, p.name.ar]);
const IDML = "print/card-editable.idml";

const build = () => buildBusinessKit({ identity, sheet: three });

describe("the editable card in the kit", () => {
  it("is in the kit, with one line on changing the names", async () => {
    const kit = await build();
    const paths = kit.files.map((f) => f.path);
    expect(paths).toContain(IDML);
    const how = kit.files.find(
      (f) => f.path === "print/card-editable-how-to.txt")!;
    const [line, arabic, ...more] = how.bytes.toString().trim().split("\n");
    expect(more).toEqual([]);
    expect(line).toMatch(/change a name/);
    expect(arabic).toMatch(/^لتغيير اسم/);
    expect(line).toContain("Inter");
    expect(line).toContain("Noto Sans Arabic");
    expect(line).toContain("not yet opened in InDesign");
  }, 120_000);

  it("opens as a valid package holding the names as text", async () => {
    const buf = (await build()).files.find((f) => f.path === IDML)!.bytes;
    const z = readZip(buf);
    expect([...z.keys()][0]).toBe("mimetype");
    expect(z.get("mimetype")!.toString()).toBe(MIMETYPE);
    expect(buf.readUInt16LE(8)).toBe(0);
    const map = z.get("designmap.xml")!.toString();
    for (const [, r] of map.matchAll(/src="([^"]+)"/g)) {
      expect(z.has(r!), r).toBe(true);
    }
    for (const [n, b] of z) {
      if (!n.endsWith(".xml")) continue;
      const open: string[] = [];
      const body = b.toString().replace(/<\?[\s\S]*?\?>/g, "");
      for (const m of body.matchAll(/<(\/?)([\w:.-]+)[^>]*?(\/?)>/g)) {
        if (m[3]) continue;
        if (m[1]) expect(open.pop(), n).toBe(m[2]);
        else open.push(m[2]!);
      }
      expect(open, n).toEqual([]);
    }
    const stories = [...z].filter(([n]) => n.startsWith("Stories/"))
      .map(([, b]) => b.toString()).join("");
    for (const name of NAMES) {
      expect(stories).toContain(`<Content>${name}</Content>`);
    }
  }, 120_000);

  it("has CMYK swatches, no font file, the logo and RTL type", async () => {
    const z = readZip((await build()).files.find(
      (f) => f.path === IDML)!.bytes);
    const colours = z.get("Resources/Graphic.xml")!.toString();
    expect(colours).toMatch(/Color\/CardInk/);
    expect(colours).not.toMatch(/Space="RGB"/);
    expect([...z.keys()].some((k) => /\.(ttf|otf|woff2?)$/i.test(k)))
      .toBe(false);
    const spreads = [...z].filter(([n]) => n.startsWith("Spreads/"))
      .map(([, b]) => b.toString()).join("");
    expect(spreads.match(/<Page /g)).toHaveLength(6);
    expect(spreads).toContain("<Polygon");
    expect(z.get("Resources/Styles.xml")!.toString())
      .toContain('ParagraphDirection="RightToLeftDirection"');
  }, 120_000);

  it("fails its own check without the template or a name", async () => {
    const kit = await build();
    const names = NAMES;
    expect(editableCheck(kit.files, names).ok).toBe(true);
    const without = kit.files.filter((f) => f.path !== IDML);
    const none = editableCheck(without, names);
    expect(none.ok).toBe(false);
    expect(none.detail.join()).toContain(IDML);
    const miss = editableCheck(kit.files, [...names, "Nobody Here"]);
    expect(miss.ok).toBe(false);
    expect(miss.detail.join()).toContain("Nobody Here");
    expect(kit.checks.map((c) => c.name)).toContain("editable-card");
  }, 120_000);
});
