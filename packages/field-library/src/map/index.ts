import type { Leaf } from "../types";
import { FOOD } from "./food";
import { HEALTH } from "./health";
import { KINDS } from "./kinds";
import { PROPERTY } from "./property-auto";
import { RETAIL } from "./retail";
import { SERVICES } from "./services";
import { withSiblings } from "./siblings";

export const LEAVES: Leaf[] = withSiblings([
  ...FOOD, ...KINDS, ...HEALTH, ...RETAIL, ...PROPERTY, ...SERVICES,
]);

export function leafById(id: string): Leaf | undefined {
  return LEAVES.find((l) => l.id === id);
}

export function groups(): string[] {
  return [...new Set(LEAVES.map((l) => l.group))];
}
