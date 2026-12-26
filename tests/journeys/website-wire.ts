// The website order's joined front, for the launch journey: the intake
// chat run for real over the production store (its agent and reviewer
// are recorded stand-ins, 4sm), confirmed by the client and handed over
// as the signed intake the flow's `init` opens the order file from.
import fs from "node:fs";
import path from "node:path";
import { marketingIntakeChat } from "../../packages/marketing/src/marketing";
import { ACTIONS, allOf, opening, STORY, yesReviewer } from
"../../packages/marketing/tests/marketing/services/intake-chat-kit";
import type { Lang } from "./kit";
import type { World } from "./world";
import { wholeTurn } from
"../../packages/marketing/tests/marketing/services/intake-positioning-fixture";

const SECTOR = { words: "A home bakery selling custom cakes.",
  id: "food-drink" };
/** What the client says of their own: pages, the goal (`action`) and the
 * site's language are the form's three facts; `allOf` gives the rest of
 * the list. */
const floor = (lang: Lang) => [
  { field: "contact", value: "Noor, 0500000001" },
  { field: "language", value: lang === "ar" ? "Arabic first, English "
    + "second" : "English and Arabic" },
  { field: "site", value: "none" },
  { field: "offer", value: "Custom cakes for families in Dubai" },
  { field: "action", value: "Order a cake on WhatsApp" },
  { field: "whyUs", value: "Fresh, made to order, same-day delivery" },
  { field: "feel", value: "warm, trustworthy and approachable" },
  { field: "pages", value: "Home, shop, about, contact" },
  { field: "tools", value: "WhatsApp" },
  // none yet: what the question asks for then (names, buyer, payer)
  { field: "domain", value: "None owned: demobakery, two spares "
    + "demobake and democakes; Noor buys it in our name and pays" },
  { field: "launch", value: "Sunday 3 January" },
  { field: "enquiries", value: "WhatsApp, answered by Noor" },
  { field: "licence", value: "Trade licence number shown as given" }];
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

/** The chat to the signed intake: start, three client turns, the
 * client's yes, the hand-over. Returns each step's answer. */
export async function briefChat(w: World, client: string, order: string,
  lang: Lang, colours = BRAND.colours.map((c) => c.hex)) {
  const brand = { ...BRAND, colours: colours.map((hex) => ({ hex,
    from: "client-upload" })) };
  const turns = [{ say: "What do you do, and who is it for?" },
    { say: "Pages, the goal and the language?", sector: SECTOR,
      floor: allOf("website", floor(lang)), brief: BRIEF,
      actions: ACTIONS },
    { say: `We deliver: ${LIST.join(", ")}. Shall I send?`, ready: true,
      brief: BRIEF, brandSource: brand, ...GUARD, sector: SECTOR }];
  let n = 0;
  const chat = marketingIntakeChat({ ports: w.h.ports as never,
    // as the real agent does: a reference is opened before it is kept
    agent: opening(async () => wholeTurn(
      turns[Math.min(n++, turns.length - 1)] as never)),
    reviewer: yesReviewer });
  const started = await chat.start({ client, order, service: "website" });
  const said: { ok: boolean }[] = [started];
  for (const words of ["We bake custom cakes in Dubai for families.",
    "Home, shop, about, contact; orders by WhatsApp; both languages. "
      + "I like example.com/cakes.",
    "Yes, that is everything. I like example.com/cakes."]) {
    // with their story, long enough to be one (5dv)
    said.push(await chat.reply(client, `${words} ${STORY}`));
  }
  // the client sends the logo the brief names and a picture of the
  // product, as a client does
  said.push(await chat.upload(client, [{ name: "logo.svg",
    bytes: new TextEncoder().encode(LOGO) }, { name: "product-shot.jpg",
    bytes: fs.readFileSync(SHOT) }], "Our logo and a product picture."));
  const confirmed = await chat.confirm(client, "yes");
  const handed = confirmed.ok ? await chat.handOver(client) : confirmed;
  return { said, confirmed, handed, chat };
}
