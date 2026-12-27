// The rehearsal of our own social order (see social-order-rehearsal.mjs):
// the clock is turned by hand and the owner answers what is in front of
// them: one comment, one changed script, every piece approved.
import './ts-load.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { OWN, openOwnOrder, ownProfile } from './social-own-order.mjs';
import { openRun, shape } from './zz-run-social.mjs';
import { standIns } from './social-rehearsal-standins.mjs';
import { standInArabic } from './social-arabic.mjs';
import { execFileSync } from 'node:child_process';
import { loopWriter, ReviewHeld } from './social-loop.mjs';
import { ownSite } from './own-site.mjs';

const SERVICES = '../../packages/marketing/src/marketing/services/';
const { client: C, order: O } = OWN;
const MINUTE = 60_000,
  START = Date.parse('2026-12-23T06:00:00Z');
const profileOfSite = () =>
  new URL(`../../${ownSite()}/client-profile.json`, import.meta.url);

/** A fresh order in `folder` on the stand-ins, the clock turned by hand:
 * each tick is a minute later. */
async function setup(folder, fakes, say) {
  const { fileRecords } =
    await import('../../packages/worker-service/src/records.ts');
  const { sending } =
    await import('../../packages/worker-service/tests/sender-kit.ts');
  const records = sending(fileRecords(path.join(folder, 'records')));
  await openOwnOrder(records, ['en']);
  // stand-ins teach a copy of our profile, never the filed one
  const profile = path.join(folder, 'profile.json');
  fs.copyFileSync(profileOfSite(), profile);
  let now = START;
  const run = await openRun({
    records,
    folder,
    say,
    clock: (globalThis.zzClock = () => now + (globalThis.zzJump ?? 0)),
    wiring: {
      model: 'stand-in',
      agents:
        process.env.SILENT === 'writer'
          ? {
              ...fakes.agents,
              write: async (...w) => {
                if (globalThis.zzBack) return fakes.agents.write(...w);
                fs.appendFileSync(
                  path.join(process.env.ORDER_DIR, 'asks.log'),
                  'writer\n',
                );
                throw new Error('the writer did not answer');
              },
            }
          : process.env.SILENT === 'judge'
            ? {
                ...fakes.agents,
                seat: async (...w) => {
                  if (globalThis.zzBack) return fakes.agents.seat(...w);
                  fs.appendFileSync(
                    path.join(process.env.ORDER_DIR, 'asks.log'),
                    'judge\n',
                  );
                  throw new Error('the seat did not answer');
                },
              }
            : fakes.agents,
      profile: ownProfile(records, profile),
      motion: process.env.HOLDMOTION
        ? {
            ...fakes.motion,
            render: async (...m) => {
              if (globalThis.zzBack) return fakes.motion.render(...m);
              fs.appendFileSync(
                path.join(process.env.ORDER_DIR, 'held.log'),
                'motion\n',
              );
              throw new Error('the motion renderer did not answer');
            },
          }
        : fakes.motion,
      genPorts: async (c, o, d) => {
        const { genFilmPorts } = await import('./social-genfilm-ports.mjs');
        const { config } = await import('./gen-loop-testkit.mjs');
        const real = await genFilmPorts({
          job: `INT-social-${String(o)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')}`,
          jobsRoot: path.join(folder, 'jobs'),
          dir: d,
          via: 'loop',
          brief: { order: o },
          config: config(false),
          account: async () => ({ tier: 'creator' }),
          musicPlanInPlace: true,
        });
        const jd = path.join(
          folder,
          'jobs',
          'internal',
          `INT-social-${String(o)
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')}`,
        );
        fs.mkdirSync(jd, { recursive: true });
        const u = path.join(jd, 'usage.jsonl');
        if (!(
          fs.existsSync(u) && fs.readFileSync(u, 'utf8').includes('call-seed')
        ))
          fs.appendFileSync(
            u,
            `${JSON.stringify({
              outcome: 'ok',
              delivered: true,
              step: 'social-film-draft',
              pool: {
                segments: [{ id: 'x' }],
                guides: { opened: [{ file: 'stand-in' }] },
              },
              callId: 'call-seed',
            })}\n`,
          );
        const out = { ...fakes.film, mix: async () => {}, counted: true };
        for (const n of ['shot', 'speech', 'music'])
          out[n] = async (a) => {
            fs.appendFileSync(
              path.join(process.env.ORDER_DIR, 'doors.log'),
              `${n}\n`,
            );
            fs.appendFileSync(
              path.join(process.env.ORDER_DIR, 'args.log'),
              `${n} ${String(d)} ${JSON.stringify(a).slice(0, 700)}\n`,
            );
            if (
              process.env.HOLDVID &&
              new RegExp(process.env.HOLDVID).test(`${d} ${JSON.stringify(a)}`)
            ) {
              fs.appendFileSync(
                path.join(process.env.ORDER_DIR, 'held.log'),
                `${n}\n`,
              );
              throw new Error('the video maker did not answer');
            }
            try {
              return await real[n](
                n === 'music' && process.env.NEWWORDS && globalThis.zzLost
                  ? { ...a, prompt: `${a.prompt} softer` }
                  : a,
              );
            } catch (e) {
              fs.appendFileSync(
                path.join(process.env.ORDER_DIR, 'doors.log'),
                `  ${n} failed: ${e.message.slice(0, 160)}\n`,
              );
              throw e;
            }
          };
        return out;
      },
      describe: fakes.describe,
      arabicGate: standInArabic,
      catalogue: 'CATALOGUE',
      designer: process.env.DESIGNFAIL
        ? async (a) => {
            const t = String(a.task);
            fs.appendFileSync(
              path.join(process.env.ORDER_DIR, 'tasks.log'),
              JSON.stringify(t) + '\n',
            );
            globalThis.zzBad ??= t;
            if (!globalThis.zzBack) {
              fs.appendFileSync(
                path.join(process.env.ORDER_DIR, 'asks.log'),
                'design\n',
              );
              throw new Error('the design seat did not answer');
            }
            return fakes.designer(a);
          }
        : fakes.designer,
      talkAsk: fakes.talkAsk,
    },
  });
  return {
    ...run,
    tick: () => {
      now += MINUTE;
      return run.tick();
    },
  };
}

