// A client's chat taken to "ready" by the real chat service with a
// scripted agent and reviewer (as tests/chat.test.ts does), so the
// brief page has a real brief to read back.
import type { MarketingIntakeAgent }
  from "@payroll/marketing/marketing";
import { ACTIONS, allOf, STORY, yesReviewer } from
  "../../../packages/marketing/tests/marketing/services/intake-chat-kit";
import { chatAct } from "../src/server/chat-run";
import type { HostKit } from "../src/server/kit";
import { CLIENT } from "./job-world";
import { ASKED, DIFFERENCE, POSITIONING } from "./positioning-fixture";
import { allOf, holding }
  from "../../../packages/marketing/tests/marketing/services/intake-chat-kit";

export const LIST = ["A website of five pages in English and Arabic",
  "A booking form that reaches you on WhatsApp",
  "Photography direction for every page"];
<<<<<<< HEAD
// the made-up client answers the whole website list
const FLOOR = allOf("website", ["contact", "site", "offer", "action",
  "whyUs", "feel",
||||||| merged common ancestors
const FLOOR = ["contact", "site", "offer", "action", "whyUs", "feel",
=======
const SAID = ["contact", "site", "offer", "action", "whyUs", "feel",
>>>>>>> origin/claude/w-fourth-join
  "pages", "tools", "language", "domain", "launch", "enquiries",
  "licence"].map((field) => ({ field, value:
    field === "site" ? "none"
      : field === "pages" ? "Home, Menu, Our story, Gallery, Contact"
        : field === "language" ? "English, Arabic"
          : field === "whyUs" ? "The finest bakery in Dubai, known for "
            + "its sourdough across the whole city"
            : field === "feel" ? "Warm, confident and generous"
<<<<<<< HEAD
              : `answer for ${field}` }))
  .concat(ASKED));
||||||| merged common ancestors
              : `answer for ${field}` })).concat(ASKED);
=======
              : `answer for ${field}` })).concat(ASKED);
/** Every line of the website list, as the chat must hold it (5dq). */
const FLOOR = allOf("website", SAID);
>>>>>>> origin/claude/w-fourth-join
const NEEDS = [{ id: "offer", what: "What is sold", step: "concept",
  why: "the page says it", without: "it is guessed", must: true,
  way: "known" as const, status: "met" as const }];
const READ = `${DIFFERENCE}. We deliver: ${LIST.join(", ")}.`;

<<<<<<< HEAD
export const people = { reviewer: (async () => ({ enough: true,
  gaps: [] })) as MarketingIntakeReviewer,
agent: holding((async () => ({ say: `Send this? ${READ}`, ready: true,
||||||| merged common ancestors
export const people = { reviewer: (async () => ({ enough: true,
  gaps: [] })) as MarketingIntakeReviewer,
agent: (async () => ({ say: `Send this? ${READ}`, ready: true,
=======
export const people = { reviewer: yesReviewer,
agent: (async () => ({ say: `Send this? ${READ}`, ready: true,
>>>>>>> origin/claude/w-fourth-join
  floor: FLOOR, needs: NEEDS,
  positioning: POSITIONING, brief: [{ heading: "Vision", text:
  "The most loved "
    + "bakery in the Emirates, online and in every home." }],
  brandSource: { kind: "none" },
  sector: { words: "A home bakery", id: "food-drink" },
  benchmarks: [],
  assets: { copy: true, photos: false, logo: false },
<<<<<<< HEAD
  deliverables: LIST })) as MarketingIntakeAgent) };
||||||| merged common ancestors
  deliverables: LIST })) as MarketingIntakeAgent };
=======
  actions: ACTIONS, deliverables: LIST })) as MarketingIntakeAgent };
>>>>>>> origin/claude/w-fourth-join

export async function seedBrief(kit: HostKit, order: string) {
  const p = kit.ports;
  await chatAct(p, people, { kind: "start", client: CLIENT, order });
  const r = await chatAct(p, people, { kind: "reply", client: CLIENT,
    text: `${STORY} all, I like example.com` });
  if (!r.ok) throw new Error(r.message);
}
