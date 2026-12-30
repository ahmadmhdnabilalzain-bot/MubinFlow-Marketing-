// What the client does while the ads order waits for them: approving,
// changing and writing the words, and approving the money.
import { clearMatter, fileMatter, spendMark } from "./team-matter";
import { adWordsWhy } from "./ads-words-gate";
import { marketingAdLanguages } from "@payroll/contract";
import { MAX_TRIES, tell, type AdsRun, type AdsState } from "./ads-core";
import { editNotUsed } from "./ads-lines";
import * as say from "./ads-order-texts";
import { AdsSilent, type AdsAct } from "./ads-ports";
import { adShown, approve, moneyShown } from "./ads-mark";
import { heldDraft, quietDue, quieted, unanswered,
  refused as keyRefused } from "./search-quiet";

/** The client's acts, each taken once. An act of another client's
 * sign-in counts for nothing; money counts only when it was asked and
 * names this plan and its full total. */
export async function acts(r: AdsRun): Promise<void> {
  delete r.s.held.acts;
  for (const a of await r.p.preview.acts(r.client, r.order)) {
    if (r.s.seenActs.includes(a.id)) continue;
    if (a.kind === "approve-money" && !r.s.moneyAsked) continue;
    r.s.seenActs.push(a.id);
    // instants, not text: an offset time, or one that cannot be read,
    // never counts as given after the ask
    if (a.kind === "approve-money" && !(Date.parse(a.at)
      >= Date.parse(r.s.moneyAsked!))) continue;
    if (a.signedInAs !== r.client) { r.s.held.acts = ["another client "
      + "was signed in"]; continue; }
    r.s.lastClientAt = a.at;
    const c = "creative" in a ? r.s.creatives[a.creative] : undefined;
    if (a.kind === "approve-creative" && c) {
      // never an ad being changed, nor a version no longer standing
      if (c.status !== "rewriting" && (a.shown === undefined
        ? !c.creative.media : a.shown === adShown(c))) {
        approve(c, "client-signed-in");
        delete c.refused;
      }
    } else if (a.kind === "edit" && c) {
      await edit(r, a.creative, c, a);
    } else if (a.kind === "revise" && c
      && !r.s.built[c.creative.platform]) {
      // a change not yet written takes the next one in: one round
      if (c.status === "rewriting") {
        await added(r, a.creative, c, a.note);
        r.s.lastRoundAt = a.at;
        continue;
      }
      const v = await r.p.preview.revise(r.client, r.order, a.creative,
        a.note, a.id);
      // held until the new words are made: silence never approves
      // words the client asked to have changed
      if (v.ok) { Object.assign(c, { rounds: v.round,
        status: "rewriting", note: a.note }); delete c.how; delete c.told;
      r.s.lastRoundAt = a.at;
      (r.s.changes ??= []).push({ creative: a.creative, at: a.at }); }
      else r.s.held[a.creative] = [v.why];
    } else if (a.kind === "approve-money") await money(r, a);
  }
}

/** Told to the writer, and the team, beside the change asked for. */
const OWN = "The words of the ad are the client's own and stay as they "
  + "are. If nothing else is left to change, give the ad as it stands.";

/** Where the team's row of one change is kept. */
const matter = (r: AdsRun, id: string, c: AdsState["creatives"][string]) =>
  `${r.client}/${r.order}/ads-rewrite/${id}/${c.rounds}`;

/** What the team reads of a change not written, with all the client
 * asked. */
const unwrittenRow = (r: AdsRun,
  c: AdsState["creatives"][string], why: string) => ({
    client: r.client, order: r.order,
    kind: "ads-held", at: r.at, reasons: [`The client asked for a change `
      + `to an ad and ${c.quiet!.held ? "its draft is held by our review"
        : "its writer has not answered"} since ${
        c.quiet!.since.slice(0, 16).replace("T", " ")} UTC: “${c.note}”. ${
        c.own ? `${OWN} ` : ""}${why} It is asked again by itself.`] });

