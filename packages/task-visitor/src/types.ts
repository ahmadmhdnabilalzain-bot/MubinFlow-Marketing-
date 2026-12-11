// Shapes shared by the visitor, the goal check and the panel.
import { z } from "zod";

/** The one action a visitor may answer with, in a fixed shape. */
export const ActionSchema = z.discriminatedUnion("do", [
  z.strictObject({ do: z.literal("click"), control: z.string().min(1) }),
  z.strictObject({ do: z.literal("type"), field: z.string().min(1),
    text: z.string().max(500), submit: z.boolean().optional() }),
  z.strictObject({ do: z.literal("scroll"),
    direction: z.enum(["down", "up"]) }),
  z.strictObject({ do: z.literal("give_up"),
    reason: z.string().min(1).max(500) }),
]);
export type Action = z.infer<typeof ActionSchema>;

/** The goal state, checked by the harness; the visitor never sees it. */
export type Goal =
  | { kind: "url"; contains: string }
  | { kind: "text"; contains: string }
  | { kind: "form"; path: string; fields?: Record<string, string> };

export type Task = { words: string; goal: Goal; startPath?: string };

/** One form sent to the local fixture, kept by visitor. */
export type Post = { visitor: string; path: string;
  fields: Record<string, string> };

/** One control a visitor can see: its role and visible name. */
export type Control = { index: number; role: string; name: string;
  value: string; disabled: boolean };

export type Seen = { url: string; title: string; text: string;
  controls: Control[] };

export type Step = { n: number; action: unknown; ok: boolean;
  note: string; url: string; wrong: boolean; ms: number };

export type Stall = { step: number; url: string; reason: string;
  lastAction: unknown };

export type VisitorResult = { id: string; passed: boolean; steps: number;
  wrongTurns: number; ms: number; ended: "goal" | "gave-up" | "limit"
  | "stopped" | "error"; log: Step[]; stall?: Stall; costMicros: number };

export type PanelResult = { passed: boolean; passes: number; n: number;
  passLine: number; medianSteps: number; medianMs: number;
  wrongTurns: number; stalls: Stall[]; visitors: VisitorResult[] };
