import type { ClientRecord, Print } from "./client-memory-hooks.mjs";
export const RECORD_FILE: string;
export const SUMMARY_MONTHS: number;
export const SUMMARY_TOKENS: number;
export function tokensOf(s: string): number;
export function readRecord(dir: string): ClientRecord;
export function writeRecord(dir: string, record: ClientRecord): void;
export function pieceProblems(p: unknown): string[];
export function addPiece(record: ClientRecord, piece: Print): ClientRecord;
export function attachResults(record: ClientRecord, id: string,
  results: { period: string; impressions?: number;
    metrics: Record<string, number> }): ClientRecord;
export function windowOf(record: ClientRecord, now: string,
  months?: number): ClientRecord;
export function pieceLine(p: Print): string;
export function summaryText(record: ClientRecord, now: string,
  o?: Record<string, unknown>): string;
export function setChannelFigures(record: ClientRecord, period: string,
  channel: string, metrics: Record<string, number>): ClientRecord;
