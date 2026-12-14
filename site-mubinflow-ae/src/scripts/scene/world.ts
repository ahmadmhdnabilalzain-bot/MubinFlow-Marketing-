/**
 * The hero scene: the product family as one world, with a camera that
 * follows the scroll. Loaded only after the page has painted and only on a
 * device that can take it (see ../hero-scene.ts). Plain WebGL, no worker.
 */
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { build, type Built, type Item } from "./build";

interface Stop {
  pos: Vector3;
  look: Vector3;
}

gsap.registerPlugin(ScrollTrigger);

const FOV = 36;
const smooth = (t: number) => t * t * (3 - 2 * t);

/** One view for the family, one for each live product, one for the rest. */
function stopsFor(items: Item[], aspect: number): Stop[] {
  const back = Math.max(1, 1.05 / aspect);
  const v = (x: number, y: number, z: number) => new Vector3(x, y, z);
  const live = items.filter((i) => i.live);
  const out: Stop[] = [{ pos: v(0, 4.2, 17.5 * back), look: v(0, 1.4, -2.2) }];
  live.forEach((_, n) => {
    const x = (n - (live.length - 1) / 2) * 4.9;
    out.push({
      pos: v(x * 0.9, 2.3, 7.8 * Math.max(1, back * 0.9)),
      look: v(x, 1.6, 1),
    });
  });
  if (items.some((i) => !i.live)) {
    out.push({ pos: v(0, 5.6, 17 * back), look: v(0, 1, -6.5) });
  }
  return out;
}

function frame(stops: Stop[], f: number, cam: PerspectiveCamera): void {
  const i = Math.min(stops.length - 2, Math.floor(f));
  const k = smooth(Math.min(1, f - i));
  const a = stops[i];
  const b = stops[i + 1];
  if (a === undefined || b === undefined) return;
  cam.position.lerpVectors(a.pos, b.pos, k);
  cam.lookAt(new Vector3().lerpVectors(a.look, b.look, k));
}

/** Fades the products still to come from faint to full as the tour ends. */
function reveal(built: Built, f: number, last: number, t: number): void {
  const k = 0.35 + 0.65 * smooth(Math.max(0, Math.min(1, f - (last - 1.2))));
  for (const m of built.soon) {
    m.opacity = (m.userData.base as number) * k;
  }
  built.lights.forEach((l, n) => {
    l.intensity = 9 + Math.sin(t * 1.6 + n * 1.7) * 3;
  });
}

/** Called once the page has its tall layout: the scroll marks move. */
export const refresh = () => ScrollTrigger.refresh();

export async function mount(
  hero: HTMLElement,
  canvas: HTMLCanvasElement,
): Promise<boolean> {
  const items = JSON.parse(canvas.dataset.world ?? "[]") as Item[];
  let renderer: WebGLRenderer;
  try {
    renderer = new WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
  } catch {
    return false;
  }
  const rtl = document.documentElement.dir === "rtl";
  const scene = new Scene();
  const cam = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const built = build(scene, items, () => void 0);
  const tour = hero.querySelector<HTMLElement>("[data-tour]");
  const caps = Array.from(hero.querySelectorAll<HTMLElement>("[data-stop]"));
  let stops = stopsFor(items, 1.6);
  const st = {
    target: 0,
    f: 0,
    px: 0,
    py: 0,
    tx: 0,
    ty: 0,
    run: true,
    slow: 0,
    n: 0,
    dead: false,
    frames: 0,
    sum: 0,
  };
  const quality = () =>
    Math.min(
      window.devicePixelRatio || 1,
      window.innerWidth < 700 ? 1.5 : 1.75,
    );

  const size = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setPixelRatio(quality());
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    stops = stopsFor(items, cam.aspect);
    // On a wide screen the text takes one side: the scene stands on the other.
    const shift = cam.aspect > 1.15 ? (rtl ? 1 : -1) * w * 0.22 : 0;
    cam.setViewOffset(w, h, shift, 0, w, h);
    cam.updateProjectionMatrix();
  };

  const last = stops.length - 1;
  ScrollTrigger.create({
    trigger: tour ?? hero,
    start: "top top",
    end: "bottom bottom",
    onUpdate: (self) => {
      st.target = self.progress * (stops.length - 1);
    },
  });
  const onMove = (e: PointerEvent) => {
    st.tx = (e.clientX / window.innerWidth - 0.5) * 0.7;
    st.ty = (e.clientY / window.innerHeight - 0.5) * 0.4;
  };
  if (window.matchMedia("(pointer: fine)").matches)
    window.addEventListener("pointermove", onMove, { passive: true });

  const seen = new IntersectionObserver(([e]) => {
    st.run = e?.isIntersecting ?? true;
  });
  seen.observe(hero);
  size();
  new ResizeObserver(size).observe(canvas);
  canvas.addEventListener("webglcontextlost", () => {
    st.run = false;
    hero.dataset.scene = "off";
  });

  let verdict: (ok: boolean) => void = () => undefined;
  const stop = () => {
    st.dead = true;
    window.removeEventListener("pointermove", onMove);
    ScrollTrigger.getAll().forEach((t) => t.kill());
    renderer.dispose();
    renderer.forceContextLoss();
  };
  // The first frames are the test: a device that cannot hold about 25
  // frames a second keeps the still picture and gets no scene at all.
  const probe = (raw: number) => {
    if (st.frames >= 45) return;
    st.sum += raw;
    if (++st.frames < 45) return;
    // ?scene=force skips the test (screenshots and video on a software GPU).
    const forced =
      new URLSearchParams(location.search).get("scene") === "force";
    const ok = forced || st.sum / st.frames < 0.04;
    if (!ok) stop();
    verdict(ok);
  };

  const tick = (ms: number) => {
    if (st.dead) return;
    requestAnimationFrame(tick);
    if (!st.run || document.hidden) return;
    const raw = (ms - (st.n || ms)) / 1000;
    const dt = Math.min(0.05, raw);
    st.n = ms;
    probe(raw);
    st.f += (st.target - st.f) * Math.min(1, dt * 5);
    st.px += (st.tx - st.px) * Math.min(1, dt * 3);
    st.py += (st.ty - st.py) * Math.min(1, dt * 3);
    frame(stops, st.f, cam);
    cam.position.x += st.px;
    cam.position.y -= st.py;
    reveal(built, st.f, last, ms / 1000);
    renderer.render(scene, cam);
    const on = Math.round(st.f);
    caps.forEach((c, i) => c.toggleAttribute("data-on", i === on));
    // A slow device gives up the sharp pixels first.
    if (dt > 0.034 && ++st.slow > 40) {
      renderer.setPixelRatio(1);
      st.slow = 0;
    }
  };
  gsap.ticker.lagSmoothing(0);
  return new Promise<boolean>((resolve) => {
    verdict = resolve;
    requestAnimationFrame(tick);
  });
}
