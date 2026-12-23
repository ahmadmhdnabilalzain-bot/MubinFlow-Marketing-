import { useState } from "react";
import type { Kind } from "../bank/make";
import { BW } from "../bank/words";

/** A button: the label, and a drawn arrow or mark some looks reveal. */
export const BUTTON: Kind = {
  family: "button-looks",
  props: ["label*|string|the action, named",
    "onPress*|function|what happens when it is pressed",
    "busy|boolean|shows the working state"],
  tune: ["label"],
  keyboard: ["Tab reaches it", "Enter or Space presses it"],
  motion: "the look changes on hover and focus; still when motion is "
    + "reduced",
  render: (cls, l) => (
    <button type="button" className={`mfb-btn ${cls}`}
      {...(cls.endsWith("btn-busy") ? { "aria-busy": true } : {})}>
      <span data-t={BW[l]!.book}>{BW[l]!.book}</span>
      <i aria-hidden="true" />
    </button>),
};

/** A text link whose hover look is the element. */
export const LINK: Kind = {
  family: "links",
  props: ["label*|string|the link's words, naming where it goes",
    "href*|string|where it goes"],
  tune: ["label"],
  keyboard: ["Tab reaches it", "Enter follows it"],
  motion: "the mark draws on hover and focus; still when motion is "
    + "reduced",
  render: (cls, l) => (
    <a href="#work" className={`mfb-lnk ${cls}`}>
      <span data-t={BW[l]!.view}>{BW[l]!.view}</span>
      <i aria-hidden="true" />
    </a>),
};

function Chip({ cls, label }: { cls: string; label: string }) {
  const [on, set] = useState(true);
  return (
    <button type="button" className={`mfb-chip ${cls}`} aria-pressed={on}
      onClick={() => set(!on)}>
      <i aria-hidden="true" /><span>{label}</span>
    </button>);
}

/** A filter chip that can be on or off. */
export const CHIP: Kind = {
  family: "chip-looks",
  props: ["label*|string|the filter's name",
    "pressed*|boolean|whether the filter is on",
    "onChange*|function|called with the new state"],
  tune: ["label", "pressed"],
  keyboard: ["Tab reaches it", "Enter or Space turns it on or off"],
  motion: "the fill eases in when the chip turns on",
  render: (cls, l) => <Chip cls={cls} label={BW[l]!.view ?? ""} />,
};
