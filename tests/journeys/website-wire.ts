// The website order's joined front, for the launch journey: the intake
// chat run for real over the production store (its agent and reviewer
// are recorded stand-ins, 4sm), confirmed by the client and handed over
// as the signed intake the flow's `init` opens the order file from.
import fs from "node:fs";
import path from "node:path";
import {
  marketingIntakeChat, MARKETING_NO_LIST_SHOWN,
} from "../../packages/marketing/src/marketing";
import type { Lang } from "./kit";
import type { World } from "./world";
import { answersOf } from "./signed-intake";
import { opening, yesReviewer } from
  "../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { wholeTurn } from
"../../packages/marketing/tests/marketing/services/intake-positioning-fixture";
import { holding }
  from "../../packages/marketing/tests/marketing/services/intake-chat-kit";

const SECTOR = { words: "A home bakery selling custom cakes.",
  id: "food-drink" };
/** The website set's required answers: pages, the goal (`action`) and
 * the language the site is in are the form's three facts. */
const own = (lang: Lang) => [
  { field: "contact", value: "Noor, 0500000001" },
  { field: "language", value: lang === "ar" ? "Arabic and English"
    : "English and Arabic" },
  { field: "site", value: "none" },
  { field: "offer", value: "Custom cakes for families in Dubai" },
  { field: "action", value: "Order a cake on WhatsApp" },
  { field: "whyUs", value: "Fresh, made to order, same-day delivery" },
  { field: "feel", value: "warm, trustworthy and approachable" },
  { field: "pages", value: "Home, shop, about, contact" },
  { field: "tools", value: "WhatsApp" },
  // the walk's design is live 3D, so that is what they chose
  { field: "motion", value: "live-3d" },
  { field: "domain", value: "None yet: we will buy demobakery.ae" },
  { field: "launch", value: "Sunday 3 January" },
  { field: "enquiries", value: "WhatsApp, answered by Noor" },
  { field: "licence", value: "Trade licence 1234567, Dubai" }];
/** The whole list, the walk's own words over the stand-in's. */
const floor = (lang: Lang) => {
  const mine = own(lang);
  return [...answersOf("website")
    .filter((f) => !mine.some((m) => m.field === f.field)), ...mine];
};
export const LIST = ["4 pages: home, shop, about, contact",
  "English and Arabic", "WhatsApp order link"];
const BRIEF = [{ heading: "The business",
  text: "A home bakery selling custom cakes in Dubai." },
{ heading: "Sections wanted", text: "Hero, signature cakes, how to "
  + "order, reviews, contact." }];
const LOGO = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 10">'
  + '<rect width="40" height="10" fill="#C9A227"/></svg>';
const BRAND = { kind: "existing", logo: { file: "logo.svg",
  from: "client-upload" }, colours: [{ hex: "C9A227",
  from: "client-upload" }], fonts: [], tone: [],
confirmedByClient: true };
// the render of the model the order files as the client's product
// from the repository root, whichever folder the run starts in
const SHOT = path.resolve(import.meta.dirname, "../..",
  "skills/web-developer/templates/blender-products-starter/"
  + "public/posters/bottle.jpg");
const GUARD = { benchmarks: [{ url: "https://example.com/cakes",
  like: "calm layout" }], assets: { copy: true, photos: true,
  logo: true }, deliverables: LIST };

/** As the seat must: the logo line is recorded from the attached file,
 * which it names. */
const named = <T extends { floor?: { field: string }[] }>(t: T,
  i: unknown): T => {
  const file = (i as { state: { uploads: { name: string; ref: string }[] } })
    .state.uploads.find((u) => u.name === "logo.svg")?.ref;
  return t.floor ? { ...t, floor: file ? t.floor.map((f) =>
    f.field === "logoFiles" ? { ...f, file } : f)
    : t.floor.filter((f) => f.field !== "logoFiles") } : t;
};

/** The chat to the signed intake: start, three client turns, the
 * client's yes, the hand-over. Returns each step's answer. */
export async function briefChat(w: World, client: string, order: string,
  lang: Lang, colours = BRAND.colours.map((c) => c.hex)) {
  const brand = { ...BRAND, colours: colours.map((hex) => ({ hex,
    from: "client-upload" })) };
  const turns = [{ say: "What do you do, and who is it for?" },
    { say: "Pages, the goal and the language?", sector: SECTOR },
    { say: `We deliver: ${LIST.join(", ")}. Shall I send?`, ready: true,
      floor: floor(lang), brief: BRIEF, brandSource: brand, ...GUARD,
      sector: SECTOR, actions: [{ action: "Order a cake on WhatsApp",
        target: "WhatsApp 0501234567" }] }];
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    // consent lines stand as ones the client agreed earlier, and each
    // example is opened before it is recorded
    agent: opening(holding(async (i) => named(wholeTurn(
      turns[Math.min(n++, turns.length - 1)] as never), i))),
    reviewer: yesReviewer });
  const started = await chat.start({ client, order, service: "website" });
  const said: { ok: boolean }[] = [started];
  // the whole list is said in the message it is recorded from
  for (const words of ["We bake custom cakes in Dubai for families.",
    `${floor(lang).map((f) => f.value).join(". ")}. `
      + "I like example.com/cakes.",
    "Yes, that is everything. I like example.com/cakes."]) {
    said.push(await chat.reply(client, words));
  }
  // the client sends the logo the brief names and a picture of the
  // product, as a client does
  said.push(await chat.upload(client, [{ name: "logo.svg",
    bytes: new TextEncoder().encode(LOGO) }, { name: "product-shot.jpg",
    bytes: fs.readFileSync(SHOT) }], "Our logo and a product picture."));
  // no page here: the test declares that it shows no list
  const confirmed = await chat.confirm(client, "yes", false,
    MARKETING_NO_LIST_SHOWN);
  const handed = confirmed.ok ? await chat.handOver(client) : confirmed;
  return { said, confirmed, handed, chat };
}
