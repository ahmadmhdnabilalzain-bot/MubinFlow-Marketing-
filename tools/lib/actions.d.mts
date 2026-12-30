export function documentActions(name: string,
  opts?: { judge?: boolean; root?: string }): string[];
export function judging(
  o?: { stepKind?: string; step?: string }): boolean;
export function isDocument(name: string, root?: string): boolean;
