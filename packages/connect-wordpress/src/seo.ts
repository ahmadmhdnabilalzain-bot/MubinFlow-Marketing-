// The SEO fields a site exposes. Yoast and Rank Math keep a title and
// a description as post meta; WordPress shows or accepts those over
// REST only when the site has registered the keys (or a plugin has),
// so a key's presence in the record's `meta` is the test. Yoast also
// puts a read-only `yoast_head_json` in the answer.
import type { Json } from "./call";
import { tidy } from "./call";

const KEYS = {
  yoast: { title: "_yoast_wpseo_title", desc: "_yoast_wpseo_metadesc" },
  "rank-math": { title: "rank_math_title", desc: "rank_math_description" },
} as const;
export type Plugin = keyof typeof KEYS;

const has = (meta: Json | undefined, k: string) => !!meta
  && !Array.isArray(meta) && Object.hasOwn(meta, k);

export function seoOf(rec: Json) {
  const meta: Json | undefined = rec.meta;
  for (const [plugin, k] of Object.entries(KEYS)) {
    if (has(meta, k.title) || has(meta, k.desc)) {
      return { plugin: plugin as Plugin,
        titleKey: has(meta, k.title) ? k.title : null,
        descKey: has(meta, k.desc) ? k.desc : null,
        title: tidy(meta?.[k.title], 200),
        description: tidy(meta?.[k.desc], 400) };
    }
  }
  const y = rec.yoast_head_json;
  return { plugin: y ? ("yoast" as Plugin) : null, titleKey: null,
    descKey: null, title: tidy(y?.title, 200),
    description: tidy(y?.description, 400) };
}
