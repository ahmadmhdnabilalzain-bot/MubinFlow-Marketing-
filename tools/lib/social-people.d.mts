// Types of tools/lib/social-people.mjs for the packages' tests.
export const DRESS: Record<string, string>;
export const TAIL: string;
export type Character = { id: string; dress: string; sheet: string };
export function sceneFaults(scene: unknown): string[];
export function characterOf(brief: {
  business?: string; order?: string; dress?: string; person?: unknown;
  likeness?: unknown; photo?: unknown }):
  { ok: true; character: Character } | { ok: false; why: string };
export function peoplePrompt(i: { character: Character; scene: string;
  frame?: number }): { ok: true; prompt: string } | { ok: false;
  why: string };
export type Frame = { id: string; characterId: string; bytes: Uint8Array;
  standIn: boolean; costUsd: number; why?: string };
type Maker = (i: { prompt: string; ratio: string; refs?: {
  label: string; bytes: Uint8Array }[] }) => Promise<{ bytes: Uint8Array;
  costUsd?: number; standIn?: boolean }>;
export function makePeopleSet(i: { character: Character; scenes: string[];
  ratio?: string; make: Maker; edit: Maker }): Promise<
  { ok: true; character: Character; frames: Frame[] }
  | { ok: false; why: string }>;
export function falDoor(i: { job: string; dir: string; planId?: string;
  capUsd?: number; check?: unknown; http?: unknown; run?: unknown }):
  { make: Maker; edit: Maker };
