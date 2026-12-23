import type { ReactNode } from "react";
import type { MarketingLang } from "../../theme";
import type { KitSpec } from "../kit";
import { K } from "../kit-words";
import { ElAssistant } from "./assistant";
import { ElChips } from "./chips";
import { ElBars, ElRing100 } from "./meters";
import { ElSkeleton } from "./skeleton";
import { ElStatus, ElTip, ElToast } from "./status";

const w = (l: MarketingLang) => K[l] as Record<string, string>;
const wrap = (c: ReactNode) => <div style={{ padding: "1.5rem" }}>{c}</div>;

export const FEEDBACK_ELEMENTS: KitSpec[] = [
  { id: "status-dot", name: "Status dot", family: "status",
    mood: ["quiet", "precise"],
    summary: "A small glowing dot with plain words, never colour alone.",
    props: ["label*|string|what the status is, in words",
      "tone*|ok, warn, bad or idle|the dot's colour",
      "pulse|boolean|a slow pulse for a live state"],
    tune: ["label", "tone", "pulse"], keyboard: ["None"],
    motion: "a live dot fades in and out; still when reduced",
    sample: (l) => wrap(<div style={{ display: "grid", gap: ".5rem" }}>
      <ElStatus label={w(l).live!} tone="ok" pulse />
      <ElStatus label={w(l).review!} tone="warn" />
      <ElStatus label={w(l).late!} tone="bad" />
      <ElStatus label={w(l).paused!} tone="idle" /></div>) },
  { id: "tip", name: "Tooltip", family: "tooltips", mood: ["quiet", "calm"],
    summary: "A short note on a button, on hover or focus; Escape closes it.",
    props: ["trigger*|string|the button's name", "tip*|string|the note",
      "open|boolean|show it still, for a picture"],
    tune: ["trigger", "tip"], keyboard: ["Tab shows it", "Escape hides it"],
    motion: "fades in and drops 4 px",
    sample: (l) => wrap(<div style={{ minBlockSize: "7rem" }}>
      <ElTip trigger={w(l).about!} tip={w(l).tip!} open /></div>) },
  { id: "toast", name: "Toast", family: "toasts", mood: ["calm", "playful"],
    summary: "A message that slides in with one action and a close.",
    props: ["message*|string|what happened", "action*|string|one action",
      "dismiss*|string|name of the close button"],
    tune: ["message", "action"], keyboard: ["Tab reaches both buttons"],
    motion: "slides up 12 px; still when reduced",
    sample: (l) => wrap(<ElToast message={w(l).toast!} action={w(l).undo!}
      dismiss={w(l).dismiss!} />) },
  { id: "bar-meters", name: "Bar meters", family: "meters",
    mood: ["precise", "editorial"],
    summary: "Bars for a few measures, each a meter with its value said.",
    props: ["label*|string|names the list",
      "rows*|list|label, value and top of each"],
    tune: ["rows"], keyboard: ["None"],
    motion: "bars fill from the start in turn; full when reduced",
    sample: (l) => wrap(<ElBars label={w(l).ready!} rows={[
      { label: w(l).pages!, value: 7, max: 10 },
      { label: w(l).posts!, value: 12, max: 30 },
      { label: w(l).videos!, value: 2, max: 4 }]} />) },
  { id: "ring-meter", name: "Ring meter", family: "meters",
    mood: ["bold", "precise"],
    summary: "A ring with its percentage in the middle, for one measure.",
    props: ["label*|string|what is measured", "value*|number|0 to 100"],
    tune: ["value", "label"], keyboard: ["None"], motion: "none",
    sample: (l) => wrap(<ElRing100 label={w(l).complete!} value={72} />) },
  { id: "assistant-pill", name: "Assistant pill", family: "assistants",
    mood: ["playful", "calm"],
    summary: "A question box in a pill, with chips and an announced reply.",
    props: ["label*|string|names the box", "placeholder*|string|the hint",
      "send*|string|the send button, named", "chips*|list|ready questions",
      "reply*|string|the line shown once sent",
      "onSend|(question) => answer|send it; true or ok means sent"],
    tune: ["chips", "reply"], keyboard: ["Enter sends", "Tab reaches chips"],
    motion: "the reply rises in; still when reduced",
    sample: (l) => wrap(<ElAssistant label={w(l).ask!}
      placeholder={w(l).placeholder!} send={w(l).send!}
      chips={[w(l).c1!, w(l).c2!]} reply={w(l).reply!}
      onSend={() => true} />) },
  { id: "skeleton-lines", name: "Skeleton lines", family: "skeletons",
    mood: ["quiet", "calm"],
    summary: "Soft lines where text will be, with a slow sweep.",
    props: ["label*|string|spoken once to a screen reader"],
    tune: ["label"], keyboard: ["None"],
    motion: "a light sweeps along; none when reduced",
    sample: (l) => wrap(<ElSkeleton label={w(l).loadingCase!} />) },
  { id: "filter-chips", name: "Filter chips", family: "chips",
    mood: ["playful", "precise"],
    summary: "Chips that toggle a filter, with the count said aloud.",
    props: ["label*|string|names the group", "chips*|list|the filters",
      "selected*|string|the word for chosen"],
    tune: ["chips"], keyboard: ["Tab then Space toggles"],
    motion: "a chip presses to 97 %",
    sample: (l) => wrap(<ElChips label={w(l).filter!}
      chips={[w(l).f1!, w(l).f2!, w(l).f3!, w(l).f4!]} startOn={[0, 2]}
      selected={w(l).selected!} />) },
];
