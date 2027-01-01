// A walk of one invented client per service, with no model: the real
// turn checker, the real list and the real payment door on a store.
// LINE_WALK_OUT=<file> files the walk.
import { readWhole, valueOf } from "./list-kit";
import { writeFileSync } from "node:fs";
import { afterAll, describe, expect, it } from "vitest";
import {
  marketingChatKey, MARKETING_INTAKE_SERVICES,
} from "@payroll/contract";
import { marketingListMissing }
  from "../../../src/marketing/services/list-missing";
import { marketingFloorOf }
  from "../../../src/marketing/services/intake-chat-floor";
import { marketingIntakeSet }
  from "../../../src/marketing/services/intake-chat-sets";
import {
  marketingIntakeLine, marketingIntakeOpen,
} from "../../../src/marketing/services/intake-lines";
import { marketingBriefHash }
  from "../../../src/marketing/services/intake-chat-brief";
import { LOGO_FILE } from "./intake-chat-kit";
import { t9Rig } from "./t9-kit";

type Service = (typeof MARKETING_INTAKE_SERVICES)[number];
const AT = "2026-12-30T09:00:00.000Z";
const HASH = "b".repeat(64);
const walk: string[] = [];
afterAll(() => {
  const out = process.env["LINE_WALK_OUT"];
  if (out) writeFileSync(out, `${walk.join("\n")}\n`);
});

/** What each invented client says, then what it means. */
const NATURAL: Record<string, string> = { pieces: "all of them",
  language: "الاثنين", channels: "انستغرام وتيك توك",
  package: "the bigger one", site: "yes we have one",
  website: "the usual one" };
const MEANT: Record<string, string> = {
  pieces: "cards, signature, stamp, letterhead, presentation",
  language: "english, arabic",
  channels: "instagram, tiktok, snapchat, linkedin, youtube, x, reddit",
  package: "24", site: "https://noor-oven.example/",
  website: "www.noor-oven.example" };
/** Lines an own, live site answers: left out of its story questions. */
const FROM_SITE = ["storyStart", "steps", "serviceStories", "onlyPlanned",
  "yearAhead"];

const ruled = (s: Service) => marketingIntakeSet(s).stages
  .flatMap((x) => x.questions).flatMap((q) => q.skipIf
    && "line" in q.skipIf ? [{ field: q.field!, by: q.skipIf.line }] : []);

async function door(service: Service, floor: object, closed = false) {
  const store = (await t9Rig({})).ports.store;
  const client = "noor-oven";
  const st: any = { client, order: "o-1", service, status: "confirmed",
    sector: "food-drink", scenario: null, turns: [], floor,
    benchmarks: [], brief: {}, briefVersion: 1, uploads: [LOGO_FILE],
    assetsMissing: { copy: false, photos: false, logo: false },
    deliverables: { list: ["x"], sha256: HASH, confirmedSha256: HASH,
      confirmedAt: AT }, study: null, ready: true, confirmedAt: AT,
    startedAt: AT };
  if (closed) {
    readWhole(st);
    st.briefYes = { order: "o-1", at: AT, by: client,
      hash: marketingBriefHash(st) };
  }
  const w = await store.create(client, "intake-chat", st);
  if (!w.ok) throw new Error(`${marketingChatKey(client, service)}: ${
    w.message}`);
  return { st, missing: await marketingListMissing(store, client,
    service as never,
    "o-1") };
}
const state = (service: Service, floor: object, text: string) => ({
  service, floor, sector: "food-drink", benchmarks: [],
  // their logo file is attached: words alone never close that line
  uploads: [LOGO_FILE],
  turns: [{ from: "client", text }] }) as never;
const held = (value: string, field?: string) => ({ value, at: AT,
  said: "0", ...(field === "logoFiles" ? { file: LOGO_FILE.ref } : {}) });

describe.each(MARKETING_INTAKE_SERVICES)("%s", (service) => {
  const read = [...new Set(ruled(service).map((r) => r.by))];
  it("keeps every line until each is meant, and payment shut", async () => {
    walk.push(`\n== ${service} (invented client Noor Oven) ==`);
    let floor: Record<string, { value: string }> = {};
    for (const field of read) {
      const say = NATURAL[field]!;
      const r = marketingFloorOf(state(service, floor, say),
        { say: "", floor: [{ field, value: say }] }, AT);
      walk.push(`client: ${say}`, `  agent records ${field} -> ${
        r.floor[field] ? "TAKEN" : r.problems.join()}`);
      expect(r.floor[field], field).toBeUndefined();
      floor = r.floor;
    }
    // words already on file from before leave nothing out
    const old = Object.fromEntries(read.map((f) => [f, held(NATURAL[f]!)]));
    const owed = marketingIntakeOpen(state(service, old, "") as never);
    const hangs = ruled(service).filter((r) => !read.includes(r.field));
    for (const r of hangs) expect(owed, r.field).toContain(r.field);
    walk.push(`old words on file: ${hangs.length} dependent lines still `
      + `owed: ${hangs.map((r) => r.field).join(", ")}`);
    expect((await door(service, old)).missing.length).toBeGreaterThan(0);

    for (const field of read) {
      const say = MEANT[field]!;
      const r = marketingFloorOf(state(service, floor, say),
        { say: "", floor: [{ field, value: say }] }, AT);
      expect(r.problems, field).toEqual([]);
      floor = r.floor;
      walk.push(`client means: ${field} = ${r.floor[field]!.value}`);
    }
    const open = marketingIntakeOpen(state(service, floor, "") as never);
    const own = read.includes("site") || read.includes("website");
    for (const r of hangs) {
      if (own && FROM_SITE.includes(r.field)) {
        expect(open, r.field).not.toContain(r.field);
      } else expect(open, r.field).toContain(r.field);
    }
    const short = await door(service, floor);
    walk.push(`payment door: shut, ${short.missing.length} owed`);
    expect(short.missing.length).toBeGreaterThan(0);

    const arabic = floor["language"]?.value.includes("arabic");
    for (const f of open) floor[f] = held(floor[f]?.value
      ?? (f === "names" && arabic ? "Noor Oven / فرن نور" : f === "licence"
        ? "DED trade licence 100200" : valueOf(service, f)), f);
    expect(marketingIntakeOpen(state(service, floor, "") as never)
      .filter((f) => marketingIntakeLine(service, f))).toEqual([]);
    // any one dependent line taken back shuts the door again
    const asked = hangs.filter((r) => floor[r.field] !== undefined);
    for (const r of asked) {
      const { [r.field]: _gone, ...less } = floor;
      expect((await door(service, less, true)).missing.length, r.field)
        .toBeGreaterThan(0);
    }
    const all = await door(service, floor, true);
    walk.push(`each of ${asked.length} dependent lines alone shuts the `
      + `door; all closed: ${all.missing.length} owed`);
    // an ads order also asks the yes to its monthly budget
    expect(all.missing).toEqual(service === "paid-social"
      ? ["your yes to the monthly ad budget"] : []);
  });
});
