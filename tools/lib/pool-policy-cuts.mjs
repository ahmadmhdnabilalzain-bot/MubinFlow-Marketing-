// What each service's copy of the product policy drops (LEDGER 4tx,
// 4ut): the policy map lists, per agent, the actions it may take. A
// service carries whole the actions of the agents its packs serve
// (org/pack-services.json, 4on); an action of an agent that serves
// other services only is cut from the copy, as a `scoped` item of the
// map. A shared agent (a pack serving every service) is never cut.
import fs from "node:fs";
import path from "node:path";
import { packServices, SERVICES } from "./pool-packs.mjs";

const DIR = "docs/standards";
export const isPolicy = (rel) => /^docs\/standards\/product-policy[^/]*\.md$/
  .test(rel);

/** The scoped items of the policy files: one per action an agent of
 * some services only takes. */
export function policyCuts(root) {
  const dir = path.join(root, DIR);
  if (!fs.existsSync(dir) || !fs.existsSync(path.join(root,
    "org/pack-services.json"))) return [];
  const by = packServices(root), out = [];
  for (const f of fs.readdirSync(dir).filter((n) => isPolicy(`${DIR}/${n}`))
    .sort()) {
    const text = fs.readFileSync(path.join(dir, f), "utf8");
    for (const part of text.split(/\n(?=#### )/).slice(1)) {
      const agent = /^Agent: ([a-z-]+)/m.exec(part)?.[1];
      const head = part.split("\n")[0];
      const services = by[agent];
      if (!services?.length || services.length === SERVICES.length) continue;
      out.push({ file: `${DIR}/${f}`, item: head, services,
        why: `an action of the ${agent}, whose pack serves these `
          + "services only (4on, 4ut)" });
    }
  }
  return out;
}
