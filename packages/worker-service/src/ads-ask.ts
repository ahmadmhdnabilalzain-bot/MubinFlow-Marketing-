// A paid ask of the ads order is made twice at most for what it asks
// about. Then that order is held, its team told once, and the ask is
// open again on the client's word or a new build of ours.
import { ASKS, type AdsRun } from "./ads-core";
import { changeMark } from "./stops";
import { clearMatter, fileMatter } from "./team-matter";

/** Both tries are spent: nothing is asked until something changes. */
export class AsksSpent extends Error {}

export async function askedTwice<T>(r: AdsRun, name: string, key: string,
  ask: () => Promise<T>): Promise<T> {
  const asks = r.s.asks ??= {};
  const mark = await changeMark(r.e, r.client);
  const was = asks[name];
  const tries = was?.key === key && was.mark === mark ? was.tries : 0;
  const spent = `the ${name.split("/")[0]} writer was asked ${ASKS} times `
    + "and did not answer: held until the client's word or a new build";
  if (tries >= ASKS) throw new AsksSpent(spent);
  asks[name] = { key, mark, tries: tries + 1 };
  const matter = `${r.client}/${r.order}/ads-ask/${name}`;
  try {
    const out = await ask();
    delete asks[name];
    await clearMatter(r.e, matter);
    return out;
  } catch (x) {
    if (tries + 1 >= ASKS) await fileMatter(r.e, matter, {
      client: r.client, order: r.order, kind: "ads-held", at: r.at,
      reasons: [`${spent}. ${(x as Error).message}`.slice(0, 300)] });
    throw x;
  }
}
