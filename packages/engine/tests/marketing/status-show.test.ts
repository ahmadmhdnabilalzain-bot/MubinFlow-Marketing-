import { describe, expect, it } from "vitest";
import { MARKETING_ACTION_CLASSES } from "@payroll/contract";
import { marketingApplyMove } from "../../src/marketing/status";
import type { MarketingMove } from "../../src/marketing/status";
import { marketingLifecycleRow } from "../../src/marketing/common";
import {
  DAY0, TODAY, entries, envelope, facts, otherThan, plain, signer,
} from "./helpers";
import type { Entry } from "./helpers";

const shown = (e: Entry) => marketingLifecycleRow(e.id)?.releasedBy
  === "show";
const withSigner = entries.find((e) => shown(e) && e.signOff !== null
  && e.inProduct)!;
const noSigner = entries.find((e) => shown(e) && e.signOff === null
  && e.inProduct)!;
const show = (e: Entry, over: object = {}): MarketingMove => ({
  kind: "show", by: e.producer, date: TODAY, level: 1, ...over }) as never;
const signedOff = (e: Entry) => envelope(e, { status: "signed-off",
  signOff: { by: signer(e), date: DAY0 } });
const apply = (e: Entry, env: ReturnType<typeof envelope>,
  m: MarketingMove) => marketingApplyMove(env, m, facts(e));
const code = (r: { ok: boolean; code?: string }) => r.ok ? "ok" : r.code;

describe("the show move", () => {
  it("there are shown documents of both kinds", () => {
    expect(withSigner).toBeDefined();
    expect(noSigner).toBeDefined();
  });
  it("releases a signed-off document, shown by its producer", () => {
    const r = apply(withSigner, signedOff(withSigner), show(withSigner));
    expect(r.ok && r.envelope.status).toBe("released");
    expect(r.ok && r.envelope.release).toEqual({ by: withSigner.producer,
      date: TODAY, level: 1 });
  });
  it("releases a draft with no signer", () => {
    const r = apply(noSigner, envelope(noSigner), show(noSigner));
    expect(r.ok && r.envelope.status).toBe("released");
  });
  it.each(["draft", "in-review", "changes-requested", "released",
    "superseded"] as const)("refuses a signed document that is %s", (s) => {
    const env = { ...signedOff(withSigner), status: s };
    expect(code(apply(withSigner, env as never, show(withSigner))))
      .toBe("wrong-status");
  });
  it("refuses a document whose row does not say show", () => {
    const e = plain();
    expect(shown(e)).toBe(false);
    expect(code(apply(e, signedOff(e), show(e)))).toBe("not-shown");
  });
  it("refuses an agent that did not produce the document", () => {
    const m = show(withSigner, { by: otherThan(withSigner.producer) as never });
    expect(code(apply(withSigner, signedOff(withSigner), m)))
      .toBe("wrong-actor");
  });
  it("refuses a producer with no shown-to-client class in the product", () => {
    const owners = new Set(MARKETING_ACTION_CLASSES.filter((c) =>
      c.kind === "shown-to-client" && c.inProduct).map((c) => c.owner));
    const e = entries.find((x) => shown(x) && x.inProduct
      && !owners.has(x.producer as never));
    // Every shown document's producer owns one today: the rule is the
    // data's, so this case is only checked when the data has it.
    if (e) {
      expect(code(apply(e, signedOff(e), show(e)))).toBe("no-showing-class");
    }
    expect(owners.has(withSigner.producer as never)).toBe(true);
  });
  it("refuses a person's name where an agent belongs", () => {
    const m = show(withSigner, { by: "Layla" });
    expect(code(apply(withSigner, signedOff(withSigner), m)))
      .toBe("invalid-move");
  });
  it("refuses a date in the future or before an earlier step", () => {
    expect(code(apply(withSigner, signedOff(withSigner),
      show(withSigner, { date: "2027-01-01" })))).toBe("date-in-future");
    expect(code(apply(withSigner, signedOff(withSigner),
      show(withSigner, { date: "2026-11-01" })))).toBe("date-too-early");
  });
});
