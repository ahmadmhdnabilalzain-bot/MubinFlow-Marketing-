// The card path's stand-ins for the worker: the writers and the reader
// recorded, the picture a made-up page drawn by code, the expansion the
// flow's own `make website-concept` on its rehearsal stand-ins.
import fs from "node:fs";
import path from "node:path";
import "../../../tools/lib/gate-testkit.mjs";
// @ts-expect-error plain module of the flow's tools
import { modelsOf } from "../../../tools/lib/cards-command.mjs";
// @ts-expect-error plain module of the flow's tools
import { standInDeps } from "../../../tools/lib/card-steps-testkit.mjs";
import { pictureOf } from "../../../apps/web/tests/concept-seed";
import { expandStandIn } from "./expand";
import { DIRS, LOG } from "./common";

const note = (line: string) => fs.appendFileSync(LOG,
  `${new Date().toISOString()} ${process.pid} ${line}\n`);

const orderFile = () => {
  const [client] = fs.readdirSync(DIRS.orders);
  return path.join(DIRS.orders, client!, "order.json");
};

/** The picture number of a prompt, stable across a restart. */
const numberOf = (prompt: string) => [...prompt].reduce(
  (a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);

export function cardSeams() {
  let held: any;
  const real = () => (held ??= standInDeps(orderFile()).deps);
  const models = modelsOf();
  return { models, readerModel: models.sonnet, brandDir: DIRS.brand,
    jobsRoot: DIRS.jobs,
    ask: async (q: any) => {
      const what = q.card ? `read ${q.card}` : "ask writer-or-rank";
      note(`start ${what}`);
      const a = await real().ask(q);
      note(`done ${what}`);
      return a;
    },
    // slow enough to be killed between pictures: 3 s apart
    image: async (a: { prompt: string }) => {
      const n = numberOf(a.prompt);
      note(`start image ${n}`);
      const order = (fs.readFileSync(LOG, "utf8").match(/start image/g)
        ?? []).length;
      await new Promise((r) => setTimeout(r, order * 3000));
      note(`done image ${n}`);
      return { png: pictureOf(n), costUsd: 0 };
    },
    expand: (req: unknown) => {
      note("start expand");
      return expandStandIn(req as never, DIRS.jobs, note)
        .catch((e: Error) => { console.error(e.stack); throw e; });
    } };
}