const newVoice = (text) =>
  text.replace(/^Voice: .*$/m, 'Voice: One team, and you approve it.');

/** What the owner says to the first thing in front of them. */
function answer(pieces, said) {
  for (const p of pieces) {
    if (p.scripting?.status === 'open') {
      return p.form === 'cinematic'
        ? {
            piece: p.id,
            kind: 'script-edit',
            text: newVoice(p.scripting.text.en),
          }
        : { piece: p.id, kind: 'script-approve' };
    }
    if (p.status !== 'waiting') continue;
    if (p.id === 'p1' && !said.comment) {
      said.comment = true;
      return { piece: p.id, kind: 'comment', text: 'warmer light' };
    }
    return { piece: p.id, kind: 'approve' };
  }
  return null;
}

/** Ticks and answers until delivery, or until nothing moves. */
async function appSide(run, say) {
  const { jobRowsStep } =
    await import('../../packages/host-prod/src/job-rows-step.ts');
  const { marketingAnswerAlarm } = await import(
    `${SERVICES}figures-learning.ts`
  );
  const root = path.join(process.env.ORDER_DIR, 'order', 'jobs');
  fs.mkdirSync(root, { recursive: true });
  const store = Object.assign(Object.create(run.talks), {
    ...(process.env.SIGNUP
      ? {
          list: async (c, kind, f) =>
            kind === 'signup-order'
              ? {
                  ok: true,
                  records: c === C ? [{ record: { id: C }, version: 1 }] : [],
                }
              : run.talks.list(c, kind, f),
        }
      : {}),
    operatorViewClientIds: async () => ({ ok: true, clients: ['us', C] }),
  });
  const step = jobRowsStep(
    {
      ports: { store },
      time: { iso: () => new Date(globalThis.zzClock()).toISOString() },
    },
    { MF_JOBS_ROOT: root },
  );
  const rows = () =>
    fs
      .readdirSync(root, { recursive: true })
      .map(String)
      .filter((f) => f.endsWith('held.json'))
      .flatMap((f) =>
        JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')).map((r) => ({
          f,
          ...r,
        })),
      );
  const posts = () =>
    (fs.existsSync(path.join(process.env.ORDER_DIR, 'places.log'))
      ? fs.readFileSync(path.join(process.env.ORDER_DIR, 'places.log'), 'utf8')
      : ''
    )
      .split('\n')
      .filter((l) => l.includes(' /')).length;
  const alarms = async () =>
    (
      await Promise.all(
        ['us', C].map(async (c) =>
          (await run.talks.list(c, 'alarm', () => true)).records.map((x) => ({
            c,
            ...x.record,
          })),
        ),
      )
    ).flat();
  const hours = async (n, tag) => {
    let last = '';
    for (let k = 0; k < n; k++) {
      globalThis.zzJump = (globalThis.zzJump ?? 0) + 3600e3;
      for (const x of await run.tick())
        last = `${x.slot.split(':').slice(-2).join(':')} ${x.state}`;
      await step.run();
    }
    say(`  ${tag}: sends=${posts()} rows=${rows().length} lastStep=${last}`);
  };
  await step.run();
  for (const a of (await alarms()).filter((x) => !x.closedAt))
    say(`  APP ALARM client=${a.c} ${a.subject.slice(0, 44)}`);
  globalThis.zzJump = Number(process.env.SKIP_H ?? 0) * 3600e3;
  await hours(Number(process.env.WAIT ?? 12), 'UNANSWERED hours');
  if (process.env.EXIT_HELD) {
    say('  PROCESS ENDS held');
    process.exit(0);
  }
  for (let round = 1; round <= 3; round++) {
    for (const a of (await alarms()).filter((x) => !x.closedAt))
      say(`  OPEN ${a.c} ${a.subject.slice(0, 90)}`);
    for (const a of (await alarms()).filter(
      (x) =>
        !x.closedAt &&
        (process.env.ROW === 'piece'
          ? !x.subject.startsWith('list ')
          : process.env.ROW === 'door'
            ? x.subject.startsWith('list ')
            : true),
    )) {
      const got = await marketingAnswerAlarm(
        run.talks,
        a.c,
        a.kind,
        a.subject,
        new Date(globalThis.zzClock() + round * 1000).toISOString(),
        'account-manager',
        process.env.STOPWORD
          ? { kind: 'reason', words: 'Do not send it.', reply: { do: 'stop' } }
          : {
              kind: 'action',
              words: 'Send it again.',
              ...(a.subject.startsWith('list ') ||
              a.subject.includes('part-missing')
                ? { goOn: true }
                : {}),
            },
      );
      say(`  APP ANSWER ${round}: ${JSON.stringify(got)}`);
    }
    await step.run();
    say(`  after answer ${round}: rows=${rows().length} sends=${posts()}`);
    let quiet = 0;
    for (let d = 0; d < 30; d++) {
      globalThis.zzJump += 86400e3;
      const ran = await run.tick();
      for (const x of ran)
        say(
          `  day ${d + 1}: ${x.slot.split(':').slice(-2).join(':')} ${x.state}`,
        );
      await step.run();
      if (!ran.length && (await silent(run))) quiet += 1;
    }
    say(`  SILENT DAYS (undelivered, 0 open rows, nothing ran): ${quiet}`);
    say(`  30 days later: sends=${posts()} rows=${rows().length}`);
    if (!rows().length) break;
  }
  globalThis.zzHandled = 9;
  return;
  const held = rows();
  const { releasePiece } = await import('./social-held.mjs');
  for (const r of held) {
    await releasePiece(path.dirname(path.join(root, r.f)), r.order, {
      matter: r.matter,
      words: 'Checked at the provider: not there. Send again.',
      by: 'account-manager',
    });
    say(`  TOOL RELEASE of ${r.matter.slice(0, 20)}: rows=${rows().length}`);
  }
  for (let n = 0; n < 4; n++) {
    globalThis.zzJump += 3600e3;
    for (const x of await run.tick())
      say(
        `  job: ${x.slot.split(':').slice(-2).join(':')} ${x.state} ${String(
          x.why ?? '',
        ).slice(0, 90)}`,
      );
  }
  await step.run();
  say(
    `  AFTER RELEASE: rows=${rows().length} sends=${posts()} open alarms=` +
      `${(await alarms()).filter((x) => !x.closedAt).length}`,
  );
}

