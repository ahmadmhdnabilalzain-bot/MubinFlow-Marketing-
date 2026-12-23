// Getting in touch, in the visitor's own hand: copy-card (a contact card
// that copies each line), visit-planner (a day and a time written into a
// WhatsApp message) and enquiry-tray (chosen services gathered into one).
// Nothing is sent by the page: the visitor presses the link.
import { all, clamp, craft, el, fly, FACE, SPRING } from "./kit";

const COPY = "[data-mfc=copy-card]{perspective:1100px}"
  + "[data-mfc=copy-card] dl{margin:auto;max-inline-size:560px;padding:"
  + `clamp(20px,5vw,40px);border-radius:24px;${FACE};`
  + `transition:transform .5s ${SPRING};aspect-ratio:auto}`
  + "[data-mfc=copy-card] dl>div{display:grid;gap:2px 16px;"
  + "grid-template-columns:1fr auto;align-items:center;padding-block:12px;"
  + "border-block-end:.5px solid var(--line)}"
  + "[data-mfc=copy-card] dt{grid-column:1;font-size:13px;opacity:.65}"
  + "[data-mfc=copy-card] dd{grid-column:1;margin:0;font-weight:600;"
  + "font-size:clamp(17px,2.6vw,22px);overflow-wrap:anywhere}"
  + "[data-mfc=copy-card] button{grid-column:2;grid-row:1/3;display:flex;"
  + "gap:8px;align-items:center}"
  + "[data-mfc=copy-card] svg{inline-size:16px;fill:none;stroke:currentColor;"
  + "stroke-width:1.2;stroke-dasharray:24;stroke-dashoffset:24;"
  + `transition:stroke-dashoffset .5s ${SPRING}}`
  + "[data-mfc=copy-card] [data-done] svg{stroke-dashoffset:0}";

export const copyCard = craft("copy-card", COPY, (c) => {
  const card = c.host.querySelector("dl")!;
  const said = el("p", { role: "status" });
  said.style.cssText = "position:absolute;clip-path:inset(50%)";
  c.host.append(said);
  c.done(() => said.remove());
  for (const row of all(card, ":scope>div")) {
    const what = row.querySelector("dd")!;
    const word = el("span", {}, c.word("label"));
    const tick = document.createElementNS("http://www.w3.org/2000/svg",
      "svg");
    tick.setAttribute("viewBox", "0 0 16 16");
    tick.setAttribute("aria-hidden", "true");
    tick.innerHTML = '<path d="M2 8.5l4 4 8-9"/>';
    const b = el("button", { type: "button", "aria-label":
      `${c.word("label")}: ${row.querySelector("dt")!.textContent}` },
    tick, word);
    row.append(b);
    c.done(() => b.remove());
    c.on(b, "click", async () => {
      try { await navigator.clipboard.writeText(what.textContent!.trim()); }
      catch {
        getSelection()?.selectAllChildren(what);
        return;
      }
      all(card, "button").forEach((o) => { o.removeAttribute("data-done");
        o.lastElementChild!.textContent = c.word("label"); });
      b.setAttribute("data-done", "");
      word.textContent = c.word("done");
      said.textContent = c.word("done");
    });
  }
  if (c.still) return;
  c.on(c.host, "pointermove", (e) => {
    const r = card.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5);
    const y = clamp((e.clientY - r.top) / r.height - 0.5, -0.5, 0.5);
    card.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  });
  c.on(c.host, "pointerleave", () => { card.style.transform = ""; });
});

/** The link's address with the visitor's words in the message. */
function fill(a: HTMLAnchorElement, base: string, text: string): void {
  a.href = `${base.split("?")[0]}?text=${encodeURIComponent(text)}`;
}

/** The link that sends, drawn as a button. */
const send = (id: string): string => `[data-mfc=${id}] a{display:`
  + "inline-flex;align-items:center;min-block-size:48px;padding:0 22px;"
  + "color:inherit;border:1px solid currentColor;border-radius:999px;"
  + "font-weight:600;text-decoration:none}";

const PLAN = "[data-mfc=visit-planner]{display:grid;gap:24px;"
  + "grid-template-columns:200px minmax(0,1fr);align-items:start}"
  + "@media (max-width:640px){[data-mfc=visit-planner]{"
  + "grid-template-columns:1fr}}"
  + ".mfc-leaf-day{perspective:700px;text-align:center;grid-row:1/span 3}"
  + "@media (min-width:641px){[data-mfc=visit-planner]>:not(.mfc-leaf-day){"
  + "grid-column:2;justify-self:start}}"
  + ".mfc-leaf-day>div{border-radius:22px;padding:28px 12px;min-block-size:"
  + `150px;display:grid;place-content:center;gap:6px;${FACE};`
  + "transform-origin:50% 0}"
  + ".mfc-leaf-day b{font-size:30px;line-height:1.15}"
  + ".mfc-leaf-day span{font-size:22px;font-variant-numeric:tabular-nums;"
  + "unicode-bidi:plaintext}"
  + "[data-mfc=visit-planner] ul{display:flex;flex-wrap:wrap;gap:8px;"
  + "list-style:none;padding:0;margin:0 0 14px}"
  + "[data-mfc=visit-planner] [aria-pressed=true]{background:currentColor}"
  + "[data-mfc=visit-planner] [aria-pressed=true]>span{color:var(--face)}"
  + send("visit-planner");

