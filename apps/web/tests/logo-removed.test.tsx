// The logo service makes seven things (LEDGER 5dj). An order stored
// before that may hold others: it still opens, and says so.
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Files } from "../src/app/client/logo/[order]/parts";
import { heldWords } from "../src/app/client/logo/[order]/words";
import type { LogoScreen } from "../src/server/logo-view-node";

const gone = ["logo/signage/sidra-fascia.pdf", "profile/profile-en.pdf",
  "forms/invoice-en.pdf"];
const kept = ["logo/svg/sidra.svg", "letterhead/letterhead-en.docx"];

describe("a stored order that holds a removed item", () => {
  it("lists it as no longer made, and the rest as before", () => {
    const v = { files: [...gone, ...kept], done: true, zip: false };
    const html = renderToStaticMarkup(<Files order="o" zip="/z"
      v={v as unknown as LogoScreen} w={heldWords("en")} />);
    const rows = [...html.matchAll(/<li[^>]*>(.*?)<\/li>/g)]
      .map((m) => m[1]!.replace(/<[^>]+>/g, ""));
    expect(rows).toEqual([
      ...gone.map((f) => `${f} (no longer made)`), ...kept]);
  });
});
