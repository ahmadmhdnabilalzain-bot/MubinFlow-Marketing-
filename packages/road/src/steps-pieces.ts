// Steps 8 to 12: the media is made, Meta is turned on, four pieces
// wait for the client, who answers, the worker publishes at the hours,
// and the piece nobody answered lapses.
import { TEAM_QUEUE } from "@payroll/contract";
import { expect } from "vitest";
import { profileCheck } from "@payroll/marketing-host-prod";
import { marketingSilenceSent } from "@payroll/marketing/marketing";
import { makeFilm, makePicture, toJpeg } from "./media";
import { operatorLimits } from "./open-client";
import { asAgent, drain, openService } from "./figures";
import { enterPiece, stateVerdict } from "./pieces";
import type { Road } from "./road";
import { pgRecords } from "../../host-prod/src/kv";

export async function makeMedia(r: Road) {
  const p: any = await makePicture(r.w, r.client, "piece-picture-1");
  expect(p.ok, JSON.stringify(p)).toBe(true);
  r.refs.picture = await toJpeg(r.w, r.client, p.frame);
  const f: any = await makeFilm(r.w, r.client, "piece-film-1");
  expect(f.ok, JSON.stringify(f)).toBe(true);
  r.refs.film = f.file;
  const a: any = await r.w.ports.media.analyse(r.client, r.refs.film);
  expect(a.ok).toBe(true);
  r.acct.add("Media", "A picture (a 4:5 still of a composition) and a "
    + "film (its final render) were made on the studio; nothing was "
    + "bought. The still came out a PNG and was written as the JPEG of "
    + "Instagram's feed profile by the finishing package's picture "
    + "export, and passed that profile's checker.",
  { picture: r.refs.picture, film: r.refs.film });
}

export async function turnMetaOn(r: Road) {
  await r.reopenWithMeta();
  expect(r.w.h.report().parts.find((p) => p.id === "connector:meta")
    ?.state).toBe("on");
  const l: any = await r.w.ports.connector.link(r.w.h.capabilities.link,
    r.client, { platform: "instagram", wayIn: "operator-app",
      credential: "USER-token-road-0001", accountLabelData: "rimalcafe",
      consents: [{ wording: "Allow posting and reading my figures.",
        givenAt: r.w.time.iso() }] } as never);
  expect(l.ok, JSON.stringify(l)).toBe(true);
  r.acct.add("Meta on", "The operator turned Meta on (a second host "
    + "over the same database); the client's Instagram was linked with "
    + "the operator's app, the way in that needs no return address.",
  { client: r.client });
}

/** Two due-action units put at once, as two workers would take them:
 * whatever they carry out, they carry out once. */
export async function twoWorkers(r: Road, key: string) {
  const { w, client } = r;
  const us = await Promise.all(["a", "b"].map((x) => w.h.queue.enqueue({
    client, kind: "due-action", key: `${key}${x}` })));
  for (const u of us) {
    const d: any = await w.waitUnit(u.unit.id, 120_000);
    expect(d.state).toBe("done");
  }
  await drain(w);
}

