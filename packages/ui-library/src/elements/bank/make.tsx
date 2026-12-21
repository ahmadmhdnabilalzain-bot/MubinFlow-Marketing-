// The bank: families of small, CSS-driven elements built from one
// table each. A row names an element; its kind gives the markup and
// the knobs; the look lives in the unit's own CSS under .mfb-<id>.
import type { ReactElement } from "react";
import type { MarketingLang } from "../../theme";
import type { KitMood, KitSpec } from "../kit";

/** [id, name, moods (comma list), summary, motion (optional)]. */
export type Row = [string, string, string, string, string?];

export type Kind = {
  family: string;
  props: string[];
  tune: string[];
  keyboard: string[];
  motion: string;
  /** The markup of one element; `cls` is its class list. */
  render: (cls: string, l: MarketingLang) => ReactElement;
};

const stage = (c: ReactElement): ReactElement =>
  <div className="mfb-stage">{c}</div>;

/** Turns a table of rows into the specs the check runner knows. */
export function bank(kind: Kind, rows: Row[]): KitSpec[] {
  return rows.map(([id, name, mood, summary, motion]) => ({
    id, name, family: kind.family, mood: mood.split(",") as KitMood[],
    summary, props: kind.props, tune: kind.tune, keyboard: kind.keyboard,
    motion: motion ?? kind.motion,
    sample: (l: MarketingLang) => stage(kind.render(`mfb-${id}`, l)),
  }));
}
