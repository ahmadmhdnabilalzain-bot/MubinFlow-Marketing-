// Types of the search's health answer (tools/lib/search-health.mjs).
export function searchHealth(root: string): { ok: boolean; note: string };
export function checkModels(): string;
