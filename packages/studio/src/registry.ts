// Every component, join, camera move and finish kind, by id, read
// from the families. A kind a family does not list is not in the
// catalogue: list it when its rendered tests exist.
import type { ComponentDef } from './component';
import type { JoinDef } from './join';
import type { MoveDef } from './camera';
import type { FinishDef } from './finish';
import type { Case } from './family';
import { FAMILIES } from './families';

const byId = <T extends { meta: { id: string } }>(list: readonly T[]) =>
  Object.fromEntries(list.map((c) => [c.meta.id, c])) as Readonly<
    Record<string, T>>;

export const COMPONENT_LIST: readonly ComponentDef[] =
  FAMILIES.flatMap((f) => f.components);
export const JOIN_LIST: readonly JoinDef[] =
  FAMILIES.flatMap((f) => f.joins);
export const MOVE_LIST: readonly MoveDef[] =
  FAMILIES.flatMap((f) => f.moves);
export const FINISH_LIST: readonly FinishDef[] =
  FAMILIES.flatMap((f) => f.finishes);
export const CASE_LIST: readonly Case[] = FAMILIES.flatMap((f) => f.cases);

export const COMPONENTS = byId(COMPONENT_LIST);
export const JOINS = byId(JOIN_LIST);
export const MOVES = byId(MOVE_LIST);
export const FINISHES = byId(FINISH_LIST);

/** A kind by an id that comes from a composition: undefined for any id
 * that is not one of its own keys, so "toString" and the like are
 * unknown instead of resolving to an inherited member. */
const own = <T>(table: Readonly<Record<string, T>>, id: string) =>
  (Object.hasOwn(table, id) ? table[id] : undefined);

export const componentOf = (id: string): ComponentDef | undefined =>
  own(COMPONENTS, id);
export const joinOf = (id: string): JoinDef | undefined => own(JOINS, id);
export const moveOf = (id: string): MoveDef | undefined => own(MOVES, id);
export const finishOf = (id: string): FinishDef | undefined =>
  own(FINISHES, id);
