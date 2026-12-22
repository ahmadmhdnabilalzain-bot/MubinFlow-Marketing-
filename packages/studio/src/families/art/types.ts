// The art-film's data: a direction (the metaphor made concrete: cast,
// palette, carrier, lock, rhythm) and the words of the approved story.
// The film is a pure function of the two and a frame number.

export const SHAPES = ['sheet', 'disc', 'block', 'pill', 'arch', 'hex',
  'wedge', 'ring'] as const;
export const FACES = ['serif', 'round', 'condensed', 'soft', 'grotesk',
  'heavy'] as const;
export const MANNERS = ['formal', 'bouncy', 'heavy', 'ticking',
  'floaty'] as const;
export const CARRIERS = ['cursor', 'ball'] as const;
export const LOCKS = ['quadrants', 'rings'] as const;

export type Shape = typeof SHAPES[number];
export type Face = typeof FACES[number];
export type Manner = typeof MANNERS[number];
export type Carrier = typeof CARRIERS[number];
export type Lock = typeof LOCKS[number];

export interface Member { shape: Shape; face: Face; colour: string;
  manner: Manner }

export interface Direction {
  /** The idea in one sentence, for people: what is drawn and why. */
  metaphor: string;
  ground: string;
  paper: string;
  accent: string;
  display: Face;
  eyes: boolean;
  carrier: Carrier;
  lock: Lock;
  /** One member per system, in the story's order. */
  cast: Member[];
  /** Length of each act in beats of 15 frames. */
  rhythm: Record<ActName, number>;
}

export const ACTS = ['meet', 'carry', 'join', 'cross', 'close'] as const;
export type ActName = typeof ACTS[number];

/** The approved words the film shows, one set per act. */
export interface Script {
  meet: { line: string; systems: string[]; more: string };
  carry: { line: string; who: string; message: string };
  join: { line: string; name: string };
  cross: { line: string; title: string; steps: string[] };
  close: { line: string; brand: string; product: string; action: string };
}

export interface Act { name: ActName; from: number; frames: number }

export const BEAT = 15;
export const WIDTH = 1080;
export const HEIGHT = 1920;
export const TEXT_FLOOR = 44;
/** The area words stay in (the reel's own overlays sit outside it). */
export const SAFE = { left: 65, right: 1015, top: 269, bottom: 1248 };

export function actsOf(d: Direction): Act[] {
  let from = 0;
  return ACTS.map((name) => {
    const frames = d.rhythm[name] * BEAT;
    const act = { name, from, frames };
    from += frames;
    return act;
  });
}

export const totalFrames = (d: Direction): number =>
  actsOf(d).reduce((n, a) => n + a.frames, 0);
