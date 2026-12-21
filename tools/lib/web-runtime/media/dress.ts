// The stage and what dresses it, made together: if the dressing throws
// the stage is disposed before the error goes on, so a failed grade
// leaves no scene, texture or model behind.
export async function withStage<S extends { dispose: () => void }, F>(
  make: () => Promise<S>, dress: (st: S) => Promise<F | null> | F | null,
): Promise<{ st: S; fx: F | null }> {
  const st = await make();
  try {
    return { st, fx: await dress(st) };
  } catch (e) {
    st.dispose();
    throw e;
  }
}
