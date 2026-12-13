// Client script: mounts the particle field on the hero, reports which
// rung was chosen, and offers the pause control for the animation.
import { mountField, type Field } from "../../site-runtime/src/gpu";
import { formatCount } from "./count";

type Strings = Record<string, string>;
const w = window as unknown as { __t?: Strings; __field?: Field };
const s: Strings = w.__t ?? {};

const hero = document.querySelector<HTMLElement>("[data-field]");
if (hero) start(hero);

function start(el: HTMLElement): void {
  const status = el.querySelector<HTMLElement>("[data-status]");
  const pause = el.querySelector<HTMLButtonElement>("[data-pause]");
  let field: Field | undefined;
  const show = () => {
    const rung = field?.rung();
    if (!status || !field || !rung || rung === "poster") return;
    status.textContent = (s["status_" + rung] ?? "").replace("{n}",
      formatCount(field.active(), document.documentElement.lang));
  };
  field = mountField(el, {
    onLog: (e) => { if (e.step === "quality") show(); },
  });
  w.__field = field;
  void field.ready().then(() => {
    show();
    if (pause && field && field.rung() !== "poster") wire(pause, field);
  });
}

function wire(pause: HTMLButtonElement, field: Field): void {
  pause.hidden = false;
  pause.addEventListener("click", () => {
    const on = pause.getAttribute("aria-pressed") !== "true";
    pause.setAttribute("aria-pressed", String(on));
    pause.textContent = s[on ? "resume" : "pause"] ?? "";
    field.pause(on);
  });
}
