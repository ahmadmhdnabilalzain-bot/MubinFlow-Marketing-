// The terms and the privacy notice: files the owner supplies, read
// with their version. A placeholder says so on screen until the owner
// replaces the file. An acceptance is a version and a time.
import { readFileSync } from "node:fs";
import path from "node:path";

export type Text = {
  id: "terms" | "privacy"; version: string; placeholder: boolean;
  title: string; body: string;
};

const HEAD = /^Version:\s*(\S+)\s*\n(?:Status:\s*(\S+)\s*\n)?/;

/** Reads one text file: `Version:` and `Status:` lines, then the
 * title line, then the body. `Status: placeholder` marks a file the
 * owner has not yet supplied. */
export function readText(id: Text["id"], file: string): Text {
  const raw = readFileSync(file, "utf8");
  const m = HEAD.exec(raw);
  const rest = (m ? raw.slice(m[0].length) : raw).trim();
  const [first = "", ...more] = rest.split("\n");
  return { id, version: m?.[1] ?? "unversioned",
    placeholder: m?.[2] !== "supplied",
    title: first.replace(/^#\s*/, ""), body: more.join("\n").trim() };
}

/** Both texts from a folder holding `terms.md` and `privacy.md`. */
export function loadTexts(folder: string): Record<Text["id"], Text> {
  return { terms: readText("terms", path.join(folder, "terms.md")),
    privacy: readText("privacy", path.join(folder, "privacy.md")) };
}

/** What a person accepted: both versions, and when. */
export type Acceptance = {
  terms: string; privacy: string; at: string;
};
