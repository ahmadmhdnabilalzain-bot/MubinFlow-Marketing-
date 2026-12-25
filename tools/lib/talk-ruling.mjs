// The manager's ruling and what is done with it: the two moves of a talk
// (lib/talks.mjs) that stop loud rather than go on or pay again.
import { asRuling } from './ruling-model.mjs';
import { ruledText, waits } from './talk-state.mjs';
import { haveOf, LATER, ruleOf, words } from './talks.mjs';

/** How often a seat that answers nothing readable is asked, in all. H's
 * ASKS in the contract takes this constant's place once it is joined. */
export const ASKINGS = 3;

const askedOf = (t, who) => t.asks?.[who] ?? 0;
const count = (t, who, n) => {
  const { [who]: _, ...rest } = t.asks ?? {};
  t.asks = n ? { ...rest, [who]: n } : rest;
};

/** `read` of `who`'s answer to `ask()`. Each asking is counted on the talk
 * and filed by `save` before it is made, so a run that dies has used it;
 * a readable answer clears the count. `read` gives undefined for one that
 * is not readable. Undefined once ASKINGS are used; LATER takes none. */
export async function askUntil(t, who, ask, read, save) {
  while (askedOf(t, who) < ASKINGS) {
    const was = askedOf(t, who);
    count(t, who, was + 1);
    await save?.();
    const reply = await ask();
    if (reply === LATER) {
      count(t, who, was);
      await save?.();
      return LATER;
    }
    const got = read(reply);
    if (got === undefined) continue;
    count(t, who, 0);
    return got;
  }
  return undefined;
}

const RULE_AGAIN = 'No ruling was read: say in the shape asked whether the '
  + 'work stands.';
/** Filed on a talk when a person has its ruling asked for again. */
export const PERSON_ASKS = 'A person had the ruling asked for again.';

/** The ruler's unread answers, since the talk was released or a person
 * had the ruling asked for again. */
function rulerAsks(t) {
  const now = sinceRelease(t);
  return now.slice(now.findLastIndex((y) => y.text === PERSON_ASKS) + 1)
    .filter((y) => y.text === RULE_AGAIN).length;
}

/** The manager's ruling, asked once more where it does not say whether
 * the work stands. Each such answer is filed: two in all, over every run,
 * and after them nothing more is bought until a person asks again. */
export async function ruling(r, t, spec, at) {
  const asked = rulerAsks;
  const stop = `talk ${spec.id}: ${t.ruler} gave no ruling of stands or `
    + 'not';
  if (asked(t) >= 2) {
    throw new Error(`${stop} in two asks; the talk waits for a person`);
  }
  // a call that only opens a talk has no one to ask
  if (!spec.rule) return LATER;
  // one ask a move: the mark is saved before the next is bought
  const reply = await asRuling(() => spec.rule(t));
  if (reply === LATER) return LATER;
  const v = ruleOf(reply);
  if (v) return r.marketingTalkRule(t, t.ruler, v.words, at(), v.stands);
  const now = r.marketingTalkEvent(t, t.ruler, RULE_AGAIN, at());
  return { ok: true, talk: now,
    ...(asked(now) >= 2 ? { stop: `${stop}; the talk is kept` } : {}) };
}

const haveRead = (reply) => {
  const h = haveOf(reply);
  return h.unread || !h.words ? undefined : h;
};

/** A turn that holds the talk until `reopen`. */
const holding = (now, who, text) => ({ ok: true, held: true, talk: { ...now,
  turns: [...now.turns, { by: who, kind: 'event', text,
    at: new Date().toISOString(), refusal: true }] } });

/** The manager's answer to `who`'s question on the ruling, or LATER. */
const answered = (now, spec, shown, file) => askUntil(now, now.ruler,
  () => asRuling(() => spec.rule(shown)), (x) => ruleOf(x) ?? undefined,
  () => file(now));

/** True where `who` has already put a question on the ruling. */
const askedBefore = (t, who) => {
  const turns = sinceRelease(t);
  const from = turns.findIndex((x) => x.kind === 'ruling');
  return turns.slice(from + 1)
    .filter((x) => x.kind === 'again' && x.by === who).length > 1;
};

/** One side's word on the ruling. A side does not refuse it: where it does
 * not confirm, its words are a question, the manager answers in full and
 * the side is asked again. The answer is the ruling as it now is, "stands"
 * and all. A side's second question, or nothing readable in ASKINGS
 * askings, holds the talk. `file` keeps each asking. */
