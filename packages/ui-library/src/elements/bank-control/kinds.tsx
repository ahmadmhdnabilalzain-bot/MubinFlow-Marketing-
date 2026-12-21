import { useState } from "react";
import type { Kind } from "../bank/make";
import { BW } from "../bank/words";

/** An on/off switch: the input is the control, drawn by CSS. */
export const TOGGLE: Kind = {
  family: "switches",
  props: ["label*|string|names the setting",
    "checked*|boolean|whether it is on",
    "onChange*|function|called with the new state"],
  tune: ["label", "checked"],
  keyboard: ["Tab reaches it", "Space turns it on or off"],
  motion: "the knob travels; still when motion is reduced",
  render: (cls, l) => (
    <label className={`mfb-tg ${cls}`}>
      <input type="checkbox" role="switch" defaultChecked />
      <span>{BW[l]!.notify}</span>
    </label>),
};

/** A tick box. */
export const CHECK: Kind = {
  family: "tick-boxes",
  props: ["label*|string|names the choice",
    "checked*|boolean|whether it is ticked",
    "onChange*|function|called with the new state"],
  tune: ["label", "checked"],
  keyboard: ["Tab reaches it", "Space ticks or clears it"],
  motion: "the mark draws in; still when motion is reduced",
  render: (cls, l) => (
    <label className={`mfb-ck ${cls}`}>
      <input type="checkbox" defaultChecked />
      <span>{BW[l]!.saved}</span>
    </label>),
};

/** A round choice among a few. */
export const RADIO: Kind = {
  family: "choices",
  props: ["label*|string|names the group",
    "options*|list|value and label of each choice",
    "value*|string|the chosen one"],
  tune: ["options", "value"],
  keyboard: ["Tab enters the group", "Arrow keys move the choice"],
  motion: "the mark scales in; still when motion is reduced",
  render: (cls, l) => (
    <fieldset className={`mfb-rd ${cls}`}>
      <legend className="mf-sr">{BW[l]!.quiet}</legend>
      {["a", "b"].map((v) => (
        <label key={v}>
          <input type="radio" name={cls} defaultChecked={v === "a"} />
          <span>{v === "a" ? BW[l]!.book : BW[l]!.view}</span>
        </label>))}
    </fieldset>),
};

/** A text field with its label above. */
export const FIELD: Kind = {
  family: "fields",
  props: ["label*|string|names the field",
    "value*|string|what has been typed",
    "onChange*|function|called as the text changes"],
  tune: ["label"],
  keyboard: ["Tab reaches it", "Type to fill it"],
  motion: "the edge changes on focus; still when motion is reduced",
  render: (cls, l) => (
    <label className={`mfb-in ${cls}`}>
      <span>{BW[l]!.name}</span>
      <input type="text" autoComplete="off" />
    </label>),
};

function Seg({ cls, a, b, c }: { cls: string; a: string; b: string;
  c: string }) {
  const [on, set] = useState(0);
  return (
    <div role="group" aria-label={a} className={`mfb-sg ${cls}`}>
      {[a, b, c].map((t, i) => (
        <button key={t} type="button" aria-pressed={on === i}
          onClick={() => set(i)}>{t}</button>))}
    </div>);
}

/** A row of options of which one is on. */
export const SEGMENT: Kind = {
  family: "segments",
  props: ["label*|string|names the group",
    "options*|list|id and label of each option",
    "value*|string|the option that is on"],
  tune: ["options", "value"],
  keyboard: ["Tab moves option to option", "Enter or Space picks one"],
  motion: "the chosen option's fill eases in",
  render: (cls, l) => <Seg cls={cls} a={BW[l]!.book ?? ""}
    b={BW[l]!.view ?? ""} c={BW[l]!.read ?? ""} />,
};

/** A bar that shows how far along something is. */
export const PROGRESS: Kind = {
  family: "progress",
  props: ["label*|string|names what is progressing",
    "value*|number|how far along, 0 to 100"],
  tune: ["value"],
  keyboard: ["Not interactive; read out by name and value"],
  motion: "the bar grows to its value; still when motion is reduced",
  render: (cls, l) => (
    <div role="progressbar" aria-label={BW[l]!.load} aria-valuemin={0}
      aria-valuemax={100} aria-valuenow={64} className={`mfb-pg ${cls}`}
      style={{ "--v": "64%" } as React.CSSProperties}><i aria-hidden="true" />
    </div>),
};

/** A slider for one value. */
export const SLIDER: Kind = {
  family: "sliders",
  props: ["label*|string|names the value",
    "value*|number|the current value", "min|number|lowest",
    "max|number|highest"],
  tune: ["label", "min", "max"],
  keyboard: ["Tab reaches it", "Arrow keys change the value"],
  motion: "the thumb follows the value; still when motion is reduced",
  render: (cls, l) => (
    <label className={`mfb-sl ${cls}`}>
      <span className="mf-sr">{BW[l]!.quiet}</span>
      <input type="range" min={0} max={100} defaultValue={40} />
    </label>),
};
