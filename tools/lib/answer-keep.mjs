// What a call wrote back, kept beside its usage line: without it no
// record can show that a file the call carried was used. The folder is
// ignored by git (.gitignore): the repository is public.
import fs from "node:fs";
import path from "node:path";

export const ANSWERS = "answers.private";

export function keepAnswer(dir, callId, text) {
  fs.mkdirSync(path.join(dir, ANSWERS), { recursive: true });
  fs.writeFileSync(path.join(dir, ANSWERS, `${callId}.txt`), text);
}