/** The team's row of a silent writer. */
const silentRow = (r: AdsRun, key: string,
  c: AdsState["creatives"][string], why: string) =>
  fileMatter(r.e, key,
    { seat: "ppc-specialist", ...unwrittenRow(r, c, why) });

/** The same row where our own key or credit was refused: not the
 * writer's doing. */
const keyRow = (r: AdsRun, key: string,
  c: AdsState["creatives"][string], why: string) =>
  fileMatter(r.e, key,
    { seat: "operations-manager", ...unwrittenRow(r, c, why) });

/** Words sent before the first change was written go with it, oldest
 * first. They are new words, so the writer has its tries again. */
async function added(r: AdsRun, id: string,
  c: AdsState["creatives"][string], note: string) {
  c.note = [c.note, note].filter(Boolean).join("\n");
  // the newest words asked for come after the client's own edit
  delete c.own;
  delete r.s.failures[`rewrite/${id}/${c.rounds}`];
  await clearMatter(r.e, `${matter(r, id, c)}/end`);
  if ((c.quiet?.tries ?? 0) >= SILENT_TOLD) {
    await silentRow(r, matter(r, id, c), c, "");
  }
}

/** Silences of one change after which the team and the client are told. */
const SILENT_TOLD = 3;

/** The writer gave no answer: no try is counted and the clock asks again.
 * After the third silence the team has one row, closed when the change is
 * written, and the client is told once. */
async function unwritten(r: AdsRun, id: string, key: string, e: unknown) {
  const c = r.s.creatives[id]!, why = (e as Error).message;
  c.quiet = quieted(c.quiet, `rewrite/${c.rounds}`, r.at);
  if (heldDraft(e)) c.quiet.held = true;
  // a refused key is the team's at once; the client hears of a delay only
  if (c.quiet.tries >= SILENT_TOLD) {
    await tell(r, `rewrite-held/${id}/${c.rounds}`, say.held());
  } else if (!keyRefused(e)) return;
  await (keyRefused(e) ? keyRow : silentRow)(r, key, c, why);
}

/** True where the clock of a silent writer has not come to its next
 * asking, nor has a person marked the row done. */
async function resting(r: AdsRun, id: string, key: string) {
  const c = r.s.creatives[id]!;
  if (c.quiet?.step !== `rewrite/${c.rounds}`) return false;
  const woken = c.quiet.tries >= SILENT_TOLD
    && await spendMark(r.e, key, r.at);
  return !quietDue(c.quiet, r.at, woken);
}

/** Each ad the client asked to have changed is written again; while it
 * cannot be, it is held and the team has it. */
export async function rewrite(r: AdsRun) {
  for (const [id, c] of Object.entries(r.s.creatives)) {
    if (c.status !== "rewriting") continue;
    // each try is a paid model call: after a few, the team writes it
    const n = `rewrite/${id}/${c.rounds}`;
    const key = matter(r, id, c);
    // after the last try, only the team's matter marked done buys one
    if ((r.s.failures[n] ?? 0) >= MAX_TRIES
      && !await spendMark(r.e, `${key}/end`, r.at)) continue;
    if (await resting(r, id, key)) continue;
    try {
      if (!r.p.preview.rewrite) throw new Error("no writer is joined");
      const made = await r.p.preview.rewrite(r.client, r.order, c.creative,
        [c.note ?? "", ...(c.own ? [OWN] : [])].join("\n").trim());
      c.creative = c.own ? { ...made, text: { en: c.own.en, ar: c.own.ar },
        ...(c.own.search ? { search: c.own.search } : {}) } : made;
      delete c.own;
      Object.assign(c, { status: "shown", shownAt: r.at });
      delete c.told; delete c.quiet;
      delete c.print;
      delete c.note; delete r.s.held[id];
      await clearMatter(r.e, key);
      await clearMatter(r.e, `${key}/end`);
    } catch (e) {
      r.s.held[id] ??= ["the change asked for is not made yet"];
      if (e instanceof AdsSilent || unanswered(e) || keyRefused(e)) {
        await unwritten(r, id, key, e);
        continue;
      }
      const tries = r.s.failures[n] = (r.s.failures[n] ?? 0) + 1;
      const end = tries >= MAX_TRIES ? " It is not tried again by itself: "
        + "mark this done for one more try." : "";
      if (end) await tell(r, `rewrite-held/${id}/${c.rounds}`, say.held());
      // a matter of its own: an open one keeps its first words
      // one row a stuck change: the last one takes the first's place
      if (end) await clearMatter(r.e, key);
      await fileMatter(r.e, end ? `${key}/end` : key, { seat: "ppc-specialist",
        client: r.client,
        order: r.order, kind: "ads-held", at: r.at,
        reasons: [`The client asked for a `
          + `change to an ad and it is not written: “${c.note}”. ${
            (e as Error).message}${end}`] });
    }
  }
}

