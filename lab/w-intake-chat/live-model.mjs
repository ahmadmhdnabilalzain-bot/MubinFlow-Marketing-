// The model calls of the live run, all through the metered gateway
// (tools/lib/usage.mjs): job INT-intake-chat, a cap in its order file,
// every call a line of usage.jsonl. The Gemini relay is the paid route
// this container has; there is no Anthropic key here.
import { gatedFetch, withUsage } from "../../tools/lib/usage.mjs";

const RELAY = "https://mf-gemini-relay.mubinflow.workers.dev/"
  + "generativelanguage.googleapis.com/v1beta/models";
export const JOB = "INT-intake-chat";
export const MODEL = "gemini-4-carbon";

/** A model call for `role`, as the chat's agent and a client persona
 * both need: system text and user text in, the reply text out. */
export function gatewayModel(root, role, step, model = MODEL) {
  return (system, user) => withUsage({ job: JOB, step, role, root },
    async () => {
      const r = await gatedFetch(`${RELAY}/${model}:generateContent`, {
        method: "POST", headers: { "content-type": "application/json",
          "user-agent": "mubinflow-marketing-review/1" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: user }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 4000,
            thinkingConfig: { thinkingBudget: 256 },
            ...(role === "client-onboarding"
              ? { responseMimeType: "application/json" } : {}) } }) });
      const j = await r.json();
      const t = j.candidates?.[0]?.content?.parts
        ?.map((p) => p.text ?? "").join("");
      if (!r.ok || !t) throw new Error(`model ${r.status}: `
        + JSON.stringify(j).slice(0, 300));
      return t;
    });
}
