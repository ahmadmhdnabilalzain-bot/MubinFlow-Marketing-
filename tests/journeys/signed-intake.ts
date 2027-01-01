// The real road from the client's answers to the brief: the chat over
// the production store (the agent's turns are stand-ins, 4sm), each
// field answered with its own odd word, the yes and the hand-over;
// then the brief task, made and run by the orchestrator, whose stand-in
// agent reads the client only through `intake_read`.
import { chatFormsPort } from
  "../../packages/host-prod/src/chat-forms";
import { socialChatPort, socialFormRecords } from
  "../../packages/host-prod/src/social-form";
import { FORM } from "./ads-drive";
import {
  marketingIntakeChat, marketingMeter,
  marketingOrchestrator, type MarketingPorts, MARKETING_NO_LIST_SHOWN,
  marketingFixture,
  type MarketingIntakeAgentInput, type MarketingIntakeAgentTurn,
} from "../../packages/marketing/src/marketing";
import {
  MARKETING_INTAKE_FIELDS, type MarketingIntakeService,
} from "../../packages/contract/src";
import { allOf, holding, inFull, opening, yesReviewer } from
  "../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { loadFixture } from
  "../../packages/contract/tests/marketing-fixture";
import { POSITIONING, wholeTurn } from
"../../packages/marketing/tests/marketing/services/intake-positioning-fixture";
import { spendGates } from "../../packages/worker-service/src";
import { storeBriefConfirmed } from "../../packages/signup/src";
import { handInAdFiles } from "./ad-files";
import { openAsApp, type World } from "./world";

/** The odd word of a field: nothing else says it. */
export const odd = (field: string) => `zq${field.toLowerCase()}zq`;

/** A client with a site of their own: search work needs one. */
const SITE = "flourandfig.ae";

/** What a logo's Arabic files print: the client's own Arabic words
 * (nothing is translated for them), one service for each service. */
const PRINTED: Record<string, string> = {
  names: "Demo Bakery / مخبز ديمو", legalName: "Demo Bakery / مخبز ديمو",
  services: "Custom cakes, Cupcakes", servicesAr: "كعك مخصص، كب كيك",
  aboutAr: "مخبز منزلي للكعك المخصص", addressAr: "القوز، دبي",
  publicPhone: "+971 4 000 0000", publicEmail: "hello@demo-bakery.example" };

/** What the client answers, line by line, in the words they say it. */
export const answersOf = (s: MarketingIntakeService, site = SITE) =>
  allOf(s, []).map((f) => s === "logo-identity" && PRINTED[f.field]
    ? { field: f.field, value: PRINTED[f.field]! }
    : f.field === "site"
    ? { field: "site", value: s === "website" ? "none" : site }
    // the languages rule the order (5bf): named, never an odd word
    : f.field === "language"
      ? { field: "language", value: "English and Arabic" }
    : ["motion", "testimonials", "notReady"].includes(f.field) ? f
      : { field: f.field,
        value: inFull(s, f.field, `We say ${odd(f.field)} here`) });

/** Their messages after the first: the whole list, then the close. */
const wordsOf = (s: MarketingIntakeService, site: string) => [
  "We bake cakes.", `Calm music, like @flourandfig. ${answersOf(s, site)
    .map((f) => f.value).join(". ")}`, "Nothing else."];

/** The order's form as the client answers it in the chat. */
// read when asked: ads-drive and this file import each other
const formsOf = (): Partial<Record<MarketingIntakeService,
  Record<string, unknown>>> => ({
  "organic-social": { platforms: [{ platform: "instagram",
    handle: "flourandfig" }], goal: "enquiries", package: 1,
    languages: ["en"] },
  "search-optimisation": { site: SITE, sector: "food", areas: ["dubai"],
    goals: ["calls"], languages: ["en"] },
  "paid-social": { ...FORM },
});
const SECTOR = { words: "A home bakery selling custom cakes.",
  id: "food-drink" };

const BRAND = { kind: "existing", confirmedByClient: true,
  logo: { file: ["logo.svg"], from: "client-upload" },
  colours: [{ hex: "0E3A53", from: "client-upload" }],
  fonts: [], tone: [] };

