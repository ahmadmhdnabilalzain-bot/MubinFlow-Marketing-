// Every component, by id. A component not listed here is not in the
// catalogue: add it when its rendered tests exist.
import type { ComponentDef } from './component';
import { caption } from './components/caption';
import { counter } from './components/counter';
import { endCard } from './components/endcard';
import { factList } from './components/factlist';
import { glow } from './components/glow';
import { headline } from './components/headline';
import { highlight } from './components/highlight';
import { kineticLine } from './components/kinetic';
import { lowerThird } from './components/lowerthird';
import { overlay } from './components/overlay';
import { pair } from './components/pair';
import { picture } from './components/picture';
import { textMask } from './components/textmask';

const LIST: ComponentDef[] = [
  headline, kineticLine, highlight, counter, pair, caption, factList,
  lowerThird,
  textMask, picture, overlay, glow, endCard,
];

export const COMPONENTS: Readonly<Record<string, ComponentDef>> =
  Object.fromEntries(LIST.map((c) => [c.meta.id, c]));

/** The component with this id; undefined for any id that is not one of
 * its own keys, so "toString" and the like are unknown. */
export const componentOf = (id: string): ComponentDef | undefined =>
  Object.hasOwn(COMPONENTS, id) ? COMPONENTS[id] : undefined;

export const COMPONENT_LIST: readonly ComponentDef[] = LIST;