export async function confirmHad(r, t, spec, at, file) {
  if (silentHeld(t)) return LATER;
  const who = r.marketingTalkWaits(t)[0];
  let now = structuredClone(t);
  let shown = now;
  for (let n = 0; n < 2; n += 1) {
    const h = await askUntil(now, who, () => spec.have(who, shown), haveRead,
      () => file(now));
    if (h === LATER) return LATER;
    if (!h) return holding(now, who, `${who} gave no confirmation.`);
    const said = words(h.words, who);
    if (h.confirmed) return r.marketingTalkConfirm(now, who, said, at());
    const no = r.marketingTalkRefused(now, who, said, at());
    if (!no.ok) return no;
    now = no.talk;
    if (askedBefore(now, who)) {
      return holding(now, who, `${who} still asks: ${said}`);
    }
    const got = await answered(now, spec, now, file);
    if (got === LATER) return LATER;
    if (!got) return holding(now, who, `No answer to ${who}: ${said}`);
    const again = r.marketingTalkRuleAnswer(now, now.ruler, got.words, at(),
      got.stands);
    if (!again.ok) return again;
    now = again.talk;
    shown = { ...now, answer: `${now.answer}\n\nYou asked: ${said}\n`
      + `The manager answers: ${got.words}` };
  }
  return undefined;
}

/** True where a ruling stopped the work: the talk is over and what it was
 * about is still not to be taken on. */
export const stopped = (t) => t.stands === false && t.stopped !== undefined;

/** A maker's answer that leaves the doubt on its document standing. */
export const AGREED = ' agrees it is wrong: ';
export const UNREAD = ' gave no readable answer';

/** The fact that the maker's side disowns or never answered for the
 * document, as filed since the asker last spoke; undefined where not. */
export function disowned(t) {
  const turns = t.turns ?? [];
  const asked = turns.findLastIndex((x) => x.by === t.asker);
  return [...turns.slice(asked + 1).map((x) => x.text), t.answer]
    .map((x) => String(x ?? ''))
    .find((x) => x.includes(AGREED) || x.includes(UNREAD));
}

/** Ruled against, and the maker has not acted on it yet. */
const due = (t) => t.stands === false && t.state === 'confirmed' && !t.acted;

/** A version a ruling still waits on: the one ruled on where a reviewer
 * or the maker was on the point, and any later one once the maker has had
 * a try at it that was not accepted. */
function waitsOn(t, at) {
  const m = /^(?:hand-over\/(.+)@(\d+)>|([a-z-]+):.*@v(\d+))/.exec(t.id);
  const [name, version] = at.split('@');
  if (!due(t) || m === null || (m[1] ?? m[3]) !== name) return false;
  const ruled = Number(m[2] ?? m[4]);
  return Number(version) === ruled
    || (Number(version) > ruled && t.turns.some((x) => x.text === TRIED));
}

/** Why one talk leaves the document it is about not to be taken on. */
function refusedBy(t) {
  if (stopped(t) || due(t)) {
    const r = t.turns.findLast((x) => x.kind === 'ruling');
    return `${r.by} ruled it must be corrected: ${ruledText(t)}`;
  }
  return t.state !== 'confirmed' ? disowned(t) : undefined;
}

/** The one place that says whether a version of a document stands: why
 * not, for every user of it, one entry a talk. Its maker answers them in
 * a new version, and nothing else clears them. */
export const against = (talks, at) => (talks ?? []).filter((t) =>
  t.id.startsWith(`hand-over/${at}>`) || waitsOn(t, at))
  .map(refusedBy).filter(Boolean);

const APPLIED = 'New work came on the ruling.';
const NOTHING_NEW = 'No new work came on the ruling.';
const TRIED = 'A try at the ruled work begins.';
const TRIES = 2;
const DIED = 'the run stopped during it';
export const SILENT = 'The one who asked gave no answer on the new work.';

/** The turns on the ruled work as it stands: those since its release. */
const sinceRelease = (t) => (t.turns ?? []).slice((t.turns ?? [])
  .findLastIndex((x) => x.released) + 1);

/** True where nothing more is bought on the ruled work: its tries are
 * used, or the one who asked said no, or nothing. */
function spent(t) {
  const now = sinceRelease(t);
  return now.filter((x) => x.text === TRIED).length >= TRIES
    || now.some((x) => x.refusal);
}

/** True where a seat refused or confirmed nothing, and the talk is held. */
export const silentHeld = (t) => t.state !== 'confirmed'
  && sinceRelease(t).some((x) => x.refusal);

