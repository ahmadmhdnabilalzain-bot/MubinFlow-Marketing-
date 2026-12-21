/** Grey lines where text will be, with a soft sweep. A screen reader
 * hears one line: that it is loading. */
export function ElSkeleton(p: { label: string }) {
  return (
    <div className="mfe-skel" role="status" aria-busy="true">
      <span className="mf-sr">{p.label}</span>
      <span className="mfe-skel-l" data-w="40" aria-hidden="true" />
      <span className="mfe-skel-l" data-w="100" aria-hidden="true" />
      <span className="mfe-skel-l" data-w="86" aria-hidden="true" />
      <span className="mfe-skel-l" data-w="64" aria-hidden="true" />
    </div>
  );
}
