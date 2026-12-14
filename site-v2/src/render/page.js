import { head } from "./head.js";
import { header } from "./header.js";
import { tour } from "./tour.js";
import { family } from "./family.js";
import { company, faq, closer } from "./rest.js";
import { footer } from "./footer.js";
import { esc } from "./util.js";

/** The whole page for one language, as a string. */
export function page(t) {
  const ui = t.ui;
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
${head(t)}
<body>
<a class="skip" href="#tour">${esc(t.skip)}</a>
<div class="pre" id="pre" hidden>
  <p class="pre__count" aria-live="off"><b data-pre-n>0</b></p>
  <button class="pre__skip" type="button" data-pre-skip>
    ${esc(ui.skipIntro)}</button>
</div>
${header(t)}
<main id="main">
${tour(t)}
${family(t)}
${company(t)}
${faq(t)}
${closer(t)}
</main>
${footer(t)}
<div class="grain" aria-hidden="true"></div>
<div class="cursor" aria-hidden="true" hidden></div>
</body>
</html>
`;
}
