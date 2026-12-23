// The app design language (docs/standards/app-design.md): base
// components render the right roles, names and states, and the token
// file keeps its promises (AA contrast, reduced motion, no stray px).
import { readFileSync } from "node:fs";
import { prerender } from "react-dom/static";
import { describe, expect, it } from "vitest";
import { Avatar, Button, Field, Input, initials, Skeleton, Status,
  Stepper, Timeline } from "../src/components/app";

const html = async (el: React.ReactElement) => {
  const { prelude } = await prerender(el);
  return new Response(prelude).text();
};
const css = readFileSync("src/styles/app-tokens.css", "utf8");

describe("app components", () => {
  it("a loading button is busy, not just disabled-looking", async () => {
    const h = await html(<Button loading>Send</Button>);
    expect(h).toContain('aria-busy="true"');
  });
  it("a field wires label, hint and error to the control", async () => {
    const h = await html(<Field id="x" label="Name" error="Required">
      <Input /></Field>);
    expect(h).toContain('for="x"');
    expect(h).toContain('aria-invalid="true"');
    expect(h).toContain('aria-describedby="x-note"');
    expect(h).toContain('role="alert"');
  });
  it("status is a dot and a word", async () => {
    const h = await html(<Status tone="ok">Delivered</Status>);
    expect(h).toContain("Delivered");
    expect(h).toContain('aria-hidden="true"');
  });
  it("the stepper marks the current step and says it aloud", async () => {
    const h = await html(<Stepper doneLabel="done" currentLabel="now"
      steps={[{ id: "a", title: "A", state: "done" },
        { id: "b", title: "B", state: "current" }]} />);
    expect(h).toContain('aria-current="step"');
    expect(h).toContain("(now)");
  });
  it("a timeline time is isolated for right-to-left text", async () => {
    const h = await html(<Timeline items={[{ id: "a",
      time: "20 Dec, 09:30", title: "T" }]} />);
    expect(h).toContain("<bdi>");
  });
  it("initials work for Latin and Arabic names", () => {
    expect(initials("Aisha Rahman")).toBe("AR");
    expect(initials("نورة العلي")).toBe("ن");
    expect(initials("")).toBe("");
  });
  it("an avatar and a skeleton name or hide themselves", async () => {
    expect(await html(<Avatar name="Omar" />)).toContain('aria-label="Omar"');
    expect(await html(<Skeleton />)).toContain('aria-hidden="true"');
  });
});

describe("app tokens", () => {
  it("motion durations drop to zero when motion is reduced", () => {
    expect(css).toMatch(
      /reduced-motion: reduce\) \{\s*:root \{ --app-dur-fast: 0ms/);
  });
  it("Arabic text has its own scale and no tracking", () => {
    expect(css).toContain('html[lang="ar"] .app-t-body');
    expect(css).toMatch(
      /html\[lang="ar"\] :is\([^)]*\) \{ letter-spacing: 0/);
  });
  it("every colour is the palette or a tint of it (oklch only)", () => {
    // any other colour form, anywhere in a token's value
    const bad = css.match(
      /--app-[a-z0-9-]+:[^;]*(#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb)\()/gi);
    expect(bad).toBeNull();
    expect(css).toMatch(/--app-[a-z0-9-]+:[^;]*oklch\(/);
  });
});