export const visitPlanner = craft("visit-planner", PLAN, (c) => {
  const link = c.host.querySelector<HTMLAnchorElement>("a[data-message]")!;
  const base = link.getAttribute("href")!;
  const groups = all(c.host, "ul");
  const day = el("b"), time = el("span");
  const leaf = el("div", {}, day, time);
  const card = el("div", { class: "mfc-leaf-day", "aria-live": "polite" },
    leaf);
  const chosen = ["", ""];
  const show = (): void => {
    day.textContent = chosen[0]!;
    time.textContent = chosen[1]!;
    fill(link, base, link.dataset.message!.replace("{day}", chosen[0]!)
      .replace("{time}", chosen[1]!));
    if (!c.still) leaf.animate([{ transform: "rotateX(-88deg)" }, {}],
      { duration: 600, easing: SPRING });
  };
  groups.forEach((ul, g) => {
    const buttons = all(ul, ":scope>li").map((li) => {
      const text = li.textContent!.trim();
      const b = el("button", { type: "button", "aria-pressed": "false" },
        el("span", {}, text));
      li.replaceChildren(b);
      c.done(() => li.replaceChildren(text));
      c.on(b, "click", () => {
        buttons.forEach((o) => o.setAttribute("aria-pressed",
          String(o === b)));
        chosen[g] = text; show();
      });
      return b;
    });
    buttons[0]!.setAttribute("aria-pressed", "true");
    chosen[g] = buttons[0]!.textContent!;
  });
  c.host.prepend(card);
  c.done(() => { card.remove(); link.setAttribute("href", base); });
  show();
});

const TRAY = "[data-mfc=enquiry-tray]>ul{display:grid;gap:10px;padding:0;"
  + "margin:0;list-style:none;grid-template-columns:repeat(auto-fill,"
  + "minmax(min(100%,240px),1fr))}"
  + "[data-mfc=enquiry-tray]>ul>li{display:flex;justify-content:space-between;"
  + "gap:12px;align-items:center;padding:14px 16px;border-radius:16px;"
  + `font-weight:600;${FACE}}`
  + "[data-mfc=enquiry-tray] li [aria-pressed=true]{background:currentColor}"
  + "[data-mfc=enquiry-tray] li [aria-pressed=true]>span{color:var(--face)}"
  + ".mfc-tray{position:sticky;inset-block-end:12px;display:flex;gap:10px;"
  + "flex-wrap:wrap;align-items:center;justify-content:space-between;"
  + "margin-block-start:16px;padding:14px 16px;border-radius:22px;"
  + "background:color-mix(in srgb,var(--face) 84%,transparent);"
  + "backdrop-filter:blur(18px);box-shadow:inset 0 0 0 .5px var(--line),"
  + "inset 0 1px 0 color-mix(in srgb,#f4f6f8 55%,transparent)}"
  + ".mfc-tray>div{display:flex;flex-wrap:wrap;gap:8px}"
  + ".mfc-tray>div>span{padding:6px 14px;border-radius:999px;"
  + "background:var(--line)}" + send("enquiry-tray");

export const enquiryTray = craft("enquiry-tray", TRAY, (c) => {
  const link = c.host.querySelector<HTMLAnchorElement>("a[data-message]")!;
  const base = link.getAttribute("href")!;
  const home = document.createComment("link");
  const held = el("div", { "aria-live": "polite" });
  const tray = el("div", { class: "mfc-tray" }, held);
  const chosen = new Map<string, HTMLElement>();
  const write = (): void => fill(link, base, link.dataset.message!
    .replace("{list}", [...chosen.keys()].join(c.lang === "ar" ? "، "
      : ", ")));
  for (const li of all(c.host, ":scope>ul>li")) {
    const name = li.textContent!.trim();
    const word = el("span", {}, c.word("add"));
    const b = el("button", { type: "button", "aria-pressed": "false",
      "aria-label": `${c.word("add")}: ${name}` }, word);
    li.append(b);
    c.done(() => b.remove());
    c.on(b, "click", () => {
      const on = !chosen.has(name);
      b.setAttribute("aria-pressed", String(on));
      word.textContent = c.word(on ? "added" : "add");
      if (on) {
        const chip = el("span", {}, name);
        chosen.set(name, chip);
        held.append(chip);
        fly(c, chip, li.getBoundingClientRect(), 650);
      } else { chosen.get(name)!.remove(); chosen.delete(name); }
      write();
    });
  }
  link.before(home);
  tray.append(link);
  c.host.append(tray);
  c.done(() => { home.replaceWith(link); tray.remove();
    link.setAttribute("href", base); });
});
