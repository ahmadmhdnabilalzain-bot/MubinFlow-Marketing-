// Finding the way: drawer-menu (a menu drawer that swings in), command-
// find (a find box over the page's own links) and shrink-header (a header
// that draws itself in as the page moves).
import { clientLine } from "../../../../org/client-arabic/lines";
import { all, craft, el, onScroll, own, type Craft } from "./kit";

export const closer = (c: Craft, d: HTMLDialogElement): HTMLElement => {
  const b = el("button", { type: "button", class: "mfc-x" },
    clientLine("ui-words.close")[c.lang]);
  c.on(b, "click", () => d.close());
  c.on(d, "click", (e) => { if (e.target === d) d.close(); });
  return b;
};

const DRAWER = "[data-mfc=drawer-menu]>a{display:none}"
  + ".mfc-burger{display:inline-flex;align-items:center;gap:10px}"
  + ".mfc-burger i{inline-size:18px;block-size:8px;border-block:1px solid}"
  + "dialog.mfc-drawer{position:fixed;inset-block:0;inset-inline:auto 0;"
  + "margin:0;block-size:100%;inline-size:min(420px,86vw);"
  + "perspective:900px;overflow:hidden auto}"
  + "dialog.mfc-drawer[open]{display:flex;flex-direction:column;"
  + "padding:20px 28px;box-sizing:border-box;"
  + "animation:mfc-swing .6s var(--spring)}"
  + "dialog.mfc-drawer .mfc-x{align-self:flex-end}"
  + "dialog.mfc-drawer a{display:block;color:inherit;text-decoration:none;"
  + "font-size:clamp(24px,5vw,34px);font-weight:600;padding-block:14px;"
  + "border-block-end:.5px solid var(--line);transform-origin:left center;"
  + "animation:mfc-leaf .7s var(--spring) backwards;"
  + "animation-delay:calc(var(--i)*55ms + 90ms)}"
  + "[dir=rtl].mfc-drawer a{transform-origin:right center}"
  + "@keyframes mfc-swing{from{transform:translateX(var(--from,100%))}}"
  + "[dir=rtl].mfc-drawer{--from:-100%}"
  + "@keyframes mfc-leaf{from{transform:rotateY(var(--turn,-65deg));"
  + "opacity:0}}[dir=rtl].mfc-drawer a{--turn:65deg}";

export const drawerMenu = craft("drawer-menu", DRAWER, (c) => {
  const links = own(c.host).filter((n) => n.tagName === "A");
  const words = (k: string) => clientLine(`ui-words.${k}`)[c.lang];
  const open = el("button", { type: "button", class: "mfc-burger",
    "aria-haspopup": "dialog" }, el("i", { "aria-hidden": "true" }),
  words("menu"));
  const d = c.dialog("mfc-drawer");
  d.setAttribute("aria-label", words("menu"));
  d.append(closer(c, d), ...links.map((a, i) => {
    const copy = a.cloneNode(true) as HTMLElement;
    copy.style.setProperty("--i", String(i));
    return copy;
  }));
  c.host.prepend(open);
  c.done(() => open.remove());
  c.on(open, "click", () => d.showModal());
  c.on(d, "click", (e) => { if (e.target.closest("a")) d.close(); });
});

const FIND = "[data-mfc=command-find]>ul{display:flex;flex-wrap:wrap;"
  + "gap:8px 18px;list-style:none;padding:0}"
  + ".mfc-ask{display:flex;justify-content:space-between;gap:24px;"
  + "align-items:center;inline-size:min(520px,100%)}"
  + ".mfc-ask kbd{font:inherit;font-size:13px;opacity:.6}"
  + "dialog.mfc-find{inline-size:min(600px,92vw);border-radius:20px;"
  + "margin-block-start:12vh;overflow:hidden}"
  + "dialog.mfc-find[open]{animation:mfc-drop .45s var(--spring)}"
  + "@keyframes mfc-drop{from{transform:perspective(900px) translateY(-24px)"
  + " rotateX(-14deg);opacity:0}}"
  + "dialog.mfc-find input{box-sizing:border-box;inline-size:100%;"
  + "border:0;border-block-end:.5px solid var(--line);background:none;"
  + "color:inherit;font:inherit;font-size:20px;padding:22px 24px}"
  + "dialog.mfc-find ul{list-style:none;margin:0;padding:8px;"
  + "max-block-size:44vh;overflow:auto;scrollbar-width:thin}"
  + "dialog.mfc-find a{display:block;padding:12px 16px;border-radius:12px;"
  + "color:inherit;text-decoration:none}"
  + "dialog.mfc-find a[aria-selected=true]{background:var(--line);"
  + "font-weight:600}"
  + "dialog.mfc-find p{padding:0 24px 16px;opacity:.7}";

