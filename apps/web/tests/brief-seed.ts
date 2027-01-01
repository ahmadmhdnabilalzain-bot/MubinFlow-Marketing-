// A client's chat taken to "ready" by the real chat service with a
// scripted agent and reviewer (as tests/chat.test.ts does), so the
// brief page has a real brief to read back.
import type { MarketingIntakeAgent }
  from "@payroll/marketing/marketing";
import { ACTIONS, allOf, holding, STORY, heldReviewer } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { chatAct } from "../src/server/chat-run";
import type { HostKit } from "../src/server/kit";
import { CLIENT } from "./job-world";
import { named, logoFile } from
  "../../../packages/marketing/tests/marketing/services/true-answers";
import { ASKED, DIFFERENCE, POSITIONING } from "./positioning-fixture";

export const LIST = ["A website of five pages in English and Arabic",
  "A booking form that reaches you on WhatsApp",
  "Photography direction for every page"];
// the made-up client answers the whole website list
/** The attached file named on the logo line, as the seat does. */
const naming = (agent: MarketingIntakeAgent): MarketingIntakeAgent =>
  async (i) => named(i.state.uploads, await agent(i));
const SAID = ["contact", "site", "offer", "action", "whyUs", "feel",
  "pages", "tools", "language", "domain", "launch", "enquiries"]
  .map((field) => ({ field, value:
    field === "site" ? "none"
      : field === "pages" ? "Home, Menu, Our story, Gallery, Contact"
        : field === "language" ? "English, Arabic"
          : field === "whyUs" ? "The finest bakery in Dubai, known for "
            + "its sourdough across the whole city"
            : field === "feel" ? "Warm, confident and generous"
              : `answer for ${field}` })).concat(ASKED);
/** Every line of the website list, as the chat must hold it (5dq). */
const FLOOR = allOf("website", SAID);
const NEEDS = [{ id: "offer", what: "What is sold", step: "concept",
  why: "the page says it", without: "it is guessed", must: true,
  way: "known" as const, status: "met" as const }];
const READ = `${DIFFERENCE}. We deliver: ${LIST.join(", ")}.`;

export const people = { reviewer: heldReviewer,
agent: holding(naming((async () => ({ say: `Send this? ${READ}`, ready: true,
  floor: FLOOR, needs: NEEDS,
  positioning: POSITIONING, brief: [{ heading: "Vision", text:
  "The most loved "
    + "bakery in the Emirates, online and in every home." }],
  brandSource: { kind: "none" },
  sector: { words: "A home bakery", id: "food-drink" },
  benchmarks: [],
  assets: { copy: true, photos: false, logo: false },
  actions: ACTIONS, deliverables: LIST })) as MarketingIntakeAgent)) };

export async function seedBrief(kit: HostKit, order: string) {
  const p = kit.ports;
  await chatAct(p, people, { kind: "start", client: CLIENT, order });
  const r = await chatAct(p, people, { kind: "upload", client: CLIENT,
    files: [logoFile()], text: `${STORY} all, I like example.com` });
  if (!r.ok) throw new Error(r.message);
}