export function turnsOf(s: MarketingIntakeService, site: string) {
  const list = ["a short list"];
  return [{ say: "What do you do?" },
    { say: "Anything more?", sector: SECTOR, social: { material: ["shop"],
      music: "calm", voiceover: "none", nothingElse: true } },
    { say: "We deliver: a short list. Shall I send it?",
      floor: answersOf(s, site), sector: SECTOR,
      brief: [{ heading: "The business", text: "A home bakery." }],
      deliverables: list, ready: true,
      benchmarks: [{ handle: "@flourandfig", platform: "instagram",
        like: "warm close photos" }],
      assets: { copy: false, photos: true, logo: true },
      ...(formsOf()[s] ? { orderForm: formsOf()[s] } : {}),
      ...(s === "website" ? { actions: [{ action: "Order a cake",
        target: "WhatsApp 0501234567" }] } : {}),
      positioning: { ...POSITIONING, notYet: [{
        say: `We say ${odd("notReady")}`, source: "client:notReady" }] },
      // they have a logo (no website is paid without one)
      ...(MARKETING_INTAKE_FIELDS[s].brandSource
        ? { brandSource: s === "website" ? BRAND : { kind: "none" } }
        : {}) }];
}

const LOGO_NAME = "logo.svg";
const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 10">'
  + '<rect width="40" height="10" fill="#0E3A53"/></svg>';
/** The client's logo, attached in the chat as a client does. */
export const logoFile = () =>
  ({ name: LOGO_NAME, bytes: new TextEncoder().encode(LOGO) });

/** As the seat must: the logo line is recorded from the attached file,
 * which it names; with no file it records none. A logo order is for a
 * client who has none: its line stays as they said it. */
export function named(t: MarketingIntakeAgentTurn,
  i: MarketingIntakeAgentInput): MarketingIntakeAgentTurn {
  const file = i.state.uploads.find((u) => u.name === LOGO_NAME)?.ref;
  if (!t.floor || i.state.service === "logo-identity") return t;
  return { ...t, floor: file
    ? t.floor.map((f) => f.field === "logoFiles" ? { ...f, file } : f)
    : t.floor.filter((f) => f.field !== "logoFiles") };
}

/** The client answers, says yes and the intake is handed over. */
export async function signedChat(w: World, client: string, order: string,
  service: MarketingIntakeService, site = SITE,
  o: { social?: object; heard?: { ok: boolean }[];
    orderForm?: object } = {}) {
  const turns = turnsOf(service, site);
  if (o.social) Object.assign(turns[1]!, { social: o.social });
  if (o.orderForm) Object.assign(turns[2]!, { orderForm: o.orderForm });
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    agent: opening(holding(async (i) => named(wholeTurn(turns[Math.min(
      n++, turns.length - 1)] as never), i))),
    reviewer: yesReviewer,
    social: socialChatPort(socialFormRecords(w.h)!),
    forms: chatFormsPort(w.h) });
  const ref = service === "website" ? client : `${client}/${service}`;
  // a journey that has already talked in the chat goes on from there
  const held = await chat.state(ref);
  if (!held.ok || held.record.order !== order) {
    const st = await chat.start({ client, order, service });
    if (!st.ok) throw new Error(st.message);
    // a service that builds on their logo takes the file itself, sent
    // with the message that lists their answers
    const logo = service !== "logo-identity"
      && answersOf(service).some((f) => f.field === "logoFiles");
    for (const [at, words] of wordsOf(service, site).entries()) {
      const said = logo && at === 1
        ? await chat.upload(ref, [logoFile()], words)
        : await chat.reply(ref, words);
      o.heard?.push(said);
      if (!said.ok) throw new Error(said.message);
    }
  }
  // as the app does: the yes is put down to the signed-in owner
  const terms = await w.h.ports.store.list(client, "terms");
  const by = terms.ok ? terms.records[0]?.record.by.userId : undefined;
  const yes = await chat.approve(ref, MARKETING_NO_LIST_SHOWN,
    by ? { by } : {});
  if (!yes.ok) {
    const after = await chat.state(ref);
    throw new Error(`${yes.message} ${after.ok
      ? after.record.notice ?? "" : ""}`);
  }
  const hand = await chat.handOver(ref);
  if (!hand.ok) throw new Error(hand.message);
  return hand.signed;
}

type Tools = { call(name: string, input: unknown): Promise<{ ok: boolean;
  message?: string; output?: any }> };
type Task = { id: string; client: string; agent: string; step: string;
  version: number; jobNumber?: string };

/** The stand-in agents of the brief's steps. `seen` keeps every
 * `intake_read` answer by job. */
