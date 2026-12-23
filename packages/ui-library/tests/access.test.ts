// The shared access check over every component, and the proof that it
// fails: one broken block for each rule (W-WAVE1, motion).
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium, type Browser } from "playwright-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { accessProblems } from "../src/elements/check";
import { buildGallery } from "../scripts/build-gallery";
import { chromiumPath } from "./harness";

let browser: Browser;
beforeAll(async () => {
  browser = await chromium.launch({ executablePath: chromiumPath(),
    args: ["--no-sandbox"] });
});
afterAll(async () => { await browser?.close(); });

const block = (id: string, html: string) =>
  `<section data-spec="${id}"><div data-sample>${html}</div></section>`;
const PAGE = `<!doctype html><meta charset="utf-8"><style>
button{outline:none} button:focus-visible{box-shadow:0 0 0 3px red;
outline:none} .good:focus-visible{outline:3px solid red} .good{font:inherit}
.clip{height:20px;overflow:hidden;width:8rem;font-size:1rem}
.small{font-size:12px} .spin{animation:s 1s linear infinite;width:40px}
@keyframes s{to{transform:rotate(1turn)}}</style>
<script>document.documentElement.dir =
/lang=ar/.test(location.search) ? "rtl" : "ltr";</script>
${block("fine", '<button class="good">Fine</button>')}
${block("shadow-ring", "<button>Ring</button>")}
${block("clipped", '<div class="clip">one two three</div>')}
${block("fixed-size", '<p class="small">stays small</p>')}
${block("mouse-only", '<div style="cursor:pointer">tap</div>')}
${block("wrong-way", '<p style="direction:ltr">نص</p>')}
${block("never-still", '<p id="tick">0</p>')}
${block("no-pause", '<div class="spin">o</div>')}
<script>setInterval(() => { const t = document.getElementById("tick");
t.textContent = String(+t.textContent + 1); }, 200);</script>`;

describe("the access check can fail", () => {
  it("names each broken block and passes the sound one",
    { timeout: 120000 }, async () => {
      const file = join(mkdtempSync(join(tmpdir(), "mf-acc-")), "i.html");
      writeFileSync(file, PAGE);
      const found = await accessProblems(browser, `file://${file}`);
      const says = (id: string) => (found[id] ?? []).join(" | ");
      expect(found["fine"]).toBeUndefined();
      expect(says("shadow-ring")).toContain("no ring in forced colours");
      expect(says("clipped")).toContain("text is cut off");
      expect(says("fixed-size")).toContain("text does not grow");
      expect(says("mouse-only")).toContain("pointer only");
      expect(says("wrong-way")).toContain("left to right");
      expect(says("never-still")).toContain("still mode: it still moves");
      expect(says("no-pause")).toContain("with no pause");
    });
});

describe("every component", () => {
  it("passes the access check", { timeout: 300000 }, async () => {
    const file = await buildGallery(mkdtempSync(join(tmpdir(), "mf-gal-")));
    for (const width of [390, 1280]) {
      expect(await accessProblems(browser, `file://${file}`, width),
        `${width}px`).toEqual({});
    }
  });
});