const openRows = async (run) =>
  (
    await Promise.all(
      ['us', C].map(async (c) =>
        (await run.talks.list(c, 'alarm', (a) => !a.closedAt)).records.map(
          (x) => x.record,
        ),
      ),
    )
  ).flat();
/** An undelivered order with no open row and nothing for the owner to do. */
async function silent(run) {
  const rec = await run.state();
  return (
    !rec?.delivered &&
    !(await openRows(run)).length &&
    !answer(rec?.pieces ?? [], {})
  );
}

async function drive(run, say) {
  const said = {};
  let last = '',
    idle = 0;
  for (
    let i = 0;
    i < 60 && idle < (process.env.LOSE && !globalThis.zzHandled ? 30 : 6);
    i++
  ) {
    for (const x of await run.tick()) {
      if (x.status !== 'done') say(`  job: ${JSON.stringify(x)}`);
    }
    if (
      (fs.existsSync(path.join(process.env.ORDER_DIR, 'places.log'))
        ? fs.readFileSync(
            path.join(process.env.ORDER_DIR, 'places.log'),
            'utf8',
          )
        : ''
      ).split('LOST').length -
        1 >
      (globalThis.zzHandled ?? 0)
    ) {
      globalThis.zzHandled =
        (fs.existsSync(path.join(process.env.ORDER_DIR, 'places.log'))
          ? fs.readFileSync(
              path.join(process.env.ORDER_DIR, 'places.log'),
              'utf8',
            )
          : ''
        ).split('LOST').length - 1;
      await appSide(run, say);
    }
    const rec = await run.state();
    const seen = (rec?.pieces ?? []).map(shape).join(' | ');
    if (seen !== last) say(`  tick ${i + 1}: ${seen || rec?.step}`);
    idle = seen === last ? idle + 1 : 0;
    last = seen;
    if (process.env.SLIDE && !globalThis.zzSlid) {
      const f = path.join(
        process.env.ORDER_DIR,
        'order',
        'pieces',
        C,
        O,
        'p1-3.png',
      );
      if (rec?.pieces?.[0]?.status === 'approved' && fs.existsSync(f)) {
        fs.rmSync(f);
        globalThis.zzSlid = 1;
        say('  SLIDE p1-3.png removed');
      }
    }
    if (
      process.env.RUNROW &&
      !globalThis.zzRowed &&
      (await openRows(run)).length
    ) {
      globalThis.zzRowed = 1;
      await appSide(run, say);
    }
    if (rec?.delivered) {
      const open = await openRows(run);
      say(
        `  END delivered=true openRows=${open.length} ${open
          .map((a) => a.subject.slice(0, 80))
          .join(' ; ')}`,
      );
      return rec;
    }
    const a = answer(rec?.pieces ?? [], said);
    if (a) {
      say(`  owner: ${a.kind} on ${a.piece}`);
      await run.act(a);
      idle = 0;
    }
  }
  fs.mkdirSync(path.join(process.env.ORDER_DIR, 'order', 'jobs'), {
    recursive: true,
  });
  // thirty more days: the app's runner keeps ticking
  if (!(await run.state())?.delivered) {
    const { jobRowsStep: jr } =
      await import('../../packages/host-prod/src/job-rows-step.ts');
    const st = jr(
      {
        ports: {
          store: Object.assign(Object.create(run.talks), {
            operatorViewClientIds: async () => ({
              ok: true,
              clients: ['us', C],
            }),
          }),
        },
        time: { iso: () => new Date(globalThis.zzClock()).toISOString() },
      },
      { MF_JOBS_ROOT: path.join(process.env.ORDER_DIR, 'order', 'jobs') },
    );
    let silentDays = 0,
      noRowDays = 0;
    for (let d = 0; d < 30; d++) {
      globalThis.zzJump = (globalThis.zzJump ?? 0) + 86400e3;
      const ran = await run.tick();
      await st.run().catch(() => {});
      if (await silent(run)) {
        noRowDays += 1;
        if (!ran.length) silentDays += 1;
      }
    }
    say(
      `  30 MORE DAYS: undelivered with 0 open rows on ${noRowDays} days (` +
        `${silentDays} with nothing running)`,
    );
  }
  const end = await run.state();
  const { jobRowsStep } =
    await import('../../packages/host-prod/src/job-rows-step.ts');
  const stillOpenRows = await openRows(run);
  say(
    `  END delivered=${Boolean(end?.delivered)} openRows=${
      stillOpenRows.length
    } ${stillOpenRows
      .map((a) => a.subject.slice(0, 80))
      .join(' ; ')} silent=${await silent(run)}`,
  );
  return end;
}

