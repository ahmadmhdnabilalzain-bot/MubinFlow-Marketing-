// What a Rive file holds, and how a state-machine input is set by
// name. Pure code: no browser, so it is tested without one. Every
// refusal says which input, what it is and what the file does have.

export type RiveInputKind = 'number' | 'boolean' | 'trigger';
export type RiveInputValue = number | boolean;

export interface RiveInputDecl { name: string; kind: RiveInputKind }
export interface RiveMachine { name: string; inputs: RiveInputDecl[] }
export interface RiveArtboard {
  name: string; animations: string[]; machines: RiveMachine[];
}
export interface RiveContents { artboards: RiveArtboard[] }
export interface InputSetting {
  name: string; kind: RiveInputKind; value: RiveInputValue;
}

/** Said in words, to the person who wrote the call. */
export class RiveInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RiveInputError';
  }
}

// The runtime's own numbers for an input's type.
const KINDS: Record<number, RiveInputKind> =
  { 56: 'number', 58: 'trigger', 59: 'boolean' };

const aOrAn = (kind: RiveInputKind): string =>
  kind === 'number' ? 'a number' : kind === 'boolean'
    ? 'a boolean' : 'a trigger';

const describe = (v: unknown): string =>
  typeof v === 'number' ? `the number ${v}`
    : typeof v === 'boolean' ? `the boolean ${v}` : `${typeof v} ${String(v)}`;

type Raw = Record<string, unknown>;
const arr = (v: unknown): Raw[] => (Array.isArray(v) ? v as Raw[] : []);

function parseInput(raw: Raw): RiveInputDecl {
  const kind = KINDS[Number(raw.type)];
  if (!kind) {
    throw new RiveInputError(`Input "${String(raw.name)}" has an input `
      + `type the runtime does not name (${String(raw.type)}).`);
  }
  return { name: String(raw.name), kind };
}

/** The runtime's `contents` object, as plain typed data. */
export function parseContents(raw: unknown): RiveContents {
  const artboards = arr((raw as Raw | null)?.artboards).map((a) => ({
    name: String(a.name),
    animations: Array.isArray(a.animations) ? a.animations.map(String) : [],
    machines: arr(a.stateMachines).map((m) => ({
      name: String(m.name), inputs: arr(m.inputs).map(parseInput),
    })),
  }));
  return { artboards };
}

/** The artboard and state machine to play; the first of each when the
 * call names none. A name the file lacks is refused with the names it has. */
export function pickMachine(
  c: RiveContents, artboard?: string, machine?: string,
): { artboard: RiveArtboard; machine: RiveMachine } {
  if (!c.artboards.length) {
    throw new RiveInputError('The file has no artboard.');
  }
  const ab = artboard === undefined ? c.artboards[0]
    : c.artboards.find((a) => a.name === artboard);
  if (!ab) {
    throw new RiveInputError(`The file has no artboard named "${artboard}". `
      + `Its artboards are: ${c.artboards.map((a) => a.name).join(', ')}.`);
  }
  const sm = machine === undefined ? ab.machines[0]
    : ab.machines.find((m) => m.name === machine);
  if (!sm) {
    const have = ab.machines.map((m) => m.name).join(', ') || 'none';
    throw new RiveInputError(machine === undefined
      ? `Artboard "${ab.name}" has no state machine, so there is no input `
        + 'to set.'
      : `Artboard "${ab.name}" has no state machine named "${machine}". `
        + `Its state machines are: ${have}.`);
  }
  return { artboard: ab, machine: sm };
}

export interface RivePlay {
  artboard: RiveArtboard;
  /** The state machine to play, or null when an animation plays. */
  machine: RiveMachine | null;
  /** The timeline animation to play, or null for a state machine. */
  animation: string | null;
}

function pickArtboard(c: RiveContents, artboard?: string): RiveArtboard {
  if (!c.artboards.length) {
    throw new RiveInputError('The file has no artboard.');
  }
  const ab = artboard === undefined ? c.artboards[0]
    : c.artboards.find((a) => a.name === artboard);
  if (ab) return ab;
  throw new RiveInputError(`The file has no artboard named "${artboard}". `
    + `Its artboards are: ${c.artboards.map((a) => a.name).join(', ')}.`);
}

/** What to play: a named state machine, a named timeline animation,
 * or with neither named the artboard's first state machine, and when
 * it has none its first animation. Refusals say what the file has. */
export function pickPlay(
  c: RiveContents, artboard?: string, machine?: string, animation?: string,
): RivePlay {
  const ab = pickArtboard(c, artboard);
  if (machine !== undefined && animation !== undefined) {
    throw new RiveInputError('Ask for either a state machine or an '
      + 'animation, not both.');
  }
  if (animation !== undefined) {
    if (ab.animations.includes(animation)) {
      return { artboard: ab, machine: null, animation };
    }
    throw new RiveInputError(`Artboard "${ab.name}" has no animation named `
      + `"${animation}". Its animations are: `
      + `${ab.animations.join(', ') || 'none'}.`);
  }
  if (machine !== undefined || ab.machines.length) {
    return { artboard: ab, machine: pickMachine(c, ab.name, machine).machine,
      animation: null };
  }
  if (!ab.animations.length) {
    throw new RiveInputError(`Artboard "${ab.name}" has no state machine `
      + 'and no animation to play.');
  }
  return { artboard: ab, machine: null, animation: ab.animations[0] ?? null };
}

function unknownInput(m: RiveMachine, name: string): RiveInputError {
  const low = name.toLowerCase();
  const close = m.inputs.find((i) => i.name.toLowerCase() === low);
  const have = m.inputs.map((i) => `${i.name} (${i.kind})`).join(', ');
  return new RiveInputError(`The state machine "${m.name}" has no input `
    + `named "${name}".${close ? ` Did you mean "${close.name}"?` : ''} `
    + (have ? `Its inputs are: ${have}.` : 'It has no inputs.'));
}

function checkValue(d: RiveInputDecl, v: unknown): RiveInputValue {
  const ok = d.kind === 'number'
    ? typeof v === 'number' && Number.isFinite(v)
    : d.kind === 'boolean' ? typeof v === 'boolean' : v === true;
  if (ok) return v as RiveInputValue;
  const want = d.kind === 'trigger'
    ? 'a trigger, which is fired by giving it true' : aOrAn(d.kind);
  throw new RiveInputError(`Input "${d.name}" is ${want}; got `
    + `${describe(v)}.`);
}

/** Checks every requested input by name and type against the machine
 * and returns them in the order asked. Nothing is set on a refusal. */
export function resolveInputs(
  m: RiveMachine, wanted: Record<string, unknown> = {},
): InputSetting[] {
  return Object.entries(wanted).map(([name, v]) => {
    const d = m.inputs.find((i) => i.name === name);
    if (!d) throw unknownInput(m, name);
    return { name, kind: d.kind, value: checkValue(d, v) };
  });
}
