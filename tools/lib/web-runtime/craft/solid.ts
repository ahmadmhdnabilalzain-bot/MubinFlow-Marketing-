// True solids in depth: cube-turn (four faces of a cube) and orbit-ring
// (pictures standing round a turning ring).
import { craft, drag, el, own, FACE, SPRING } from "./kit";
import { ARROWS, arrows } from "./pictures";

const CUBE = ".mfc-room{perspective:1400px;inline-size:min(560px,86%);"
  + "margin:auto;padding-block:28px;touch-action:pan-y;cursor:grab}"
  + ".mfc-cube{display:grid;transform-style:preserve-3d;"
  + `transition:transform .9s ${SPRING}}`
  + ".mfc-cube>*{grid-area:1/1;margin:0;padding:clamp(20px,4vw,40px);"
  + "box-sizing:border-box;min-block-size:340px;border-radius:14px;"
  + `display:flex;flex-direction:column;justify-content:flex-end;${FACE};`
  + "transition:filter .9s;backface-visibility:hidden}"
  + ".mfc-cube h3{font-size:clamp(26px,4vw,40px);margin:0 0 8px}"
  + ".mfc-cube img{inline-size:100%;aspect-ratio:3/2;object-fit:cover;"
  + "border-radius:10px;margin-block-end:auto}" + ARROWS;

export const cubeTurn = craft("cube-turn", CUBE, (c) => {
  const faces = own(c.host);
  const cube = el("div", { class: "mfc-cube", "aria-live": "polite" },
    ...faces);
  const room = el("div", { class: "mfc-room", tabindex: "0",
    role: "group", "aria-label": c.word("label") }, cube);
  let at = 0;
  const lay = (lean = 0): void => {
    const half = room.clientWidth / 2;
    const turn = -c.dir * (at * 90) + lean;
    cube.style.transform = `translateZ(${-half}px) rotateY(${turn}deg)`;
    faces.forEach((f, i) => {
      f.style.transform = `rotateY(${c.dir * i * 90}deg) `
        + `translateZ(${half}px)`;
      const front = ((at % 4) + 4) % 4 === i;
      f.inert = !front;
      f.style.filter = front ? "none" : "brightness(.72)";
    });
  };
  const go = (by: number): void => { at += by; lay(); };
  c.host.append(room, arrows(c, go));
  c.done(() => { c.host.append(...faces);
    faces.forEach((f) => { f.removeAttribute("style"); f.inert = false; });
    room.remove(); c.host.querySelector(".mfc-arrows")?.remove(); });
  c.on(room, "keydown", (e) => {
    if (e.key === "ArrowRight") go(c.dir);
    if (e.key === "ArrowLeft") go(-c.dir);
  });
  drag(c, room, (dx) => { cube.style.transition = "none"; lay(dx / 4); },
    (dx) => { cube.style.transition = "";
      if (Math.abs(dx) > 70) go(dx * c.dir < 0 ? 1 : -1); else lay(); });
  const size = new ResizeObserver(() => lay());
  size.observe(room);
  c.done(() => size.disconnect());
});

const ORBIT = "[data-mfc=orbit-ring]{overflow:hidden;border-radius:24px;"
  + `${FACE}}`
  + ".mfc-orbit{block-size:clamp(300px,40vw,480px);perspective:1500px;"
  + "display:grid;place-items:center;touch-action:pan-y;cursor:grab}"
  + ".mfc-ring{display:grid;transform-style:preserve-3d;"
  + `transition:transform 1s ${SPRING}}`
  + ".mfc-ring>figure{grid-area:1/1;margin:0;inline-size:var(--w);"
  + "transition:filter .8s,opacity .8s}"
  + ".mfc-ring img{inline-size:100%;aspect-ratio:4/5;object-fit:cover;"
  + "border-radius:14px;display:block}"
  + ".mfc-ring figcaption{position:absolute;inset-inline:8px;"
  + "inset-block-end:8px;text-align:center;border-radius:999px;"
  + "background:var(--face);font-size:14px;padding:4px}" + ARROWS;

export const orbitRing = craft("orbit-ring", ORBIT, (c) => {
  const items = own(c.host).filter((n) => n.tagName === "FIGURE");
  const ring = el("div", { class: "mfc-ring" }, ...items);
  const stage = el("div", { class: "mfc-orbit", tabindex: "0",
    role: "group", "aria-label": c.word("label") }, ring);
  const step = 360 / items.length;
  let at = 0;
  const lay = (lean = 0): void => {
    const w = Math.min(290, stage.clientWidth * 0.38);
    const r = Math.round(w / 2 / Math.tan(Math.PI / items.length) + 30);
    ring.style.setProperty("--w", `${w}px`);
    const spin = -c.dir * at * step + lean;
    ring.style.transform = `translateZ(${-r * 0.75}px) rotateX(-7deg) `
      + `rotateY(${spin}deg)`;
    items.forEach((f, i) => {
      const deg = c.dir * i * step;
      f.style.transform = `rotateY(${deg}deg) translateZ(${r}px)`;
      const near = Math.cos((deg + spin) * Math.PI / 180);
      f.style.filter = `brightness(${0.55 + 0.45 * Math.max(0, near)})`;
      f.style.opacity = near < -0.2 ? "0.4" : "1";
    });
  };
  const go = (by: number): void => { at += by; lay(); };
  c.host.append(stage, arrows(c, go));
  c.done(() => { c.host.append(...items);
    items.forEach((f) => f.removeAttribute("style"));
    stage.remove(); c.host.querySelector(".mfc-arrows")?.remove(); });
  c.on(stage, "keydown", (e) => {
    if (e.key === "ArrowRight") go(c.dir);
    if (e.key === "ArrowLeft") go(-c.dir);
  });
  drag(c, stage, (dx) => { ring.style.transition = "none"; lay(dx / 5); },
    (dx) => { ring.style.transition = "";
      go(-Math.round(dx * c.dir / 5 / step)); });
  const size = new ResizeObserver(() => lay());
  size.observe(stage);
  c.done(() => size.disconnect());
});
