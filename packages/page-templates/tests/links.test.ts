// Every in-page link of a rendered template has somewhere to go.
import { describe, expect, it } from "vitest";
import { MARKETING_TEMPLATES, marketingTemplateRender }
  from "../src/index";

const links = (body: string) => [...body.matchAll(/href="#([^"]*)"/g)]
  .map((m) => m[1]!);

describe("in-page links", () => {
  it("go to something on the page, in both languages", () => {
    for (const { id } of MARKETING_TEMPLATES) {
      for (const lang of ["en", "ar"]) {
        const { body } = marketingTemplateRender(id,
          { preview: true, settings: { lang } });
        for (const to of links(body)) {
          expect(body, `${id} ${lang} #${to}`).toContain(`id="${to}"`);
        }
        expect(body).not.toMatch(/<nav[^>]*><\/nav>/);
      }
    }
  });
});
