// What the recorded model also asks the tools, to see the answer: the
// agents' own web door and the generator. The designer's export of a
// picture is a call the recorded model makes in its own task, before
// it submits the design; the finishing engine answers it for real.
import { CLIENT } from "./client";
import { SLOT_KEY } from "./chain";
import { pictureSheet, type Files } from "./sheet";
import type { Probe, Probed } from "./recorded";

type T = { artifact: string; step: string; key?: string | undefined };
const design = (key: string) => (t: T) =>
  t.artifact === "design-deliverable" && t.step === "start"
  && t.key === key;
const plan = (t: T) => t.artifact === "generation-plan"
  && t.key === SLOT_KEY;

/** The designer's export of one piece's picture. */
const exportOf = (key: string, files: () => Files | undefined,
  heard: Probed[]): Probe[] => [
  { id: `finish-${key}`, when: design(key), tool: "film_finish",
    input: async () => ({ client: CLIENT, act: "export-picture",
      piece: key, key: `finish-${key.slice(-3)}`,
      timeline: await pictureSheet(files()!),
      profiles: ["instagram.feed-image"] }) },
  { id: `wait-${key}`, when: design(key), tool: "film_finish",
    input: async () => ({ client: CLIENT, act: "wait", piece: key,
      job: jobOf(heard, `finish-${key}`) }) },
];

/** The job a call answered with, read from what the tool said. */
const jobOf = (heard: Probed[], id: string): string => {
  const said = heard.find((x) => x.id === id)?.text ?? "";
  return /"job":"([^"]+)"/.exec(said)?.[1] ?? "none";
};

export const probesOf = (site: string, files: () => Files | undefined,
  heard: Probed[]): Probe[] => [
  { id: "web", when: () => true, tool: "web_read",
    input: { mode: "read", address: site } },
  ...exportOf(SLOT_KEY, files, heard),
  ...exportOf("nuq-202612-002", files, heard),
  { id: "make", after: true, when: plan, tool: "media_make",
    input: { client: CLIENT, act: "make", piece: SLOT_KEY,
      plan: { artifact: "generation-plan", version: 1 },
      asset: "steam-plate", key: "make-k00001",
      promptData: "A cup of coffee on a counter, morning light." } },
];
