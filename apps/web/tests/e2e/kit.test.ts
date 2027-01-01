// The shared read of a page's main part waits for the page itself, never
// its loading skeleton, in English and in Arabic.
import { afterAll, beforeAll, expect, it } from "vitest";
import en from "../../src/messages/en.json";
import ar from "../../src/messages/ar.json";
import { chromium, mainText } from "./kit";

let browser: Awaited<ReturnType<typeof chromium.launch>>;
beforeAll(async () => { browser = await chromium.launch(); }, 120_000);
afterAll(async () => { await browser?.close(); });

// the skeleton as components/states/skeleton.tsx draws it, then the page
const streamed = (label: string) => `<main><div role="status"
  aria-busy="true"><span>${label}</span></div></main><script>
  setTimeout(() => { document.querySelector("main").innerHTML =
    "<h1>Your account</h1>"; }, 1500);</script>`;

it.each([en, ar].map((m) => [m.states.loading]))(
  "waits past the skeleton that says %s", async (label) => {
    const p = await browser.newPage();
    await p.setContent(streamed(label));
    expect(await mainText(p)).toContain("Your account");
    await p.close();
  });
