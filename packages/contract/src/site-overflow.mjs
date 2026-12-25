// The one measure of sideways scroll. A phone browser widens
// `innerWidth` (and, with no viewport tag, `clientWidth`) to fit what
// overflows, so a page is compared with the width asked for, never
// with what the page says its window is. Sent whole to the page:
//   page.evaluate(sideways, page.viewportSize().width)

export function sideways(asked) {
  const width = document.documentElement.scrollWidth;
  return { width, by: width - asked, over: width > asked + 1 };
}
