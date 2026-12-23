// site-footer and contact-location: columns from the client's own markup.
import type { Adapter } from "../core";
import { buttons, INK, styled } from "./dom";

const F = "[data-mf-foot]";
export const siteFooter: Adapter = styled("foot", "data-mf-foot",
  `${F}{display:grid;gap:32px;padding-block:32px;`
  + `border-block-start:1px solid ${INK};grid-template-columns:repeat(`
  + `auto-fit,minmax(min(240px,100%),1fr))}${F}>*{margin:0}`
  + `${F} :is(h2,h3){margin:0 0 8px;font-size:20px}${F} p{margin:0}`
  + `${F} nav{display:flex;flex-direction:column;align-items:flex-start}`
  + `${F} nav a{display:flex;align-items:center;min-block-size:44px;`
  + "min-inline-size:44px;color:inherit;unicode-bidi:plaintext}");

const L = "[data-mf-place]";
export const contactLocation: Adapter = styled("place", "data-mf-place",
  `${L}{display:grid;gap:24px}${L} :is(h2,h3){margin:0 0 8px}`
  + `${L} address{font-style:normal;font-size:18px}${L}>div{display:flex;`
  + "flex-direction:column;align-items:stretch;gap:8px}"
  + `@media (min-width:768px){${L}{grid-template-columns:1fr 1fr;gap:32px}`
  + `${L}>div{align-items:flex-start}}` + buttons(`${L} a`));
