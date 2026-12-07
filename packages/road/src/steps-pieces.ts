// Steps 8 to 12: the media is made, Meta is turned on, four pieces
// wait for the client, who answers, the worker publishes at the hours,
// and the piece nobody answered lapses.
import { expect } from "vitest";
import { makeFilm, makePicture, toJpeg } from "./media";
import { statedLimits } from "./open-client";
import { bindRelease, enterPiece } from "./pieces";
import type { Road } from "./road";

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
  { picture: r.refs.picture, film: r.refs.film },
  "host-prod (it builds the finishing runners and drops them, so the "
    + "act export-picture of film_finish is not reachable on the host): "
    + "the road calls the export function itself; and the host has no "
    + "studio layout renderer for a ratio the master is not");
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
      fields: tiktok },
    { n: 3, platform: "x", kind: "text", slot: "slot-3", media: [],
      words: "Our oat flat white is back.", dueAt: at(3) },
    { n: 4, platform: "x", kind: "text", slot: "slot-4", media: [],
      words: "Closing early on Friday.", dueAt: at(4) }];
  const limited = await statedLimits(r.w, r.client);
  expect(limited).toBeGreaterThan(0);
  for (const d of defs) r.pieces.push(await enterPiece(r.w, r.client,
    d as never));
  const q: any = await r.w.services.queue.list({ session: r.session,
    client: r.client });
  expect(q.ok, JSON.stringify(q)).toBe(true);
  expect(q.entries.filter((e: any) => e.kind === "action" && e.canAct))
    .toHaveLength(4);
  r.acct.add("Pieces wait for the client", "Four pieces (an Instagram "
    + "picture, a TikTok film, two posts on X) wait in the client's "
    + "queue, each shown with the hash of its payload.",
  { pieces: defs.map((d) => `${d.platform} ${d.kind}`), limited },
  "the piece chain (gap: nothing starts creative-direction), so no "
    + "agent's release_request stored these posts; the road entered the "
    + "post and the held action the call would have stored");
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
  for (const n of [0, 1]) await bindRelease(w, client,
    pieces[n]!.action.id);
  const back: any = await w.services.changes.ask({ session, client,
    id: "00000000-0000-4000-8000-0000000000f1", about: { type: "piece",
      action: pieces[2]!.action.id },
    wordsData: "Please say oat milk, not plant milk." });
  expect(back.ok, JSON.stringify(back)).toBe(true);
  const post3: any = await w.ports.store.get(client, "post",
    pieces[2]!.post.id);
  expect(post3.record.state).toBe("changes-requested");
  const a4: any = await w.ports.store.get(client, "action",
    pieces[3]!.action.id);
  expect(a4.record.state).toBe("held");
  r.acct.add("The client answers", "The owner released two pieces, sent "
    + "one back with a comment (its post is now changes-requested) and "
    + "left one unanswered.", { released: 2, returned: post3.record.state,
    silent: a4.record.state },
  "queue.release (stores a release record, leaves the action "
    + "`awaiting`) and the worker (the batch door refuses a leased "
    + "action that is still `awaiting`): nothing turns `awaiting` into "
    + "`person`; the road did");
}

export async function publishAtTheHours(r: Road) {
  const { w, client } = r;
  w.time.advanceHours(2.5);
  r.clock.metaMs = w.time.ms();
  const u = await w.h.queue.enqueue({ client, kind: "due-action",
    key: "due-1" });
  const done: any = await w.waitUnit(u.unit.id, 120_000);
  expect(done.state).toBe("done");
  const posts: any = await w.ports.store.list(client, "post");
  const state = (n: number) => posts.records.find((p: any) =>
    p.record.id === r.pieces[n]!.post.id).record;
  expect(state(0)).toMatchObject({ state: "public", platformPostId:
    "18001" });
  expect(state(1).state).toBe("public");
  expect(state(2).state).toBe("changes-requested");
  expect(state(3).state).toBe("ready");
  expect(r.meta.posted).toHaveLength(1);
  expect(r.tiktok.seen.inits).toHaveLength(1);
  // asked again, nothing is sent twice
  const again = await w.h.queue.enqueue({ client, kind: "due-action",
    key: "due-2" });
  await w.waitUnit(again.unit.id, 60_000);
  expect(r.meta.posted).toHaveLength(1);
  expect(r.tiktok.seen.inits).toHaveLength(1);
  r.acct.add("Published at the hours", "The due-action unit published "
    + "the Instagram picture and the TikTok film once each, through the "
    + "connectors' own ledgers; asked again, it sent nothing more.",
  { instagram: state(0).platformPostId, tiktok: state(1).platformPostId });
}

export async function silenceLapses(r: Road) {
  const { w, client } = r;
  w.time.advanceHours(96);
  const u = await w.h.queue.enqueue({ client, kind: "due-action",
    key: "due-3" });
  await w.waitUnit(u.unit.id, 60_000);
  const a: any = await w.ports.store.get(client, "action",
    r.pieces[3]!.action.id);
  expect(a.record.state).toBe("cancelled");
  expect(a.record.answerData).toMatchObject({ outcome: "expired" });
  const post: any = await w.ports.store.get(client, "post",
    r.pieces[3]!.post.id);
  r.acct.add("Silence", "The piece nobody answered was never published: "
    + "its action expired after its latest time.", { action:
    a.record.state, post: post.record.state },
  "the silence rule (acts on the documents of a step, not on a held "
    + "action) and the pieces (their documents cannot be made): "
    + "silence approves nothing here, the piece only lapses");
}