export const commandFind = craft("command-find", FIND, (c) => {
  const links = all(c.host, "a");
  const label = c.word("label");
  const ask = el("button", { type: "button", class: "mfc-ask",
    "aria-haspopup": "dialog" }, el("span", {}, label),
  el("kbd", { dir: "ltr", "aria-hidden": "true" }, "Ctrl K"));
  const d = c.dialog("mfc-find");
  d.setAttribute("aria-label", label);
  const box = el("input", { type: "search", "aria-label": label,
    placeholder: label, autocomplete: "off" });
  const list = el("ul", { role: "listbox" });
  const none = el("p", { role: "status" });
  d.append(box, list, none);
  c.host.prepend(ask);
  c.done(() => ask.remove());
  let at = 0, shown: HTMLElement[] = [];
  const pick = (n: number): void => {
    at = (n + shown.length) % (shown.length || 1);
    shown.forEach((a, i) => a.setAttribute("aria-selected", String(i === at)));
    shown[at]?.scrollIntoView({ block: "nearest" });
  };
  const fill = (): void => {
    const q = box.value.trim().toLocaleLowerCase();
    shown = links.filter((a) => a.textContent!.toLocaleLowerCase()
      .includes(q)).map((a) => a.cloneNode(true) as HTMLElement);
    list.replaceChildren(...shown.map((a) => el("li", {}, a)));
    none.textContent = shown.length ? "" : c.word("empty");
    pick(0);
  };
  const show = (): void => { box.value = ""; fill(); d.showModal();
    box.focus(); };
  c.on(ask, "click", show);
  c.on(box, "input", fill);
  c.on(d, "click", (e) => { if (e.target === d || e.target.closest("a")) {
    d.close(); } });
  c.on(window, "keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault(); show();
    }
  });
  c.on(box, "keydown", (e) => {
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (step) { e.preventDefault(); pick(at + step); }
    if (e.key === "Enter") { e.preventDefault(); shown[at]?.click(); }
  });
});

const HEAD = "[data-mfc=shrink-header]{display:flex;flex-wrap:wrap;"
  + "align-items:center;justify-content:space-between;gap:8px 24px;"
  + "padding:28px clamp(16px,4vw,48px);transition:padding .45s var(--spring),"
  + "border-radius .45s,margin .45s var(--spring)}"
  + "[data-mfc=shrink-header]>:first-child{font-size:30px;font-weight:700;"
  + "margin:0;transition:font-size .45s var(--spring)}"
  + "[data-mfc=shrink-header] nav{display:flex;flex-wrap:wrap;gap:4px 20px}"
  + "[data-mfc=shrink-header] nav a{color:inherit;text-decoration:none;"
  + "padding-block:10px}"
  + "[data-mfc=shrink-header][data-small]{padding-block:8px;margin:8px;"
  + "border-radius:22px;backdrop-filter:blur(18px) saturate(1.4);"
  + "background:color-mix(in srgb,var(--face) 78%,transparent);"
  + "box-shadow:inset 0 1px 0 color-mix(in srgb,#f4f6f8 50%,transparent),"
  + "inset 0 0 0 .5px var(--line)}"
  + "[data-mfc=shrink-header][data-small]>:first-child{font-size:19px}"
  + ".mfc-read{position:absolute;inset-block-end:2px;inset-inline:28px;"
  + "block-size:1.5px;background:currentColor;opacity:.5;scale:0 1;"
  + "transform-origin:left}[dir=rtl] .mfc-read{transform-origin:right}";

export const shrinkHeader = craft("shrink-header", HEAD, (c) => {
  const was = c.host.style.cssText;
  c.host.style.position = "sticky";
  c.host.style.top = "0";
  c.host.style.zIndex = "20";
  const bar = el("span", { class: "mfc-read", "aria-hidden": "true" });
  c.host.append(bar);
  c.done(() => { bar.remove(); c.host.style.cssText = was;
    c.host.removeAttribute("data-small"); });
  onScroll(c, () => {
    const room = document.documentElement.scrollHeight - innerHeight;
    c.host.toggleAttribute("data-small", scrollY > 40);
    bar.style.scale = `${room > 0 ? Math.min(1, scrollY / room) : 0} 1`;
  });
});
