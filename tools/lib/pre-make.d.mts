export type Plan = { kind: string; madeBy?: string;
  checklist?: string[] | undefined;
  pieces?: unknown[];
  inputs?: { kind?: string; source?: string }[]; prompt?: string;
  order?: string };
export type Refusal = { rule: string; why: string };
export type GateConfig = Record<string, unknown>;
export function promptFaults(plan: Plan,
  cfg?: GateConfig): Refusal[];
export class PremakeRefusal extends Error { refusals: Refusal[]; }
export function config(root?: string): GateConfig;
export function injectGate(cfg: unknown): void;
export function openGate(): GateConfig;
export function premake(plan: Plan,
  o?: { config?: unknown; root?: string }): Refusal[];
export function assertPremake(plan: Plan,
  o?: { config?: unknown; root?: string }): void;
export function lastPremakeRefusal(): Refusal[] | null;
