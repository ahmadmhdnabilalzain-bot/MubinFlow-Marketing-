// An answer nobody can use is not asked (one question, one reader): every
// field a chat or a start form of the five services asks has a named
// reader, and a new question without one fails here.
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  MARKETING_CHAT_ASKED, MARKETING_INTAKE_FIELDS, MarketingAdsForm,
  marketingDossierArea,
} from "@payroll/contract";
import { checkSearchForm } from "../src/search-form";
import { checkSocialForm } from "../src/social-form";

const SERVICES = ["website", "logo-identity", "organic-social",
  "search-optimisation", "paid-social"] as const;
type Service = (typeof SERVICES)[number];

const ROOT = path.join(__dirname, "../../..");
const says = (file: string, token: string) =>
  readFileSync(path.join(ROOT, file), "utf8").includes(token);

/** Fields of the order (not kept on the client's profile), by who reads
 * them: the maker the code hands them to, word for word, or for the
 * website and logo the agent that writes the brief from `signed`. */
const ORDER_FIELDS: Record<Service, string> = {
  website: "action pages launch exports testimonials prices traffic "
    + "maintainer",
  "logo-identity": "approver files launch avoid oldmark rivalLogos "
    + "legalName publicAddress publicPhone publicEmail website about "
    + "services licenceNumber",
  "organic-social": "channels cadence community access approvals launch",
  "search-optimisation": "priorities locations access developer launch",
  "paid-social": "channels budget destination access launch",
};
const BRIEF = ["packages/marketing/src/marketing/services/"
  + "toolhost-intake.ts", "signedOf"] as const;
const ORDER_READER: Record<Service, readonly [string, string]> = {
  website: BRIEF, "logo-identity": BRIEF,
  "organic-social": ["packages/host-prod/src/social-ports.ts",
    "orderAnswers"],
  "search-optimisation": ["packages/host-prod/src/search-doors.ts",
    "o.answers"],
  "paid-social": ["packages/host-prod/src/ads-maker.ts",
    "orderAnswers"],
};
/** Fields about the client: the one profile keeps and gives them. */
const PROFILE = "packages/contract/src/marketing-dossier-intake.ts";

/** Each start form's fields and the file that uses each. */
const H = "packages/host-prod/src/";
const FORMS: Record<string, Record<string, readonly [string, string]>> = {
  social: {
    platforms: [`${H}study-order.ts`, "form.platforms"],
    goal: [`${H}start-form-port.ts`, "f.goal"],
    package: [`${H}social-ports.ts`, "form.package"],
    firstDay: [`${H}social-ports.ts`, "firstDay"],
    videoSplit: [`${H}social-ports.ts`, "videoSplit"],
    answers: [`${H}social-ports.ts`, "answers"],
  },
  search: {
    site: [`${H}search-doors.ts`, "order.site"],
    sector: ["packages/worker-service/src/search-order.ts", "sector"],
    areas: ["packages/worker-service/src/search-themes.ts", "areas"],
    goals: [`${H}search-doors.ts`, "order.brief"],
    languages: [`${H}search-doors.ts`, "languagesOf(order)"],
  },
  ads: {
    platforms: [`${H}ads-maker.ts`, "platforms"],
    goal: [`${H}ads-maker.ts`, "form.goal"],
    emirates: [`${H}ads-maker.ts`, "form.emirates"],
    languages: [`${H}ads-maker.ts`, "form.languages"],
    adBudget: [`${H}ads-checkout.ts`, "adBudget.monthlyAed"],
    package: [`${H}ads-checkout.ts`, "package.tier"],
    destination: ["packages/host-prod/src/ads-zernio-parts.ts",
      "destination"],
    accounts: [`${H}google-ads-doors.ts`, "accounts"],
  },
};
/** Written by the code on the ads record, not asked. */
const STAMPS = ["order", "client", "savedAt", "toldArabicLawAt"];

const asked = (s: Service) => [...new Set([
  ...MARKETING_INTAKE_FIELDS[s].required, ...MARKETING_CHAT_ASKED,
  ...MARKETING_INTAKE_FIELDS[s].optional])];

describe("every asked question has a reader", () => {
  it.each(SERVICES)("the chat of %s", (s) => {
    const own = asked(s).filter((f) => marketingDossierArea(f) === null);
    expect(own.sort()).toEqual(ORDER_FIELDS[s].split(" ").sort());
    expect(says(...ORDER_READER[s]), ORDER_READER[s][0]).toBe(true);
    const client = asked(s).filter((f) => marketingDossierArea(f));
    expect(client.filter((f) => !says(PROFILE, `${f}:`))).toEqual([]);
  });

  const social = checkSocialForm({ platforms: [{ platform: "instagram",
    handle: "a.b" }], goal: "orders", package: 2,
  firstDay: "2030-01-15", videoSplit: { motion: 6, cinematic: 6 },
  languages: ["en"] } as never, "2026-12-25T00:00:00.000Z");
  const search = checkSearchForm({ site: "https://bakery.example",
    sector: "food", areas: ["dubai"], goals: ["calls"],
    languages: ["en"] } as never);
  const keys: Record<string, string[]> = {
    social: social.ok ? Object.keys(social.form) : [],
    search: search.ok ? Object.keys(search.form) : [],
    ads: Object.keys(MarketingAdsForm.shape)
      .filter((k) => !STAMPS.includes(k)),
  };

  it.each(Object.keys(FORMS))("the %s start form", (name) => {
    const readers = FORMS[name]!;
    expect(keys[name]!.slice().sort())
      .toEqual(Object.keys(readers).sort());
    const lost = Object.entries(readers)
      .filter(([, r]) => !says(...r)).map(([f]) => f);
    expect(lost).toEqual([]);
  });
});
