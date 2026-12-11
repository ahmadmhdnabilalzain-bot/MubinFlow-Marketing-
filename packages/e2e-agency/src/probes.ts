// What the recorded model also asks the tools, to see the answer: the
// agents' own web door, the finishing engine and the generator. The
// answers are kept as evidence for the findings; none is acted on.
import { CLIENT } from "./client";
import { SLOT_KEY } from "./chain";
import type { Probe } from "./recorded";

type T = { artifact: string; step: string; key?: string | undefined };
const design = (t: T) => t.artifact === "design-deliverable"
  && t.step === "start" && t.key === SLOT_KEY;
const plan = (t: T) => t.artifact === "generation-plan"
  && t.key === SLOT_KEY;

export const probesOf = (site: string): Probe[] => [
  { id: "web", when: () => true, tool: "web_read",
    input: { mode: "read", address: site } },
  { id: "finish", after: true, when: design, tool: "film_finish",
    input: { client: CLIENT, act: "export-picture", piece: SLOT_KEY,
      key: "finish-k0001", timeline: `${CLIENT}/media/none.json`,
      profiles: ["instagram.feed-image"] } },
  { id: "make", after: true, when: plan, tool: "media_make",
    input: { client: CLIENT, act: "make", piece: SLOT_KEY,
      plan: { artifact: "generation-plan", version: 1 },
      asset: "steam-plate", key: "make-k00001",
      promptData: "A cup of coffee on a counter, morning light." } },
];
