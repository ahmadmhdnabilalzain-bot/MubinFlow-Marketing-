import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Accordion, Breadcrumb, Checkbox, Input, MICRO_CSS, MICRO_SPECS,
  Pagination, Range, Selector, Stepper, Switch, Tooltip, microWords }
  from "../src";

const html = (n: React.ReactElement) => renderToStaticMarkup(n);

describe("markup", () => {
  it("switch is a labelled role=switch with state words per language", () => {
    const en = html(<Switch label="Alerts" defaultChecked />);
    expect(en).toContain('role="switch"');
    expect(en).toContain('aria-checked="true"');
    expect(en).toContain(">On<");
    const ar = html(<Switch lang="ar" label="تنبيهات" />);
    expect(ar).toContain('aria-checked="false"');
    expect(ar).toContain(microWords("ar").off);
  });
  it("tuning changes the output", () => {
    expect(html(<Switch label="x" tune={{ size: "lg" }} />))
      .toContain('data-size="lg"');
    expect(html(<Switch label="x" tune={{ showState: false }} />))
      .not.toContain(">Off<");
    expect(html(<Switch label="x" tune={{ ms: 9999 }} />))
      .toContain("--mu-ms:600ms");
  });
  it("checkbox keeps a real input inside its label", () => {
    const h = html(<Checkbox label="Terms" />);
    expect(h).toMatch(/<label[^>]*><input[^>]*type="checkbox"/);
  });
  it("range and stepper expose value and limits", () => {
    expect(html(<Range label="Budget" defaultValue={40} />))
      .toContain('type="range"');
    const s = html(<Stepper label="Guests" defaultValue={0} />);
    expect(s).toContain('role="spinbutton"');
    expect(s).toContain('aria-valuenow="0"');
    expect(s).toMatch(/disabled=""[^>]*>−/);
  });
  it("input links hint and error by id and marks invalid", () => {
    const h = html(<Input label="Mobile" hint="UAE number" error="Bad" />);
    expect(h).toContain('aria-invalid="true"');
    expect(h).toMatch(/aria-describedby="[^"]+-h [^"]+-e"/);
    expect(h).toContain('role="alert"');
  });
  it("selector is a fieldset of radios", () => {
    const h = html(<Selector label="Emirate" options={[
      { value: "a", label: "Dubai" }, { value: "b", label: "Sharjah" }]} />);
    expect(h).toContain("<fieldset");
    expect(h.match(/type="radio"/g)).toHaveLength(2);
  });
  it("pagination marks the current page and names its buttons", () => {
    const h = html(<Pagination total={9} defaultPage={3} lang="ar" />);
    expect(h).toContain('aria-current="page"');
    expect(h).toContain(microWords("ar").next);
  });
  it("breadcrumb ends on the current page, not a link", () => {
    const h = html(<Breadcrumb items={[{ label: "Home" },
      { label: "Services" }]} />);
    expect(h).toContain('aria-current="page">Services<');
    expect(h).toContain('<a href="#">Home</a>');
  });
  it("breadcrumb folds a long path behind one button", () => {
    const items = ["a", "b", "c", "d", "e", "f"].map((label) => ({ label }));
    const h = html(<Breadcrumb items={items} />);
    expect(h).toContain(microWords("en").showPath);
    expect(h).not.toContain(">c<");
  });
  it("accordion wires header and panel and hides closed ones", () => {
    const h = html(<Accordion items={[{ title: "A", body: "aa" },
      { title: "B", body: "bb" }]} />);
    expect(h).toContain('aria-expanded="true"');
    expect(h).toContain('aria-expanded="false"');
    expect(h).toMatch(/aria-controls="[^"]+"/);
    expect(h.match(/hidden=""/g)).toHaveLength(1);
  });
  it("tooltip describes its trigger with role=tooltip", () => {
    const h = html(<Tooltip trigger="ID" tip="Why" />);
    expect(h).toContain('role="tooltip"');
    expect(h).toMatch(/aria-describedby="([^"]+)".*id="\1"/);
  });
  it("every sample renders in both languages with no empty name", () => {
    for (const s of MICRO_SPECS) for (const lang of ["en", "ar"] as const) {
      const h = html(<s.Sample lang={lang} tune={{}} />);
      expect(h.length).toBeGreaterThan(40);
      expect(h).not.toContain("undefined");
    }
  });
});

describe("css rules", () => {
  it("uses logical properties, not left/right padding or margins", () => {
    expect(MICRO_CSS).not.toMatch(/(padding|margin)-(left|right)/);
    expect(MICRO_CSS.replace(/\[dir=rtl\][^}]*}/g, ""))
      .not.toMatch(/text-align:(left|right)/);
  });
  it("has a reduced-motion block that zeroes every duration", () => {
    expect(MICRO_CSS).toContain("prefers-reduced-motion:reduce");
    expect(MICRO_CSS).toMatch(/reduce\)\{[^@]*transition-duration:\.001ms/);
    expect(MICRO_CSS).toMatch(/animation-duration:\.001ms/);
  });
  it("moves only transform, opacity and colour", () => {
    const props = [...MICRO_CSS.matchAll(/transition:([^;}]+)/g)]
      .flatMap((m) => m[1]!.split(/,(?![^(]*\))/))
      .map((x) => x.trim().split(/\s+/)[0]!);
    const ok = new Set(["transform", "opacity", "background-color",
      "border-color", "visibility"]);
    expect(props.filter((p) => !ok.has(p))).toEqual([]);
  });
  it("sets a 44px minimum on every control class", () => {
    for (const c of [".mu-switch", ".mu-check", ".mu-opt", ".mu-btn",
      ".mu-icon", ".mu-input", ".mu-acc-head"]) {
      const rule = MICRO_CSS.match(new RegExp(`\\${c}\\{[^}]*\\}`))?.[0];
      expect(rule, c).toContain("min-block-size:44px");
    }
  });
  it("names no price", () => {
    expect(MICRO_CSS + html(<Switch label="x" />)).not.toMatch(/AED \d/);
  });
});
