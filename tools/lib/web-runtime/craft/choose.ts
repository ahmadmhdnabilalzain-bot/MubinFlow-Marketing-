// Choosing one of several: dial-select (a dial that turns the choice to
// the top) and tilt-tabs (panels that swing in behind a sliding tab).
import { all, craft, drag, el, own, FACE, SPRING } from "./kit";

const DIAL = "[data-mfc=dial-select]{overflow:clip;display:grid;gap:28px;"
  + "align-items:center;grid-template-columns:minmax(0,1fr) minmax(0,1fr)}"
  + "@media (max-width:720px){[data-mfc=dial-select]{grid-template-columns:"
  + "1fr}}"
  + ".mfc-dial{position:relative;inline-size:min(400px,100%);aspect-ratio:1;"
  + "margin:auto;border-radius:50%;touch-action:none;cursor:grab;"
  + `${FACE}}`
  + ".mfc-dial::before{content:'';position:absolute;inset:26%;"
  + "border-radius:50%;background:conic-gradient(from 0deg,var(--line),"
  + "transparent 25%,var(--line) 50%,transparent 75%,var(--line));"
  + "box-shadow:inset 0 1px 0 var(--line)}"
  + ".mfc-dial::after{content:'';position:absolute;top:19%;left:50%;"
  + "inline-size:1.5px;block-size:11%;background:currentColor}"
  + ".mfc-wheel{position:absolute;inset:0;"
  + `transition:rotate .8s ${SPRING}}`
  + ".mfc-wheel button{position:absolute!important;left:50%;top:50%;"
  + "translate:-50% -50%;max-inline-size:34%;border-radius:14px;"
  + `padding:6px 12px;transition:rotate .8s ${SPRING}}`
  + ".mfc-wheel button[aria-selected=true]{background:currentColor}"
  + ".mfc-wheel button[aria-selected=true]>span{color:var(--face)}"
  + ".mfc-said{min-block-size:180px}.mfc-said h3{font-size:clamp(28px,4vw,"
  + "46px);margin:0 0 10px}";

export const dialSelect = craft("dial-select", DIAL, (c) => {
  const list = c.host.querySelector("ul")!;
  const items = all(list, ":scope>li");
  const names = items.map((li) => li.querySelector("h3")!.textContent!);
  const wheel = el("div", { class: "mfc-wheel", role: "tablist",
    "aria-label": c.word("label") });
  const dial = el("div", { class: "mfc-dial" }, wheel);
  const said = el("div", { class: "mfc-said", "aria-live": "polite" });
  const step = 360 / items.length;
  let at = 0, turns = 0;
  const tabs = names.map((n) => el("button", { type: "button",
    role: "tab" }, el("span", {}, n)));
  const lay = (lean = 0): void => {
    const spin = -turns * step + lean;
    wheel.style.rotate = `${spin}deg`;
    const r = dial.clientWidth * 0.36;
    tabs.forEach((t, i) => {
      const a = i * step * Math.PI / 180;
      // translate applies before rotate: the place turns with the wheel
      // only, the word itself stays upright
      t.style.translate = `calc(-50% + ${Math.sin(a) * r}px) `
        + `calc(-50% + ${-Math.cos(a) * r}px)`;
      t.style.rotate = `${-spin}deg`;
      t.setAttribute("aria-selected", String(i === at));
      t.tabIndex = i === at ? 0 : -1;
    });
  };
  const pick = (n: number): void => {
    let by = ((n - at) % items.length + items.length) % items.length;
    if (by > items.length / 2) by -= items.length;
    at += by; turns += by;
    at = (at + items.length) % items.length;
    said.replaceChildren(...[...items[at]!.childNodes].map((x) =>
      x.cloneNode(true)));
    lay();
    if (!c.still) said.animate([{ opacity: 0, translate: "0 18px" }, {}],
      { duration: 500, easing: SPRING });
  };
  tabs.forEach((t, i) => { wheel.append(t);
    c.on(t, "click", () => pick(i)); });
  list.hidden = true;
  c.host.append(dial, said);
  c.done(() => { dial.remove(); said.remove(); list.hidden = false; });
  c.on(wheel, "keydown", (e) => {
    const by = /Arrow(Right|Down)/.test(e.key) ? 1
      : /Arrow(Left|Up)/.test(e.key) ? -1 : 0;
    if (!by) return;
    e.preventDefault();
    pick((at + by + items.length) % items.length);
    tabs[at]!.focus();
  });
  drag(c, dial, (dx) => lay(dx / 3), (dx) => {
    const by = -Math.round(dx / 3 / step);
    if (by) pick((at + by + items.length * 9) % items.length); else lay();
  });
  const size = new ResizeObserver(() => lay());
  size.observe(dial);
  c.done(() => size.disconnect());
  pick(0);
});

