export function openRows(orderFile: string, job?: string): { order: string;
  matter: string; why: string; at: string;
  since?: string }[];

export function orderRows(orderFile: string, job?: string): { order: string;
  matter: string; why: string; at: string; to: string }[];
