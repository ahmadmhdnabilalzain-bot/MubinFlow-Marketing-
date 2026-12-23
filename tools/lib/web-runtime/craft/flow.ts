// One thing at a time: step-wizard (the order's own form, a step on
// screen at once) and chat-answers (questions asked as a conversation).
import { clientLine } from "../../../../org/client-arabic/lines";
import { all, craft, el, FACE, SPRING } from "./kit";

const WIZ = "[data-mfc=step-wizard]{perspective:1200px;max-inline-size:620px;"
  + "margin:auto}"
  + "[data-mfc=step-wizard] fieldset{border:0;margin:0;min-inline-size:0;"
  + `padding:clamp(20px,5vw,36px);border-radius:24px;${FACE}}`
  + "[data-mfc=step-wizard] legend{float:inline-start;inline-size:100%;"
  + "font-weight:700;font-size:clamp(20px,3.4vw,28px);margin-block-end:14px}"
  + "[data-mfc=step-wizard] label{display:block;clear:both;margin-block-end:"
  + "14px}"
  + "[data-mfc=step-wizard] :is(input:not([type=radio],[type=checkbox]),"
  + "select,textarea){display:block;box-sizing:border-box;inline-size:100%;"
  + "min-block-size:48px;margin-block-start:6px;padding:10px 14px;"
  + "font:inherit;color:inherit;background:var(--face);border:1px solid "
  + "var(--line);border-radius:12px}"
  + ".mfc-dots{display:flex;gap:8px;margin-block-end:14px}"
  + ".mfc-dots>i{block-size:4px;flex:1;border-radius:2px;background:"
  + `var(--line);transition:background-color .5s ${SPRING}}`
  + ".mfc-dots>i[data-on]{background:currentColor}"
  + ".mfc-nav{display:flex;justify-content:space-between;gap:10px;"
  + "margin-block-start:14px}[data-mfc=step-wizard] [hidden]{display:none}";

export const stepWizard = craft("step-wizard", WIZ, (c) => {
  const form = c.host.querySelector("form")!;
  const steps = all(form, "fieldset") as HTMLFieldSetElement[];
  const send = form.querySelector<HTMLElement>(
    "[type=submit],button:not([type])")!;
  const word = (k: string) => clientLine(`ui-words.${k}`)[c.lang];
  const dots = el("div", { class: "mfc-dots", "aria-hidden": "true" },
    ...steps.map(() => el("i")));
  const back = el("button", { type: "button" }, word("previous"));
  const on = el("button", { type: "button" }, word("next"));
  const home = document.createComment("send");
  send.before(home);
  const nav = el("div", { class: "mfc-nav" }, back, on, send);
  let at = 0;
  const show = (n: number): void => {
    const side = Math.sign(n - at) * c.dir;
    at = n;
    steps.forEach((s, i) => { s.hidden = i !== n; });
    all(dots, "i").forEach((d, i) => d.toggleAttribute("data-on", i <= n));
    back.style.visibility = n ? "visible" : "hidden";
    on.hidden = n === steps.length - 1;
    send.hidden = !on.hidden;
    if (side && !c.still) steps[n]!.animate([{ opacity: 0, transform:
      `translate3d(${side * 70}px,0,-160px) rotateY(${-side * 18}deg)` }, {}],
    { duration: 620, easing: SPRING });
  };
  const good = (): boolean => all(steps[at]!, "input,select,textarea")
    .every((f) => (f as HTMLInputElement).reportValidity());
  c.on(on, "click", () => { if (good()) {
    show(at + 1);
    steps[at]!.querySelector<HTMLElement>("input,select,textarea")?.focus();
  } });
  c.on(back, "click", () => show(at - 1));
  // Enter in a field moves on rather than sending a half-filled form
  c.on(form, "keydown", (e) => {
    if (e.key === "Enter" && !on.hidden && e.target.tagName === "INPUT") {
      e.preventDefault(); on.click();
    }
  });
  form.prepend(dots);
  form.append(nav);
  c.done(() => { home.replaceWith(send); send.hidden = false;
    nav.remove(); dots.remove(); steps.forEach((s) => { s.hidden = false; });
  });
  show(0);
});

const CHAT = "[data-mfc=chat-answers]{max-inline-size:640px;margin:auto}"
  + ".mfc-talk{display:flex;flex-direction:column;gap:10px;min-block-size:"
  + "220px;max-block-size:440px;overflow:auto;scrollbar-width:thin;"
  + `padding:18px;border-radius:24px;${FACE};perspective:800px}`
  + ".mfc-talk>p{margin:0;padding:12px 18px;border-radius:20px;"
  + "max-inline-size:82%;align-self:flex-start;background:var(--line);"
  + "border-end-start-radius:6px}"
  + ".mfc-talk>p[data-me]{align-self:flex-end;background:currentColor;"
  + "border-end-start-radius:20px;border-end-end-radius:6px}"
  + ".mfc-talk>p[data-me]>span{color:var(--face);font-weight:600}"
  + ".mfc-talk i{display:inline-block;inline-size:6px;block-size:6px;"
  + "margin-inline:2px;border-radius:50%;background:currentColor;"
  + "animation:mfc-type .9s 2 ease-in-out;animation-delay:calc(var(--i)*"
  + ".15s)}@keyframes mfc-type{50%{translate:0 -5px;opacity:.4}}"
  + ".mfc-asks{display:flex;flex-wrap:wrap;gap:8px;padding-block-start:12px}";

export const chatAnswers = craft("chat-answers", CHAT, (c) => {
  const list = c.host.querySelector("dl")!;
  const talk = el("div", { class: "mfc-talk", role: "log", tabindex: "0" });
  const asks = el("div", { class: "mfc-asks" });
  let timer = 0;
  // an answer still being "typed" when another question is asked
  let due: (() => void) | null = null;
  const say = (node: HTMLElement): void => {
    talk.append(node);
    talk.scrollTop = talk.scrollHeight;
    if (!c.still) node.animate([{ opacity: 0, transform:
      "translateY(16px) rotateX(-40deg)" }, {}],
    { duration: 450, easing: SPRING });
  };
  const answers = all(list, "dd");
  all(list, "dt").forEach((dt, i) => {
    const q = dt.textContent!.trim();
    const b = el("button", { type: "button" }, q);
    asks.append(b);
    c.on(b, "click", () => {
      clearTimeout(timer);
      due?.();
      say(el("p", { "data-me": "" }, el("span", {}, q)));
      const answer = el("p", {}, answers[i]!.textContent!.trim());
      if (c.still) return say(answer);
      const wait = el("p", { "data-wait": "", "aria-hidden": "true" },
        ...[0, 1, 2].map((n) => { const d = el("i");
          d.style.setProperty("--i", String(n)); return d; }));
      say(wait);
      due = () => { due = null; wait.remove(); say(answer); };
      timer = window.setTimeout(due, 900);
    });
  });
  list.hidden = true;
  c.host.append(talk, asks);
  c.done(() => { clearTimeout(timer); talk.remove(); asks.remove();
    list.hidden = false; });
  (asks.firstElementChild as HTMLElement).click();
});
