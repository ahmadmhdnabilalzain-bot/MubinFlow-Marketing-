// A route's drawn name, in every language the client gave (5bd): made by
// the letter port, checked against the sheet before any lockup is built.
export const namesOf = (sheet) => ({ en: sheet.tradeName.en,
  ar: sheet.tradeName.ar });

/** Why the route's lettering does not fit these names, or null. */
export function letteringGap(route, names) {
  if (!route.lettering) return 'the name of this route is not drawn (5bd)';
  for (const l of ['en', 'ar']) {
    if (names[l] && route.lettering[l]?.label !== names[l]) {
      return `the drawn name is not the client's ${l} name (5bd)`;
    }
  }
  return null;
}

/** The route with its names drawn, or the faults. `letter` is the port:
 * ({ name, face, about }) → { ok, lettering } | { ok: false, faults }. */
export async function lettered(route, names, { letter, about }) {
  if (!letter) {
    return { ok: false, faults: ['no lettering is wired: a name is never '
      + 'typed in a lockup (5bd)'] };
  }
  const out = {};
  for (const [l, face] of [['en', route.font], ['ar', 'arabic']]) {
    if (!names[l]) continue;
    const got = await letter({ name: names[l], face, about,
      symbol: route.symbol?.master?.d });
    if (!got.ok) return { ok: false, faults: got.faults };
    out[l] = got.lettering;
  }
  return { ok: true, route: { ...route, lettering: out } };
}

/** The picked route, drawn again when a corrected name no longer fits. */
export async function fitted(route, sheet, ports) {
  if (!route.symbol || !letteringGap(route, namesOf(sheet))) {
    return { ok: true, route, changed: false };
  }
  const got = await lettered(route, namesOf(sheet), ports);
  return got.ok ? { ...got, changed: true } : got;
}