/** True where nothing more is asked or bought on the talk by itself. */
export const held = (t) => silentHeld(t) || (t.ruler !== undefined
  && rulerAsks(t) >= 2
  && !t.turns.some((x) => x.kind === 'ruling'))
  || (waits(t) && spent(t));

/** The talk with its hold released: fresh tries under the same limits,
 * `words` filed as `by`'s own turn. Called by the answer to the talk-held
 * alarm and nothing else; the caller saves what it gets. */
export function reopen(t, words, by = 'person') {
  if (!held(t)) {
    throw new Error(`talk ${t.id} is not held: nothing to reopen`);
  }
  const text = String(words ?? '').trim();
  if (!text) throw new Error(`talk ${t.id}: reopening needs the words`);
  return { ...t, asks: {}, turns: [...t.turns, { by, kind: 'event', text,
    at: new Date().toISOString(), released: true }] };
}

/** What the maker must do: the ruling, then what released each hold. */
const orderOf = (t) => [ruledText(t),
  ...t.turns.filter((x) => x.released)
    .map((x) => `${x.by}, releasing the hold: ${x.text}`)].join('\n');

/** What stands, so that the same thing laid out otherwise reads the same. */
export const laid = (v) => JSON.stringify(v, (_k, x) => (x
  && typeof x === 'object'
  && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort()
    .map((k) => [k, x[k]])) : x));

/** A `spec.act` that only new work meets. `work()` is what stands, read
 * before and after `make(order, t)`; `make` may give the maker's own
 * words, or LATER where it has not acted. Nothing new (a refusal, or a
 * try that failed) is no act: the talk holds. Its tries are counted. */
export const onNewWork = (work, make) => Object.assign(async (order, t) => {
  const before = laid(await work());
  let words;
  try {
    words = await make(order, t);
  } catch (e) {
    return { nothing: true, why: e.message };
  }
  if (words === LATER) return LATER;
  if (laid(await work()) === before) return { nothing: true };
  return { event: APPLIED, words };
}, { counted: true });

const noted = (t, text, at) => ({ ...t,
  turns: [...t.turns, { by: t.to, kind: 'event', text, at }] });

/** Files that nothing came of one try, and why where the try failed; the
 * ruling stays not acted on. */
const unmet = (t, why, at) => ({ ok: true, held: true,
  talk: noted(t, why ? `${NOTHING_NEW} ${why}` : NOTHING_NEW, at),
  ...(why ? { stop: why } : {}) });

/** What stopped each counted try of the ruled work, from the talk's own
 * record; a try with nothing filed after it died with its run. */
export function failedTries(t) {
  const out = [];
  for (const x of sinceRelease(t)) {
    if (x.text === TRIED) out.push(DIED);
    else if (!out.length) continue;
    else if (x.refusal) out[out.length - 1] = x.text;
    else if (x.text.startsWith(NOTHING_NEW)) {
      const why = x.text.slice(NOTHING_NEW.length).trim();
      if (why) out[out.length - 1] = why;
      else if (out.at(-1) === DIED) out[out.length - 1] = 'nothing new came';
    }
  }
  return out.map((why, i) => `try ${i + 1}: ${why}`).join('; ');
}

/** A ruling that does not stand: the maker does what it says (`act`, else
 * `again`; `act: null` where the ruling stops the work). What happened is
 * filed. A maker that returns nothing is asked once more, then it stops;
 * LATER says it has not acted yet. A counted try is filed by `file`
 * before the maker is asked, so a run that dies has used it: two over all
 * runs, and after them nothing more is bought. LATER takes none. */
export async function carryOut(r, t, spec, at, file) {
  const act = spec.act === undefined ? spec.again : spec.act;
  // a call that only opens a talk brings neither ruler nor maker: the
  // ruling waits for one that does
  if (act === undefined && !spec.rule) return LATER;
  if (spent(t)) return LATER;
  // nobody acts on it: the work stops, and nothing is filed as acted
  if (!act) return r.marketingTalkStopped(t, at());
  const order = orderOf(t);
  const now = act?.counted ? noted(t, TRIED, at()) : t;
  if (now !== t) await file(now);
  for (let n = 0; n < 2; n += 1) {
    const said = await act(order, now);
    if (said === LATER) {
      if (now !== t) await file(t);
      return LATER;
    }
    if (said?.nothing) return unmet(now, said.why, at());
    const did = typeof said === 'string' ? { words: said.trim() }
      : { event: said?.event, words: said?.words };
    if (did.event || did.words) return r.marketingTalkActed(now, did, at());
  }
  throw new Error(`talk ${spec.id}: ${t.to} did not act on the ruling; `
    + 'the talk is kept');
}
