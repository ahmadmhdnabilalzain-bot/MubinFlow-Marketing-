/* Delivery and download, with the host guide picker. */
import { t } from "../i18n.js";
import { h, $, $$, icon } from "../ui.js";
import { setRing } from "../scene.js";

const F = [
  ["file", "dl.f1", 1],
  ["file", "dl.f2", 1],
  ["file", "dl.f3", 1],
  ["file", "dl.f4", 0],
];
const HOSTS = ["GoDaddy", "Namecheap", "Cloudflare", "dl.other"];
export const delivery = {
  id: "delivery",
  tab: "job",
  focus: 3,
  azim: 0.25,
  rings: () => [
    { i: 3, seg: 4, lit: [1, 1, 1, 0.4], label: t("dl.h") },
  ],
  render() {
    return h(`<div class="body delivery">
      <div class="title"><h1 class="fs5">${t("dl.h")}</h1><p
      class="sub">${t("dl.sub")}</p></div>
      <div class="list" id="files"></div>
      <section aria-labelledby="hp"><p class="fs3 t1"
      id="hp">${t("dl.host")}</p>
        <p class="fs2 t2">${t("dl.hostD")}</p>
        <div class="seg wrap" id="hosts" role="group"
        aria-labelledby="hp"></div>
        <ol class="steps fs2" id="guide"></ol></section>
      <button class="pill pri full" id="all">${t("dl.all")}</button></div>`);
  },
  mount(root, ctx) {
    const done = {},
      busy = {};
    let host = 0;
    const paint = () => {
      $("#files", root).innerHTML = F.map((f, i) => {
        const s = done[i] ? "done" : busy[i] ? "busy" : f[2] ? "ready" : "prep";
        const act =
          s === "ready"
            ? `<button class="pill press" data-d="${i}">${icon("download", "s")}
          ${t("dl.get")}</button>`
            : s === "busy"
              ? `<span class="fs2 t2">${t("dl.busy")}</span>`
              : s === "done"
                ? `<span class="st"><span class="dot
                  on"></span>${t("dl.done")}</span>`
                : `<span class="st"><span
                  class="dot"></span>${t("dl.prep")}</span>`;
        return `<div class="row"><span class="grow"><span
          class="fs3">${t(f[1])}</span>
          <span class="fs2 t2">${t(f[1] + "d")}</span>${
            s === "busy"
              ? '<span class="bar"><i style="width:' +
                busy[i] +
                '%"></i></span>'
              : s === "prep"
                ? '<span class="sk" style="width:60%"></span>'
                : ""
          }
          </span>${act}</div>`;
      }).join("");
      $$("[data-d]", root).forEach((b) => {
        b.onclick = () => get(+b.dataset.d);
      });
      $("#hosts", root).innerHTML = HOSTS.map(
        (x, i) => `<button aria-pressed="${i === host}"
        data-h="${i}">${i === 3 ? t(x) : x}</button>`,
      ).join("");
      $$("#hosts button", root).forEach((b) => {
        b.onclick = () => {
          host = +b.dataset.h;
          paint();
        };
      });
      const nm = host === 3 ? t("dl.other") : HOSTS[host];
      $("#guide", root).innerHTML = [1, 2, 3]
        .map((n) => `<li>${t("dl.g" + n).replace("{h}", nm)}</li>`)
        .join("");
    };
    const get = (i) => {
      busy[i] = 10;
      paint();
      const iv = setInterval(() => {
        busy[i] += 30;
        if (busy[i] >= 100) {
          clearInterval(iv);
          delete busy[i];
          done[i] = 1;
          setRing(3, {
            seg: 4,
            lit: [1, 1, 1, 0.4],
            expand: true,
            label: t("dl.h"),
          });
        }
        paint();
      }, 220);
    };
    $("#all", root).onclick = () =>
      F.forEach((f, i) => {
        if (f[2] && !done[i] && !busy[i]) get(i);
      });
    if (ctx.q.get("state") === "downloaded") {
      done[0] = 1;
      done[1] = 1;
    }
    paint();
  },
};
