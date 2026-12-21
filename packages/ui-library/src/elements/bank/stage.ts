/** The stage every bank sample sits on. The start edge is a property
 * (--o, --d) so each look mirrors in Arabic. */
export const CSS_STAGE = `
.mfb-stage{--o:0 50%;--d:1;display:flex;flex-wrap:wrap;gap:16px;
align-items:center;padding:24px;}
[dir="rtl"] .mfb-stage{--o:100% 50%;--d:-1;}
`;