const TABS = ".mfc-tabs{display:flex;gap:4px;position:relative;padding:5px;"
  + "border-radius:999px;background:var(--soft);inline-size:fit-content;"
  + "max-inline-size:100%;overflow-x:auto;scrollbar-width:none}"
  + ".mfc-tabs button{border:0;background:none;position:relative;"
  + "white-space:nowrap}"
  + ".mfc-tabs>i{position:absolute;inset-block:5px;left:0;"
  + `border-radius:999px;${FACE};transition:translate .5s ${SPRING},`
  + `inline-size .5s ${SPRING}}`
  + ".mfc-views{perspective:1200px;margin-block-start:16px}"
  + `.mfc-views>*{margin:0;padding:clamp(20px,5vw,48px);border-radius:24px;`
  + `${FACE};min-block-size:220px;transform-origin:50% 0}`
  + ".mfc-views img{inline-size:100%;max-block-size:340px;object-fit:cover;"
  + "border-radius:14px}.mfc-views>[hidden]{display:none}"
  + ".mfc-views h3{font-size:clamp(24px,4vw,40px);margin:0 0 10px}";

export const tiltTabs = craft("tilt-tabs", TABS, (c) => {
  const panels = own(c.host);
  const pill = el("i", { "aria-hidden": "true" });
  const bar = el("div", { class: "mfc-tabs", role: "tablist" }, pill);
  const views = el("div", { class: "mfc-views" }, ...panels);
  let at = 0;
  const tabs = panels.map((p) => el("button", { type: "button",
    role: "tab" }, p.dataset.tab!));
  const mark = (): void => {
    pill.style.inlineSize = `${tabs[at]!.offsetWidth}px`;
    pill.style.translate = `${tabs[at]!.offsetLeft}px`;
  };
  const pick = (n: number): void => {
    const side = Math.sign(n - at) * c.dir;
    at = n;
    tabs.forEach((t, i) => { t.setAttribute("aria-selected",
      String(i === n)); t.tabIndex = i === n ? 0 : -1;
    panels[i]!.hidden = i !== n; });
    mark();
    if (side && !c.still) panels[n]!.animate([{ opacity: 0, transform:
      `translateX(${side * 60}px) rotateY(${-side * 24}deg)` }, {}],
    { duration: 620, easing: SPRING });
  };
  tabs.forEach((t, i) => { bar.append(t);
    panels[i]!.setAttribute("role", "tabpanel");
    c.on(t, "click", () => pick(i)); });
  c.on(bar, "keydown", (e) => {
    const by = e.key === "ArrowRight" ? c.dir
      : e.key === "ArrowLeft" ? -c.dir : 0;
    if (!by) return;
    pick((at + by + panels.length) % panels.length);
    tabs[at]!.focus();
  });
  c.host.append(bar, views);
  c.done(() => { c.host.append(...panels);
    panels.forEach((p) => { p.hidden = false; p.removeAttribute("role"); });
    bar.remove(); views.remove(); });
  const size = new ResizeObserver(mark);
  size.observe(bar);
  c.done(() => size.disconnect());
  pick(0);
});
