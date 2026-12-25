// The refusals of `refuse.ts`, routed. A thing the bench cannot do is
// either refused in words (as before) or, where the host says another
// tool does it, answered with the name of that tool: the cut-out is
// made by the media package's matte tools (a still on the CPU, a film
// on RunPod when the host allows it), so `edit_try` points to them
// instead of saying no model is connected. Nothing is run from here.
import { NEEDS, NEVER, refuse, type Needs, type NotConnected } from "./refuse";

/** For a need, the name of the tool that the host has connected. */
export type Connected = Partial<Record<Needs, string>>;

export type UseTool = { ok: false; code: "use-tool"; kind: Needs;
  tool: string; message: string };

/** The answer for a need the agent asked of the bench. */
export function routeRefusal(kind: Needs, connected: Connected = {}):
NotConnected | UseTool {
  const tool = connected[kind];
  if (!tool || !NEEDS.includes(kind) || NEVER.includes(kind))
    return refuse(kind);
  return { ok: false, code: "use-tool", kind, tool,
    message: `This is not done in the edit bench; the host connected the `
      + `tool "${tool}" for it. Ask that tool, which checks its price, `
      + "the client's leave setting and its key before it sends." };
}
