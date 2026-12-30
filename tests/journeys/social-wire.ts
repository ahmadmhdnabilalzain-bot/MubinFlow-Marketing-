// The content order's joined front, for the social journey (gu-soc-wire):
// the client's form filed through the host's own writer, the briefing
// chat run for real over the production store with the form record as
// its social port (the agent's turns are recorded stand-ins, 4sm), and
// the profile study run as the order's step over the ig-study package
// (recorded pages stand in for Instagram). The form keeps no price (4vf:
// the order's package names it); the service replies to no one and runs
// no ad (4uo).
import { standInArabic } from "../../tools/lib/social-arabic.mjs";
<<<<<<< HEAD
import {
  marketingIntakeChat, MARKETING_NO_LIST_SHOWN,
} from "../../packages/marketing/src/marketing";
||||||| merged common ancestors
import { marketingIntakeChat } from "../../packages/marketing/src/marketing";
=======
>>>>>>> origin/claude/w-fourth-join
import { recordedSource } from "../../packages/ig-study/src";
import { NOW, rig } from "../../packages/ig-study/tests/kit";
import { pgRecords } from "../../packages/host-prod/src/kv";
import {
  readSocialForm, writeSocialForm,
} from "../../packages/host-prod/src/social-form";
import { briefOfBook } from "../../packages/host-prod/src/social-ports";
import { igStudyPorts } from "../../packages/host-prod/src/study-ports";
import {
  readStudy, studyStep,
} from "../../packages/host-prod/src/study-record";
import { noPicture } from "./no-picture";
import { socialStandIns, type Asked } from "./social-writer";
import { signedChat } from "./signed-intake";
import type { World } from "./world";
<<<<<<< HEAD
import { wholeTurn } from
"../../packages/marketing/tests/marketing/services/intake-positioning-fixture";
import { allOf, holding }
  from "../../packages/marketing/tests/marketing/services/intake-chat-kit";

const FLOOR = [{ field: "contact", value: "Noor, 0500000001" },
  { field: "offer", value: "Custom cakes for families in Dubai" },
  { field: "goal", value: "More cake orders from Instagram" },
  { field: "audience", value: "Families and offices in Dubai" },
  { field: "whyUs", value: "Baked the same morning, own kitchen" },
  { field: "feel", value: "warm, friendly, a little playful" },
  { field: "channels", value: "Instagram @rivala" },
  { field: "cadence", value: "Four a week" },
  { field: "language", value: "English and Arabic" },
  { field: "community", value: "Noor answers, 9 to 9" },
  { field: "access", value: "Admin login held, partner access agreed" },
  { field: "approvals", value: "Noor approves within a day" },
  { field: "launch", value: "Sunday 3 January" },
  { field: "licence", value: "Trade licence number shown as given" }];
const LIST = ["4 posts a week", "stories for every piece"];
const SECTOR = { words: "A home bakery selling custom cakes.",
  id: "food-drink" };
||||||| merged common ancestors
import { wholeTurn } from
"../../packages/marketing/tests/marketing/services/intake-positioning-fixture";

const FLOOR = [{ field: "contact", value: "Noor, 0500000001" },
  { field: "offer", value: "Custom cakes for families in Dubai" },
  { field: "goal", value: "More cake orders from Instagram" },
  { field: "audience", value: "Families and offices in Dubai" },
  { field: "whyUs", value: "Baked the same morning, own kitchen" },
  { field: "feel", value: "warm, friendly, a little playful" },
  { field: "channels", value: "Instagram @rivala" },
  { field: "cadence", value: "Four a week" },
  { field: "language", value: "English and Arabic" },
  { field: "community", value: "Noor answers, 9 to 9" },
  { field: "access", value: "Admin login held, partner access agreed" },
  { field: "approvals", value: "Noor approves within a day" },
  { field: "launch", value: "Sunday 3 January" },
  { field: "licence", value: "Trade licence number shown as given" }];
const LIST = ["4 posts a week", "stories for every piece"];
const SECTOR = { words: "A home bakery selling custom cakes.",
  id: "food-drink" };
=======
>>>>>>> origin/claude/w-fourth-join

/** The form as the client's page files it; the Instagram handle is the
 * page the recorded reader holds. */
export const FORM = { platforms: [{ platform: "instagram",
  handle: "@rivala" }, { platform: "tiktok", handle: "demobakery" }],
goal: "orders", package: 1 };

/** The client files the form, once; a second filing is refused. */
export async function fileForm(w: World, client: string, order: string) {
  const rec = pgRecords(w.db, w.h.time.iso);
  const first = await writeSocialForm(rec, client, order, FORM);
  const again = await writeSocialForm(rec, client, order, FORM);
  return { first, again, rec };
}

/** The briefing chat, for real, with the form record as its port, to the
 * client's yes and the hand-over: the answers land on the order's form.
 * Returns what each message got back and the answers kept. */