export async function piecesWait(r: Road) {
  const at = (h: number) => new Date(r.w.time.ms() + h * 3_600_000)
    .toISOString();
  const tiktok = { privacy: "public", other: { allowComment: true,
    allowDuet: false, allowStitch: false, musicUsageConfirmed: true,
    privacyLevel: "SELF_ONLY" } };
  const defs = [
    { n: 1, platform: "instagram", kind: "image", slot: "slot-1",
      media: [r.refs.picture], words: "Fresh loaves at seven.",
      dueAt: at(1) },
    { n: 2, platform: "tiktok", kind: "short-video", slot: "slot-2",
      media: [r.refs.film], words: "Made slowly.", dueAt: at(2),
      fields: tiktok, rateClass: "animation" },
    { n: 3, platform: "x", kind: "text", slot: "slot-3", media: [],
      words: "Our oat flat white is back.", dueAt: at(3) },
    { n: 4, platform: "x", kind: "text", slot: "slot-4", media: [],
      words: "Closing early on Friday.", dueAt: at(4) }];
  const limited = await operatorLimits(r.w, r.client);
  for (const d of defs) r.pieces.push(await enterPiece(r.w, r.client,
    d as never));
  const q: any = await r.w.services.queue.list({ session: r.session,
    client: r.client });
  expect(q.ok, JSON.stringify(q)).toBe(true);
  expect(q.entries.filter((e: any) => e.kind === "action" && e.canAct)
    .length).toBeGreaterThanOrEqual(4);
  r.acct.add("Pieces wait for the client", "Four pieces (an Instagram "
    + "picture, a TikTok film, two posts on X) wait in the client's "
    + "queue, each shown with the hash of its payload.",
  { pieces: defs.map((d) => `${d.platform} ${d.kind}`), limited },
  "the calendar and the rules (these four need a slot an hour away, "
    + "a picture and two X posts, and the client's TikTok choices, none "
    + "of which the agents' pieces give), so the road entered them");
}

export async function clientAnswers(r: Road) {
  const { w, client, session, pieces } = r;
  const q: any = await w.services.queue.list({ session, client });
  const hashOf = (n: number) => q.entries.find((e: any) => e.id
    === pieces[n]!.action.id).prepared.payload.hash;
  const shown = [0, 1].map((n) => ({ action: pieces[n]!.action.id,
    hash: hashOf(n) }));
  const rel: any = await w.services.queue.release({ session, client,
    shown });
  expect(rel.ok, JSON.stringify(rel)).toBe(true);
  // the release itself moved each action: allowed by that person
  const rels: any = await w.ports.store.list(client, "release");
  for (const n of [0, 1]) {
    const a: any = await w.ports.store.get(client, "action",
      pieces[n]!.action.id);
    const named = rels.records.find((x: any) => x.record.actions.some(
      (y: any) => y.action === a.record.id));
    expect(a.record.allowedBy).toEqual({ by: "person",
      release: named.record.id });
  }
  const back: any = await w.services.changes.ask({ session, client,
    id: "00000000-0000-4000-8000-0000000000f1", about: { type: "piece",
      action: pieces[2]!.action.id },
    wordsData: "Please say oat milk, not plant milk." });
  expect(back.ok, JSON.stringify(back)).toBe(true);
  await takeUp(r, "00000000-0000-4000-8000-0000000000f1");
  const post3: any = await w.ports.store.get(client, "post",
    pieces[2]!.post.id);
  expect(post3.record.state).toBe("changes-requested");
  const a3: any = await w.ports.store.get(client, "action",
    pieces[2]!.action.id);
  expect(a3.record).toMatchObject({ state: "cancelled", answerData: {
    outcome: "returned", reason: "Please say oat milk, not plant milk." } });
  const a4: any = await w.ports.store.get(client, "action",
    pieces[3]!.action.id);
  expect(a4.record.state).toBe("held");
  r.acct.add("The client answers", "The owner released two pieces (each "
    + "action is now allowed by that person, naming the release), sent "
    + "one back with a comment (its post is now changes-requested and "
    + "its action cancelled with the comment) and left one unanswered.",
  { released: 2, returned: post3.record.state, silent: a4.record.state });
}

/** The account manager takes up a change no maker takes by itself, the
 * day it arrives, and says so on its row; the row itself stays until a
 * new version of the post. */
export async function takeUp(r: Road, change: string) {
  const { w, client } = r;
  const am = await asAgent(w, client, "account-manager", "client-report",
    r.period);
  const a: any = await am.call("alarm_answer", { client, kind: "talk-held",
    subject: `sent back ${change}`, answer: { kind: "reason",
      words: "Taken up: a new version of the post is being arranged." } });
  expect(a.ok, JSON.stringify(a)).toBe(true);
}

