// Easing curves, as plain functions and as FFmpeg expressions. Method
// after scriptituk/xfade-easing (MIT): xfade gives progress P that falls
// from 1 to 0, and a custom transition can bend it. Curves here are the
// standard published easing forms, written out again for this package.
export const EASINGS = ["linear", "quadIn", "quadOut", "quadInOut",
  "cubicInOut", "sineInOut", "expoOut"] as const;
export type Easing = (typeof EASINGS)[number];

/** Eased progress for t in [0, 1]. */
export function ease(name: Easing, t: number): number {
  switch (name) {
    case "linear": return t;
    case "quadIn": return t * t;
    case "quadOut": return t * (2 - t);
    case "quadInOut":
      return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    case "cubicInOut":
      return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    case "sineInOut": return -(Math.cos(Math.PI * t) - 1) / 2;
    case "expoOut": return t >= 1 ? 1 : 1 - 2 ** (-10 * t);
  }
}

/** The same curve as an FFmpeg expression in the time expression `t`. */
export function easeExpr(name: Easing, t: string): string {
  switch (name) {
    case "linear": return t;
    case "quadIn": return `(${t})*(${t})`;
    case "quadOut": return `(${t})*(2-(${t}))`;
    case "quadInOut":
      return `if(lt(${t},0.5),2*(${t})*(${t}),1-pow(2-2*(${t}),2)/2)`;
    case "cubicInOut":
      return `if(lt(${t},0.5),4*pow(${t},3),1-pow(2-2*(${t}),3)/2)`;
    case "sineInOut": return `-(cos(PI*(${t}))-1)/2`;
    case "expoOut": return `if(gte(${t},1),1,1-pow(2,-10*(${t})))`;
  }
}
