// Scroll keyframe groups (keys-scroll): many elements of the mount,
// three or more stops each, on one scroll timeline with shared named
// anchors. The tracks are data (props.tracks); each target is a
// selector inside the mount. A group the package refuses keeps the
// page as its CSS draws it, and the host says why.
import { mountKeys, type KeysSpec } from "@rt/web-b/keys";
import type { Adapter } from "../core";

export const keysScroll: Adapter = (host, p, env) => {
  const spec: KeysSpec = { tracks: p["tracks"] ?? [],
    anchors: p["anchors"] ?? {} };
  const k = mountKeys(host, env, spec, { range: p["range"],
    force: p["force"] });
  if (k.mode === "refused") throw new Error(k.reason ?? "refused");
  return { dispose: () => k.dispose() };
};