async function agentStep(task: Task, tools: Tools,
  seen: Map<string, unknown>) {
  if (task.agent === "account-manager") {
    return tools.call("signoff_decide", { client: task.client,
      ref: { artifact: "client-brief", version: task.version },
      kind: "sign-off", decision: "pass", openItems: [] });
  }
  const read = await tools.call("intake_read", { part: "signed" });
  if (!read.ok) return read;
  seen.set(task.jobNumber ?? "-", read.output);
  const f = loadFixture("client-brief") as any;
  const { release: _r, signOff: _s, approval: _a, clientApproval: _c,
    ledger: _l, returns: _t, changed: _h, ...envelope } = f.envelope;
  // the client never wrote the fixture's sum and a guess is refused:
  // the line is left out
  const body = { ...f.body, budget: { ...f.body.budget, mediaMonthly: {
    notKnown: "The client has not given it." } } };
  const version = task.step === "start" ? task.version : task.version + 1;
  const submit = (b: unknown) => tools.call("artifact_submit", {
    as: "for-review", document: { envelope: { ...envelope,
      client: task.client, version, status: "in-review", reviews: [] },
    body: b } });
  const first = await submit(body);
  const known = [...(first.message ?? "").matchAll(
    /snapshot\.(\w+): the client's own notes already answer/g)]
    .map((m) => m[1]!);
  // an ads client's budget on the form is theirs: the sum they gave
  const spend = /budget\.mediaMonthly: the client's own notes already/
    .test(first.message ?? "")
    ? /AED\s?(\d+)/.exec(JSON.stringify(read.output))?.[1] : undefined;
  return known.length === 0 && !spend ? first
    : submit(answered(body, known, spend));
}

/** As the real agent does on that return: what the client has told is
 * written down, and not asked for again. */
function answered(body: any, fields: string[], spend?: string) {
  const told = Object.fromEntries(fields.map((f) =>
    [f, "As the client gave it in the intake."]));
  return { ...body, snapshot: { ...body.snapshot, ...told },
    budget: spend ? { ...body.budget, mediaMonthly: `${spend}.00` }
      : body.budget };
}

/** One walk of the orchestrator over the client's brief steps. */
export async function walkBrief(w: World, client: string,
  seen = new Map<string, unknown>()) {
  const problems: string[] = [];
  const ports = w.h.ports as MarketingPorts;
  const runner = { run: async (_c: string, { task, tools }: any) => {
    const r = await agentStep(task, tools, seen);
    if (!r.ok) problems.push(`${task.agent}: ${r.message}`);
    const at = w.h.time.iso();
    return { ok: true as const, run: { id: task.id,
      client, task: task.id, agent: task.agent, model: "stand-in",
      state: r.ok ? "done" as const : "failed" as const,
      usage: { inputTokens: 0, outputTokens: 0, cachedTokens: 0 },
      actualCost: 0, startedAt: at, endedAt: at } };
  } };
  const o = marketingOrchestrator({ ...ports, runner }, {
    run: w.h.capabilities.run, tools: w.h.queue.tools,
    meter: marketingMeter(ports, w.h.operator.read),
    maySpend: spendGates(ports.store, w.h.time.ms).walk },
  { only: ["client-brief"], retries: 0, parallel: 1 });
  const done = await o.runClient({ client,
    period: `${w.h.time.day()}-1d` });
  if (!done.ok) throw new Error(done.message);
  return { walk: done.walk, problems, seen };
}

/** A signed-up client's whole road to the link, as the door wants it: a
 * profile, the files an ads order starts from, the chat's list, the yes,
 * the brief signed and approved. Nothing is loosened for a test. */
export async function saidYes(w: World, client: string,
  order: { id: string; service?: string | undefined }, site?: string,
  ownFiles = false) {
  const signed = storeBriefConfirmed(w.h.ports.store);
  if (await signed(client, order)) return;
  const service = (order.service ?? "website") as MarketingIntakeService;
  const opened = await w.h.ports.store.get(client, "switch", client);
  if (!opened.ok) await openAsApp(w, client);
  await w.h.ports.store.create(client, "content-choice",
    { ...marketingFixture("content-choice"), client } as never);
  // a journey that proves the till without a file hands them in there
  if (service === "paid-social" && !ownFiles) {
    await handInAdFiles(w, client, ["meta"]);
  }
  if (!(await w.s.book.order(client, order.id))?.briefYes) {
    await signedChat(w, client, order.id, service, site);
  }
  await briefApproved(w, client);
}

/** How many signed briefs hold the client's one yes from the chat. The
 * walk puts it there by itself: nobody says yes a second time. */
export async function yesStands(w: World, client: string) {
  const briefs = await w.h.ports.store.list(client, "document",
    (d) => d.envelope.artifact === "client-brief"
      && d.envelope.status === "signed-off");
  if (!briefs.ok) throw new Error(briefs.message);
  for (const { record: { envelope: e } } of briefs.records) {
    if (!e.clientApproval?.proof.startsWith("yes to the brief ")) {
      throw new Error(`brief v${e.version} does not hold the client's yes`);
    }
  }
  return briefs.records.length;
}

/** The brief is written from the signed chat and holds the yes. */
export async function briefApproved(w: World, client: string) {
  await walkBrief(w, client);
  if (await yesStands(w, client) === 0) throw new Error("no signed brief");
}
