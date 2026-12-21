// Performance and action checks on a film spec: a shot with a person
// and a feeling needs visible face, gaze or breath cues; a shot with a
// body or product action needs at least two of the four beats
// (skills/video-editing/performance-faces.md, performance-action.md).
// Warnings, not refusals: they travel with the built prompt.
import type { FilmSpec, Issue, Shot } from "./prompt-types";

const re = (words: string): RegExp => new RegExp(`\\b(${words})\\b`, "i");

const PERSON = re("woman|man|girl|boy|person|people|customer|owner|"
  + "dancers?|athletes?|players?|child|children|runner|chef|barber|"
  + "family|team|friends?|she|he");
const FEELING = re("happy|sad|angry|worried|nervous|proud|relieved|"
  + "grateful|gratitude|joy|joyful|delight|delighted|emotional|smiles?|"
  + "cries|cry|laughs?|surprised|excited|moved|hopeful|anxious");

/** Face cue groups; a shot needs two different groups. */
const CUES: RegExp[] = [
  re("eyes?|gaze|glances?|looks?|stares?|eyelids?|lids?"),
  re("brows?|eyebrows?|forehead"),
  re("lips?|mouth|corner|smile|smiles|jaw|chin|cheeks?"),
  re("breath|breathes?|exhales?|inhales?|sighs?"),
  re("blinks?"),
];

const MOVE = re("jumps?|kicks?|throws?|tosses?|catch(es)?|swings?|spins?|"
  + "dances?|runs?|sprints?|leaps?|bounces?|drops?|"
  + "lands?|serves?|shoots?");

/** The four beats of an action, any two of which make a shot. */
const BEATS: RegExp[] = [
  re("crouch(es)?|gathers?|winds? up|swings? back|brac(es|ing)|leans?|"
    + "coils?|steps? back|breath in|prepar\\w+"),
  re("contact|touch(es)?|lands?|catch(es)?|grips?|plants?|strikes?|"
    + "leaves|meets"),
  re("follows? through|follow-through|trails?|sways?|flutters?|"
    + "continues?|bounces?|swings? past"),
  re("steadies|balance[sd]?|recovers?|settles?|comes? to rest|"
    + "straightens?|still"),
];

const count = (t: string, rs: RegExp[]) =>
  rs.filter((r) => r.test(t)).length;

function text(s: Shot): string {
  return `${s.action} ${s.cause ?? ""} ${s.endState ?? ""}`;
}

function one(s: Shot, i: number): Issue[] {
  const t = text(s);
  const out: Issue[] = [];
  const where = `shots[${i}]`;
  if (PERSON.test(s.subject) && FEELING.test(t) && count(t, CUES) < 2) {
    out.push({ code: "fault-performance-cues", where, message:
      "a feeling is named without visible cues: add two of eyes or gaze, "
      + "brow, mouth or jaw, breath, blink, in the order they happen "
      + "(performance-faces.md)" });
  }
  if (MOVE.test(t) && count(t, BEATS) < 2) {
    out.push({ code: "fault-action-beats", where, message:
      "an action is named without its beats: add two of anticipation, "
      + "contact, follow-through, recovery (performance-action.md)" });
  }
  return out;
}

/** The performance warnings for every shot of the spec. */
export function performanceFaults(spec: FilmSpec): Issue[] {
  return spec.shots.flatMap((s, i) => one(s, i));
}
