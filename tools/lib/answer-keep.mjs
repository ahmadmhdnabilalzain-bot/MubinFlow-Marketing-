// What a call wrote back, kept beside its usage line as
// answers/<callId>.txt: without it no record can show that a file the
// call carried was used.
import fs from "node:fs";
import path from "node:path";

export function keepAnswer(dir, callId, text) {
  fs.mkdirSync(path.join(dir, "answers"), { recursive: true });
  fs.writeFileSync(path.join(dir, "answers", `${callId}.txt`), text);
}
