export function bannedOf(film: object, extra?: string[]): string[];
export function recordFaults(text: string, banned: string[]): string[];
export function filmRecords(a: object):
  { files: string[]; error?: string };