const MADE = "the campaign is already made, so its words cannot change";

/** New words drop the approval of the old ones. Once a campaign is made
 * the words are at the platform and stay as they are. While a change
 * waits, the words stand and the change is still asked for. */
async function edit(r: AdsRun, id: string,
  c: AdsState["creatives"][string],
  a: Extract<AdsAct, { kind: "edit" }>) {
  const words = { en: a.en, ar: a.ar,
    ...(a.search ? { search: a.search } : {}) };
  const why = r.s.built[c.creative.platform] || r.s.money ? MADE
    : adWordsWhy(words, [], marketingAdLanguages(r.cfg.form.languages),
      r.s.claims);
  if (why) return refused(r, c, a.id, why);
  delete c.refused;
  c.creative = { ...c.creative, text: { en: a.en, ar: a.ar },
    ...(a.search ? { search: a.search } : {}) };
  if (c.status === "rewriting") {
    c.own = words;
    return;
  }
  Object.assign(c, { status: "shown", shownAt: a.at });
  delete c.how;
  delete c.told;
}

/** Words not taken are never dropped unsaid: the client's view carries
 * the reason, and the team has a row. */
async function refused(r: AdsRun, c: AdsState["creatives"][string],
  act: string, why: string) {
  c.refused = why;
  await tell(r, `edit-refused/${act}`, editNotUsed(why));
  await fileMatter(r.e, `${r.client}/${r.order}/edit-refused/${act}`, {
    seat: "ppc-specialist",
    client: r.client, order: r.order, kind: "ads-held", at: r.at,
    reasons: [`The client's own words for an ad were not taken: ${why}. `
      + "Their ads page says so."] });
}

/** The client's yes to the money was to ads that have since changed:
 * a person is told, and the money is asked once more, as the first time,
 * when the ads are approved again. */
export async function moneyAgain(r: AdsRun) {
  const n = r.s.moneyAgain = (r.s.moneyAgain ?? 0) + 1;
  delete r.s.money;
  delete r.s.moneyAsked;
  await fileMatter(r.e, `${r.client}/${r.order}/money-again/${n}`, {
    seat: "ppc-specialist",
      client: r.client, order: r.order, kind: "ads-held", at: r.at,
    reasons: ["The client's yes to the money was for the ads as they "
      + "stood before a file changed. It is not taken: they are asked "
      + "again once the ads are approved."] });
}

async function money(r: AdsRun, a: { by: string; at: string; plan: string;
  totalAed: number; shown?: string }) {
  const p = r.s.plan;
  if (!p || a.plan !== p.id || a.totalAed !== p.totalAed) {
    r.s.held.money = ["the approval does not match the plan"];
    return;
  }
  const saw = moneyShown(Object.values(r.s.creatives));
  if (saw !== undefined && a.shown !== saw) {
    return moneyAgain(r);
  }
  delete r.s.held.money;
  r.s.money = { plan: p.id, totalAed: p.totalAed, by: a.by.trim() || "client",
    at: a.at, how: "client-signed-in" };
}
