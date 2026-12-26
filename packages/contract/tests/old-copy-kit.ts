// The invented website copy of the fixtures turned back into the old
// two-language shape, as a record stored before text was held by language
// code (LEDGER 5bf).
import { loadFixture } from "./marketing-fixture";

const change = (language: string, from: string, to: string) =>
  ({ page: "/", language, from, to, names: ["payroll"] });

export function oldCopy(): { envelope: Record<string, any>;
  body: Record<string, any> } {
  const { envelope, body } = loadFixture("website-copy");
  const pages = body.pages.map(({ text, ...page }: any) => ({ ...page,
    english: text.en.body, arabic: text.ar.body,
    seo: { titleEn: text.en.seoTitle, titleAr: text.ar.seoTitle,
      descriptionEn: text.en.seoDescription,
      descriptionAr: text.ar.seoDescription } }));
  // a stored record names its client by id
  return { envelope: { ...envelope, client: "bayan-bookkeeping" },
    body: { ...body, pages, legalChanges: [
    change("english", "We run your payroll.", "We keep your books."),
    change("arabic", "ندير رواتبكم.", "نمسك دفاتركم.")] } };
}
