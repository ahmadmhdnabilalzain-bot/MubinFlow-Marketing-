// A family: a folder of src/families/<id>/ that exports one of these.
import type { ComponentDef } from './component';
import type { JoinDef } from './join';
import type { MoveDef } from './camera';
import type { FinishDef } from './finish';

/** One rendered case of a component, in its own window of a fixture. */
export interface Case {
  name: string;
  component: string;
  props: Record<string, unknown>;
  /** Frame (local) at which everything is at rest. */
  rest: number;
  length: number;
  /** Component draws no ink (picture). */
  noInk?: boolean;
  /** Letters filled with the picture: contrast is not defined. */
  filled?: boolean;
  /** Laid out from the reading start, not centred. */
  start?: boolean;
}

export interface Family {
  id: string;
  title: string;
  components: readonly ComponentDef[];
  cases: readonly Case[];
  joins: readonly JoinDef[];
  moves: readonly MoveDef[];
  finishes: readonly FinishDef[];
}
