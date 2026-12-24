// The small one-colour action signs: go on, swipe, telephone, web. No
// icon of an object or an ornament (5bd).
const wrap = (d: string, c = "ic") => `<svg class="${c}" viewBox="0 0 24 24" `
  + `fill="none" stroke="currentColor" stroke-width="2" `
  + `stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;

export const ICONS: Record<string, string> = {
  arrow: wrap('<path d="M5 12h14M13 6l6 6-6 6"/>', "ic dir"),
  swipe: wrap('<path d="M9 5l7 7-7 7"/><path d="M4 5l7 7-7 7" '
    + 'opacity=".45"/>', "ic dir"),
  phone: wrap('<path d="M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4'
    + 'a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'),
  web: wrap('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 '
    + '14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>'),
};
