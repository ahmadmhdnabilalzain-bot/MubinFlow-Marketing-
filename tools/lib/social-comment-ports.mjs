// The doors of comments, standing wishes and the campaign's direction
// for the social order on a host (LEDGER 4zh). Each model call is made
// under the order's job, so it is metered like every other.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { heldRecord } from './paid-record.mjs';
import { judgeNotes } from './app-lessons.mjs';
import { briefWith, liveWishes, readBook } from './client-wishes.mjs';
import { COMMENTS, fileComment, repliesOf, takeComment, unreadComments, waits }
  from './comment-take.mjs';
import { readComment } from './comment-reading.mjs';
import { loopConfig, loopModels } from './gen-loop-config.mjs';
import { jobDir } from './social-pictures.mjs';
import { askHeld } from './wish-ask.mjs';
import { makeDirections } from './social-directions.mjs';
import { orderTalks } from './talk-seat.mjs';
import { writeBrief } from './social-order-text.mjs';
import { withUsage } from './usage.mjs';
import { refuseByWishes } from './wish-checks.mjs';
import { seatSay } from './talk-say.mjs';
import { claimFolders } from './social-folder-owner.mjs';

/** The brief every writer, designer and judge reads: the client's
 * standing wishes and confirmed facts, and the direction they chose. */
export const briefForAll = (records, briefOf, profile = records) =>
  async (c, o) => {
  const brief = briefWith(await briefOf(c, o), await readBook(profile, c));
  const chosen = (await records.get('social-order', `${c}/${o}`))
    ?.direction?.chosen;
  return chosen ? { ...brief, campaignDirection: chosen } : brief;
};

/** The names that may never reach a lesson of another client. */
const termsOf = (b) => [b.business, ...(b.productNames ?? [])];

/** The piece a comment is on; undefined where none is filed. One that
 * cannot be read holds that comment, with its row. */
const pieceFile = (base, c, o, id) => (o && id ? heldRecord(path.join(base,
  'pieces', c, o, `${id}.json`)) : undefined);

export function commentPorts({ records, profile = records, ask, briefOf,
  base, jobsRoot, jobOf, now,
  model = loopModels(loopConfig()).draft }) {
  const metered = async (client, role, step, o, fn) => {
    const job = jobOf(o ?? 'comments');
    if (o) claimFolders(jobsRoot, job, client, o);
    fs.mkdirSync(jobDir(jobsRoot, job), { recursive: true });
    // the usage door reads the order's signed brief, as for every seat
    if (o) writeBrief(jobsRoot, o, await briefOf(client, o),
      new Date().toISOString().slice(0, 10));
    return withUsage({ job, step, role, order: o,
      service: 'social-content', root: jobsRoot }, fn);
  };
  // the reader and the maker of a talk are each metered as themselves
  const seat = (client, role, step, o) => (r) => metered(client,
    r.role ?? role, step, o, () => ask(r));
  const talkSay = (c, o) => async (role, step, task, channel) => (await seat(
    c, role, `social-talk-${step}`, o)({ channel, model, system: '', task,
    step: 'make' })).text;
  const readOne = async (row) => {
    const told = row.order
      ? await briefOf(row.client, row.order).catch(() => ({})) : {};
    const piece = pieceFile(base, row.client, row.order, row.piece);
    const out = await takeComment({ records, profile, model, row, told,
      ask: seat(row.client, 'account-manager', 'comment-read', row.order),
      piece: piece && { picture: piece.picture, caption: piece.caption,
        design: piece.design?.copy }, terms: termsOf(told) });
    return out && { row, answers: repliesOf(out),
      changesPiece: out.reading.changesPiece };
  };
  // the one reading of a comment, for the maker: the one already filed,
  // else read now by the same reader
  const sort = async (client, order, words, piece) => {
    const held = (await records.list(COMMENTS, `${client}/`))
      .map((x) => x.value).find((x) => x.order === order
        && x.words === words && x.reading?.ideaRefused !== undefined);
    if (held) return held.reading;
    const key = `${client}/${order}/${createHash('sha256').update(words)
      .digest('hex').slice(0, 16)}`;
    const talks = await records.get('comment-talks', key) ?? {};
    talks.talks ??= [];
    const save = () => records.put('comment-talks', key, talks);
    const told = await briefOf(client, order);
    const mark = key.split('/').at(-1);
    // asked and counted on the clock: never again on every run
    return askHeld('comment-sort', { job: jobOf(order),
      matter: `comment-sort/${mark}`, seat: 'account-manager', now,
      file: path.join(base, 'pieces', client, order, 'talks',
        'comment-sort.json'),
      ask: () => readComment({ model, comment: words, piece,
        service: 'social', told,
        ask: seat(client, 'account-manager', 'comment-read', order),
        keep: { talks: talks.talks, save, id: `${key}/reading`,
          reading: talks.reading,
          hold: (r) => { talks.reading = r; return save(); } } }) });
  };
  return {
    sort,
    comments: {
      file: (row) => fileComment(records, row),
      /** Every unread comment of the client, in every service. */
      async readAll(client) {
        const out = [];
        for (const row of await unreadComments(records, client)) {
          // one comment held on its piece keeps no other waiting
          let read;
          try {
            read = await readOne(row);
          } catch (e) {
            if (!e.unprepared) throw e;
            console.log(`HELD ${e.message}`);
          }
          if (read) out.push(read);
          // one not yet read keeps the newer ones behind it
          else if (waits(await records.get(COMMENTS,
            `${client}/${row.id}`))) break;
        }
        return out;
      },
    },
    directions: async (c, o) => makeDirections({ model,
      brief: await briefOf(c, o),
      ask: seat(c, 'marketing-strategist', 'social-direction', o),
      say: talkSay(c, o), ...orderTalks(base, c, o, jobOf(o)),
      order: jobOf(o),
      dir: jobDir(jobsRoot, jobOf(o)) }),
    /** What makes the piece be refused before the client sees it. */
    wishFaults: async (c, o, piece, of) => refuseByWishes({ model, piece,
      of, now,
      job: jobOf(o ?? 'comments'),
      wishes: liveWishes(await readBook(profile, c)),
      ask: seat(c, 'creative-director', 'wish-check', o),
      // beside the order's other talks, where its sweep and clock look
      file: path.join(base, 'pieces', c, o, 'talks', 'wish-passed.json') }),
    // the seats of the talk about a refused piece
    wishSay: (c, o) => seatSay((r) => metered(c, r.role, 'wish-check', o,
      () => ask(r)), 'wish-check'),
    watchFor: () => judgeNotes(records, 'social'),
  };
}
