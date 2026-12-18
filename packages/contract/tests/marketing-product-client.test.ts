import { describe, expect, it } from "vitest";
import {
  MarketingBrandSheet,
  MarketingClientIntake,
  MarketingBilingualName,
  MarketingClientProfile,
  MarketingClientSettings,
  MarketingContentChoice,
  MarketingScope,
  MarketingTermsAcceptance,
} from "../src/marketing-product-client";
import {
  MarketingRegulatedAnswer, marketingMayAdvertise,
  marketingMustReleasePublic,
} from "../src/marketing-product-regulated";
import { MarketingArabicLettering }
  from "../src/marketing-product-lettering";
import { MarketingPause, MarketingSwitch }
  from "../src/marketing-product-switch";
import { checkRecord, issuePath, product }
  from "./marketing-product-fixture";
import { withPath } from "./marketing-fixture";

describe("client profile", () => {
  checkRecord("client-profile", MarketingClientProfile, [
    ["an Arabic name with no Arabic letters", "names.ar", "Sample", ],
    ["no language", "languages", []],
    ["a repeated language", "languages", ["en", "en"], "languages"],
    ["a regulated flag with no source", "regulated.source", "guess"],
    ["no verdict", "regulated.verdict", undefined],
    ["a verdict nobody knows", "regulated.verdict", "maybe"],
    ["a licence verdict with no table version", "regulated.tableVersion",
      undefined, "regulated.tableVersion"],
    ["an old flag that disagrees", "regulated.value", true,
      "regulated.value"],
    ["a sector id with capitals", "regulated.sectors", ["Food"],
      "regulated.sectors.0"],
    ["no decision time", "regulated.decidedAt", undefined],
    ["a lowered verdict with no confirmer", "regulated.earlier", "unsure",
      "regulated.confirmedBy"],
    ["a link that is not a web address", "links.0.url", "ftp://x"],
    ["a client id with capitals", "client", "Sample Cafe"],
    ["a client id with a space", "client", "sample cafe"],
    ["a client id of one character", "client", "a"],
  ]);
});
describe("client intake", () => {
  checkRecord("client-intake", MarketingClientIntake, [
    ["a file with an unknown purpose", "files.0.purpose", "selfie"],
    ["notes that are not text", "notesData", 7],
    ["a field for the notes without Data", "notes", "hello", ""],
    ["a social link to no platform", "socialLinks.0.platform", "myspace"],
  ]);
});
describe("brand sheet", () => {
  checkRecord("brand-sheet", MarketingBrandSheet, [
    ["no confirmation", "confirmed", undefined],
    ["a confirmation by a client member", "confirmed.by.role",
      "client-member"],
    ["a confirmation by the operator", "confirmed.by.role", "operator"],
    ["a confirmation with no time", "confirmed.at", undefined],
    ["no entries", "entries", []],
    ["a sheet that never names the brand", "entries",
      [{ subject: "product", written: { en: "A", ar: "ب" },
        said: { en: "a", ar: "ب" } }], "entries"],
  ]);
});
describe("client settings", () => {
  checkRecord("client-settings", MarketingClientSettings, [
    ["a reply choice that is not offered", "replies", "both"],
    ["no Arabic check setting", "arabicCheck", undefined],
    ["an Arabic check that is a word", "arabicCheck", "on"],
  ]);
});
describe("content choice", () => {
  checkRecord("content-choice", MarketingContentChoice, [
    ["a kind outside the twelve", "kinds.0", "podcast"],
    ["no ticked kind", "kinds", []],
    ["a repeated kind", "kinds", ["image", "image"], "kinds"],
    ["no mode", "mode", undefined],
  ]);
});
describe("scope", () => {
  checkRecord("scope", MarketingScope, [
    ["no always service", "inScope", ["paid"]],
    ["a service both in and out", "out.0.service", "paid",
      "out.0.service"],
    ["an out service with no reason", "out.0.reason", undefined],
    ["a period that is a date", "period", "2026-12-01"],
  ]);
});
describe("switch", () => {
  checkRecord("switch", MarketingSwitch, [
    ["a level the switch does not give", "level", 2],
    ["a level above two", "level", 3],
    ["an open pause with level 1", "pauses.0.endedAt", undefined, "level"],
    ["a client member setting it", "changedBy.role", "client-member"],
    ["the operator setting it", "changedBy.role", "operator"],
    ["a switch that is a word", "review", "maybe"],
  ]);
});
describe("pause", () => {
  const pause = product("switch").pauses[0];
  checkRecord("switch", MarketingPause, [
    ["a pause that ends before it starts", "endedAt",
      "2026-12-06T08:00:00Z"],
    ["a pause by a client member", "by.role", "client-member"],
    ["a pause with no reason", "reason", undefined],
  ], pause);
  it("accepts a pause by the client owner", () => {
    const p = withPath(pause, "by.role", "client-owner");
    expect(issuePath(MarketingPause, p)).toBe(null);
  });
  it("accepts an open pause", () => {
    expect(issuePath(MarketingPause, withPath(pause, "endedAt", undefined)))
      .toBe(null);
  });
});
describe("terms acceptance", () => {
  checkRecord("terms-acceptance", MarketingTermsAcceptance, [
    ["an acceptance by a client member", "by.role", "client-member"],
    ["an acceptance by the operator", "by.role", "operator"],
    ["a hash of 63 characters", "wordingHash", "a".repeat(63)],
    ["no terms version", "termsVersion", undefined],
    ["no time", "at", undefined],
  ]);
});
describe("client settings defaults", () => {
  const s = product("client-settings");
  it("holds replies not yet chosen, and the Arabic check on", () => {
    expect(s.replies).toBe(null);
    expect(s.arabicCheck).toBe(true);
  });
  it("rejects settings with no replies field", () => {
    expect(issuePath(MarketingClientSettings,
      withPath(s, "replies", undefined))).toBe("replies");
  });
  it("accepts either reply choice", () => {
    for (const r of ["client", "agents"]) {
      expect(issuePath(MarketingClientSettings,
        withPath(s, "replies", r))).toBe(null);
    }
  });
});