async function report(run, rec, fakes, say) {
  const count = (k) => fakes.log.filter((l) => l.call === k).length;
  const writes = fakes.log.filter((l) => l.call === 'write');
  say('the brief names no language: English only, no Arabic made');
  say(
    `writer was told: goal "${writes[0]?.goals}", ` +
      `${writes[0]?.forbidden} forbidden things, ` +
      `${writes.at(-1)?.notes} notes on the last piece`,
  );
  say(
    `stand-in calls: ${[
      'write',
      'repair',
      'revise',
      'seat',
      'picture',
      'design',
      'motion-render',
    ]
      .map((k) => `${k} ${count(k)}`)
      .join(', ')}`,
  );
  const messages = (await run.ws.queuedMessages?.(run.records, C)) ?? [];
  if (messages.length)
    say(
      `messages to the owner: ${messages
        .map((m) => m.key.replace(`social/${O}/`, ''))
        .join(', ')}`,
    );
  for (const p of rec.pieces) {
    say(`delivered piece ${shape(p)}: ${p.files.join(' ')}`);
  }
}

/** What was handed over, and what the changed script became. */
function handedOver(folder, rec, say) {
  const film = rec.pieces.find((p) => p.form === 'cinematic');
  const voice = /^Voice: (.*)$/m.exec(film?.scripting?.text.en)?.[1];
  say(`changed script of ${film?.id}, voice line now: ${voice}`);
  const dir = path.join(folder, 'zips');
  const zips = fs.existsSync(dir)
    ? fs
        .readdirSync(dir, { recursive: true })
        .filter((f) => String(f).endsWith('.zip'))
    : [];
  for (const z of zips) {
    const names = execFileSync('unzip', ['-Z1', path.join(dir, z)], {
      encoding: 'utf8',
    })
      .trim()
      .split('\n');
    say(
      `delivery zip, ${names.length} files (folders -02 are the story ` +
        'copies, 4ul):',
    );
    for (const n of names) say(`  ${n}`);
  }
}

/** The stop the real run meets today: the writer's own loop, on the
 * committed config, with a fake seat (no model call). */
async function realWriter(records, say, dir) {
  const facts = await records.get('social-facts', `${C}/${O}`);
  const ask = async (c) => ({ text: '[]', model: c.model });
  try {
    const write = loopWriter(ask, { folder: { dir } });
    await write(
      facts.brief,
      ['2026-12-28'],
      'instagram',
      '',
      [],
      ['a post (kind post)'],
    );
    say('real writer: the review is not held');
  } catch (e) {
    if (!(e instanceof ReviewHeld)) throw e;
    say(`real writer, committed config: stops with "${e.message}"`);
  }
}

