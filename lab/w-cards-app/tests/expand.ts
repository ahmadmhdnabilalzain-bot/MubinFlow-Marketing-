// The picked card written out by the flow's own `make website-concept`
// (the real gates and filing), its maker session and review answered by
// the recorded stand-ins of `cards-expand --rehearse`.
import fs from "node:fs";
import path from "node:path";
// @ts-expect-error plain module of the flow's tools
import { expandViaFlow } from "../../../tools/lib/card-expand-live.mjs";
// @ts-expect-error plain module of the flow's tools
import { makeDispatch } from "../../../tools/lib/visual-flow-make.mjs";
// @ts-expect-error plain module of the flow's tools
import { needsOf, refusals } from "../../../tools/visual-flow.mjs";
// @ts-expect-error plain module of the flow's tools
import { brandHeader } from "../../../tools/lib/make-concept.mjs";
// @ts-expect-error plain module of the flow's tools
import * as concept from "../../../tools/lib/concept-expand.mjs";
// @ts-expect-error plain module of the flow's tools
import * as stand from "../../../tools/lib/cards-expand-standin.mjs";
// @ts-expect-error plain module of the flow's tools
import { plantBrief } from "../../../tools/lib/brief-fixture.mjs";
import * as contract from "../../../packages/contract/src/index";

const root = path.resolve(import.meta.dirname, "../../..");
const read = (p: string) => JSON.parse(fs.readFileSync(p, "utf8"));
const write = (p: string, v: unknown) => fs.writeFileSync(p,
  `${JSON.stringify(v, null, 2)}\n`);

function flowDeps() {
  const agents = read(path.join(root, "org", "org.json")).agents
    .map((a: { id: string }) => a.id);
  return { read, write, needsOf, agents, root, refusals };
}

async function run(argv: string[], jobsRoot: string) {
  const [, file, art, , job] = argv;
  const order = read(file!);
  const brand = brandHeader(order);
  const picked = concept.cardConcept(order, concept.pickedCard(order),
    brand, contract);
  plantBrief(jobsRoot, order.orderId);
  await makeDispatch("make", file, art, { "job-number": job,
    "jobs-root": jobsRoot }, { ...flowDeps(),
    ask: stand.standInReview(picked.id), captureProbe: async () => [],
    ensure: async () => {}, session: stand.standInSession(stand.submission(
      order, picked, brand, 1)) });
}

export async function expandStandIn(req: object, jobsRoot: string,
  note: (s: string) => void) {
  const made = await expandViaFlow(req, { main: (a: string[]) =>
    run(a, jobsRoot) });
  note(`done expand ${JSON.stringify(made)}`);
  return made;
}