export async function publishAtTheHours(r: Road) {
  const { w, client } = r;
  w.time.advanceHours(2.5);
  r.clock.metaMs = w.time.ms();
  await twoWorkers(r, "due-1");
  const posts: any = await w.ports.store.list(client, "post");
  const state = (n: number) => posts.records.find((p: any) =>
    p.record.id === r.pieces[n]!.post.id).record;
  expect(state(0)).toMatchObject({ state: "public", platformPostId:
    "18001" });
  const film: any = await w.ports.store.get(client, "action",
    r.pieces[1]!.action.id);
  // says why on a machine where the film is not published: the refusal
  // keeps only its code, so the film is checked again here
  if (state(1).state !== "public") {
    const ref: string = state(1).media[0];
    const got: any = await r.w.ports.files.read(client, ref);
    const today = () => new Date(r.w.time.ms() + 4 * 3_600_000)
      .toISOString().slice(0, 10);
    const checked = await profileCheck(today)({ client,
      platform: "tiktok", kind: "video", file: ref, bytes: got.bytes,
      rateClass: state(1).rateClass });
    expect(state(1).state, JSON.stringify({ checked,
      size: got.bytes?.length, action: film.record.answerData }))
      .toBe("public");
  }
  expect(state(2).state).toBe("changes-requested");
  expect(state(3).state).toBe("ready");
  expect(r.meta.posted).toHaveLength(1);
  expect(r.tiktok.seen.inits).toHaveLength(1);
  // asked again, nothing is sent twice
  await twoWorkers(r, "due-2");
  expect(r.meta.posted).toHaveLength(1);
  expect(r.tiktok.seen.inits).toHaveLength(1);
  r.acct.add("Published at the hours", "The due-action unit published "
    + "the Instagram picture and the TikTok film once each, through the "
    + "connectors' own ledgers; asked again, it sent nothing more.",
  { instagram: state(0).platformPostId, tiktok: state(1).platformPostId });
}

/** The piece nobody answered is released by the client's own rule
 * once its hours have passed, and the worker sends it once. */
export async function silenceReleases(r: Road) {
  const { w, client } = r;
  await stateVerdict(w, client, "not-regulated");
  const svc = openService(w);
  w.time.advanceHours(46);
  r.clock.metaMs = w.time.ms();
  const rep = await svc.tick();
  await twoWorkers(r, "due-3");
  const a: any = await w.ports.store.get(client, "action",
    r.pieces[3]!.action.id);
  // the three films' own actions were left unanswered too: watched, they
  // are released by the same rule and not sent before their slots; watched
  // by nobody, each waits with an open row on our team's page
  expect(rep.pieces).toHaveLength(r.watched ? 4 : 1);
  const rows = (await pgRecords(w.h.db, w.h.time.iso).list<{ kind: string;
    status: string }>(TEAM_QUEUE, client))
    .map((x) => x.value).filter((x) =>
      x.kind === "film-unwatched" && x.status === "open");
  expect(rows).toHaveLength(r.watched ? 0 : 3);
  expect(rep.pieces).toContainEqual(expect.objectContaining({ client,
    action: r.pieces[3]!.action.id, window: 48 }));
  expect(a.record.allowedBy).toEqual({ by: "silence-rule", setting:
    "silenceApprovesAfterHours", hours: 48 });
  expect(a.record.state).toBe("done");
  const post: any = await w.ports.store.get(client, "post",
    r.pieces[3]!.post.id);
  expect(post.record.state).toBe("public");
  expect(r.x.log.xPosts).toEqual(["Closing early on Friday."]);
  expect(await marketingSilenceSent(w.ports.store, client)).toContainEqual({
    action: r.pieces[3]!.action.id, platform: "x", says: "It went out "
      + "because no answer came within 48 hours (your silence setting)." });
  r.acct.add("Silence", "The piece nobody answered was released by the "
    + "client's own rule (48 hours, in the setting) and published once; "
    + "the client's screen says it went out because no answer came.",
  { action: a.record.state, post: post.record.state,
    allowedBy: a.record.allowedBy },
  "the licence read (a client who has sent none is \"unsure\", which a "
    + "person must release): the road states the operator's verdict "
    + "\"not-regulated\" on the profile");
}
