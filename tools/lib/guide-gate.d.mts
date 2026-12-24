export function guideRefusal(model: string, o?: { today?: Date;
  records?: unknown[]; pending?: Record<string, string>;
  models?: { id: string; kind: string }[] }): string | null;
export function standInRecords(on: boolean): void;
export function paidRefusal(model: string,
  o?: Parameters<typeof guideRefusal>[1]): string | null;
