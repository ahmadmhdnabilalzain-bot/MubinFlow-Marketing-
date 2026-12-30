// The button of a delivery names what is downloaded: a content order's
// posts are never called the client's website.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Thread } from "../src/components/client/thread";
import { buildThread } from "../src/lib/thread";
import en from "../src/messages/en.json";

const t = { kind: {}, from: {}, open: "Open", fresh: "New",
  download: { website: en.me.thread.download,
    files: en.me.messages.download },
  meta: (n: string) => n, job: (j: string) => j };
const page = (of: "website" | "files") => renderToStaticMarkup(<Thread
  lang="en" t={t} entries={buildThread({ intake: null, adjust: [],
    notices: [], messages: [{ id: "m1", job: "o1", reason: "delivery",
      text: { en: "Ready.", ar: "Ready." }, delivery: "o1/v1",
      at: "2026-12-10T09:00:00Z", direction: "out", read: true }],
    deliveries: [{ job: "o1", version: 1, name: "o1-content.zip",
      bytes: 900, sha256: "a".repeat(64), of }] })} />);

describe("the download button of a delivery", () => {
  it("says files for a content order", () => {
    expect(page("files")).toContain("Download your files");
    expect(page("files")).not.toContain("website");
  });
  it("says website for a website", () => {
    expect(page("website")).toContain("Download your website");
  });
});
