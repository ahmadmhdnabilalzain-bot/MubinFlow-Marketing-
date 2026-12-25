// Synthetic stand-ins for a model's picture: flat ink on white with a
// pixel wobble and a few specks. No model made them.
import { createCanvas, type SKRSContext2D } from "@napi-rs/canvas";

export function sample(draw: (x: SKRSContext2D) => void): Buffer {
  const c = createCanvas(1024, 1024), x = c.getContext("2d");
  x.fillStyle = "#ffffff";
  x.fillRect(0, 0, 1024, 1024);
  x.fillStyle = "#111111";
  draw(x);
  return c.toBuffer("image/png");
}

/** A circle with a round opening, wobbling by a few pixels. */
export const ring = sample((x) => {
  const loop = (r: number, turn: boolean) => {
    for (let i = 0; i <= 180; i++) {
      const a = ((turn ? -i : i) * Math.PI) / 90;
      const w = r + 2 * Math.sin(i * 1.7);
      x[i ? "lineTo" : "moveTo"](512 + w * Math.cos(a),
        512 + w * Math.sin(a));
    }
  };
  x.beginPath();
  loop(330, false);
  loop(150, true);
  x.fill();
  x.fillRect(80, 80, 6, 6);
});

export const house = sample((x) => {
  x.beginPath();
  for (const [i, [a, b]] of [[512, 180], [850, 470], [760, 470],
    [760, 830], [264, 830], [264, 470], [174, 470]].entries()) {
    x[i ? "lineTo" : "moveTo"](a!, b!);
  }
  x.fill();
});
