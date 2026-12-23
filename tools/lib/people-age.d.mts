export const MIN_AGE: number;
export function agesIn(text: string): number[];
export function youngWord(text: string): string | undefined;
export class AgeRefused extends Error {
  underAge: true;
  constructor(why: string);
}
export function adultsOnly(text: string): void;
export function removalOnly(text: string): boolean;
export function castAge(character: { sheet?: string; age?: number },
  scene?: string): number | null;
