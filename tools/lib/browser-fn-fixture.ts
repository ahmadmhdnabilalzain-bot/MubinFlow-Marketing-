// Fixture of am-38: a function run in a browser page. Under tsx
// (esbuild keepNames) the inner named arrow is wrapped in a `__name`
// helper call, which a page does not have unless the shim gives it.

/** Runs in the page: the title and the number of sections. */
export function readPage(): string {
  const count = (s: string) => document.querySelectorAll(s).length;
  return `${document.title}:${count("section")}`;
}
