// The two extras an exploded view carries: an outline layer round each
// part (an inverted hull, one back-face copy of every mesh pushed out
// along its normals) and a label for each part with a leader line.
// The outline toggles on and off; the labels sit on the inline-end
// side of the view, so a right-to-left page mirrors them.
import {
  BackSide, Color, Mesh, ShaderMaterial, type BufferGeometry, type Object3D,
} from "three";
import type { Part } from "./parts";

const VERT = "uniform float uWidth;void main(){" +
  "gl_Position=projectionMatrix*modelViewMatrix*" +
  "vec4(position+normalize(normal)*uWidth,1.0);}";
const FRAG = "uniform vec3 uColour;void main(){" +
  "gl_FragColor=vec4(uColour,1.0);}";

export interface OutlineOptions { colour?: string; width?: number }
export interface Outline {
  hulls: Mesh[]; visible: () => boolean;
  set: (on: boolean) => void; toggle: () => boolean; dispose: () => void;
}

function meshesOf(node: Object3D): Mesh[] {
  const out: Mesh[] = [];
  node.traverse((o) => {
    const m = o as Mesh;
    if (m.isMesh && !m.userData["outline"]) out.push(m);
  });
  return out;
}

// `width` is in the mesh's own units, so it is set from the model's
// size; the default is a fine line on a unit-sized part.
export function createOutline(parts: Part[], o: OutlineOptions = {}):
  Outline {
  const material = new ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, side: BackSide,
    uniforms: { uWidth: { value: o.width ?? 0.02 },
      uColour: { value: new Color(o.colour ?? "#ffffff") } },
  });
  const hulls: Mesh[] = [];
  for (const part of parts) {
    for (const m of meshesOf(part.node)) {
      const hull = new Mesh(m.geometry as BufferGeometry, material);
      hull.userData["outline"] = true;
      hull.visible = false;
      m.add(hull);
      hulls.push(hull);
    }
  }
  let on = false;
  const set = (v: boolean) => {
    on = v;
    hulls.forEach((h) => { h.visible = v; });
  };
  return {
    hulls, visible: () => on, set,
    toggle: () => { set(!on); return on; },
    dispose: () => {
      hulls.forEach((h) => h.parent?.remove(h));
      material.dispose();
    },
  };
}

export const labelText = (p: Pick<Part, "label" | "labelAr">,
  rtl: boolean): string => (rtl && p.labelAr ? p.labelAr : p.label);

export interface Anchor { name: string; text: string; x: number; y: number }
export interface Place {
  name: string; text: string;
  from: { x: number; y: number };   // on the part
  to: { x: number; y: number };     // at the label column
  align: "left" | "right";          // text-align of the label box
}

// Labels stand in one column at the inline-end edge: the right edge on
// an English page, the left edge on an Arabic one. Each label keeps
// the height of its part, pushed apart so two never overlap.
export function layoutLabels(points: Anchor[], width: number, height: number,
  rtl: boolean, margin = 16, gap = 24): Place[] {
  const edge = rtl ? margin : width - margin;
  const order = [...points].sort((a, b) => a.y - b.y);
  const ys: number[] = [];
  order.forEach((p, i) => {
    const y = Math.max(margin, i === 0 ? p.y : Math.max(p.y, ys[i - 1]! + gap));
    ys.push(y);
  });
  for (let i = ys.length - 1; i >= 0; i--) {
    const room = height - margin - (ys.length - 1 - i) * gap;
    if (ys[i]! > room) ys[i] = Math.max(margin, room);
  }
  return order.map((p, i) => ({ name: p.name, text: p.text,
    from: { x: p.x, y: p.y }, to: { x: edge, y: ys[i]! },
    align: rtl ? "left" : "right" }));
}

export interface Labels {
  root: HTMLElement;
  update: (places: Place[], show: Record<string, number>) => void;
  dispose: () => void;
}

const SVG = "http://www.w3.org/2000/svg";

// The label layer: one box per part and a line to it. It never takes
// the pointer, and each label states its own language and direction.
export function mountLabels(host: HTMLElement, parts: Part[],
  rtl: boolean): Labels {
  const doc = host.ownerDocument;
  const root = doc.createElement("div");
  root.dataset["explodeLabels"] = rtl ? "rtl" : "ltr";
  root.style.cssText = "position:absolute;inset:0;pointer-events:none";
  const svg = doc.createElementNS(SVG, "svg");
  svg.setAttribute("style", "position:absolute;inset:0;inline-size:100%;" +
    "block-size:100%;overflow:visible");
  svg.setAttribute("aria-hidden", "true");
  root.append(svg);
  const els = new Map<string, { box: HTMLElement; line: SVGLineElement }>();
  for (const p of parts) {
    const box = doc.createElement("span");
    box.dataset["part"] = p.name;
    box.dir = rtl && p.labelAr ? "rtl" : "ltr";
    box.lang = rtl && p.labelAr ? "ar" : "en";
    box.textContent = labelText(p, rtl);
    box.style.cssText = "position:absolute;white-space:nowrap;" +
      "font:500 13px/1 system-ui,sans-serif;color:#fff;opacity:0;" +
      "transform:translateY(-50%)";
    const line = doc.createElementNS(SVG, "line");
    line.setAttribute("stroke", "#fff");
    line.setAttribute("stroke-opacity", "0.6");
    svg.append(line);
    root.append(box);
    els.set(p.name, { box, line });
  }
  host.append(root);
  return {
    root,
    update: (places, show) => {
      for (const pl of places) {
        const e = els.get(pl.name);
        if (!e) continue;
        const a = Math.max(0, Math.min(1, show[pl.name] ?? 0));
        e.box.style.opacity = String(a);
        e.box.style.left = pl.align === "left" ? `${pl.to.x}px` : "auto";
        e.box.style.right = pl.align === "right" ?
          `calc(100% - ${pl.to.x}px)` : "auto";
        e.box.style.top = `${pl.to.y}px`;
        e.box.style.textAlign = pl.align;
        e.line.setAttribute("x1", String(pl.from.x));
        e.line.setAttribute("y1", String(pl.from.y));
        e.line.setAttribute("x2", String(pl.to.x));
        e.line.setAttribute("y2", String(pl.to.y));
        e.line.setAttribute("stroke-opacity", String(0.6 * a));
      }
    },
    dispose: () => root.remove(),
  };
}
