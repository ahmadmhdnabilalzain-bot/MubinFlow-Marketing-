import type { ReactNode } from "react";
import type { MarketingLang } from "../../theme";
import type { KitSpec } from "../kit";
import { K } from "../kit-words";
import { ElArrow, ElPress } from "./buttons";
import { ElCurtain, ElShutter } from "./sections";
import { ElSteps } from "./steps";
import { ElTicker, ElWords } from "./text";

const w = (l: MarketingLang) => K[l] as Record<string, string>;
const wrap = (c: ReactNode) => <div style={{ padding: "1.5rem" }}>{c}</div>;
const col = (...c: ReactNode[]) => <div style={{ display: "grid",
  gap: "1.25rem", justifyItems: "start" }}>{c}</div>;

// The gallery has no server: its stand-in says yes after a moment.
const yes = () => new Promise<boolean>((done) => {
  setTimeout(() => done(true), 1400); });

export const ACTION_ELEMENTS: KitSpec[] = [
  { id: "press-button", name: "Press button", family: "buttons",
    mood: ["bold", "precise"],
    summary: "A button with ready, working and done states, announced.",
    props: ["label*|string|the action, named", "busy*|string|while working",
      "done*|string|when finished",
      "onPress|() => answer|the work; true or ok means done"],
    tune: ["label", "busy", "done"], keyboard: ["Enter or Space presses"],
    motion: "presses 1 px; a small ring turns while working",
    sample: (l) => wrap(col(
      <ElPress label={w(l).start!} busy={w(l).busy!} done={w(l).done!}
        onPress={yes} />,
      <ElPress label={w(l).start!} busy={w(l).busy!} done={w(l).done!}
        startAs="done" />)) },
  { id: "arrow-button", name: "Arrow button", family: "buttons",
    mood: ["calm", "editorial"],
    summary: "An outlined link button whose arrow leans to the line end.",
    props: ["label*|string|the action, named", "href*|string|where it goes",
      "quiet|boolean|no outline, for a second action"],
    tune: ["label", "quiet"], keyboard: ["Enter follows the link"],
    motion: "the arrow nudges 4 px toward the end on hover",
    sample: (l) => wrap(col(<ElArrow label={w(l).process!} href="#how" />,
      <ElArrow label={w(l).quiet!} href="#more" quiet />)) },
  { id: "word-reveal", name: "Word reveal", family: "text-effects",
    mood: ["bold", "editorial"],
    summary: "A heading whose words rise in one after another.",
    props: ["text*|string|the heading", "level|1, 2 or 3|heading level"],
    tune: ["text", "level"], keyboard: ["None"],
    motion: "words rise 0.5 em in turn; shown at once when reduced",
    sample: (l) => wrap(<ElWords text={w(l).reveal!} />) },
  { id: "word-ticker", name: "Word ticker", family: "text-effects",
    mood: ["playful", "bold"],
    summary: "A strip of words that drifts, with a button to stop it.",
    props: ["label*|string|names the strip", "items*|list|the words"],
    tune: ["items"], keyboard: ["Tab reaches the button; Enter or Space"],
    motion: "drifts; stops by button or hover; starts stopped if reduced",
    sample: (l) => wrap(<ElTicker label={w(l).services!}
      items={[w(l).s1!, w(l).s2!, w(l).s3!, w(l).s4!, w(l).s5!]} />) },
  { id: "curtain-divider", name: "Curtain divider", family:
    "section-transitions", mood: ["quiet", "editorial"],
    summary: "A section break: a hairline draws in around a short label.",
    props: ["label*|string|the words on the break"], tune: ["label"],
    keyboard: ["None"], motion: "the hairline draws from the start",
    sample: (l) => wrap(<ElCurtain label={w(l).chapter!} />) },
  { id: "shutter-reveal", name: "Shutter reveal", family:
    "section-transitions", mood: ["bold", "calm"],
    summary: "A section opens as a cover sweeps off toward the line end.",
    props: ["title*|string|the heading", "text*|string|one short paragraph"],
    tune: ["title", "text"], keyboard: ["None"],
    motion: "a cover sweeps off in 0.9 s; open at once when reduced",
    sample: (l) => wrap(<ElShutter title={w(l).shutterTitle!}
      text={w(l).shutterText!} />) },
  { id: "progress-steps", name: "Progress steps", family: "steppers",
    mood: ["precise", "calm"],
    summary: "Steps done, the one in hand and those to come.",
    props: ["label*|string|names the list", "steps*|list|id and label",
      "current*|number|the step in hand, from 0",
      "words*|object|done, now and next, spoken"],
    tune: ["steps", "current"], keyboard: ["None"],
    motion: "the current mark beats gently; still when reduced",
    sample: (l) => wrap(<ElSteps label={w(l).progress!} current={2}
      words={{ done: w(l).stDone!, now: w(l).stNow!, next: w(l).stNext! }}
      steps={[{ id: "a", label: w(l).brief! },
        { id: "b", label: w(l).direction! }, { id: "c", label: w(l).build! },
        { id: "d", label: w(l).launch! }]} />) },
];