describe("regulated answer", () => {
  const ok = (r: object) => MarketingRegulatedAnswer.safeParse(
    { ...product("client-profile").regulated, ...r }).success;
  const op = { userId: "u1", name: "Op", role: "operator" };
  it("accepts a lowering confirmed by the operator", () => {
    expect(ok({ earlier: "regulated", confirmedBy: op })).toBe(true);
  });
  it("refuses a confirmer who is not the operator", () => {
    expect(ok({ earlier: "regulated",
      confirmedBy: { ...op, role: "client-owner" } })).toBe(false);
  });
  it("needs no confirmer for a first verdict or a raise", () => {
    expect(ok({})).toBe(true);
    expect(ok({ verdict: "regulated", value: true,
      earlier: "not-regulated" })).toBe(true);
  });
  it("answers whether to release and whether to advertise", () => {
    const p = (verdict?: string) => (verdict
      ? { regulated: { verdict } } : {}) as any;
    for (const [v, release, ads] of [["regulated", true, true],
      ["prohibited", true, false], ["unsure", true, true],
      ["not-regulated", false, true], [undefined, true, true]] as const) {
      expect(marketingMustReleasePublic(p(v))).toBe(release);
      expect(marketingMayAdvertise(p(v))).toBe(ads);
    }
    expect(marketingMustReleasePublic(undefined)).toBe(true);
    expect(marketingMayAdvertise(null)).toBe(true);
  });
});
describe("arabic lettering", () => {
  checkRecord("arabic-lettering", MarketingArabicLettering, [
    ["no asset", "asset", undefined],
    ["an asset id in capitals", "asset",
      "00000000-0000-4000-8000-00000000002A"],
    ["no flag for the renderer", "setByRenderer", undefined],
    ["no time", "at", undefined],
    ["a key that is not known", "by", "x", ""],
  ]);
});

describe("a brand kept in Latin letters (LEDGER 4pu)", () => {
  const ok = (n: unknown) => MarketingBilingualName.safeParse(n).success;
  it("accepts only the brand exactly as written, marked kept", () => {
    expect(ok({ en: "Rasid", ar: "راصد" })).toBe(true);
    expect(ok({ en: "Rasid", ar: "Rasid", arKept: true })).toBe(true);
    expect(ok({ en: "Rasid", ar: "Rasid" })).toBe(false);
    expect(ok({ en: "Rasid", ar: "Rasid Pay", arKept: true })).toBe(false);
  });
});
