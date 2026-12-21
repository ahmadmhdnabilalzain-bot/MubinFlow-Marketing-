// W-AD-SCRIPTS: a video creative that carries a script is shown to the
// client only when the script passes the script check.
import { describe, expect, it } from "vitest";
import type { AdScript } from "@payroll/engine/marketing";
import { at, C, ORDER, own, rig, START } from "./ads-kit";
// @ts-expect-error the fixtures are a plain .mjs module of the tools
import { BAD, BAD_SHAPES, GOOD } from
  "../../../tools/lib/ad-script-fixtures.mjs";

const creativesOf = async (r: ReturnType<typeof rig>) => Object.keys((
  await r.records.get<{ creatives: object }>("ads-order", `${C}/${ORDER}`)
  )?.creatives ?? {});

async function shown(script: AdScript | undefined,
  shape?: string) {
  const r = rig();
  await r.pay(); r.st.linked = [own("meta"), own("tiktok")];
  const show = r.ports.preview.show;
  r.ports.preview.show = async (c, o, plan) => {
    const s = await show(c, o, plan);
    return { ...s, creatives: s.creatives.map((x) => ({ ...x,
      ...(script ? { script } : {}), ...(shape ? { shape } : {}) })) };
  };
  await r.tick(START);
  await r.tick(at(1));
  return creativesOf(r);
}

describe("the script check on an ads creative", () => {
  it("shows a creative whose script passes", async () => {
    expect((await shown(GOOD.CLINIC)).length).toBe(2);
  });
  it("does not show a creative whose script fails", async () => {
    for (const [, bad] of BAD) expect(await shown(bad)).toEqual([]);
  });
  it("a creative that names a shape must carry a script of it", async () => {
    expect(await shown(undefined, "explainer")).toEqual([]);
    expect(await shown(GOOD.CAFE, "launch")).toEqual([]);
    expect((await shown(GOOD.EXPLAINER, "explainer")).length).toBe(2);
    expect((await shown(GOOD.LAUNCH, "launch")).length).toBe(2);
  });
  it("does not show a bad explainer or launch", async () => {
    for (const [, bad] of BAD_SHAPES) {
      expect(await shown(bad, bad.shape)).toEqual([]);
    }
  });
});
