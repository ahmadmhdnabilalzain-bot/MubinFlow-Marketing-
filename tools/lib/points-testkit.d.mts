// Types for the TypeScript tests that import this module.
export function pointedReply(task: string, reply: string): string;
export const ALL_POINTS: Record<string, unknown>;
export function pointsFor(kind: string): Record<string, unknown>;
export function pointed<T>(move: string, reply: T): T;
export function pointedSeats<T extends object>(seats: T): T;
export function pointsLine(kind: string): string;
export function pointedText(text: string): string;
export function pointedRead<T>(read: T): T;
export function pointedCap<T>(seat: T): T;
