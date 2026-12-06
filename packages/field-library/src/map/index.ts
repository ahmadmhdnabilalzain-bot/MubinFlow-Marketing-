import type { Leaf } from "../types";
import { FOOD } from "./food";
import { HEALTH } from "./health";
import { PROPERTY } from "./property-auto";
import { RETAIL } from "./retail";
import { SERVICES } from "./services";

export const LEAVES: Leaf[] = [
  ...FOOD, ...HEALTH, ...RETAIL, ...PROPERTY, ...SERVICES,
];

export function leafById(id: string): Leaf | undefined {
  return LEAVES.find((l) => l.id === id);
}

export function groups(): string[] {
  return [...new Set(LEAVES.map((l) => l.group))];
}
