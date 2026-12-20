/* Empty, loading (skeleton of the real shape), error, offline. */
import { t } from "../i18n.js";
import { h, icon } from "../ui.js";

const SKEL = [
  ["40%", 28],
  ["90%", 16],
  ["70%", 16],
  ["100%", 56],
  ["100%", 56],
  ["100%", 56],
  ["60%", 48],
];

export function stateBlock(kind, view) {
  const k = view.tab || "home";
  if (kind === "offline") {
    return h(`<div class="well off" role="status">${icon("wifi", "s")}
      <span class="fs2">${t("er.offline")}</span></div>`);
  }
  if (kind === "loading") {
    const el = h('<div class="body" aria-busy="true"></div>');
    SKEL.forEach(([w, ht]) =>
      el.append(h(`<div class="sk" style="width:${w};height:${ht}px"></div>`)),
    );
    return el;
  }
  const empty = kind === "empty";
  return h(`<div class="body state" role="${empty ? "status" : "alert"}">
    ${icon(empty ? "file" : "alert")}
    <h2 class="fs4">${t(empty ? "es." + k + ".t" : "er.t")}</h2>
    <p class="sub">${t(empty ? "es." + k + ".d" : "er.d")}</p>
    <a class="pill" href="${empty ? t("es." + k + ".h") : "#/" + (view.tab ===
    "home" ? "home" : view.tab)}">
      ${t(empty ? "es." + k + ".a" : "er.a")}</a></div>`);
}
