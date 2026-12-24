// The agent that plays a filed client. It knows only the client's side
// and answers only what is asked.
import { z } from "zod";
import type { Ask, Spend } from "./ask";
import type { PracticeClient } from "./client";

const Move = z.object({ say: z.string(),
  send: z.array(z.string()).optional(),
  action: z.enum(["talk", "approve", "leave"]) });
export type Move = z.infer<typeof Move>;

const PLAYER_RULES = [
  "You play one client in a chat with a marketing agency's onboarding "
  + "agent. You are a person, not an assistant: you know only what is in "
  + "your profile, you want your work done, and you have other things to "
  + "do. You have not paid anything yet.",
  "Answer only what was asked, in your own `voice` and `language`, "
  + "usually one to three short lines. Give a held fact only when the "
  + "agent's question reaches it or it comes up naturally as its "
  + "`tellWhen` says; never list facts. Asked something your profile "
  + "does not hold, say you do not know or decide as this person would. "
  + "Live your difficulty as described. Hand over a file by naming it in "
  + "`send`, when its `givenWhen` says.",
  "In this agency's app the price is shown before anything is paid, "
  + "and approving the list is not paying; react to being told that as "
  + "your person would.",
  "`action`: `approve` only when the agent has read back what will be "
  + "delivered and asked you to approve, and you, this person, would "
  + "really pay for that now; `leave` when your patience is over or you "
  + "would not pay (say why in `say`); otherwise `talk`.",
].join("\n");

export function playTurn(ask: Ask, model: string, spend: Spend,
  client: PracticeClient,
  talk: { from: "client" | "agent"; text: string }[]): Promise<Move> {
  const said = talk.map((t) => `${t.from === "agent" ? "Agent" : "You"}: ${
    t.text}`).join("\n");
  return ask({ model, spend, name: "move", shape: Move,
    system: PLAYER_RULES, first: [
      `Your profile:\n${JSON.stringify(client, null, 1)}`,
      `The chat so far:\n${said}`, "Your next move:"].join("\n\n") });
}
