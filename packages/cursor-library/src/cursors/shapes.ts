// Shapes shared by cursor files. Paths are made on first use: Path2D
// is a browser class, and the library is also imported in Node.
export const lazy = <T,>(make: () => T): (() => T) => {
  let v: T | undefined;
  return () => (v ??= make());
};

export const arrowPath = lazy(() => new Path2D("M0 0 L0 22 L5.2 17.2 "
  + "L8.8 25.6 L12.2 24.2 L8.6 15.8 L15.6 15.8 Z"));
