// What a direction must be before a film is drawn from it. A direction
// comes from a seat, so it is untrusted data: parsed, bounded, and then
// checked for the things a viewer would feel.
import { z } from 'zod';
import { contrast } from './colour';
import { ACTS, BEAT, CARRIERS, FACES, LOCKS, MANNERS, SHAPES,
  type ActName, type Direction, type Script } from './types';

const colour = z.string().regex(/^#[0-9a-f]{6}$/i, 'a #rrggbb colour');
const beats = z.number().int().min(4).max(14);
const member = z.strictObject({ shape: z.enum(SHAPES), face: z.enum(FACES),
  colour, manner: z.enum(MANNERS) });

export const directionSchema = z.strictObject({
  metaphor: z.string().min(20).max(400),
  ground: colour, paper: colour, accent: colour,
  display: z.enum(FACES), eyes: z.boolean(),
  carrier: z.enum(CARRIERS), lock: z.enum(LOCKS),
  cast: z.array(member).min(2).max(8),
  rhythm: z.strictObject({ meet: beats, carry: beats, join: beats,
    cross: beats, close: beats }),
});

/** Words a viewer must read in each act. */
function actWords(s: Script): Record<ActName, string> {
  return {
    meet: [s.meet.line, ...s.meet.systems, s.meet.more].join(' '),
    carry: [s.carry.line, s.carry.message].join(' '),
    join: [s.join.line, s.join.name].join(' '),
    cross: [s.cross.line, s.cross.title, ...s.cross.steps].join(' '),
    close: [s.close.line, s.close.action].join(' '),
  };
}

const READING = 3.5;
const MAX_FRAMES = 30 * 30;

/** The beats each act's own choreography needs, for a cast of `n`. */
export const floorsOf = (n: number): Record<ActName, number> =>
  ({ meet: n + 5, carry: 10, join: 6, cross: 7, close: 6 });

function rhythmFaults(d: Direction, s: Script): string[] {
  const said = actWords(s);
  const floors = floorsOf(s.meet.systems.length);
  const short = ACTS.flatMap((act) => {
    const words = said[act].split(/\s+/).filter(Boolean).length;
    const need = Math.max(floors[act],
      Math.ceil((words / READING + 1) * 30 / BEAT));
    return d.rhythm[act] >= need ? [] : [`rhythm.${act}: ${d.rhythm[act]} `
      + `beats is too short to read and play it; give it ${need} or more`];
  });
  const total = ACTS.reduce((n, a) => n + d.rhythm[a] * BEAT, 0);
  return total <= MAX_FRAMES ? short
    : [...short, `rhythm: ${total / 30} s in all; 30 s at most`];
}

function castFaults(d: Direction, systems: number): string[] {
  const out: string[] = [];
  if (d.cast.length !== systems) {
    out.push(`cast: ${d.cast.length} members for ${systems} systems; one `
      + 'each, in order');
  }
  for (const key of ['colour', 'shape', 'face', 'manner'] as const) {
    const kinds = new Set(d.cast.map((m) => m[key].toLowerCase())).size;
    if (kinds < Math.min(d.cast.length, 4)) {
      out.push(`cast: strangers differ: give more than ${kinds} ${key}s`);
    }
  }
  return out;
}

function colourFaults(d: Direction): string[] {
  const pairs: [string, string, number][] = [['paper', d.paper, 7],
    ['accent', d.accent, 3], ...d.cast.map((m, i): [string, string, number] =>
      [`cast[${i}].colour`, m.colour, 3])];
  return pairs.flatMap(([name, c, floor]) => contrast(c, d.ground) >= floor
    ? [] : [`${name} ${c} is lost on the ground ${d.ground}: a contrast of `
      + `${floor} to 1 at least`]);
}

export type Parsed = { ok: true; direction: Direction }
  | { ok: false; faults: string[] };

export function parseDirection(raw: unknown, s: Script): Parsed {
  const got = directionSchema.safeParse(raw);
  if (!got.success) {
    return { ok: false, faults: got.error.issues.map((i) =>
      `${i.path.join('.') || 'direction'}: ${i.message}`) };
  }
  const d = got.data as Direction;
  const faults = [...castFaults(d, s.meet.systems.length),
    ...colourFaults(d), ...rhythmFaults(d, s)];
  return faults.length ? { ok: false, faults } : { ok: true, direction: d };
}
