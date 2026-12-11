// The goal check: run by the harness after every action, never shown
// to the visitor.
import type { Page } from "playwright-core";
import type { Goal, Post } from "./types";

const norm = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export async function reached(goal: Goal, page: Page, posts: Post[],
  visitor: string): Promise<boolean> {
  if (goal.kind === "url") return page.url().includes(goal.contains);
  if (goal.kind === "text") {
    const all = await page.evaluate(() => document.body.innerText);
    return norm(all).includes(norm(goal.contains));
  }
  return posts.some((p) => p.visitor === visitor
    && p.path === goal.path
    && Object.entries(goal.fields ?? {}).every(([k, v]) =>
      norm(p.fields[k] ?? "").includes(norm(v))));
}
