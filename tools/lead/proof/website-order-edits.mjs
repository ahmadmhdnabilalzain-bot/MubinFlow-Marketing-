// The changes the website order proof makes to its copy of the journey
// tests, so a comparison can refuse and a manager can release. Each names
// the text it replaces: a text that is gone stops the proof.
import fs from 'node:fs';
import path from 'node:path';

const HEADLINE = 'The headline still differs from the picture.';

const EDITS = {
  'website-seats.ts': [['matchAsk: matchSeat(card.seen),',
    'matchAsk: matchSeat(card.seen,\n'
    + '      JSON.parse(process.env["WL_MATCH"] ?? \'["match"]\')),']],
  'website-cards.ts': [
    ['return async (q: { files: { name: string }[] }) => {',
      'return async (q: { files: { name: string }[]; task?: string }) => {\n'
      + '    const t = q.task ?? "";\n'
      + '    const say = (o: object) => ({ costUsd: 0,\n'
      + '      model: "claude-opus-5-6", text: JSON.stringify(o) });\n'
      + `    const words = "${HEADLINE}";\n`
      + '    const asked = t.includes(\'"stands"\')\n'
      + '      ? { stands: false, words }\n'
      + '      : t.includes(\'"confirmed"\') ? { confirmed: true, words }\n'
      + '      : t.includes(\'"settled"\') ? { settled: false, words }\n'
      + '      : null;\n    if (asked) return say(asked);'],
    ['export function designSaid(', 'const ASKED = new Map<string, number>();'
      + '\nexport function designSaid('],
    ['  let last = "";', '  let last = "";\n'
      + '  const turn = ASKED.get(q.unit) ?? 0;\n'
      + '  ASKED.set(q.unit, turn + 1);'],
    ['last = can.find((l) => l !== last) ?? can[0]!;',
      'const some = can.filter((l) => /^(prose|statement|band)$/.test(l));\n'
      + '      const at = some.length > 1 ? turn % some.length : 0;\n'
      + '      const list = some.length > 1\n'
      + '        ? [...some.slice(at), ...some.slice(0, at)] : can;\n'
      + '      last = list.find((l) => l !== last) ?? list[0]!;'],
  ],
  'website-after.ts': [
    ['await passFloor(env as never, c.client, job, BUILT);',
      'const l = await w.h.ports.store.list(c.client, "document" as never);\n'
      + '      const vs = (l.ok ? l.records.map((x) => x.record) : [])\n'
      + '        .filter((d: any) => d.jobNumber === job\n'
      + '          && d.envelope?.artifact === "website-build")\n'
      + '        .map((d: any) => d.envelope.version as number);\n'
      + '      const newest = Math.max(BUILT, ...vs);\n'
      + '      await passFloor(env as never, c.client, job, newest);'],
    ['jobNumber: job, version: BUILT,', 'jobNumber: job, version: newest,'],
  ],
  'website-launch-walk.ts': [
    ['import fs from "node:fs";', 'import fs from "node:fs";\n'
      + 'import { marketingAnswerAlarm } from\n'
      + '  "../../packages/marketing/src/marketing";'],
    ['const HALF_MS = 15 * 60_000;', 'const HALF_MS = 45 * 60_000;'],
    ['const built = await s.advance(30);',
      'let built = await s.advance(30);\n'
      + '    if (built.st.step === "build-match") {\n'
      + '      const got = await w.h.ports.store.list(client,\n'
      + '        "alarm" as never);\n'
      + '      const alarms = (got.ok\n'
      + '        ? got.records.map((x) => x.record as any) : [])\n'
      + '        .filter((x) => x.kind === "talk-held" && !x.closedAt\n'
      + '          && /build-match/.test(x.subject));\n'
      + '      for (const x of alarms) {\n'
      + '        await marketingAnswerAlarm(w.h.ports.store as never,\n'
      + '          client, x.kind, x.subject, w.h.time.iso(),\n'
      + '          "account-manager", { kind: "action",\n'
      + '            words: "Put the headline as the picture has it." });\n'
      + '      }\n      built = await s.advance(30);\n    }'],
    ['expect(matched.map((m) => [m.verdict, m.picture]))',
      // every verdict of the case was asked for, or the case is not its name
      'expect(matched.length).toBeGreaterThanOrEqual(\n'
      + '      JSON.parse(process.env["WL_MATCH"]!).length);\n'
      + '    expect(matched.slice(-1).map((m) => [m.verdict, m.picture]))'],
  ],
};

/** `[file, text]` of each file of `dir` with its changes made. */
export function patched(dir) {
  return Object.entries(EDITS).map(([name, edits]) => {
    let text = fs.readFileSync(path.join(dir, name), 'utf8');
    for (const [old, now] of edits) {
      if (!text.includes(old)) {
        throw new Error(`MISSING in ${name}: ${old}`);
      }
      text = text.replace(old, () => now);
    }
    return [name, text];
  });
}
