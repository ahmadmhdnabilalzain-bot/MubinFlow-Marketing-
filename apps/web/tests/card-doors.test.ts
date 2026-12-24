// Every box a client types words into has a door that looks for a card
// number. A new box fails here until it is listed with its door.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const WEB = "apps/web/src/";
const SVC = "packages/marketing/src/marketing/services/";

/** A page with text boxes: how many, and where each word is looked at. */
const BOXES: Record<string, [number, string[]]> = {
  "components/client/piece-review.tsx": [1, [SVC + "revisions.ts"]],
  "components/client/profile-view.tsx": [1,
    [WEB + "app/client/profile/actions.ts"]],
  "components/client/profile-line.tsx": [1,
    [WEB + "app/client/profile/actions.ts"]],
  // the one box of every chat (5bz): the desk looks before it keeps a
  // word, and each chat's own door looks again
  "components/client/talk-composer.tsx": [1,
    [WEB + "server/chat-desk-post.ts", WEB + "server/change-guard.ts",
      SVC + "intake-chat.ts", SVC + "adjust-chat.ts",
      SVC + "concept-chat.ts", SVC + "combo-chat.ts"]],
  "components/client/talk-files.tsx": [1,
    [WEB + "server/chat-desk-post.ts", SVC + "intake-chat.ts"]],
  "components/client/job-cards.tsx": [1, [WEB + "server/change-guard.ts"]],
  "components/client/direction-pick.tsx": [1,
    [WEB + "server/social-view.ts"]],
  "components/client/month-plan.tsx": [1, [WEB + "server/social-view.ts"]],
  "components/client/month-view.tsx": [1, [WEB + "server/social-view.ts"]],
  "components/client/site-documents.tsx": [1,
    [WEB + "server/client-docs.ts"]],
  "components/client/help-widget.tsx": [1, [SVC + "help-ticket.ts"]],
  "components/join/talent-form.tsx": [1, [WEB + "app/join/actions.ts"]],
  "app/support/form.tsx": [1, [SVC + "support-entry.ts"]],
  "app/client/job/[job]/concepts/page.tsx": [2,
    [WEB + "server/data/mine-concepts.ts"]],
  "app/client/logo/[order]/parts.tsx": [1,
    [WEB + "server/logo-view.ts"]],
  "app/client/chat/page.tsx": [2,
    [SVC + "intake-chat.ts", SVC + "adjust-chat.ts",
      WEB + "server/open-question.ts"]],
  "app/ads-preview/[order]/[plan]/page.tsx": [1,
    [WEB + "app/ads-preview/[order]/[plan]/actions.ts"]],
  "app/ads-preview/[order]/[plan]/words.tsx": [3,
    [WEB + "app/ads-preview/[order]/[plan]/actions.ts"]],
  "app/ads-preview/[order]/[plan]/cause-form.tsx": [1,
    [WEB + "app/ads-preview/[order]/[plan]/actions.ts"]],
};
/** Not a client's words: the team's, the owner's, a shared part, a
 * sample screen that sends nothing. */
const NOT_CLIENT = new Set(["components/team/item.tsx",
  "components/app/input.tsx", "components/client/form.tsx",
  "app/decide/support/page.tsx", "app/gallery/live.tsx",
  "app/gallery/page.tsx"]);

const walk = (d: string): string[] => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const src = join(ROOT, WEB);
const found = walk(src).filter((f) => f.endsWith(".tsx")).flatMap((f) => {
  const n = readFileSync(f, "utf8").match(/<(Textarea|textarea)\b/g)?.length;
  const name = relative(src, f);
  return n && !NOT_CLIENT.has(name) ? [[name, n] as const] : [];
});

describe("every client text box has the card check", () => {
  it("lists every box", () => {
    expect(Object.fromEntries(found)).toEqual(Object.fromEntries(
      Object.entries(BOXES).map(([k, [n]]) => [k, n])));
  });
  it("looks for a card at each door", () => {
    const bare = Object.values(BOXES).flatMap(([, doors]) => doors)
      .filter((d) => !/marketingCardRefusal\(/.test(
        readFileSync(join(ROOT, d), "utf8")));
    expect(bare).toEqual([]);
  });
});
