// the real scheduling order over the same records, on the stand-in Zernio
import fs from 'node:fs';
import path from 'node:path';
const WS = '../../packages/worker-service';
let made;
async function wire(records, C, O, iso, folder) {
  const { scheduleOrderJobs } = await import(`${WS}/src/schedule-order.ts`);
  const { schedulePorts, ORDERS } = await import(`${WS}/src/schedule-ports.ts`);
  const { postHandler } = await import(`${WS}/src/schedule-post-handler.ts`);
  const { SERVICE_DEFAULTS } = await import(`${WS}/src/settings.ts`);
  const { clientRecords } = await import(`${WS}/tests/client-records.ts`);
  const { fakeZernio } =
    await import('../../packages/connect-zernio/src/fake.ts');
  const { ACCOUNTS } = await import(`${WS}/tests/schedule-kit.ts`).catch(
    () => ({ ACCOUNTS: null }),
  );
  const fake = fakeZernio(
    ACCOUNTS ?? [
      {
        id: 'acc-ig',
        platform: 'instagram',
        username: 'bakery',
        profileId: 'p1',
        isActive: true,
      },
    ],
  );
  const queue = [];
  const file = (n) => path.join(folder, 'pieces', C, O, n);
  const due = new Map();
  const out = () =>
    [...due.values()].filter((t) => Date.parse(t) <= Date.parse(iso())).length;
  const http = async (r) => {
    let got = await fake.http(r);
    const u = new URL(r.url);
    if (r.method === 'GET' && /\/posts$/.test(u.pathname)) {
      // as the status read tells it: published once its time has passed
      got = {
        ...got,
        body: {
          ...got.body,
          data: (got.body?.data ?? []).map((p) =>
            due.has(p.id) && Date.parse(due.get(p.id)) <= Date.parse(iso())
              ? {
                  ...p,
                  status: 'published',
                  platforms: p.platforms.map((x) => ({
                    ...x,
                    status: 'published',
                  })),
                }
              : p,
          ),
        },
      };
    }
    if (/\/metrics\/accounts$/.test(u.pathname)) {
      got = {
        status: 200,
        body: {
          data: [
            {
              date: '',
              metrics: {
                postCount: out(),
                reach: 100 * out(),
                impressions: 200 * out(),
                engagement: 5 * out(),
                clicks: out(),
                followers: 10,
              },
            },
          ],
        },
      };
    }
    if (r.method === 'POST' && /\/posts$/.test(new URL(r.url).pathname)) {
      const b = typeof r.body === 'string' ? JSON.parse(r.body) : r.body;
      if (got.body?.id) due.set(got.body.id, b.scheduledFor);
      console.log(
        `SEND at=${iso().slice(0, 16)} for=${b?.scheduledFor} status=${
          got.status
        } media=${(b?.mediaItems ?? []).length} key=${
          r.headers?.['x-request-id'] ?? r.headers?.['idempotency-key'] ?? '-'
        } | ${String(b?.content).slice(0, 40).replace(/\n/g, ' ')}`,
      );
    }
    return got;
  };
  const d = {
    records,
    http,
    now: iso,
    secrets: { get: async () => 'k' },
    settings: {
      agencyAccountIds: ['ours1'],
      zernio: {
        keySecret: 'k',
        redirectUrl: 'https://app.example/linked',
        live: true,
      },
    },
    socialFacts: async () => ({ regulated: false }),
    maySpend: async () => ({ ok: true }),
    enqueue: async (u) => {
      if (!queue.some((q) => q.uniqueKey === u.uniqueKey)) queue.push(u);
    },
    files: {
      read: async (_c, _o, n) =>
        fs.existsSync(file(n))
          ? new Uint8Array(fs.readFileSync(file(n)))
          : null,
      path: async (_c, _o, n) => (fs.existsSync(file(n)) ? file(n) : null),
    },
  };
  const ports = await schedulePorts(d);
  const host = clientRecords(() => {}, C);
  globalThis.zzSchedPorts = host.ports;
  const e = {
    records,
    settings: SERVICE_DEFAULTS,
    owner: 't',
    ports: {},
    host: { run: {}, ports: host.ports },
  };
  await records.put(ORDERS, `${C}/o1`, {
    profileId: 'p1',
    platforms: ['instagram'],
    campaign: false,
    periodStart: '2026-12-23',
    periodDays: 45,
    contentOrder: O,
  });
  await records.put('social-form', `${C}/${O}`, {
    platforms: [{ platform: 'instagram', handle: '' }],
  });
  return { e, ports, queue, scheduleOrderJobs, postHandler };
}
let last = '';
export async function scheduleTick(records, C, O, iso, folder) {
  made ??= wire(records, C, O, iso, folder);
  const w = await made;
  const ran = await w.scheduleOrderJobs(w.e, w.ports, C, iso());
  for (const u of w.queue.splice(0)) {
    const got = await w
      .postHandler(w.e, w.ports, iso)
      .run({ client: C, payload: u.payload, attempts: 1 }, {});
    if (!got.ok)
      console.log(
        `SENDFAIL ${iso().slice(0, 16)} ${JSON.stringify(got).slice(0, 200)}`,
      );
  }
  const s = await records.get('schedule-order', `${C}/o1`);
  const seen = Object.entries(s?.sent ?? {})
    .filter(([, v]) => v.seen)
    .map(([k]) => k);
  const now = JSON.stringify({
    seen,
    reports: s?.reports,
    step: ran.map((x) => `${x.slot}:${x.state}`),
    held: s?.held,
    sent: Object.keys(s?.sent ?? {}),
    planned: Object.fromEntries(
      Object.entries(s?.planned ?? {}).map(([k, v]) => [k, v.publishAt]),
    ),
  });
  if (now !== last)
    console.log(`SCHED ${iso().slice(0, 16)} ${now.slice(0, 400)}`);
  last = now;
}
