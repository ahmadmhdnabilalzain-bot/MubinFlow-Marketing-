// How the suite's products are shown on a landing page (LEDGER 4is,
// 4qa). One source: the council's seats are told these two sentences
// and the gate checks them, so a draft needs no correction later.

/** 4is: a coming-soon product. */
export const MARKETING_SUITE_COMING_RULE = "A coming-soon product shows "
  + "its name and a \"Coming soon\" mark only: no description, button, "
  + "link, action or hover.";

/** 4qa: a live product. */
export const MARKETING_SUITE_LIVE_RULE = "A product whose status in the "
  + "order is live shows a visible \"Live\" mark, stated in `suite.how`; "
  + "a product not live never shows it.";

/** Both sentences, as a prompt carries them. */
export const MARKETING_SUITE_DISPLAY_RULES =
  `${MARKETING_SUITE_COMING_RULE} ${MARKETING_SUITE_LIVE_RULE}`;
