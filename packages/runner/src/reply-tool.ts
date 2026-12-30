// What a run hands back by its one tool. A tool that carries the client's
// words (`say`) may be given them again by a mend (`again`): only the
// words change, the rest of the call was received once.
import type { SessionTool, ToolReply } from "./types";

export function replyBox(tool: SessionTool) {
  const speaks = "say" in ((tool.inputSchema as { properties?: object })
    .properties ?? {});
  let got: unknown;
  const told = (text: string): ToolReply => ({ text, images: [] });
  return { speaks, value: () => got,
    receive(input: unknown, again = false): ToolReply {
      if (got === undefined) {
        got = input;
        return told("Received.");
      }
      const say = (input as { say?: unknown } | null)?.say;
      if (!again || !speaks || typeof say !== "string") {
        return told("Already received.");
      }
      got = { ...got as object, say };
      return told("Received.");
    } };
}
