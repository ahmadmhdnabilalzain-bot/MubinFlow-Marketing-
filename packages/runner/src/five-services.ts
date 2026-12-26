// What the agency does, said to every agent that reads a client's own
// words: the five services by their own names, from the one map. No
// list of what it does not do.
import { readFileSync } from "node:fs";
import path from "node:path";

type Map = { services: { name: { en: string }; launch: boolean }[] };

export function fiveServicesRule(root: string): string {
  const map = JSON.parse(readFileSync(
    path.join(root, "org", "service-chats.json"), "utf8")) as Map;
  const names = map.services.filter((s) => s.launch)
    .map((s) => `- ${s.name.en}`);
  return ["## What we do", "", "We do these and nothing else:",
    ...names, "", "If the client asks for work none of them covers, "
    + "tell them in one plain sentence, in their language: \"That is "
    + "not something we do.\" Do not write it into the brief, the "
    + "answers, a request or a point. A real question, fact or change "
    + "in the same message goes on as usual. When in doubt it is not "
    + "outside.", ""].join("\n");
}
