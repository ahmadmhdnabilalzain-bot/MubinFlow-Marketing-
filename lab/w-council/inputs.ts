// The two inputs of the live run: our own site's stand-in brief
// (lab/client-zero/work) and an invented UAE client.
import fs from "node:fs";
import path from "node:path";
import { marketingReadCouncilCore } from
  "../../packages/runner/src/council-core";

const core = (sector: string) => marketingReadCouncilCore(
  path.resolve("."), { sector, stage: "concept" });

const WORK = "lab/client-zero/work";
const read = (f: string) => fs.readFileSync(path.resolve(f), "utf8");
/** Some sections of a signed document, as compact JSON: the council
 * is paid by the token, so the lab gives it what a designer needs. */
const body = (f: string, keep: string[]) => {
  const all = JSON.parse(read(`${WORK}/${f}/signed.json`)).body;
  return JSON.stringify(Object.fromEntries(keep.map((k) =>
    [k, all[k]])));
};
const REF = "docs/references/owner-concepts/gemini-five.md";

/** The statements of the signed strategy, S1 to S6, as one paragraph. */
function statements(): { id: string; text: string }[] {
  return read(`${WORK}/marketing-strategy/plain-statements.md`)
    .split(/^## (S\d+)\. /m).slice(1).reduce<{ id: string; text: string }[]>(
      (acc, v, i, all) => i % 2 === 1 ? acc : [...acc, { id: v,
        text: (all[i + 1] ?? "").replace(/\s+/g, " ").trim()
          .slice(0, 590) }], []);
}

/** The ids of the product screens: the shots, without desktop/phone. */
function screens(): string[] {
  const dir = path.resolve("lab/client-zero/tree/clients/C-0001/jobs");
  const job = fs.readdirSync(dir).find((n) => n.startsWith("C-0001-J001"));
  const files = fs.readdirSync(path.join(dir, job ?? "",
    "media/product-screens"));
  return [...new Set(files.filter((f) => f.endsWith(".png")).map((f) =>
    f.replace(/-(desktop|phone)\.png$/, "")))];
}

/** The recorded brands of the two cases (LEDGER 4lu). */
const BRAND_ZERO = { kind: "existing" as const,
  logo: { file: "mubinflow-logo.svg", from: "current-site" as const },
  colours: [{ hex: "0B1F3A", from: "current-site" as const }], fonts: [],
  tone: [], confirmedByClient: true };
const BRAND_INVENTED = { kind: "existing" as const,
  logo: { file: "palm-courtyard-logo.svg", from: "client-upload" as const },
  colours: [{ hex: "1F6F5C", from: "client-upload" as const },
    { hex: "F4EFE6", from: "client-upload" as const }], fonts: [],
  tone: [{ note: "Calm, expert, warm", from: "client-upload" as const }],
  confirmedByClient: true };

export const clientZero = (job: string) => ({ job,
  brief: body("client-brief", ["snapshot", "businessGoal", "customers",
    "competitors", "offerAndSalesProcess", "brandAndAssets"]),
  websiteStudy: body("assessment-website", ["looked", "opportunities",
    "topThree"]),
  statements: statements(), screens: screens(),
  core: core("software: marketing and insurance broker systems"),
  brandSource: BRAND_ZERO,
  benchReference: read(REF) });

const BRIEF = [
  "Client: Palm Courtyard Physiotherapy, an invented example, Dubai.",
  "Two clinics (Jumeirah and Dubai Hills), 14 therapists, English and",
  "Arabic speaking. Sells assessment visits, sports injury recovery,",
  "back and neck care and a paid monthly mobility membership. Buyers:",
  "residents who sit all day, runners and gym-goers, families with an",
  "older parent. Goal: more booked first assessments, and more",
  "membership sign-ups. Wants: a website that feels calm, expert and",
  "modern, in English and Arabic. Keeps the clinic photography; wants",
  "new words. Legal pages: the standard ones under UAE rules.",
].join(" ");

const STUDY = [
  "The current site has one long page: a stock photo of a smiling",
  "therapist, a list of twelve services with no prices or outcomes, a",
  "contact form that goes to one inbox, and a gallery of the clinic",
  "rooms. Booking is by phone or WhatsApp. No Arabic version. The",
  "membership is mentioned in one sentence at the bottom. Loads in",
  "about six seconds on a phone.",
].join(" ");

export const invented = (job: string) => ({ job, brief: BRIEF,
  websiteStudy: STUDY, screens: [],
  core: core("health: physiotherapy clinic"),
  brandSource: BRAND_INVENTED,
  statements: [
    { id: "S1", text: "Palm Courtyard is the calm, expert physio for "
      + "people who sit, run and ageing parents, in English and Arabic." },
    { id: "S2", text: "A first assessment is easy to book, in under a "
      + "minute, on a phone." },
    { id: "S3", text: "The monthly mobility membership keeps people "
      + "moving between injuries." },
    { id: "S4", text: "Sports recovery is led by named therapists who "
      + "plan the return to the sport." },
  ], benchReference: read(REF) });