/** Whether the whole order was delivered; `say` takes each line. */
async function long() {
  const say = (x) => console.log(x.slice(0, 260));
  const folder = path.join(process.env.ORDER_DIR, 'order');
  fs.mkdirSync(path.join(folder, 'jobs'), { recursive: true });
  const fakes = standIns();
  const run = await setup(folder, fakes, () => {});
  if (process.env.REG) {
    const k = `${C}/mubinflow-social-1`;
    const f = await run.records.get('social-facts', k);
    f.regulated = true;
    await run.records.put('social-facts', k, f);
  }
  if (process.env.NOFILM) {
    const k = `${C}/mubinflow-social-1`;
    const f = await run.records.get('social-facts', k);
    f.perPeriod = { static: 3 };
    await run.records.put('social-facts', k, f);
  }
  if (process.env.MONTH) {
    const k = `${C}/mubinflow-social-1`;
    const f = await run.records.get('social-facts', k);
    delete f.oneByOne;
    await run.records.put('social-facts', k, f);
  }
  const { jobRowsStep } =
    await import('../../packages/host-prod/src/job-rows-step.ts');
  const { marketingAnswerAlarm } = await import(
    `${SERVICES}figures-learning.ts`
  );
  const store = Object.assign(Object.create(run.talks), {
    operatorViewClientIds: async () => ({ ok: true, clients: ['us', C] }),
    list: async (c, k, f) =>
      k === 'signup-order'
        ? {
            ok: true,
            records: c === C ? [{ record: { id: C }, version: 1 }] : [],
          }
        : run.talks.list(c, k, f),
  });
  const step = jobRowsStep(
    {
      ports: { store },
      time: { iso: () => new Date(globalThis.zzClock()).toISOString() },
    },
    { MF_JOBS_ROOT: path.join(folder, 'jobs') },
  );
  const said = {};
  let silentDays = 0,
    maxOpen = 0,
    answers = 0,
    delivered = 0;
  const subjects = new Set();
  const Q = await import('../../packages/host-prod/src/team-queue.ts');
  const shownOn = [],
    notShown = [],
    notices = new Map();
  const mine = async () =>
    (await Q.listQueue(run.records)).filter(
      (i) =>
        i.client === C &&
        i.kind === 'triage' &&
        (i.state === 'open' || i.state === 'taken'),
    );
  const delayFollow = async () => {};
  const { orderNet } =
    await import('../../packages/worker-service/src/order-net.ts');
  const { scheduleTick } = await import('./zz-sched.mjs');
  const post = () =>
    scheduleTick(
      run.records,
      C,
      'mubinflow-social-1',
      () => new Date(globalThis.zzClock()).toISOString(),
      folder,
    ).catch((e) => say(`  sched threw: ${e.message.slice(0, 160)}`));
  let moved = false;
  const deadline = async () => {
    if (!process.env.DEADLINE || moved) return;
    const rec = await run.state();
    if (!rec?.making) return;
    const at = rec.pieces
      .map((p) => p.publishAt)
      .filter(Boolean)
      .sort();
    if (!at.length) return;
    moved = true;
    rec.making.deadline = new Date(
      Date.parse(at[0]) + 3 * 86400000,
    ).toISOString();
    await run.records.put('social-order', `${C}/mubinflow-social-1`, rec);
    say(`  MOVED deadline=${rec.making.deadline} first=${at[0]}`);
  };
  const noday = async () => {
    if (!process.env.NODAY) return;
    const rec = await run.state();
    const p = rec?.pieces?.find((x) => x.id === process.env.NODAY);
    if (
      !p ||
      p.status !== 'approved' ||
      (p.day === undefined && p.publishAt === undefined)
    )
      return;
    delete p.day;
    delete p.publishAt;
    delete p.storyAt;
    delete p.time;
    await run.records.put('social-order', `${C}/mubinflow-social-1`, rec);
    say(`  STRIPPED day of ${p.id} (${p.status})`);
  };
  const other = async () => {
    const f = path.join(
      folder,
      'pieces',
      'mubinflow-social-1',
      'mubinflow-social-1',
      'p3.mp4',
    );
    if (process.env.FILMNO && !globalThis.zzOther && fs.existsSync(f)) {
      globalThis.zzOther = true;
      fs.appendFileSync(f, Buffer.from('other film'));
      say('  p3 made distinct');
    }
  };
  const follow = () =>
    other()
      .then(noday)
      .then(deadline)
      .then(post)
      .then(() =>
        orderNet(
          {
            records: run.records,
            owner: 'social-run',
            host: { run: {}, ports: { store: run.talks } },
          },
          C,
          new Date(globalThis.zzClock()).toISOString(),
        )
          .catch((e) => say(`  net threw: ${e.message.slice(0, 120)}`))
          .then(async () => {
            if (globalThis.zzDumped) return;
            const al = await run.talks.list(C, 'alarm');
            const hit =
              al.ok &&
              al.records
                .map((x) => x.record)
                .find(
                  (x) =>
                    !x.closedAt &&
                    x.subject.startsWith('stands-still') &&
                    /nothing wakes/.test(x.figures),
                );
            if (!hit) return;
            globalThis.zzDumped = true;
            const rec = await run.state();
            console.log(
              `NETREC at=${new Date(
                globalThis.zzClock(),
              ).toISOString()} step=${rec.step} made=${rec.made} ` +
                JSON.stringify(
                  rec.pieces.map((p) => ({
                    id: p.id,
                    form: p.form,
                    status: p.status,
                    check: p.check,
                    scripting: p.scripting && {
                      status: p.scripting.status,
                      failed: p.scripting.failed,
                    },
                    request: p.request,
                    shownAt: p.shownAt,
                    files: (p.files ?? []).length,
                  })),
                ),
            );
            const js = await run.records.list('job-state');
            console.log(
              'NETJOBS ' +
                JSON.stringify(
                  js
                    .map((x) => [
                      x.value.slot,
                      x.value.state,
                      x.value.nextTryAt ?? null,
                    ])
                    .filter((x) => /p3|:2/.test(String(x[0]))),
                ),
            );
          })
          .then(() =>
            delayFollow(
              { records: run.records },
              C,
              new Date(globalThis.zzClock()).toISOString(),
            ),
          ),
      )
      .catch((e) => say(`  follow threw: ${e.message.slice(0, 120)}`));
  for (let d = 0; d < 75; d++) {
    if (process.env.FILMDAY && d + 1 === Number(process.env.FILMDAY)) {
      const { marketingAnswerOrderFilm } =
        await import('@payroll/marketing/marketing').catch(
          () => import('../../packages/marketing/src/marketing/index.ts'),
        );
      const { createHash } = await import('node:crypto');
      for (const id of ['p2', 'p3']) {
        const sha = createHash('sha256')
          .update(
            fs.readFileSync(
              path.join(
                folder,
                'pieces',
                'mubinflow-social-1',
                'mubinflow-social-1',
                `${id}.mp4`,
              ),
            ),
          )
          .digest('hex');
        for (const store of [run.talks, globalThis.zzSchedPorts.store]) {
          const got = await marketingAnswerOrderFilm(
            { ...globalThis.zzSchedPorts, store },
            C,
            { order: 'mubinflow-social-1', piece: id, sha },
            process.env.FILMNO && id === 'p2' ? 'not-good' : 'goes-on',
            { userId: 'u', name: 'Sara' },
            'the logo is wrong',
          );
          say(`  film ${id} day ${d + 1}: ${got}`);
        }
      }
    }
    if (process.env.BACK && d + 1 === Number(process.env.BACK)) {
      globalThis.zzBack = true;
      for (const i of await mine())
        say(
          `  day ${d + 1} seat back; marked done: ${JSON.stringify(
            await Q.finishItem(
              run.records,
              i.id,
              { id: 'am', name: 'AM' },
              'The seat ' + 'is back.',
              new Date(globalThis.zzClock()).toISOString(),
            ),
          )}`,
        );
    }
    for (let h = 1; h < 17; h++) {
      globalThis.zzJump = (globalThis.zzJump ?? 0) + 3600e3;
      await run
        .tick()
        .catch((e) => say(`  tick threw: ${e.message.slice(0, 120)}`));
      await follow();
    }
    for (let k = 0; k < 8; k++) {
      globalThis.zzJump = (globalThis.zzJump ?? 0) + (k ? 60e3 : 3600e3);
      await run
        .tick()
        .catch((e) => say(`  tick threw: ${e.message.slice(0, 120)}`));
      await follow();
      const rec = await run.state();
      if (process.env.CHANGEP2 && !said.c2) {
        const p2 = rec?.pieces?.find(
          (x) => x.id === 'p2' && x.status === 'waiting',
        );
        if (p2) {
          said.c2 = true;
          say(`  client asks a change on p2 day ${d + 1}`);
          await run
            .act({ piece: 'p2', kind: 'comment', text: 'brighter please' })
            .catch((e) => say(`  change threw: ${e.message.slice(0, 100)}`));
          continue;
        }
      }
      const a =
        process.env.WAIT ||
        (process.env.SILENTAFTER &&
          !(process.env.YESDAY && d >= Number(process.env.YESDAY)) &&
          (rec?.making?.shownAt ||
            (!process.env.MONTH && rec?.pieces?.some((p) => p.shownAt))))
          ? null
          : answer(rec?.pieces ?? [], said);
      if (!a) break;
      await run.act(a).catch(() => {});
    }
    await step.run().catch(() => {});
    (await mine()).length ? shownOn.push(d + 1) : notShown.push(d + 1);
    for (const a of await run.talks
      .list(C, 'alarm')
      .then((g) => (g.ok ? g.records.map((x) => x.record) : [])))
      console.log(
        `EVERROW closed=${!!a.closedAt} ${a.subject.slice(0, 90)} | ${String(
          a.figures,
        ).slice(0, 160)} | raised=${a.raisedAt} closedAt=${a.closedAt}`,
      );
    const fin = await run.state();
    for (const p of fin?.pieces ?? [])
      console.log(
        `DAY ${p.id} shown=${p.day} publishAt=${
          p.publishAt ?? '-'
        } status=${p.status}`,
      );
    console.log(
      `SHOWN month=${fin?.making?.shownAt ?? '-'} ` +
        (fin?.pieces ?? [])
          .map(
            (p) =>
              `${p.id}:${p.shownAt ?? '-'}:${p.status}:${p.approvedBy ?? '-'}`,
          )
          .join(' '),
    );
    console.log(
      `SOCIAL step=${fin?.step} closed=${Boolean(fin?.closed)} delivered=` +
        `${Boolean(fin?.delivered)}`,
    );
    console.log(
      'P1REC ' +
        JSON.stringify({
          ...fin?.pieces?.[0],
          caption: undefined,
          scripting: undefined,
          files: undefined,
        }).slice(0, 700),
    );
    console.log(
      'QUEUE ' +
        JSON.stringify(await run.records.list('senior-queue')).slice(0, 900),
    );
    console.log('ORDERKEYS ' + JSON.stringify(Object.keys(fin ?? {})));
    console.log(
      'ZIPS ' +
        (fs.existsSync(path.join(folder, 'zips'))
          ? fs
              .readdirSync(path.join(folder, 'zips'), { recursive: true })
              .join(',')
          : 'none'),
    );
    say(`ORDERSTATE delivered=${Boolean(fin?.delivered)}`);
    for (const p of fin?.pieces ?? [])
      console.log(
        `PIECE ${p.id} ${p.form} ${p.status} day=${p.day} delivered=${
          p.delivered ?? p.deliveredAt ?? '-'
        } failed=${String(p.design?.failed ?? '-').slice(0, 60)} files=${(
          p.files ?? []
        )
          .join(',')
          .slice(
            0,
            80,
          )} design=${p.design ? (p.design.skipped ? 'SKIPPED' : 'yes') : '-'}`,
      );
    for (const m of await run.records.list('client-message'))
      if (!notices.has(m.value.key))
        notices.set(m.value.key, { day: d + 1, en: m.value.en });
    const open = await openRows(run);
    for (const a of open) subjects.add(a.subject);
    const rec = await run.state();
    if (rec?.delivered) {
      if (!delivered)
        say(
          `  delivered on day ${d + 1} ${new Date(
            globalThis.zzClock(),
          ).toISOString()}`,
        );
      delivered = 1;
    }
    maxOpen = Math.max(maxOpen, open.length);
    if (!open.length && !answer(rec?.pieces ?? [], {})) silentDays += 1;
    if (d % 3 === 2)
      for (const r of open.filter((x) => !x.answer)) {
        for (const c of ['us', C]) {
          const got = await marketingAnswerAlarm(
            run.talks,
            c,
            r.kind,
            r.subject,
            new Date(globalThis.zzClock()).toISOString(),
            'account-manager',
            {
              kind: 'action',
              words: 'Go on.',
              ...(/^list |part-missing/.test(r.subject) ||
              r.subject.includes('part-missing')
                ? { goOn: true }
                : {}),
            },
          );
          if (got.ok) {
            answers += 1;
            const again = await marketingAnswerAlarm(
              run.talks,
              c,
              r.kind,
              r.subject,
              new Date(globalThis.zzClock()).toISOString(),
              'account-manager',
              { kind: 'action', words: 'Go on.', goOn: true },
            );
            say(
              `  day ${d + 1} pressed twice [${r.subject.slice(0, 60)}]; ` +
                `second: ${again.ok ? 'ok' : again.why.slice(0, 80)}`,
            );
            break;
          }
          if (d === 2) say(`  answer refused: ${got.why.slice(0, 90)}`);
        }
      }
  }
  const open = await openRows(run);
  const filed = async (k) => (await run.records.list(k)).map((x) => x.value);
  const asks = fs.existsSync(path.join(process.env.ORDER_DIR, 'asks.log'))
    ? fs
        .readFileSync(path.join(process.env.ORDER_DIR, 'asks.log'), 'utf8')
        .trim()
        .split('\n').length
    : 0;
  const posts = fs.existsSync(path.join(process.env.ORDER_DIR, 'places.log'))
    ? fs
        .readFileSync(path.join(process.env.ORDER_DIR, 'places.log'), 'utf8')
        .split('\n')
        .filter((l) => l.includes(' /')).length
    : 0;
  say(
    `LONG delivered=${delivered} silentDays=${silentDays} openRows=${
      open.length
    } maxOpen=${maxOpen} rowsEver=${subjects.size} answered=${
      answers
    } triage=${(await filed('triage')).length} queueOpen=${
      (await filed('senior-queue')).filter(
        (x) => x.status === 'open' || x.kind === 'triage',
      ).length
    } asks=${asks} buys=${posts}`,
  );
  for (const a of open.slice(0, 3))
    say(`  open: ${a.subject.slice(0, 90)} | answered=${Boolean(a.answer)}`);
  say(
    `QUEUE triage open on ${shownOn.length} days (first day ${
      shownOn[0] ?? '-'
    }); days without ${notShown.slice(0, 6).join(',')}${
      notShown.length > 6 ? `.. (${notShown.length})` : ''
    }`,
  );
  for (const a of await run.talks
    .list(C, 'alarm')
    .then((g) => (g.ok ? g.records.map((x) => x.record) : [])))
    console.log(
      `EVERROW closed=${!!a.closedAt} ${a.subject.slice(0, 90)} | ${String(
        a.figures,
      ).slice(0, 160)} | raised=${a.raisedAt} closedAt=${a.closedAt}`,
    );
  for (const m of await run.records.list('client-message'))
    console.log(
      `MSG ${m.value.at} ${m.value.kind} ${m.value.key} | ${String(
        m.value.en,
      ).slice(0, 170)}`,
    );
  for (const j of await filed('job-state'))
    if (j.state !== 'done')
      say(
        `  state: ${j.slot} ${j.state} f=${j.failures} ${String(
          j.lastError ?? '',
        ).slice(0, 100)}`,
      );
}

