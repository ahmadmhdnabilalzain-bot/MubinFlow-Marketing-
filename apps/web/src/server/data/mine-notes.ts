// The intake's free text holds three things the application writes:
const ANSWER = /^Answer ([a-zA-Z0-9_.-]{1,120}): (.*)$/;

export type Notes = { where: string; answers: Record<string, string>;
  notes: string };

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export function parseNotes(text: string): Notes {
  const answers: Record<string, string> = {};
  let where = "";
  const rest: string[] = [];
  for (const line of text.split("\n")) {
    const w = /^Where: (.*)$/.exec(line);
    const a = ANSWER.exec(line);
    if (w) where = w[1] ?? "";
    else if (a) answers[a[1]!] = a[2] ?? "";
    else rest.push(line);
  }
  return { where, answers, notes: rest.join("\n").trim() };
}

export function composeNotes(n: Notes): string {
  const lines = Object.entries(n.answers)
    .filter(([, v]) => oneLine(v) !== "")
    .map(([k, v]) => `Answer ${k}: ${oneLine(v)}`);
  return [n.notes.trim(), ...(n.where ? [`Where: ${n.where}`] : []),
    ...lines].filter((l) => l !== "").join("\n");
}
