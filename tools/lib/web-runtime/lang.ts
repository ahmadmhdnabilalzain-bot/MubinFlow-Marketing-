// The language a part of the page is written in: the nearest `lang`
// around it. The runtime's own words follow it.
export const langOf = (el: Element): "en" | "ar" =>
  /^ar(-|$)/i.test(el.closest("[lang]")?.getAttribute("lang") ?? "")
    ? "ar" : "en";