export async function rehearse(say) {
  const folder = path.join(process.env.ORDER_DIR, 'order');
  fs.mkdirSync(folder, { recursive: true });
  const fakes = standIns();
  say('Social order 1, rehearsal on stand-ins (nothing spent or posted)');
  say('Posts and carousels are laid out per order (stand-in designer,');
  say('real renderer); the held design families are not used.');
  say('No publisher or social account is configured.');
  const run = await setup(folder, fakes, say);
  const rec = await drive(run, say);
  await report(run, rec, fakes, say);
  handedOver(folder, rec, say);
  await realWriter(run.records, say, folder);
  const good =
    Boolean(rec.delivered) &&
    rec.pieces.length === OWN.count &&
    rec.pieces.every((p) => p.status === 'approved');
  say(
    good
      ? 'RESULT: every piece approved and handed over.'
      : 'RESULT: NOT delivered.',
  );
  return good;
}

const { useSpawn } = await import('./claude-spawn.mjs');
const { fakeSeat } = await import('./door-ab-fake.mjs');
const { fakeFal } = await import('./paid-kill-fal.mjs');
const { placeNow } = await import('./paid-place.mjs');
const { standInPng } = await import('./social-pictures.mjs');
const { withFixed } = await import('./gen-loop-testkit.mjs');
const { standInReading } = await import('./prompt-write.mjs');
const dir = process.env.ORDER_DIR;
let posts = 0;
const seller = fakeFal(path.join(dir, 'fal.log'));
const http = async (r) => {
  if (r.method === 'POST')
    fs.appendFileSync(
      path.join(dir, 'places.log'),
      `${placeNow()} ${new URL(r.url).pathname}\n`,
    );
  if (
    process.env.SILENT === 'maker' &&
    r.method === 'POST' &&
    /nano-banana/.test(String(r.url))
  ) {
    fs.appendFileSync(path.join(dir, 'asks.log'), 'maker\n');
    return { status: 503, headers: {}, body: new TextEncoder().encode('{}') };
  }
  const g = await seller(r);
  const u = String(r.url);
  const hit =
    r.method === 'POST' &&
    (process.env.LOSEKIND ?? '')
      .split(',')
      .filter(Boolean)
      .find(
        (k) =>
          new RegExp(k).test(u) && !(globalThis.zzGone ??= new Set()).has(k),
      );
  if (hit) {
    globalThis.zzGone.add(hit);
    globalThis.zzLost = 1;
    fs.appendFileSync(path.join(dir, 'places.log'), 'THAT ANSWER WAS LOST\n');
    throw new TypeError('fetch failed');
  }
  if (/files\.fal\.media.*\.mp4/.test(u))
    return { ...g, body: fs.readFileSync(process.env.MP4) };
  if (/elevenlabs/.test(u) && r.method === 'POST')
    return { ...g, body: fs.readFileSync(process.env.MP3) };
  if (
    r.method === 'POST' &&
    process.env.LOSE &&
    process.env.LOSE.split(',').map(Number).includes(++posts)
  ) {
    fs.appendFileSync(path.join(dir, 'places.log'), 'THAT ANSWER WAS LOST\n');
    throw new TypeError('fetch failed');
  }
  return /files\.fal\.media.*\.png/.test(r.url)
    ? { ...g, body: standInPng(1080) }
    : g;
};
globalThis.fetch = async (url, o = {}) => {
  if (!/fal|elevenlabs|runpod/.test(String(url)))
    throw new Error('network closed');
  if (o.method === 'POST')
    fs.appendFileSync(path.join(dir, 'bodies.jsonl'), `${String(o.body)}\n`);
  const g = await http({ url: String(url), method: o.method ?? 'GET' });
  return new Response(g.body, { status: g.status, headers: g.headers });
};
process.env.FAL_KEY = 'stand-in';
process.env.ELEVENLABS_API_KEY = 'stand-in';
useSpawn(
  fakeSeat((m) => {
    const t = String(m);
    if (t.includes('this spoken line')) {
      fs.appendFileSync(
        path.join(dir, 'fell.log'),
        `=====\n${t.slice(0, 250)}\n...\n${t.slice(-700)}\n`,
      );
      if (!/^--- the draft|--- draft ---|--- the made thing/.test(t))
        return t
          .slice(t.indexOf('square brackets.') + 16)
          .split('\n--- ')[0]
          .trim();
    }
    if (/--- adjustments ---/.test(t)) {
      const [, draft = '', list = '[]'] =
        new RegExp(
          String.raw`--- draft ---\n([\s\S]*?)\n\n` +
            String.raw`--- adjustments ---\n(\[[\s\S]*?\}\])`,
        ).exec(t) ?? [];
      let a = [];
      try {
        a = JSON.parse(list);
      } catch {}
      const more = a
        .map(
          (x) => /lacks the words "([\s\S]*)"$/.exec(x.what ?? '')?.[1] ?? '',
        )
        .join(' ');
      return JSON.stringify({
        outcomes: a.map((_, index) => ({
          index,
          status: 'applied',
          reason: '',
        })),
        text: `${draft} ${more}`.trim(),
        words: 'Applied.',
      });
    }
    if (/Name the MAIN person of/.test(t))
      return (
        '{"who":"the baker","sex":"woman","age":35,"dress":"abaya",' +
        '"words":"A grown baker."}'
      );
    if (/Pick the sheet that best serves/.test(t))
      return '{"pick":0,"words":"The first."}';
    if (/"youngest"/.test(t.slice(-600)))
      return '{"youngest":40,' + '"words":"Every person is a grown adult."}';
    if (/Confirm or not\./.test(t))
      return '{"settled":true,"words":"I accept it."}';
    if (/Say whether you have this ruling/.test(t))
      return '{"confirmed":true,"words":"I have it."}';
    if (/"confirmed"/.test(t.slice(-1500)))
      return '{"confirmed":true,"settled":true,"words":"I accept it."}';
    if (/"stands"/.test(t.slice(-1500)))
      return '{"stands":true,"words":"It stands."}';
    if (/You looked at a picture and/.test(t.slice(-2500)))
      return '{"words":"I accept it.","confirmed":true}';
    if (/"boxes"/.test(t.slice(-1500)))
      return '{"boxes":[],"words":"Nothing to crop."}';
    if (/"believed"/.test(t.slice(-4000)))
      return '{"believed":true,"youngest":40,"tells":[],' +
        '"change":"","words":"The take holds."}';
    if (t.startsWith('--- the draft ---')) return '{"findings":[]}';
    if (/under21|"people"/.test(t))
      return '{"people":false,"under21":false,"why":""}';
    if (/--- draft ---|--- the made thing ---|"adjustments"/.test(t)) {
      const checked = [...t.matchAll(/^## segment (\S+)$/gm)].map((x) => ({
        segment: x[1],
        reason: 'read',
      }));
      return JSON.stringify({
        words: 'The work holds.',
        adjustments: [],
        checked,
        followed: JSON.parse(
          standInReading({
            draft: '',
            maker: /full prompt of one film/i.test(t)
              ? 'happy_wan'
              : /full prompt of one sound/i.test(t)
                ? 'music_v2_5'
                : 'nano_banana_3',
          }).text,
        ).followed,
      });
    }
    if (/"settled"/.test(t)) return '{"settled":true,"words":"I accept it."}';
    const k = t.lastIndexOf('Answer with the prompt only.');
    if (k >= 0) {
      const plan = t
        .slice(k + 28)
        .split('\n--- ')[0]
        .trim();
      const at = plan.indexOf('The prompt holds these words exactly:');
      return at < 0
        ? withFixed(t, plan)
        : `${plan.slice(0, at).split('Composition:')[0].trim()}\n` +
            plan.slice(at + 37).trim();
    }
    fs.appendFileSync(
      path.join(dir, 'fell.log'),
      `=====\n${t.slice(0, 300)}\n...\n${t.slice(-1200)}\n`,
    );
    return withFixed(t, 'a loaf on a marble counter, warm light');
  }),
);
if (process.env.LONG) await long();
else await rehearse((x) => console.log(x.slice(0, 260)));
process.exit(0);
