import type { ReactNode } from "react";
import type { MarketingLang } from "../../theme";
import { ElCheck, ElRange, ElSegmented, ElStepper, ElSwitch }
  from "./controls";
import { ElOtp, ElPhone, ElText } from "./inputs";
import { ElRing, ElThinking } from "./loaders";
import type { ElementSpec } from "./types";
import { W } from "./words";

const w = (l: MarketingLang) => W[l];
const wrap = (c: ReactNode) => <div style={{ padding: "1.5rem" }}>{c}</div>;

export const FORM_ELEMENTS: ElementSpec[] = [
  { id: "text-field", name: "Text field", family: "inputs",
    summary: "Label, hint and an announced error; both states shown.",
    props: ["label*|string|the visible label", "name*|string|form name",
      "hint|string|help under the field", "error|string|replaces the hint"],
    tune: ["type", "prefix", "disabled"],
    keyboard: ["Tab moves in and out"], motion: "focus ring eases in",
    sample: (l) => wrap(<div style={{ display: "grid", gap: "1.25rem" }}>
      <ElText label={w(l).name!} name="n" hint={w(l).nameHint!}
        autoComplete="name" />
      <ElText label={w(l).company!} name="c" defaultValue={w(l).companyV!}
        status="ok" okMessage={w(l).saved!} />
      <ElText label={w(l).email!} name="e" type="email" defaultValue="name@"
        error={w(l).emailErr!} /></div>) },
  { id: "otp-input", name: "One-time code", family: "inputs",
    summary: "Six digit cells; paste fills all, back space steps back.",
    props: ["label*|string|group name", "length|number|cells, default 6",
      "cellLabel*|function|the name of one cell"],
    tune: ["length"], keyboard: ["Digits fill", "Backspace steps back"],
    motion: "the focused cell lifts 1px",
    sample: (l) => wrap(<div style={{ display: "grid", gap: "1.25rem" }}>
      <ElOtp label={w(l).code!} name="otp"
        cellLabel={(i, n) => `${w(l).digit} ${i} ${w(l).of} ${n}`} />
      <ElOtp label={w(l).codeBad!} name="otp2" state="error"
        defaultValue="428190"
        cellLabel={(i, n) => `${w(l).digit} ${i} ${w(l).of} ${n}`} />
    </div>) },
  { id: "phone-field", name: "UAE phone field", family: "inputs",
    summary: "The +971 prefix is kept apart from the national number.",
    props: ["label*|string|the label", "prefix|string|default +971"],
    tune: ["prefix", "placeholder"], keyboard: ["Tab moves in and out"],
    motion: "focus ring eases in",
    sample: (l) => wrap(<div style={{ display: "grid", gap: "1.25rem" }}>
      <ElPhone label={w(l).phone!} name="p" hint={w(l).phoneHint!}
        placeholder="50 123 4567" />
      <ElPhone label={w(l).phone!} name="p2" defaultValue="501234567"
        status="ok" okMessage={w(l).verified!} /></div>) },
  { id: "switch", name: "Switch", family: "controls",
    summary: "An on and off switch with a 44 px target.",
    props: ["label*|string|what it turns on", "defaultOn|boolean|start on"],
    tune: ["defaultOn", "disabled"], keyboard: ["Space and Enter toggle"],
    motion: "the thumb slides; still when motion is reduced",
    sample: (l) => wrap(<ElSwitch label={w(l).alerts!} defaultOn />) },
  { id: "checkbox", name: "Checkbox", family: "controls",
    summary: "A checkbox that can be partly on.",
    props: ["label*|string|the choice", "mixed|boolean|partly on"],
    tune: ["mixed", "defaultChecked"], keyboard: ["Space toggles"],
    motion: "the tick scales in",
    sample: (l) => wrap(<div style={{ display: "grid", gap: ".25rem" }}>
      <ElCheck label={w(l).all!} name="a" mixed />
      <ElCheck label={w(l).terms!} name="t" defaultChecked />
    </div>) },
  { id: "segmented", name: "Segmented control", family: "controls",
    summary: "One choice among a few, each a 44 px target.",
    props: ["options*|list|value and label", "defaultValue*|string|start"],
    tune: ["options"], keyboard: ["Arrow keys move the choice"],
    motion: "the chosen segment lifts",
    sample: (l) => wrap(<ElSegmented label={w(l).plan!} name="s"
      defaultValue="m" options={[{ value: "m", label: w(l).monthly! },
        { value: "y", label: w(l).yearly! }]} />) },
  { id: "range", name: "Range slider", family: "controls",
    summary: "A range with its value read out and a filled track.",
    props: ["min*|number|lowest", "max*|number|highest",
      "unit|string|shown after the value"],
    tune: ["step", "unit"], keyboard: ["Arrow keys step", "Home and End"],
    motion: "none",
    sample: (l) => wrap(<ElRange label={w(l).budget!} name="b" min={1000}
      max={20000} step={500} defaultValue={6000} unit={w(l).aed!} />) },
  { id: "stepper", name: "Number stepper", family: "controls",
    summary: "Minus and plus buttons that never leave their range.",
    props: ["min*|number|lowest", "max*|number|highest",
      "down*|string|name of minus", "up*|string|name of plus"],
    tune: ["min", "max"], keyboard: ["Tab then Enter on a button"],
    motion: "the pressed button tints",
    sample: (l) => wrap(<div style={{ display: "grid", gap: ".5rem" }}>
      <span className="mfe-label">{w(l).pieces}</span>
      <ElStepper label={w(l).pieces!} min={1} max={30} defaultValue={8}
        down={w(l).less!} up={w(l).more!} /></div>) },
  { id: "ring-loader", name: "Ring loader", family: "loaders",
    summary: "A turning ring in CSS; three quarters full when still.",
    props: ["label*|string|spoken to a screen reader",
      "size|sm, md or lg|ring size"],
    tune: ["size", "showLabel"], keyboard: ["None"],
    motion: "turns; static when motion is reduced",
    sample: (l) => wrap(<ElRing label={w(l).loading!} size="lg"
      showLabel />) },
  { id: "thinking", name: "Thinking state", family: "states",
    summary: "Three dots in a wave beside a short label.",
    props: ["label*|string|what is happening"], tune: ["label"],
    keyboard: ["None"], motion: "dots wave; still when motion is reduced",
    sample: (l) => wrap(<ElThinking label={w(l).thinking!} />) },
];
