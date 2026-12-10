// Pronunciation dictionaries for brand names and Arabic names: made
// from rules, rules added to one, and the locators a speech request
// takes (`eleven-speak.ts`). Read on 2026-12-10 from https://
// elevenlabs.io/docs/api-reference/pronunciation-dictionaries/
// create-from-rules.md (POST /v1/pronunciation-dictionaries/
// add-from-rules: `rules`, `name`; answers `id`, `version_id`,
// `version_rules_num`) and /add-rules.md (POST /v1/pronunciation-
// dictionaries/{id}/add-rules: answers a new `version_id`; a rule
// with the same `string_to_replace` is replaced). A rule is an alias
// ("a" read as "b") or a phoneme rule with an alphabet; only "ipa" is
// named on those pages, so it is the only alphabet allowed. An alias
// works on every model; whether a model reads phoneme rules is not
// stated on those pages, so an alias is the safe rule for a name.
import { refuse } from "./answer";
import { asJson, elevenSend } from "./eleven-call";
import type { Locator } from "./eleven-speak";
import type { CallContext, Failure } from "./types";

export type Rule = { from: string; caseSensitive?: boolean;
  wordBoundaries?: boolean }
  & ({ alias: string } | { phoneme: string; alphabet: "ipa" });

export type Dictionary = { ok: true; id: string; versionId: string;
  rules: number };

/** The wire rules, or the refusal. */
export function ruleBodies(rules: Rule[]): object[] | Failure {
  if (rules.length === 0) return refuse("a dictionary has a rule");
  const out: object[] = [];
  for (const r of rules) {
    if (!r.from.trim()) return refuse("a rule names the text to replace");
    const base = { string_to_replace: r.from,
      ...(r.caseSensitive === undefined ? {}
        : { case_sensitive: r.caseSensitive }),
      ...(r.wordBoundaries === undefined ? {}
        : { word_boundaries: r.wordBoundaries }) };
    if ("alias" in r) {
      if (!r.alias.trim()) return refuse("an alias rule gives its alias");
      out.push({ ...base, type: "alias", alias: r.alias });
    } else {
      if (!r.phoneme.trim() || r.alphabet !== "ipa") return refuse(
        "a phoneme rule gives its phoneme and the alphabet ipa");
      out.push({ ...base, type: "phoneme", phoneme: r.phoneme,
        alphabet: r.alphabet });
    }
  }
  return out;
}

function read(res: Parameters<typeof asJson>[0], rules?: number):
Dictionary | Failure {
  const j = asJson(res);
  if (!j.ok) return j;
  const { id, version_id: v, version_rules_num: n } = j.json;
  if (typeof id !== "string" || typeof v !== "string") return {
    ok: false, code: "render-refused",
    message: "elevenlabs: the answer named no dictionary and version" };
  return { ok: true, id, versionId: v, rules: n ?? rules ?? 0 };
}

/** Makes a dictionary from rules. */
export async function createDictionary(c: CallContext, name: string,
  rules: Rule[], description?: string): Promise<Dictionary | Failure> {
  const wire = ruleBodies(rules);
  if (!Array.isArray(wire)) return wire;
  if (!name.trim()) return refuse("a dictionary has a name");
  const got = await elevenSend(c, { method: "POST",
    path: "/v1/pronunciation-dictionaries/add-from-rules",
    json: { name, rules: wire, ...(description ? { description } : {}) } });
  return got.ok ? read(got.res, rules.length) : got;
}

/** Adds rules; the answer is the new version to apply. */
export async function addRules(c: CallContext, id: string, rules: Rule[]):
Promise<Dictionary | Failure> {
  const wire = ruleBodies(rules);
  if (!Array.isArray(wire)) return wire;
  if (!id) return refuse("a dictionary is named by its id");
  const got = await elevenSend(c, { method: "POST", json: { rules: wire },
    path: `/v1/pronunciation-dictionaries/${encodeURIComponent(id)}`
      + "/add-rules" });
  return got.ok ? read(got.res) : got;
}

/** The locators to apply, by id and version, in order (up to 3). */
export function locators(ds: Dictionary[]): Locator[] {
  return ds.slice(0, 3).map((d) => ({ id: d.id, versionId: d.versionId }));
}
