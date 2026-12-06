import { describe } from "vitest";
import {
  MarketingBrandSheet,
  MarketingClientIntake,
  MarketingClientProfile,
  MarketingClientSettings,
  MarketingContentChoice,
  MarketingScope,
} from "../src/marketing-product-client";
import { MarketingSwitch } from "../src/marketing-product-switch";
import { checkRecord } from "./marketing-product-fixture";

describe("client profile", () => {
  checkRecord("client-profile", MarketingClientProfile, [
    ["an Arabic name with no Arabic letters", "names.ar", "Sample", ],
    ["no language", "languages", []],
    ["a repeated language", "languages", ["en", "en"], "languages"],
    ["a regulated flag with no source", "regulated.source", "guess"],
    ["a link that is not a web address", "links.0.url", "ftp://x"],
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
    ["a switch that is a word", "review", "maybe"],
  ]);
});
