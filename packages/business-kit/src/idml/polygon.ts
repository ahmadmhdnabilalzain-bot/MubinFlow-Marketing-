// An outline as an IDML polygon: the logo, the QR and the grounds of
// the card, one path per closed part, with its curve handles.
import type { Cmd } from "@payroll/marketing-brand-kit";
import type { Frame } from "./model";
import { el, n } from "./xml";

type Xy = [number, number];
type Node = { a: Xy; l: Xy; r: Xy };

const node = (x: number, y: number): Node =>
  ({ a: [x, y], l: [x, y], r: [x, y] });

/** The closed parts of a path, each as anchors with their handles. */
export function parts(cmds: Cmd[]): Node[][] {
  const out: Node[][] = [];
  let cur: Node[] = [];
  const close = () => {
    const a = cur[0], b = cur[cur.length - 1];
    if (a && b && cur.length > 1 && a.a.join() === b.a.join()) {
      a.l = b.l;
      cur.pop();
    }
    if (cur.length > 1) out.push(cur);
    cur = [];
  };
  for (const c of cmds) {
    if (c.t === "Z") { close(); continue; }
    if (c.t === "M") { close(); cur.push(node(c.x, c.y)); continue; }
    const from = cur[cur.length - 1]!, to = node(c.x, c.y);
    if (c.t === "C") { from.r = [c.x1, c.y1]; to.l = [c.x2, c.y2]; }
    if (c.t === "Q") {
      from.r = [from.a[0] + (c.x1 - from.a[0]) * 2 / 3,
        from.a[1] + (c.y1 - from.a[1]) * 2 / 3];
      to.l = [c.x + (c.x1 - c.x) * 2 / 3, c.y + (c.y1 - c.y) * 2 / 3];
    }
    cur.push(to);
  }
  close();
  return out;
}

const at = (p: Xy): string => `${n(p[0])} ${n(p[1])}`;

export function polygonXml(f: Extract<Frame, { kind: "shape" }>,
  id: string, ox: number, oy: number): string {
  const paths = parts(f.paths).map((p) => el("GeometryPathType",
    { PathOpen: false }, el("PathPointArray", {}, p.map((k) =>
      el("PathPointType", { Anchor: at(k.a), LeftDirection: at(k.l),
        RightDirection: at(k.r) })))));
  return el("Polygon", { Self: id, Name: f.label,
    ItemTransform: `1 0 0 1 ${n(ox)} ${n(oy)}`, FillColor: `Color/${f.fill}`,
    StrokeColor: "Swatch/None", ContentType: "GraphicType" },
  el("Properties", {}, el("PathGeometry", {}, paths)));
}