export async function briefByChat(w: World, client: string,
  order: string) {
  const said: { ok: boolean }[] = [];
  const rec = pgRecords(w.db, w.h.time.iso);
<<<<<<< HEAD
  const turns = [{ say: "What do you do?" },
    { say: "Photos, music or a voice?", sector: SECTOR },
    { say: "Anything else I should know?", social: {
      material: ["shop photos"], music: "calm", voiceover: { voice:
        "female", language: "Arabic", dialect:
        "Modern Standard Arabic" } } },
    { say: `We deliver: ${LIST.join(", ")}. Shall I send?`,
      floor: allOf("organic-social", FLOOR), brief: [{ heading: "The business",
        text: "A home bakery in Dubai." }], deliverables: LIST,
      benchmarks: [{ handle: "@flourandfig", platform: "instagram",
        like: "warm close photos" }],
      assets: { copy: false, photos: true, logo: true },
      sector: SECTOR, ready: true, social: { nothingElse: true } }];
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    // consent lines stand as ones the client agreed earlier
    agent: holding(async () => wholeTurn(
      turns[Math.min(n++, turns.length - 1)] as never)),
    reviewer: async () => ({ enough: true, gaps: [] }),
    social: socialChatPort(rec) });
  const ref = `${client}/organic-social`;
  const st = await chat.start({ client, order, service: "organic-social" });
  const said = [];
  for (const w2 of ["We bake cakes.", "Our own photos, calm music, a "
    + "woman's voice in Arabic. I like @flourandfig.", "Nothing else."]) {
    said.push(await chat.reply(ref, w2));
  }
  // the client's own yes to the list: the till waits for it (5dp)
  // no page here: the test declares that it shows no list
  const yes = await chat.confirm(ref, "yes", false,
    MARKETING_NO_LIST_SHOWN);
  if (!yes.ok) throw new Error(yes.message);
  return { st, said, answers: (await readSocialForm(rec, client, order))
||||||| merged common ancestors
  const turns = [{ say: "What do you do?" },
    { say: "Photos, music or a voice?", sector: SECTOR },
    { say: "Anything else I should know?", social: {
      material: ["shop photos"], music: "calm", voiceover: { voice:
        "female", language: "Arabic", dialect:
        "Modern Standard Arabic" } } },
    { say: `We deliver: ${LIST.join(", ")}. Shall I send?`,
      floor: FLOOR, brief: [{ heading: "The business",
        text: "A home bakery in Dubai." }], deliverables: LIST,
      benchmarks: [{ handle: "@flourandfig", platform: "instagram",
        like: "warm close photos" }],
      assets: { copy: false, photos: true, logo: true },
      sector: SECTOR, ready: true, social: { nothingElse: true } }];
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    agent: async () => wholeTurn(
      turns[Math.min(n++, turns.length - 1)] as never),
    reviewer: async () => ({ enough: true, gaps: [] }),
    social: socialChatPort(rec) });
  const ref = `${client}/organic-social`;
  const st = await chat.start({ client, order, service: "organic-social" });
  const said = [];
  for (const w2 of ["We bake cakes.", "Our own photos, calm music, a "
    + "woman's voice in Arabic. I like @flourandfig.", "Nothing else."]) {
    said.push(await chat.reply(ref, w2));
  }
  return { st, said, answers: (await readSocialForm(rec, client, order))
=======
  // a form filed already stands: the chat says the same package
  const filed = (await readSocialForm(rec, client, order))
    ?.package;
  await signedChat(w, client, order, "organic-social", undefined, {
    heard: said, ...(filed ? { orderForm: { platforms: [{
      platform: "instagram", handle: "flourandfig" }], goal: "enquiries",
    languages: ["en", "ar"], package: filed } } : {}),
    social: { material: ["shop photos"], music: "calm",
      voiceover: { voice: "female", language: "Arabic",
        dialect: "Modern Standard Arabic" }, nothingElse: true } });
  return { said, answers: (await readSocialForm(rec, client, order))
>>>>>>> origin/claude/w-fourth-join
    ?.answers };
}

/** The study step, as the queue's handler runs it, over recorded
 * pages; the report is read back from the record. */
export async function studyByStep(w: World, client: string,
  order: string) {
  const t = rig();
  const seams = { ...t.seams, source: recordedSource(
    t.fx.posts.slice(0, 4), 4) };
  const rec = pgRecords(w.db, w.h.time.iso);
  const step = studyStep(rec, igStudyPorts(seams, { workDir: t.work,
    limit: 4, now: () => NOW }), w.h.time.iso);
  const done = await step(client, order);
  return { done, record: await readStudy(rec, client, order) };
}

/** The production reader of the brief (the signed client-brief
 * document, as `socialOf` passes it) in place of a hand-over record:
 * only the writer, the seats and the makers are scripted. */
export async function useBookBrief(w: World,
  asked: Asked = "slots") {
  const { socialOrderWiring } = await import(
    "../../tools/lib/social-order-wiring.mjs") as { socialOrderWiring:
    (o: object) => Promise<{ ports: NonNullable<
      typeof w.wiring.social> }> };
  // no picture or film model in a journey: stand-ins are files (4sm)
  w.wiring.social = (await socialOrderWiring({ arabicGate: standInArabic,
  standIns: true, pictures: noPicture, records: pgRecords(w.db,
    w.h.time.iso), model: "claude-sonnet-5-6", base: `${w.ordersDir}/social`,
  jobsRoot: `${w.ordersDir}/jobs`, ...await socialStandIns(asked),
  briefOf: briefOfBook(w.h) })).ports;
}
