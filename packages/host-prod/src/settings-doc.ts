// docs/deploy/settings.md, written from the settings list:
//   pnpm --filter @payroll/marketing-host-prod exec tsx \
//     src/settings-doc.ts
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { SETTINGS, type Need } from "./settings-list";

const HEAD = `# Settings of the production host

Written from \`packages/host-prod/src/settings-list.ts\`; change that list,
not this file. The host prints one message at start naming every setting
that is not there. Values are never written in the repository, a log or
a message. Paths are absolute: the commands run in the package's folder.
Each secret the configuration names adds one optional variable of its
own (its value); the part that uses it is "not connected" without it.
`;

const TITLES: Record<Need, string> = {
  always: "Required", production: "Required in production",
  optional: "Optional" };

/** Text folded to lines of at most `width`, later ones indented. */
function fold(text: string, width = 78): string {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    if (line && line.length + word.length + 1 > width) {
      lines.push(line);
      line = `  ${word}`;
    } else line = line ? `${line} ${word}` : word;
  }
  return [...lines, line].join("\n");
}

export function renderSettingsDoc(): string {
  const parts = (Object.keys(TITLES) as Need[]).map((need) =>
    `\n## ${TITLES[need]}\n\n` + SETTINGS.filter((s) => s.need === need)
      .map((s) => fold(`- \`${s.name}\`: ${s.what}. Without it: ${s.off}.`))
      .join("\n") + "\n");
  return HEAD + parts.join("");
}

export const DOC = fileURLToPath(new URL(
  "../../../docs/deploy/settings.md", import.meta.url));

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  fs.writeFileSync(DOC, renderSettingsDoc());
}
