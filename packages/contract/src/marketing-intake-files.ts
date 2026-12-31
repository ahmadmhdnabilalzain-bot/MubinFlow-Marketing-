// The intake list as its files hold it (LEDGER 5dq): one file a service
// in org/intake/, holding its own lines and, under `with`, the files of
// the lines it shares. Composed here so that every reader, and the
// field lists the gates hold, come from the same files: there is no
// second list.
import company from "../../../org/intake/every-company.json";
import order from "../../../org/intake/every-order.json";
import website from "../../../org/intake/website.json";
import organicSocial from "../../../org/intake/organic-social.json";
import paid from "../../../org/intake/paid.json";
import paidSocial from "../../../org/intake/paid-social.json";
import searchOptimisation
  from "../../../org/intake/search-optimisation.json";
import putOff from "../../../org/intake/every-put-off.json";
import retired from "../../../org/intake/every-retired.json";
import logoIdentity from "../../../org/intake/logo-identity.json";

export type MarketingIntakeRawQuestion = Record<string, unknown>
  & { id: string };
export type MarketingIntakeRawStage = { id: string;
  questions: MarketingIntakeRawQuestion[] } & Record<string, unknown>;
export type MarketingIntakeFile = { stages: MarketingIntakeRawStage[];
  with?: string[]; without?: string[] } & Record<string, unknown>;

const FILES: Record<string, unknown> = {
  "every-company": company, "every-order": order, "website": website,
  "organic-social": organicSocial, "paid": paid,
  "paid-social": paidSocial,
  "search-optimisation": searchOptimisation,
  "logo-identity": logoIdentity,
};

/** `every` is the two shared files. */
const PARTS = (name: string) => name === "every"
  ? ["every-company", "every-order"] : [name];

const file = (name: string) => FILES[name] as MarketingIntakeFile;

/** One service's set, its shared lines merged in by id, stage by stage.
 * A later file overrides an earlier one field by field. `each` may
 * change a file first (its Arabic). */
export function marketingIntakeComposed(service: string,
  each: (name: string, f: MarketingIntakeFile) => MarketingIntakeFile
  = (_n, f) => f): Record<string, unknown> {
  const own = file(service);
  const names = [...(own.with ?? []).flatMap(PARTS), service];
  const files = names.map((n) => each(n, file(n)));
  const top = files.at(-1)!;
  // a line stays in the stage it was first given in
  const by = new Map<string, MarketingIntakeRawQuestion>();
  const home = new Map<string, string>();
  for (const f of files) {
    for (const st of f.stages) {
      for (const q of st.questions) {
        if (own.without?.includes(q.id)) continue;
        if (!home.has(q.id)) home.set(q.id, st.id);
        by.set(q.id, { ...by.get(q.id), ...q });
      }
    }
  }
  // the service's own order first, then what it shares
  const first = new Map(top.stages.flatMap((st) => st.questions)
    .map((q, i) => [q.id, i]));
  const at = (q: MarketingIntakeRawQuestion) => first.get(q.id) ?? first.size;
  const stages = top.stages.map((st) => ({ ...st, questions:
    [...by.values()].filter((q) => home.get(q.id) === st.id)
      .sort((x, y) => at(x) - at(y)) }));
  const { with: _with, without: _without, ...rest } = top;
  return { ...rest, stages };
}

/** How a put-off begins and what platforms are called (5dq); a long
 * pattern is written in parts. */
const whole = (l: (string | string[])[]) =>
  l.map((p) => (Array.isArray(p) ? p.join("") : p));
export const MARKETING_PUT_OFF = {
  begins: whole(putOff.begins), alone: whole(putOff.alone),
  retracts: whole(putOff.retracts),
  nones: whole(putOff.nones), confirms: whole(putOff.confirms),
  platforms: putOff.platforms.map((p) => ({ base: p.base,
    words: whole(p.words) })),
};

/** Lines no longer asked, by field: label and place. */
export const MARKETING_RETIRED_LINES: Readonly<Record<string,
  { what: string; after: string }>> = retired.lines;
